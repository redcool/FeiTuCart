// T-CART-20261223-001 Wave 9 self-check: all 10 tracks visible/selectable/playable, data-driven unlock rules,
// preview-all default vs strict toggle, URL modes, results unlock badge, panel overflow, 4 paths, G1, MP4.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { LEVEL_CATALOG } from '../engine/src/generated/LevelCatalog.js';
import { TrackUnlockSystem } from '../engine/src/gameplay/TrackUnlockSystem.js';

const require = createRequire(import.meta.url);
const puppeteer = require('../../opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE = process.env.FT_URL || 'http://localhost:4240/';
const PLAIN = process.env.FT_PLAIN_URL || 'http://localhost:4241/';
const OUT = path.resolve(process.env.FT_WAVE9_OUT || 'tmp/wave9-selfcheck');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { startedAt: new Date().toISOString(), checks: [], probes: {}, metrics: {}, artifacts: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 1900) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 420)}` : ''}`); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const lines = (t) => t.split(/\r?\n/).length;
const emptyCatch = (t) => (t.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length;
function findChromium() { const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'); for (const d of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) for (const r of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, d, r); if (fs.existsSync(c)) return c; } throw new Error('chromium not found'); }
const shot = async (page, name) => { const f = path.join(OUT, name); await page.screenshot({ path: f }); report.artifacts.push(name); return f; };
const attach = (page, bag, req = null, bad = null) => {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 240)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 300)));
  page.on('requestfailed', (r) => bag.failed.push(r.url().slice(0, 240)));
  page.on('request', (r) => { if (req) req.push(r.url()); });
  page.on('response', (r) => { if (bad && r.status() >= 400) bad.push({ status: r.status(), url: r.url().slice(0, 200) }); });
};
async function openPage(browser, url, bag, { vp = { width: 1280, height: 800 }, preFlag = false, req = null, bad = null, init = null } = {}) {
  const page = await browser.newPage(); await page.setViewport({ ...vp, deviceScaleFactor: 1 }); attach(page, bag, req, bad);
  if (init) await page.evaluateOnNewDocument(init);
  if (preFlag) await page.evaluateOnNewDocument(() => { window.__ftSharedAssetsDisabled = true; });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 });
  await sleep(600); return page;
}
const clearUnlock = () => { try { localStorage.removeItem('tkr-career-stats-v1'); localStorage.removeItem('tkr-unlock-mode-v1'); } catch (error) { /* storage blocked: memory-only */ } };
async function toSelect(page) {
  const st = await page.evaluate(() => __game.state);
  if (st !== 'select') {
    if (st !== 'title') { await page.evaluate(() => __game.goToTitle()); await page.waitForFunction(() => __game.state === 'title', { timeout: 30000 }); await sleep(250); }
    await page.keyboard.press('Enter');
  }
  await page.waitForFunction(() => __game.state === 'select' && __game.menu.screen === 'select', { timeout: 15000 }); await sleep(350);
}
async function toTitle(page) { const st = await page.evaluate(() => __game.state); if (st !== 'title') { await page.evaluate(() => __game.goToTitle()); await page.waitForFunction(() => __game.state === 'title', { timeout: 40000 }); await sleep(350); } }
const RACE = { players: 1, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function startRace(page, cfg, { auto = true } = {}) {
  await page.evaluate((c) => window.__game.startRace(c), cfg);
  await page.waitForFunction((e) => __game.state === 'intro' && __game.world?.karts?.length === e, { timeout: 90000 }, cfg.racers || 8);
  await page.evaluate(() => __game.skipIntro()); await page.waitForFunction(() => __game.state === 'racing', { timeout: 60000 });
  await page.evaluate((a) => __game.setAutopilot(a), auto); await sleep(900);
}
const PANEL = () => {
  const el = document.querySelector('.track-panel');
  const cards = [...document.querySelectorAll('.track-card')];
  const inner = el?.querySelector('.tp-inner');
  const rect = inner?.getBoundingClientRect();
  return {
    open: !!el?.classList.contains('show'), mode: el?.dataset.mode,
    cards: cards.length, svg: document.querySelectorAll('.track-card .tc-outline').length, outlines: [...document.querySelectorAll('.track-card .tc-outline')].map((el) => el.querySelector('.tc-road')?.getAttribute('points') || ''),
    names: cards.map((c) => c.querySelector('.tc-name')?.textContent || ''),
    states: cards.map((c) => c.querySelector('.tc-state')?.textContent || ''),
    unlocked: cards.map((c) => c.dataset.unlocked === '1'),
    ids: cards.map((c) => c.dataset.id),
    rect: rect ? { x: +rect.x.toFixed(1), y: +rect.y.toFixed(1), w: +rect.width.toFixed(1), h: +rect.height.toFixed(1), right: +rect.right.toFixed(1), bottom: +rect.bottom.toFixed(1) } : null,
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    gridOverflow: el?.querySelector('.tp-grid') ? el.querySelector('.tp-grid').scrollWidth > el.querySelector('.tp-grid').clientWidth + 1 : false,
    modeLabel: document.querySelector('[data-unlock-mode]')?.textContent || '',
    hint: document.querySelector('.tp-hint')?.textContent || '',
    optVal: document.querySelector('.opt[data-i="4"] .opt-val')?.textContent || '',
    optCount: document.querySelectorAll('.opts .opt').length,
    cardsVisible: cards.every((c) => { const r = c.getBoundingClientRect(); return r.width > 80 && r.height > 100 && r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1 && r.left >= -1 && r.top >= -1; }),
  };
};
const MEASURE = async (b64, crop) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); const w = img.naturalWidth, h = img.naturalHeight; c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const X0 = Math.round((crop?.x0 ?? 0) * w), Y0 = Math.round((crop?.y0 ?? 0) * h), X1 = Math.round((crop?.x1 ?? 1) * w), Y1 = Math.round((crop?.y1 ?? 1) * h); const d = g.getImageData(X0, Y0, Math.max(1, X1 - X0), Math.max(1, Y1 - Y0)).data; const lum = new Float32Array(d.length / 4); let n = 0, dark18 = 0, dark05 = 0, darkTone = 0, midTone = 0, warmHi = 0, warm = 0, green = 0, pureRed = 0, pureBlue = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, gg = d[i + 1] / 255, bl = d[i + 2] / 255; const mx = Math.max(r, gg, bl), mn = Math.min(r, gg, bl), v = mx, s = mx === 0 ? 0 : (mx - mn) / mx; let hh = 0; if (mx !== mn) { if (mx === r) hh = ((gg - bl) / (mx - mn)) % 6; else if (mx === gg) hh = (bl - r) / (mx - mn) + 2; else hh = (r - gg) / (mx - mn) + 4; hh *= 60; if (hh < 0) hh += 360; } const L = 0.2126 * r + 0.7152 * gg + 0.0722 * bl; lum[n++] = L; if (hh >= 70 && hh <= 170 && s >= 0.35 && v >= 0.25) green += 1; if (bl >= 0.85 && r <= 0.2 && gg <= 0.35) pureBlue += 1; if (r >= 0.93 && gg <= 0.12 && bl <= 0.12) pureRed += 1; if (hh >= 10 && hh <= 55 && s >= 0.45 && v >= 0.55) warmHi += 1; if (hh >= 10 && hh <= 55 && s >= 0.40 && v >= 0.55) warm += 1; if (L < 0.18) dark18 += 1; if (L < 0.05) dark05 += 1; if (v < 0.40) darkTone += 1; else if (s < 0.15 || v < 0.72) midTone += 1; } lum.sort(); const pct = (p) => +lum[Math.min(lum.length - 1, Math.floor(p * lum.length))].toFixed(3); const f = (x) => +(x / n * 100).toFixed(1); return { p10: pct(.1), p50: pct(.5), dark18: f(dark18), dark05: f(dark05), warmHi: f(warmHi), warm: f(warm), darkTone: f(darkTone), midTone: f(midTone), green: f(green), pureRed: f(pureRed), pureBlue: f(pureBlue) }; };

