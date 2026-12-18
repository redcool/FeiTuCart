#!/usr/bin/env node
// 4P 2×2 分屏实录：隔离 Chromium（CDP Page.startScreencast 抓页面合成帧）+ ffmpeg 编码 H.264 MP4。
// 绝不触碰人类 Chrome。产出 tmp/splitscreen-selfcheck/01_feitucart_4p_splitscreen_race.mp4。
// 用法：node tools/record-splitscreen.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(projectRoot, 'tmp', 'splitscreen-selfcheck');
const FRAME_DIR = path.join(projectRoot, 'tmp', 'split-check', 'record-frames');
const GAME_URL = process.env.FT_GAME_URL || 'http://localhost:4173/api/games/136cc693-7362-47a8-b040-7190d1eeacbf/play/index.html';
const FFMPEG = process.env.FT_FFMPEG || 'H:/Program Files/ffmpeg/bin/ffmpeg.exe';
const FFPROBE = process.env.FT_FFPROBE || 'H:/Program Files/ffmpeg/bin/ffprobe.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function loadPuppeteer() {
  const candidates = [process.env.FT_PUPPETEER_CORE, 'H:/aiworks/openGamePrj/opengame/node_modules/puppeteer-core', 'puppeteer-core'].filter(Boolean);
  const failures = [];
  for (const candidate of candidates) {
    try { return require(candidate); } catch (error) { failures.push(`${candidate}: ${error.message}`); }
  }
  throw new Error(`puppeteer-core not found (set FT_PUPPETEER_CORE). ${failures.join(' | ')}`);
}

