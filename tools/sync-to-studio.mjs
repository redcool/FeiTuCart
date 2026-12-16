// 把 engine 层同步到 OpenGame Studio 的游戏目录，供 Studio 试玩与发布使用。
// content 层是唯一真源，engine 是运行产物；本脚本单向复制（工程 → Studio）。
// 用法：node tools/sync-to-studio.mjs [目标游戏目录]
import { cp, rm, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

// 默认同步到正式游戏记录（废土狂飙，Studio 试玩入口）。
// 旧的引擎基座验证草稿 d3cc45ac… 已不再作为试玩目标。
const defaultTarget = 'H:\\aiworks\\openGamePrj\\opengame-data\\games\\136cc693-7362-47a8-b040-7190d1eeacbf';
const targetDirectory = process.argv[2] ?? defaultTarget;

const copyEntries = ['index.html', 'src', 'vendor'];
// assets 目录由 Studio 管理（封面、试玩截图都在里面），只同步我们自己导入的模型子目录。
const copyModelAssets = 'assets/models';

await mkdir(targetDirectory, { recursive: true });
for (const entry of copyEntries) {
  const source = path.join(projectRoot, 'engine', entry);
  const destination = path.join(targetDirectory, entry);
  await rm(destination, { recursive: true, force: true });
  await cp(source, destination, { recursive: true });
  console.log(`已同步 engine/${entry}`);
}

// 模型资源单独处理，避免删掉 Studio 的封面与试玩截图。
const modelSource = path.join(projectRoot, 'engine', copyModelAssets);
const modelDestination = path.join(targetDirectory, copyModelAssets);
await rm(modelDestination, { recursive: true, force: true });
await cp(modelSource, modelDestination, { recursive: true });
console.log(`已同步 engine/${copyModelAssets}`);

console.log(`\n同步完成 → ${targetDirectory}`);
console.log('注意：Studio 侧的 assets/ 与 game.json 由 Studio 管理，本脚本不覆盖。');
