// Unity 资源包解包工具。
// .unitypackage 本质是 tar.gz，每个条目是一个随机 GUID 目录，内含：
//   pathname  原始资源路径（如 Assets/PolygonApocalypse/Models/.../SM_Veh_Buggy_01.fbx）
//   asset     资源二进制本体
// 本脚本按 pathname 还原出原始目录树，便于后续挑模型与转 GLB。
// 用法：node tools/extract-unitypackage.mjs <包路径> <输出目录>
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, readdir, mkdir, copyFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const runFile = promisify(execFile);

const packagePath = process.argv[2];
const outputDirectory = process.argv[3];

if (!packagePath || !outputDirectory) {
  console.error('用法：node tools/extract-unitypackage.mjs <包路径> <输出目录>');
  process.exit(1);
}
if (!existsSync(packagePath)) {
  console.error(`找不到资源包：${packagePath}`);
  process.exit(1);
}

const stagingDirectory = path.join(outputDirectory, '.staging');
await rm(stagingDirectory, { recursive: true, force: true });
await mkdir(stagingDirectory, { recursive: true });

console.log(`解压中：${path.basename(packagePath)}`);
// Windows 自带 bsdtar，可直接处理 tar.gz；-C 指定解包目标。
await runFile('tar', ['-xzf', packagePath, '-C', stagingDirectory], {
  maxBuffer: 64 * 1024 * 1024,
});

const entryDirectories = await readdir(stagingDirectory, { withFileTypes: true });
const statistics = new Map();
let restored = 0;
let skipped = 0;

for (const entry of entryDirectories) {
  if (!entry.isDirectory()) continue;
  const entryPath = path.join(stagingDirectory, entry.name);
  const pathnameFile = path.join(entryPath, 'pathname');
  const assetFile = path.join(entryPath, 'asset');
  if (!existsSync(pathnameFile) || !existsSync(assetFile)) {
    skipped += 1;
    continue;
  }

  const relativePath = (await readFile(pathnameFile, 'utf8')).trim();
  // 只还原 Assets/ 下的真实资源，跳过目录条目与空路径。
  if (!relativePath || relativePath.endsWith('/')) {
    skipped += 1;
    continue;
  }

  const destination = path.join(outputDirectory, relativePath);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(assetFile, destination);

  const extension = path.extname(relativePath).toLowerCase();
  statistics.set(extension, (statistics.get(extension) ?? 0) + 1);
  restored += 1;
}

await rm(stagingDirectory, { recursive: true, force: true });

console.log(`还原 ${restored} 个文件，跳过 ${skipped} 个条目`);
const summary = [...statistics.entries()]
  .sort((left, right) => right[1] - left[1])
  .slice(0, 8)
  .map(([extension, count]) => `${extension || '(无扩展名)'} ${count}`)
  .join('，');
console.log(`格式分布：${summary}`);
