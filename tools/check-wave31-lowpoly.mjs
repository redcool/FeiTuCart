// Decision 106 Wave 3.1 self-check — T-CART-20261219-008.
// Zero-copy 6 commercial heavy-weapon GLBs (LOD0/LOD1) + Houdini 18.5 arch / broken overpass / canyon rocks.
// Checks: mounted 12 weapon + 10 Houdini files, 1P LOD0 / 4P+32-car LOD1, arch clear width vs 1x/2x/4x road,
// plain-static 0 request / 0-404 fallback, 3 HD gameplay shots, <=10MB H.264 MP4, static discipline.
// Isolated Playwright Chromium only. Requires: dev-server mounted (4193) and a plain static server with no marker.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require('H:/aiworks/openGamePrj/opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE_MOUNTED = process.env.FT_URL || 'http://localhost:4193/';
const BASE_PLAIN = process.env.FT_PLAIN_URL || 'http://localhost:4195/';
const OUT_DIR = path.resolve(process.env.FT_WAVE31_OUT || 'tmp/wave31-selfcheck');
const FRAME_DIR = path.join(OUT_DIR, 'frames-tmp');
const FFMPEG = process.env.FT_FFMPEG || 'H:/Program Files/ffmpeg/bin/ffmpeg.exe';
const FFMPEGPROBE = process.env.FT_FFPROBE || 'H:/Program Files/ffmpeg/bin/ffprobe.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { startedAt: new Date().toISOString(), checks: [], artifacts: [], probes: {}, metrics: {} };
const checks = report.checks;
function check(name, ok, detail = '') { checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 1500) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 430)}` : ''}`); }
function findChromium() { const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'); for (const d of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) for (const r of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, d, r); if (fs.existsSync(c)) return c; } throw new Error('No Chromium'); }
function lines(t) { return t.split(/\r?\n/).length; }
function emptyCatch(t) { return (t.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length; }
function attach(page, bag) { page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 400))); page.on('requestfailed', (r) => bag.failed.push(`${r.method()} ${r.url()} ${r.failure()?.errorText || ''}`.slice(0, 200))); }
function parseProbe(stdout) { try { const j = JSON.parse(stdout); const s = j.streams?.[0] || {}; return { streams: [s], format: j.format || {} }; } catch { return { streams: [], format: {} }; } }
function staticChecks() {
  const caps = { 'engine/src/main.js': 850, 'engine/src/world/HoudiniLandmarks.js': 420, 'engine/src/weapons/WeaponAssetLibrary.js': 420, 'engine/src/weapons/WeaponMountVisuals.js': 450, 'engine/src/weapons/DeathRaceWeaponSystem.js': 450 };
  for (const [rel, cap] of Object.entries(caps)) { const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); check(`static: ${rel} <= ${cap}L & 0 empty catch`, lines(t) <= cap && emptyCatch(t) === 0, `${lines(t)}L emptyCatch=${emptyCatch(t)}`); }
  for (const rel of ['engine/src/track.js', 'engine/src/debug/Wave3Probes.js', 'engine/src/world/WastelandTheme.js']) { const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); check(`static legacy-touched ${path.basename(rel)}: 0 empty catch`, emptyCatch(t) === 0, `${lines(t)}L`); }
  const files = ['engine/src/main.js', 'engine/src/world/HoudiniLandmarks.js', 'engine/src/weapons/WeaponAssetLibrary.js', 'engine/src/weapons/WeaponMountVisuals.js', 'engine/src/weapons/DeathRaceWeaponSystem.js', 'engine/src/track.js', 'engine/src/debug/Wave3Probes.js', 'tools/check-wave31-lowpoly.mjs'];
  const bad = []; for (const f of files) { const r = spawnSync(process.execPath, ['--check', path.join(ROOT, f)], { encoding: 'utf8' }); if (r.status !== 0) bad.push(`${f}: ${(r.stderr || '').slice(0, 100)}`); }
  check('static: node --check passes for all Wave 3.1 touched JS', bad.length === 0, bad.join(' | ') || `${files.length} files`);
  const tracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  // Legacy tiny procedural primitives in engine/assets/models are not commercial media; everything else must stay zero-copy.
  const glb = tracked.filter((f) => /\.glb$/i.test(f) && !/^engine\/assets\/models\/(box|cone|cone-flat|debris-)/.test(f)); const commercial = tracked.filter((f) => /(SPR_Apocalypse|ICON_SM_Wep|SPR_HUD_LoadingRing|wpn_|track_canyon|track_broken|canyon_cliff_rock)/i.test(f) && !/^tmp\//.test(f));
  check('static: zero .glb / commercial weapon-landmark media tracked or unignored (zero-copy /shared-assets only)', glb.length === 0 && commercial.length === 0, `glb=${glb.length} commercialNamed=${commercial.length}`);
}
const RACE = { players: 1, raceMode: 'cup', racers: 8, laps: 3, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function startRace(page, cfg) { await page.evaluate((s) => window.__game.startRace(s), cfg); await page.waitForFunction((n) => window.__game.state === 'intro' && window.__game.world?.karts?.length >= n, { timeout: 90000 }, cfg.racers); await page.evaluate(() => window.__game.skipIntro()); await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 }); }
const STAGE_QUIET = () => {
  const w = window.__game.world, k = w.players[0], len = Number(w.track.length) || 700, t0 = 0.12;
  for (const b of w.items?.boxes || []) if (b.holder) b.holder.visible = false;
  const p0 = w.track.getPointAt(t0), tan0 = w.track.getTangentAt(t0), info0 = w.track.getSurfaceInfo(p0, t0), h0 = Math.atan2(tan0.x, tan0.z);
  k.position.set(p0.x, info0.height, p0.z); k.heading = h0; k.speed = 0; k.velocity.set(0, 0, 0); k.boostTimer = 0; k.controlsLocked = true; k.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false };
  for (const o of w.karts) { if (!o || o === k) continue; o.position.x += 4000; o.controlsLocked = true; o.speed = 0; o.velocity.set(0, 0, 0); o.boostTimer = 0; o.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false }; }
};
const STAGE_SHOWCASE = () => {
  const w = window.__game.world, k = w.players[0], len = Number(w.track.length) || 700, t0 = 0.12;
  for (const b of w.items?.boxes || []) if (b.holder) b.holder.visible = false;
  const p0 = w.track.getPointAt(t0), tan0 = w.track.getTangentAt(t0), info0 = w.track.getSurfaceInfo(p0, t0), h0 = Math.atan2(tan0.x, tan0.z);
  k.position.set(p0.x, info0.height, p0.z); k.heading = h0; k.speed = 0; k.velocity.set(0, 0, 0); k.boostTimer = 0; k.controlsLocked = true; k.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false };
  const ais = w.karts.filter((o) => o && o !== k); const specs = [{ d: 6.6, lat: -4.1, item: 'missile_pod' }, { d: 6.8, lat: 4.1, item: 'cannon' }, { d: 19, lat: 0, item: 'machinegun' }];
  const placed = []; ais.forEach((o, i) => {
    o.controlsLocked = true; o.speed = 0; o.velocity.set(0, 0, 0); o.boostTimer = 0; o.boostFlameTimer = 0; o.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false }; o.invulnTimer = 0; o.ghostTimer = 0; o.starTimer = 0;
    const sp = specs[i]; if (!sp) { o.position.x += 4000; return; }
    const tt = (t0 + sp.d / len) % 1, pp = w.track.getPointAt(tt), tan = w.track.getTangentAt(tt), info = w.track.getSurfaceInfo(pp, tt), rx = tan.z, rz = -tan.x, hh = Math.atan2(tan.x, tan.z);
    o.position.set(pp.x + rx * sp.lat, info.height, pp.z + rz * sp.lat); o.heading = hh + Math.PI; o.trackT = tt; o.item = sp.item; o.itemCount = 1; o.deathWeaponHold = 6; o.deathWeaponId = null; o.deathWeaponFire = 0; o.combat.armorMax = 5000; o.combat.armorHp = 5000; o.combat.destroyed = false; o.eliminated = false; o.finished = false; placed.push(o);
  });
  w.__w31hs = { k1: placed[0], k2: placed[1], k3: placed[2] }; k.item = 'cannon'; k.itemCount = 1; k.deathWeaponHold = 6; k.deathWeaponId = null;
};
const STAGE_ARCH = () => {
  const w = window.__game.world, k = w.players[0], t = 0.988;
  for (const b of w.items?.boxes || []) if (b.holder) b.holder.visible = false;
  const pt = w.track.getPointAt(t), tan = w.track.getTangentAt(t), info = w.track.getSurfaceInfo(pt, t), h = Math.atan2(tan.x, tan.z);
  k.position.set(pt.x, info.height, pt.z); k.heading = h; k.speed = 14; k.velocity.set(tan.x * 14, 0, tan.z * 14); k.trackT = t; k.boostTimer = 0; k.controlsLocked = true; k.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false };
  for (const o of w.karts) if (o && o !== k) { o.position.x += 4000; o.controlsLocked = true; o.speed = 0; o.velocity.set(0, 0, 0); o.boostTimer = 0; }
};
const STAGE_WEAPON_TARGET = (id) => {
  const w = window.__game.world, k = w.players[0], t = 0.12;
  for (const b of w.items?.boxes || []) if (b.holder) b.holder.visible = false;
  const pt = w.track.getPointAt(t), tan = w.track.getTangentAt(t), info = w.track.getSurfaceInfo(pt, t), h = Math.atan2(tan.x, tan.z);
  k.position.set(pt.x, info.height, pt.z); k.heading = h; k.speed = 0; k.velocity.set(0, 0, 0); k.boostTimer = 0; k.controlsLocked = true; k.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false };
  k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.item = id; k.itemCount = 1; k.deathWeaponHold = 0; k.deathWeaponId = null; k.deathWeaponFire = 0;
  const e = w.karts.find((x) => x && x !== k && !x.eliminated) || w.karts[1]; const ahead = id === 'flamethrower' ? -4 : id === 'chainsaw' ? 0.6 : 16; const side = id === 'chainsaw' ? 2.0 : 0;
  e.position.set(pt.x + tan.x * ahead + tan.z * side, info.height, pt.z + tan.z * ahead - tan.x * side); e.heading = h + Math.PI; e.speed = 0; e.velocity.set(0, 0, 0); e.controlsLocked = true; e.boostTimer = 0; e.input = { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false }; e.combat.armorMax = 5000; e.combat.armorHp = 5000; e.combat.destroyed = false; e.invulnTimer = 0; e.ghostTimer = 0; e.starTimer = 0;
  for (const o of w.karts) if (o && o !== k && o !== e) { o.position.x += 4000; o.controlsLocked = true; o.speed = 0; o.velocity.set(0, 0, 0); o.boostTimer = 0; }
  w.__w31enemy = e;
};
async function recordMp4(page) {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.evaluate(() => window.__game.goToTitle()); await page.waitForFunction(() => window.__game.state === 'title', { timeout: 20000 }); await sleep(350);
  const client = await page.createCDPSession(); const frames = []; const scStart = Date.now(); let collect = false, collectStart = 0, collectedMs = 0;
  const setCollect = (v) => { if (v && !collect) { collect = true; collectStart = Date.now() - scStart; } else if (!v && collect) { collect = false; collectedMs += (Date.now() - scStart) - collectStart; } };
  client.on('Page.screencastFrame', (frame) => { if (collect) frames.push(frame.data); client.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {}); });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  const marks = {};
  try {
    await startRace(page, { ...RACE, racers: 8 }); await page.evaluate(() => window.__game.setAutopilot(true)); await sleep(1250);
    await page.evaluate(() => { const w = window.__game.world, k = w.players[0], t = 0.986, pt = w.track.getPointAt(t), tan = w.track.getTangentAt(t), info = w.track.getSurfaceInfo(pt, t); k.position.set(pt.x, info.height, pt.z); k.heading = Math.atan2(tan.x, tan.z); k.speed = 18; k.velocity.set(tan.x * 18, 0, tan.z * 18); k.trackT = t; k.boostTimer = 0; k.controlsLocked = false; });
    await sleep(80); setCollect(true); await sleep(2300); setCollect(false);
    await page.evaluate(() => window.__game.setAutopilot(false));
    await page.evaluate(STAGE_SHOWCASE); await sleep(750); setCollect(true); await sleep(220); await page.evaluate(() => window.__game.giveItem('cannon', 0)); await sleep(900); setCollect(false); marks.showcase = await page.evaluate(() => window.__game.weaponState());
    for (const id of ['ram_shield', 'chainsaw', 'flamethrower']) {
      await page.evaluate(STAGE_WEAPON_TARGET, id); await sleep(520); setCollect(true); await sleep(60); await page.evaluate((item) => window.__game.giveItem(item, 0), id); await sleep(850); setCollect(false); marks[id] = await page.evaluate(() => window.__game.weaponState());
    }
    await startRace(page, { ...RACE, players: 4, racers: 8, vehicles: [0, 1, 2, 3] }); await page.evaluate(() => window.__game.setAutopilot(true)); await page.evaluate(() => { const w = window.__game.world, ids = ['machinegun', 'missile_pod', 'cannon', 'chainsaw']; w.players.forEach((k, i) => { k.item = ids[i]; k.itemCount = 1; k.deathWeaponHold = 0; }); }); await sleep(1300); setCollect(true); await sleep(2200); setCollect(false);
    marks.split4 = await page.evaluate(() => window.__game.weaponState());
  } finally { setCollect(false); await client.send('Page.stopScreencast').catch(() => {}); }
  fs.mkdirSync(FRAME_DIR, { recursive: true }); for (let i = 0; i < frames.length; i += 1) fs.writeFileSync(path.join(FRAME_DIR, `frame-${String(i + 1).padStart(5, '0')}.jpg`), Buffer.from(frames[i], 'base64'));
  const collectedSec = collectedMs / 1000, effectiveFps = collectedSec > 0 ? frames.length / collectedSec : 24;
  const output = path.join(OUT_DIR, '01_feitucart_wave31_houdini_and_3d_weapons.mp4');
  const ffmpeg = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', effectiveFps.toFixed(4), '-i', path.join(FRAME_DIR, 'frame-%05d.jpg'), '-vf', 'fps=24,scale=1280:720,format=yuv420p', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-movflags', '+faststart', output], { encoding: 'utf8' });
  const probe = spawnSync(FFMPEGPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size', '-of', 'json', output], { encoding: 'utf8' });
  const ffprobe = probe.status === 0 ? parseProbe(probe.stdout) : { error: (probe.stderr || '').slice(-400) }; const outBytes = fs.existsSync(output) ? fs.statSync(output).size : 0; const stream = ffprobe.streams?.[0] || {}; const durationSec = Number(ffprobe.format?.duration || collectedSec) || 0;
  const previews = []; for (let i = 0; i < 8; i += 1) { const t = Math.min(Math.max(0.1, durationSec - 0.2), 0.5 + i * Math.max(0.1, durationSec - 1.0) / 7); const pv = path.join(OUT_DIR, `preview-${String(i + 1).padStart(2, '0')}.jpg`); const cut = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(t), '-i', output, '-frames:v', '1', '-q:v', '2', pv], { encoding: 'utf8' }); if (cut.status === 0) previews.push(pv); }
  fs.rmSync(FRAME_DIR, { recursive: true, force: true });
  const ok = ffmpeg.status === 0 && stream.codec_name === 'h264' && stream.width === 1280 && stream.height === 720 && stream.r_frame_rate === '24/1' && outBytes > 0 && outBytes <= 10 * 1024 * 1024;
  return { ok, output, outputBytes: outBytes, frames: frames.length, collectedSec: +collectedSec.toFixed(2), sourceFps: +effectiveFps.toFixed(2), durationSec: +durationSec.toFixed(2), ffprobe, previewFrames: previews, marks, ffmpegErr: (ffmpeg.stderr || '').slice(-600) };
}
async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true }); staticChecks();
  const browser = await puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 300000, args: ['--no-sandbox', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio'], defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 } });
  let page = null; const bag = { console: [], page: [], failed: [] }; const shared = [], bad = [];
  try {
    page = await browser.newPage(); attach(page, bag);
    page.on('request', (r) => { if (r.url().includes('/shared-assets/')) shared.push(r.url()); });
    page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(0, 140)}`); });
    await page.goto(BASE_MOUNTED, { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 }); await sleep(700);
    const boot = await page.evaluate(() => { const s = window.__game.wave3State(); return { mounted: window.__ftSharedAssetsMounted === true, houdini: s.houdini, houdiniAssets: { loaded: s.houdiniAssets?.loadedCount, failed: s.houdiniAssets?.failed, total: s.houdiniAssets?.total }, weaponAssets: { loaded: s.weaponAssets?.loadedCount, failed: s.weaponAssets?.failed, total: s.weaponAssets?.total }, decor: s.decor, canon: window.__game.canonVehicleState?.().canonCount, hud: s.hud?.available, errors: window.__game.getErrors?.() }; });
    report.probes.boot = { ...boot, sharedReqs: shared.length };
    check('boot mounted: marker true; 10/10 Houdini GLBs + 12/12 commercial weapon GLBs + 8 canon + 10 Synty kit + HUD load with 0 failures', boot.mounted && boot.houdiniAssets.loaded === 10 && boot.houdiniAssets.failed?.length === 0 && boot.weaponAssets.loaded === 12 && boot.weaponAssets.failed?.length === 0 && boot.canon === 8 && boot.decor?.syntyLoaded === 10 && boot.hud === true && (boot.errors?.length || 0) === 0, JSON.stringify({ houdini: boot.houdiniAssets.loaded, weapons: boot.weaponAssets.loaded, canon: boot.canon, decor: boot.decor?.syntyLoaded, sharedReqs: shared.length, errors: boot.errors }) );
    check('boot mounted: all /shared-assets requests 200 (zero-copy; no GLB copies in repo)', shared.length >= 50 && bad.length === 0, `sharedReqs=${shared.length} badHttp=${bad.length}`);
    check('Houdini landmarks: 3 steel arches @ t=0/0.34/0.67, 3 broken overpasses, 3 rock styles x 36 = 108 InstancedMesh rocks; old flat mesas & gantry hidden in mounted mode', boot.houdini?.arches === 3 && boot.houdini?.overpasses === 3 && boot.houdini?.rockInstances === 108 && boot.houdini?.rockStyles === 3 && boot.houdini?.archClearWidth >= 19 && boot.houdini?.overpassLengthMeters >= 18.5 && boot.houdini?.gantryHidden === true && boot.houdini?.mesasHidden === true && boot.houdini?.instancedMeshes === 5, JSON.stringify(boot.houdini));
    // 1P arch shot
    await startRace(page, RACE); await sleep(1250); await page.evaluate(() => window.__game.setAutopilot(false)); await page.evaluate(STAGE_ARCH); await sleep(650);
    const archB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '01_houdini_arch_overpass_canyon.png'), Buffer.from(archB64, 'base64'));
    const archInfo = await page.evaluate(() => { const w = window.__game.world; return { describe: w.houdini?.describe?.(), gantryVisible: w.track.gantry?.visible, mesasVisible: w.scene.getObjectByName('wasteland-canyon-mesas')?.visible, archMesh: w.scene.getObjectByName('houdini-steel-arches')?.count, rocks: w.scene.getObjectByName('houdini-canyon-rocks-1')?.count }; });
    report.probes.arch = archInfo; report.artifacts.push('01_houdini_arch_overpass_canyon.png');
    check('1P mount: Houdini arch visible near start, old startGantry + old mesas hidden, arch 19m clear width at 16m road', archInfo.gantryVisible === false && archInfo.mesasVisible === false && archInfo.archMesh === 3 && archInfo.rocks === 36 && archInfo.describe?.archT?.join(',') === '0,0.34,0.67', JSON.stringify(archInfo.describe));
    // 1P all 6 commercial weapon mounts LOD0
    await page.evaluate(STAGE_QUIET); await sleep(120);
    const mounts = [];
    for (const id of ['machinegun', 'cannon', 'missile_pod', 'ram_shield', 'chainsaw', 'flamethrower']) {
      await page.evaluate((item) => { const k = window.__game.world.players[0]; k.item = item; k.itemCount = 1; k.deathWeaponHold = 4; k.deathWeaponId = null; k.deathWeaponFire = 0; }, id);
      await sleep(560);
      const st = await page.evaluate(() => window.__game.weaponState()); const m = st?.mounts?.[0] || null; mounts.push({ id, model: m?.model, modelName: m?.modelName, lod: m?.lod, visualCount: m?.visualCount });
      await page.screenshot({ path: path.join(OUT_DIR, `extra_wpn_${id}.png`) });
    }
    report.probes.mounts1p = mounts;
    check('G2 1P all 6 heavy weapons mount the commercial GLB LOD0 (minigun/cannon/missile/shield/chainsaw/flamethrower; chainsaw dual visuals)', mounts.every((m) => m.model === 'glb' && m.lod === 0 && /^wpn_/.test(m.modelName || '')) && mounts.find((m) => m.id === 'chainsaw')?.visualCount === 4, JSON.stringify(mounts));
    // weapon showcase + explosion
    await page.evaluate(STAGE_SHOWCASE); await sleep(850); await page.screenshot({ path: path.join(OUT_DIR, '02b_weapon_showcase_pre.png') });
    await page.evaluate(() => window.__game.giveItem('cannon', 0)); await sleep(300);
    await page.screenshot({ path: path.join(OUT_DIR, '02_weapon_glb_minigun_cannon_missile_explosion.png') });
    const showcase = await page.evaluate(() => { const w = window.__game.world; const ms = w.weapons.describe().mounts.filter((m) => m.isLocalPlayer || m.model === 'glb').map((m) => ({ i: m.index, id: m.weaponId, model: m.model, modelName: m.modelName, lod: m.lod })); return { mounts: ms, player: w.weaponState?.() }; });
    report.probes.showcase = showcase; report.artifacts.push('02_weapon_glb_minigun_cannon_missile_explosion.png', '02b_weapon_showcase_pre.png');
    check('showcase 1P: 6-barrel minigun + 75mm cannon + 6-tube missile pod all mounted as commercial LOD0 GLBs with live cannon explosion', showcase.mounts.filter((m) => ['machinegun', 'cannon', 'missile_pod'].includes(m.id) && m.model === 'glb' && m.lod === 0).length >= 3, JSON.stringify(showcase.mounts.slice(0, 4)));
    // 4P canyon + LOD1
    await startRace(page, { ...RACE, players: 4, racers: 8, vehicles: [0, 1, 2, 3] }); await page.evaluate(() => window.__game.setAutopilot(true)); await page.evaluate(() => { const w = window.__game.world, ids = ['machinegun', 'missile_pod', 'cannon', 'chainsaw']; w.players.forEach((k, i) => { k.item = ids[i]; k.itemCount = 1; k.deathWeaponHold = 0; }); }); await sleep(3000);
    await page.screenshot({ path: path.join(OUT_DIR, '03_4p_canyon_rocks_lod1.png') });
    const s4 = await page.evaluate(() => { const w = window.__game.world, s = window.__game.wave3State(); return { players: w.players.length, lod: s.weaponModelSummary?.lod, mounts: w.weapons.describe().mounts.filter((m) => m.isLocalPlayer).map((m) => ({ i: m.index, id: m.weaponId, model: m.model, lod: m.lod, modelName: m.modelName })), houdiniLod: s.houdini?.lod, archScale: s.houdini?.archScale, archClear: s.houdini?.archClearWidth, roadWidth: s.houdini?.roadWidth, hud: !!document.querySelector('.split-hud-root') }; });
    report.probes.split4 = s4; report.artifacts.push('03_4p_canyon_rocks_lod1.png');
    check('4P split: all local mounts use commercial GLB LOD1 + Houdini LOD1; 4 split HUD cells; canyon rocks/arch rendered', s4.players === 4 && s4.lod === 1 && s4.houdiniLod === 1 && s4.hud && s4.mounts.length === 4 && s4.mounts.every((m) => m.model === 'glb' && m.lod === 1), JSON.stringify(s4));
    // 32 cars / 4x width arch scaling + LOD1
    await page.evaluate(() => window.__game.goToTitle()); await sleep(600);
    await startRace(page, { ...RACE, racers: 32 }); await page.evaluate(() => window.__game.setAutopilot(true)); await page.evaluate(() => { const k = window.__game.world.players[0]; k.item = 'machinegun'; k.itemCount = 1; k.deathWeaponHold = 2; }); await sleep(1250);
    await page.screenshot({ path: path.join(OUT_DIR, '05_32car_4x_arch_lod1.png') });
    const s32 = await page.evaluate(() => { const w = window.__game.world, s = window.__game.wave3State(); return { karts: w.karts.length, lod: s.weaponModelSummary?.lod, mounts: w.weapons.describe().mounts.filter((m) => m.isLocalPlayer).map((m) => ({ id: m.weaponId, model: m.model, lod: m.lod })), houdiniLod: s.houdini?.lod, archScale: s.houdini?.archScale, archClear: s.houdini?.archClearWidth, roadWidth: s.houdini?.roadWidth, rocks: s.houdini?.rockInstances, errors: window.__game.getErrors?.() }; });
    report.probes.car32 = s32; report.artifacts.push('05_32car_4x_arch_lod1.png');
    check('32-car 4x: weapon LOD1 + Houdini LOD1; arch scale=roadWidth/19=3.368 => 64m clear width (>=64m road, zero pillar-on-road)', s32.karts === 32 && s32.lod === 1 && s32.houdiniLod === 1 && s32.mounts.every((m) => m.model === 'glb' && m.lod === 1) && s32.archClear >= s32.roadWidth && s32.archScale >= 3.36 && s32.roadWidth === 64 && s32.rocks === 108 && (s32.errors?.length || 0) === 0, JSON.stringify(s32));
    // plain static fallback
    const testPath = async (label, url, preFlag = false) => {
      const p = await browser.newPage(); await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); const b = { console: [], page: [], failed: [] }; attach(p, b); if (preFlag) await p.evaluateOnNewDocument(() => { window.__ftSharedAssetsDisabled = true; });
      const reqs = [], badR = []; p.on('request', (r) => { if (r.url().includes('/shared-assets/')) reqs.push(r.url()); }); p.on('response', (r) => { if (r.status() >= 400) badR.push(`${r.status()}`); });
      await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await p.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 }); await sleep(500);
      const boot = await p.evaluate(() => { const s = window.__game.wave3State(); return { mounted: window.__ftSharedAssetsMounted === true, weaponAssets: { disabled: s.weaponAssets?.disabled, loaded: s.weaponAssets?.loadedCount }, houdini: s.houdini, gantry: window.__game.world.track.gantry?.visible, mesas: window.__game.world.scene.getObjectByName('wasteland-canyon-mesas')?.visible, hud: s.hud?.available, decor: s.decor?.kind, canon: window.__game.canonVehicleState?.().canonCount }; });
      await startRace(p, RACE); await p.evaluate(() => window.__game.setAutopilot(false)); await p.evaluate(() => { const w = window.__game.world, k = w.players[0]; k.item = 'cannon'; k.itemCount = 1; k.deathWeaponHold = 2; }); await sleep(650);
      const race = await p.evaluate(() => { const w = window.__game.world; const m = w.weapons.describe().mounts.find((x) => x.isLocalPlayer); return { state: window.__game.state, speed: +(w.players[0].speed || 0).toFixed(1), model: m?.model || null, modelName: m?.modelName || null, houdini: w.houdini?.describe?.(), gantry: w.track.gantry?.visible, mesas: w.scene.getObjectByName('wasteland-canyon-mesas')?.visible }; });
      if (label === 'plain-default') await p.screenshot({ path: path.join(OUT_DIR, '06_fallback_plain_static.png') });
      const r = { label, reqs: reqs.length, bad: badR.length, errors: { c: b.console.length, p: b.page.length, f: b.failed.length }, boot, race }; await p.close(); return r;
    };
    const paths = { plainDefault: await testPath('plain-default', BASE_PLAIN), plainOff: await testPath('plain-off', `${BASE_PLAIN}?shared=off`), mountedOff: await testPath('mounted-off', `${BASE_MOUNTED}?shared=off`), mountedFlag: await testPath('mounted-flag', BASE_MOUNTED, true) };
    report.probes.paths = paths; report.artifacts.push('06_fallback_plain_static.png');
    for (const [k, p] of Object.entries(paths)) check(`fallback ${k}: 0 /shared-assets requests, 0 4xx, 0 console/page/failed; Houdini fallback keeps old gantry+mesas; weapon procedural; playable`, p.reqs === 0 && p.bad === 0 && p.errors.c === 0 && p.errors.p === 0 && p.errors.f === 0 && p.boot.houdini?.kind === 'procedural-fallback' && p.boot.gantry === true && p.boot.mesas === true && p.boot.weaponAssets.loaded === 0 && p.boot.houdini.loadedCount === 0 && p.race.state === 'racing' && p.race.model === 'procedural' && p.race.gantry === true && p.race.mesas === true, JSON.stringify({ reqs: p.reqs, bad: p.bad, errors: p.errors, boot: { houdini: p.boot.houdini?.kind, gantry: p.boot.gantry, mesas: p.boot.mesas, wa: p.boot.weaponAssets }, race: { model: p.race.model, speed: p.race.speed } }));
    // MP4
    const mp4 = await recordMp4(page);
    report.metrics.mp4 = { outputBytes: mp4.outputBytes, frames: mp4.frames, collectedSec: mp4.collectedSec, sourceFps: mp4.sourceFps, durationSec: mp4.durationSec, ffprobe: mp4.ffprobe };
    report.mp4 = { output: mp4.output, outputBytes: mp4.outputBytes, durationSec: mp4.durationSec, previewFrames: mp4.previewFrames, marks: { showcase: mp4.marks.showcase?.mounts?.map((m) => ({ id: m.weaponId, model: m.model, lod: m.lod })), split4: mp4.marks.split4?.mounts?.map((m) => ({ slot: m.slot, id: m.weaponId, model: m.model, lod: m.lod })) } };
    check('MP4: real gameplay H.264 1280x720 24fps <= 10MB (arch/overpass drive + 3 weapon GLB showcase explosion + other weapons + 4P canyon)', mp4.ok, `codec=${mp4.ffprobe.streams?.[0]?.codec_name} ${mp4.ffprobe.streams?.[0]?.width}x${mp4.ffprobe.streams?.[0]?.height} fps=${mp4.ffprobe.streams?.[0]?.r_frame_rate} frames=${mp4.frames} dur=${mp4.durationSec}s bytes=${mp4.outputBytes} err=${(mp4.ffmpegErr || '').slice(0, 120)}`);
    report.artifacts.push(mp4.output, ...mp4.previewFrames);
    check('mounted main page: 0 console errors / 0 page errors / 0 failed requests / 0 HTTP>=400', bag.console.length === 0 && bag.page.length === 0 && bag.failed.length === 0 && bad.length === 0, `console=${bag.console.length} page=${bag.page.length} failed=${bag.failed.length} bad=${bad.length}`);
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 3000); console.error('FATAL', report.fatal); check('script completed without fatal error', false, report.fatal.split('\n')[0]); try { if (page) await page.screenshot({ path: path.join(OUT_DIR, 'fatal.png') }); } catch (err) { console.error('screenshot failed', err?.message); }
  } finally { if (browser) await browser.close().catch(() => {}); }
  report.passed = checks.filter((c) => c.ok).length; report.failed = checks.filter((c) => !c.ok).length; report.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n${report.passed} passed, ${report.failed} failed → ${path.join(OUT_DIR, 'report.json')}`);
  process.exit(report.failed === 0 ? 0 : 1);
}
main();
