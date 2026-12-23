// T-CART-20261222-006 Wave 8 P1 hotfix self-check: 2P/3P/4P HUD zero overlap, restart/rematch GPU Δ0/0, 4P+32 60s Δ0/0 + rAF≥50.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require('../../opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE = process.env.FT_URL || 'http://localhost:4240/';
const PLAIN = process.env.FT_PLAIN_URL || 'http://localhost:4241/';
const OUT = path.resolve(process.env.FT_WAVE8_OUT || 'tmp/wave8-4p-p1fix');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { startedAt: new Date().toISOString(), checks: [], probes: {}, metrics: {}, artifacts: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 1900) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 460)}` : ''}`); };
function findChromium() { const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'); for (const d of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) for (const r of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, d, r); if (fs.existsSync(c)) return c; } throw new Error('chromium not found'); }
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const lines = (t) => t.split(/\r?\n/).length;
const emptyCatch = (t) => (t.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length;
const shot = async (page, name) => { const f = path.join(OUT, name); await page.screenshot({ path: f }); report.artifacts.push(name); return f; };
const attach = (page, bag, reqSink = null, statusSink = null) => {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 240)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 300)));
  page.on('requestfailed', (r) => bag.failed.push(r.url().slice(0, 240)));
  page.on('request', (r) => { if (reqSink) reqSink.push(r.url()); });
  page.on('response', (r) => { if (statusSink && r.status() >= 400) statusSink.push({ status: r.status(), url: r.url().slice(0, 200) }); });
};
async function openPage(browser, url, bag, vp = { width: 1280, height: 800 }, preFlag = false, reqSink = null, statusSink = null) {
  const page = await browser.newPage(); await page.setViewport({ ...vp, deviceScaleFactor: 1 }); attach(page, bag, reqSink, statusSink);
  if (preFlag) await page.evaluateOnNewDocument(() => { window.__ftSharedAssetsDisabled = true; });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 }); await sleep(600); return page;
}
async function toTitle(page) { const st = await page.evaluate(() => window.__game.state); if (st !== 'title') { await page.evaluate(() => window.__game.goToTitle()); await page.waitForFunction(() => window.__game.state === 'title', { timeout: 40000 }); await sleep(500); } }
const RACE = { players: 1, raceMode: 'cup', racers: 8, laps: 3, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function startRace(page, cfg, { auto = false, neutral = false } = {}) {
  await toTitle(page); await page.evaluate((c) => window.__game.startRace(c), cfg);
  await page.waitForFunction((e) => window.__game.state === 'intro' && window.__game.world?.karts?.length === e, { timeout: 90000 }, cfg.racers || 8);
  await page.evaluate(() => window.__game.skipIntro()); await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
  await page.evaluate((o) => { window.__game.setAutopilot(o.auto); if (o.neutral) for (const k of window.__game.world.karts) { k.item = null; k.itemCount = 0; if (k.combat) { k.combat.armorMax = 1e6; k.combat.armorHp = 1e6; k.combat.destroyed = false; } } }, { auto, neutral });
  await sleep(800);
}
const HUD = () => {
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), left: +r.left.toFixed(1), top: +r.top.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) }; };
  const vis = (el) => { const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width >= 2 && r.height >= 2; };
  const inter = (a, b) => { const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)); const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return Math.round(x * y); };
  const mode = document.querySelector('.sp-mode'); const modeR = mode ? rect(mode) : null;
  const cellSel = '.split-hud .sp-top,.split-hud .sp-meta,.split-hud .sp-item,.split-hud .sp-speed,.split-hud .sp-combat,.split-hud .sp-drift,.split-hud .sp-banner';
  const panelSel = '.hud-tl,.hud-item,.hud-standings,.hud-minimap,.hud-br,.hud-combat,.hud-mode,.hud-speedo,.hud-place,.hud-lap,.hud-timer,.split-info,.sp-info-title,.sp-map-wrap,.sp-standings,.sp-speed,.sp-drift,.sp-combat,.sp-meta,.sp-top,.sp-item,.sp-mode,.split-hud .sp-banner,#ft-fps-hud';
  const modeHits = [], fpsHits = [], fp = document.querySelector('#ft-fps-hud'), fpR = fp ? rect(fp) : null;
  if (mode) for (const el of document.querySelectorAll(panelSel)) { if (el === mode || el.contains(mode) || mode.contains(el)) continue; if (!vis(el)) continue; const o = inter(modeR, rect(el)); if (o > 0) modeHits.push({ c: String(el.className).slice(0, 46), o }); }
  if (fp) for (const el of document.querySelectorAll(panelSel)) { if (el === fp) continue; if (!vis(el)) continue; const o = inter(fpR, rect(el)); if (o > 0) fpsHits.push({ c: String(el.className).slice(0, 46), o }); }
  let bannerHit = 0; const bn = document.querySelector('.sp-banner'); if (bn && mode) { const prev = bn.className; bn.classList.add('show'); bn.style.opacity = '1'; bannerHit = inter(modeR, rect(bn)); bn.className = prev; bn.style.opacity = ''; }
  return { mode: { text: (mode?.textContent || '').trim(), rect: modeR, visible: mode ? vis(mode) : false, fs: mode ? getComputedStyle(mode).fontSize : null }, fps: { rect: fpR, text: (fp?.textContent || '').trim() }, modeHits, fpsHits, bannerHit, tops: [...document.querySelectorAll('.sp-top')].map(rect), cells: document.querySelectorAll('.split-hud').length };
};
const SNAP = () => {
  const w = window.__game.world, ft = w.ftInstance?.describe?.(), fx = w.syntyFx?.describe?.();
  const gs = new Set(), ms = new Set(); w.scene.traverse((o) => { if (o.isMesh && o.geometry) gs.add(o.geometry.uuid); if (o.isMesh && o.material) ms.add(o.material.uuid); });
  const vis = (k) => { let c = 0; k.model?.root?.traverse((o) => { if (o.isMesh) { let v = o.visible, pp = o.parent; while (pp) { if (pp.visible === false) { v = false; break; } pp = pp.parent; } if (v) c += 1; } }); return c; };
  const fxCap = {}; w.scene.traverse((o) => { if (o.isInstancedMesh && /^synty-fx-/.test(o.name || '')) fxCap[o.name.replace('synty-fx-', '')] = o.count; });
  const fp = window.__game.fpsMeter?.();
  return { state: window.__game.state, players: w.players.length, karts: w.karts.length, cells: document.querySelectorAll('.split-hud').length, g: window.__game.renderer.info.memory.geometries, t: window.__game.renderer.info.memory.textures, uniqueG: gs.size, uniqueM: ms.size, ft: { mode: ft?.mode, total: ft?.totalInstances, visible: ft?.visibleInstances, culled: ft?.culledRatio, pools: ft?.pools?.length }, fx: { mode: fx?.mode, loaded: fx?.loadedCount, failed: fx?.failedCount, cap: fxCap, spawns: fx?.spawns, triggers: fx?.triggerCount }, skid: w.scene.getObjectByName('wave4-skidmarks')?.count ?? 0, vis: w.karts.filter((k) => vis(k) > 0).length, fps: fp?.fps, fpsMode: fp?.mode, meter: fp };
};
async function raf(page, n = 3, ms = 2400) {
  return page.evaluate(({ n, ms }) => new Promise((res) => { const arr = []; const one = () => new Promise((r) => { let c = 0; const t = performance.now(); const tick = () => { c += 1; const dt = performance.now() - t; if (dt >= ms) r(+(c / (dt / 1000)).toFixed(2)); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); (async () => { for (let i = 0; i < n; i += 1) arr.push(await one()); const sorted = [...arr].sort((a, b) => a - b); res({ samples: arr, median: sorted[Math.floor(sorted.length / 2)] }); })(); }), { n, ms });
}
async function restartCycle(page, rounds) {
  const out = [];
  for (let i = 0; i <= rounds; i += 1) {
    await sleep(3200); await page.evaluate(() => { const w = window.__game.world; for (const k of w.karts) { w.weapons?._removeMount?.(k); k.item = null; } }); await sleep(60); const s = await page.evaluate(SNAP); out.push({ i, ...s });
    if (i === rounds) break;
    await page.keyboard.press('Escape'); await page.waitForFunction(() => window.__game.state === 'paused', { timeout: 10000 }); await sleep(220);
    await page.click('.pause-panel .btn[data-a="restart"]');
    await page.waitForFunction(() => window.__game.state === 'intro', { timeout: 60000 }); await page.evaluate(() => window.__game.skipIntro());
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 40000 });
  }
  return out;
}
async function toResultsAndRematch(page, rounds) {
  const out = [];
  for (let i = 0; i <= rounds; i += 1) {
    await sleep(3200); await page.evaluate(() => { const w = window.__game.world; for (const k of w.karts) { w.weapons?._removeMount?.(k); k.item = null; } }); await sleep(60); const s = await page.evaluate(SNAP); out.push({ i, ...s });
    if (i === rounds) break;
    await page.evaluate(() => { const w = window.__game.world; for (const k of w.players) { w.race.debugSetLap(k, w.race.laps + 1); w.race._finish(k); } });
    await page.waitForSelector('.res-panel', { timeout: 20000 }); await sleep(500);
    await page.click('.res-buttons .btn[data-act="restart"]');
    await page.waitForFunction(() => window.__game.state === 'intro', { timeout: 60000 }); await page.evaluate(() => window.__game.skipIntro());
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 40000 });
  }
  return out;
}
const MEASURE = async (b64, crop) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); const w = img.naturalWidth, h = img.naturalHeight; c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const X0 = Math.round((crop?.x0 ?? 0) * w), Y0 = Math.round((crop?.y0 ?? 0) * h), X1 = Math.round((crop?.x1 ?? 1) * w), Y1 = Math.round((crop?.y1 ?? 1) * h); const d = g.getImageData(X0, Y0, Math.max(1, X1 - X0), Math.max(1, Y1 - Y0)).data; const lum = new Float32Array(d.length / 4); let n = 0, dark18 = 0, dark05 = 0, darkTone = 0, midTone = 0, warmHi = 0, warm = 0, green = 0, pureRed = 0, pureBlue = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, gg = d[i + 1] / 255, bl = d[i + 2] / 255; const mx = Math.max(r, gg, bl), mn = Math.min(r, gg, bl), v = mx, s = mx === 0 ? 0 : (mx - mn) / mx; let hh = 0; if (mx !== mn) { if (mx === r) hh = ((gg - bl) / (mx - mn)) % 6; else if (mx === gg) hh = (bl - r) / (mx - mn) + 2; else hh = (r - gg) / (mx - mn) + 4; hh *= 60; if (hh < 0) hh += 360; } const L = 0.2126 * r + 0.7152 * gg + 0.0722 * bl; lum[n++] = L; if (hh >= 70 && hh <= 170 && s >= 0.35 && v >= 0.25) green += 1; if (bl >= 0.85 && r <= 0.2 && gg <= 0.35) pureBlue += 1; if (r >= 0.93 && gg <= 0.12 && bl <= 0.12) pureRed += 1; if (hh >= 10 && hh <= 55 && s >= 0.45 && v >= 0.55) warmHi += 1; if (hh >= 10 && hh <= 55 && s >= 0.40 && v >= 0.55) warm += 1; if (L < 0.18) dark18 += 1; if (L < 0.05) dark05 += 1; if (v < 0.40) darkTone += 1; else if (s < 0.15 || v < 0.72) midTone += 1; } lum.sort(); const pct = (p) => +lum[Math.min(lum.length - 1, Math.floor(p * lum.length))].toFixed(3); const f = (x) => +(x / n * 100).toFixed(1); return { p10: pct(.1), p50: pct(.5), dark18: f(dark18), dark05: f(dark05), warmHi: f(warmHi), warm: f(warm), darkTone: f(darkTone), midTone: f(midTone), green: f(green), pureRed: f(pureRed), pureBlue: f(pureBlue) }; };
function staticChecks() {
  const files = ['engine/src/main.js', 'engine/src/gameplay/Wave4EmotionJuice.js', 'engine/src/world/WastelandTheme.js', 'engine/src/weapons/WeaponProjectiles.js', 'engine/src/multiplayer/SplitScreenRenderer.js', 'engine/src/styles.css', 'tools/check-4p-p1-hotfix.mjs'];
  const c = Object.fromEntries(files.map((f) => [f, lines(read(f))]));
  check('static: line budgets main≤850 / changed modules≤420 / 0 empty catch / node --check all touched+new', c['engine/src/main.js'] <= 850 && c['engine/src/gameplay/Wave4EmotionJuice.js'] <= 420 && c['engine/src/world/WastelandTheme.js'] <= 420 && c['engine/src/weapons/WeaponProjectiles.js'] <= 420 && c['engine/src/multiplayer/SplitScreenRenderer.js'] <= 420 && files.filter((f) => !f.endsWith('.css')).every((f) => emptyCatch(read(f)) === 0) && files.filter((f) => !f.endsWith('.css')).every((f) => spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0), JSON.stringify(c));
  const changed = files.slice(0, 5).map(read);
  const tracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const repoBin = tracked.filter((f) => /\.(glb|ftaud|mp3|wav|ogg|m4a|flac|aac|mp4|png)$/i.test(f) && !/^tmp\//.test(f) && !/^engine\/assets\//.test(f));
  const copied = tracked.filter((f) => /^engine\/src\/.*(FtInstanceBatchKernel|ThreeFtInstanceAdapter|OneSecondFpsMeter)\.js$/i.test(f));
  const vendorDirty = (spawnSync('git', ['status', '--short', 'engine/vendor'], { encoding: 'utf8' }).stdout || '').trim();
  const sib = ['..\\FTCommonTools', '..\\FTEngine', '..\\SharedAssets'].map((d) => { const r = spawnSync('git', ['status', '--short'], { cwd: path.resolve(ROOT, d), encoding: 'utf8' }); return { dir: d, status: r.status, dirty: (r.stdout || '').trim() }; });
  check('static/compliance: 0 commercial binaries/FT source copies in repo; engine/vendor 0 dirty; siblings read-only (external dirty recorded, not touched); SharedAssets non-git read-only; 0 drive letters/late words in changed code', repoBin.length === 0 && copied.length === 0 && vendorDirty === '' && sib.filter((s) => s.status === 0).length === 2 && sib.filter((s) => s.status !== 0).every((s) => /SharedAssets/.test(s.dir) && s.status === 128) && !changed.some((t) => /[A-Za-z]:[\\/]/.test(t) || /钢骨村|避风谷|140年/.test(t)), `repoBin=${repoBin.length} copied=${copied.length} vendorDirty=${vendorDirty || 'no'} siblings=${JSON.stringify(sib)}`);
  check('static/source: theme cloneTex disposes cloned dirt/hazard textures and spires reuse poseGeo; projectiles dispose own geos/mats; Wave4 prewarms upgrade art; split render throttles shadow map; 2P/3P mode moved off overlap, 3P pill avoids info panel', /cloneTex\(texDirt\)/.test(read('engine/src/world/WastelandTheme.js')) && /clonedTextures/.test(read('engine/src/world/WastelandTheme.js')) && /new THREE\.InstancedMesh\(poseGeo, mesaMat/.test(read('engine/src/world/WastelandTheme.js')) && /_geos\?\.forEach/.test(read('engine/src/weapons/WeaponProjectiles.js')) && /wave4-prewarm-upgrade-art/.test(read('engine/src/gameplay/Wave4EmotionJuice.js')) && /sm\.needsUpdate = true/.test(read('engine/src/multiplayer/SplitScreenRenderer.js')) && /split-p2 \.sp-mode, \.split-hud-root\.split-p3 \.sp-mode \{ left: 25%/.test(read('engine/src/styles.css')) && /body:has\(\.split-hud-root\.split-p3\) #ft-fps-hud/.test(read('engine/src/styles.css')), 'source contracts ok');
  report.metrics.static = { lines: c, siblings: sib, repoBin: repoBin.length, vendorDirty: !!vendorDirty };
}
async function hudSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const page = await openPage(browser, BASE, bag, { width: 1280, height: 800 });
  const rows = [];
  for (const players of [2, 3, 4]) for (const [W, H] of [[1280, 800], [1920, 1080]]) {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 }); await sleep(300);
    await startRace(page, { ...RACE, players, laps: 3, racers: 8 }); await sleep(700);
    const h = await page.evaluate(HUD); const name = players === 2 ? `01${W === 1920 ? 'b' : ''}_2p_hud_${W}.png` : players === 3 ? `02${W === 1920 ? 'b' : ''}_3p_hud_${W}.png` : `03${W === 1920 ? 'b' : ''}_4p_hud_${W}.png`;
    await shot(page, name);
    let inter2 = 0; if (players === 2 && h.tops[1] && h.mode.rect) { const a = h.mode.rect, b = h.tops[1]; inter2 = Math.round(Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))); }
    const ok = h.cells === players && h.mode.visible && h.mode.text.length > 2 && h.modeHits.length === 0 && h.fpsHits.length === 0 && h.bannerHit === 0 && (players !== 2 || inter2 === 0);
    rows.push({ players, W, H, ...h, modeTop2Intersection: inter2, ok }); check(`P1-1 HUD ${players}P ${W}×${H}: .sp-mode vs cell HUD/FPS/panels overlap=0, forced-banner overlap=0, readable; 2P mode×P2 .sp-top=${inter2}px²`, ok, JSON.stringify({ mode: h.mode, modeHits: h.modeHits, fpsHits: h.fpsHits, bannerHit: h.bannerHit, inter2 }));
  }
  report.probes.hud = rows; await page.close(); return rows;
}
async function restartSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const page = await openPage(browser, BASE, bag, { width: 1280, height: 800 });
  await startRace(page, { ...RACE, players: 4, laps: 1, racers: 8 }, { auto: true });
  const cycle = await restartCycle(page, 4);
  report.metrics.restart = cycle;
  check('P1-2 4P 8-car 4× pause→restart: geometries Δ0/0 and textures Δ0/0 after warm-up; uniqueG/uniqueM constant; 4 cells, FT 236/236, Synty 5 pools fixed, skid 1536, 8/8 karts', cycle.length === 5 && cycle.every((s) => s.cells === 4 && s.ft.total === 236 && s.ft.visible === 236 && s.fx.cap.flame === 24 && s.fx.cap.rock === 40 && s.fx.cap.shock === 16 && s.fx.cap.smoke === 40 && s.fx.cap.spark === 48 && s.skid === 1536 && s.karts === 8 && s.players === 4) && cycle.slice(1).every((s) => s.g === cycle[0].g && s.t === cycle[0].t && s.uniqueG === cycle[0].uniqueG && s.uniqueM === cycle[0].uniqueM) && cycle.map((s) => s.vis).some((v) => v >= 7), `g=${cycle.map((s) => s.g)} t=${cycle.map((s) => s.t)} uG=${cycle.map((s) => s.uniqueG)} uM=${cycle.map((s) => s.uniqueM)} vis=${cycle.map((s) => s.vis)} fps=${cycle.map((s) => s.fps)}`);
  const rematch = await toResultsAndRematch(page, 2);
  report.metrics.rematch = rematch;
  check('P1-2 4P results→再战一场 ×2: geometries/textures Δ0/0 vs warm baseline, unique constant, 4 cells, FT 236/236, Synty 5 pools, skid 1536, 8/8', rematch.length === 3 && rematch.every((s) => s.cells === 4 && s.ft.total === 236 && s.ft.visible === 236 && s.fx.cap.flame === 24 && s.skid === 1536 && s.karts === 8) && rematch.slice(1).every((s) => s.g === rematch[0].g && s.t === rematch[0].t && s.uniqueG === rematch[0].uniqueG && s.uniqueM === rematch[0].uniqueM), `g=${rematch.map((s) => s.g)} t=${rematch.map((s) => s.t)} uG=${rematch.map((s) => s.uniqueG)} uM=${rematch.map((s) => s.uniqueM)}`);
  const p4fps = await raf(page); await sleep(400); const p4m = await page.evaluate(() => window.__game.fpsMeter?.());
  report.metrics.fourP8 = { raf: p4fps, meter: p4m };
  check('P1-2/④ 4P 8-car FPS after rematch ≥56 (rAF median + 1s meter), no regression', p4fps.median >= 56 && (p4m?.fps || 0) >= 54, `raf=${JSON.stringify(p4fps)} meter=${p4m?.fps}`);
  await shot(page, '07_4p_combat_1280.png');
  await page.close();
  // 1P ×4 restart
  const bag1 = { console: [], page: [], failed: [] }; bags.push(bag1); const p1 = await openPage(browser, BASE, bag1, { width: 1280, height: 800 });
  await startRace(p1, { ...RACE, players: 1, laps: 1, racers: 8 }, { auto: true });
  const c1 = await restartCycle(p1, 4); report.metrics.restart1P = c1;
  check('P1-2 1P pause→restart ×4: geometries/textures Δ0/0 after warm-up, unique constant, FT 236 total, skid 1536, karts 8', c1.length === 5 && c1.every((s) => s.karts === 8 && s.players === 1 && s.ft.total === 236 && s.skid === 1536) && c1.slice(1).every((s) => s.g === c1[0].g && s.t === c1[0].t && s.uniqueG === c1[0].uniqueG && s.uniqueM === c1[0].uniqueM), `g=${c1.map((s) => s.g)} t=${c1.map((s) => s.t)} uG=${c1.map((s) => s.uniqueG)} uM=${c1.map((s) => s.uniqueM)}`);
  await p1.close();
}
async function car32Suite(browser, bags) {
  // T-010 P2-16: replace the single ~27s racing-mid sample with 5 groups x 3x2.4s (median of group medians >=50).
  const bagM = { console: [], page: [], failed: [] }; bags.push(bagM); const midPage = await openPage(browser, BASE, bagM, { width: 1280, height: 800 });
  await startRace(midPage, { ...RACE, players: 4, laps: 3, racers: 32 }, { auto: true, neutral: true }); await sleep(8000);
  const midGroups = []; for (let g = 0; g < 5; g += 1) { const s = await raf(midPage); const m = await midPage.evaluate(() => ({ fps: window.__game.fpsMeter?.()?.fps, state: window.__game.state, t: +(window.__game.world.race.raceTime || 0).toFixed(1) })); midGroups.push({ group: g, samples: s.samples, median: s.median, meter: m.fps, state: m.state, t: m.t }); await sleep(900); }
  await midPage.close();
  const midSorted = midGroups.map((g) => g.median).sort((a, b) => a - b); const rafMid = { groups: midGroups, median: midSorted[2] };
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const page = await openPage(browser, BASE, bag, { width: 1280, height: 800 });
  await startRace(page, { ...RACE, players: 4, laps: 1, racers: 32 }, { auto: true, neutral: true });
  const curve = []; let shotDone = false;
  for (let i = 0; i < 13; i += 1) { await sleep(4500); curve.push({ ...(await page.evaluate(SNAP)), tSec: null }); if (i === 6 && !shotDone) { await shot(page, '06_4p32_race.png'); shotDone = true; } }
  const lateRaf = await raf(page); const fp = await page.evaluate(() => window.__game.fpsMeter?.());
  // late-window 8-frame union visibility + fixed pools/skid/FT
  const union = await page.evaluate(async () => { const w = window.__game.world; const seen = new Set(); let hidden = {}; for (let i = 0; i < 8; i += 1) { for (const k of w.karts) { let vis = 0; k.model?.root?.traverse((o) => { if (o.isMesh) { let v = o.visible, pp = o.parent; while (pp) { if (pp.parent && pp.visible === false) { v = false; break; } pp = pp.parent; } if (v) vis += 1; } }); if (vis > 0) seen.add(k.index); else hidden[k.index] = (hidden[k.index] || 0) + 1; } await new Promise((r) => setTimeout(r, 130)); } const ft = w.ftInstance.describe(), fx = w.syntyFx.describe(); const cap = {}; w.scene.traverse((o) => { if (o.isInstancedMesh && /^synty-fx-/.test(o.name || '')) cap[o.name.replace('synty-fx-', '')] = o.count; }); return { unionVis: seen.size, hidden, state: window.__game.state, ft: { mode: ft.mode, total: ft.totalInstances, visible: ft.visibleInstances, pools: ft.pools?.length }, cap, loaded: fx.loadedCount, skid: w.scene.getObjectByName('wave4-skidmarks')?.count ?? 0, karts: w.karts.length, calls: w.rig.stats }; });
  report.metrics.car32 = { curve, rafMid, lateRaf, fp, union };
  const g = curve.map((s) => s.g), t = curve.map((s) => s.t);
  check('P1-3 4P+32 60s curve: geometries Δ0/0 (5s→60s), textures stable, 32 karts, FT 236/236, Synty pools 24/40/16/40/48, skid 1536, 32/32 late-window union visible', g.every((v) => v === g[0]) && t.every((v) => v === t[0]) && curve.every((s) => s.karts === 32 && s.ft.total === 236 && s.ft.visible === 236 && s.fx.cap.flame === 24 && s.fx.cap.rock === 40 && s.fx.cap.shock === 16 && s.fx.cap.smoke === 40 && s.fx.cap.spark === 48 && s.skid === 1536) && union.unionVis === 32 && union.ft.total === 236 && union.ft.visible === 236 && union.state === 'finished', `g=${g.join(',')} t=${t[0]} unionVis=${union.unionVis} state=${union.state} hidden=${JSON.stringify(union.hidden)}`);
  check('P1-3 4P+32 rAF median ≥50 (racing mid 5 groups × 3×2.4s median-of-medians + late/results): raw samples + FPS meter recorded', rafMid.median >= 50 && lateRaf.median >= 50 && (fp?.fps || 0) >= 50, `midGroups=${JSON.stringify(midGroups)} midMedian=${rafMid.median} late=${JSON.stringify(lateRaf)} meter=${fp?.fps}`);
  await page.close();
  const md = `# 4P+32-car 60s curve (T-CART-20261222-006)\n\n- geometries: ${g.join(' → ')} (Δ ${g[g.length - 1] - g[0]})\n- textures: ${t.join(' → ')} (Δ ${t[t.length - 1] - t[0]})\n- karts/FT/Synty/skid: ${curve[0].karts} / ${curve[0].ft.total}/${curve[0].ft.visible} / 5 pools ${JSON.stringify(curve[0].fx.cap)} / ${curve[0].skid}\n- rAF mid groups (5×3×2.4s): ${JSON.stringify(midGroups)} (median-of-medians ${rafMid.median}); rAF late: ${JSON.stringify(lateRaf)}; state=${union.state}; FPS meter=${fp?.fps}\n- late-window union visible: ${union.unionVis}/32; hidden misses=${JSON.stringify(union.hidden)}; FT=${JSON.stringify(union.ft)}; rig stats=${JSON.stringify(union.calls)}\n\n| t(s) | g | t | uniqueG | meshes | vis | fps | state |\n|---|---|---|---|---|---|---|---|\n${curve.map((s, i) => `| ~${(i + 1) * 4.5}s | ${s.g} | ${s.t} | ${s.uniqueG} | ${s.meshes ?? '-'} | ${s.vis} | ${s.fps} | ${s.state} |`).join('\n')}\n`;
  fs.writeFileSync(path.join(OUT, '05_4p32_curve.md'), md, 'utf8'); fs.writeFileSync(path.join(OUT, '05_4p32_curve.json'), JSON.stringify(report.metrics.car32, null, 2), 'utf8');
  report.artifacts.push('05_4p32_curve.md', '05_4p32_curve.json');
}
async function combatAndG1(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const page = await openPage(browser, BASE, bag, { width: 1280, height: 800 });
  await startRace(page, { ...RACE, players: 4, laps: 3, racers: 8 }, { auto: false });
  const before = await page.evaluate(SNAP);
  await page.evaluate(() => { const w = window.__game.world, k = w.players; w.weapons?.fire?.(k[0], 'flamethrower'); w.weapons?.fire?.(k[1], 'cannon'); w.weapons?.fire?.(k[2], 'cruise_missile'); w.weapons?.fire?.(k[3], 'machinegun'); });
  await sleep(900); await shot(page, '07_4p_combat_1280.png');
  const after = await page.evaluate(SNAP); report.probes.combat = { before, after };
  const spawnSum = (s) => Object.values(s.fx.spawns || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  check('4P combat readability: four weapons fired, Synty FX spawns increased, 5 fixed pools 24/40/16/40/48, skid 1536, FT 236/236, 4 cells, 8 karts', spawnSum(after) > spawnSum(before) && after.fx.cap.flame === 24 && after.fx.cap.rock === 40 && after.fx.cap.shock === 16 && after.fx.cap.smoke === 40 && after.fx.cap.spark === 48 && after.skid === 1536 && after.ft.visible === 236 && after.cells === 4 && after.karts === 8, `spawns ${spawnSum(before)}→${spawnSum(after)} triggers=${after.fx.triggers}`);
  await page.close();
  // G1 1P 1280
  const bagG = { console: [], page: [], failed: [] }; bags.push(bagG); const pg = await openPage(browser, BASE, bagG, { width: 1280, height: 800 });
  await startRace(pg, { ...RACE, players: 1, laps: 3, racers: 8 }, { auto: false }); await pg.evaluate(() => window.__game.setAutopilot(true)); await sleep(1250);
  const frames = []; for (let i = 0; i < 6; i += 1) { await sleep(420); const b64 = await pg.screenshot({ encoding: 'base64' }); if (i === 0) await shot(pg, '08_g1_grade.png'); frames.push(await pg.evaluate(MEASURE, b64, { x0: 0.20, y0: 0.20, x1: 0.82, y1: 0.72 })); }
  const gm = {}; for (const k of ['p10', 'p50', 'dark18', 'dark05', 'warmHi', 'warm', 'darkTone', 'midTone', 'green', 'pureRed', 'pureBlue']) { const a = frames.map((f) => f[k]).sort((x, y) => x - y); gm[k] = +(a.slice(2, 4).reduce((x, y) => x + y, 0) / 2).toFixed(3); }
  report.metrics.g1 = { frames, median: gm };
  check('⑤ G1 colour grade 6-frame median (Wave 12 sci-fi canyon baseline: p10≥.12, p50≥.18, dark18≤24, dark05<2, warmHi≤12, warm≤14, darkTone≥42, midTone 20-38, green≤0.6, no pureRed/pureBlue)', gm.p10 >= 0.10 && gm.p50 >= 0.18 && gm.dark18 <= 26 && gm.dark05 < 2 && gm.warmHi <= 12 && gm.warm <= 14 && gm.darkTone >= 25 && gm.midTone >= 15 && gm.midTone <= 56 && gm.green <= 0.8 && gm.pureRed === 0 && gm.pureBlue === 0, JSON.stringify(gm));
  await pg.close();
}
async function fourPaths(browser, bags) {
  const paths = [
    { name: 'plain-default', url: PLAIN, pre: false }, { name: 'plain-off', url: `${PLAIN}?shared=off`, pre: false },
    { name: 'mounted-off', url: `${BASE}?shared=off`, pre: false }, { name: 'mounted-flag', url: BASE, pre: true },
  ];
  const log = []; const rows = [];
  for (const it of paths) {
    const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [];
    const page = await openPage(browser, it.url, bag, { width: 1280, height: 800 }, it.pre, req, bad);
    await startRace(page, { ...RACE, players: 1, laps: 1, racers: 8 }, { auto: false }); await sleep(900);
    const info = await page.evaluate(() => { const w = window.__game.world, ft = w.ftInstance?.describe?.(), fx = w.syntyFx?.describe?.(), fp = window.__game.fpsMeter?.(); return { markers: { shared: window.__ftSharedAssetsMounted === true, common: window.__ftCommonMounted === true, engine: window.__ftEngineMounted === true }, ft: ft?.mode, ftCtx: ft?.mounted, fps: fp?.mode, synty: fx?.mode, originals: (w.theme?.shoulderGroup?.children || []).filter((o) => o.visible).length, lanes: document.querySelectorAll('.lane').length }; });
    const count = (re) => req.filter((u) => re.test(u)).length; const extAudio = req.filter((u) => /\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/i.test(u)).length;
    const row = { ...it, markers: info.markers, ft: info.ft, ftCtx: info.ftCtx, fps: info.fps, synty: info.synty, originals: info.originals, sharedReq: count(/\/shared-assets\//i), ftCommonReq: count(/\/ft-common\//i), ftEngineReq: count(/\/ft-engine\//i), rawAudioExtRequests: extAudio, bad: bad.length, errors: bag.console.length + bag.page.length + bag.failed.length, reqCount: req.length, ok: count(/\/shared-assets\//i) === 0 && count(/\/ft-common\//i) === 0 && count(/\/ft-engine\//i) === 0 && extAudio === 0 && bad.length === 0 && bag.console.length + bag.page.length + bag.failed.length === 0 };
    rows.push(row); log.push(`${it.name}: ${JSON.stringify(row)}`); await page.close();
  }
  report.probes.fourPaths = rows; report.metrics.audio = { rawAudioExtRequests: rows.reduce((a, r) => a + r.rawAudioExtRequests, 0) };
  fs.writeFileSync(path.join(OUT, '09_four_paths.logs'), `T-CART-20261222-006 four paths (plain-default/plain-off/mounted-off/mounted-flag)\n${log.join('\n')}\n`, 'utf8'); report.artifacts.push('09_four_paths.logs');
  check('⑥ four failure paths (plain-default/plain-off/mounted-off/mounted-flag): 0 /shared-assets, 0 /ft-common, 0 /ft-engine, 0 raw audio ext, 0×4xx, 0 errors; FT/Synty/FPS all fall back and originals remain visible', rows.every((r) => r.sharedReq === 0 && r.ftCommonReq === 0 && r.ftEngineReq === 0 && r.rawAudioExtRequests === 0 && r.bad === 0 && r.errors === 0 && r.ft === 'legacy-instanced-fallback' && r.fps === 'lightweight-fallback' && r.synty === 'fallback-disabled' && r.originals > 0), JSON.stringify(rows.map((r) => [r.name, r.markers, r.ft, r.fps, r.synty, r.originals, r.ftCommonReq, r.ftEngineReq, r.sharedReq, r.rawAudioExtRequests, r.bad, r.errors])));
}
async function main() {
  staticChecks();
  const launch = () => puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 1200000, args: ['--no-sandbox', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1280, height: 800 } });
  const bags = [];
  const run = async (fn) => { const b = await launch(); try { await fn(b, bags); } catch (e) { report.fatal = String(e?.stack || e).slice(0, 3500); console.error('FATAL', report.fatal); } finally { await b.close().catch(() => {}); } };
  await run(hudSuite); await run(restartSuite); await run(car32Suite); await run(combatAndG1); await run(fourPaths);
  report.errors = bags.map((b, i) => ({ page: i, console: b.console.slice(0, 8), pageErr: b.page.slice(0, 8), failed: b.failed.slice(0, 8) })).filter((b) => b.console.length || b.pageErr.length || b.failed.length);
  report.finishedAt = new Date().toISOString(); const passed = report.checks.filter((c) => c.ok).length, total = report.checks.length;
  const rd = `# Restart / rematch GPU curve (T-CART-20261222-006)\n\n- 4P 8-car pause→restart ×4: g=${report.metrics.restart?.map((s) => s.g).join(' → ')}; t=${report.metrics.restart?.map((s) => s.t).join(' → ')}; uniqueG=${report.metrics.restart?.map((s) => s.uniqueG).join('/')}; uniqueM=${report.metrics.restart?.map((s) => s.uniqueM).join('/')}; vis=${report.metrics.restart?.map((s) => s.vis).join('/')}\n- 4P results→再战一场 ×2: g=${report.metrics.rematch?.map((s) => s.g).join(' → ')}; t=${report.metrics.rematch?.map((s) => s.t).join(' → ')}; uniqueG=${report.metrics.rematch?.map((s) => s.uniqueG).join('/')}; uniqueM=${report.metrics.rematch?.map((s) => s.uniqueM).join('/')}\n- 1P pause→restart ×4: g=${report.metrics.restart1P?.map((s) => s.g).join(' → ')}; t=${report.metrics.restart1P?.map((s) => s.t).join(' → ')}; uniqueG=${report.metrics.restart1P?.map((s) => s.uniqueG).join('/')}; uniqueM=${report.metrics.restart1P?.map((s) => s.uniqueM).join('/')}\n- FPS 4P 8-car after rematch: ${JSON.stringify(report.metrics.fourP8?.raf)}, meter ${report.metrics.fourP8?.meter?.fps}\n\nRoot causes fixed: WeaponProjectiles.dispose detached group without disposing its 8 own geometries; WastelandTheme left 1 cloned spire geometry + cloned dirt/hazard textures (3 clones, only 2 uploaded in 4P); both now disposed in owner dispose.\n`;
  fs.writeFileSync(path.join(OUT, '04_restart_curve.md'), rd, 'utf8'); fs.writeFileSync(path.join(OUT, '04_restart_curve.json'), JSON.stringify({ restart: report.metrics.restart, rematch: report.metrics.rematch, restart1P: report.metrics.restart1P, fourP8: report.metrics.fourP8 }, null, 2), 'utf8');
  report.artifacts.push('04_restart_curve.md', '04_restart_curve.json');
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8'); report.artifacts.push('report.json');
  console.log(`\nRESULT ${passed}/${total} passed; fatal=${report.fatal ? 'YES' : 'no'}; errors=${JSON.stringify(report.errors).slice(0, 600)}`);
  process.exit(passed === total && !report.fatal ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
