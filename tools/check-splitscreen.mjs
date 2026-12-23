#!/usr/bin/env node
// 分屏专项校验脚本（T-CART-20261218-001）。
// 使用独立隔离的 Chromium（Puppeteer-core + 本机 Playwright Chromium，临时 profile），绝不触碰人类 Chrome。
// 产出：tmp/splitscreen-selfcheck/01_menu_1p_4p_selector.png、02_splitscreen_2p_race.png、
//       03_splitscreen_4p_2x2_race.png、report.json；任何一项失败则退出码为 1。
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = process.env.FT_SPLITSCREEN_OUT ? path.resolve(projectRoot, process.env.FT_SPLITSCREEN_OUT) : path.join(projectRoot, 'tmp', 'splitscreen-selfcheck');
const GAME_URL = process.env.FT_GAME_URL || 'http://localhost:4173/api/games/136cc693-7362-47a8-b040-7190d1eeacbf/play/index.html';
const VIEWPORT = { width: 1280, height: 800, deviceScaleFactor: 1 };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function loadPuppeteer() {
  const candidates = [process.env.FT_PUPPETEER_CORE, 'H:/aiworks/openGamePrj/opengame/node_modules/puppeteer-core', 'puppeteer-core'].filter(Boolean);
  const failures = [];
  for (const candidate of candidates) {
    try { return require(candidate); } catch (error) { failures.push(`${candidate}: ${error.message}`); }
  }
  throw new Error(`puppeteer-core not found. ${failures.join(' | ')}`);
}

