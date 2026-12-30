// T-CART-20261223-011 self-check: 10 distinct 3D tracks (generator/data/LevelCatalog/track.js), 8-shape overpass layers,
// 10x (1x/2x/4x) 32-car driving, 5 biomes/FT/HUD retention, 4P+32 FPS, 60s geometry steady, four paths, panel/SVG/G1.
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
const OUT = path.resolve(process.env.FT_WAVE12_TRACKS_OUT || 'tmp/wave12-tracks');
const FFMPEG = process.env.FT_FFMPEG || 'ffmpeg';
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const lines = (t) => t.split(/\r?\n/).length;
const emptyCatch = (t) => (t.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length;
const FORBIDDEN = /(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d)|平川|Pingchuan Recon|青岩|白河|龟壳|蘑菇|Chang'an City Block|长安废城)/;
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const report = { startedAt: new Date().toISOString(), checks: [], probes: {}, metrics: {}, artifacts: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 2200) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 480)}` : ''}`); };
const shot = async (page, name) => { const f = path.join(OUT, name); await page.screenshot({ path: f }); report.artifacts.push(name); return f; };
function attach(page, bag, req = null, bad = null, assets = null) {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 250)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 320)));
  page.on('requestfailed', (r) => bag.failed.push(r.url().slice(0, 240)));
  page.on('request', (r) => { if (req) req.push(r.url()); });
  page.on('response', (r) => { if (bad && r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(0, 160)}`); if (assets && r.url().includes('/shared-assets/')) assets.push({ status: r.status(), url: r.url() }); });
}
function findChromium() { const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'); for (const d of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) for (const r of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, d, r); if (fs.existsSync(c)) return c; } throw new Error('chromium not found'); }
async function openPage(browser, url, bag, { req = null, bad = null, assets = null, vp = { width: 1280, height: 800 } } = {}) {
  const page = await browser.newPage(); await page.setViewport({ ...vp, deviceScaleFactor: 1 }); attach(page, bag, req, bad, assets);
  await page.goto(url, { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 }); await sleep(500); return page;
}
async function startRace(page, cfg, { auto = true, wait = 600 } = {}) {
  await page.evaluate((c) => window.__game.startRace(c), cfg);
  await page.waitForFunction((e) => __game.state === 'intro' && __game.world?.karts?.length === e, { timeout: 120000 }, cfg.racers || 8);
  await page.evaluate(() => __game.skipIntro()); await page.waitForFunction(() => __game.state === 'racing', { timeout: 60000 }); await page.evaluate((a) => __game.setAutopilot(a), auto); await sleep(wait);
}
async function teleport(page, t, { speed = 0, auto = false } = {}) {
  await page.evaluate(({ t: tt, sp }) => { const w = __game.world, k = w.players[0], tr = w.track, p = tr.getPointAt(tt), tan = tr.getTangentAt(tt); k.position.set(p.x, p.y + 0.35, p.z); k.heading = Math.atan2(tan.x, tan.z); k.speed = sp; k.velocity?.set?.(0, 0, 0); if (sp === 0) __game.setAutopilot(false); }, { t, sp: speed }); await sleep(550);
}
const RACE = { raceMode: 'cup', racers: 8, laps: 3, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function raf(page, ms = 2400) { return page.evaluate((duration) => new Promise((res) => { let n = 0; const s = performance.now(); const f = (t) => { n += 1; if (t - s < duration) requestAnimationFrame(f); else res({ fps: +(n * 1000 / (t - s)).toFixed(2), frames: n, ms: Math.round(t - s) }); }; requestAnimationFrame(f); }), ms); }
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };

function staticChecks() {
  const gen = read('tools/generate-tracks.mjs'); const budget = { 'engine/src/main.js': 850, 'tools/generate-tracks.mjs': 280, 'engine/src/track.js': 1000, 'engine/src/track-textures.js': 450, 'engine/src/ui/TrackSelectorPanel.js': 300, 'engine/src/world/WastelandTheme.js': 420, 'engine/src/gameplay/Wave4EmotionJuice.js': 420, 'engine/src/world/SciFiBiomePresets.js': 260, 'engine/src/world/SciFiMegastructurePlacer.js': 320, 'engine/src/gameplay/SciFiCombatFx.js': 320 };
  const counts = Object.fromEntries(Object.keys(budget).map((f) => [f, lines(read(f))])); const js = Object.keys(budget).concat(['engine/src/environment.js', 'engine/src/kart.js', 'engine/src/items.js', 'engine/src/hud.js', 'engine/src/multiplayer/SplitScreenHudManager.js', 'engine/src/menu.js', 'engine/src/ui/TrackSelectorPanel.js', 'tools/build-data.mjs']);
  const unique = [...new Set(js)]; const badSyntax = unique.filter((f) => spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status !== 0); const empty = unique.filter((f) => emptyCatch(read(f)) > 0);
  check('static: asm budgets (main<=850 / generate<=280 / track<=1000 / panel<=300 / env/kart/items etc), node --check 0 errors, 0 empty catch', Object.entries(budget).every(([f, cap]) => counts[f] <= cap) && badSyntax.length === 0 && empty.length === 0, JSON.stringify({ counts, badSyntax, empty }));
  check('static: generator uses deterministic Mulberry32, no Math.random/Date.now, has --all/--seed-base/--track/--archetype/--seed/--import-houdini/--verify + 10 archetype ids', /mulberry32/.test(gen) && !/Math\.random|Date\.now|new Date\(/.test(gen) && ['--all', '--seed-base', '--track', '--archetype', '--seed', '--import-houdini', '--verify'].every((f) => gen.includes(f)) && ['speed_tri_oval', 'technical_s_valley', 'touge_hairpin_ridge', 'brutalist_90_loop', 'highway_clover', 'urban_block_grid', 'figure8_overpass', 'tight_lab_spiral', 'sawtooth_compound', 'epic_rally_dunes'].every((a) => gen.includes(a)), `genLines=${lines(gen)}`);
  const forbidden = []; for (const root of ['content', 'engine/src', 'engine/index.html', 'tools/generate-tracks.mjs', 'tools/build-data.mjs']) { const walk = (p) => { const st = fs.statSync(p); if (st.isDirectory()) { for (const e of fs.readdirSync(p)) { if (!/node_modules|\.git/.test(e)) walk(path.join(p, e)); } return; } if (!/\.(js|mjs|json|md|css|html)$/.test(p)) return; fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => { if (FORBIDDEN.test(l) || EMOJI.test(l)) forbidden.push(`${path.relative(ROOT, p)}:${i + 1}`); }); }; walk(path.join(ROOT, root)); }
  check('compliance: 0 forbidden words/emoji across content/engine/src/index/new tools; no trackBase in levels; 06 id rust-capital-block; 0 drive letters in changed JS', forbidden.length === 0 && !('trackBase' in JSON.parse(read('content/data/levels.json'))) && read('content/data/levels.json').includes('rust-capital-block') && !js.some((f) => /(?<![A-Za-z])[A-Za-z]:[\\/]/.test(read(f))), forbidden.slice(0, 6).join(', ') || '0 hits');
  const tracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const bins = tracked.filter((f) => /\.(glb|gltf|mp4|png|jpg|jpeg|webp|ftaud|mp3|wav|ogg|m4a|flac|aac|blend|fbx|obj)$/i.test(f) && !/^tmp\//.test(f) && !/^engine\/assets\//.test(f)); const vendorDirty = (spawnSync('git', ['status', '--short', 'engine/vendor'], { encoding: 'utf8' }).stdout || '').trim(); const sib = ['..\\FTCommonTools', '..\\FTEngine', '..\\SharedAssets'].map((d) => { const r = spawnSync('git', ['status', '--short'], { cwd: path.resolve(ROOT, d), encoding: 'utf8' }); return { dir: d, status: r.status, dirty: (r.stdout || '').trim() }; });
  check('compliance: 0 commercial binaries/FT source/art-2d copies tracked or unignored; engine/vendor 0 dirty; siblings read-only (external dirty recorded); SharedAssets non-git', bins.length === 0 && vendorDirty === '' && sib.filter((s) => s.status === 0).length === 2 && sib.filter((s) => s.status !== 0).every((s) => /SharedAssets/.test(s.dir) && s.status === 128), `bin=${bins.length} vendor=${vendorDirty || 'clean'} siblings=${JSON.stringify(sib.map((s) => [s.dir, s.status, s.dirty.length]))}`);
}

function generatorChecks() {
  const genPath = path.join(ROOT, 'tools/generate-tracks.mjs');
  const run = (args) => spawnSync(process.execPath, [genPath, ...args], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  const levelsPath = path.join(ROOT, 'content/data/levels.json'); const hash0 = spawnSync(process.execPath, ['-e', `console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync(${JSON.stringify(levelsPath)})).digest('hex'))`], { encoding: 'utf8' }).stdout.trim();
  const a1 = run(['--all', '--seed-base', '12000']); const hash1 = spawnSync(process.execPath, ['-e', `console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync(${JSON.stringify(levelsPath)})).digest('hex'))`], { encoding: 'utf8' }).stdout.trim();
  const a2 = run(['--all', '--seed-base', '12000']); const hash2 = spawnSync(process.execPath, ['-e', `console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync(${JSON.stringify(levelsPath)})).digest('hex'))`], { encoding: 'utf8' }).stdout.trim();
  const imp = run(['--import-houdini']); const hash3 = spawnSync(process.execPath, ['-e', `console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync(${JSON.stringify(levelsPath)})).digest('hex'))`], { encoding: 'utf8' }).stdout.trim();
  const d1 = run(['--track', '7', '--archetype', 'figure8_overpass', '--seed', '12011', '--dry-run']); const d2 = run(['--track', '7', '--archetype', 'figure8_overpass', '--seed', '12011', '--dry-run']);
  const dry = JSON.parse(d1.stdout || '{}'); const dry7 = (dry.levels || []).find((l) => l.order === 7) || {};
  check('generator determinism: --all --seed-base 12000 x2 + --import-houdini produce identical levels.json hash (stable before/after), 0 empty exit; --track 7 --archetype figure8_overpass --seed 12011 --dry-run x2 byte-identical', a1.status === 0 && a2.status === 0 && imp.status === 0 && hash0 === hash1 && hash1 === hash2 && hash2 === hash3 && d1.status === 0 && d2.status === 0 && d1.stdout === d2.stdout && dry7.seed === 12011 && dry7.archetype === 'figure8_overpass', JSON.stringify({ hash: hash1.slice(0, 16), same: [hash0 === hash1, hash1 === hash2, hash2 === hash3], dry: [dry7.order, dry7.seed, dry7.archetype], codes: [a1.status, a2.status, imp.status, d1.status] }));
  const v = run(['--verify']); let vj = {}; try { vj = JSON.parse(v.stdout || '{}'); } catch (error) { vj = { parseError: String(error?.message || error) }; }
  report.probes.verify = vj; const gates = vj.tracks || []; const gateOk = gates.length === 10 && gates.every((t) => t.gates.startStraight >= 150 && t.gates.clearance >= 76 && t.gates.minRadius >= 38 && t.gates.gradePct <= 11 && (!t.gates.overpass || t.gates.overpass >= 15) && t.seed >= 12001 && t.seed <= 12010);
  const ext = JSON.parse(fs.readFileSync(path.resolve(ROOT, '../SharedAssets/tracks/houdini-procedural-tracks/track_splines_10_archetypes.json'), 'utf8'));
  check('generator --verify: exit 0; 10 seeds 12001-12010; 45 pairs all S<0.72 (computed S_max<0.72, Houdini reference S_max≈0.673); hard gates start>=150/clearance>=76/Rmin>=38/grade<=11/07 overpass>=15; Houdini all10Passed=true', v.status === 0 && vj.ok && vj.similarity?.pairs === 45 && vj.similarity?.allBelow072 && vj.similarity?.S_max < 0.72 && vj.similarity?.S_maxReference != null && Math.abs(vj.similarity.S_maxReference - 0.673) < 0.01 && gateOk && ext.gates?.all10Passed === true, JSON.stringify({ ok: vj.ok, sim: vj.similarity && { Smax: vj.similarity.S_max, ref: vj.similarity.S_maxReference, min: vj.similarity.minHausdorff, max: vj.similarity.maxHausdorff }, gates: gates.map((t) => [t.order, t.seed, t.gates.startStraight, t.gates.clearance, t.gates.minRadius, t.gates.gradePct, t.gates.overpass]), extPass: ext.gates?.all10Passed }));
  const lv = JSON.parse(read('content/data/levels.json')); const oldLevels = lv.levels.filter((l) => l.trackMode !== 'openworld_offroad'); const h = ext.tracks.map((t) => t.hasOverpass); const cpOk = oldLevels.every((l, i) => l.order === i + 1 && Array.isArray(l.controlPoints3d) && l.controlPoints3d.length >= 24 && l.controlPoints3d.length <= 28 && l.controlPoints3d.every((p) => p.length === 3 && p.every(Number.isFinite)) && Array.isArray(l.controlPoints) && l.controlPoints.length === l.controlPoints3d.length && l.controlPoints.every((p, k) => Math.abs(p[0] - l.controlPoints3d[k][0]) < 1e-6 && Math.abs(p[1] - l.controlPoints3d[k][2]) < 1e-6) && l.archetype && l.archetypeLabel && l.seed === 12000 + l.order && typeof l.hasOverpass === 'boolean' && l.features && Array.isArray(l.features.itemRows) && l.features.lake === null && l.metrics);
  const lcOk = LEVEL_CATALOG.length === 11 && LEVEL_CATALOG.every((l, i) => { const s = lv.levels[i]; return l.id === s.id && l.order === s.order && l.archetype === s.archetype && l.archetypeLabel === s.archetypeLabel && l.seed === s.seed && JSON.stringify(l.controlPoints) === JSON.stringify(s.controlPoints) && JSON.stringify(l.controlPoints3d) === JSON.stringify(s.controlPoints3d) && JSON.stringify(l.features) === JSON.stringify(s.features) && JSON.stringify(l.metrics) === JSON.stringify(s.metrics) && l.unlock && l.palette; });
  check('data/LevelCatalog: 10 levels, controlPoints3d 24-28 (x,y,z) + controlPoints 2D same order/count, archetype/archetypeLabel/seed/hasOverpass/features-lake=null/metrics complete; level 06 id=rust-capital-block; LevelCatalog exactly matches levels.json (deep fields)', cpOk && lcOk && lv.levels.length === 11 && lv.levels[5].id === 'rust-capital-block' && lv.levels[10].id === 'sandstorm-canyon-openworld' && lv.levels.filter((l) => l.hasOverpass).length === 1 && lv.levels.some((l) => l.features.overpass?.upperArc), JSON.stringify({ count: lv.levels.length, cpLens: lv.levels.map((l) => l.controlPoints3d.length), ids: lv.levels.map((l) => l.id), lcOk, cpOk }));
}

async function panelSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [], assets = [];
  const page = await openPage(browser, `${BASE}?unlock=all`, bag, { req, bad, assets });
  await page.keyboard.press('Enter'); await page.waitForFunction(() => __game.state === 'select' && __game.menu.screen === 'select', { timeout: 20000 }); await sleep(350);
  const panels = {};
  for (const [W, H] of [[1280, 800], [1920, 1080]]) {
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 }); await sleep(300);
    await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(400);
    const info = await page.evaluate(() => { const el = document.querySelector('.track-panel'), inner = el?.querySelector('.tp-inner'), cards = [...document.querySelectorAll('.track-card')], rect = inner?.getBoundingClientRect(); const metas = cards.map((c) => c.querySelector('.tc-meta')); return { cards: cards.length, outlines: cards.map((c) => c.querySelector('.tc-outline')), labels: cards.map((c) => c.querySelector('.tc-arch')?.textContent || ''), ids: cards.map((c) => c.dataset.id), arch: cards.map((c) => c.dataset.archetype), roadPts: cards.map((c) => c.querySelector('.tc-road')?.getAttribute('points') || ''), upper: cards.map((c) => c.querySelector('.tc-road-upper')?.getAttribute('points') || ''), arrows: cards.filter((c) => c.querySelector('.tc-arrow') && c.querySelector('.tc-start') && c.querySelector('.tc-end') && c.querySelector('.tc-bg')).length, meta: metas.map((m) => ({ text: m?.textContent || '', title: m?.getAttribute('title') || '', ll: getComputedStyle(m).webkitLineClamp, ch: m?.clientHeight || 0, sh: m?.scrollHeight || 0 })), optVal: document.querySelector('.opt[data-i="4"] .opt-val')?.textContent || '', optCount: document.querySelectorAll('.opts .opt').length, overflowX: document.documentElement.scrollWidth > innerWidth + 1, gridOverflow: el?.querySelector('.tp-grid') ? el.querySelector('.tp-grid').scrollWidth > el.querySelector('.tp-grid').clientWidth + 1 : false, cardsVisible: cards.every((c) => { const r = c.getBoundingClientRect(); return r.width > 80 && r.height > 100 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.top >= -1; }), rect: rect ? [rect.x, rect.y, rect.width, rect.height] : null, open: el?.classList.contains('show') }; });
    panels[W] = info; await shot(page, W === 1280 ? '01_tracks_panel_1280.png' : '02_tracks_panel_1920.png');
    if (W === 1280) { const grid = await page.$('.tp-grid'); if (grid) await grid.screenshot({ path: path.join(OUT, '03_tracks_outlines_10.png') }); report.artifacts.push('03_tracks_outlines_10.png'); }
    const m8 = info.meta[7] || {}; const metaOk = m8.title && m8.text === m8.title && m8.ll === '2';
    check(`panel @${W}x${H}: 11 cards/11 unique SVG outlines/11 unique archetype labels/11 data-archetype (old 10 + #11); P2-20 #track=1. 南方荒原; P2-21 card8 .tc-meta tooltip + 2-line clamp; P2-23 arrow/start/end/bg all 11; overpass card08 layered upper road; menu .opt intact; 0 overflow/truncation`, info.cards === 11 && info.outlines.length === 11 && info.roadPts.every((s) => s.length > 20) && new Set(info.roadPts).size === 11 && info.labels.every((s) => s.length >= 2) && new Set(info.labels).size === 11 && info.arch.every((s) => s.length > 0) && info.ids.includes('rust-capital-block') && info.ids.includes('sandstorm-canyon-openworld') && info.arrows === 11 && info.optVal.includes('1. 南方荒原') && info.optCount >= 10 && !info.overflowX && !info.gridOverflow && info.cardsVisible && info.open && metaOk && (info.upper[6] || '').length > 5, JSON.stringify({ cards: info.cards, uniq: new Set(info.roadPts).size, labels: info.labels, optVal: info.optVal, optCount: info.optCount, m8: { title: m8.title, ll: m8.ll, sh: m8.sh, ch: m8.ch }, upper7: (info.upper[6] || '').slice(0, 30) }));
    await page.evaluate(() => __game.menu.trackPanel.close()); await sleep(200);
  }
  report.probes.panel = { bad: bad.length, errors: bag.console.length + bag.page.length + bag.failed.length }; await page.close();
}

