// Decision 96 Wave 2 self-check:
// canon Batch A vehicle GLBs (zero-copy /shared-assets mount) + rigs + sockets + drift/juice + P2 closures.
// Isolated Chromium only (never touches the human Chrome); writes tmp/wave2-selfcheck/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('H:/aiworks/openGamePrj/opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE = process.env.FT_URL || 'http://localhost:4190/';
const OUT_DIR = path.resolve(process.env.FT_WAVE2_OUT || 'tmp/wave2-selfcheck');
const FRAME_DIR = path.join(OUT_DIR, 'frames-tmp');
const FFMPEG = process.env.FT_FFMPEG || 'H:/Program Files/ffmpeg/bin/ffmpeg.exe';
const FFPROBE = process.env.FT_FFPROBE || 'H:/Program Files/ffmpeg/bin/ffprobe.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = { startedAt: new Date().toISOString(), checks: [], artifacts: [], errors: { console: [], page: [], failed: [] }, metrics: {} };
const checks = report.checks;
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: String(detail ?? '').slice(0, 900) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}
function findChromium() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (!fs.existsSync(base)) return null;
  for (const dir of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
    for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) {
      const candidate = path.join(base, dir, rel);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}
function countLines(text) { return text.split(/\r?\n/).length; }
function emptyCatchCount(text) { return (text.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length; }
function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'tmp'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}
function staticChecks() {
  const limits = {
    'engine/src/vehicles/CanonVehicleModelRig.js': 360,
    'engine/src/gameplay/CombatFeelAndDriftJuice.js': 340,
    'engine/src/vehicles/CanonVehicleCatalog.js': 420,
    'engine/src/vehicles/CanonVehicleAssets.js': 420,
    'engine/src/vehicles/CanonVehicleUpgradeMounts.js': 420,
    'engine/src/gameplay/UpgradeInputRouter.js': 420,
    'engine/src/debug/Wave2Probes.js': 420,
    'engine/src/combat/ScrapUpgradeSystem.js': 350,
    'engine/src/modes/RaceModeController.js': 420,
    'engine/src/main.js': 850,
  };
  for (const [file, limit] of Object.entries(limits)) {
    const full = path.join(ROOT, file);
    const text = fs.readFileSync(full, 'utf8');
    const lines = countLines(text);
    check(`${file} <= ${limit}L & 0 empty catch`, lines <= limit && emptyCatchCount(text) === 0, `${lines}L, emptyCatch=${emptyCatchCount(text)}`);
  }
  check('main.js physical lines <= 850L (Decision 101 Wave 3 cap retained)', countLines(fs.readFileSync(path.join(ROOT, 'engine/src/main.js'), 'utf8')) <= 850, `${countLines(fs.readFileSync(path.join(ROOT, 'engine/src/main.js'), 'utf8'))}L`);
  const allFiles = walkFiles(ROOT);
  const canonGlbInRepo = allFiles.filter((f) => /veh_(01|04|07|10)[^\\/]*\.glb$/i.test(path.basename(f)));
  check('canon .glb binaries are NOT copied into the FeiTuCart repo (zero-copy mount)', canonGlbInRepo.length === 0, canonGlbInRepo.slice(0, 4).join(', ') || 'none');
  const syntaxTargets = [
    'engine/src/main.js', 'engine/src/menu.js', 'engine/src/kart.js', 'engine/src/items.js', 'engine/src/effects.js',
    'engine/src/input.js', 'engine/src/multiplayer/MultiPlayerInputRouter.js', 'engine/src/combat/ScrapUpgradeSystem.js',
    'engine/src/combat/ScrapUpgradeVisuals.js', 'engine/src/modes/RaceModeController.js', 'engine/src/vehicles/CanonVehicleCatalog.js',
    'engine/src/vehicles/CanonVehicleAssets.js', 'engine/src/vehicles/CanonVehicleModelRig.js', 'engine/src/vehicles/CanonVehicleUpgradeMounts.js',
    'engine/src/gameplay/CombatFeelAndDriftJuice.js', 'engine/src/gameplay/UpgradeInputRouter.js', 'engine/src/debug/GameDebugBridge.js',
    'engine/src/debug/Wave2Probes.js', 'engine/src/om-bridge.js', 'tools/dev-server.mjs', 'tools/check-wave2-canon-vehicles.mjs',
  ];
  const bad = [];
  for (const rel of syntaxTargets) {
    const result = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
    if (result.status !== 0) bad.push(`${rel}: ${(result.stderr || '').slice(0, 120)}`);
  }
  check('node --check passes for all Wave 2 touched modules & tools', bad.length === 0, bad.join(' | ') || `${syntaxTargets.length} files`);
}

