// Synty 资产导出入口。职责单一：校验清单，然后依次调用 FTCommonTools 的解包器与 Blender 导出器。
// 本脚本不含任何具体实现——解包与转换逻辑都在通用模块里，避免各项目重复造轮子。
// 用法：node tools/export-synty-assets.mjs [--extract-only | --export-only]
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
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
  console.log('\n[1/2] 解包 UnityPackage');
  const { stdout } = await runFile(
    'python',
    [extractorPath, '--manifest', manifestPath],
    { cwd: projectRoot, maxBuffer: 64 * 1024 * 1024 },
  );
  process.stdout.write(stdout.trimEnd() + '\n');
}

if (!extractOnly) {
  console.log('\n[2/2] Blender 批量导出 GLB');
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

console.log('\n完成。');