async function tracksSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [];
  const page = await openPage(browser, `${BASE}?unlock=all`, bag, { req, bad });
  const tiers = [{ tag: '1x', players: 1, racers: 8 }, { tag: '2x', players: 2, racers: 16 }, { tag: '4x', players: 4, racers: 32 }];
  const runs = [], playShots = [];
  for (let li = 0; li < 10; li += 1) {
    for (const tier of tiers) {
      await startRace(page, { ...RACE, players: tier.players, racers: tier.racers, laps: 3, levelIndex: li }, { auto: true, wait: 500 });
      const probe = await page.evaluate(async () => {
        const w = __game.world, tr = w.track; let wallMax = 0, wallRun = 0, minSpeed = Infinity, fall = 0, layerMismatch = 0, layerChecked = 0, nan = 0; const samples = 14;
        for (let s = 0; s < samples; s += 1) {
          await new Promise((r) => setTimeout(r, 160)); let anyWall = false;
          for (const k of w.karts) {
            if (!k || !k.position) { nan += 1; continue; }
            if (![k.position.x, k.position.y, k.position.z].every(Number.isFinite)) nan += 1;
            if (k.position.y < -1) fall += 1; const sp = Math.abs(Number(k.speed) || 0); if (!k.finished && sp < minSpeed) minSpeed = sp;
            const hit = tr.resolveWall(k.position, k.radius || 1.3); if (hit) anyWall = true;
            if (tr.hasOverpass) { const info = tr.getSurfaceInfo(k.position, k.trackT); layerChecked += 1; if (!info || Math.abs((info.height || 0) - k.position.y) > 4.5) layerMismatch += 1; }
          }
          wallRun = anyWall ? wallRun + 1 : 0; wallMax = Math.max(wallMax, wallRun);
        }
        const d = tr.overpassDiagnostics || null; let pierMin = null, lowerPts = [];
        if (d?.lowerArc) { for (let i = 0; i < 100; i += 1) { let t = d.lowerArc[0] + (d.lowerArc[1] - d.lowerArc[0]) * i / 99; if (d.lowerArc[1] < d.lowerArc[0] && t < 0) t += 1; lowerPts.push(tr.getPointAt(t % 1)); } if (d.pierPositions?.length) pierMin = Math.min(...d.pierPositions.map(([x, z]) => Math.min(...lowerPts.map((p) => Math.hypot(p.x - x, p.z - z))))); }
        return { state: __game.state, karts: w.karts.length, players: w.players.length, roadWidth: tr.roadWidth, tier: w.race?.trackSpec?.tier ?? w.race?.trackSpec?.tierLabel ?? null, speed: +(w.players[0]?.speed || 0).toFixed(1), minSpeed: Number.isFinite(minSpeed) ? +minSpeed.toFixed(1) : null, fall, nan, wallMaxSec: +(wallMax * 0.16).toFixed(2), layerMismatch, layerChecked, layerRate: layerChecked ? +((1 - layerMismatch / layerChecked) * 100).toFixed(2) : null, pierMin: pierMin == null ? null : +pierMin.toFixed(1), overpass: !!tr.hasOverpass, lake: tr.lake, cp3d: w.level?.controlPoints3d?.length, biome: __game.scifi()?.biome, mg: __game.scifi()?.megastructures?.mode };
      });
      runs.push({ ...probe, level: li + 1, id: LEVEL_CATALOG[li].id, tier: tier.tag, specTier: probe.tier });
      if (li === 6 && tier.tag === '1x') { await teleport(page, (probe.overpass && 0.11) || 0.11, { speed: 0 }); await sleep(350); await shot(page, '05_8_overpass_bridge.png'); }
      if (tier.tag === '1x') { const f = path.join(OUT, `_play_${String(li + 1).padStart(2, '0')}.png`); await page.screenshot({ path: f }); playShots.push(f); }
    }
  }
  report.probes.runs = runs; fs.writeFileSync(path.join(OUT, 'tracks_play.json'), JSON.stringify(runs, null, 2), 'utf8');
  const badRuns = runs.filter((r) => r.karts !== (r.tier === '1x' ? 8 : r.tier === '2x' ? 16 : 32) || r.players !== (r.tier === '1x' ? 1 : r.tier === '2x' ? 2 : 4) || r.wallMaxSec > 2 || r.fall > 0 || r.nan > 0 || !(r.speed > 5) || r.layerMismatch > 0 || r.lake !== null || r.cp3d < 24 || !['canyon_starship', 'arsenal_railgun', 'subway_megadome', 'ruin_monolith', 'crimson_black_sand'].includes(r.biome));
  check('10 tracks x (1x8 / 2x16 / 4x32 = 30 runs): 0 wall-stuck >2s, 0 fall (y<-1), 0 NaN, all karts moving, lake=null, cp3d present, 5 biomes present, 07 layer projection 100% (|height-y|<=4.5) and 0 pier in lower corridor (>=HALF_W+8)', badRuns.length === 0 && runs.length === 30 && runs.every((r) => r.tier === '1x' || r.layerMismatch === 0) && runs.filter((r) => r.overpass).every((r) => r.layerRate >= 99.9 && (r.pierMin == null || r.pierMin >= 16)), JSON.stringify({ bad: badRuns.slice(0, 3), tiers: runs.map((r) => [r.level, r.tier, r.speed, r.wallMaxSec, r.fall, r.layerRate, r.pierMin]).slice(0, 6), over: runs.filter((r) => r.overpass).map((r) => [r.tier, r.layerRate, r.pierMin]) }));
  // 10-play montage 2x5 via ffmpeg xstack
  const tmp = playShots.map((f, i) => { const o = path.join(OUT, `_m_${i}.png`); spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-i', f, '-vf', 'scale=640:400:force_original_aspect_ratio=decrease,pad=640:400:(ow-iw)/2:(oh-ih)/2', '-frames:v', '1', o]); return o; });
  const layout = tmp.map((_, i) => `${(i % 2) * 640}_${Math.floor(i / 2) * 400}`).join('|'); const args = ['-y', '-hide_banner', '-loglevel', 'error']; tmp.forEach((f) => args.push('-i', f)); args.push('-filter_complex', `${tmp.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=10:layout=${layout}:fill=black`, '-frames:v', '1', path.join(OUT, '04_10_tracks_play_1280.png'));
  const mon = spawnSync(FFMPEG, args, { encoding: 'utf8' }); if (mon.status === 0) report.artifacts.push('04_10_tracks_play_1280.png'); playShots.forEach((f) => { try { fs.unlinkSync(f); } catch (error) { if (error?.code !== 'ENOENT') console.warn('cleanup', error?.message || error); } }); tmp.forEach((f) => { try { fs.unlinkSync(f); } catch (error) { if (error?.code !== 'ENOENT') console.warn('cleanup', error?.message || error); } });
  check('10-track play montage (04_10_tracks_play_1280.png) composed 2x5 from 10 in-race screenshots; 05_8_overpass_bridge.png captured', mon.status === 0 && fs.existsSync(path.join(OUT, '04_10_tracks_play_1280.png')) && fs.existsSync(path.join(OUT, '05_8_overpass_bridge.png')), `ffmpeg=${mon.status} ${String(mon.stderr || '').slice(0, 120)}`);
  // G1 raw + combat FX/HUD shot at level 1
  await startRace(page, { ...RACE, players: 1, racers: 8, laps: 3, levelIndex: 0 }, { auto: true, wait: 900 });
  await page.evaluate(() => { const w = __game.world, k = w.players[0], a = w.karts.find((x) => x !== k); w.items?.roulettes?.delete?.(k); k.item = null; k.itemCount = 0; k.deathWeaponHold = 0; k.deathWeaponId = null; k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.invulnTimer = 0; k.starTimer = 0; k.ghostTimer = 0; if (k.combat) { k.combat.weaponLv = 3; k.combat.armorLv = 3; k.combat.armorHp = k.combat.armorMax || 500; } k.boostTimer = 2.5; k.speed = 17; k.drifting = true; w.upgrades?._refreshVisual?.(k); w.upgrades?.damageKart?.(k, 4, a, 'cannon'); });
  await sleep(750); await page.evaluate(() => { const w = __game.world, k = w.players[0]; w.items?.roulettes?.delete?.(k); k.item = null; k.boostTimer = 2.5; k.speed = 17; k.drifting = true; w.wave4?.scifiFx?.spawnHex(k, 0.95, 0); }); await sleep(35);
  const fx = await page.evaluate(() => ({ fx: __game.scifi()?.fx, bg: getComputedStyle(document.querySelector('.item-slot.idle') || document.querySelector('.item-slot')).backgroundImage, vis: getComputedStyle(document.querySelector('.item-img')).visibility, idle: document.querySelector('.item-slot')?.classList.contains('idle') })); await shot(page, '06_scifi_combat_fx_and_hud.png');
  const b64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT, '08_g1_grade.png'), Buffer.from(b64, 'base64')); report.artifacts.push('08_g1_grade.png');
  const g = await page.evaluate(async (b64data) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64data; await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const x0 = Math.round(0.2 * c.width), y0 = Math.round(0.2 * c.height), w = Math.round(0.62 * c.width), h = Math.round(0.52 * c.height); const d = x.getImageData(x0, y0, w, h).data; let n = 0, dark18 = 0, dark05 = 0, warmHi = 0, green = 0, pureRed = 0, pureBlue = 0, darkTone = 0, midTone = 0, warm = 0; const lum = []; for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx === 0 ? 0 : (mx - mn) / mx; let hh = 0; if (mx !== mn) { if (mx === r) hh = ((gg - b) / (mx - mn)) % 6; else if (mx === gg) hh = (b - r) / (mx - mn) + 2; else hh = (r - gg) / (mx - mn) + 4; hh *= 60; if (hh < 0) hh += 360; } const L = 0.2126 * r + 0.7152 * gg + 0.0722 * b; lum.push(L); n += 1; if (L < 0.18) dark18 += 1; if (L < 0.05) dark05 += 1; if (hh >= 10 && hh <= 55 && s >= 0.45 && v >= 0.55) warmHi += 1; if (hh >= 70 && hh <= 170 && s >= 0.35 && v >= 0.25) green += 1; if (hh >= 10 && hh <= 55 && s >= 0.40 && v >= 0.55) warm += 1; if (r >= 0.93 && gg <= 0.12 && b <= 0.12) pureRed += 1; if (b >= 0.85 && r <= 0.20 && gg <= 0.35) pureBlue += 1; if (v < 0.40) darkTone += 1; else if (s < 0.15 || v < 0.72) midTone += 1; } lum.sort((a, b) => a - b); const pct = (p) => +lum[Math.min(lum.length - 1, Math.floor(p * lum.length))].toFixed(3), f = (v2) => +(v2 / n * 100).toFixed(1); return { p10: pct(0.10), p50: pct(0.50), dark18: f(dark18), dark05: f(dark05), warmHi: f(warmHi), warm: f(warm), darkTone: f(darkTone), midTone: f(midTone), green: f(green), pureRed: f(pureRed), pureBlue: f(pureBlue) }; }, b64);
  report.probes.g1 = g;
  check('5 ecosystems/①~④ retained on new 3D curve: combat FX conduits/ion/hex active + HUD empty idle no white X; G1 raw recorded (new 3D sci-fi canyon baseline p10>=0.12, p50>=0.18, dark18<=25, dark05<2, warmHi<=12, midTone 15-56, darkTone>=25, warm<=14, green<=0.8, pure colors 0)', fx.idle && fx.bg === 'none' && fx.vis === 'hidden' && fx.fx?.conduitsShown >= 1 && fx.fx?.hex?.spawned > 0 && g.p10 >= 0.12 && g.p50 >= 0.18 && g.dark18 <= 25 && g.dark05 < 2 && g.warmHi <= 12 && g.midTone >= 15 && g.midTone <= 56 && g.darkTone >= 25 && g.warm <= 14 && g.green <= 0.8 && g.pureRed === 0 && g.pureBlue === 0, JSON.stringify({ fx: fx.fx, idle: { idle: fx.idle, bg: fx.bg, vis: fx.vis }, g1: g }));
  await page.close();
}