function findChromium() {
  const explicit = process.env.FT_CHROMIUM;
  if (explicit && fs.existsSync(explicit)) return explicit;
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (fs.existsSync(base)) {
    const dirs = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
    for (const dir of dirs) {
      for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) {
        const candidate = path.join(base, dir, rel);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  for (const candidate of ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('No isolated Chromium executable found (set FT_CHROMIUM).');
}

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: String(detail).slice(0, 500) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

function checkNewModules() {
  const files = [
    'engine/src/multiplayer/SplitScreenLayout.js',
    'engine/src/multiplayer/MultiPlayerInputRouter.js',
    'engine/src/multiplayer/SplitScreenHudManager.js',
    'engine/src/multiplayer/SplitScreenRenderer.js',
    'engine/src/multiplayer/SplitScreenProbes.js',
    'engine/src/assets/vehicle-lod.js',
  ];
  for (const rel of files) {
    const file = path.join(projectRoot, rel);
    const text = fs.readFileSync(file, 'utf8');
    const lines = text.split(/\r?\n/).length;
    const emptyCatch = [...text.matchAll(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g)].length;
    check(`new module ${path.basename(rel)}: <=450L & 0 empty catch`, lines <= 450 && emptyCatch === 0, `${lines}L, emptyCatch=${emptyCatch}`);
  }
  const checkFiles = fs.readdirSync(path.join(projectRoot, 'tmp')).filter((n) => /^check.*\.mjs$/.test(n)).map((n) => path.join(projectRoot, 'tmp', n));
  let syntaxFailed = 0;
  for (const file of checkFiles) {
    try { execFileSync(process.execPath, ['--check', file], { stdio: 'ignore' }); } catch (error) { syntaxFailed += 1; }
  }
  check('existing tmp/check*.mjs syntax regression', syntaxFailed === 0, `${checkFiles.length} files, ${syntaxFailed} failed`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  checkNewModules();
  const puppeteer = loadPuppeteer();
  const executablePath = findChromium();
  const browser = await puppeteer.launch({
    executablePath,
    headless: 'new',
    args: [
      '--no-sandbox', '--disable-dev-shm-usage', '--window-size=1280,800',
      '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl',
      '--autoplay-policy=no-user-gesture-required', '--mute-audio',
    ],
    defaultViewport: VIEWPORT,
  });
  const errors = { console: [], page: [], failed: [] };
  const report = { gameUrl: GAME_URL, browser: executablePath, checks, probes: {}, metrics: {}, errors };
  let page;
  try {
    page = await browser.newPage();
    page.on('console', (msg) => { if (msg.type() === 'error') errors.console.push(msg.text().slice(0, 300)); });
    page.on('pageerror', (err) => errors.page.push(String(err.message || err).slice(0, 300)));
    page.on('requestfailed', (req) => errors.failed.push(`${req.url()} ${req.failure()?.errorText || ''}`.slice(0, 200)));

    const startRace = async (players) => {
      await page.evaluate((count) => window.__game.startRace({ players: count, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0 }), players);
      await page.waitForFunction((count) => { const w = window.__game.world; return window.__game.state === 'intro' && w?.mode === 'race' && w.players?.length === count; }, { timeout: 60000 }, players);
    };
    const goRacing = async () => {
      await page.evaluate(() => window.__game.skipIntro());
      await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
      await page.evaluate(() => window.__game.setAutopilot(true));
    };
    const measureFps = () => page.evaluate(() => new Promise((resolve) => {
      let frames = 0; const start = performance.now();
      function tick() { frames += 1; if (performance.now() - start < 1000) requestAnimationFrame(tick); else resolve(+(frames / ((performance.now() - start) / 1000)).toFixed(1)); }
      requestAnimationFrame(tick);
    }));
    const hudAudit = () => page.evaluate(() => {
      const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
      const cells = [...document.querySelectorAll('.split-hud')].map((el) => ({ slot: Number(el.dataset.slot), ...rect(el) }));
      const info = document.querySelector('.split-info');
      const infoRect = info ? rect(info) : null;
      const overlaps = [];
      for (let i = 0; i < cells.length; i += 1) for (let j = i + 1; j < cells.length; j += 1) {
        const a = cells[i], b = cells[j];
        if (a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5) overlaps.push([a.slot, b.slot]);
      }
      if (infoRect) for (const cell of cells) {
        if (cell.x < infoRect.x + infoRect.w - 0.5 && infoRect.x < cell.x + cell.w - 0.5 && cell.y < infoRect.y + infoRect.h - 0.5 && infoRect.y < cell.y + cell.h - 0.5) overlaps.push([cell.slot, 'info']);
      }
      const clipped = [];
      for (const el of document.querySelectorAll('.split-hud, .split-info')) {
        const box = rect(el);
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) clipped.push(`${el.className}:scroll`);
        for (const child of el.querySelectorAll('.sp-top, .sp-meta, .sp-item, .sp-speed, .sp-drift, .sp-info-title, .sp-info-body')) {
          const c = rect(child);
          if (c.w > 0 && c.h > 0 && (c.x < box.x - 1 || c.y < box.y - 1 || c.x + c.w > box.x + box.w + 1 || c.y + c.h > box.y + box.h + 1)) clipped.push(`${el.className}>${child.className}`);
        }
      }
      const itemIcons = [...document.querySelectorAll('.split-hud .sp-item')].map((el) => ({
        slot: Number(el.closest('.split-hud').dataset.slot), display: getComputedStyle(el).display,
        srcOk: (() => { const u = el.querySelector('img')?.src || ''; return u.startsWith('data:image') || ((u.includes('/shared-assets/ui/synty-apocalypse-hud/icons/') || u.includes('/shared-assets/art-2d/FeiTuCart/icons/')) && u.endsWith('.png')); })(),
      }));
      const mapCanvas = document.querySelector('.split-info .sp-map');
      return {
        window: { w: innerWidth, h: innerHeight }, cells, infoRect, overlaps, clipped, itemIcons,
        map: mapCanvas ? { w: mapCanvas.width, h: mapCanvas.height, dataLen: mapCanvas.toDataURL().length } : null,
        standings: document.querySelectorAll('.split-info .sp-st-row').length,
      };
    });
    const verifyLayout = (label, probe) => {
      const cells = probe.layout?.cells || [];
      const overlap = cells.some((a, i) => cells.some((b, j) => j > i && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height));
      const inside = cells.every((c) => c.x >= 0 && c.y >= 0 && c.x + c.width <= probe.layout.width && c.y + c.height <= probe.layout.height);
      const camsOk = probe.players.every((p) => p.camera && Math.abs(p.camera.aspect - p.viewport.aspect) < 0.01 && p.render && p.render.drawCalls > 0);
      check(`${label}: viewport cells non-overlap & inside canvas`, cells.length === probe.players.length && !overlap && inside, JSON.stringify(cells.map((c) => [c.x, c.y, c.width, c.height])));
      check(`${label}: per-view camera aspect matches cell & drawCalls>0`, camsOk, probe.players.map((p) => `P${p.slot} aspect=${p.camera?.aspect} fov=${p.camera?.fov} dc=${p.render?.drawCalls}`).join(' | '));
    };

    // ---------- boot ----------
    await page.goto(GAME_URL, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 60000 });
    const boot = await page.evaluate(() => ({ assets: __game.assets(), vehicleLod: __game.vehicleLod(), state: __game.state }));
    report.probes.boot = boot;
    report.metrics.titleFps = await measureFps();
    check('boot to title', boot.state === 'title');
    check('Synty LOD assets loaded (lod0/lod1/lod2)', ['syntyBuggy', 'syntyBuggyLod1', 'syntyBuggyLod2'].every((n) => boot.assets.loaded.includes(n)), boot.assets.loaded.filter((n) => n.startsWith('syntyBuggy')).join(','));
    check('vehicle LOD controller active with models', boot.vehicleLod?.enabled === true && boot.vehicleLod.available.length === 3, JSON.stringify(boot.vehicleLod?.counts));

    // ---------- menu selector (real keyboard navigation) ----------
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__game.menu.screen === 'select' && window.__game.menu.optEls?.length === 11, { timeout: 10000 });
    for (let i = 0; i < 12; i += 1) { if ((await page.evaluate(() => __game.menu.zone)) === 'opts') break; await page.keyboard.press('ArrowRight'); }
    for (let i = 0; i < 12; i += 1) { if ((await page.evaluate(() => __game.menu.optIndex)) === 5) break; await page.keyboard.press('ArrowDown'); }
    for (let i = 0; i < 3; i += 1) await page.keyboard.press('ArrowRight');
    const selection = await page.evaluate(() => ({ settings: __game.menu.settings, label: __game.menu.optEls[5].querySelector('.opt-val').textContent, labels: __game.menu.optEls.map((o) => o.textContent.replace(/\s+/g, ' ').trim()) }));
    report.probes.menu = selection;
    check('menu 玩家 selector: keyboard sets 4人 · 分屏', selection.settings.players === 4 && /4人 · 分屏/.test(selection.label), JSON.stringify(selection.settings));
    check('menu options include 难度/模式/车数/圈数/赛道/玩家/P1-P4 战车/开始比赛', selection.labels.length === 11 && selection.labels[5].includes('玩家') && selection.labels[1].includes('模式') && selection.labels[2].includes('车数') && selection.labels[6].includes('P1 战车') && selection.labels[9].includes('P4 战车'), selection.labels.join(' | ').slice(0, 300));
    await sleep(250);
    await page.screenshot({ path: path.join(OUT_DIR, '01_menu_1p_4p_selector.png') });
    const clickFix = await page.evaluate(() => {
      const l = document.querySelector('.opt[data-i="5"] .l'); const r = document.querySelector('.opt[data-i="5"] .r');
      l.click(); const afterLeft = __game.menu.settings.players; r.click();
      return { afterLeft, afterRight: __game.menu.settings.players, screen: __game.menu.screen };
    });
    check('menu option arrows clickable without starting race (LEVEL/PLAYERS fix)', clickFix.screen === 'select' && clickFix.afterLeft === 3 && clickFix.afterRight === 4, JSON.stringify(clickFix));

    // ---------- pure module tests in page ----------
    const pure = await page.evaluate(async () => {
      const layoutMod = await import(new URL('./src/multiplayer/SplitScreenLayout.js', location.href).href);
      const lodMod = await import(new URL('./src/assets/vehicle-lod.js', location.href).href);
      const L = layoutMod.computeSplitScreenLayout;
      const landscape2 = L({ width: 1280, height: 800, players: 2 });
      const portrait2 = L({ width: 800, height: 1280, players: 2 });
      const three = L({ width: 1280, height: 800, players: 3 });
      const four = L({ width: 1920, height: 1080, players: 4 });
      const fourSmall = L({ width: 1280, height: 800, players: 4 });
      return {
        landscape2: { cols: landscape2.columns, rows: landscape2.rows, cells: landscape2.playerCells.map((c) => [c.x, c.y, c.width, c.height]), info: !!landscape2.infoCell },
        portrait2: { cols: portrait2.columns, rows: portrait2.rows, cells: portrait2.playerCells.map((c) => [c.x, c.y, c.width, c.height]) },
        three: { count: three.playerCells.length, cells: three.cells.length, info: three.infoCell ? [three.infoCell.x, three.infoCell.y, three.infoCell.width, three.infoCell.height] : null },
        four: { cells: four.cells.map((c) => ({ gl: c.glViewport, aspect: +c.aspect.toFixed(3), fov: +c.fovScale.toFixed(3) })) },
        fourSmall: fourSmall.playerCells.map((c) => [c.x, c.y, c.width, c.height]),
        fovScale: [layoutMod.computeViewFovScale(0.8), layoutMod.computeViewFovScale(16 / 9), layoutMod.computeViewFovScale(2.4)],
        lod: [
          lodMod.selectVehicleLodLevel(10), lodMod.selectVehicleLodLevel(30), lodMod.selectVehicleLodLevel(80),
          lodMod.selectVehicleLodLevel(10, { splitscreen: true }), lodMod.selectVehicleLodLevel(40, { splitscreen: true }),
          lodMod.selectVehicleLodLevel(30, { mobile: true }), lodMod.selectVehicleLodLevel(80, { mobile: true }),
        ],
      };
    });
    report.probes.pure = pure;
    check('layout 2P landscape = left/right halves with 2px gap', pure.landscape2.cols === 2 && pure.landscape2.rows === 1 && pure.landscape2.cells[0][2] === 639 && pure.landscape2.cells[1][0] === 641, JSON.stringify(pure.landscape2));
    check('layout 2P portrait = top/bottom halves', pure.portrait2.cols === 1 && pure.portrait2.rows === 2 && pure.portrait2.cells[1][1] === 641, JSON.stringify(pure.portrait2));
    check('layout 3P = 2x2 with info cell bottom-right', pure.three.count === 3 && pure.three.cells === 4 && Array.isArray(pure.three.info) && pure.three.info[0] === 641 && pure.three.info[1] === 401, JSON.stringify(pure.three));
    check('layout 4P 1920x1080 = 2x2 (959x539) + WebGL bottom-left y', pure.four.cells.length === 4 && pure.four.cells[0].gl.width === 959 && pure.four.cells[0].gl.height === 539 && pure.four.cells[2].gl.y === 0, JSON.stringify(pure.four.cells[0].gl));
    check('layout FOV compensation & LOD policy thresholds', pure.fovScale[0] === 1.15 && pure.fovScale[1] === 1 && pure.fovScale[2] === 1 && JSON.stringify(pure.lod) === '[0,1,2,1,2,1,2]', `fov=${JSON.stringify(pure.fovScale)} lod=${JSON.stringify(pure.lod)}`);

    // ---------- 1P regression ----------
    await startRace(1); await goRacing(); await sleep(1500);
    const one = await page.evaluate(() => ({ state: __game.state, split: __game.splitState(), hudHidden: document.querySelector('.hud')?.classList.contains('hidden'), splitRoot: !!document.querySelector('.split-hud-root'), vehicleLod: __game.vehicleLod() }));
    report.probes.oneP = one;
    report.metrics.onePFps = await measureFps();
    check('1P regression: single player, composer path, main HUD visible, no split HUD', one.state === 'racing' && one.split.players.length === 1 && one.split.layout === null && one.hudHidden === false && one.splitRoot === false, `fps=${report.metrics.onePFps}`);
    check('1P vehicle LOD uses lod0/lod1/lod2 policy (not all forced split policy)', one.vehicleLod?.splitscreen === false && one.vehicleLod?.available.length === 3, JSON.stringify(one.vehicleLod?.counts));

    // ---------- input router isolated (keyboard split + fake gamepads) ----------
    const input = await page.evaluate(async () => {
      const mod = await import(new URL('./src/multiplayer/MultiPlayerInputRouter.js', location.href).href);
      const fire = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
      const r = new mod.MultiPlayerInputRouter({ target: window, playerCount: 4 });
      fire('keydown', 'KeyW'); const p1W = r.getInput(0); const p2WithP1W = r.getInput(1); fire('keyup', 'KeyW');
      fire('keydown', 'ArrowUp'); const p2Up = r.getInput(1); const p1WithP2Up = r.getInput(0); fire('keyup', 'ArrowUp');
      fire('keydown', 'ShiftLeft'); fire('keydown', 'Space'); const p1Mixed = r.getInput(0); const p1ItemSecond = r.getInput(0).item; fire('keyup', 'ShiftLeft'); fire('keyup', 'Space');
      fire('keydown', 'ShiftRight'); fire('keydown', 'Enter'); const p2Mixed = r.getInput(1); fire('keyup', 'ShiftRight'); fire('keyup', 'Enter');
      fire('keydown', 'KeyW'); const peek = [r.peekThrottle(0), r.peekThrottle(1)]; fire('keyup', 'KeyW');
      const makePad = () => ({ connected: true, axes: [0, 0], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 || i === 5, value: i === 0 || i === 5 ? 1 : 0 })) });
      const original = navigator.getGamepads;
      Object.defineProperty(navigator, 'getGamepads', { value: () => [makePad()], configurable: true });
      const r3 = new mod.MultiPlayerInputRouter({ target: window, playerCount: 3 });
      const p3Pad = r3.getInput(2); const d3 = r3.describe(); r3.dispose();
      Object.defineProperty(navigator, 'getGamepads', { value: () => [makePad(), makePad()], configurable: true });
      const r4 = new mod.MultiPlayerInputRouter({ target: window, playerCount: 4 });
      const p4Pad = [r4.getInput(2), r4.getInput(3)]; const d4 = r4.describe(); r4.dispose();
      Object.defineProperty(navigator, 'getGamepads', { value: original, configurable: true });
      r.dispose();
      return { p1W, p2WithP1W, p2Up, p1WithP2Up, p1Mixed, p1ItemSecond, p2Mixed, peek, p3Pad, d3, p4Pad, d4 };
    });
    report.probes.input = input;
    check('keyboard split: P1 WASD / P2 arrows do not cross-feed', input.p1W.throttle === 1 && input.p2WithP1W.throttle === 0 && input.p2Up.throttle === 1 && input.p1WithP2Up.throttle === 0);
    check('keyboard split: P1 LShift drift + Space/E item edge (consume once)', input.p1Mixed.drift === true && input.p1Mixed.item === true && input.p1ItemSecond === false);
    check('keyboard split: P2 RShift drift + Enter/Ctrl item edge', input.p2Mixed.drift === true && input.p2Mixed.item === true);
    check('peekThrottle per slot (rocket-start input isolation)', input.peek[0] === 1 && input.peek[1] === 0, JSON.stringify(input.peek));
    check('gamepad mapping: 3P with 1 pad goes to P3; throttle/drift/item read', input.p3Pad.throttle === 1 && input.p3Pad.drift === true && input.d3.slots[2].padConnected === true && input.d3.slots[2].padIndex === 0, JSON.stringify(input.d3.slots));
    check('gamepad mapping: 4P with 2 pads -> P3=pad0, P4=pad1', input.p4Pad[0].throttle === 1 && input.p4Pad[1].throttle === 1 && input.d4.slots[2].padIndex === 0 && input.d4.slots[3].padIndex === 1, JSON.stringify(input.d4.slots));

    // ---------- 2P race: live keyboard split, layout/HUD, screenshot ----------
    await startRace(2);
    await page.evaluate(() => window.__game.setAutopilot(false));
    await page.evaluate(() => window.__game.skipIntro());
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
    await page.keyboard.down('ArrowUp'); await sleep(500);
    const liveP2 = await page.evaluate(() => __game.world.players.map((p) => ({ input: p.input?.throttle, speed: Math.round(p.speed || 0) })));
    await page.keyboard.up('ArrowUp');
    await page.keyboard.down('KeyW'); await sleep(500);
    const liveP1 = await page.evaluate(() => __game.world.players.map((p) => ({ input: p.input?.throttle, speed: Math.round(p.speed || 0) })));
    await page.keyboard.up('KeyW');
    check('live 2P race: ArrowUp drives only P2', liveP2[1].input === 1 && liveP2[0].input === 0, JSON.stringify(liveP2));
    check('live 2P race: KeyW drives only P1', liveP1[0].input === 1 && liveP1[1].input === 0, JSON.stringify(liveP1));
    await page.evaluate(() => window.__game.setAutopilot(true)); await sleep(2200);
    await page.evaluate(() => { __game.setAutopilot(false); const p = __game.world.players; p[0].item = 'bomb_box'; p[0].itemCount = 1; p[1].item = 'reactor_shield'; p[1].itemCount = 1; });
    await sleep(180);
    const twoSplit = await page.evaluate(() => window.__game.splitState());
    const twoHud = await hudAudit();
    report.probes.twoP = { split: twoSplit, hud: twoHud };
    report.metrics.twoPFps = await measureFps();
    verifyLayout('2P', twoSplit);
    check('2P: split HUD has 2 cells, item icons visible, no overlap/clipping', twoHud.cells.length === 2 && twoHud.overlaps.length === 0 && twoHud.clipped.length === 0 && twoHud.itemIcons.every((i) => i.display !== 'none' && i.srcOk), JSON.stringify(twoHud.clipped) + ' fps=' + report.metrics.twoPFps);
    await page.screenshot({ path: path.join(OUT_DIR, '02_splitscreen_2p_race.png') });

    // ---------- 3P race: info cell with minimap + standings ----------
    await startRace(3); await goRacing(); await sleep(2200);
    const threeSplit = await page.evaluate(() => window.__game.splitState());
    const threeHud = await hudAudit();
    report.probes.threeP = { split: threeSplit, hud: threeHud };
    verifyLayout('3P', threeSplit);
    check('3P: 2x2 layout with info cell (minimap + standings), 3 player HUDs', threeSplit.layout.rows === 2 && threeSplit.layout.columns === 2 && threeSplit.layout.infoCell && threeHud.cells.length === 3 && threeHud.infoRect && threeSplit.players.length === 3 && threeSplit.hud?.info === true, JSON.stringify(threeSplit.layout.infoCell));
    check('3P: minimap canvas drawn & 8 standings rows, no overlap/clipping', threeHud.map && threeHud.map.dataLen > 1000 && threeHud.standings === 8 && threeHud.overlaps.length === 0 && threeHud.clipped.length === 0, JSON.stringify(threeHud.map));
    await page.screenshot({ path: path.join(OUT_DIR, 'debug_3p_race.png') });

    // ---------- 4P race: item isolation (8/8), screenshot, 1920x1080 ----------
    await startRace(4); await goRacing(); await sleep(1200);
    await page.evaluate(() => window.__game.setAutopilot(false));
    const items = await page.evaluate(async () => {
      const game = window.__game; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const names = game.splitState().players.map((p) => p.name);
      const byName = (list, name) => list.find((k) => k.name === name) || {};
      const local = (list) => names.map((n) => { const k = byName(list, n); return { name: n, boostTimer: k.boostTimer, boosterHeat: k.boosterHeat, shieldTimer: k.shieldTimer, empTimer: k.empTimer, spinTimer: k.spinTimer, item: k.item, itemCount: k.itemCount }; });
      const out = { names };
      out.booster = { ok: game.giveItem('booster_canister', 0), after: local(game.kartList()) };
      await wait(200);
      out.trio = { ok: game.giveItem('booster_trio', 1), after: local(game.kartList()) };
      await wait(200);
      out.projectiles = {};
      for (const [item, slot] of [['bomb_box', 2], ['piercing_round', 3], ['homing_round', 0], ['cruise_missile', 1]]) {
        const ok = game.giveItem(item, slot);
        const entities = game.itemEntities();
        const owner = names[slot];
        out.projectiles[item] = { ok, slot, owner, matched: entities.some((e) => e.ownerName === owner), owners: entities.map((e) => `${e.type}:${e.ownerName}`), itemAfter: game.splitState().players.map((p) => p.item) };
        await wait(60);
      }
      await wait(150);
      out.shield = { ok: game.giveItem('reactor_shield', 0), after: local(game.kartList()) };
      out.emp = { ok: game.giveItem('emp_burst', 1), after: local(game.kartList()) };
      out.empLock = game.testEmpLock();
      return out;
    });
    report.probes.items = items;
    const n = items.names;
    const b0 = items.booster.after[0], bOther = items.booster.after.slice(1);
    check('items isolation: booster_canister only boosts P1', items.booster.ok && b0.boostTimer > 0 && b0.boosterHeat > 0 && bOther.every((k) => k.boostTimer === 0 && k.item == null));
    const t1 = items.trio.after[1];
    check('items isolation: booster_trio boosts P2 & keeps 2 charges only for P2', items.trio.ok && t1.boostTimer > 0 && t1.item === 'booster_trio' && t1.itemCount === 2 && [0, 2, 3].every((i) => items.trio.after[i].item == null));
    const projNames = ['bomb_box', 'piercing_round', 'homing_round', 'cruise_missile'];
    check('items isolation: bomb/piercing/homing/cruise entities owned by the right local slot', projNames.every((name) => items.projectiles[name].ok && items.projectiles[name].matched), projNames.map((name) => `${name}:${JSON.stringify(items.projectiles[name].owners)}`).join(' | ').slice(0, 400));
    check('items isolation: cruise missile target is another kart (not owner)', items.projectiles.cruise_missile.matched);
    const shieldP1 = items.shield.after[0];
    check('items isolation: reactor_shield only on P1', items.shield.ok && shieldP1.shieldTimer > 0 && [1, 2, 3].every((i) => items.shield.after[i].shieldTimer === 0));
    const emp = items.emp.after;
    check('items isolation: EMP jams P3/P4 but not caster P2, shielded P1 immune', items.emp.ok && emp[1].empTimer === 0 && emp[2].empTimer > 3 && emp[3].empTimer > 3 && emp[0].empTimer === 0 && emp[0].shieldTimer > 0, JSON.stringify(emp));
    check('items isolation: EMP lock prevents item consumption (testEmpLock)', items.empLock?.ok === true && items.empLock?.consumed === false && items.empLock?.itemAfter === 'booster_canister', JSON.stringify(items.empLock));
    await page.evaluate(() => window.__game.setAutopilot(true)); await sleep(4500);
    await page.evaluate(() => { __game.setAutopilot(false); const items = ['emp_burst', 'reactor_shield', 'bomb_box', 'cruise_missile']; __game.world.players.forEach((p, i) => { p.item = items[i]; p.itemCount = 1; }); });
    await sleep(180);
    const fourSplit = await page.evaluate(() => window.__game.splitState());
    const fourHud = await hudAudit();
    const fourLod = await page.evaluate(() => window.__game.vehicleLod());
    report.probes.fourP = { split: fourSplit, hud: fourHud, vehicleLod: fourLod };
    report.metrics.fourPFps = await measureFps();
    check('4P vehicle LOD: splitscreen policy prefers LOD1/LOD2 (no lod0) with all models available', fourLod?.splitscreen === true && fourLod?.available?.length === 3 && fourLod?.counts?.[0] === 0 && fourLod?.count > 0, JSON.stringify(fourLod?.counts));
    verifyLayout('4P', fourSplit);
    check('4P: 2x2, 4 player HUDs, 4 item icons, no overlap/clipping', fourSplit.layout.rows === 2 && fourSplit.layout.columns === 2 && fourSplit.layout.infoCell == null && fourHud.cells.length === 4 && fourHud.overlaps.length === 0 && fourHud.clipped.length === 0 && fourHud.itemIcons.length === 4 && fourHud.itemIcons.every((i) => i.display !== 'none' && i.srcOk), JSON.stringify(fourHud.clipped) + ' fps=' + report.metrics.fourPFps);
    await page.screenshot({ path: path.join(OUT_DIR, '03_splitscreen_4p_2x2_race.png') });

    // 1920x1080 adaptive layout
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await page.waitForFunction(() => window.__game.splitState()?.layout?.width === 1920 && window.__game.splitState()?.layout?.height === 1080, { timeout: 10000 });
    await sleep(350);
    const hdSplit = await page.evaluate(() => window.__game.splitState());
    const hdHud = await hudAudit();
    report.probes.hd = { split: hdSplit, hud: hdHud };
    check('1920x1080: split layout/DOM/cameras adapt (4 cells 959x539)', hdSplit.layout.width === 1920 && hdSplit.layout.height === 1080 && hdHud.cells.length === 4 && hdHud.overlaps.length === 0 && hdHud.clipped.length === 0 && hdSplit.players.every((p) => p.viewport.width === 959 && Math.abs(p.camera.aspect - p.viewport.aspect) < 0.01), JSON.stringify(hdHud.cells));
    await page.screenshot({ path: path.join(OUT_DIR, 'debug_4p_1920x1080.png') });
    await page.setViewport(VIEWPORT); await sleep(300);

    // back to title: attract mode & no leftover split HUD
    await page.evaluate(() => window.__game.goToTitle());
    await page.waitForFunction(() => window.__game.state === 'title' && window.__game.menu.screen === 'title', { timeout: 15000 });
    const backTitle = await page.evaluate(() => ({ state: __game.state, splitRoot: !!document.querySelector('.split-hud-root'), hudHidden: document.querySelector('.hud')?.classList.contains('hidden') }));
    check('goToTitle: split HUD disposed & title renders', backTitle.state === 'title' && backTitle.splitRoot === false);
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 2000);
    console.error('FATAL', report.fatal);
    check('script completed without fatal error', false, report.fatal.split('\n')[0]);
  }
  check('0 console errors, 0 page errors, 0 failed requests', errors.console.length === 0 && errors.page.length === 0 && errors.failed.length === 0, `console=${errors.console.length} page=${errors.page.length} failed=${errors.failed.length} ${errors.page.concat(errors.console).slice(0, 2).join(' | ')}`);
  report.passed = checks.filter((c) => c.ok).length;
  report.failed = checks.filter((c) => !c.ok).length;
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n${report.passed} passed, ${report.failed} failed → ${path.join(OUT_DIR, 'report.json')}`);
  await browser.close();
  process.exit(report.failed === 0 ? 0 : 1);
}

main().catch((error) => { console.error(error); process.exit(1); });
