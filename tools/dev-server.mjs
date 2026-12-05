// 本地试玩启动器：只负责指定站点根目录与端口，服务器实现来自通用模块 static-dev-server。
// 用法：node tools/dev-server.mjs [--open]
import { fileURLToPath } from 'node:url';
import { startStaticDevServer } from '../engine/vendor/FTCommonTools/static-dev-server/StaticDevServer.js';

const rootDirectory = fileURLToPath(new URL('../engine/', import.meta.url));
const port = Number(process.env.PORT ?? 4190);
const openBrowser = process.argv.includes('--open');

await startStaticDevServer({
  rootDirectory,
  port,
  openBrowser,
});

process.stdout.write('按 Ctrl+C 结束服务。\n');
