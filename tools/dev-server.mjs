// 本地试玩启动器：只负责指定站点根目录与端口，服务器实现来自通用模块 static-dev-server。
// 用法：node tools/dev-server.mjs [--open]
// Decision 96 Wave 2: /shared-assets 零拷贝挂载仓外 ../SharedAssets（Batch A Canon vehicles GLB），
// 不复制任何商业二进制进 FeiTuCart 仓库；挂载缺失时由游戏回退程序化卡丁车。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticDevServer } from '../engine/vendor/FTCommonTools/static-dev-server/StaticDevServer.js';

const rootDirectory = fileURLToPath(new URL('../engine/', import.meta.url));
const port = Number(process.env.PORT ?? 4190);
const openBrowser = process.argv.includes('--open');
const sharedAssetsDirectory = path.resolve(rootDirectory, '../../SharedAssets');
const sharedAssetsMounted = fs.existsSync(sharedAssetsDirectory);

await startStaticDevServer({
  rootDirectory,
  port,
  openBrowser,
  // Explicit mount marker: only dev-server with a real zero-copy mount injects it.
  // A plain static server has no marker, so the game never probes /shared-assets (0 requests / 0 404).
  injectHtmlHead: sharedAssetsMounted ? '<script>window.__ftSharedAssetsMounted = true;</script>' : '',
  virtualMounts: sharedAssetsMounted ? {
    '/shared-assets': sharedAssetsDirectory,
  } : {},
});

process.stdout.write('按 Ctrl+C 结束服务。\n');
