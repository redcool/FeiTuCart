// 子模块守卫。新克隆下来必须先 git submodule update --init，否则引擎会因缺文件而 404。
// 本脚本在缺少子模块内容时给出明确指令，而不是让游戏静默失败。
// 用法：node tools/check-submodules.mjs
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const gitModulesPath = path.join(projectRoot, '.gitmodules');

if (!existsSync(gitModulesPath)) {
  console.log('没有 .gitmodules，本项目未使用子模块。');
  process.exit(0);
}

const text = await readFile(gitModulesPath, 'utf8');
// 只取 path 行，够用且不依赖 git 命令。
const paths = [...text.matchAll(/^\s*path\s*=\s*(.+)$/gm)].map(match => match[1].trim());

let missing = 0;
for (const relativePath of paths) {
  const absolutePath = path.join(projectRoot, relativePath);
  let isEmpty = true;
  if (existsSync(absolutePath)) {
    const entries = await readdir(absolutePath).catch(() => []);
    isEmpty = entries.length === 0;
  }
  if (isEmpty) {
    missing += 1;
    console.error(`缺少子模块内容：${relativePath}`);
  } else {
    console.log(`子模块就绪：${relativePath}`);
  }
}

if (missing > 0) {
  console.error('\n请先初始化子模块：');
  console.error('  git submodule update --init --recursive');
  process.exit(1);
}

console.log('\n全部子模块就绪。');