function findChromium() {
  if (process.env.FT_CHROMIUM && fs.existsSync(process.env.FT_CHROMIUM)) return process.env.FT_CHROMIUM;
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (fs.existsSync(base)) {
    for (const dir of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
      for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) {
        const candidate = path.join(base, dir, rel);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error('No isolated Chromium executable found (set FT_CHROMIUM).');
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.rmSync(FRAME_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAME_DIR, { recursive: true });
  const puppeteer = loadPuppeteer();
  const browser = await puppeteer.launch({
    executablePath: findChromium(),
    headless: 'new',
    args: [
      '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,800',
      '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl',
      '--autoplay-policy=no-user-gesture-required', '--mute-audio',
    ],
    defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
  });
  const page = await browser.newPage();
  const errors = { console: [], page: [], failed: [] };
  page.on('console', (msg) => { if (msg.type() === 'error') errors.console.push(msg.text().slice(0, 300)); });
  page.on('pageerror', (err) => errors.page.push(String(err.message || err).slice(0, 300)));
  page.on('requestfailed', (req) => errors.failed.push(`${req.url()} ${req.failure()?.errorText || ''}`.slice(0, 200)));
  const report = { gameUrl: GAME_URL, frames: 0, fps: 0, durationSec: 0, itemReleases: [], probes: {}, errors };

  try {
    await page.goto(GAME_URL, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 60000 });
    await page.evaluate(() => window.__game.startRace({ players: 4, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0 }));
    await page.waitForFunction(() => { const w = window.__game.world; return window.__game.state === 'intro' && w?.mode === 'race' && w.players?.length === 4; }, { timeout: 60000 });
    await page.evaluate(() => window.__game.setAutopilot(true));
    await page.evaluate(() => window.__game.skipIntro());

    const client = await page.createCDPSession();
    const frames = [];
    let recording = true;
    const startedAt = Date.now();
    client.on('Page.screencastFrame', (frame) => {
      if (recording) frames.push({ t: Date.now() - startedAt, data: frame.data });
      client.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {
        // 停录瞬间在途 ack 被关闭拒绝属于预期噪声，单独计数，不冒充页面错误。
        report.ackErrors = (report.ackErrors || 0) + 1;
      });
    });
    await client.send('Page.startScreencast', { format: 'jpeg', quality: 86, maxWidth: 1280, maxHeight: 800, everyNthFrame: 1 });

    // 等 GO（倒计时 3.5s；用状态而不是固定睡眠）
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
    const goAt = Date.now() - startedAt;
    report.goAtMs = goAt;

    // 发车后在约 15 秒里按节奏释放废土道具（每个本地玩家都会用到），其余由 AI 车手自动漂移 / 捡道具。
    // 注意 EMP 会锁住被干扰玩家的道具约 4 秒（这正是真实规则），所以先放完全部 8 件道具，再放 EMP 互坑，
    // 让每次释放都成功，同时保留“被干扰期间不能使用道具”的展示。
    const schedule = [
      [350, 0, 'booster_canister'],
      [1000, 1, 'booster_trio'],
      [1700, 2, 'bomb_box'],
      [2400, 3, 'homing_round'],
      [3300, 0, 'reactor_shield'],
      [4300, 2, 'piercing_round'],
      [5300, 3, 'cruise_missile'],
      [6300, 1, 'reactor_shield'],
      [7000, 2, 'emp_burst'],
      [12500, 0, 'reactor_shield'],
      [13300, 3, 'booster_canister'],
      [14000, 1, 'piercing_round'],
    ];
    const raceStart = Date.now();
    for (const [atMs, slot, item] of schedule) {
      const wait = raceStart + atMs - Date.now();
      if (wait > 0) await sleep(wait);
      const result = await page.evaluate((slotIndex, itemId) => {
        const ok = window.__game.giveItem(itemId, slotIndex);
        const players = window.__game.players();
        return { ok, speed: players[slotIndex]?.speed ?? null, place: players[slotIndex]?.place ?? null };
      }, slot, item);
      report.itemReleases.push({ atMs: Date.now() - raceStart, slot, item, ...result });
    }
    await sleep(Math.max(0, raceStart + 15000 - Date.now()));
    report.probes.split = await page.evaluate(() => window.__game.splitState());
    report.probes.vehicleLod = await page.evaluate(() => window.__game.vehicleLod());
    report.probes.gameErrors = await page.evaluate(() => window.__game.errors());
    recording = false;
    await client.send('Page.stopScreencast');

    for (let index = 0; index < frames.length; index += 1) {
      const name = `frame-${String(index + 1).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(FRAME_DIR, name), Buffer.from(frames[index].data, 'base64'));
    }
    const durationSec = frames.length > 1 ? (frames[frames.length - 1].t - frames[0].t) / 1000 : 0;
    const averageFps = durationSec > 0 ? (frames.length - 1) / durationSec : 0;

    const output = path.join(OUT_DIR, '01_feitucart_4p_splitscreen_race.mp4');
    // 用实测平均帧率读图片序列，再统一输出 30fps H.264（避免 concat 图片时长被 ffmpeg 额外拉长）。
    const ffmpeg = spawnSync(FFMPEG, [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-framerate', averageFps.toFixed(4), '-i', path.join(FRAME_DIR, 'frame-%05d.jpg'),
      '-vf', 'fps=30', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', output,
    ], { encoding: 'utf8' });
    report.ffmpeg = { status: ffmpeg.status, stderr: (ffmpeg.stderr || '').slice(-800) };
    const probe = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size', '-of', 'json', output], { encoding: 'utf8' });
    report.ffprobe = probe.status === 0 ? JSON.parse(probe.stdout) : { error: (probe.stderr || '').slice(-500) };
    report.frames = frames.length;
    report.fps = Number(averageFps.toFixed(2));
    report.durationSec = Number(durationSec.toFixed(2));
    report.output = output;
    report.outputBytes = fs.existsSync(output) ? fs.statSync(output).size : 0;

    // 抽帧供亲眼目检（4 个时间点）。
    report.previewFrames = [];
    const previewTimes = [3.0, 6.0, 10.0, 14.0];
    for (let index = 0; index < previewTimes.length; index += 1) {
      const preview = path.join(FRAME_DIR, `preview-${String(index + 1).padStart(2, '0')}.jpg`);
      const cut = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(previewTimes[index]), '-i', output, '-frames:v', '1', '-q:v', '2', preview], { encoding: 'utf8' });
      if (cut.status === 0) report.previewFrames.push(preview);
    }
    console.log(`frames=${frames.length} fps=${report.fps} duration=${report.durationSec}s size=${report.outputBytes}B`);
    console.log('ffprobe:', JSON.stringify(report.ffprobe).slice(0, 300));
    console.log('itemReleases:', report.itemReleases.map((r) => `${r.item}@P${r.slot + 1}:${r.ok}`).join(', '));
    console.log('gameErrors:', JSON.stringify(report.probes.gameErrors), 'consoleErrors:', errors.console.length, 'pageErrors:', errors.page.length, 'failed:', errors.failed.length);
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 2000);
    console.error('FATAL', report.fatal);
  }
  fs.writeFileSync(path.join(projectRoot, 'tmp', 'split-check', 'record-result.json'), JSON.stringify(report, null, 2), 'utf8');
  await browser.close();
  const ok = !report.fatal && report.frames > 30 && report.ffmpeg?.status === 0 && report.ffprobe?.streams?.[0]?.codec_name === 'h264' && errors.console.length === 0 && errors.page.length === 0;
  console.log(ok ? 'RECORD OK' : 'RECORD FAILED');
  process.exit(ok ? 0 : 1);
}

main().catch((error) => { console.error(error); process.exit(1); });