function attachErrors(page, bag) {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 400)));
  page.on('requestfailed', (r) => bag.failed.push(`${r.method()} ${r.url()} ${r.failure()?.errorText || ''}`.slice(0, 240)));
}
async function waitTitle(page) {
  await page.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 90000 });
  await sleep(350);
}
async function startRace(page, settings, expectedKarts) {
  await page.evaluate((s) => window.__game.startRace(s), settings);
  await page.waitForFunction((n) => window.__game.state === 'intro' && window.__game.world?.karts?.length === n, { timeout: 45000 }, expectedKarts);
}
async function goRacing(page, autopilot = true) {
  await page.evaluate(() => window.__game.skipIntro());
  await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 30000 });
  if (autopilot) await page.evaluate(() => window.__game.setAutopilot(true));
}
const RACE_BASE = { players: 1, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
const menuOverlapEval = () => {
  const rect = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
  const a = rect('.race-btn'); const b = rect('.controls-help');
  let overlapArea = 0;
  if (a && b) overlapArea = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
  return { overlapArea, gapPx: a && b ? Math.round(b.y - a.bottom) : null, labels: [...document.querySelectorAll('.opt')].map((o) => o.textContent.replace(/\s+/g, ' ').trim()), settings: window.__game.menu.settings };
};
const teleportCenterEval = (t = 0.045) => {
  const w = window.__game.world; const k = w.players[0];
  const p = w.track.getPointAt(t); const tan = w.track.getTangentAt(t); const info = w.track.getSurfaceInfo(p, t);
  k.position.set(p.x, info?.height ?? p.y, p.z); k.heading = Math.atan2(tan.x, tan.z); k.speed = 34; k.velocity.set(tan.x * 34, 0, tan.z * 34); k.trackT = t;
};
const driftStageEval = ([t, charge]) => {
  const w = window.__game.world; const k = w.players[0];
  const p = w.track.getPointAt(t); const tan = w.track.getTangentAt(t); const info = w.track.getSurfaceInfo(p, t);
  k.position.set(p.x, info?.height ?? p.y, p.z); k.heading = Math.atan2(tan.x, tan.z); k.speed = 34; k.velocity.set(tan.x * 34, 0, tan.z * 34); k.trackT = t;
  k.driftCharge = Math.max(k.driftCharge || 0, charge);
};

async function recordMp4(page) {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.evaluate(() => window.__game.goToTitle());
  await page.waitForFunction(() => window.__game.state === 'title', { timeout: 20000 });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__game.menu.screen === 'select' && window.__game.menu.optEls?.length === 11, { timeout: 15000 });
  await page.evaluate(() => { const m = window.__game.menu; m.vehicleIndices = [0, 1, 2, 3]; m.zone = 'opts'; m.optIndex = 6; m._refreshOpts(); m._refreshPreview(); m._refreshFocus(); });
  const client = await page.createCDPSession();
  const frames = [];
  const scStart = Date.now();
  let collect = false;
  let collectStart = 0;
  let collectedMs = 0;
  const setCollect = (v) => {
    if (v && !collect) { collect = true; collectStart = Date.now() - scStart; }
    else if (!v && collect) { collect = false; collectedMs += (Date.now() - scStart) - collectStart; }
  };
  const marks = {};
  client.on('Page.screencastFrame', (frame) => {
    if (collect) frames.push(frame.data);
    client.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {});
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  try {
    // A: menu — cycle all 4 canon cars through the P1 CAR selector.
    setCollect(true);
    await sleep(400);
    for (let i = 0; i < 3; i += 1) {
      await page.evaluate(() => document.querySelector('.opt[data-i="6"] .r')?.click());
      await sleep(480);
    }
    await sleep(300);
    marks.menuVehicle = await page.evaluate(() => window.__game.menu.settings.vehicles);
    setCollect(false);

    // B: 16-racer 2x track — canon rigs, wheel spin/steer/lean while driving.
    await startRace(page, { ...RACE_BASE, racers: 16 }, 16);
    await page.evaluate(() => window.__game.setAutopilot(true));
    await page.evaluate(() => window.__game.skipIntro());
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
    await sleep(650);
    setCollect(true);
    await sleep(2300);
    marks.race16 = await page.evaluate(() => { const c = window.__game.canonVehicleState(); return { canonCount: c.canonCount, fallbackCount: c.fallbackCount, lodCounts: c.karts.map((k) => k.rig?.lod ?? -1), codes: c.karts.map((k) => k.vehicleCode) }; });
    setCollect(false);

    // C: drift blue -> orange -> purple sparks + turbo burst / FOV stretch (staged charge on a wide 2x straight).
    await page.evaluate(() => window.__game.setAutopilot(false));
    await page.evaluate(teleportCenterEval, 0.045);
    await page.keyboard.down('KeyW');
    await sleep(160);
    setCollect(true);
    await page.keyboard.down('Space');
    await page.keyboard.down('ArrowLeft');
    await sleep(220);
    await page.evaluate(driftStageEval, [0.045, 0.94]);
    await sleep(320);
    await page.evaluate(driftStageEval, [0.045, 1.95]);
    await sleep(320);
    await page.evaluate(driftStageEval, [0.045, 3.05]);
    await sleep(340);
    marks.driftBeforeRelease = await page.evaluate(() => { const k = window.__game.world.players[0]; return { level: k.driftLevel, drifting: k.drifting, colors: window.__game.world.effects.driftCols.map((c) => c.getHexString()) }; });
    await page.keyboard.up('Space');
    await sleep(800);
    marks.turbo = await page.evaluate(() => { const k = window.__game.world.players[0]; const j = window.__game.juiceState(0); const total = window.__game.juiceState(); return { boostTimer: +k.boostTimer.toFixed(2), turboBursts: total?.turboBursts ?? null, fovKick: j.fovKick }; });
    await page.keyboard.up('ArrowLeft');
    await page.keyboard.up('KeyW');
    setCollect(false);

    // D: Lv1 -> Lv3 mounted on the real sockets + weapon hit flash/jitter/explosion.
    await page.evaluate(teleportCenterEval, 0.045);
    await page.evaluate(() => window.__game.setAutopilot(true));
    await sleep(300);
    setCollect(true);
    await page.evaluate(() => window.__game.grantScrap(1400, 0, { raw: true }));
    for (const kind of ['armor', 'armor', 'weapon', 'weapon']) {
      await page.evaluate((k) => window.__game.triggerUpgrade(0, k), kind);
      await sleep(650);
    }
    marks.upgrade = await page.evaluate(() => window.__game.upgradeState(0));
    await page.evaluate(() => {
      const w = window.__game.world, p = w.players[0];
      const e = w.karts.find((k) => k !== p && !k.eliminated);
      const fwd = { x: Math.sin(p.heading), z: Math.cos(p.heading) };
      e.position.set(p.position.x + fwd.x * 7, p.position.y, p.position.z + fwd.z * 7);
      e.heading = p.heading; e.speed = 12; e.velocity.set(fwd.x * 12, 0, fwd.z * 12);
      e.combat.armorLv = 1; e.combat.armorMax = 100; e.combat.armorHp = 60; e.invulnTimer = 0; e.ghostTimer = 0; e.starTimer = 0;
      w.__wave2Enemy = e;
      w.items._spawnShell(p, 'homing_round');
    });
    await sleep(420);
    for (let i = 0; i < 3; i += 1) {
      await page.evaluate(() => { const w = window.__game.world; if (w.__wave2Enemy && !w.__wave2Enemy.combat.destroyed) w.upgrades.damageKart(w.__wave2Enemy, 20, w.players[0], 'homing_round'); });
      await sleep(260);
    }
    await page.evaluate(() => { const w = window.__game.world; if (w.__wave2Enemy && !w.__wave2Enemy.combat.destroyed) w.upgrades.damageKart(w.__wave2Enemy, 60, w.players[0], 'homing_round'); });
    await sleep(900);
    marks.hitDestroyed = await page.evaluate(() => { const w = window.__game.world; return { enemyDestroyed: !!w.__wave2Enemy?.combat?.destroyed, deaths: w.__wave2Enemy?.combat?.deaths ?? 0, effectsAlive: w.effects?.add?.alive ?? null }; });
    setCollect(false);

    // E: 4P split-screen regression with canon vehicles.
    await startRace(page, { ...RACE_BASE, players: 4, vehicles: [0, 1, 2, 3] }, 8);
    await page.evaluate(() => window.__game.setAutopilot(true));
    await page.evaluate(() => window.__game.skipIntro());
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
    await sleep(500);
    setCollect(true);
    await sleep(2000);
    setCollect(false);
    marks.split4p = await page.evaluate(() => { const c = window.__game.canonVehicleState(); return { canonCount: c.canonCount, fallbackCount: c.fallbackCount, players: c.karts.filter((k) => k.isLocalPlayer).map((k) => ({ code: k.vehicleCode, lod: k.rig?.lod ?? -1 })) }; });
  } finally {
    setCollect(false);
    await client.send('Page.stopScreencast').catch(() => {});
  }
  fs.mkdirSync(FRAME_DIR, { recursive: true });
  for (let i = 0; i < frames.length; i += 1) fs.writeFileSync(path.join(FRAME_DIR, `frame-${String(i + 1).padStart(5, '0')}.jpg`), Buffer.from(frames[i], 'base64'));
  const collectedSec = collectedMs / 1000;
  const effectiveFps = collectedSec > 0 ? frames.length / collectedSec : 24;
  const output = path.join(OUT_DIR, '01_feitucart_wave2_canon_vehicles_and_feel.mp4');
  const ffmpeg = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', effectiveFps.toFixed(4), '-i', path.join(FRAME_DIR, 'frame-%05d.jpg'), '-vf', 'fps=24,scale=1280:720', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output], { encoding: 'utf8' });
  const probe = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size', '-of', 'json', output], { encoding: 'utf8' });
  const ffprobe = probe.status === 0 ? JSON.parse(probe.stdout) : { error: (probe.stderr || '').slice(-500) };
  const outputBytes = fs.existsSync(output) ? fs.statSync(output).size : 0;
  const stream = ffprobe.streams?.[0] || {};
  const durationSec = Number(ffprobe.format?.duration || collectedSec) || 0;
  const previewFrames = [];
  for (let i = 0; i < 8; i += 1) {
    const t = Math.min(durationSec - 0.15, 0.7 + i * (durationSec - 1.2) / 7);
    const preview = path.join(OUT_DIR, `preview-${String(i + 1).padStart(2, '0')}.jpg`);
    const cut = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(Math.max(0, t)), '-i', output, '-frames:v', '1', '-q:v', '2', preview], { encoding: 'utf8' });
    if (cut.status === 0) previewFrames.push(preview);
  }
  fs.rmSync(FRAME_DIR, { recursive: true, force: true });
  const ok = ffmpeg.status === 0 && stream.codec_name === 'h264' && stream.width === 1280 && stream.height === 720 && stream.r_frame_rate === '24/1' && outputBytes > 0 && outputBytes <= 12 * 1024 * 1024;
  return { ok, output, outputBytes, frames: frames.length, collectedSec: +collectedSec.toFixed(2), sourceFps: +effectiveFps.toFixed(2), durationSec: +durationSec.toFixed(2), ffmpeg: { status: ffmpeg.status, stderr: (ffmpeg.stderr || '').slice(-800) }, ffprobe, previewFrames, marks };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  staticChecks();
  const executablePath = findChromium();
  check('isolated Playwright Chromium executable found', Boolean(executablePath), executablePath || 'missing');
  const browser = await puppeteer.launch({
    executablePath, headless: 'new', protocolTimeout: 240000,
    args: ['--no-sandbox', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio'],
    defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
  });
  let page = null;
  try {
    page = await browser.newPage();
    attachErrors(page, report.errors);
    const sharedResponses = [];
    const badResponses = [];
    page.on('response', (r) => {
      const url = r.url();
      if (url.includes('/shared-assets/')) sharedResponses.push({ url: url.slice(url.indexOf('/shared-assets/')), status: r.status() });
      if (r.status() >= 400) badResponses.push(`${r.status()} ${url.slice(0, 160)}`);
    });
    await page.goto(BASE, { waitUntil: 'load', timeout: 60000 });
    await waitTitle(page);
    const boot = await page.evaluate(() => { const c = window.__game.canonVehicleState(); return { state: window.__game.state, assets: c.assets, canonCount: c.canonCount, fallbackCount: c.fallbackCount, optCount: window.__game.menu.optEls?.length }; });
    report.boot = boot;
    check('boot: 4 canon vehicles x LOD0+LOD1 loaded (8/8) via /shared-assets', boot.assets.loadedCount === 8 && boot.assets.failedCount === 0, JSON.stringify({ loaded: boot.assets.loadedCount, failed: boot.assets.failedCount, base: boot.assets.base }));
    check('shared-assets zero-copy mount serves GLBs 200', sharedResponses.length >= 8 && sharedResponses.every((r) => r.status === 200), JSON.stringify(sharedResponses.slice(0, 3)));
    check('attract world starts with canon rigs, 0 fallback', boot.canonCount === 8 && boot.fallbackCount === 0, JSON.stringify({ canon: boot.canonCount, fallback: boot.fallbackCount }));

    // ---------- menu: 4 vehicle selectors + differentiated stat bars ----------
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__game.menu.screen === 'select' && window.__game.menu.optEls?.length === 11, { timeout: 15000 });
    await sleep(400);
    const menu800 = await page.evaluate(menuOverlapEval);
    check('menu 1280x800: 开始比赛 and controls-help 0px overlap; 10 option rows incl P1-P4 战车', menu800.overlapArea === 0 && menu800.gapPx >= 0 && menu800.labels.length === 10 && menu800.labels[5].includes('玩家') && menu800.labels[6].includes('P1 战车') && menu800.labels[9].includes('P4 战车'), `overlap=${menu800.overlapArea} gap=${menu800.gapPx}px labels=${menu800.labels.length} ${menu800.labels[5] || ''}`);
    // cycles P1 CAR through all four codes and collects preview bar counts
    const vehicleCycle = await page.evaluate(() => {
      const m = window.__game.menu; const seen = [];
      const snap = () => ({
        p1: m.settings.vehicles[0], p2: m.settings.vehicles[1], p3: m.settings.vehicles[2], p4: m.settings.vehicles[3],
        label: document.querySelector('.opt[data-i="6"] .opt-val')?.textContent,
        pvLabel: document.querySelector('.pv-kart-lbl')?.textContent,
        bars: [...document.querySelectorAll('.pv-stats .st.big .bar')].map((b) => b.querySelectorAll('i.on').length),
      });
      seen.push(snap());
      for (let i = 0; i < 3; i += 1) { document.querySelector('.opt[data-i="6"] .r')?.click(); seen.push(snap()); }
      // P2/P3/P4 selections are independent slots
      document.querySelector('.opt[data-i="7"] .l')?.click(); const p2After = m.settings.vehicles[1];
      document.querySelector('.opt[data-i="8"] .l')?.click(); const p3After = m.settings.vehicles[2];
      document.querySelector('.opt[data-i="9"] .l')?.click(); const p4After = m.settings.vehicles[3];
      const result = { seen, p2After, p3After, p4After, vehicles: m.settings.vehicles.slice() };
      m.vehicleIndices = [0, 1, 2, 3]; m._refreshOpts(); m._refreshPreview(); m._refreshFocus();
      return result;
    });
    report.vehicleCycle = vehicleCycle;
    check('menu P1 CAR cycles 4 distinct canon vehicles', vehicleCycle.seen.length === 4 && new Set(vehicleCycle.seen.map((s) => s.p1)).size === 4 && /VEH-0[147]|VEH-10/.test(vehicleCycle.seen[1].label || ''), JSON.stringify(vehicleCycle.seen.map((s) => [s.p1, s.label])));
    check('menu vehicle stat bars differ across the 4 cars (极速/加速/重甲/撞击)', new Set(vehicleCycle.seen.map((s) => s.bars.join(','))).size === 4 && vehicleCycle.seen.every((s) => s.bars.length === 4 && s.bars.some((n) => n > 0)), JSON.stringify(vehicleCycle.seen.map((s) => s.bars)));
    check('menu P2/P3/P4 CAR slots select independently', vehicleCycle.p2After !== 1 && vehicleCycle.p3After !== 2 && vehicleCycle.p4After !== 3 && vehicleCycle.seen[0].p2 === 1 && vehicleCycle.seen[0].p3 === 2 && vehicleCycle.seen[0].p4 === 3, JSON.stringify({ p2After: vehicleCycle.p2After, p3After: vehicleCycle.p3After, p4After: vehicleCycle.p4After }));
    // 1920x1080 regression
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await sleep(300);
    const menu1080 = await page.evaluate(menuOverlapEval);
    check('menu 1920x1080: 开始比赛 and controls-help 0px overlap', menu1080.overlapArea === 0 && menu1080.gapPx >= 0, `overlap=${menu1080.overlapArea} gap=${menu1080.gapPx}px`);
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await sleep(200);
    // 01 screenshot: switch preview to VEH-10 and focus the P1 CAR selector.
    await page.evaluate(() => { document.querySelector('.opt[data-i="6"] .r')?.click(); document.querySelector('.opt[data-i="6"] .r')?.click(); const m = window.__game.menu; m.zone = 'opts'; m.optIndex = 6; m._refreshFocus(); });
    await sleep(350);
    const shot01 = path.join(OUT_DIR, '01_menu_canon_vehicles.png');
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await page.screenshot({ path: shot01 });
    report.artifacts.push(shot01);

    // ---------- 1P 8-car cup race: rigs, wheels, steer/lean, sockets, upgrades, juice, weapon factors ----------
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await startRace(page, RACE_BASE, 8);
    await page.evaluate(() => window.__game.setAutopilot(true));
    await goRacing(page, true);
    await sleep(1300);
    const rigInitial = await page.evaluate(() => {
      const c = window.__game.canonVehicleState();
      const k = window.__game.world.players[0];
      const fl = k.model.root.getObjectByName('Wheel_FL');
      return {
        canonCount: c.canonCount, fallbackCount: c.fallbackCount,
        codes: [...new Set(c.karts.map((x) => x.vehicleCode))].sort(),
        local: c.karts[0], matrix: fl ? Array.from(fl.matrixWorld.elements).slice(0, 6) : null,
        spin: k.model.canonRig.describe().wheelSpin,
      };
    });
    await sleep(600);
    const rigAfter = await page.evaluate(() => {
      const k = window.__game.world.players[0]; const fl = k.model.root.getObjectByName('Wheel_FL');
      return { spin: k.model.canonRig.describe().wheelSpin, matrix: fl ? Array.from(fl.matrixWorld.elements).slice(0, 6) : null };
    });
    check('race: all 8 karts use canon GLB rigs (4 vehicle codes, 0 procedural fallback)', rigInitial.canonCount === 8 && rigInitial.fallbackCount === 0 && rigInitial.codes.length === 4 && rigInitial.local.modelKind === 'canon', JSON.stringify({ canon: rigInitial.canonCount, fallback: rigInitial.fallbackCount, codes: rigInitial.codes }));
    check('rig: 9 GLB nodes wired (Chassis + 4 wheels + 4 sockets) & LOD0+LOD1 loaded', rigInitial.local.rig.nodes.chassis === true && rigInitial.local.rig.nodes.wheels === 4 && rigInitial.local.rig.nodes.sockets === 4 && rigInitial.local.rig.loadedLods.every(Boolean), JSON.stringify(rigInitial.local.rig.nodes));
    const spinDelta = rigAfter.spin.Wheel_FL.rotationX - rigInitial.spin.Wheel_FL.rotationX;
    const spinDeltaAll = ['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'].every((n) => rigAfter.spin[n].rotationX - rigInitial.spin[n].rotationX > 0.1);
    const matrixChanged = rigInitial.matrix && rigAfter.matrix && rigInitial.matrix.some((v, i) => Math.abs(v - rigAfter.matrix[i]) > 1e-4);
    check('rig: all 4 wheels self-rotate with forward speed (matrix updated)', spinDelta > 0.1 && spinDeltaAll && matrixChanged, `FL delta=${spinDelta.toFixed(2)} rad, matrixChanged=${Boolean(matrixChanged)}`);
    // real steering input: front wheels yaw, rear stay straight, chassis rolls/pitches
    await page.evaluate(() => window.__game.setAutopilot(false));
    await page.keyboard.down('KeyW');
    await page.keyboard.down('ArrowLeft');
    await sleep(420);
    const steerState = await page.evaluate(() => {
      const k = window.__game.world.players[0]; const d = k.model.canonRig.describe();
      return { steerAngle: d.steerAngle, bodyRoll: d.bodyRoll, bodyPitch: d.bodyPitch, wheels: d.wheelSpin };
    });
    await page.keyboard.up('ArrowLeft');
    await page.keyboard.up('KeyW');
    await page.evaluate(() => window.__game.setAutopilot(true));
    check('rig: front wheels steer, rear stay 0, body rolls & pitches under drive input', Math.abs(steerState.steerAngle) > 0.03 && Math.abs(steerState.wheels.Wheel_FL.rotationY - steerState.steerAngle) < 0.02 && Math.abs(steerState.wheels.Wheel_FR.rotationY - steerState.steerAngle) < 0.02 && steerState.wheels.Wheel_RL.rotationY === 0 && steerState.wheels.Wheel_RR.rotationY === 0 && (Math.abs(steerState.bodyRoll) > 0.002 || Math.abs(steerState.bodyPitch) > 0.002), JSON.stringify({ steerAngle: steerState.steerAngle, FL: steerState.wheels.Wheel_FL.rotationY, RL: steerState.wheels.Wheel_RL.rotationY, roll: steerState.bodyRoll, pitch: steerState.bodyPitch }));
    // LOD switch probe: far -> LOD1, near -> LOD0
    const lodProbe = await page.evaluate(() => {
      const k = window.__game.world.players[0]; const rig = k.model.canonRig; const p = k.position;
      const far = rig.updateLod([{ x: p.x + 200, y: 20, z: p.z + 200 }], { splitscreen: false, racers: 8 });
      const near = rig.updateLod([{ x: p.x + 4, y: 3, z: p.z + 4 }], { splitscreen: false, racers: 8 });
      return { far, near };
    });
    check('LOD: far distance auto-switches to LOD1, near returns LOD0', lodProbe.far.lod === 1 && lodProbe.near.lod === 0, JSON.stringify(lodProbe));
    // upgrades Lv1 -> Lv3 and real socket mounts
    const upgradeResult = await page.evaluate(() => {
      window.__game.grantScrap(1400, 0, { raw: true });
      for (const kind of ['armor', 'armor', 'weapon', 'weapon']) {
        window.__game.triggerUpgrade(0, kind);
        window.__game.stepUpgrades(40, 1 / 60, 0);
      }
      const k = window.__game.world.players[0]; const uv = k.upgradeVisuals;
      const sets = {};
      for (const n of ['armor2', 'armor3', 'weapon2', 'weapon3']) {
        const mounts = uv[n].children || [];
        sets[n] = { count: mounts.length, visible: uv[n].visible, parents: [...new Set(mounts.map((m) => m.parent?.name))], allMounted: mounts.length > 0 && mounts.every((m) => m.parent && /^Socket_H[1-4]_/.test(m.parent.name)) };
      }
      return {
        state: window.__game.upgradeState(0), keys: Object.keys(uv),
        sets, sockets: ['H1', 'H2', 'H3', 'H4'].map((s) => ({ s, activeChildren: k.model.getSocket(s)?.children.length ?? -1, lodNodes: k.model.socketNodes(s).map((n) => n.children.length) })),
        socketNames: k.model.socketNodes('H1').map((n) => n.name),
      };
    });
    report.upgrade = { state: upgradeResult.state, keys: upgradeResult.keys, sets: upgradeResult.sets, sockets: upgradeResult.sockets };
    check('upgrade: armor Lv3 + weapon Lv3 with all 4 visual sets visible', upgradeResult.state.armorLv === 3 && upgradeResult.state.weaponLv === 3 && ['armor2', 'armor3', 'weapon2', 'weapon3'].every((n) => upgradeResult.sets[n].visible === true && upgradeResult.sets[n].count > 0), JSON.stringify({ armor: upgradeResult.state.armorLv, weapon: upgradeResult.state.weaponLv, keys: upgradeResult.keys }));
    check('upgrades mount on Socket_H1~H4 on BOTH LODs (no floating parts)', ['armor2', 'armor3', 'weapon2', 'weapon3'].every((n) => upgradeResult.sets[n].allMounted) && upgradeResult.sockets.every((s) => s.activeChildren > 0 && s.lodNodes.length === 2 && s.lodNodes.every((c) => c > 0)) && upgradeResult.sets.armor3.parents.some((p) => p.includes('H1')) && upgradeResult.sets.armor3.parents.some((p) => p.includes('H3')) && upgradeResult.sets.armor3.parents.some((p) => p.includes('H4')) && upgradeResult.sets.weapon3.parents.some((p) => p.includes('H2')) && upgradeResult.sets.weapon3.parents.some((p) => p.includes('H4')), JSON.stringify({ sets: Object.fromEntries(Object.entries(upgradeResult.sets).map(([k, v]) => [k, v.parents])), sockets: upgradeResult.sockets }));
    // weapon range/armor-pen into real projectiles + damage settlement
    const weaponRes = await page.evaluate(() => {
      const w = window.__game.world, k = w.players[0];
      const before = w.items.entities.length;
      w.items._spawnShell(k, 'piercing_round');
      const e = w.items.entities[w.items.entities.length - 1];
      const rangeFactor = e?.rangeFactor ?? null; const shellType = e?.type ?? null;
      if (e) e.dead = true;
      const victim = w.karts.find((x) => x !== k && !x.eliminated);
      victim.invulnTimer = 0; victim.starTimer = 0; victim.ghostTimer = 0;
      victim.combat.armorLv = 1; victim.combat.armorMax = 100; victim.combat.armorHp = 100;
      const probeRes = w.upgrades.damageKart(victim, 10, k, 'probe');
      victim.combat.armorHp = 100;
      const penRes = w.upgrades.damageKart(victim, 10, k, 'piercing_round');
      const factors = { range: k.weaponRangeFactor?.(), pen: k.weaponArmorPenFactor?.(), dmg: k.weaponDamage?.(1), cd: k.weaponCooldownFactor?.() };
      return { factors, shellType, rangeFactor, entitiesDelta: w.items.entities.length - before, probeActual: probeRes?.actual, penActual: penRes?.actual };
    });
    check('weapon Lv3: rangeFactor 1.25 applied to real shell entity', weaponRes.factors.range === 1.25 && weaponRes.shellType === 'piercing_round' && weaponRes.rangeFactor === 1.25, JSON.stringify(weaponRes));
    check('weapon Lv3: armorPen 1.35 applied in damage settlement (10 -> 13.5 vs probe 10)', weaponRes.factors.pen === 1.35 && Math.abs(weaponRes.probeActual - 10) < 1e-6 && Math.abs(weaponRes.penActual - 13.5) < 1e-6, JSON.stringify({ probe: weaponRes.probeActual, pen: weaponRes.penActual }));
    // hit feedback: flash / root jitter / 40ms freeze / shake / white emissive
    const hitRes = await page.evaluate(() => {
      const w = window.__game.world, k = w.players[0];
      const victim = w.karts.find((x) => x !== k && !x.eliminated);
      victim.invulnTimer = 0; victim.starTimer = 0; victim.ghostTimer = 0; victim.combat.armorLv = 1; victim.combat.armorMax = 100; victim.combat.armorHp = 100;
      const emissives = [];
      victim.model.root.traverse((o) => { if (o.isMesh) { const mats = Array.isArray(o.material) ? o.material : [o.material]; for (const m of mats) if (m?.emissive && emissives.length < 4) emissives.push(m.emissive.getHex()); } });
      const originalEmissive = emissives.slice();
      const shakeBefore = w.chases[0].shake || 0;
      const hpBefore = victim.combat.armorHp;
      const hit = w.upgrades.damageKart(victim, 20, k, 'piercing_round');
      victim.invulnTimer = 5; // isolate this victim from stray AI hits while the flash/jitter timers are verified
      const fx = w.juice.describe(victim);
      const afterEmissives = [];
      victim.model.root.traverse((o) => { if (o.isMesh) { const mats = Array.isArray(o.material) ? o.material : [o.material]; for (const m of mats) if (m?.emissive && afterEmissives.length < 4) afterEmissives.push(m.emissive.getHex()); } });
      w.__wave2Victim = victim;
      return { hit: hit?.actual, hpBefore, hpAfter: victim.combat.armorHp, fx, shakeBefore, shakeAfter: w.chases[0].shake, originalEmissive, afterEmissives, whiteCount: afterEmissives.filter((h) => h === 0xffffff).length };
    });
    check('hit feel: 40ms local hit-stop + camera shake + 80ms flash + root jitter', Math.abs(hitRes.hit - 27) < 0.01 && Math.abs(hitRes.shakeAfter - hitRes.shakeBefore) > 0.01 && hitRes.fx.flashOn === true && hitRes.fx.flash > 0 && hitRes.fx.jitter > 0 && hitRes.fx.hitFreezeTimer >= 0.03 && hitRes.whiteCount > 0, JSON.stringify({ hit: hitRes.hit, flash: hitRes.fx.flash, freeze: hitRes.fx.hitFreezeTimer, shake: [hitRes.shakeBefore, hitRes.shakeAfter], whiteCount: hitRes.whiteCount }));
    await sleep(420);
    const hitRestored = await page.evaluate(() => { const w = window.__game.world; const v = w.__wave2Victim; const fx = w.juice.describe(v); const em = []; v.model.root.traverse((o) => { if (o.isMesh) { const mats = Array.isArray(o.material) ? o.material : [o.material]; for (const m of mats) if (m?.emissive && em.length < 4) em.push(m.emissive.getHex()); } }); return { fx, emissives: em, rootPos: { x: +v.model.root.position.x.toFixed(3), z: +v.model.root.position.z.toFixed(3) } }; });
    check('hit flash restores after ~80ms and root jitter returns to rest', hitRestored.fx.flashOn === false && hitRestored.emissives.filter((h) => h === 0xffffff).length === 0 && Math.abs(hitRestored.rootPos.x) < 0.002 && Math.abs(hitRestored.rootPos.z) < 0.002, JSON.stringify(hitRestored));
    // ram collision hit feedback (both karts freeze + damage, same faction guard tested later)
    const ramRes = await page.evaluate(() => {
      const w = window.__game.world, k = w.players[0]; const victim = w.karts.find((x) => x !== k && !x.eliminated);
      victim.invulnTimer = 0; victim.starTimer = 0; victim.ghostTimer = 0; victim.combat.armorLv = 1; victim.combat.armorMax = 100; victim.combat.armorHp = 100;
      const pBefore = k.combat.armorHp, vBefore = victim.combat.armorHp;
      w.upgrades._onBump({ a: k, b: victim, impactSpeed: 20, intensity: 0.9 });
      return { pBefore, pAfter: k.combat.armorHp, vBefore, vAfter: victim.combat.armorHp, playerFreeze: k.hitFreezeTimer, victimFreeze: victim.hitFreezeTimer };
    });
    check('ram impact: both karts take damage + 35-45ms hit-stop/local flash', ramRes.vAfter < ramRes.vBefore && ramRes.pAfter < ramRes.pBefore && ramRes.playerFreeze > 0.02 && ramRes.victimFreeze > 0.02, JSON.stringify(ramRes));
    // weapon kill -> destroyed + armor breach explosion cue
    const killRes = await page.evaluate(() => {
      const w = window.__game.world, k = w.players[0];
      const victim = w.karts.find((x) => x !== k && !x.eliminated && !x.combat?.destroyed);
      if (!victim) return null;
      victim.invulnTimer = 0; victim.starTimer = 0; victim.ghostTimer = 0; victim.combat.armorLv = 1; victim.combat.armorMax = 100; victim.combat.armorHp = 100;
      const aliveBefore = w.effects.add.alive;
      const res = w.upgrades.damageKart(victim, 200, k, 'piercing_round');
      return { actual: res?.actual, destroyed: !!victim.combat.destroyed, aliveBefore, aliveAfter: w.effects.add.alive, burst: w.effects.add.alive - aliveBefore, deaths: victim.combat.deaths };
    });
    check('weapon kill: enemy destroyed and armor-breach burst emitted', killRes && killRes.destroyed === true && killRes.actual >= 99 && killRes.deaths >= 1 && killRes.burst > 0, JSON.stringify(killRes));
    // drift colors + colored sparks emitted; miniTurbo boost + FOV kick + flame stage
    const driftRes = await page.evaluate(() => {
      const w = window.__game.world, k = w.players[0]; const fx = w.juice.describe();
      const colors = w.effects.driftCols.map((c) => c.getHexString());
      const aliveBefore = w.effects.add.alive;
      k.drifting = true; k.driftLevel = 3; k.driftDir = 1; k.driftTime = 2.4; k.driftCharge = 3.1; k.airborne = false;
      w.effects.update(0.1, w.karts);
      const aliveAfter = w.effects.add.alive;
      k.drifting = false; k.driftLevel = 0; k.driftCharge = 0; k.driftTime = 0;
      const fovBefore = w.cameras[0].fov;
      const boostBefore = k.boostTimer || 0;
      const turboBefore = w.juice.describe().turboBursts;
      window.__game.bus.emit('kart:miniTurbo', { kart: k, level: 3 });
      const turboAfter = w.juice.describe().turboBursts;
      w.juice.applyCamera();
      const fovAfter = w.cameras[0].fov;
      const st = w.effects._state(k);
      return { colors, aliveBefore, aliveAfter, fovBefore, fovAfter, boostBefore, boostAfter: k.boostTimer, turboBefore, turboAfter, bigBoost: st.bigBoost, boostLevel: st.boostLevel, policy: fx };
    });
    check('drift sparks: blue -> orange -> purple palette + live particle emission at Lv3', driftRes.colors.join(',') === 'ffffff,3fb8ff,ff9a1f,c04dff' && driftRes.aliveAfter > driftRes.aliveBefore, JSON.stringify({ colors: driftRes.colors, alive: [driftRes.aliveBefore, driftRes.aliveAfter] }));
    check('mini-turbo: stronger boost + FOV stretch + big stage-3 flames', driftRes.boostAfter > driftRes.boostBefore + 0.8 && driftRes.fovAfter > driftRes.fovBefore + 2 && driftRes.turboAfter === driftRes.turboBefore + 1 && driftRes.bigBoost === true && driftRes.boostLevel === 3, JSON.stringify({ boost: [driftRes.boostBefore, driftRes.boostAfter], fov: [driftRes.fovBefore, driftRes.fovAfter], bigBoost: driftRes.bigBoost, boostLevel: driftRes.boostLevel }));
    report.metrics.juice = driftRes.policy;
    // 02 screenshot: canon vehicle Lv3 upgrades mounted + HUD while driving
    await page.evaluate(() => window.__game.setAutopilot(true));
    await sleep(800);
    const shot02 = path.join(OUT_DIR, '02_canon_race_lv3_sockets.png');
    await page.screenshot({ path: shot02 });
    report.artifacts.push(shot02);
    // ---------- 32 racers: actual auto LOD mix ----------
    await startRace(page, { ...RACE_BASE, racers: 32 }, 32);
    await page.evaluate(() => window.__game.setAutopilot(true));
    await goRacing(page, true);
    await sleep(1000);
    const lod32 = await page.evaluate(() => {
      const c = window.__game.canonVehicleState(); const rigs = c.karts.map((k) => k.rig).filter(Boolean);
      return { canonCount: c.canonCount, fallbackCount: c.fallbackCount, total: rigs.length, lod0: rigs.filter((r) => r.lod === 0).length, lod1: rigs.filter((r) => r.lod === 1).length, localCode: c.karts[0].vehicleCode, localLod: c.karts[0].rig?.lod };
    });
    report.metrics.tier4_32 = lod32;
    check('32 racers: 32 canon rigs, mixed LOD0/LOD1 automatic switching', lod32.canonCount === 32 && lod32.fallbackCount === 0 && lod32.total === 32 && lod32.lod1 > 0 && lod32.lod0 > 0, JSON.stringify(lod32));
    // ---------- real drift release path on the 32-car 4x track (level 1 -> miniTurbo) ----------
    await page.evaluate(() => window.__game.setAutopilot(false));
    await page.evaluate(teleportCenterEval, 0.045);
    await page.keyboard.down('KeyW'); await sleep(140);
    await page.keyboard.down('Space'); await page.keyboard.down('ArrowLeft');
    let realDrift = { level: 0, drifting: false };
    for (let i = 0; i < 18; i += 1) {
      await sleep(90);
      realDrift = await page.evaluate(() => { const k = window.__game.world.players[0]; return { level: k.driftLevel, drifting: !!k.drifting, charge: +(k.driftCharge || 0).toFixed(2), speed: Math.round(k.speed) }; });
      if (realDrift.level >= 1) break;
    }
    await page.keyboard.up('Space'); await sleep(180);
    const realTurbo = await page.evaluate(() => { const k = window.__game.world.players[0]; const j = window.__game.juiceState(0); const total = window.__game.juiceState(); return { boostTimer: +k.boostTimer.toFixed(2), turbs: total?.turboBursts ?? null, fovKick: j.fovKick ?? null }; });
    await page.keyboard.up('ArrowLeft'); await page.keyboard.up('KeyW');
    check('real drift input charges blue spark level and release fires mini-turbo boost', realDrift.level >= 1 && realTurbo.boostTimer > 0.2 && (realTurbo.turbs || 0) >= 1, JSON.stringify({ realDrift, realTurbo }));
    // ---------- core mode: same-faction friendly fire immunity ----------
    await startRace(page, { ...RACE_BASE, raceMode: 'core' }, 8);
    await page.evaluate(() => window.__game.setAutopilot(true));
    await goRacing(page, true);
    await sleep(500);
    const coreRes = await page.evaluate(() => {
      const w = window.__game.world, k0 = w.karts[0], k4 = w.karts[4], k1 = w.karts[1];
      for (const k of [k0, k4, k1]) { k.invulnTimer = 0; k.starTimer = 0; k.ghostTimer = 0; k.empTimer = 0; k.combat.armorLv = 1; k.combat.armorMax = 100; k.combat.armorHp = 100; k.eliminated = false; }
      const factions = { k0: k0.faction, k4: k4.faction, k1: k1.faction };
      const friendlyHit = w.items._hitKart(k4, 'tumble', 'homing_round', k0);
      const enemyHit = w.items._hitKart(k1, 'tumble', 'homing_round', k0);
      const k4HpAfterWeapon = k4.combat.armorHp, k1HpAfterWeapon = k1.combat.armorHp;
      k4.invulnTimer = 0; k4.starTimer = 0; k4.combat.armorHp = 100; k0.combat.armorHp = 100; k1.combat.armorHp = 100; k1.invulnTimer = 0;
      w.upgrades._onBump({ a: k0, b: k4, impactSpeed: 24, intensity: 1 });
      const k4HpAfterFriendlyRam = k4.combat.armorHp; const k0HpAfterFriendlyRam = k0.combat.armorHp;
      w.upgrades._onBump({ a: k0, b: k1, impactSpeed: 24, intensity: 1 });
      const k1HpAfterEnemyRam = k1.combat.armorHp;
      k4.empTimer = 0; k1.empTimer = 0; k1.invulnTimer = 0;
      w.items._empBurst(k0);
      return {
        friendlyFireFlag: !!w.upgrades.friendlyFire, factions, friendlyHit, enemyHit, k4HpAfterWeapon, k1HpAfterWeapon,
        k4HpAfterFriendlyRam, k0HpAfterFriendlyRam, k1HpAfterEnemyRam,
        empFriendly: +(k4.empTimer || 0).toFixed(2), empEnemy: +(k1.empTimer || 0).toFixed(2),
      };
    });
    check('core mode: same faction immune to weapons/ram/EMP; enemy still damaged', coreRes.friendlyFireFlag && coreRes.factions.k0 === coreRes.factions.k4 && coreRes.factions.k1 !== coreRes.factions.k0 && coreRes.friendlyHit === false && coreRes.enemyHit === true && coreRes.k4HpAfterWeapon === 100 && coreRes.k1HpAfterWeapon < 100 && coreRes.k4HpAfterFriendlyRam === 100 && coreRes.k0HpAfterFriendlyRam === 100 && coreRes.k1HpAfterEnemyRam < 100 && coreRes.empFriendly === 0 && coreRes.empEnemy > 0, JSON.stringify(coreRes));

    // ---------- 32P/4P gamepad mock page: D-pad UP/DOWN upgrades on P3/P4 + 4P split screenshot ----------
    const padPage = await browser.newPage();
    const padErrors = { console: [], page: [], failed: [] };
    attachErrors(padPage, padErrors);
    report.padErrors = padErrors;
    await padPage.evaluateOnNewDocument(() => {
      window.__mockPads = [0, 1, 2, 3].map((i) => ({ index: i, id: 'mock-' + i, connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }));
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => window.__mockPads });
    });
    await padPage.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await padPage.goto(BASE, { waitUntil: 'load', timeout: 60000 });
    await waitTitle(padPage);
    await padPage.evaluate(() => window.__game.startRace({ players: 4, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [3, 2, 1, 0] }));
    await padPage.waitForFunction(() => window.__game.state === 'intro' && window.__game.world?.players?.length === 4, { timeout: 45000 });
    await padPage.evaluate(() => window.__game.setAutopilot(true));
    await padPage.evaluate(() => window.__game.skipIntro());
    await padPage.waitForFunction(() => window.__game.state === 'racing', { timeout: 30000 });
    await sleep(1300);
    await padPage.evaluate(() => { window.__game.grantScrap(200, 2, { raw: true }); window.__game.grantScrap(200, 3, { raw: true }); window.__mockPads[2].buttons[12] = { pressed: true, value: 1 }; window.__mockPads[3].buttons[13] = { pressed: true, value: 1 }; });
    await sleep(450);
    const padRes = await padPage.evaluate(() => {
      window.__mockPads.forEach((p) => { p.buttons[12] = { pressed: false, value: 0 }; p.buttons[13] = { pressed: false, value: 0 }; });
      window.__game.stepUpgrades(40, 1 / 60, null);
      const c = window.__game.canonVehicleState(); const input = window.__game.upgradeInputState();
      return { slots: input.slots, policy: input.policy, router: input.router, local: c.karts.filter((k) => k.isLocalPlayer).map((k) => ({ code: k.vehicleCode, lod: k.rig?.lod ?? -1 })) };
    });
    report.padGamepad = padRes;
    check('4P: local slots use selected vehicles [VEH-10, VEH-07, VEH-04, VEH-01] & all canon rigs LOD1 in split', padRes.local.map((l) => l.code).join(',') === 'VEH-10,VEH-07,VEH-04,VEH-01' && padRes.local.every((l) => l.lod === 1), JSON.stringify(padRes.local));
    check('3P/4P gamepad upgrade: D-pad UP = armor, D-pad DOWN = weapon (P3 & P4 applied)', padRes.slots[2]?.armorLv === 2 && padRes.slots[3]?.weaponLv === 2 && padRes.policy.gamepad.allSlots === true, JSON.stringify(padRes.slots));
    await sleep(600);
    const shot03 = path.join(OUT_DIR, '03_4p_split_canon_vehicles.png');
    await padPage.screenshot({ path: shot03 });
    report.artifacts.push(shot03);
    await padPage.close();

    // ---------- fallback page: canon assets disabled -> procedural karts, 0 errors, 0 404, no shared requests ----------
    const fallbackPage = await browser.newPage();
    const fallbackErrors = { console: [], page: [], failed: [] };
    report.fallbackErrors = fallbackErrors;
    attachErrors(fallbackPage, fallbackErrors);
    const fallbackSharedReqs = [];
    const fallbackBadResponses = [];
    fallbackPage.on('request', (r) => { if (r.url().includes('/shared-assets/')) fallbackSharedReqs.push(r.url()); });
    fallbackPage.on('response', (r) => { if (r.status() >= 400) fallbackBadResponses.push(`${r.status()} ${r.url().slice(0, 140)}`); });
    await fallbackPage.evaluateOnNewDocument(() => { window.__ftCanonVehiclesDisabled = true; });
    await fallbackPage.goto(BASE, { waitUntil: 'load', timeout: 60000 });
    await waitTitle(fallbackPage);
    const fbBoot = await fallbackPage.evaluate(() => { const c = window.__game.canonVehicleState(); return { disabled: c.assets.disabled, loaded: c.assets.loadedCount, failed: c.assets.failedCount, canonCount: c.canonCount, fallbackCount: c.fallbackCount, kinds: c.karts.map((k) => k.modelKind).slice(0, 4) }; });
    await fallbackPage.evaluate(() => window.__game.startRace({ players: 1, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] }));
    await fallbackPage.waitForFunction(() => window.__game.state === 'intro' && window.__game.world?.karts?.length === 8, { timeout: 45000 });
    await fallbackPage.evaluate(() => window.__game.setAutopilot(true));
    await fallbackPage.evaluate(() => window.__game.skipIntro());
    await fallbackPage.waitForFunction(() => window.__game.state === 'racing', { timeout: 30000 });
    await sleep(900);
    const fbRace = await fallbackPage.evaluate(() => { const c = window.__game.canonVehicleState(); const k = window.__game.world.players[0]; return { canonCount: c.canonCount, fallbackCount: c.fallbackCount, speed: +Number(k.speed || 0).toFixed(1), state: window.__game.state }; });
    report.fallback = { fbBoot, fbRace, sharedRequests: fallbackSharedReqs.length, badResponses: fallbackBadResponses };
    check('missing-assets fallback: zero-copy DL disabled -> 8 procedural karts, race drivable, 0 console/page errors', fbBoot.disabled === true && fbBoot.loaded === 0 && fbBoot.failed === 8 && fbBoot.canonCount === 0 && fbBoot.fallbackCount === 8 && fbRace.canonCount === 0 && fbRace.fallbackCount === 8 && fbRace.state === 'racing' && fbRace.speed > 5 && fallbackErrors.console.length === 0 && fallbackErrors.page.length === 0 && fallbackErrors.failed.length === 0 && fallbackSharedReqs.length === 0 && fallbackBadResponses.length === 0, JSON.stringify({ boot: fbBoot, race: fbRace, errors: { c: fallbackErrors.console.length, p: fallbackErrors.page.length, f: fallbackErrors.failed.length }, sharedReqs: fallbackSharedReqs.length, bad: fallbackBadResponses.length }));
    await fallbackPage.close();

    // ---------- MP4 (after all functional tests use page; recording resets to title/menu) ----------
    const mp4 = await recordMp4(page);
    report.mp4 = mp4;
    check('MP4: H.264 1280x720 24fps <=12MB with canon vehicles + feel + 4P', mp4.ok === true, `codec=${mp4.ffprobe?.streams?.[0]?.codec_name} ${mp4.ffprobe?.streams?.[0]?.width}x${mp4.ffprobe?.streams?.[0]?.height} fps=${mp4.ffprobe?.streams?.[0]?.r_frame_rate} bytes=${mp4.outputBytes} duration=${mp4.durationSec}s`);
    report.artifacts.push(mp4.output, ...(mp4.previewFrames || []));
    check('0 console errors / 0 page errors / 0 failed requests / 0 HTTP 4xx-5xx on main + pad pages', report.errors.console.length === 0 && report.errors.page.length === 0 && report.errors.failed.length === 0 && padErrors.console.length === 0 && padErrors.page.length === 0 && padErrors.failed.length === 0 && badResponses.length === 0, `console=${report.errors.console.length} page=${report.errors.page.length} failed=${report.errors.failed.length} padConsole=${padErrors.console.length} badHttp=${badResponses.length} ${badResponses.slice(0, 2).join(' | ')}`);
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 3000);
    console.error('FATAL', report.fatal);
    check('script completed without fatal error', false, report.fatal.split('\n')[0]);
  }
  report.passed = checks.filter((c) => c.ok).length;
  report.failed = checks.filter((c) => !c.ok).length;
  report.finishedAt = new Date().toISOString();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n${report.passed} passed, ${report.failed} failed → ${path.join(OUT_DIR, 'report.json')}`);
  await browser.close();
  process.exit(report.failed === 0 ? 0 : 1);
}

main().catch((error) => { console.error(error); process.exit(1); });
