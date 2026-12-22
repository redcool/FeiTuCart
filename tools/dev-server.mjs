// 本地试玩启动器：只负责指定站点根目录与端口；服务器实现来自本仓 tools/local-static-dev-server.mjs
// （FTCommonTools 通用模块的本地派生副本，新增 injectHtmlHead 以注入零拷贝挂载标记，不改共享子模块）。
// 用法：node tools/dev-server.mjs [--open]
// Decision 96 Wave 2: /shared-assets 零拷贝挂载仓外 ../SharedAssets（Batch A Canon vehicles GLB），
// 不复制任何商业二进制进 FeiTuCart 仓库；挂载缺失时由游戏回退程序化卡丁车。
// Decision 101 Wave 3: 仅当 ../SharedAssets 存在时注入 window.__ftSharedAssetsMounted = true；
// 普通静态服务无标记 → SharedAssetGate 跳过全部 /shared-assets 请求（0 请求/0-404/0 console error）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startStaticDevServer } from './local-static-dev-server.mjs';

const rootDirectory = fileURLToPath(new URL('../engine/', import.meta.url));
const port = Number(process.env.PORT ?? 4190);
const openBrowser = process.argv.includes('--open');
const sharedAssetsDirectory = path.resolve(rootDirectory, '../../SharedAssets');
const sharedAssetsMounted = fs.existsSync(sharedAssetsDirectory);
const ftCommonDirectory = path.resolve(rootDirectory, '../../FTCommonTools');
const ftEngineDirectory = path.resolve(rootDirectory, '../../FTEngine');
const ftCommonMounted = fs.existsSync(ftCommonDirectory);
const ftEngineMounted = fs.existsSync(ftEngineDirectory);
const mountMarkers = [
  sharedAssetsMounted ? 'window.__ftSharedAssetsMounted = true;' : '',
  ftCommonMounted ? 'window.__ftCommonMounted = true;' : '',
  ftEngineMounted ? 'window.__ftEngineMounted = true;' : '',
].filter(Boolean);
const virtualMounts = {
  ...(sharedAssetsMounted ? { '/shared-assets': sharedAssetsDirectory } : {}),
  ...(ftCommonMounted ? { '/ft-common': ftCommonDirectory } : {}),
  ...(ftEngineMounted ? { '/ft-engine': ftEngineDirectory } : {}),
};

await startStaticDevServer({
  rootDirectory,
  port,
  openBrowser,
  // Zero-copy sibling mount markers: only injected when the real sibling directories exist. A plain static server
  // has no markers, so the game never probes /shared-assets, /ft-common or /ft-engine (0 requests / 0 404).
  injectHtmlHead: mountMarkers.length ? `<script>${mountMarkers.join('')}</script>` : '',
  virtualMounts,
});

process.stdout.write('按 Ctrl+C 结束服务。\n');