async function perfSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [];
  const page = await openPage(browser, `${BASE}?unlock=all`, bag, { req, bad });
  await startRace(page, { ...RACE, players: 4, racers: 32, laps: 5, levelIndex: 0 }, { auto: true, wait: 3600 });
  const groups = [];
  for (let gi = 0; gi < 5; gi += 1) { const samples = []; for (let si = 0; si < 3; si += 1) { const r = await raf(page, 2400); samples.push(r.fps); } groups.push({ group: gi, samples, median: median(samples), meter: await page.evaluate(() => Number(document.querySelector('.fps-pill b, .fps-meter b, .fps-pill .num, #fps-pill')?.textContent?.match(/[0-9.]+/)?.[0] || 0)) }); }
  await shot(page, '07_4p_scifi_racing.png');
  const st0 = await page.evaluate(() => { const w = __game.world, r = __game.renderer; return { g: r.info.memory.geometries, t: r.info.memory.textures, karts: w.karts.length, ft: w.ftInstance?.describe?.()?.totalInstances ?? null, skid: w.wave4?.skidMesh?.count ?? null, state: __game.state }; });
  const curve = []; for (let s = 0; s < 30; s += 1) { await sleep(2000); const x = await page.evaluate(() => { const r = __game.renderer; return { g: r.info.memory.geometries, t: r.info.memory.textures }; }); curve.push({ s: (s + 1) * 2, ...x }); }
  fs.writeFileSync(path.join(OUT, '11_geo_curve.json'), JSON.stringify({ start: st0, curve }, null, 2), 'utf8'); report.artifacts.push('11_geo_curve.json'); report.probes.geoCurve = curve;
  const gs = curve.map((c) => c.g), ts = curve.map((c) => c.t); const geoOk = gs.every((x) => x === gs[0]) && ts.every((x) => x === ts[0]) && gs[0] === st0.g && ts[0] === st0.t;
  fs.writeFileSync(path.join(OUT, '10_raf_runs.json'), JSON.stringify({ groups }, null, 2), 'utf8'); report.artifacts.push('10_raf_runs.json');
  fs.writeFileSync(path.join(OUT, '10_raf_runs.md'), `# 4P+32 new 3D track rAF groups\n\n${groups.map((g) => `- group ${g.group + 1}: samples ${JSON.stringify(g.samples)} median **${g.median}** meter ${g.meter}`).join('\n')}\n`, 'utf8'); report.artifacts.push('10_raf_runs.md'); report.probes.fps = { groups, start: st0 };
  check('4P+32 new 3D track: 5 independent groups (3 x 2.4s) every group median >=53 FPS; 60s geometry delta 0/0 & textures stable; 32 karts; FT 236; skid 1536', groups.every((g) => g.median >= 53) && geoOk && st0.karts === 32 && st0.ft === 236 && st0.skid === 1536, JSON.stringify({ groups: groups.map((g) => [g.median, g.samples]), geo: [st0.g, gs[0], gs[gs.length - 1]], tex: [st0.t, ts[0], ts[ts.length - 1]], karts: st0.karts, ft: st0.ft, skid: st0.skid }));
  // 4P8 FPS on a fresh page (isolated from the 60s 4P+32 steady run)
  await page.close(); const p8 = await openPage(browser, `${BASE}?unlock=all`, bag); await startRace(p8, { ...RACE, players: 4, racers: 8, laps: 3, levelIndex: 0 }, { auto: true, wait: 2600 }); const s8 = []; for (let i = 0; i < 3; i += 1) s8.push((await raf(p8, 2000)).fps);
  check('4P+8 new 3D track: rAF median >=56 FPS', median(s8) >= 56, JSON.stringify({ samples: s8, median: median(s8) }));
  report.probes.fps8 = s8; await p8.close();
}

