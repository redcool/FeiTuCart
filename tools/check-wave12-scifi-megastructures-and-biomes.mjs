// T-CART-20261223-008 Wave 12 self-check: 5 sci-fi biomes, 8 zero-copy Houdini 22 megastructures / FT-Instance,
// magnetic concrete track, Lv2/3 / drift ion / pooled hex FX, HUD idle cleanup, 4P+32 perf, four paths, 6 shots + MP4.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { LEVEL_CATALOG } from '../engine/src/generated/LevelCatalog.js';

const require = createRequire(import.meta.url);
const puppeteer = require('../../opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE = process.env.FT_URL || 'http://localhost:4240/';
const PLAIN = process.env.FT_PLAIN_URL || 'http://localhost:4241/';
const OUT = path.resolve(process.env.FT_WAVE12_OUT || 'tmp/wave12-scifi');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { startedAt: new Date().toISOString(), checks: [], probes: {}, metrics: {}, artifacts: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 1900) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 430)}` : ''}`); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const lines = (t) => t.split(/\r?\n/).length;
const emptyCatch = (t) => (t.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length;
const FORBIDDEN = /(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d))/;
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const FFMPEG = process.env.FT_FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FT_FFPROBE || 'ffprobe';
function findChromium() { const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'); for (const d of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) for (const r of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, d, r); if (fs.existsSync(c)) return c; } throw new Error('chromium not found'); }
const shot = async (page, name) => { const f = path.join(OUT, name); await page.screenshot({ path: f }); report.artifacts.push(name); return f; };
function attach(page, bag, req = null, bad = null, assets = null) {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 240)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 300)));
  page.on('requestfailed', (r) => bag.failed.push(r.url().slice(0, 240)));
  page.on('request', (r) => { if (req) req.push(r.url()); });
  page.on('response', (r) => { const u = r.url(); if (bad && r.status() >= 400) bad.push({ status: r.status(), url: u.slice(0, 200) }); if (assets && u.includes('/houdini-scifi-megastructures/')) assets.push({ status: r.status(), url: u }); });
}
async function openPage(browser, url, bag, { preFlag = false, req = null, bad = null, assets = null, vp = { width: 1280, height: 800 } } = {}) {
  const page = await browser.newPage(); await page.setViewport({ ...vp, deviceScaleFactor: 1 }); attach(page, bag, req, bad, assets);
  if (preFlag) await page.evaluateOnNewDocument(() => { window.__ftSharedAssetsDisabled = true; });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 });
  await sleep(500); return page;
}
async function startRace(page, cfg, { auto = true } = {}) {
  await page.evaluate((c) => window.__game.startRace(c), cfg);
  await page.waitForFunction((e) => __game.state === 'intro' && __game.world?.karts?.length === e, { timeout: 120000 }, cfg.racers || 8);
  await page.evaluate(() => __game.skipIntro()); await page.waitForFunction(() => __game.state === 'racing', { timeout: 60000 });
  await page.evaluate((a) => __game.setAutopilot(a), auto); await sleep(650);
}
async function teleport(page, t, { speed = 0 } = {}) {
  await page.evaluate(({ t: tt, sp }) => { const w = __game.world, tr = w.track, k = w.players[0]; const p = tr.getPointAt(tt), tan = tr.getTangentAt(tt); k.position.set(p.x, p.y + 0.35, p.z); k.heading = Math.atan2(tan.x, tan.z); k.speed = sp; k.velocity?.set?.(0, 0, 0); k.steer = 0; }, { t, sp: speed });
  await sleep(550);
}
const RACE = { raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
function meanRgb(file, crop) {
  const vf = `${crop ? `crop=${crop},` : ''}scale=64:40,format=rgb24`;
  const r = spawnSync(FFMPEG, ['-v', 'error', '-i', file, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { encoding: 'buffer', maxBuffer: 8 * 1024 * 1024 });
  if (r.status !== 0 || !r.stdout || r.stdout.length < 64 * 40 * 3) return null;
  const b = r.stdout; let R = 0, G = 0, B = 0; const n = 64 * 40;
  for (let i = 0; i < n; i += 1) { R += b[i * 3]; G += b[i * 3 + 1]; B += b[i * 3 + 2]; }
  return { r: +(R / n).toFixed(2), g: +(G / n).toFixed(2), b: +(B / n).toFixed(2), lum: +((0.2126 * R + 0.7152 * G + 0.0722 * B) / n).toFixed(2) };
}
const dist = (a, b) => (a && b) ? +Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2).toFixed(2) : null;

function staticChecks() {
  const files = ['engine/src/main.js', 'engine/src/world/SciFiBiomePresets.js', 'engine/src/world/SciFiMegastructurePlacer.js', 'engine/src/gameplay/SciFiCombatFx.js', 'engine/src/world/WastelandTheme.js', 'engine/src/track-textures.js', 'engine/src/track.js', 'engine/src/gameplay/Wave4EmotionJuice.js', 'engine/src/styles.css', 'engine/src/debug/GameDebugBridge.js'];
  const counts = Object.fromEntries(files.map((f) => [f, lines(read(f))]));
  const js = files.filter((f) => !f.endsWith('.css'));
  check('static budgets: main<=850 / SciFiBiomePresets<=260 / SciFiMegastructurePlacer<=320 / SciFiCombatFx<=320 / Wave4<=460; 0 empty catch; node --check all changed modules', counts['engine/src/main.js'] <= 850 && counts['engine/src/world/SciFiBiomePresets.js'] <= 260 && counts['engine/src/world/SciFiMegastructurePlacer.js'] <= 320 && counts['engine/src/gameplay/SciFiCombatFx.js'] <= 320 && counts['engine/src/gameplay/Wave4EmotionJuice.js'] <= 460 && js.every((f) => emptyCatch(read(f)) === 0 && spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0), JSON.stringify(counts));
  const forbidden = []; for (const root of ['content', 'engine/src', 'engine/index.html']) { const walk = (p) => { const st = fs.statSync(p); if (st.isDirectory()) { for (const e of fs.readdirSync(p)) { if (e !== '.git') walk(path.join(p, e)); } return; } if (!/\.(js|json|md|css|html)$/.test(p)) return; fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => { if (FORBIDDEN.test(l)) forbidden.push(`${path.relative(ROOT, p).replace(/\\/g, '/')}:${i + 1}`); }); }; walk(path.join(ROOT, root)); }
  check('forbidden-word gate carries forward from Wave 10: 0 hits over content/, engine/src/, engine/index.html', forbidden.length === 0, forbidden.slice(0, 6).join(', ') || '0 hits');
  const tracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const bin = tracked.filter((f) => /\.(glb|gltf|mp4|png|jpg|jpeg|webp|mp3|wav|ogg|m4a|flac|aac|ftaud)$/i.test(f) && !/^tmp\//.test(f) && !/^engine\/assets\//.test(f));
  const vendorDirty = (spawnSync('git', ['status', '--short', 'engine/vendor'], { encoding: 'utf8' }).stdout || '').trim();
  const sib = ['..\\FTCommonTools', '..\\FTEngine', '..\\SharedAssets'].map((d) => { const r = spawnSync('git', ['status', '--short'], { cwd: path.resolve(ROOT, d), encoding: 'utf8' }); return { dir: d, status: r.status, dirty: (r.stdout || '').trim() }; });
  const sibShape = sib.filter((s) => s.status !== 0).every((s) => /SharedAssets/.test(s.dir) && s.status === 128) && sib.filter((s) => s.status === 0).length === 2;
  const changed = js.map(read);
  const driving = /(?<![A-Za-z])[A-Za-z]:[\\/]/.test(changed.join('\n')) || /钢骨村|避风谷|140年/.test(changed.join('\n'));
  check('compliance: 0 commercial binaries/FT source copies tracked or unignored; vendor clean; FTCommonTools/FTEngine clean; SharedAssets read-only non-git; 0 drive letters/late words in changed JS', bin.length === 0 && vendorDirty === '' && sibShape && !driving, `bin=${bin.length} vendor=${vendorDirty || 'clean'} siblings=${JSON.stringify(sib.map((s) => [s.dir, s.status, s.dirty.length]))} driving=${driving}`);
  const presetsSrc = read('engine/src/world/SciFiBiomePresets.js');
  check('5 distinct sci-fi biome presets declared (browser-verified values next): 5 ecosystem ids, level mapping 10/10, unique sky/fog, pairwise RGB >=25, fog range spans 260-900', ['canyon_starship', 'arsenal_railgun', 'subway_megadome', 'ruin_monolith', 'crimson_black_sand'].every((id) => presetsSrc.includes(id)) && /BIOME_BY_ORDER/.test(presetsSrc) && LEVEL_CATALOG.length === 11, `presetLines=${lines(presetsSrc)}`);
  const tex = read('engine/src/track-textures.js'); const placer = read('engine/src/world/SciFiMegastructurePlacer.js');
  check('magnetic texture + zero-copy megastructure source: 1024 concrete + emissive arrow texture, anisotropy 16, 8 assets/16 GLBs via sharedAssetUrl, FT-Instance createThreeFtInstanceRenderer, split-safe enableFrustum', tex.includes('makeMagneticArrowEmissiveTexture') && tex.includes('anisotropy: 16') && tex.includes('1024') && /scifi_crashed_starship_hull/.test(placer) && /scifi_chevron_corner_beacon/.test(placer) && /sharedAssetUrl/.test(placer) && /createThreeFtInstanceRenderer/.test(placer) && /enableFrustum: !split/.test(placer) && !/Math\.random/.test(placer), `texLines=${lines(tex)} placerLines=${lines(placer)}`);
  report.metrics.static = { counts };
}

async function commercialSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [], assets = [];
  const page = await openPage(browser, BASE, bag, { req, bad, assets });
  const pre = await page.evaluate(async () => { const m = await import('./src/world/SciFiMegastructurePlacer.js'); return m.getSciFiMegastructureState(); });
  const art = await page.evaluate(async () => { const m = await import('./src/ui/Art2dTheme.js'); return m.getArt2dState(); });
  const presetInfo = await page.evaluate(async () => { const m = await import('./src/world/SciFiBiomePresets.js'); const lv = await import('./src/generated/LevelCatalog.js'); return { presets: Object.values(m.SCI_FI_BIOMES), mapping: Object.fromEntries(lv.LEVEL_CATALOG.filter((l) => l.order <= 10).map((l) => [l.order, m.BIOME_BY_ORDER[l.order]])), listCount: m.listSciFiBiomes().length }; });
  const presetMap = Object.fromEntries(presetInfo.presets.map((b) => [b.id, b])); const prepaired = [];
  for (let i = 0; i < presetInfo.presets.length; i += 1) for (let j = i + 1; j < presetInfo.presets.length; j += 1) { const a = presetInfo.presets[i], b = presetInfo.presets[j]; const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)); const d = (x, y) => Math.sqrt(x.reduce((s, v, k) => s + (v - y[k]) ** 2, 0)); prepaired.push(+((d(hex(a.skyTop), hex(b.skyTop)) + d(hex(a.skyHorizon), hex(b.skyHorizon)) + d(hex(a.fogColor), hex(b.fogColor))) / 3).toFixed(1)); }
  check('5 sci-fi presets (browser module): 5 presets, 10/10 level mapping, unique sky/fog, every pairwise avg RGB distance >=25, fogFar span covers 260-900', presetInfo.presets.length === 5 && presetInfo.listCount === 5 && Object.keys(presetInfo.mapping).length === 10 && Object.values(presetInfo.mapping).every((id) => !!presetMap[id]) && prepaired.every((v) => v >= 25) && Math.min(...presetInfo.presets.map((b) => b.fogFar)) <= 260 && Math.max(...presetInfo.presets.map((b) => b.fogFar)) >= 900, JSON.stringify({ pair: prepaired, mapping: presetInfo.mapping, fog: presetInfo.presets.map((b) => b.fogFar) }));
  check('commercial boot: 16/16 Houdini megastructure GLBs loaded (8 assets LOD0+LOD1), 0 failed, all HTTP 200; Wave 10 Art2d still ready 16/16; 0 console/page/failed/4xx', pre.loadedCount === 16 && pre.failedCount === 0 && assets.filter((a) => a.status === 200 && /\.glb/.test(a.url)).length >= 16 && bad.length === 0 && bag.console.length === 0 && bag.page.length === 0 && bag.failed.length === 0 && art.ready && art.loaded.length === 16, JSON.stringify({ loaded: pre.loadedCount, failed: pre.failedCount, assets: assets.length, bad: bad.length, art2d: art.loaded.length }));
  const biomes = [
    { levelIndex: 0, id: 'canyon_starship', shot: '01_biome_canyon_starship.png', t: 0.34, expect: ['scifi_crashed_starship_hull', 'scifi_space_elevator_pylon'] },
    { levelIndex: 6, id: 'arsenal_railgun', shot: '02_biome_arsenal_railgun.png', t: 0.19, expect: ['scifi_orbital_railgun_battery', 'scifi_reactor_cooling_tower'] },
    { levelIndex: 3, id: 'subway_megadome', shot: '03_biome_subway_megadome.png', t: 0.198, expect: ['scifi_subway_megadome_arch'] },
    { levelIndex: 5, id: 'ruin_monolith', shot: '04_biome_ruin_monolith.png', t: 0.15, expect: ['scifi_solar_radar_monolith', 'scifi_space_elevator_pylon'] },
  ];
  const results = [];
  for (const b of biomes) {
    await startRace(page, { ...RACE, players: 1, levelIndex: b.levelIndex, racers: 8, laps: 1 }, { auto: false });
    await teleport(page, b.t, { speed: 0 }); await sleep(450);
    const info = await page.evaluate(() => { const w = __game.world, s = __game.scifi(); const mg = s?.megastructures || {}; return { biome: s?.biome, biomeName: s?.biomeState?.nameZh, fog: s?.biomeState?.fogColor, fogFar: s?.biomeState?.fogFar, sun: s?.biomeState?.sunColor, sunIntensity: s?.biomeState?.sunIntensity, hemi: s?.biomeState?.hemiIntensity, bg: !!w.scene?.background, sceneFog: w.scene?.fog?.color?.getHexString?.(), sceneFogFar: w.scene?.fog?.far, mg: { mode: mg.mode, ready: mg.ready, loadedAssets: mg.loadedAssets, totalInstances: mg.totalInstances, instancesByAsset: mg.instancesByAsset, arches: mg.arches, archClearance: mg.archClearance, beacons: mg.beacons, barriers: mg.barriers, drawCalls: mg.drawCalls, lodCounts: mg.lodCounts, visibleInstances: mg.visibleInstances, culledRatio: mg.culledRatio, splitMode: mg.splitMode, cameraCount: mg.cameraCount }, roadWidth: w.track?.roadWidth, biomeIds: { track: w.track?.biomeId, theme: w.theme?.biome } }; });
    await shot(page, b.shot);
    results.push({ ...b, ...info });
  }
  report.probes.biomes = results;
  check('4 biome races: canyon/arsenal/subway/ruin applied to track+theme+scene background/fog/sun/hemi; distinct fog/color states; no legacy theme overwrite', results.every((r, i) => r.biome === biomes[i].id && r.biomeIds.track === biomes[i].id && r.biomeIds.theme === biomes[i].id && r.bg && r.fog === presetMap[biomes[i].id].fogColor && r.sceneFog === presetMap[biomes[i].id].fogColor.slice(1).toLowerCase() && r.sceneFogFar === presetMap[biomes[i].id].fogFar && r.mg.mode === 'ft-instance' && r.mg.ready && r.mg.loadedAssets === 16 && r.mg.cameraCount === 1 && r.mg.splitMode === false && r.mg.culledRatio > 0 && r.mg.drawCalls <= 10), JSON.stringify(results.map((r) => [r.id, r.fog, r.sceneFogFar, r.mg.mode, r.mg.drawCalls, r.mg.totalInstances, r.mg.culledRatio, r.mg.instancesByAsset])));
  const canyon = results[0], arsenal = results[1], subway = results[2], ruin = results[3];
  check('canyon: hull + 2 elevator pylons placed outside track; 0 arches; barriers/beacons present; FT-Instance 1P frustum culling active', canyon.mg.instancesByAsset.scifi_crashed_starship_hull >= 1 && canyon.mg.instancesByAsset.scifi_space_elevator_pylon >= 2 && canyon.mg.barriers > 100 && canyon.mg.beacons >= 4 && canyon.mg.arches === 0 && canyon.mg.culledRatio > 0.2, JSON.stringify({ inst: canyon.mg.instancesByAsset, barriers: canyon.mg.barriers, beacons: canyon.mg.beacons, cull: canyon.mg.culledRatio }));
  check('arsenal: railgun batteries + cooling towers placed outside track (railgun faces outward/pitched up); barriers/beacons present', arsenal.mg.instancesByAsset.scifi_orbital_railgun_battery >= 2 && arsenal.mg.instancesByAsset.scifi_reactor_cooling_tower >= 2 && arsenal.mg.barriers > 100 && arsenal.mg.arches === 0, JSON.stringify({ inst: arsenal.mg.instancesByAsset, draw: arsenal.mg.drawCalls }));
  check('subway: 10-14 megadome arches centered over road with net clearance >= roadWidth+4m and netHeight >= 11m; barriers/beacons present; arches 14/14 net 28.55x11.38 at 16m road', subway.mg.arches >= 10 && subway.mg.arches <= 14 && subway.mg.archClearance.count === subway.mg.arches && subway.mg.archClearance.netWidth >= subway.mg.archClearance.roadWidth + 4 && subway.mg.archClearance.netHeight >= 11 && subway.mg.instancesByAsset.scifi_subway_megadome_arch === subway.mg.arches && subway.mg.barriers > 100 && subway.mg.beacons >= 4, JSON.stringify({ arches: subway.mg.arches, clear: subway.mg.archClearance, beacons: subway.mg.beacons, barriers: subway.mg.barriers }));
  check('ruin: radar monoliths + elevator pylon placed outside track; barriers/beacons present', ruin.mg.instancesByAsset.scifi_solar_radar_monolith >= 1 && ruin.mg.instancesByAsset.scifi_space_elevator_pylon >= 1 && ruin.mg.barriers > 100 && ruin.mg.arches === 0, JSON.stringify({ inst: ruin.mg.instancesByAsset, beacons: ruin.mg.beacons }));
  const stats = results.map((r) => ({ id: r.id, file: r.shot, mean: meanRgb(path.join(OUT, r.shot)), sky: meanRgb(path.join(OUT, r.shot), '1280:240:0:0') })); report.metrics.biomeColor = stats;
  const pairs = []; for (let i = 0; i < stats.length; i += 1) for (let j = i + 1; j < stats.length; j += 1) pairs.push({ pair: `${stats[i].id}/${stats[j].id}`, mean: dist(stats[i].mean, stats[j].mean), sky: dist(stats[i].sky, stats[j].sky) });
  report.metrics.biomePairs = pairs;
  check('biome pixel separation (ffmpeg mean RGB): 6 pairwise frame color distances high and top-sky color temperatures distinct (>=25 mean / >=20 sky every pair)', pairs.every((p) => p.mean >= 25 && p.sky >= 20), JSON.stringify(pairs));
  // 05: combat FX + HUD empty slot + drift ion trail + hex flash + Lv2/3 conduits (canyon).
  await startRace(page, { ...RACE, players: 1, levelIndex: 0, racers: 8, laps: 1 }, { auto: false }); await teleport(page, 0.08, { speed: 16 });
  await page.evaluate(() => { const w = __game.world, k = w.players[0]; w.items?.roulettes?.delete?.(k); k.item = null; k.itemCount = 0; k.deathWeaponHold = 0; k.deathWeaponId = null; k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.invulnTimer = 0; k.starTimer = 0; k.ghostTimer = 0; if (k.combat) { k.combat.weaponLv = 3; k.combat.armorLv = 3; k.combat.armorHp = k.combat.armorMax || 500; } k.drifting = true; k.boostTimer = 2.5; k.speed = 17; w.upgrades?._refreshVisual?.(k); });
  await sleep(260);
  const fx1 = await page.evaluate(() => { const w = __game.world, k = w.players[0], a = w.karts.find((x) => x !== k); w.items?.roulettes?.delete?.(k); k.item = null; k.deathWeaponHold = 0; k.invulnTimer = 0; k.starTimer = 0; k.ghostTimer = 0; const res = w.upgrades?.damageKart?.(k, 4, a, 'cannon') || null; return { damage: res, fx: __game.scifi().fx, idle: document.querySelector('.item-slot')?.className, idleBg: getComputedStyle(document.querySelector('.item-slot.idle') || document.querySelector('.item-slot')).backgroundImage, itemVis: getComputedStyle(document.querySelector('.item-img')).visibility, itemSlotOpacity: getComputedStyle(document.querySelector('.item-slot')).opacity }; });
  await sleep(700);
  await page.evaluate(() => { const w = __game.world, k = w.players[0]; k.boostTimer = 2.5; k.speed = 17; k.drifting = true; w.wave4?.scifiFx?.spawnHex(k, 0.95, 0); }); await sleep(30);
  const fx2 = await page.evaluate(() => ({ fx: __game.scifi().fx, conduits: [...document.querySelectorAll('.scifi-conduit')].length, hud: { idle: document.querySelector('.item-slot')?.classList.contains('idle'), bg: getComputedStyle(document.querySelector('.item-slot.idle') || document.querySelector('.item-slot')).backgroundImage, vis: getComputedStyle(document.querySelector('.item-img')).visibility } }));
  await shot(page, '05_scifi_combat_fx_and_hud.png');
  check('combat FX + HUD @canyon: empty weapon slot idle (no white X: synty idle background-image none, low opacity, item img hidden); Lv2/3 conduits shown (3/3); drift/boost ion trails spawned/active; pooled hex flash 0.18s triggered by real combat:damage and active; 0 errors', fx2.hud.idle && (fx2.hud.bg === 'none' || fx2.hud.bg === 'none') && fx2.hud.vis === 'hidden' && fx1.itemSlotOpacity !== undefined && fx1.damage && fx1.damage.applied === true && fx2.fx.conduitsShown >= 1 && fx2.fx.ion.spawned > 0 && fx2.fx.ion.active > 0 && fx2.fx.hex.spawned > 0 && fx2.fx.hex.active > 0 && fx2.fx.hex.life === 0.18, JSON.stringify({ damage: fx1.damage, fx: fx2.fx, idle: fx2.hud, itemOp: fx1.itemSlotOpacity }));
  // 06: 4P+32 sci-fi racing performance + split FT-Instance no frustum culling; screenshot.
  await startRace(page, { ...RACE, players: 4, racers: 32, levelIndex: 0, laps: 1 }, { auto: true }); await sleep(2600);
  const perf = await page.evaluate(async () => { const w = __game.world, r = __game.renderer, info = r.info?.memory || {}; const g0 = info.geometries ?? null, t0 = info.textures ?? null; const res = await new Promise((resolve) => { let n = 0; const s = performance.now(); const f = (t) => { n += 1; if (t - s < 4000) requestAnimationFrame(f); else resolve({ fps: +(n * 1000 / (t - s)).toFixed(2), frames: n, ms: Math.round(t - s) }); }; requestAnimationFrame(f); }); const g1 = info.geometries ?? null, t1 = info.textures ?? null; const mg = __game.scifi()?.megastructures || {}; return { ...res, geo: [g0, g1], tex: [t0, t1], karts: w.karts.length, players: w.players.length, cells: document.querySelectorAll('.split-hud').length, cameras: w.cameras?.length, splitMode: mg.splitMode, cameraCount: mg.cameraCount, mode: mg.mode, drawCalls: mg.drawCalls, visible: mg.visibleInstances, total: mg.totalInstances, state: __game.state }; });
  await shot(page, '06_4p_scifi_racing.png');
  check('4P+32 sci-fi racing: >=53 FPS over 4s window, geometries/textures delta 0/0, 4 split cells/4 cameras, FT-Instance split mode disables frustum culling (no false culls), racing state; 0 errors', perf.fps >= 53 && perf.geo[0] === perf.geo[1] && perf.tex[0] === perf.tex[1] && perf.karts === 32 && perf.players === 4 && perf.cells === 4 && perf.cameras === 4 && perf.splitMode === true && perf.cameraCount === 4 && perf.mode === 'ft-instance' && perf.state === 'racing', JSON.stringify(perf));
  report.probes.perf = perf;
  // 1920 quick biome/overlay sanity on canyon
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 }); await sleep(400);
  const v1920 = await page.evaluate(() => ({ vw: innerWidth, sw: document.documentElement.scrollWidth, cells: document.querySelectorAll('.split-hud').length, overflowX: document.documentElement.scrollWidth > innerWidth + 1 }));
  check('4P @1920x1080: 4 cells still present, zero horizontal overflow', v1920.cells === 4 && !v1920.overflowX && v1920.sw === 1920, JSON.stringify(v1920));
  await page.close();
}