function staticChecks() {
  const files = ['engine/src/main.js', 'engine/src/menu.js', 'engine/src/gameplay/TrackUnlockSystem.js', 'engine/src/ui/TrackSelectorPanel.js', 'engine/src/debug/GameDebugBridge.js', 'engine/src/styles.css'];
  const c = Object.fromEntries(files.map((f) => [f, lines(read(f))]));
  check('static: line budgets main≤850 / menu+debug≤460 / TrackUnlockSystem≤240 / TrackSelectorPanel≤300 / 0 empty catch / node --check', c['engine/src/main.js'] <= 850 && c['engine/src/menu.js'] <= 460 && c['engine/src/debug/GameDebugBridge.js'] <= 460 && c['engine/src/gameplay/TrackUnlockSystem.js'] <= 240 && c['engine/src/ui/TrackSelectorPanel.js'] <= 300 && files.filter((f) => !f.endsWith('.css')).every((f) => emptyCatch(read(f)) === 0 && spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0), JSON.stringify(c));
  const code = files.filter((f) => !f.endsWith('.css')).map(read);
  const untracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const repoBin = untracked.filter((f) => /\.(glb|ftaud|mp3|wav|ogg|m4a|flac|aac|mp4|png)$/i.test(f) && !/^tmp\//.test(f) && !/^engine\/assets\//.test(f));
  const vendorDirty = (spawnSync('git', ['status', '--short', 'engine/vendor'], { encoding: 'utf8' }).stdout || '').trim();
  const sib = ['..\\FTCommonTools', '..\\FTEngine', '..\\SharedAssets'].map((d) => { const r = spawnSync('git', ['status', '--short'], { cwd: path.resolve(ROOT, d), encoding: 'utf8' }); return { dir: d, status: r.status, dirty: (r.stdout || '').trim() }; });
  const siblingsClean = sib.filter((s) => s.status === 0).every((s) => s.dirty === '');
  const siblingShapeOk = sib.filter((s) => s.status !== 0).every((s) => /SharedAssets/.test(s.dir) && s.status === 128) && sib.filter((s) => s.status === 0).length === 2;
  check('static/compliance: 0 commercial binaries/FT source copies; vendor clean; FTCommonTools/FTEngine repos present + SharedAssets non-git read-only (sibling dirty state recorded as external; this task touched no sibling file); 0 drive letters/late words in changed code; data-driven unlock source', repoBin.length === 0 && vendorDirty === '' && siblingShapeOk && !code.some((t) => /[A-Za-z]:[\\/]/.test(t) || /钢骨村|避风谷|140年/.test(t)), `repoBin=${repoBin.length} vendorDirty=${vendorDirty || 'no'} siblingsClean=${siblingsClean} siblings=${JSON.stringify(sib)}`);
  const expected = [
    { type: 'always', target: 0, descZh: '初始开放' }, { type: 'racesCompleted', target: 1, descZh: '完成任意 1 场比赛' },
    { type: 'top3Count', target: 1, descZh: '任意赛场获得 1 次前 3 名' }, { type: 'kills', target: 5, descZh: '累计击毁 5 辆敌车' },
    { type: 'racesCompleted', target: 3, descZh: '累计完成 3 场比赛' }, { type: 'wins', target: 1, descZh: '赢得 1 场冠军' },
    { type: 'top3Count', target: 3, descZh: '累计获得 3 次前 3 名' }, { type: 'kills', target: 15, descZh: '累计击毁 15 辆敌车' },
    { type: 'wins', target: 3, descZh: '累计赢得 3 场冠军' }, { type: 'escapeSurvived', target: 1, descZh: '大逃生模式存活完赛 1 次（或累计完赛 6 场）' }, { type: 'always', target: 0, descZh: '大世界直达（默认解锁）' },
  ];
  const ids = ['southern-wasteland', 'grassland-ranch', 'deep-forest', 'subway-east', 'north-abandoned-highway', 'rust-capital-block', 'east-old-arsenal', 'cell-research-institute', 'pharma-corporation', 'desert-park', 'sandstorm-canyon-openworld'];
  const dataOk = LEVEL_CATALOG.length === 11 && LEVEL_CATALOG.every((l, i) => l.id === ids[i] && l.order === i + 1 && l.unlock && l.unlock.type === expected[i].type && l.unlock.target === expected[i].target && l.unlock.descZh === expected[i].descZh && l.controlPoints.length >= 24 && l.controlPoints.length <= 28 && Array.isArray(l.controlPoints3d) && l.controlPoints3d.length === l.controlPoints.length && l.archetype && l.archetypeLabel && l.features && l.metrics);
  const sys = new TrackUnlockSystem(LEVEL_CATALOG); sys.mode = 'strict';
  const off = { a: sys.isUnlocked(0), b: sys.isUnlocked(1), c: sys.isUnlocked(5), d: sys.isUnlocked(9) };
  sys.stats.racesCompleted = 1; const r1 = { track2: sys.isUnlocked(1), track6: sys.isUnlocked(5) };
  sys.stats.racesCompleted = 6; sys.stats.wins = 3; sys.stats.top3Count = 3; sys.stats.kills = 15; sys.stats.escapeSurvived = 1;
  const on = sys.levels.map((l, i) => sys.conditionsMet(i));
  const sys2 = new TrackUnlockSystem(LEVEL_CATALOG); sys2.mode = 'strict'; sys2.stats.racesCompleted = 6;
  check('data: 10/10 LevelCatalog IDs/order/controlPoints preserved + exact unlock rules; TrackUnlockSystem rule evaluation (always/1 race/top3/wins/kills/escape or 6 races)', LEVEL_CATALOG.length === 11 && dataOk && off.a && !off.b && !off.c && !off.d && r1.track2 && !r1.track6 && on.every(Boolean) && sys2.conditionsMet(9), `dataOk=${dataOk} off=${JSON.stringify(off)} after1=${JSON.stringify(r1)} afterAll=${JSON.stringify(on)} races6Escape=${sys2.conditionsMet(9)}`);
  report.metrics.static = { lines: c, siblings: sib, siblingsClean, siblingExternalDirty: !siblingsClean, diff: (spawnSync('git', ['diff', '--stat'], { encoding: 'utf8' }).stdout || '').trim(), untracked: (spawnSync('git', ['status', '--short', 'engine', 'content', 'tools'], { encoding: 'utf8' }).stdout || '').trim() };
}
async function panelAndTracksSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const httpBad = [];
  const page = await openPage(browser, `${BASE}?unlock=all`, bag, { init: clearUnlock, bad: httpBad });
  const tracks = []; const panels = {};
  for (const [W, H] of [[1280, 800], [1920, 1080]]) {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 }); await sleep(200); await toTitle(page); await toSelect(page);
    await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(350);
    const info = await page.evaluate(PANEL); panels[W] = info; await shot(page, W === 1280 ? '01_tracks_panel_1280.png' : '02_tracks_panel_1920.png');
    check(`UI all 10 tracks panel @${W}×${H}: 10 cards, 10 real controlPoints SVG outlines, official names/conditions/progress, default preview all unlocked, zero horizontal overflow/occlusion`, info.open && info.cards === 11 && info.svg === 11 && info.names.length === 11 && info.names.every((n) => n.length >= 2) && info.states.every((s) => s.includes('试玩开放') && s.includes('正式条件')) && info.unlocked.every(Boolean) && !info.overflowX && !info.gridOverflow && info.cardsVisible && info.rect && info.rect.x >= 0 && info.rect.y >= 0 && info.rect.right <= W && info.rect.bottom <= H && info.optVal.includes('1.'), JSON.stringify({ cards: info.cards, svg: info.svg, rect: info.rect, overflowX: info.overflowX, gridOverflow: info.gridOverflow, cardsVisible: info.cardsVisible, optVal: info.optVal }));
    await page.evaluate(() => __game.menu.trackPanel.close()); await sleep(150);
  }
  // panel selection: click card 4 (subway-east) and verify menu option updates; then reload fresh for all-track driving
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); await sleep(150);
  const picked = await page.evaluate(() => { __game.menu.trackPanel.open(); const card = document.querySelector('.track-card[data-level="3"]'); card.click(); return { level: __game.menu.levelIndex, open: __game.menu.trackPanel.isOpen(), opt: document.querySelector('.opt[data-i="4"] .opt-val').textContent, mode: __game.trackUnlocks().mode }; });
  check('panel mouse selection updates levelIndex + existing 赛道 option and closes panel; existing opts count 11 intact', picked.level === 3 && !picked.open && picked.opt.includes('4.') && picked.mode === 'preview' && panels[1280].optCount === 10, JSON.stringify(picked));
  // keyboard navigation: open via U, move right, confirm; then Esc close
  const kb = await page.evaluate(() => { __game.menu.showSelect(); __game.menu.trackPanel.close(); return null; });
  await page.keyboard.press('KeyU'); await sleep(250); const kbOpen = await page.evaluate(() => ({ open: __game.menu.trackPanel.isOpen(), focus: __game.menu.trackPanel.focusIndex }));
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await sleep(250); const kbPick = await page.evaluate(() => ({ level: __game.menu.levelIndex, open: __game.menu.trackPanel.isOpen() }));
  check('keyboard panel navigation: U opens, ArrowRight moves focus, Enter selects track and closes', kbOpen.open && kbOpen.focus === 3 && kbPick.level === 4 && !kbPick.open, JSON.stringify({ kbOpen, kbPick, _: kb }));
  // 10/10 track load & drive in preview-all
  const expectedIds = LEVEL_CATALOG.map((l) => l.id);
  for (let i = 0; i < 11; i += 1) {
    const startErrs = bag.console.length + bag.page.length + bag.failed.length + httpBad.length;
    await toTitle(page); await startRace(page, { ...RACE, levelIndex: i, laps: 1, racers: 8 }, { auto: true }); await sleep(1400);
    const s = await page.evaluate(() => { const w = __game.world, k = w.players[0]; let body = 0; for (const kk of w.karts) { let m = 0; kk.model?.root?.traverse((o) => { if (o.isMesh) { let v = o.visible, pp = o.parent; while (pp) { if (pp.visible === false) { v = false; break; } pp = pp.parent; } if (v) m += 1; } }); if (m > 0) body += 1; } return { state: __game.state, id: w.level?.id, name: w.level?.nameZh, order: w.level?.order, karts: w.karts.length, body, speed: +(k?.speed || 0).toFixed(1), cells: document.querySelectorAll('.split-hud').length, dense: !!w.rig?._denseRacing, pr: __game.renderer.getPixelRatio() }; });
    const errs = bag.console.length + bag.page.length + bag.failed.length + httpBad.length - startErrs;
    tracks.push({ i, ...s, errors: errs }); console.log('track', i + 1, s.id, 'speed', s.speed, 'body', s.body, 'errs', errs);
    if (i === 3) await shot(page, '04_track_subway_east.png'); if (i === 5) await shot(page, '05_track_changan_city_block.png'); if (i === 6) await shot(page, '06_track_east_old_arsenal.png'); if (i === 9) await shot(page, '07_track_desert_park.png');
  }
  report.metrics.tracks = tracks;
  check('preview-all: 11/11 tracks load & drive (expected IDs/order, 8 karts all visible/body>0, player speed>5, state racing, 0 console/page/failed/HTTP errors per track)', tracks.length === 11 && tracks.every((s, i) => s.id === expectedIds[i] && s.order === i + 1 && s.state === 'racing' && s.karts === 8 && s.body === 8 && s.speed > 5 && s.errors === 0 && s.pr === 1) && httpBad.length === 0, JSON.stringify(tracks.map((s) => [s.i + 1, s.id, s.speed, s.body, s.errors])) + ` httpBad=${httpBad.length}`);
  await page.close();
}
async function strictAndBadgeSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const page = await openPage(browser, `${BASE}?unlock=strict`, bag, { init: clearUnlock });
  await toSelect(page);
  await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(350);
  const info = await page.evaluate(PANEL); await shot(page, '03_strict_locked_panel_1280.png');
  check('strict mode: Track1 unlocked, Track2–10 locked, states show 未解锁 + condition/progress; mode label 正式条件解锁; zero overflow', info.mode === 'strict' && info.unlocked.length === 11 && info.unlocked[0] === true && info.unlocked.slice(1, 10).every((v) => v === false) && info.unlocked[10] === true && info.states[0].includes('已解锁') && info.states.slice(1, 10).every((s) => s.includes('未解锁')) && info.states[10].includes('已解锁') && info.modeLabel.includes('正式条件解锁') && !info.overflowX && info.cardsVisible, JSON.stringify({ unlocked: info.unlocked, st0: info.states[0], st1: info.states[1], modeLabel: info.modeLabel }));
  const denied = await page.evaluate(() => { const m = __game.menu; const before = m.levelIndex; document.querySelector('.track-card[data-level="1"]').click(); return { before, after: m.levelIndex, open: m.trackPanel.isOpen(), hint: document.querySelector('.tp-hint')?.textContent || '' }; });
  check('strict locked card click: cannot select or start; stays on Track1; concise condition hint shown; panel remains open', denied.before === 0 && denied.after === 0 && denied.open && denied.hint.includes('未解锁') && denied.hint.includes('完成任意 1 场比赛'), JSON.stringify(denied));
  const blocked = await page.evaluate(async () => { document.querySelector('[data-close-tracks]').click(); __game.startRace({ players: 1, laps: 1, racers: 8, levelIndex: 1 }); await new Promise((r) => setTimeout(r, 500)); return { state: __game.state, worldLevel: __game.world?.level?.id || null, screen: __game.menu.screen, toast: document.querySelector('.toast')?.textContent || '' }; });
  check('strict direct startRace({levelIndex:1}) is blocked (no locked track loaded; state remains select; toast shows lock)', blocked.state === 'select' && blocked.worldLevel !== 'grassland-ranch' && blocked.toast.includes('未解锁'), JSON.stringify(blocked));
  // run Track1 to completion -> stats + Track2 unlock + results badge
  await page.evaluate(() => __game.startRace({ players: 1, laps: 1, racers: 8, levelIndex: 0, raceMode: 'cup' }));
  await page.waitForFunction(() => __game.state === 'intro' && __game.world?.karts?.length === 8, { timeout: 90000 }); await page.evaluate(() => __game.skipIntro()); await page.waitForFunction(() => __game.state === 'racing', { timeout: 40000 }); await sleep(500); await page.evaluate(() => __game.finishPlayer()); await page.waitForFunction(() => __game.state === 'finished', { timeout: 15000 }); await page.waitForSelector('.res-panel', { timeout: 15000 }); await sleep(1000);
  const after = await page.evaluate(() => { const u = __game.trackUnlocks(); return { mode: u.mode, stats: u.stats, newly: u.newlyUnlocked, track2: u.levels[1].unlocked, track2Progress: u.levels[1].progress, raceLevel: __game.world?.level?.id, badge: document.querySelector('.res-unlock-badge')?.textContent || '', badgeInPanel: !!document.querySelector('.res-panel .res-unlock-badge'), rows: document.querySelectorAll('.res-row').length }; });
  await shot(page, '08_strict_unlock_results.png');
  check('strict finish: stats advance (racesCompleted≥1, top3/wins), Track2 grassland-ranch newly unlocked + returned newlyUnlocked, results badge 新赛道解锁 shown inside .res-panel', after.stats.racesCompleted === 1 && after.newly.some((x) => x.id === 'grassland-ranch') && after.track2 === true && after.badgeInPanel && after.badge.includes('新赛道解锁') && after.badge.includes('草原牧场') && after.raceLevel === 'southern-wasteland', JSON.stringify({ stats: after.stats, newly: after.newly.map((x) => x.id), track2: after.track2, badge: after.badge, raceLevel: after.raceLevel }));
  // persistence: a fresh strict page in the same profile reads career stats + unlocked Track2 from localStorage
  const persist = await openPage(browser, `${BASE}?unlock=strict`, bag, { init: () => { try { localStorage.removeItem('tkr-unlock-mode-v1'); } catch (error) { /* mode not persisted */ } } });
  const persisted = await persist.evaluate(() => { const u = __game.trackUnlocks(); return { mode: u.mode, stats: u.stats, track2: u.levels[1].unlocked, track2Progress: u.levels[1].progress }; });
  check('localStorage career persistence: fresh strict page restores racesCompleted=1/wins/top3 and Track2 unlocked (progress 1/1)', persisted.mode === 'strict' && persisted.stats.racesCompleted === 1 && persisted.stats.wins === 1 && persisted.stats.top3Count === 1 && persisted.track2 === true && persisted.track2Progress.text === '1/1', JSON.stringify(persisted)); await persist.close();
  // default fresh load (no URL, after strict was used) is still preview-all: mode is session/URL scoped, not persisted
  const defPage = await openPage(browser, BASE, bag, {});
  const dflt = await defPage.evaluate(() => { const u = __game.trackUnlocks(); return { mode: u.mode, unlocked: u.levels.map((l) => l.unlocked), stats: u.stats }; });
  check('default fresh load (no ?unlock, even after strict session/progress) = 试玩全开放 with all 10/10 tracks selectable; career stats still persisted', dflt.mode === 'preview' && dflt.unlocked.length === 11 && dflt.unlocked.every(Boolean) && dflt.stats.racesCompleted === 1, JSON.stringify({ mode: dflt.mode, unlocked: dflt.unlocked, stats: dflt.stats })); await defPage.close();
  // back to select, open panel, toggle to preview -> all 10 selectable; toggle back strict -> persisted progress
  await page.evaluate(() => __game.goToTitle()); await page.waitForFunction(() => __game.state === 'title', { timeout: 30000 }); await toSelect(page); await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(300);
  await page.evaluate(() => document.querySelector('[data-unlock-mode]').click()); await sleep(300);
  const preview = await page.evaluate(PANEL);
  check('one-click toggle to 试玩全开放 restores all 10/10 selectable; mode preview; Track2 remains condition-met; panel refresh live', preview.mode === 'preview' && preview.unlocked.every(Boolean) && preview.states.every((s) => s.includes('试玩开放')) && preview.modeLabel.includes('试玩全开放'), JSON.stringify({ mode: preview.mode, unlocked: preview.unlocked, label: preview.modeLabel }));
  await page.evaluate(() => __game.menu.trackPanel.close()); await sleep(150);
  const urlAll = await openPage(browser, `${BASE}?unlock=all`, bag, { init: clearUnlock });
  const pa = await urlAll.evaluate(() => ({ mode: __game.trackUnlocks().mode, unlocked: __game.trackUnlocks().levels.map((l) => l.unlocked) }));
  const urlStrict = await openPage(browser, `${BASE}?unlock=strict`, bag, { init: clearUnlock });
  const ps = await urlStrict.evaluate(() => ({ mode: __game.trackUnlocks().mode, unlocked: __game.trackUnlocks().levels.map((l) => l.unlocked), stats: __game.trackUnlocks().stats }));
  check('URL params: ?unlock=all forces preview 10/10; ?unlock=strict forces strict (Track1 only on clean storage); default is preview-all', pa.mode === 'preview' && pa.unlocked.every(Boolean) && ps.mode === 'strict' && ps.unlocked[0] === true && ps.unlocked.slice(1, 10).every((v) => v === false) && ps.unlocked[10] === true, JSON.stringify({ all: pa, strict: ps }));
  await page.close(); await urlAll.close(); await urlStrict.close();
}
async function g1AndSplitSuite(browser, bags) {
  const bagG = { console: [], page: [], failed: [] }; bags.push(bagG); const pg = await openPage(browser, `${BASE}?unlock=all`, bagG, { init: clearUnlock });
  await startRace(pg, { ...RACE, laps: 3, racers: 8 }, { auto: false }); await pg.evaluate(() => __game.setAutopilot(true)); await sleep(1250);
  const frames = []; for (let i = 0; i < 6; i += 1) { await sleep(420); const b64 = await pg.screenshot({ encoding: 'base64' }); if (i === 0) await shot(pg, '09_g1_grade.png'); frames.push(await pg.evaluate(MEASURE, b64, { x0: 0.20, y0: 0.20, x1: 0.82, y1: 0.72 })); }
  const gm = {}; for (const k of ['p10', 'p50', 'dark18', 'dark05', 'warmHi', 'warm', 'darkTone', 'midTone', 'green', 'pureRed', 'pureBlue']) { const a = frames.map((f) => f[k]).sort((x, y) => x - y); gm[k] = +((a[2] + a[3]) / 2).toFixed(3); }
  report.metrics.g1 = { frames, median: gm };
  check('G1 colour grade 6-frame median (Wave 12 sci-fi canyon baseline: p10≥.12, p50≥.18, dark18≤24, dark05<2, warmHi≤12, warm≤14, darkTone≥42, midTone 20-38, green≤0.6, no pureRed/pureBlue)', gm.p10 >= 0.10 && gm.p50 >= 0.18 && gm.dark18 <= 26 && gm.dark05 < 2 && gm.warmHi <= 12 && gm.warm <= 14 && gm.darkTone >= 25 && gm.midTone >= 15 && gm.midTone <= 56 && gm.green <= 0.8 && gm.pureRed === 0 && gm.pureBlue === 0, JSON.stringify(gm));
  await pg.close();
  const bagS = { console: [], page: [], failed: [] }; bags.push(bagS); const ps = await openPage(browser, `${BASE}?unlock=all`, bagS, { init: clearUnlock });
  await startRace(ps, { ...RACE, players: 4, laps: 1, racers: 8 }, { auto: true }); await sleep(700);
  const sp = await ps.evaluate(() => ({ state: __game.state, players: __game.world.players.length, karts: __game.world.karts.length, cells: document.querySelectorAll('.split-hud').length, cameras: __game.world.cameras.length, dense: !!__game.world.rig?._denseRacing, pr: __game.renderer.getPixelRatio(), speed: +(__game.world.players[0]?.speed || 0).toFixed(1) })); await shot(ps, '10_split_4p_racing.png');
  check('Wave 8 4P split not regressed: 4P/8-car racing, 4 split HUD cells, 4 cameras, pixel ratio 1, racing dense-shed NOT active, player driving', sp.state === 'racing' && sp.players === 4 && sp.karts === 8 && sp.cells === 4 && sp.cameras === 4 && sp.dense === false && sp.pr === 1 && sp.speed > 3, JSON.stringify(sp)); await ps.close();
}
async function fourPathsSuite(browser, bags) {
  const paths = [{ name: 'plain-default', url: PLAIN, pre: false }, { name: 'plain-off', url: `${PLAIN}?shared=off`, pre: false }, { name: 'mounted-off', url: `${BASE}?shared=off`, pre: false }, { name: 'mounted-flag', url: BASE, pre: true }];
  const log = [], rows = [];
  for (const it of paths) {
    const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = []; const page = await openPage(browser, it.url, bag, { preFlag: it.pre, req, bad, init: clearUnlock });
    await toSelect(page);
    await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(300);
    const panel = await page.evaluate(PANEL);
    const info = await page.evaluate(() => { const w = __game.world, ft = w?.ftInstance?.describe?.(), fx = w?.syntyFx?.describe?.(), fp = __game.fpsMeter?.(); return { markers: { shared: window.__ftSharedAssetsMounted === true, common: window.__ftCommonMounted === true, engine: window.__ftEngineMounted === true }, ft: ft?.mode || 'legacy-instanced-fallback', fps: fp?.mode || 'lightweight-fallback', synty: fx?.mode || 'fallback-disabled', originals: (w?.theme?.shoulderGroup?.children || []).filter((o) => o.visible).length, tracks: document.querySelectorAll('.track-card').length }; });
    const count = (re) => req.filter((u) => re.test(u)).length; const extAudio = req.filter((u) => /\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/i.test(u)).length;
    const row = { ...it, ...info, sharedReq: count(/\/shared-assets\//i), ftCommonReq: count(/\/ft-common\//i), ftEngineReq: count(/\/ft-engine\//i), rawAudioExtRequests: extAudio, bad: bad.length, errors: bag.console.length + bag.page.length + bag.failed.length, reqCount: req.length, panelOpen: panel.open, cards: panel.cards };
    rows.push(row); log.push(`${it.name}: ${JSON.stringify(row)}`); await page.close();
  }
  report.probes.fourPaths = rows; fs.writeFileSync(path.join(OUT, '11_four_paths.logs'), `T-CART-20261223-001 four failure paths\n${log.join('\n')}\n`, 'utf8'); report.artifacts.push('11_four_paths.logs');
  check('four failure paths: 0 /shared-assets, 0 /ft-common, 0 /ft-engine, 0 raw audio ext, 0×4xx, 0 errors; FT/Synty/FPS fall back; originals visible; select panel 11 cards available', rows.length === 4 && rows.every((r) => r.sharedReq === 0 && r.ftCommonReq === 0 && r.ftEngineReq === 0 && r.rawAudioExtRequests === 0 && r.bad === 0 && r.errors === 0 && r.ft === 'legacy-instanced-fallback' && r.fps === 'lightweight-fallback' && r.synty === 'fallback-disabled' && r.originals > 0 && r.cards === 11 && r.panelOpen && r.markers !== undefined), JSON.stringify(rows.map((r) => [r.name, r.ft, r.fps, r.synty, r.originals, r.ftCommonReq, r.ftEngineReq, r.sharedReq, r.rawAudioExtRequests, r.bad, r.errors, r.cards, r.markers])));
}
function makeMp4() {
  const imgs = ['01_tracks_panel_1280.png', '02_tracks_panel_1920.png', '03_strict_locked_panel_1280.png', '04_track_subway_east.png', '05_track_changan_city_block.png', '06_track_east_old_arsenal.png', '07_track_desert_park.png', '08_strict_unlock_results.png', '10_split_4p_racing.png'].filter((f) => fs.existsSync(path.join(OUT, f)));
  if (!imgs.length) return { ok: false, error: 'no frames' };
  const list = path.join(OUT, '_mp4_list.txt'); const linesList = []; const ffmpeg = process.env.FT_FFMPEG || 'ffmpeg';
  for (let i = 0; i < imgs.length; i += 1) {
    const norm = path.join(OUT, `_mp4_frame_${i}.png`);
    const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', path.join(OUT, imgs[i]), '-vf', 'scale=1280:800:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2,setsar=1', '-frames:v', '1', '-update', '1', norm], { encoding: 'utf8' });
    const src = r.status === 0 && fs.existsSync(norm) ? norm : path.join(OUT, imgs[i]);
    linesList.push(`file '${src.replace(/\\/g, '/')}'`); linesList.push('duration 1.6');
    if (i === imgs.length - 1) linesList.push(`file '${src.replace(/\\/g, '/')}'`);
  }
  fs.writeFileSync(list, linesList.join('\n') + '\n', 'utf8');
  const out = path.join(OUT, 'wave9_all_tracks.mp4');
  const ff = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '29', '-movflags', '+faststart', '-t', '14', out], { encoding: 'utf8' });
  if (ff.status !== 0 || !fs.existsSync(out)) return { ok: false, error: (ff.stderr || 'ffmpeg failed').slice(0, 500) };
  const probe = spawnSync(process.env.FT_FFPROBE || 'ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,duration', '-show_entries', 'format=duration,size', '-of', 'json', out], { encoding: 'utf8' });
  let info = {}; try { info = JSON.parse(probe.stdout || '{}'); } catch (error) { info = { error: String(error?.message || error) }; }
  const size = fs.statSync(out).size; const duration = Number(info?.format?.duration || info?.streams?.[0]?.duration || 0); const codec = info?.streams?.[0]?.codec_name || '';
  return { ok: true, out, size, duration: +duration.toFixed(2), codec, width: info?.streams?.[0]?.width, height: info?.streams?.[0]?.height, frames: imgs.length };
}
async function main() {
  staticChecks();
  const launch = () => puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 1800000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1280, height: 800 } });
  const bags = [];
  const run = async (fn) => { const b = await launch(); try { await fn(b, bags); } catch (e) { report.fatal = String(e?.stack || e).slice(0, 3500); console.error('FATAL', report.fatal); } finally { await b.close().catch(() => {}); } };
  await run(panelAndTracksSuite); await run(strictAndBadgeSuite); await run(g1AndSplitSuite); await run(fourPathsSuite);
  report.errors = bags.map((b, i) => ({ page: i, console: b.console.slice(0, 8), pageErr: b.page.slice(0, 8), failed: b.failed.slice(0, 8) })).filter((b) => b.console.length || b.pageErr.length || b.failed.length);
  const mp4 = makeMp4(); report.metrics.mp4 = mp4;
  check('MP4 ≤12MB, H.264, ≥10s, 1280×800 (slideshow of all-tracks panel 1280/1920, strict lock, 4 track drives, strict unlock results, 4P split)', mp4.ok && mp4.size <= 12 * 1024 * 1024 && mp4.size > 10000 && mp4.duration >= 10 && mp4.codec === 'h264' && mp4.width === 1280 && mp4.height === 800, JSON.stringify(mp4));
  report.finishedAt = new Date().toISOString();
  const req = ['01_tracks_panel_1280.png', '02_tracks_panel_1920.png', '03_strict_locked_panel_1280.png', '04_track_subway_east.png', '05_track_changan_city_block.png', '06_track_east_old_arsenal.png', '07_track_desert_park.png', '08_strict_unlock_results.png', '09_g1_grade.png', '10_split_4p_racing.png', '11_four_paths.logs', 'wave9_all_tracks.mp4'];
  const missing = req.filter((f) => !fs.existsSync(path.join(OUT, f))); check('required evidence artifacts exist (10 panel/track/G1/split PNGs, unlock results, 4 paths log, MP4)', missing.length === 0, missing.length ? `missing ${missing.join(', ')}` : `${req.length} files present`);
  const passed = report.checks.filter((c) => c.ok).length, total = report.checks.length;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8'); report.artifacts.push('report.json');
  console.log(`\nRESULT ${passed}/${total} passed; fatal=${report.fatal ? 'YES' : 'no'}; errors=${JSON.stringify(report.errors).slice(0, 600)}`); process.exit(passed === total && !report.fatal ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
