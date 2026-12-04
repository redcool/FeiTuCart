// Synty 资产导出入口。职责单一：校验清单，然后依次调用 FTCommonTools 的解包器与 Blender 导出器。
// 本脚本不含任何具体实现——解包与转换逻辑都在通用模块里，避免各项目重复造轮子。
// 用法：node tools/export-synty-assets.mjs [--extract-only | --export-only]
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import process from 'node:process';
import {
  validatePipelineManifest,
} from '../engine/vendor/FTCommonTools/unitypackage-fbx-glb-pipeline/ManifestContract.js';

const runFile = promisify(execFile);
const projectRoot = path.resolve(import.meta.dirname, '..');
const manifestPath = path.join(projectRoot, 'tools', 'synty-assets.manifest.json');
const pipelineDirectory = path.join(
  projectRoot, 'engine', 'vendor', 'FTCommonTools', 'unitypackage-fbx-glb-pipeline',
);
const extractorPath = path.join(pipelineDirectory, 'unitypackage_extractor.py');
const exporterPath = path.join(pipelineDirectory, 'fbx_to_glb_exporter.py');

// Blender 装在项目外，允许用环境变量覆盖。
const blenderPath = process.env.FEITU_BLENDER ?? 'H:\\Program Files\\blender-5.2.0-windows-x64\\blender.exe';

const arguments_ = process.argv.slice(2);
const extractOnly = arguments_.includes('--extract-only');
const exportOnly = arguments_.includes('--export-only');

const rawManifest = await readFile(manifestPath, 'utf8');
const manifest = JSON.parse(rawManifest);

const validation = validatePipelineManifest(manifest);
console.log(`清单校验：${validation.valid ? '通过' : '失败'}`);
console.log(
  `  资源包 ${validation.summary.packageCount}，贴图 ${validation.summary.textureCount}，`
  + `角色 ${validation.summary.characterCount}，静态资产 ${validation.summary.staticAssetCount}`,
);
if (!validation.valid) {
  for (const error of validation.errors) console.error(`  - ${error}`);
  process.exit(1);
}

if (!exportOnly) {
  console.log('\n[1/3] 解包 UnityPackage');
  const { stdout } = await runFile(
    'python',
    [extractorPath, '--manifest', manifestPath],
    { cwd: projectRoot, maxBuffer: 64 * 1024 * 1024 },
  );
  process.stdout.write(stdout.trimEnd() + '\n');
}

if (!extractOnly) {
  console.log('\n[2/3] Blender 批量导出 GLB');
  const { stdout } = await runFile(
    blenderPath,
    ['--background', '--python', exporterPath, '--', '--manifest', manifestPath],
    { cwd: projectRoot, maxBuffer: 128 * 1024 * 1024 },
  );
  // Blender 输出很吵，只保留导出结果相关的行。
  const relevant = stdout
    .split('\n')
    .filter(line => /导出|完成|失败|GLB|导出器|asset|Error/.test(line))
    .slice(-40)
    .join('\n');
  console.log(relevant.trim());
}

// 图集优化：Synty 图集是无 alpha 的 rgb24，转 JPG 体积能省一半以上。
// 如果将来出现带透明通道的图集，manifest 里把 optimize.format 改成 webp 即可。
const ffmpegPath = process.env.FEITU_FFMPEG ?? 'H:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe';

async function optimizeAtlas(textureEntry) {
  const optimize = textureEntry.optimize;
  if (!optimize) return null;

  const sourcePath = path.join(projectRoot, textureEntry.output);
  if (!existsSync(sourcePath)) return null;

  const targetExtension = optimize.format === 'webp' ? '.webp' : '.jpg';
  const targetPath = sourcePath.replace(/\.(png|tga|jpg|webp)$/i, targetExtension);
  const maximumEdge = Number.isFinite(optimize.maximumEdge) ? optimize.maximumEdge : 2048;
  const quality = Number.isFinite(optimize.quality) ? optimize.quality : 3;

  const filters = [`scale='min(${maximumEdge},iw)':'min(${maximumEdge},ih)':flags=lanczos`];
  await runFile(ffmpegPath, [
    '-y', '-v', 'error', '-i', sourcePath,
    '-vf', filters.join(','),
    '-q:v', String(quality),
    targetPath,
  ], { maxBuffer: 32 * 1024 * 1024 });

  // 保留原 PNG 会让本地目录翻倍，转换成功后删掉。
  if (targetPath !== sourcePath) await unlink(sourcePath).catch(() => {});

  const { size } = await import('node:fs/promises').then(module => module.stat(targetPath));
  return { path: targetPath.replace(projectRoot + path.sep, ''), kilobytes: Math.round(size / 1024) };
}

const optimizedAtlases = [];
for (const textureEntry of manifest.textures ?? []) {
  const result = await optimizeAtlas(textureEntry);
  if (result) optimizedAtlases.push(result);
}
if (optimizedAtlases.length > 0) {
  console.log('\n[3/3] 图集优化');
  for (const atlas of optimizedAtlases) console.log(`  ${atlas.path}（${atlas.kilobytes} KB）`);
}

console.log('\n完成。');