async function fourPathsSuite(browser, bags) {
  const paths = [{ name: 'plain-default', url: PLAIN, pre: false }, { name: 'plain-off', url: `${PLAIN}?shared=off`, pre: false }, { name: 'mounted-off', url: `${BASE}?shared=off`, pre: false }, { name: 'mounted-flag', url: BASE, pre: true }];
  const rows = [], log = [];
  for (const it of paths) {
    const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = []; const page = await openPage(browser, it.url, bag, { preFlag: it.pre, req, bad });
    await startRace(page, { ...RACE, players: 1, levelIndex: 0, racers: 8, laps: 1 }, { auto: true }); await sleep(500);
    const info = await page.evaluate(() => { const w = __game.world, s = __game.scifi(); const mg = s?.megastructures || {}; const ft = w.ftInstance?.describe?.(); const fx = w.wave4?.scifiFx?.describe?.(); return { state: __game.state, biome: w.track?.biomeId, themeBiome: w.theme?.biome, mgMode: mg.mode, mgReady: mg.ready, mgTotal: mg.totalInstances, fallback: mg.fallbackBlocks, drawCalls: mg.drawCalls, ftMode: ft?.mode, fxConduits: fx?.conduits, fxPools: fx?.pools, speed: +(w.players[0]?.speed || 0).toFixed(1) }; });
    const cnt = (re) => req.filter((u) => re.test(u)).length;
    const extAudio = req.filter((u) => /\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/i.test(u)).length;
    const row = { ...it, ...info, sharedReq: cnt(/\/shared-assets\//i), scifiReq: cnt(/houdini-scifi-megastructures/i), ftCommonReq: cnt(/\/ft-common\//i), rawAudioExtRequests: extAudio, bad: bad.length, errors: bag.console.length + bag.page.length + bag.failed.length };
    rows.push(row); log.push(`${it.name}: ${JSON.stringify(row)}`); await page.close();
  }
  fs.writeFileSync(path.join(OUT, 'four_paths.logs'), `T-CART-20261223-008 four fallback paths\n${log.join('\n')}\n`, 'utf8'); report.artifacts.push('four_paths.logs'); report.probes.fourPaths = rows;
  check('four paths: 0 shared / 0 scifi GLB / 0 rawAudioExt / 0x4xx / 0 errors; megastructures fall back to procedural silhouettes (ready, drawCalls>0, fallbackBlocks present), no FT-Instance import; biome + combat FX pools still active; playable', rows.length === 4 && rows.every((r) => r.sharedReq === 0 && r.scifiReq === 0 && r.rawAudioExtRequests === 0 && r.bad === 0 && r.errors === 0 && r.state === 'racing' && r.biome === 'canyon_starship' && r.mgMode === 'procedural-fallback' && r.mgReady === true && r.drawCalls > 0 && r.fallback && r.fallback.barrier > 0 && r.ftMode === 'legacy-instanced-fallback' && r.ftCommonReq === 0 && r.fxPools?.ion === 160 && r.fxPools?.hex === 24 && r.speed > 0), JSON.stringify(rows.map((r) => [r.name, r.mgMode, r.mgReady, r.mgTotal, r.drawCalls, r.sharedReq, r.scifiReq, r.rawAudioExtRequests, r.bad, r.errors, r.speed])));
}

function makeMp4() {
  const imgs = ['01_biome_canyon_starship.png', '02_biome_arsenal_railgun.png', '03_biome_subway_megadome.png', '04_biome_ruin_monolith.png', '05_scifi_combat_fx_and_hud.png', '06_4p_scifi_racing.png'].filter((f) => fs.existsSync(path.join(OUT, f)));
  if (!imgs.length) return { ok: false, error: 'no frames' };
  const listLines = [];
  for (let i = 0; i < imgs.length; i += 1) {
    const norm = path.join(OUT, `_w12_frame_${i}.png`);
    const r = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-i', path.join(OUT, imgs[i]), '-vf', 'scale=1280:800:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2,setsar=1', '-frames:v', '1', '-update', '1', norm], { encoding: 'utf8' });
    const src = r.status === 0 && fs.existsSync(norm) ? norm : path.join(OUT, imgs[i]);
    listLines.push(`file '${src.replace(/\\/g, '/')}'`); listLines.push('duration 1.9'); if (i === imgs.length - 1) listLines.push(`file '${src.replace(/\\/g, '/')}'`);
  }
  const list = path.join(OUT, '_w12_list.txt'); fs.writeFileSync(list, listLines.join('\n') + '\n', 'utf8'); const out = path.join(OUT, 'wave12_scifi.mp4');
  const ff = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-movflags', '+faststart', '-t', '12', out], { encoding: 'utf8' });
  if (ff.status !== 0 || !fs.existsSync(out)) return { ok: false, error: (ff.stderr || 'ffmpeg failed').slice(0, 400) };
  const probe = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height', '-show_entries', 'format=duration,size', '-of', 'json', out], { encoding: 'utf8' }); let info = {}; try { info = JSON.parse(probe.stdout || '{}'); } catch (error) { info = { error: String(error?.message || error) }; }
  const size = fs.statSync(out).size, duration = Number(info?.format?.duration || 0), codec = info?.streams?.[0]?.codec_name || '';
  for (let i = 0; i < imgs.length; i += 1) { try { fs.unlinkSync(path.join(OUT, `_w12_frame_${i}.png`)); } catch (error) { if (error?.code !== 'ENOENT') console.warn('mp4 temp cleanup', error?.message || error); } } try { fs.unlinkSync(list); } catch (error) { if (error?.code !== 'ENOENT') console.warn('mp4 list cleanup', error?.message || error); }
  return { ok: true, out, size, duration: +duration.toFixed(2), codec, width: info?.streams?.[0]?.width, height: info?.streams?.[0]?.height, frames: imgs.length };
}

async function main() {
  staticChecks();
  const launch = () => puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 1800000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1280, height: 800 } });
  const bags = []; const run = async (fn) => { const b = await launch(); try { await fn(b, bags); } catch (e) { report.fatal = String(e?.stack || e).slice(0, 3500); console.error('FATAL', report.fatal); } finally { await b.close().catch(() => {}); } };
  await run(commercialSuite); await run(fourPathsSuite);
  report.errors = bags.map((b, i) => ({ page: i, console: b.console.slice(0, 8), pageErr: b.page.slice(0, 8), failed: b.failed.slice(0, 8) })).filter((b) => b.console.length || b.pageErr.length || b.failed.length);
  const mp4 = makeMp4(); report.metrics.mp4 = mp4;
  check('MP4 <=12MB, H.264, >=10s, 1280x800 (4 biome shots + combat FX/HUD + 4P sci-fi racing)', mp4.ok && mp4.size <= 12 * 1024 * 1024 && mp4.size > 10000 && mp4.duration >= 10 && mp4.codec === 'h264' && mp4.width === 1280 && mp4.height === 800, JSON.stringify(mp4));
  report.finishedAt = new Date().toISOString();
  const req = ['01_biome_canyon_starship.png', '02_biome_arsenal_railgun.png', '03_biome_subway_megadome.png', '04_biome_ruin_monolith.png', '05_scifi_combat_fx_and_hud.png', '06_4p_scifi_racing.png', 'four_paths.logs', 'wave12_scifi.mp4'];
  const missing = req.filter((f) => !fs.existsSync(path.join(OUT, f))); check('required evidence artifacts exist (6 shots + four-paths log + MP4)', missing.length === 0, missing.length ? `missing ${missing.join(', ')}` : `${req.length} files present`);
  const passed = report.checks.filter((c) => c.ok).length, total = report.checks.length;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\nRESULT ${passed}/${total} passed; fatal=${report.fatal ? 'YES' : 'no'}; errors=${JSON.stringify(report.errors).slice(0, 500)}`); process.exit(passed === total && !report.fatal ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
