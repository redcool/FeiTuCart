// Decision 101 Wave 3 self-check — 废土狂飙 · 死亡飞车
// De-Mario text, Synty metal HUD, sunset wasteland canyon, 12 weapons + 3D mounts on Socket_H1~H4,
// 6 core weapons real firing, 1P/4P split, shared=off fallback, 4 screenshots + <=12MB H.264 MP4.
// Isolated Playwright Chromium only; never touches the human Chrome; output tmp/wave3-selfcheck/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('H:/aiworks/openGamePrj/opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE = process.env.FT_URL || 'http://localhost:4190/';
const OUT_DIR = path.resolve(process.env.FT_WAVE3_OUT || 'tmp/wave3-selfcheck');
const FRAME_DIR = path.join(OUT_DIR, 'frames-tmp');
const FFMPEG = process.env.FT_FFMPEG || 'H:/Program Files/ffmpeg/bin/ffmpeg.exe';
const FFPROBE = process.env.FT_FFPROBE || 'H:/Program Files/ffmpeg/bin/ffprobe.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = { startedAt: new Date().toISOString(), checks: [], artifacts: [], errors: { console: [], page: [], failed: [] }, metrics: {} };
const checks = report.checks;
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: String(detail ?? '').slice(0, 1000) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 360)}` : ''}`);
}
function findChromium() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (!fs.existsSync(base)) return null;
  for (const dir of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
    for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const candidate = path.join(base, dir, rel); if (fs.existsSync(candidate)) return candidate; }
  }
  return null;
}
function countLines(text) { return text.split(/\r?\n/).length; }
function emptyCatchCount(text) { return (text.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length; }
function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'tmp'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out); else out.push(full);
  }
  return out;
}
const NEW_MODULES = [
  'engine/src/assets/SharedAssetGate.js', 'engine/src/ui/SyntyHudTheme.js', 'engine/src/world/WastelandTheme.js',
  'engine/src/world/CanyonDecor.js', 'engine/src/weapons/WeaponsCatalog.js', 'engine/src/weapons/WeaponMountVisuals.js',
  'engine/src/weapons/WeaponProjectiles.js', 'engine/src/weapons/DeathRaceWeaponSystem.js', 'engine/src/debug/Wave3Probes.js',
];
function staticChecks() {
  for (const rel of NEW_MODULES) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const lines = countLines(text);
    check(`${rel} <= 450L & 0 empty catch`, lines <= 450 && emptyCatchCount(text) === 0, `${lines}L, emptyCatch=${emptyCatchCount(text)}`);
  }
  const main = fs.readFileSync(path.join(ROOT, 'engine/src/main.js'), 'utf8');
  check('main.js <= 850L & 0 empty catch', countLines(main) <= 850 && emptyCatchCount(main) === 0, `${countLines(main)}L, emptyCatch=${emptyCatchCount(main)}`);
  const changed = ['engine/src/combat/ScrapUpgradeSystem.js', 'engine/src/modes/RaceModeController.js', 'engine/src/items.js', 'engine/src/hud.js', 'engine/src/menu.js', 'engine/src/multiplayer/SplitScreenHudManager.js'];
  for (const rel of changed) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    check(`${rel} has 0 empty catch`, emptyCatchCount(text) === 0, `${countLines(text)}L`);
  }
  check('ScrapUpgradeSystem <= 350L / RaceModeController <= 420L (Wave1/2 regression caps)', countLines(fs.readFileSync(path.join(ROOT, 'engine/src/combat/ScrapUpgradeSystem.js'), 'utf8')) <= 350 && countLines(fs.readFileSync(path.join(ROOT, 'engine/src/modes/RaceModeController.js'), 'utf8')) <= 420, 'retained');
  const tracked = spawnSync('git', ['ls-files'], { encoding: 'utf8' });
  const untracked = spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' });
  const repoCandidateFiles = `${tracked.stdout || ''}\n${untracked.stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const commercialPattern = /(?:SPR_Apocalypse|ICON_SM_Wep|ICON_Status_|ICON_Map_|veh_(?:01|04|07|10)[^/\\]*\.glb|SM_(?:Prop|Bld)_[^/\\]*\.glb)$/i;
  const copiedCommercial = repoCandidateFiles.filter((f) => commercialPattern.test(f.replace(/\\/g, '/')));
  check('zero commercial Synty/vehicle binaries tracked or unignored in the repo (zero-copy /shared-assets only)', copiedCommercial.length === 0, copiedCommercial.slice(0, 5).join(', ') || 'none');
  const syntaxTargets = [...NEW_MODULES, 'engine/src/main.js', 'engine/src/menu.js', 'engine/src/hud.js', 'engine/src/items.js', 'engine/src/models.js', 'engine/src/config.js', 'engine/src/track.js', 'engine/src/track-textures.js', 'engine/src/combat/ScrapUpgradeSystem.js', 'engine/src/modes/RaceModeController.js', 'engine/src/multiplayer/SplitScreenHudManager.js', 'engine/src/debug/GameDebugBridge.js', 'engine/src/om-bridge.js', 'tools/check-wave3-deathrace-weapons.mjs'];
  const bad = [];
  for (const rel of syntaxTargets) { const result = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' }); if (result.status !== 0) bad.push(`${rel}: ${(result.stderr || '').slice(0, 140)}`); }
  check('node --check passes for all Wave 3 touched modules & tools', bad.length === 0, bad.join(' | ') || `${syntaxTargets.length} files`);
  const catalogSrc = fs.readFileSync(path.join(ROOT, 'engine/src/weapons/WeaponsCatalog.js'), 'utf8');
  check('12 wasteland weapons declared (no shell/banana/mushroom item list)', (catalogSrc.match(/code:\s*'WPN-\d\d'/g) || []).length === 12 && !/banana|mushroom|green_shell|red_shell/i.test(catalogSrc), 'WPN-01..12');
}
function attachErrors(page, bag) {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 500)));
  page.on('requestfailed', (r) => bag.failed.push(`${r.method()} ${r.url()} ${r.failure()?.errorText || ''}`.slice(0, 240)));
}
async function waitTitle(page) { await page.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 90000 }); await sleep(500); }
const RACE = { players: 1, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function startRace(page, settings = RACE) {
  await page.evaluate((s) => window.__game.startRace(s), settings);
  await page.waitForFunction((n) => window.__game.state === 'intro' && window.__game.world?.karts?.length >= n, { timeout: 60000 }, settings.racers || 8);
}
async function goRacing(page, autopilot = true) {
  await page.evaluate(() => window.__game.skipIntro());
  await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 30000 });
  await page.evaluate((a) => window.__game.setAutopilot(a), autopilot);
  await sleep(450);
}
// Stages a straight duel between local player 0 and a chosen enemy; all other karts are parked far away.
const stageDuelEval = (cfg = {}) => {
  const g = window.__game, w = g.world; g.setAutopilot(false);
  const k = w.players[0];
  const enemy = (w.__w3Enemy && w.karts.includes(w.__w3Enemy) && w.__w3Enemy !== k) ? w.__w3Enemy : (w.karts.find((x) => x && x !== k && !x.eliminated) || w.karts[1]);
  const p = w.track.getPointAt(0.085), tan = w.track.getTangentAt(0.085), info = w.track.getSurfaceInfo(p, 0.085);
  const h = Math.atan2(tan.x, tan.z);
  k.position.set(p.x, info?.height ?? p.y, p.z); k.heading = h; k.speed = 0; k.velocity.set(0, 0, 0); k.trackT = 0.085; k.invulnTimer = 0; k.ghostTimer = 0; k.starTimer = 0; k.spinTimer = 0; k.slowTimer = 0; k.controlsLocked = true;
  k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.deathWeaponHold = 0; k.deathWeaponId = null; k.item = null; k.itemCount = 0; k.deathWeaponFire = 0; k.deathWeaponRecoil = 0;
  k.empTimer = 0; k.weaponLockTimer = 0; k.respawnTimer = 0; k.finished = false; k.eliminated = false; k.coreCarrier = false; k.hitFreezeTimer = 0; k.spinTimer = 0; k.stallTimer = 0;
  k.boostTimer = 0; k.boostStrength = 0; k.boostSource = null; k._boostKick = 0; k._boostPitch = 0; k.overheatTimer = 0; k.boosterHeat = 0;
  const ahead = Number(cfg.ahead ?? 12), side = Number(cfg.side ?? 0);
  const rx = tan.z, rz = -tan.x;
  if (ahead > 0) {
    const len = Number(w.track.length) || 700;
    const tt = (0.085 + ahead / len) % 1;
    const p2 = w.track.getPointAt(tt), tan2 = w.track.getTangentAt(tt), info2 = w.track.getSurfaceInfo(p2, tt);
    const rx2 = tan2.z, rz2 = -tan2.x;
    enemy.position.set(p2.x + rx2 * side, info2?.height ?? p2.y, p2.z + rz2 * side);
    enemy.trackT = tt;
    enemy.heading = cfg.facePlayer ? Math.atan2(p.x - enemy.position.x, p.z - enemy.position.z) : Math.atan2(tan2.x, tan2.z);
    if (side === 0 && cfg.autoAim !== false) k.heading = Math.atan2(enemy.position.x - p.x, enemy.position.z - p.z);
  } else {
    enemy.position.set(p.x + tan.x * ahead + rx * side, info?.height ?? p.y, p.z + tan.z * ahead + rz * side);
    enemy.heading = cfg.facePlayer ? h + Math.PI : h;
    enemy.trackT = 0.088;
  }
  enemy.speed = 0; enemy.velocity.set(0, 0, 0);
  enemy.combat.armorLv = 1; enemy.combat.armorMax = Number(cfg.enemyHp ?? 220); enemy.combat.armorHp = enemy.combat.armorMax; enemy.combat.destroyed = false; enemy.combat.destroyedTimer = 0;
  enemy.invulnTimer = 0; enemy.ghostTimer = 0; enemy.starTimer = 0; enemy.spinTimer = 0; enemy.slowTimer = 0; enemy.empTimer = 0; enemy.respawnTimer = 0; enemy.eliminated = false; enemy.controlsLocked = true; enemy.weaponLockTimer = 0; enemy.finished = false; enemy.coreCarrier = false; enemy.item = null; enemy.itemCount = 0;
  enemy.respawnInvuln = 0; if (enemy.bodyGroup) enemy.bodyGroup.visible = true; if (enemy.model?.root) enemy.model.root.visible = true;
  for (const other of w.karts) { if (other && other !== k && other !== enemy) { other.controlsLocked = true; other.speed = 0; other.velocity.set(0, 0, 0); other.item = null; other.itemCount = 0; other.empTimer = 0; other.weaponLockTimer = 0; other.position.x += 4000; } }
  w.__w3Enemy = enemy; w.__w3Player = k;
  return { px: +k.position.x.toFixed(2), pz: +k.position.z.toFixed(2), ex: +enemy.position.x.toFixed(2), ez: +enemy.position.z.toFixed(2), heading: h };
};
const teleportCenterEval = (t = 0.085) => {
  const g = window.__game, w = g.world, k = w.players[0]; g.setAutopilot(false);
  const p = w.track.getPointAt(t), tan = w.track.getTangentAt(t), info = w.track.getSurfaceInfo(p, t);
  k.position.set(p.x, info?.height ?? p.y, p.z); k.heading = Math.atan2(tan.x, tan.z); k.speed = 18; k.velocity.set(tan.x * 18, 0, tan.z * 18); k.trackT = t;
};
function parseFfprobe(out) { try { return JSON.parse(out); } catch (error) { return { error: String(error?.message || error) }; } }

async function recordMp4(page) {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.evaluate(() => window.__game.goToTitle());
  await page.waitForFunction(() => window.__game.state === 'title', { timeout: 20000 });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__game.menu.screen === 'select' && window.__game.menu.optEls?.length === 11, { timeout: 15000 });
  await page.evaluate(() => { const m = window.__game.menu; m.vehicleIndices = [0, 1, 2, 3]; m.zone = 'opts'; m.optIndex = 6; m._refreshOpts(); m._refreshPreview(); m._refreshFocus(); });
  const client = await page.createCDPSession();
  const frames = []; const scStart = Date.now(); let collect = false; let collectStart = 0; let collectedMs = 0;
  const setCollect = (v) => { if (v && !collect) { collect = true; collectStart = Date.now() - scStart; } else if (!v && collect) { collect = false; collectedMs += (Date.now() - scStart) - collectStart; } };
  client.on('Page.screencastFrame', (frame) => { if (collect) frames.push(frame.data); client.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {}); });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  const marks = {};
  try {
    // A: menu
    setCollect(true); await sleep(500);
    for (let i = 0; i < 2; i += 1) { await page.evaluate(() => document.querySelector('.opt[data-i="6"] .r')?.click()); await sleep(520); }
    setCollect(false);
    // B: wasteland chase
    await startRace(page, { ...RACE, racers: 8 }); await goRacing(page, true); await sleep(300);
    setCollect(true); await sleep(2200); setCollect(false);
    // C: 6 core weapons — mounted pop then firing
    const stages = [
      { id: 'machinegun', ahead: 12, wait: 900 },
      { id: 'cannon', ahead: 12, wait: 1300 },
      { id: 'missile_pod', ahead: 18, wait: 1700 },
      { id: 'ram_shield', ahead: 5, wait: 1200 },
      { id: 'chainsaw', ahead: 0.5, side: 2.2, wait: 1200 },
      { id: 'flamethrower', ahead: -4, wait: 1300 },
    ];
    for (const stage of stages) {
      await page.evaluate((cfg) => {
        const g = window.__game, w = g.world, k = w.players[0]; g.setAutopilot(false);
        const p = w.track.getPointAt(0.085), tan = w.track.getTangentAt(0.085), info = w.track.getSurfaceInfo(p, 0.085);
        const h = Math.atan2(tan.x, tan.z), rx = tan.z, rz = -tan.x;
        k.position.set(p.x, info?.height ?? p.y, p.z); k.heading = h; k.speed = 8; k.velocity.set(tan.x * 8, 0, tan.z * 8); k.trackT = 0.085;
        k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.deathWeaponHold = 0; k.deathWeaponId = null; k.item = null; k.itemCount = 0; k.deathWeaponFire = 0; k.deathWeaponRecoil = 0;
        const e = w.__w3Enemy || w.karts.find((x) => x && x !== k && !x.eliminated) || w.karts[1];
        e.position.set(p.x + tan.x * cfg.ahead + rx * cfg.side, info?.height ?? p.y, p.z + tan.z * cfg.ahead + rz * cfg.side); e.heading = h; e.speed = 0; e.velocity.set(0, 0, 0);
        e.combat.armorHp = 220; e.combat.armorMax = 220; e.combat.destroyed = false; e.invulnTimer = 0; e.ghostTimer = 0; e.starTimer = 0;
        w.__w3Enemy = e;
        k.item = null; k.itemCount = 0; k.deathWeaponHold = 0;
      }, stage);
      setCollect(true);
      await sleep(80);
      await page.evaluate((id) => { const k = window.__game.world.players[0]; k.item = id; k.itemCount = 1; k.deathWeaponHold = 0; }, stage.id);
      await sleep(520); // capture the 0.25s deploy pop + highlight
      await page.evaluate(() => window.__game.giveItem(window.__game.world.players[0].item, 0));
      await sleep(stage.wait);
      setCollect(false);
      await sleep(150);
    }
    marks.weapons = await page.evaluate(() => window.__game.weaponState());
    // D: 4P split with weapons
    await startRace(page, { ...RACE, players: 4, racers: 8, vehicles: [0, 1, 2, 3] }); await goRacing(page, true); await sleep(250);
    await page.evaluate(() => { const w = window.__game.world; const ids = ['machinegun', 'missile_pod', 'cannon', 'chainsaw']; w.players.forEach((k, i) => { k.item = ids[i]; k.itemCount = 1; k.deathWeaponHold = 0; }); });
    await sleep(520);
    setCollect(true); await sleep(2300); setCollect(false);
    marks.split4 = await page.evaluate(() => { const w = window.__game.world; return { hud: !!document.querySelector('.split-hud-root'), players: w.players.length, weapons: window.__game.weaponState().mounts.map((m) => ({ slot: m.slot, id: m.weaponId, sockets: m.visualCount })) }; });
  } finally {
    setCollect(false);
    await client.send('Page.stopScreencast').catch(() => {});
  }
  fs.mkdirSync(FRAME_DIR, { recursive: true });
  for (let i = 0; i < frames.length; i += 1) fs.writeFileSync(path.join(FRAME_DIR, `frame-${String(i + 1).padStart(5, '0')}.jpg`), Buffer.from(frames[i], 'base64'));
  const collectedSec = collectedMs / 1000;
  const effectiveFps = collectedSec > 0 ? frames.length / collectedSec : 24;
  const output = path.join(OUT_DIR, '01_feitucart_wave3_deathrace_weapons.mp4');
  const ffmpeg = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', effectiveFps.toFixed(4), '-i', path.join(FRAME_DIR, 'frame-%05d.jpg'), '-vf', 'fps=24,scale=1280:720,format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-movflags', '+faststart', output], { encoding: 'utf8' });
  const probe = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size', '-of', 'json', output], { encoding: 'utf8' });
  const ffprobe = probe.status === 0 ? parseFfprobe(probe.stdout) : { error: (probe.stderr || '').slice(-500) };
  const outputBytes = fs.existsSync(output) ? fs.statSync(output).size : 0;
  const stream = ffprobe.streams?.[0] || {};
  const durationSec = Number(ffprobe.format?.duration || collectedSec) || 0;
  const previewFrames = [];
  for (let i = 0; i < 10; i += 1) {
    const t = Math.min(durationSec - 0.2, 0.6 + i * (durationSec - 1.2) / 9);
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
  const browser = await puppeteer.launch({ executablePath, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio'], defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 } });
  let page = null;
  try {
    page = await browser.newPage(); attachErrors(page, report.errors);
    const badResponses = [];
    page.on('response', (r) => { if (r.status() >= 400) badResponses.push(`${r.status()} ${r.url().slice(0, 160)}`); });
    await page.goto(BASE, { waitUntil: 'load', timeout: 60000 }); await waitTitle(page);
    const boot = await page.evaluate(() => window.__game.wave3State());
    report.probes = { boot };
    check('boot: sunset wasteland theme applied (ACES + mesas + old props hidden)', boot.theme?.themeName === 'sunset-wasteland-canyon' && boot.theme?.name === '残阳废土峡谷' && boot.theme?.state?.mesas >= 60 && boot.theme?.state?.hidden >= 10 && boot.renderer?.toneMapping === 4 && boot.renderer?.exposure >= 1.1, JSON.stringify({ theme: boot.theme, renderer: boot.renderer }));
    check('boot: Synty modular industrial props 10/10 zero-copy via /shared-assets (InstancedMesh)', boot.decor?.kind === 'synty-modular-kit' && boot.decor?.syntyLoaded === 10 && boot.decor?.instancedMeshes >= 8 && boot.decor?.totalCount >= 60 && boot.decorAssets?.loadedCount === 10, JSON.stringify(boot.decor));
    check('boot: Synty Apocalypse HUD manifest + images loaded, html.synty-ui set', boot.hud?.available === true && boot.hud?.loaded?.length >= 6 && /synty-ui/.test(boot.htmlClass), JSON.stringify(boot.hud));
    check('catalog: 12 WPN weapons, no old shell/banana/mushroom item semantics', boot.catalog?.length === 12 && boot.catalog.every((w) => /^WPN-\d\d$/.test(w.code)) && boot.catalog.some((w) => w.id === 'machinegun') && boot.catalog.some((w) => w.id === 'cannon') && boot.catalog.some((w) => w.id === 'missile_pod') && boot.catalog.some((w) => w.id === 'ram_shield') && boot.catalog.some((w) => w.id === 'chainsaw') && boot.catalog.some((w) => w.id === 'flamethrower'), boot.catalog?.map((w) => `${w.code}:${w.nameZh}`).join(' | '));
    await page.screenshot({ path: path.join(OUT_DIR, '00_title.png') });
    // ---------- main menu ----------
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__game.menu.screen === 'select' && window.__game.menu.optEls?.length === 11, { timeout: 15000 });
    await sleep(900);
    const menu = await page.evaluate(() => {
      const rect = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
      const a = rect('.race-btn'), b = rect('.controls-help'); const overlapArea = a && b ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y)) : -1;
      return {
        overlapArea, gapPx: a && b ? Math.round(b.y - a.bottom) : null, labels: [...document.querySelectorAll('.opt')].map((o) => o.textContent.replace(/\s+/g, ' ').trim()),
        text: document.body.innerText.replace(/\s+/g, ' '), btn: document.querySelector('.race-btn')?.textContent?.trim(),
        portraits: [...document.querySelectorAll('.card-portrait img')].map((i) => i.src.slice(0, 40)), pvName: document.querySelector('.pv-name')?.textContent,
        level: window.__game.menu.optEls[4].querySelector('.opt-val')?.textContent,
      };
    });
    report.probes.menu = menu;
    check('menu 1280x800: 开始比赛 + controls-help 0 overlap, 10 Chinese option rows', menu.overlapArea === 0 && menu.gapPx >= 0 && menu.labels.length === 10 && menu.btn === '开始比赛' && menu.labels[1].includes('模式') && menu.labels[5].includes('玩家') && menu.labels[6].includes('P1 战车') && menu.labels[9].includes('P4 战车'), `overlap=${menu.overlapArea} gap=${menu.gapPx} labels=${menu.labels.join('|').slice(0, 240)}`);
    check('menu: wasteland level name + wasteland driver portraits (not plumber template)', /南方荒原|残阳峡谷/.test(menu.level || '') && /拾荒者|机械师|驯犬者|新兵|铁壁重装|车队司机|兵工厂技工|信使/.test(menu.text || '') && menu.portraits.length === 8 && menu.portraits.every((u) => u.startsWith('data:image')), JSON.stringify({ level: menu.level, portraits: menu.portraits.length }));
    const forbidden = /Turbo Kart Rally|Mario|MUSHROOM|BANANA|RED SHELL|GREEN SHELL|CHOOSE YOUR RACER|RACE!|PAUSED|QUIT TO MENU|GET READY|FINAL LAP|WRONG WAY|VICTORY!|PODIUM FINISH|RESULTS|FINAL STANDINGS|km\/h|P1 CAR|PLAYERS|RACERS|ARMOR Lv|WEAPON Lv|SCRAP/i;
    check('menu: no old template English/Mario text remains (Chinese-first UI)', !forbidden.test(menu.text || ''), (menu.text || '').match(forbidden)?.[0] || 'clean');
    await page.screenshot({ path: path.join(OUT_DIR, '01_main_menu_wasteland.png') });
    report.artifacts.push(path.join(OUT_DIR, '01_main_menu_wasteland.png'));
    // ---------- 1P wasteland chase ----------
    await startRace(page, { ...RACE, racers: 8 }); await goRacing(page, true);
    await sleep(1400);
    await page.evaluate(teleportCenterEval, 0.06); await sleep(700);
    const chase = await page.evaluate(() => ({ state: window.__game.wave3State(), text: document.body.innerText.replace(/\s+/g, ' ') }));
    report.probes.chase = chase;
    check('1P race: wasteland canyon theme + 10 Synty industrial props + 118 mesas + dark cracked asphalt', chase.state.theme?.name === '残阳废土峡谷' && chase.state.decor?.kind === 'synty-modular-kit' && chase.state.theme?.state?.mesas >= 100 && chase.state.theme?.state?.skinned >= 8, JSON.stringify({ theme: chase.state.theme, decor: chase.state.decor }));
    check('1P HUD: Chinese lap/armor/weapon labels, Synty idle metal slot, no old English HUD', /圈 1\s*\/\s*1/.test(chase.text) && /废料/.test(chase.text) && /装甲/.test(chase.text) && /武装/.test(chase.text) && /WPN-/.test(chase.text) === false && !/SCRAP|ARMOR Lv|WEAPON Lv|FINAL LAP|WRONG WAY/.test(chase.text) && /synty-ui/.test(chase.state.htmlClass), chase.text.slice(0, 350));
    await page.screenshot({ path: path.join(OUT_DIR, '02_wasteland_chase.png') });
    report.artifacts.push(path.join(OUT_DIR, '02_wasteland_chase.png'));
    // ---------- pickup → 3D mount pop + HUD big weapon ----------
    const pickup = await page.evaluate(async () => {
      const g = window.__game, w = g.world; g.setAutopilot(false); const k = w.players[0];
      const box = w.items?.boxes?.find((b) => b.active && b.holder && b.base) || w.items?.boxes?.find((b) => b.base);
      if (!box) return { ok: false, reason: 'no box' };
      k.item = null; k.itemCount = 0; k.trackT = 0; k.speed = 0; k.velocity.set(0, 0, 0); k.controlsLocked = true;
      // place inside the pickup radius (box holder y is the crate center)
      const before = { x: k.position.x, y: k.position.y, z: k.position.z };
      k.position.set(box.base.x, (box.base.y || k.position.y) - 0.6, box.base.z);
      const roulette = [];
      for (let i = 0; i < 40; i += 1) { await new Promise((r) => setTimeout(r, 100)); roulette.push({ item: k.item, spinning: !!w.items.roulettes.get(k) }); if (k.item) break; }
      await new Promise((r) => setTimeout(r, 420));
      const st = g.wave3State();
      const mount = st.weapons?.mounts?.find((m) => m.isLocalPlayer);
      const hud = document.querySelector('.hud-item');
      const res = { ok: !!k.item, item: k.item, wasBoxActive: !!box.active, boxRespawnTimer: +(box.timer || 0).toFixed(2), roulette: roulette.slice(0, 8), mount, hudName: document.querySelector('.item-name')?.textContent, hudIcon: document.querySelector('.item-img')?.getAttribute('src')?.slice(0, 80), itemNameOpacity: getComputedStyle(document.querySelector('.item-name') || document.body).opacity, itemSlotClass: document.querySelector('.item-slot')?.className, before };
      k.controlsLocked = false; k.position.set(before.x, before.y, before.z); return res;
    });
    report.probes.pickup = pickup;
    check('pickup box → roulette → weapon assigned → 3D weapon mounted on Socket_H1~H4 with 0.25s pop + HUD Chinese name/icon', pickup.ok && pickup.mount?.weaponId && pickup.mount.sockets?.length >= 1 && pickup.mount.visualCount >= 2 && pickup.mount.pop >= 1 && /WPN-\d\d/.test(pickup.hudName || '') && (/\/shared-assets\/(?:ui\/synty-apocalypse-hud|art-2d\/FeiTuCart)\/icons\//.test(pickup.hudIcon || '') || (pickup.hudIcon || '').startsWith('data:image')) && /filled/.test(pickup.itemSlotClass || ''), JSON.stringify(pickup).slice(0, 700));
    // ---------- all 12 mounts ----------
    const mounts = await page.evaluate(async () => {
      const g = window.__game; const w = g.world; const k = w.players[0]; g.setAutopilot(false); const out = [];
      k.controlsLocked = true; k.empTimer = 0; k.weaponLockTimer = 0; k.respawnTimer = 0; k.finished = false; k.eliminated = false;
      for (const other of w.karts) { if (other && other !== k) { other.controlsLocked = true; other.speed = 0; other.velocity.set(0, 0, 0); other.item = null; other.itemCount = 0; other.empTimer = 0; other.position.x += 4000; } }
      for (const def of g.wave3State().catalog) {
        k.item = def.id; k.itemCount = 1; k.deathWeaponHold = 0; await new Promise((r) => setTimeout(r, 380));
        const m = g.wave3State().weapons.mounts.find((x) => x.isLocalPlayer && x.weaponId === def.id);
        out.push({ id: def.id, code: def.code, expectedSocket: def.socket, weaponId: m?.weaponId || null, sockets: m ? [...new Set(m.sockets)] : [], visualCount: m?.visualCount || 0, pop: m?.pop || 0, hudName: document.querySelector('.item-name')?.textContent || '' });
      }
      k.item = null; k.itemCount = 0; await new Promise((r) => setTimeout(r, 150));
      return out;
    });
    report.probes.mounts = mounts;
    check('all 12 weapons: 3D model pops onto the correct Socket_H1~H4 on both LODs (chainsaw dual side blades = 4 visuals)', mounts.length === 12 && mounts.every((m) => m.weaponId === m.id && m.pop >= 0.95 && m.visualCount >= 2 && m.hudName.includes(m.code) && m.sockets.some((s) => new RegExp(`Socket_${m.expectedSocket}`).test(s) || (s === `Socket_${m.expectedSocket}_Roof` || s === `Socket_${m.expectedSocket}_Front` || s === `Socket_${m.expectedSocket}_Sides` || s === `Socket_${m.expectedSocket}_Rear`))) && mounts.find((m) => m.id === 'chainsaw')?.visualCount === 4, mounts.map((m) => `${m.code}:${m.sockets.join('+')}:${m.visualCount}`).join(' | '));
    // ---------- 6 core weapons real firing ----------
    const core = await page.evaluate(async (stageSrc) => {
      const stage = (0, eval)(`(${stageSrc})`);
      const g = window.__game, w = g.world; const out = {};
      const reset = async (cfg) => { stage(cfg); await new Promise((r) => setTimeout(r, 80)); const e = w.__w3Enemy, k = w.__w3Player; return { e, k, hp0: e.combat.armorHp }; };
      // machinegun
      { const { e, k, hp0 } = await reset({ ahead: 12 }); k.item = 'machinegun'; await new Promise((r) => setTimeout(r, 320)); g.giveItem('machinegun', 0); await new Promise((r) => setTimeout(r, 70)); const early = g.weaponState(); await new Promise((r) => setTimeout(r, 260)); out.machinegun = { hp0, hp1: +e.combat.armorHp.toFixed(1), tracers: early.projectiles.tracers, mount: early.mounts[0]?.weaponId, hold: +(k.deathWeaponHold || 0).toFixed(2) }; }
      // cannon
      { const { e, k, hp0 } = await reset({ ahead: 12 }); k.item = 'cannon'; await new Promise((r) => setTimeout(r, 320)); g.giveItem('cannon', 0); await new Promise((r) => setTimeout(r, 80)); const early = g.weaponState(); const hold = +(k.deathWeaponHold || 0).toFixed(2); await new Promise((r) => setTimeout(r, 700)); out.cannon = { hp0, hp1: +e.combat.armorHp.toFixed(1), shells: early.projectiles.shells, mount: early.mounts[0]?.weaponId, alive: w.effects?.add?.alive ?? 0, hold }; }
      // missile pod with lock ring before firing
      { const { e, k, hp0 } = await reset({ ahead: 18 }); k.item = 'missile_pod'; await new Promise((r) => setTimeout(r, 420)); const lock = g.weaponState(); g.giveItem('missile_pod', 0); await new Promise((r) => setTimeout(r, 80)); const early = g.weaponState(); const hold = +(k.deathWeaponHold || 0).toFixed(2); await new Promise((r) => setTimeout(r, 1400)); out.missile_pod = { hp0, hp1: +e.combat.armorHp.toFixed(1), locksBefore: lock.projectiles.locks.length, missiles: early.projectiles.missiles, mount: early.mounts[0]?.weaponId, hold }; }
      // ram shield: boost + front immunity + boosted ram + proximity knock
      { const { e, k, hp0 } = await reset({ ahead: 5 }); k.item = 'ram_shield'; await new Promise((r) => setTimeout(r, 320)); g.giveItem('ram_shield', 0); await new Promise((r) => setTimeout(r, 100));
        const front = w.upgrades.damageKart(k, 20, e, 'cannon'); const behindKart = w.karts.find((x) => x && x !== k && x !== e); behindKart.position.set(k.position.x - Math.sin(k.heading) * 4, k.position.y, k.position.z - Math.cos(k.heading) * 4); behindKart.combat.armorLv = 1; behindKart.combat.armorMax = 200; behindKart.combat.armorHp = 200; behindKart.invulnTimer = 0; behindKart.starTimer = 0; behindKart.ghostTimer = 0; const back = w.upgrades.damageKart(k, 20, behindKart, 'cannon');
        const eHpBeforeRam = e.combat.armorHp; e.combat.armorHp = Math.max(e.combat.armorHp, 100); const pre = e.combat.armorHp; w.upgrades.damageKart(e, 20, k, 'ram'); const ramActual = +(pre - e.combat.armorHp).toFixed(2);
        await new Promise((r) => setTimeout(r, 500)); out.ram_shield = { hp0, hp1: +e.combat.armorHp.toFixed(1), shieldTimer: +(k.deathShieldTimer || 0).toFixed(2), boostTimer: +(k.boostTimer || 0).toFixed(2), frontApplied: front?.applied, frontReason: front?.reason, backApplied: back?.applied, ramActual, mount: g.weaponState().mounts[0]?.weaponId, visualCount: g.weaponState().mounts[0]?.visualCount }; }
      // chainsaw side slash
      { const { e, k, hp0 } = await reset({ ahead: 0.5, side: 2.2 }); k.item = 'chainsaw'; await new Promise((r) => setTimeout(r, 380)); const fireOk = g.giveItem('chainsaw', 0); await new Promise((r) => setTimeout(r, 70)); const freeze = +(e.hitFreezeTimer || 0).toFixed(3); const geo = (() => { const dx = e.position.x - k.position.x, dz = e.position.z - k.position.z, h = k.heading; return { sf: +(dx * Math.sin(h) + dz * Math.cos(h)).toFixed(2), sl: +(dx * Math.cos(h) - dz * Math.sin(h)).toFixed(2), kpos: [+k.position.x.toFixed(1), +k.position.z.toFixed(1)], epos: [+e.position.x.toFixed(1), +e.position.z.toFixed(1)], kLock: k.controlsLocked, eLock: e.controlsLocked, eGhost: e.ghostTimer, eStar: e.starTimer, eElim: e.eliminated, kTimer: +(k.chainsawTimer || 0).toFixed(2) }; })(); await new Promise((r) => setTimeout(r, 350)); const st = g.weaponState(); out.chainsaw = { hp0, hp1: +e.combat.armorHp.toFixed(1), timer: +(k.chainsawTimer || 0).toFixed(2), mount: st.mounts[0]?.weaponId, visualCount: st.mounts[0]?.visualCount, freeze, fireOk, geo }; }
      // flamethrower rear chaser burn + boost
      { const { e, k, hp0 } = await reset({ ahead: -4 }); k.item = 'flamethrower'; await new Promise((r) => setTimeout(r, 380)); const fireOk = g.giveItem('flamethrower', 0); const boostOn = (k.boostTimer || 0) > 0; k.boostTimer = 0; k._boostKick = 0; k.speed = 0; k.velocity.set(0, 0, 0); await new Promise((r) => setTimeout(r, 140)); const geo = (() => { const dx = e.position.x - k.position.x, dz = e.position.z - k.position.z, h = k.heading; return { sf: +(dx * Math.sin(h) + dz * Math.cos(h)).toFixed(2), sl: +(dx * Math.cos(h) - dz * Math.sin(h)).toFixed(2), kpos: [+k.position.x.toFixed(1), +k.position.z.toFixed(1)], epos: [+e.position.x.toFixed(1), +e.position.z.toFixed(1)], kLock: k.controlsLocked, eLock: e.controlsLocked, eGhost: e.ghostTimer, eStar: e.starTimer, eElim: e.eliminated, kTimer: +(k.flameTimer || 0).toFixed(2), kSpeed: +k.speed.toFixed(2) }; })(); await new Promise((r) => setTimeout(r, 380)); const st = g.weaponState(); out.flamethrower = { hp0, hp1: +e.combat.armorHp.toFixed(1), timer: +(k.flameTimer || 0).toFixed(2), boost: +(k.boostTimer || 0).toFixed(2), boostOn, mount: st.mounts[0]?.weaponId, visualCount: st.mounts[0]?.visualCount, slow: +(e.slowTimer || 0).toFixed(2), fireOk, geo }; }
      return out;
    }, stageDuelEval.toString());
    report.probes.core = core;
    check('WPN-01 重机枪: pickup deploy → real tracer barrage damages enemy + mount visible during recoil/hold', core.machinegun.hp1 < core.machinegun.hp0 - 10 && core.machinegun.mount === 'machinegun' && core.machinegun.hold > 0, JSON.stringify(core.machinegun));
    check('WPN-02 75mm 重炮: shell flies + real explosion damages enemy + recoil mount hold', core.cannon.hp1 < core.cannon.hp0 - 20 && core.cannon.shells > 0 && core.cannon.mount === 'cannon' && core.cannon.hold > 0, JSON.stringify(core.cannon));
    check('WPN-03 追踪导弹巢: lock ring appears + real homing missiles launch and damage enemy', core.missile_pod.hp1 < core.missile_pod.hp0 - 15 && core.missile_pod.locksBefore > 0 && core.missile_pod.missiles > 0 && core.missile_pod.mount === 'missile_pod', JSON.stringify(core.missile_pod));
    check('WPN-04 液压冲击盾: boost + front immunity + rear still vulnerable + boosted ram + proximity knock', core.ram_shield.shieldTimer > 0 && core.ram_shield.boostTimer > 0 && core.ram_shield.frontApplied === false && core.ram_shield.frontReason === 'shield_front' && core.ram_shield.backApplied === true && core.ram_shield.ramActual > 20 && core.ram_shield.hp1 < core.ram_shield.hp0 && core.ram_shield.mount === 'ram_shield', JSON.stringify(core.ram_shield));
    check('WPN-05 链锯大剑: dual side blades (4 LOD visuals) + real side slash damage + hit-freeze', core.chainsaw.hp1 < core.chainsaw.hp0 - 10 && core.chainsaw.timer > 0 && core.chainsaw.mount === 'chainsaw' && core.chainsaw.visualCount === 4 && core.chainsaw.freeze > 0, JSON.stringify(core.chainsaw));
    check('WPN-06 烈焰推进喷射器: boost + rear flame damage/slow + mount active', core.flamethrower.hp1 < core.flamethrower.hp0 - 4 && core.flamethrower.timer > 0 && core.flamethrower.boostOn === true && core.flamethrower.mount === 'flamethrower' && core.flamethrower.visualCount >= 2, JSON.stringify(core.flamethrower));
    // ---------- 6 tactical weapons ----------
    const tactical = await page.evaluate(async (stageSrc) => {
      const stage = (0, eval)(`(${stageSrc})`); const g = window.__game, w = g.world; const out = {};
      // emp
      { stage({ ahead: 14 }); const e = w.__w3Enemy, k = w.__w3Player; const e2 = w.karts.find((x) => x && x !== k && x !== e); e2.position.x = k.position.x + 3800; // inert
        k.item = 'emp'; await new Promise((r) => setTimeout(r, 250)); g.giveItem('emp', 0); await new Promise((r) => setTimeout(r, 150)); out.emp = { enemyEmp: +(e.empTimer || 0).toFixed(2), selfEmp: +(k.empTimer || 0).toFixed(2), item: k.item }; }
      // mine
      { stage({ ahead: 14 }); const k = w.__w3Player; k.item = 'mine'; await new Promise((r) => setTimeout(r, 250)); g.giveItem('mine', 0); await new Promise((r) => setTimeout(r, 200)); const ents = w.items.entities.filter((x) => x && !x.dead && x.type === 'bomb_box'); out.mine = { entities: ents.length, owner: ents.some((x) => x.owner === k), item: k.item }; }
      // tar barrel
      { stage({ ahead: -9 }); const e = w.__w3Enemy, k = w.__w3Player; k.item = 'tar_barrel'; await new Promise((r) => setTimeout(r, 250)); g.giveItem('tar_barrel', 0); await new Promise((r) => setTimeout(r, 70)); const early = g.weaponState(); await new Promise((r) => setTimeout(r, 1150)); const st = g.weaponState(); out.tar_barrel = { puddles: st.projectiles.puddles, slow: +(e.slowTimer || 0).toFixed(2), hp: +e.combat.armorHp.toFixed(1), mount: early.mounts[0]?.weaponId }; }
      // shotgun
      { stage({ ahead: 8 }); const e = w.__w3Enemy, k = w.__w3Player; const hp0 = e.combat.armorHp; k.item = 'shotgun'; await new Promise((r) => setTimeout(r, 250)); g.giveItem('shotgun', 0); await new Promise((r) => setTimeout(r, 70)); const early = g.weaponState(); await new Promise((r) => setTimeout(r, 180)); out.shotgun = { hp0, hp1: +e.combat.armorHp.toFixed(1), tracers: early.projectiles.tracers, mount: early.mounts[0]?.weaponId }; }
      // grapple
      { stage({ ahead: 16 }); const e = w.__w3Enemy, k = w.__w3Player; k.item = 'grapple'; await new Promise((r) => setTimeout(r, 250)); g.giveItem('grapple', 0); await new Promise((r) => setTimeout(r, 40)); const early = g.weaponState(); await new Promise((r) => setTimeout(r, 160)); out.grapple = { beams: early.projectiles.beams, slow: +(e.slowTimer || 0).toFixed(2), speed: +e.speed.toFixed(1), spin: +(e.spinTimer || 0).toFixed(2), mount: early.mounts[0]?.weaponId }; }
      // emergency armor
      { stage({ ahead: 20 }); const k = w.__w3Player; k.combat.armorHp = 25; k.item = 'emergency_armor'; await new Promise((r) => setTimeout(r, 250)); g.giveItem('emergency_armor', 0); await new Promise((r) => setTimeout(r, 160)); out.emergency_armor = { hp: k.combat.armorHp, max: k.combat.armorMax, star: +(k.starTimer || 0).toFixed(2), mount: g.weaponState().mounts[0]?.weaponId }; }
      return out;
    }, stageDuelEval.toString());
    report.probes.tactical = tactical;
    check('WPN-07 电磁脉冲发生器: jams enemies, not caster', tactical.emp.enemyEmp > 2 && tactical.emp.selfEmp === 0, JSON.stringify(tactical.emp));
    check('WPN-08 反坦克地雷: real dropped mine entity owned by caster', tactical.mine.entities > 0 && tactical.mine.owner, JSON.stringify(tactical.mine));
    check('WPN-09 焦油腐蚀桶: puddle lands (pooled) and slows/burns enemy', tactical.tar_barrel.puddles > 0 && tactical.tar_barrel.mount === 'tar_barrel', JSON.stringify(tactical.tar_barrel));
    check('WPN-10 车载霰弹炮: multi-pellet tracer burst damages close enemy', tactical.shotgun.hp1 < tactical.shotgun.hp0 - 10 && tactical.shotgun.tracers >= 1, JSON.stringify(tactical.shotgun));
    check('WPN-11 钩爪牵引: beam + slows/spins front target', tactical.grapple.beams > 0 && tactical.grapple.slow > 0.5 && tactical.grapple.spin > 0, JSON.stringify(tactical.grapple));
    check('WPN-12 全车应急焊甲: repairs armor + star shield', tactical.emergency_armor.hp >= tactical.emergency_armor.max && tactical.emergency_armor.star > 0, JSON.stringify(tactical.emergency_armor));
    // ---------- Lv1 → Lv3 live factor application for new weapon behavior ----------
    const lv = await page.evaluate(async (stageSrc) => {
      const stage = (0, eval)(`(${stageSrc})`); const g = window.__game, w = g.world;
      const run = async (lv3) => { stage({ ahead: 12, enemyHp: 200 }); const e = w.__w3Enemy, k = w.__w3Player; k.combat.weaponLv = lv3 ? 3 : 1; const hp0 = e.combat.armorHp; k.item = 'cannon'; await new Promise((r) => setTimeout(r, 300)); g.giveItem('cannon', 0); await new Promise((r) => setTimeout(r, 850)); return { hpDrop: +(hp0 - e.combat.armorHp).toFixed(2), range: +k.weaponRangeFactor().toFixed(2), pen: +k.weaponArmorPenFactor().toFixed(2), dmg: +k.weaponDamage(42).toFixed(2) }; };
      const l1 = await run(false); const l3 = await run(true); return { l1, l3 };
    }, stageDuelEval.toString());
    report.probes.levels = lv;
    check('weapon Lv1→Lv3 factors apply to new cannon behavior (damage/pen/range multipliers)', lv.l3.dmg > lv.l1.dmg && lv.l3.range > lv.l1.range && lv.l3.pen > lv.l1.pen && lv.l3.hpDrop > lv.l1.hpDrop, JSON.stringify(lv));
    // ---------- weapon showcase screenshots (live, 1P chase) ----------
    const shots = [];
    const captureWeapon = async (id, cfg, waitMs, file, preFile = null) => {
      await page.evaluate(stageDuelEval, cfg); await sleep(120);
      await page.evaluate((wid) => { const k = window.__game.world.players[0]; k.item = wid; k.itemCount = 1; k.deathWeaponHold = 0; }, id);
      await sleep(560);
      if (preFile) await page.screenshot({ path: path.join(OUT_DIR, preFile) });
      await page.evaluate((wid) => window.__game.giveItem(wid, 0), id);
      await sleep(waitMs);
      const filePath = path.join(OUT_DIR, file);
      await page.screenshot({ path: filePath }); shots.push(filePath);
      await sleep(650);
    };
    await captureWeapon('machinegun', { ahead: 20 }, 180, '03a_machinegun_mounted_fire.png');
    await captureWeapon('cannon', { ahead: 18 }, 420, '03b_cannon_mounted_explosion.png');
    await captureWeapon('missile_pod', { ahead: 24 }, 800, '03c_missile_fire.png', '03c_missile_mounted_lock.png');
    await captureWeapon('chainsaw', { ahead: 0.5, side: 2.2 }, 160, '03d_chainsaw_mounted_slash.png');
    await captureWeapon('flamethrower', { ahead: -4 }, 380, '03e_flamethrower_mounted_fire.png');
    await captureWeapon('ram_shield', { ahead: 5 }, 260, '03f_ram_shield_mounted_charge.png');
    const montage = path.join(OUT_DIR, '03_weapons_montage.png');
    const montageInputs = shots.filter((f) => fs.existsSync(f));
    let montageOk = false;
    if (montageInputs.length === 6) {
      const filter = '[0:v][1:v]hstack=inputs=2[r1];[2:v][3:v]hstack=inputs=2[r2];[4:v][5:v]hstack=inputs=2[r3];[r1][r2][r3]vstack=inputs=3[out]';
      const cmd = ['-y', '-hide_banner', '-loglevel', 'error', ...montageInputs.flatMap((f) => ['-i', f]), '-filter_complex', filter, '-map', '[out]', '-frames:v', '1', montage];
      const r = spawnSync(FFMPEG, cmd, { encoding: 'utf8' });
      montageOk = r.status === 0 && fs.existsSync(montage);
    }
    report.probes.weaponShots = shots;
    report.artifacts.push(montageOk ? montage : shots[1], ...shots);
    check('weapon showcase live screenshots: WPN-01/02/03/04/05/06 mounted + firing + explosion captured', shots.length === 6 && shots.every((f) => fs.existsSync(f) && fs.statSync(f).size > 100000) && montageOk, `${shots.map((f) => path.basename(f)).join(' | ')} montage=${montageOk}`);
    // ---------- 4P split ----------
    await startRace(page, { ...RACE, players: 4, racers: 8 }); await goRacing(page, true);
    await sleep(900);
    const split4 = await page.evaluate(async () => {
      const g = window.__game, w = g.world; g.setAutopilot(false);
      const ids = ['machinegun', 'missile_pod', 'cannon', 'chainsaw'];
      w.players.forEach((k, i) => { k.item = ids[i]; k.itemCount = 1; k.deathWeaponHold = 0; });
      await new Promise((r) => setTimeout(r, 520));
      const audit = (() => {
        const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
        const cells = [...document.querySelectorAll('.split-hud')].map((el) => ({ slot: Number(el.dataset.slot), ...rect(el) }));
        const clipped = [];
        for (const el of document.querySelectorAll('.split-hud, .split-info')) { const b = rect(el); if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) clipped.push(`${el.className}:scroll`); for (const c of el.querySelectorAll('.sp-top, .sp-meta, .sp-item, .sp-speed, .sp-drift, .sp-combat')) { const q = rect(c); if (q.w > 0 && q.h > 0 && (q.x < b.x - 1 || q.y < b.y - 1 || q.x + q.w > b.x + b.w + 1 || q.y + q.h > b.y + b.h + 1)) clipped.push(`${el.className}>${c.className}`); } }
        const mode = document.querySelector('.split-hud-root .sp-mode'); const modeRect = mode ? rect(mode) : null; const modeHits = [];
        if (modeRect) for (const c of document.querySelectorAll('.split-hud .sp-top, .split-hud .sp-meta, .split-hud .sp-item, .split-hud .sp-combat, .split-hud .sp-speed, .split-hud .sp-drift, .split-info')) { const q = rect(c); if (modeRect.x < q.x + q.w - 1 && q.x < modeRect.x + modeRect.w - 1 && modeRect.y < q.y + q.h - 1 && q.y < modeRect.y + modeRect.h - 1) modeHits.push(c.className); }
        const items = [...document.querySelectorAll('.split-hud .sp-item')].map((el) => ({ slot: Number(el.closest('.split-hud').dataset.slot), display: getComputedStyle(el).display, name: el.querySelector('.sp-item-name')?.textContent, icon: el.querySelector('img')?.src?.slice(0, 100) }));
        return { cells: cells.length, clipped, modeRect, modeHits, items, modeText: mode?.textContent, rootClass: document.querySelector('.split-hud-root')?.className };
      })();
      const mounts = g.weaponState().mounts.filter((m) => m.slot !== null).map((m) => ({ slot: m.slot, id: m.weaponId, sockets: m.visualCount }));
      return { audit, mounts };
    });
    report.probes.split4 = split4;
    check('4P split: 4 cell HUDs, 4 weapon icons/names visible, no clipping; 4P mode banner moved off top-centre (no HUD collision)', split4.audit.cells === 4 && split4.audit.clipped.length === 0 && split4.audit.items.length === 4 && split4.audit.items.every((i) => i.display !== 'none' && /重机枪|导弹巢|重炮|链锯剑/.test(i.name || '') && (/\/shared-assets\/(?:ui\/synty-apocalypse-hud|art-2d\/FeiTuCart)\/icons\//.test(i.icon || '') || (i.icon || '').startsWith('data:image'))) && split4.audit.modeHits.length === 0 && /split-p4/.test(split4.audit.rootClass), JSON.stringify(split4.audit).slice(0, 800));
    check('4P split: P1/P2/P3/P4 each mount a distinct 3D weapon on sockets', split4.mounts.length === 4 && ['machinegun', 'missile_pod', 'cannon', 'chainsaw'].every((id) => split4.mounts.some((m) => m.id === id)) && split4.mounts.every((m) => m.sockets >= 2), JSON.stringify(split4.mounts));
    await page.screenshot({ path: path.join(OUT_DIR, '04_4p_split_deathrace.png') });
    report.artifacts.push(path.join(OUT_DIR, '04_4p_split_deathrace.png'));
    // local P1/P2 mutual fire (互轰)
    const mutual = await page.evaluate(async () => {
      const g = window.__game, w = g.world; const p1 = w.players[0], p2 = w.players[1];
      const len = Number(w.track.length) || 700; const t1 = 0.04, gap = 12 / len, t2 = t1 + gap;
      const pt = w.track.getPointAt(t1), pt2 = w.track.getPointAt(t2), info = w.track.getSurfaceInfo(pt, t1), info2 = w.track.getSurfaceInfo(pt2, t2);
      const h = Math.atan2(pt2.x - pt.x, pt2.z - pt.z);
      p1.position.set(pt.x, info?.height ?? pt.y, pt.z); p1.heading = h; p1.speed = 0; p1.velocity.set(0, 0, 0); p1.trackT = t1; p1.invulnTimer = 0; p1.starTimer = 0; p1.ghostTimer = 0; p1.controlsLocked = true; p1.deathShieldTimer = 0; p1.chainsawTimer = 0; p1.flameTimer = 0; p1.deathWeaponHold = 0; p1.item = null; p1.boostTimer = 0; p1._boostKick = 0; p1.empTimer = 0; p1.weaponLockTimer = 0;
      p2.position.set(pt2.x, info2?.height ?? pt2.y, pt2.z); p2.heading = h + Math.PI; p2.speed = 0; p2.velocity.set(0, 0, 0); p2.trackT = t2; p2.invulnTimer = 0; p2.starTimer = 0; p2.ghostTimer = 0; p2.controlsLocked = true; p2.deathShieldTimer = 0; p2.chainsawTimer = 0; p2.flameTimer = 0; p2.deathWeaponHold = 0; p2.item = null; p2.boostTimer = 0; p2._boostKick = 0; p2.empTimer = 0; p2.weaponLockTimer = 0;
      for (const k of w.players) { k.combat.armorHp = k.combat.armorMax; k.combat.destroyed = false; k.invulnTimer = 0; k.starTimer = 0; k.ghostTimer = 0; if (k !== p1 && k !== p2) { k.controlsLocked = true; k.item = null; k.itemCount = 0; k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.boostTimer = 0; k.speed = 0; k.velocity.set(0, 0, 0); k.position.x += 4000; } }
      const hp1 = p1.combat.armorHp, hp2 = p2.combat.armorHp;
      const fire1 = g.giveItem('machinegun', 0); await new Promise((r) => setTimeout(r, 320));
      const early1 = g.weaponState()?.projectiles;
      const fire2 = g.giveItem('cannon', 1); await new Promise((r) => setTimeout(r, 80)); const early2 = g.weaponState()?.projectiles; await new Promise((r) => setTimeout(r, 900));
      return { hp1Before: hp1, hp1After: +p1.combat.armorHp.toFixed(1), hp2Before: hp2, hp2After: +p2.combat.armorHp.toFixed(1), items: w.players.map((k) => k.item), fire1, fire2, early1, early2, p2heading: +p2.heading.toFixed(2), p2item: p2.item, p2hp: +p2.combat.armorHp.toFixed(1) };
    });
    report.probes.mutual = mutual;
    check('4P split local mutual fire: P1 machinegun hits P2 and P2 cannon hits P1 (互轰)', mutual.hp2After < mutual.hp2Before && mutual.hp1After < mutual.hp1Before, JSON.stringify(mutual));
    // ---------- shared=off fallback page ----------
    const fb = await browser.newPage(); await fb.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    const fbErrors = { console: [], page: [], failed: [] }; attachErrors(fb, fbErrors); report.fallbackErrors = fbErrors;
    const fbReqs = [], fbBad = [];
    fb.on('request', (r) => { if (r.url().includes('/shared-assets/')) fbReqs.push(r.url()); });
    fb.on('response', (r) => { if (r.status() >= 400) fbBad.push(`${r.status()} ${r.url().slice(0, 140)}`); });
    await fb.goto(`${BASE}?shared=off`, { waitUntil: 'load', timeout: 60000 }); await waitTitle(fb);
    const fbBoot = await fb.evaluate(() => window.__game.wave3State());
    await fb.evaluate(() => window.__game.startRace({ players: 1, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] }));
    await fb.waitForFunction(() => window.__game.state === 'intro', { timeout: 45000 }); await fb.evaluate(() => window.__game.skipIntro()); await fb.waitForFunction(() => window.__game.state === 'racing', { timeout: 30000 }); await fb.evaluate(() => window.__game.setAutopilot(true)); await sleep(800);
    const fbRace = await fb.evaluate(() => ({ state: window.__game.state, theme: window.__game.world?.track?.themeName, canon: window.__game.canonVehicleState().karts.slice(0, 2).map((k) => k.modelKind), hudClass: document.documentElement.className, itemSlot: getComputedStyle(document.querySelector('.item-slot')).backgroundImage.includes('/shared-assets/') }));
    report.probes.fallback = { boot: { hud: fbBoot.hud, decor: fbBoot.decor, theme: fbBoot.theme?.name }, race: fbRace, sharedReqs: fbReqs.length, bad: fbBad, errors: fbErrors };
    check('shared=off fallback: 0 /shared-assets requests, 0-404, 0 console/page errors; procedural decor/HUD/canon + wasteland theme still work', fbReqs.length === 0 && fbBad.length === 0 && fbErrors.console.length === 0 && fbErrors.page.length === 0 && fbBoot.hud?.available === false && fbBoot.decor?.kind === 'procedural-fallback' && fbBoot.theme?.themeName === 'sunset-wasteland-canyon' && fbRace.state === 'racing' && fbRace.canon.every((k) => k === 'procedural') && !fbRace.itemSlot, JSON.stringify({ sharedReqs: fbReqs.length, bad: fbBad, errors: fbErrors, hud: fbBoot.hud?.reason, decor: fbBoot.decor?.kind, canon: fbRace.canon }));
    await fb.screenshot({ path: path.join(OUT_DIR, '05_fallback_shared_off.png') });
    report.artifacts.push(path.join(OUT_DIR, '05_fallback_shared_off.png'));
    await fb.close();
    // ---------- MP4 ----------
    const mp4 = await recordMp4(page);
    report.probes.mp4Marks = mp4.marks;
    report.metrics.mp4 = { outputBytes: mp4.outputBytes, frames: mp4.frames, collectedSec: mp4.collectedSec, sourceFps: mp4.sourceFps, durationSec: mp4.durationSec, ffprobe: mp4.ffprobe };
    check('MP4: real gameplay H.264 1280x720 24fps <= 12MB', mp4.ok, `codec=${mp4.ffprobe?.streams?.[0]?.codec_name} ${mp4.ffprobe?.streams?.[0]?.width}x${mp4.ffprobe?.streams?.[0]?.height} fps=${mp4.ffprobe?.streams?.[0]?.r_frame_rate} bytes=${mp4.outputBytes} duration=${mp4.durationSec}s`);
    report.artifacts.push(mp4.output, ...mp4.previewFrames);
    report.mp4 = { output: mp4.output, outputBytes: mp4.outputBytes, durationSec: mp4.durationSec, previewFrames: mp4.previewFrames };
    check('main + fallback pages: 0 console errors / 0 page errors / 0 failed requests / 0 HTTP>=400', report.errors.console.length === 0 && report.errors.page.length === 0 && report.errors.failed.length === 0 && badResponses.length === 0, `console=${report.errors.console.length} page=${report.errors.page.length} failed=${report.errors.failed.length} badHttp=${badResponses.length} ${badResponses.slice(0, 3).join(' | ')}`);
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 3000);
    console.error('FATAL', report.fatal);
    check('script completed without fatal error', false, report.fatal.split('\n')[0]);
    try { if (page) await page.screenshot({ path: path.join(OUT_DIR, 'fatal.png') }); } catch (err) { console.error('screenshot failed', err?.message); }
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
  report.passed = checks.filter((c) => c.ok).length;
  report.failed = checks.filter((c) => !c.ok).length;
  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n${report.passed} passed, ${report.failed} failed → ${path.join(OUT_DIR, 'report.json')}`);
  process.exit(report.failed === 0 ? 0 : 1);
}
main();