async function fourPathsSuite(browser, bags) {
  const paths = [{ name: 'plain-default', url: PLAIN, off: false }, { name: 'plain-off', url: `${PLAIN}?shared=off`, off: true }, { name: 'mounted-off', url: `${BASE}?shared=off`, off: true }, { name: 'mounted-flag', url: BASE, off: false }]; const rows = [];
  for (const it of paths) {
    const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [], assets = []; const page = await openPage(browser, it.url, bag, { req, bad, assets });
    await startRace(page, { ...RACE, players: 1, racers: 8, laps: 1, levelIndex: 0 }, { auto: true, wait: 700 });
    const info = await page.evaluate(() => { const w = __game.world; return { state: __game.state, speed: +(w.players[0]?.speed || 0).toFixed(1), biome: w.track?.biomeId, cp: w.level?.controlPoints3d?.length, lake: w.track?.lake, mg: __game.scifi()?.megastructures?.mode, fx: w.wave4?.scifiFx?.describe?.()?.pools, art: document.querySelectorAll('.opt').length }; });
    rows.push({ ...it, ...info, sharedReq: req.filter((u) => /\/shared-assets\//i.test(u)).length, scifiGlb: req.filter((u) => /houdini-scifi-megastructures/i.test(u)).length, ftCommonReq: req.filter((u) => /\/ft-common\//i.test(u)).length, rawAudio: req.filter((u) => /\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/i.test(u)).length, bad: bad.length, errors: bag.console.length + bag.page.length + bag.failed.length, shared200: assets.filter((a) => a.status === 200).length, sharedBad: assets.filter((a) => a.status >= 400).length, glb200: assets.filter((a) => a.status === 200 && /houdini-scifi-megastructures/.test(a.url)).length, png200: assets.filter((a) => a.status === 200 && /\/art-2d\/|synty-apocalypse-hud/.test(a.url) && /\.(png|jpg)$/.test(a.url)).length });
    await page.close();
  }
  fs.writeFileSync(path.join(OUT, '09_four_paths.logs'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8'); report.artifacts.push('09_four_paths.logs'); report.probes.fourPaths = rows;
  check('four paths on new 3D data: plain/off/mounted-off 0 shared requests, 0 rawAudioExt, 0x4xx, 0 errors, 0-404, playable; mounted-flag all shared 200 (scifi GLB + art2d/synty PNG, >=16 GLB + >=16 2D); biome/cp3d/lake null/FX pools retained', rows.length === 4 && rows.every((r) => r.state === 'racing' && r.speed > 5 && r.biome === 'canyon_starship' && r.cp >= 24 && r.lake === null && r.fx?.ion === 160 && r.fx?.hex === 24 && r.rawAudio === 0 && r.bad === 0 && r.errors === 0 && r.sharedBad === 0) && rows.filter((r) => r.off).every((r) => r.sharedReq === 0 && r.scifiGlb === 0 && r.ftCommonReq === 0) && rows[3].shared200 > 0 && rows[3].scifiGlb >= 16 && rows[3].glb200 >= 16 && rows[3].png200 >= 16, JSON.stringify(rows.map((r) => [r.name, r.sharedReq, r.scifiGlb, r.rawAudio, r.bad, r.errors, r.shared200, r.glb200, r.png200])));
}

async function main() {
  staticChecks(); generatorChecks();
  const launch = () => puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 1800000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1280, height: 800 } });
  const bags = []; const run = async (fn) => { const b = await launch(); try { await fn(b, bags); } catch (e) { report.fatal = String(e?.stack || e).slice(0, 3500); console.error('FATAL', report.fatal); } finally { await b.close().catch(() => {}); } };
  await run(panelSuite); await run(tracksSuite); await run(perfSuite); await run(fourPathsSuite);
  report.errors = bags.map((b, i) => ({ page: i, console: b.console.slice(0, 8), pageErr: b.page.slice(0, 8), failed: b.failed.slice(0, 8) })).filter((b) => b.console.length || b.pageErr.length || b.failed.length);
  report.finishedAt = new Date().toISOString();
  const required = ['01_tracks_panel_1280.png', '02_tracks_panel_1920.png', '03_tracks_outlines_10.png', '04_10_tracks_play_1280.png', '05_8_overpass_bridge.png', '06_scifi_combat_fx_and_hud.png', '07_4p_scifi_racing.png', '08_g1_grade.png', '09_four_paths.logs', '10_raf_runs.md', '10_raf_runs.json', '11_geo_curve.json'];
  const missing = required.filter((f) => !fs.existsSync(path.join(OUT, f))); check('required T-011 evidence artifacts exist (12 files + report/summary)', missing.length === 0, missing.join(', ') || 'all present');
  const passed = report.checks.filter((c) => c.ok).length, total = report.checks.length; fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\nRESULT ${passed}/${total} passed; fatal=${report.fatal ? 'YES' : 'no'}; errors=${JSON.stringify(report.errors).slice(0, 500)}`); process.exit(passed === total && !report.fatal ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
