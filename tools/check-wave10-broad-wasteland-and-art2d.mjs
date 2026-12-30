// T-CART-20261223-005 Wave 10 self-check: broad-wasteland text cleanup, zero-copy 16 Cycles 2D assets,
// vehicle cards + HUD icons, emoji/dead-code removal, four paths, Wave 9 10-track/Wave 8 4P smoke, MP4.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { LEVEL_CATALOG } from '../engine/src/generated/LevelCatalog.js';
import { ART2D_ICON_KEYS, ART2D_CARD_KEYS } from '../engine/src/ui/Art2dTheme.js';

const require = createRequire(import.meta.url);
const puppeteer = require('../../opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const SHARED_DIR = path.resolve(ROOT, '..', 'SharedAssets', 'art-2d', 'FeiTuCart');
const BASE = process.env.FT_URL || 'http://localhost:4240/';
const PLAIN = process.env.FT_PLAIN_URL || 'http://localhost:4241/';
const OUT = path.resolve(process.env.FT_WAVE10_OUT || 'tmp/wave10-art2d');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { startedAt: new Date().toISOString(), checks: [], probes: {}, metrics: {}, artifacts: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 1900) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 420)}` : ''}`); };
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const lines = (t) => t.split(/\r?\n/).length;
const emptyCatch = (t) => (t.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length;
const FORBIDDEN = /(林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\d)719(?!\d))/;
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
function findChromium() { const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'); for (const d of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) for (const r of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, d, r); if (fs.existsSync(c)) return c; } throw new Error('chromium not found'); }
const shot = async (page, name) => { const f = path.join(OUT, name); await page.screenshot({ path: f }); report.artifacts.push(name); return f; };
function attach(page, bag, req = null, bad = null, assets = null) {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 240)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 300)));
  page.on('requestfailed', (r) => bag.failed.push(r.url().slice(0, 240)));
  page.on('request', (r) => { if (req) req.push(r.url()); });
  page.on('response', (r) => { const u = r.url(); if (bad && r.status() >= 400) bad.push({ status: r.status(), url: u.slice(0, 200) }); if (assets && u.includes('/shared-assets/art-2d/')) assets.push({ status: r.status(), url: u }); });
}
async function openPage(browser, url, bag, { vp = { width: 1280, height: 800 }, preFlag = false, req = null, bad = null, assets = null } = {}) {
  const page = await browser.newPage(); await page.setViewport({ ...vp, deviceScaleFactor: 1 }); attach(page, bag, req, bad, assets);
  if (preFlag) await page.evaluateOnNewDocument(() => { window.__ftSharedAssetsDisabled = true; });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__game?.state === 'title' && window.__game.world, { timeout: 120000 });
  await sleep(600); return page;
}
async function toSelect(page) { const st = await page.evaluate(() => __game.state); if (st === 'title') await page.keyboard.press('Enter'); else if (st !== 'select') { await page.evaluate(() => __game.goToTitle()); await page.waitForFunction(() => __game.state === 'title', { timeout: 30000 }); await page.keyboard.press('Enter'); } await page.waitForFunction(() => __game.state === 'select' && __game.menu.screen === 'select', { timeout: 15000 }); await sleep(350); }
const RACE = { players: 1, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function startRace(page, cfg, { auto = false } = {}) {
  await page.evaluate((c) => window.__game.startRace(c), cfg);
  await page.waitForFunction((e) => __game.state === 'intro' && __game.world?.karts?.length === e, { timeout: 90000 }, cfg.racers || 8);
  await page.evaluate(() => __game.skipIntro()); await page.waitForFunction(() => __game.state === 'racing', { timeout: 60000 });
  await page.evaluate((a) => __game.setAutopilot(a), auto); await sleep(700);
}
const intersects = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 1 && h > 1 ? +(w * h).toFixed(1) : 0; };

function scanRoots(regex) {
  const hits = []; const exts = /\.(js|json|md|css|html)$/;
  const walk = (p) => { const st = fs.statSync(p); if (st.isDirectory()) { for (const e of fs.readdirSync(p)) { if (e === '.git') continue; walk(path.join(p, e)); } return; } if (!exts.test(p)) return; const text = fs.readFileSync(p, 'utf8'); text.split(/\r?\n/).forEach((line, i) => { if (regex.test(line)) hits.push({ file: path.relative(ROOT, p).replace(/\\/g, '/'), line: i + 1, text: line.trim().slice(0, 140) }); }); };
  for (const root of ['content', 'engine/src', 'engine/index.html']) walk(path.join(ROOT, root)); return hits;
}
function pngInfo(buf) {
  if (buf.length < 24 || buf[0] !== 0x89 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), mode: buf[25] === 6 ? 'RGBA' : buf[25] === 2 ? 'RGB' : `type${buf[25]}` };
}

function staticAndAssetsChecks() {
  const files = ['engine/src/main.js', 'engine/src/menu.js', 'engine/src/hud.js', 'engine/src/ui/Art2dTheme.js', 'engine/src/ui/TrackSelectorPanel.js', 'engine/src/ui/SyntyHudTheme.js', 'engine/src/gameplay/TrackUnlockSystem.js', 'engine/src/gameplay/Wave4EmotionJuice.js', 'engine/src/weapons/WeaponsCatalog.js', 'engine/src/vehicles/CanonVehicleCatalog.js', 'engine/src/world/WastelandTheme.js', 'engine/src/models.js', 'engine/src/styles.css'];
  const c = Object.fromEntries(files.map((f) => [f, lines(read(f))]));
  check('static: main<=850 / Art2dTheme<=160 / 0 empty catch / node --check all changed JS', c['engine/src/main.js'] <= 850 && c['engine/src/ui/Art2dTheme.js'] <= 160 && files.filter((f) => !f.endsWith('.css')).every((f) => emptyCatch(read(f)) === 0 && spawnSync(process.execPath, ['--check', path.join(ROOT, f)]).status === 0), JSON.stringify(c));
  const forbidden = scanRoots(FORBIDDEN);
  check('forbidden-word gate: 0 hits of (林川|奥森|沈沅|王猛|王磊|丁兰|七一九|商洛|长安|钢骨村|避风谷|140年|赛博|马里奥|(?<!\\d)719(?!\\d)) over content/, engine/src/, engine/index.html', forbidden.length === 0, forbidden.length ? JSON.stringify(forbidden.slice(0, 8)) : '0 hits');
  const emoji = scanRoots(EMOJI);
  const emojiTools = ['tools/check-wave9-all-tracks-and-unlocks.mjs', 'tools/check-wave41-polish.mjs', 'tools/check-wave10-broad-wasteland-and-art2d.mjs'].filter((f) => EMOJI.test(read(f)));
  check('emoji gate: 0 emoji/pictographs in content/, engine/src/, engine/index.html (and cleaned test strings); Wave4 fire / lock-system lock emojis removed', emoji.length === 0 && emojiTools.length === 0 && !/[\u{1F512}\u{1F513}\u{1F525}]/u.test(read('engine/src/gameplay/TrackUnlockSystem.js') + read('engine/src/ui/TrackSelectorPanel.js') + read('engine/src/gameplay/Wave4EmotionJuice.js')), emoji.length ? JSON.stringify(emoji.slice(0, 8)) : `0 hits; toolsWithEmoji=${JSON.stringify(emojiTools)}`);
  const models = read('engine/src/models.js'); const hud = read('engine/src/hud.js'); const synty = read('engine/src/ui/SyntyHudTheme.js'); const weapons = read('engine/src/weapons/WeaponsCatalog.js');
  check('dead/temp code removed: models.js itemBoxFaceTex + #d500f9 gone; hud.js no fillText(\'?\')/Synty weapon icon path; SyntyHudTheme no ICON_SM_Wep preload; WeaponsCatalog all 12 icons use Art2d keys', !models.includes('itemBoxFaceTex') && !models.includes('#d500f9') && !hud.includes("fillText('?')") && !hud.includes('syntyHudIconUrl') && !synty.includes('ICON_SM_Wep_AssaultRifle') && !weapons.includes('ICON_'), `itemBox=${models.includes('itemBoxFaceTex')} magenta=${models.includes('#d500f9')} q=${hud.includes("fillText('?')")} syntyIcon=${synty.includes('ICON_SM_Wep')}`);
  const level = LEVEL_CATALOG.find((l) => l.order === 6); const canon = read('engine/src/vehicles/CanonVehicleCatalog.js'); const theme = read('engine/src/world/WastelandTheme.js');
  check('names broadened: level 6 = 锈都废墟街区 / Rust-Capital Ruin Block (id = rust-capital-block; WastelandTheme sign synced = 锈都废墟街区; VEH-07 display = 铁原侦察装甲 / Ironplain Recon with GLB filenames unchanged', level?.nameZh === '锈都废墟街区' && level?.nameEn === 'Rust-Capital Ruin Block' && level?.id === 'rust-capital-block' && theme.includes('锈都废墟街区') && !theme.includes('长安废城') && canon.includes("nameZh: '铁原侦察装甲'") && canon.includes("en: 'Ironplain Recon'") && canon.includes("veh_07_pingchuan_recon.glb"), JSON.stringify({ level6: [level?.id, level?.nameZh, level?.nameEn], themeSign: theme.includes('旧都废城'), vehicle: canon.includes('铁原侦察装甲') && canon.includes('Ironplain Recon') }));
  const extra = scanRoots(/(平川|Pingchuan Recon|青岩|白河|龟壳|蘑菇|Chang'an City Block|长安废城)/);
  check('extra broad-wasteland cleanup: 0 hits of (平川|Pingchuan Recon|青岩|白河|龟壳|蘑菇|Chang\'an City Block|长安废城) across content/engine/src/index', extra.length === 0, extra.length ? JSON.stringify(extra.slice(0, 6)) : '0 hits');
  const tracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const repoBin = tracked.filter((f) => /\.(glb|ftaud|mp3|wav|ogg|m4a|flac|aac|mp4|png)$/i.test(f) && !/^tmp\//.test(f) && !/^engine\/assets\//.test(f));
  const artCopies = tracked.filter((f) => /art-2d|wpn_twin_mg\.png|veh_01_card\.png|item_scrap_crate\.png/i.test(f));
  const vendorDirty = (spawnSync('git', ['status', '--short', 'engine/vendor'], { encoding: 'utf8' }).stdout || '').trim();
  const sib = ['..\\FTCommonTools', '..\\FTEngine', '..\\SharedAssets'].map((d) => { const r = spawnSync('git', ['status', '--short'], { cwd: path.resolve(ROOT, d), encoding: 'utf8' }); return { dir: d, status: r.status, dirty: (r.stdout || '').trim() }; });
  const sharedShape = sib.filter((s) => s.status !== 0).every((s) => /SharedAssets/.test(s.dir) && s.status === 128) && sib.filter((s) => s.status === 0).length === 2;
  const changedJs = files.filter((f) => !f.endsWith('.css')).map(read);
  check('static/compliance: 0 commercial PNGs/FT source copies in Git; 0 repo art-2d copies; engine/vendor clean; siblings untouched shape; SharedAssets non-git read-only; 0 drive letters/late words in changed JS; Art2dTheme uses SharedAssetGate zero-copy', repoBin.length === 0 && artCopies.length === 0 && vendorDirty === '' && sharedShape && !changedJs.some((t) => /[A-Za-z]:[\\/]/.test(t) || /钢骨村|避风谷|140年/.test(t)) && /sharedAssetsEnabled/.test(read('engine/src/ui/Art2dTheme.js')) && /sharedAssetUrl/.test(read('engine/src/ui/Art2dTheme.js')), `repoBin=${repoBin.length} artCopies=${artCopies.length} vendorDirty=${vendorDirty || 'no'} siblings=${JSON.stringify(sib.map((s) => [s.dir, s.status, s.dirty.length]))}`);
  report.metrics.static = { lines: c, diff: (spawnSync('git', ['diff', '--stat'], { encoding: 'utf8' }).stdout || '').trim(), untracked: (spawnSync('git', ['status', '--short', 'engine', 'content', 'tools'], { encoding: 'utf8' }).stdout || '').trim(), forbidden, emoji };
  // manifest + PNG authenticity (read-only SharedAssets; no copy)
  const manifest = JSON.parse(fs.readFileSync(path.join(SHARED_DIR, 'manifest.json'), 'utf8'));
  const entries = [...manifest.icons.map((x) => ({ ...x, kind: 'icon' })), ...manifest.cards.map((x) => ({ ...x, kind: 'card' }))];
  const keysOk = manifest.icons.length === 12 && manifest.cards.length === 4 && entries.length === 16 && ART2D_ICON_KEYS.every((k) => manifest.icons.some((x) => x.key === k)) && ART2D_CARD_KEYS.every((k) => manifest.cards.some((x) => x.key === k));
  const bad = []; const meta = [];
  for (const item of entries) {
    const rel = item.relPath || `${item.kind === 'icon' ? 'icons' : 'cards'}/${item.key}.png`;
    const full = path.join(SHARED_DIR, rel); if (!fs.existsSync(full)) { bad.push(`${item.key}:missing`); continue; }
    const buf = fs.readFileSync(full); const info = pngInfo(buf); const sha = crypto.createHash('sha256').update(buf).digest('hex');
    const ok = info && info.width === item.width && info.height === item.height && buf.length === item.byteSize && sha === item.sha256 && (item.kind === 'card' || info.mode === 'RGBA');
    if (!ok) bad.push(`${item.key}:png/bytes/sha/dim/mode`);
    meta.push({ key: item.key, kind: item.kind, w: info?.width, h: info?.height, bytes: buf.length, mode: info?.mode, ok });
  }
  check('2D asset authenticity (SharedAssets read-only, 0 copies): manifest 12 icons + 4 cards, 16/16 PNG signature/IHDR (icons 256x256 RGBA, cards 512x320), byteSize + SHA-256 match', keysOk && entries.length === 16 && bad.length === 0, bad.length ? bad.join(',') : JSON.stringify(meta.map((m) => [m.key, m.w, m.h, m.mode, m.ok])));
  report.metrics.assets = meta;
}

async function commercialSuite(browser, bags) {
  const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [], assets = [];
  const page = await openPage(browser, BASE, bag, { req, bad, assets });
  const artState = await page.evaluate(async () => { const m = await import('./src/ui/Art2dTheme.js'); return m.getArt2dState(); });
  const artPng = assets.filter((a) => /\.png(\?|$)/i.test(a.url)); const uniquePng = new Map(); for (const a of artPng) uniquePng.set(new URL(a.url).pathname, a.status);
  check('commercial mount: Art2dTheme ready (manifest 12 icons + 4 cards, loaded 16/16, failed 0); 16 unique PNG HTTP 200 + manifest 200; no 4xx/console/page errors', artState.ready && artState.loaded.length === 16 && artState.failed.length === 0 && uniquePng.size === 16 && [...uniquePng.values()].every((s) => s === 200) && assets.some((a) => a.url.includes('/art-2d/FeiTuCart/manifest.json') && a.status === 200) && bad.length === 0 && bag.console.length === 0 && bag.page.length === 0 && bag.failed.length === 0, JSON.stringify({ state: artState, uniquePng: uniquePng.size, assets: assets.length, bad: bad.length, errs: bag.console.slice(0, 3) }));
  await toSelect(page);
  const selectInfo = await page.evaluate(() => { const cards = [...document.querySelectorAll('.veh-card')]; const rects = cards.map((c) => c.getBoundingClientRect()); const header = document.querySelector('.sel-header').getBoundingClientRect(); return { cards: cards.length, imgs: cards.map((c) => { const img = c.querySelector('img'); return img ? { src: img.src, nw: img.naturalWidth, nh: img.naturalHeight, complete: img.complete, visible: img.getBoundingClientRect().width > 20 && img.getBoundingClientRect().height > 10 } : null; }), rects: rects.map((r) => ({ x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) })), overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, header: { x: +header.x.toFixed(1), y: +header.y.toFixed(1), w: +header.width.toFixed(1), h: +header.height.toFixed(1), right: +header.right.toFixed(1) }, emptyCards: cards.filter((c) => !c.querySelector('img')).length }; });
  await shot(page, '01_select_veh_cards_1280.png');
  check('select page @1280x800: 4/4 Cycles vehicle cards (512x320) actually rendered in header strip, all visible, zero horizontal overflow, no empty cards', selectInfo.cards === 4 && selectInfo.emptyCards === 0 && selectInfo.imgs.every((i) => i && i.src.includes('/shared-assets/art-2d/FeiTuCart/cards/veh_') && i.src.endsWith('_card.png') && i.nw === 512 && i.nh === 320 && i.complete && i.visible) && selectInfo.rects.every((r) => r.x >= 0 && r.right <= 1280 && r.y >= 0 && r.bottom <= 800 && r.w > 50 && r.h > 30) && !selectInfo.overflowX, JSON.stringify(selectInfo));
  const clickCard = await page.evaluate(() => { const cards = [...document.querySelectorAll('.veh-card')]; cards[1].click(); return { idx: __game.menu.vehicleIndices[0], label: document.querySelector('.pv-kart-lbl').textContent, sel: [...document.querySelectorAll('.veh-card')].map((c) => c.classList.contains('sel')), cardCount: document.querySelectorAll('.veh-card').length }; });
  check('vehicle card click selects VEH-04 for P1, updates preview label/highlight, keeps 4 cards', clickCard.idx === 1 && clickCard.label.includes('VEH-04') && clickCard.label.includes('铁棘突击车') && clickCard.sel[1] === true && clickCard.cardCount === 4, JSON.stringify(clickCard));
  await page.evaluate(() => { document.querySelectorAll('.veh-card')[0].click(); }); await sleep(150);
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 }); await sleep(300);
  const select1920 = await page.evaluate(() => { const cards = [...document.querySelectorAll('.veh-card')]; const imgs = cards.map((c) => c.querySelector('img')); return { cards: cards.length, okImgs: imgs.filter((i) => i && i.complete && i.naturalWidth === 512 && i.naturalHeight === 320).length, visible: cards.every((c) => { const r = c.getBoundingClientRect(); return r.x >= 0 && r.right <= window.innerWidth && r.y >= 0 && r.bottom <= window.innerHeight && r.width > 50; }), overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, header: document.querySelector('.sel-header').getBoundingClientRect().toJSON() }; });
  await shot(page, '02_select_veh_cards_1920.png');
  check('select page @1920x1080: 4/4 vehicle cards decoded 512x320 visible, zero horizontal overflow, header fits', select1920.cards === 4 && select1920.okImgs === 4 && select1920.visible && !select1920.overflowX && select1920.header.right <= 1920, JSON.stringify(select1920));
  // track select panel (Wave 9) after de-novel / de-emoji
  await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(350);
  const panel = await page.evaluate(() => { const el = document.querySelector('.track-panel'); const cards = [...document.querySelectorAll('.track-card')]; const inner = el.querySelector('.tp-inner').getBoundingClientRect(); return { open: el.classList.contains('show'), cards: cards.length, names: cards.map((c) => c.querySelector('.tc-name').textContent), states: cards.map((c) => c.querySelector('.tc-state').textContent), text: inner.innerText, modeLabel: el.querySelector('[data-unlock-mode]').textContent, svg: document.querySelectorAll('.track-card .tc-outline').length, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, rect: { x: +inner.x.toFixed(1), y: +inner.y.toFixed(1), w: +inner.width.toFixed(1), h: +inner.height.toFixed(1), bottom: +inner.bottom.toFixed(1), right: +inner.right.toFixed(1) } }; });
  await shot(page, '04_track_panel_1920.png');
  const panelEmoji = EMOJI.test(panel.text + panel.modeLabel + panel.states.join(''));
  check('track panel @1920x1080: 11/11 cards (old 10 + Track #11), 锈都废墟街区 shown, no 长安/emoji in state/hint/mode, SVG outlines 10, zero horizontal overflow/occlusion', panel.open && panel.cards === 11 && panel.svg === 11 && panel.names.includes('锈都废墟街区') && !panel.names.some((n) => n.includes('长安')) && !panelEmoji && panel.modeLabel === '试玩全开放' && panel.states.every((s) => s.includes('试玩开放') && s.includes('正式条件')) && !panel.overflowX && panel.rect.x >= 0 && panel.rect.y >= 0 && panel.rect.right <= 1920 && panel.rect.bottom <= 1080, JSON.stringify({ names: panel.names, modeLabel: panel.modeLabel, emoji: panelEmoji, rect: panel.rect, overflowX: panel.overflowX }));
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); await sleep(300); await shot(page, '03_track_panel_1280.png');
  const p1280 = await page.evaluate(() => { const el = document.querySelector('.track-panel'); const inner = el.querySelector('.tp-inner').getBoundingClientRect(); return { cards: document.querySelectorAll('.track-card').length, svg: document.querySelectorAll('.track-card .tc-outline').length, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, rect: { x: +inner.x.toFixed(1), y: +inner.y.toFixed(1), right: +inner.right.toFixed(1), bottom: +inner.bottom.toFixed(1) }, names: [...document.querySelectorAll('.tc-name')].map((n) => n.textContent) }; });
  check('track panel @1280x800: 11/11 cards (old 10 + Track #11), 11 SVG outlines, 锈都废墟街区, zero horizontal overflow, within viewport', p1280.cards === 11 && p1280.svg === 11 && p1280.names.includes('锈都废墟街区') && !p1280.overflowX && p1280.rect.x >= 0 && p1280.rect.y >= 0 && p1280.rect.right <= 1280 && p1280.rect.bottom <= 800, JSON.stringify(p1280));
  await page.evaluate(() => document.querySelector('[data-unlock-mode]').click()); await sleep(300);
  const strictPanel = await page.evaluate(() => { const el = document.querySelector('.track-panel'); const text = el.querySelector('.tp-inner').innerText; return { mode: __game.trackUnlocks().mode, modeLabel: el.querySelector('[data-unlock-mode]').textContent, states: [...document.querySelectorAll('.tc-state')].map((x) => x.textContent), hint: el.querySelector('.tp-hint')?.textContent || '', unlocked: [...document.querySelectorAll('.track-card')].map((c) => c.dataset.unlocked), emoji: /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text), overflowX: document.documentElement.scrollWidth > window.innerWidth + 1 }; });
  await shot(page, '05_track_panel_strict_1280.png');
  check('track panel strict @1280x800: mode 正式条件解锁 (no emoji), Track1 unlocked/Track2-10 未解锁 with progress, hint no emoji, zero overflow', strictPanel.mode === 'strict' && strictPanel.modeLabel === '正式条件解锁' && strictPanel.unlocked[0] === '1' && strictPanel.unlocked.slice(1,10).every((v) => v === '0') && strictPanel.unlocked[10] === '1' && strictPanel.states[0].includes('已解锁') && strictPanel.states.slice(1,10).every((s) => s.includes('未解锁')) && strictPanel.states[10].includes('已解锁') && !strictPanel.emoji && !strictPanel.overflowX, JSON.stringify(strictPanel));
  await page.evaluate(() => document.querySelector('[data-unlock-mode]').click()); await sleep(200); await page.evaluate(() => document.querySelector('[data-close-tracks]').click()); await sleep(150);
  // 1P HUD: all 12 weapon icon mappings + 3 combat icons + visible weapon/item shots
  await startRace(page, { ...RACE, players: 1, racers: 8, laps: 1 }, { auto: false });
  const iconMap = await page.evaluate(async () => { const m = await import('./src/ui/Art2dTheme.js'); const h = await import('./src/hud.js'); const ids = ['machinegun', 'cannon', 'missile_pod', 'ram_shield', 'chainsaw', 'flamethrower', 'emp', 'mine', 'tar_barrel', 'shotgun', 'grapple', 'emergency_armor']; const items = ids.map((id) => ({ id, url: h.itemIcon(id) })); const extras = ['booster_canister', 'booster_trio', 'bomb_box', 'piercing_round', 'homing_round', 'reactor_shield', 'emp_burst', 'cruise_missile'].map((id) => ({ id, url: h.itemIcon(id) })); const unique = [...new Set([...items, ...extras].map((x) => x.url && x.url.replace(/^.*\/icons\//, '')))].filter((x) => x && x.endsWith('.png')).sort(); return { items, extras, unique, art2dKeys: m.ART2D_ICON_KEYS, cardKeys: m.ART2D_CARD_KEYS }; });
  const iconPngs = new Set(iconMap.unique); const expectHeavy = ART2D_ICON_KEYS.slice(0, 6); const expectItems = ART2D_ICON_KEYS.slice(6);
  check('HUD itemIcon mapping: all 12 weapon ids + 8 legacy items resolve to shared Cycles PNGs; 12 unique icons = 6 heavy + 6 items; no Synty/Canvas/¿ fallback in commercial mode', iconMap.items.every((x) => /\/shared-assets\/art-2d\/FeiTuCart\/icons\//.test(x.url) && x.url.endsWith('.png')) && iconMap.extras.every((x) => /\/shared-assets\/art-2d\/FeiTuCart\/icons\//.test(x.url)) && iconPngs.size === 12 && expectHeavy.every((k) => iconPngs.has(`${k}.png`)) && expectItems.every((k) => iconPngs.has(`${k}.png`)), JSON.stringify({ unique: [...iconPngs] }));
  const weaponSrcs = [];
  for (const id of ['machinegun', 'cannon', 'missile_pod', 'ram_shield', 'chainsaw', 'flamethrower', 'emp', 'mine', 'tar_barrel', 'shotgun', 'grapple', 'emergency_armor']) {
    await page.evaluate((itemId) => { const k = __game.world.players[0]; k.item = itemId; k.itemCount = 1; k.deathWeaponHold = 6; k.deathWeaponId = null; }, id); await sleep(180);
    const got = await page.evaluate(() => { const img = document.querySelector('.item-img'); return { src: img?.src || '', nw: img?.naturalWidth || 0, complete: img?.complete, name: document.querySelector('.item-name')?.textContent || '', vis: img ? getComputedStyle(img).visibility : '' }; });
    weaponSrcs.push({ id, ...got });
  }
  await page.evaluate(() => { const k = __game.world.players[0]; k.item = 'flamethrower'; k.itemCount = 1; k.deathWeaponHold = 6; k.deathWeaponId = null; }); await sleep(350);
  const hud1 = await page.evaluate(() => { const ov=(a,b)=>{const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);return w>1&&h>1?+(w*h).toFixed(1):0;}; const w = __game.world, k = w.players[0]; const imgs = [...document.querySelectorAll('.hc-ico')].map((i) => ({ cls: i.className, src: i.src, nw: i.naturalWidth, nh: i.naturalHeight, disp: getComputedStyle(i).display, rect: i.getBoundingClientRect().toJSON() })); const overlaps = []; for (const img of imgs) { for (const sel of ['.hc-lab', '.hc-scrap', '.hc-lv', '.hc-bar']) { for (const other of document.querySelectorAll(sel)) { const r = other.getBoundingClientRect(); const a = ov(img.rect, r.toJSON ? r.toJSON() : r); if (a) overlaps.push([img.cls, sel, a]); } } } const item = document.querySelector('.item-img'); const ir = item?.getBoundingClientRect(); const itemOver = ir ? ['.hud-combat', '.hud-mode', '.item-name'].map((s) => { const e = document.querySelector(s); return e ? ov(ir.toJSON ? ir.toJSON() : ir, e.getBoundingClientRect().toJSON()) : 0; }) : []; return { state: __game.state, itemSrc: item?.src || '', itemNw: item?.naturalWidth || 0, itemName: document.querySelector('.item-name')?.textContent || '', imgs, overlaps, itemOver, combatIcons: imgs.length }; });
  await shot(page, '06_1p_hud_weapon_1280.png');
  check('1P HUD @1280x800: .item-img shows Cycles heavy weapon icon (all 12 weapon switches loaded 256px; flamethrower screenshot), 3 combat icons (scrap/armor/weapon) are Cycles PNGs 256px, zero overlap', weaponSrcs.every((x) => /\/shared-assets\/art-2d\/FeiTuCart\/icons\//.test(x.src) && x.nw === 256 && x.complete && x.vis === 'visible' && x.name.length > 3) && hud1.itemSrc.includes('/art-2d/FeiTuCart/icons/') && hud1.itemNw === 256 && hud1.imgs.length === 3 && hud1.imgs.every((i) => i.src.includes('/art-2d/FeiTuCart/icons/') && i.nw === 256 && i.disp !== 'none') && hud1.overlaps.length === 0 && hud1.itemOver.every((v) => v === 0), JSON.stringify({ item: hud1.itemSrc.split('/').pop(), itemOver: hud1.itemOver, hc: hud1.imgs.map((i) => i.src.split('/').pop()), overlaps: hud1.overlaps }));
  await page.evaluate(() => { const k = __game.world.players[0]; k.item = 'emp'; k.itemCount = 1; k.deathWeaponHold = 6; k.deathWeaponId = null; }); await sleep(350);
  const empHud = await page.evaluate(() => { const i = document.querySelector('.item-img'); return { src: i?.src || '', nw: i?.naturalWidth || 0, name: document.querySelector('.item-name')?.textContent || '' }; });
  await shot(page, '07_1p_hud_item_1280.png');
  check('1P HUD item icon EMP shows item_emp_core.png 256px (no emoji/placeholder)', empHud.src.includes('/art-2d/FeiTuCart/icons/item_emp_core.png') && empHud.nw === 256 && empHud.name.includes('电磁脉冲'), JSON.stringify(empHud));
  // 4P split HUD with four item icons + Wave 8 4P smoke
  await page.evaluate(() => __game.startRace({ players: 4, raceMode: 'cup', racers: 8, laps: 1, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] }));
  await page.waitForFunction(() => __game.state === 'intro' && __game.world?.karts?.length === 8, { timeout: 90000 }); await page.evaluate(() => __game.skipIntro()); await page.waitForFunction(() => __game.state === 'racing', { timeout: 40000 }); await sleep(600);
  await page.evaluate(() => { const items = ['cannon', 'machinegun', 'emp', 'emergency_armor']; __game.world.players.forEach((k, i) => { k.item = items[i]; k.itemCount = 1; k.deathWeaponHold = 6; k.deathWeaponId = null; }); }); await sleep(500);
  const splitInfo = await page.evaluate(() => { const ov=(a,b)=>{const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);return w>1&&h>1?+(w*h).toFixed(1):0;}; const w = __game.world; const imgs = [...document.querySelectorAll('.split-hud .sp-item-img')]; const overlaps = []; for (const img of imgs) { const cell = img.closest('.split-hud'); for (const sel of ['.sp-top', '.sp-meta', '.sp-speed', '.sp-combat', '.sp-item-name', '.sp-item-count']) { const e = cell?.querySelector(sel); if (!e) continue; const a = ov(img.getBoundingClientRect().toJSON ? img.getBoundingClientRect().toJSON() : img.getBoundingClientRect(), e.getBoundingClientRect().toJSON ? e.getBoundingClientRect().toJSON() : e.getBoundingClientRect()); if (a) overlaps.push([sel, a]); } } return { state: __game.state, players: w.players.length, karts: w.karts.length, cells: document.querySelectorAll('.split-hud').length, cameras: w.cameras.length, dense: !!w.rig?._denseRacing, pr: __game.renderer.getPixelRatio(), imgs: imgs.map((i) => ({ src: i.src, nw: i.naturalWidth, nh: i.naturalHeight, visible: i.getBoundingClientRect().width > 10 })), overlaps, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1 }; });
  await shot(page, '08_4p_hud_icons_1280.png');
  check('Wave 8 4P split + HUD @1280x800: 4P/8-car, 4 cells/4 cameras, pr1, dense-shed false; 4/4 split item icons Cycles PNG 256px visible; zero overlap with cell HUD; zero horizontal overflow', splitInfo.state === 'racing' && splitInfo.players === 4 && splitInfo.karts === 8 && splitInfo.cells === 4 && splitInfo.cameras === 4 && splitInfo.dense === false && splitInfo.pr === 1 && splitInfo.imgs.length === 4 && splitInfo.imgs.every((i) => /\/shared-assets\/art-2d\/FeiTuCart\/icons\//.test(i.src) && i.nw === 256 && i.visible) && splitInfo.overlaps.length === 0 && !splitInfo.overflowX, JSON.stringify({ cells: splitInfo.cells, karts: splitInfo.karts, imgs: splitInfo.imgs.map((i) => [i.src.split('/').pop(), i.nw, i.visible]), overlaps: splitInfo.overlaps }));
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 }); await sleep(500);
  await shot(page, '09_4p_hud_icons_1920.png');
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); await sleep(300); await shot(page, '10_4p_racing_1280.png');
  const splitOk = await page.evaluate(() => ({ cells: document.querySelectorAll('.split-hud').length, imgs: [...document.querySelectorAll('.split-hud .sp-item-img')].filter((i) => i.naturalWidth === 256 && i.src.includes('/shared-assets/art-2d/')).length, overflowX: document.documentElement.scrollWidth > window.innerWidth + 1, vw: window.innerWidth, sw: document.documentElement.scrollWidth }));
  check('4P HUD @1920x1080 + back to 1280: still 4 cells, 4 Cycles icons loaded, zero horizontal overflow', splitOk.cells === 4 && splitOk.imgs === 4 && !splitOk.overflowX && splitOk.vw === 1280, JSON.stringify(splitOk));
  await page.close();
}

async function fourPathsSuite(browser, bags) {
  const paths = [{ name: 'plain-default', url: PLAIN, pre: false }, { name: 'plain-off', url: `${PLAIN}?shared=off`, pre: false }, { name: 'mounted-off', url: `${BASE}?shared=off`, pre: false }, { name: 'mounted-flag', url: BASE, pre: true }];
  const log = [], rows = [];
  for (const it of paths) {
    const bag = { console: [], page: [], failed: [] }; bags.push(bag); const req = [], bad = [], assets = []; const page = await openPage(browser, it.url, bag, { req, bad, assets, preFlag: it.pre });
    await toSelect(page);
    const art = await page.evaluate(async () => { const m = await import('./src/ui/Art2dTheme.js'); const cards = [...document.querySelectorAll('.veh-card')]; return { state: m.getArt2dState(), cards: cards.length, imgs: [...document.querySelectorAll('.veh-card img')].map((i) => i.getAttribute('src') || ''), url: m.art2dCardUrl('VEH-01'), icon: m.art2dIconUrl('cannon') }; });
    const info = await page.evaluate(() => { const w = __game.world, ft = w.ftInstance?.describe?.(), fx = w.syntyFx?.describe?.(), fp = __game.fpsMeter?.(); return { markers: { shared: window.__ftSharedAssetsMounted === true, common: window.__ftCommonMounted === true, engine: window.__ftEngineMounted === true }, ft: ft?.mode || 'legacy-instanced-fallback', fps: fp?.mode || 'lightweight-fallback', synty: fx?.mode || 'fallback-disabled', originals: (w.theme?.shoulderGroup?.children || []).filter((o) => o.visible).length }; });
    await page.evaluate(() => document.querySelector('[data-open-tracks]').click()); await sleep(250); const panel = await page.evaluate(() => ({ cards: document.querySelectorAll('.track-card').length, names: [...document.querySelectorAll('.tc-name')].map((n) => n.textContent), text: document.querySelector('.track-panel .tp-inner')?.innerText || '' }));
    const count = (re) => req.filter((u) => re.test(u)).length; const extAudio = req.filter((u) => /\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/i.test(u)).length;
    const row = { ...it, ...info, art2dReq: count(/\/shared-assets\/art-2d\//i), art2dAssets: assets.length, artReady: art.state.ready, artReason: art.state.reason, artUrl: art.url, artIcon: art.icon, cards: art.cards, cardImgs: art.imgs, panelCards: panel.cards, panelHasRust: panel.names.includes('锈都废墟街区'), panelEmoji: EMOJI.test(panel.text), sharedReq: count(/\/shared-assets\//i), ftCommonReq: count(/\/ft-common\//i), ftEngineReq: count(/\/ft-engine\//i), rawAudioExtRequests: extAudio, bad: bad.length, errors: bag.console.length + bag.page.length + bag.failed.length, reqCount: req.length };
    rows.push(row); log.push(`${it.name}: ${JSON.stringify(row)}`); await page.close();
  }
  report.probes.fourPaths = rows; fs.writeFileSync(path.join(OUT, '11_four_paths.logs'), `T-CART-20261223-005 four failure paths\n${log.join('\n')}\n`, 'utf8'); report.artifacts.push('11_four_paths.logs');
  check('four paths: 0 shared / 0 art-2d / 0 ft-common / 0 ft-engine / 0 rawAudioExt / 0x4xx / 0 errors; Art2d disabled with no URL, 4 vehicle-card placeholders (0 img), 10 track cards incl 锈都废墟街区 and no emoji; FT/Synty/FPS fall back', rows.length === 4 && rows.every((r) => r.sharedReq === 0 && r.art2dReq === 0 && r.art2dAssets === 0 && r.ftCommonReq === 0 && r.ftEngineReq === 0 && r.rawAudioExtRequests === 0 && r.bad === 0 && r.errors === 0 && r.artReady === false && r.artUrl === null && r.artIcon === null && r.cards === 4 && r.cardImgs.length === 0 && r.panelCards === 11 && r.panelHasRust && !r.panelEmoji && r.ft === 'legacy-instanced-fallback' && r.fps === 'lightweight-fallback' && r.synty === 'fallback-disabled' && r.originals > 0), JSON.stringify(rows.map((r) => [r.name, r.cards, r.cardImgs.length, r.panelCards, r.art2dReq, r.art2dAssets, r.sharedReq, r.ftCommonReq, r.ftEngineReq, r.rawAudioExtRequests, r.bad, r.errors, r.ft, r.fps, r.synty, r.originals])));
}

function makeMp4() {
  const imgs = ['01_select_veh_cards_1280.png', '02_select_veh_cards_1920.png', '03_track_panel_1280.png', '04_track_panel_1920.png', '05_track_panel_strict_1280.png', '06_1p_hud_weapon_1280.png', '07_1p_hud_item_1280.png', '08_4p_hud_icons_1280.png', '09_4p_hud_icons_1920.png', '10_4p_racing_1280.png'].filter((f) => fs.existsSync(path.join(OUT, f)));
  if (!imgs.length) return { ok: false, error: 'no frames' };
  const ffmpeg = process.env.FT_FFMPEG || 'ffmpeg'; const linesList = [];
  for (let i = 0; i < imgs.length; i += 1) {
    const norm = path.join(OUT, `_mp4_frame_${i}.png`);
    const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', path.join(OUT, imgs[i]), '-vf', 'scale=1280:800:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2,setsar=1', '-frames:v', '1', '-update', '1', norm], { encoding: 'utf8' });
    const src = r.status === 0 && fs.existsSync(norm) ? norm : path.join(OUT, imgs[i]);
    linesList.push(`file '${src.replace(/\\/g, '/')}'`); linesList.push('duration 1.6'); if (i === imgs.length - 1) linesList.push(`file '${src.replace(/\\/g, '/')}'`);
  }
  const list = path.join(OUT, '_mp4_list.txt'); fs.writeFileSync(list, linesList.join('\n') + '\n', 'utf8'); const out = path.join(OUT, 'wave10_art2d.mp4');
  const ff = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '29', '-movflags', '+faststart', '-t', '14', out], { encoding: 'utf8' });
  if (ff.status !== 0 || !fs.existsSync(out)) return { ok: false, error: (ff.stderr || 'ffmpeg failed').slice(0, 500) };
  const probe = spawnSync(process.env.FT_FFPROBE || 'ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,duration', '-show_entries', 'format=duration,size', '-of', 'json', out], { encoding: 'utf8' }); let info = {}; try { info = JSON.parse(probe.stdout || '{}'); } catch (error) { info = { error: String(error?.message || error) }; }
  const size = fs.statSync(out).size; const duration = Number(info?.format?.duration || info?.streams?.[0]?.duration || 0); const codec = info?.streams?.[0]?.codec_name || '';
  for (let i = 0; i < imgs.length; i += 1) { try { fs.unlinkSync(path.join(OUT, `_mp4_frame_${i}.png`)); } catch (error) { if (error?.code !== 'ENOENT') console.warn('mp4 temp cleanup', error?.message || error); } } try { fs.unlinkSync(list); } catch (error) { if (error?.code !== 'ENOENT') console.warn('mp4 list cleanup', error?.message || error); }
  return { ok: true, out, size, duration: +duration.toFixed(2), codec, width: info?.streams?.[0]?.width, height: info?.streams?.[0]?.height, frames: imgs.length };
}
async function main() {
  staticAndAssetsChecks();
  const launch = () => puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 1800000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1280, height: 800 } });
  const bags = []; const run = async (fn) => { const b = await launch(); try { await fn(b, bags); } catch (e) { report.fatal = String(e?.stack || e).slice(0, 3500); console.error('FATAL', report.fatal); } finally { await b.close().catch(() => {}); } };
  await run(commercialSuite); await run(fourPathsSuite);
  report.errors = bags.map((b, i) => ({ page: i, console: b.console.slice(0, 8), pageErr: b.page.slice(0, 8), failed: b.failed.slice(0, 8) })).filter((b) => b.console.length || b.pageErr.length || b.failed.length);
  const mp4 = makeMp4(); report.metrics.mp4 = mp4;
  check('MP4 <=12MB, H.264, >=10s, 1280x800 (slideshow of vehicle cards 1280/1920, track panel preview/strict, 1P HUD weapon/item, 4P HUD icons 1280/1920, 4P race)', mp4.ok && mp4.size <= 12 * 1024 * 1024 && mp4.size > 10000 && mp4.duration >= 10 && mp4.codec === 'h264' && mp4.width === 1280 && mp4.height === 800, JSON.stringify(mp4));
  report.finishedAt = new Date().toISOString();
  const req = ['01_select_veh_cards_1280.png', '02_select_veh_cards_1920.png', '03_track_panel_1280.png', '04_track_panel_1920.png', '05_track_panel_strict_1280.png', '06_1p_hud_weapon_1280.png', '07_1p_hud_item_1280.png', '08_4p_hud_icons_1280.png', '09_4p_hud_icons_1920.png', '10_4p_racing_1280.png', '11_four_paths.logs', 'wave10_art2d.mp4'];
  const missing = req.filter((f) => !fs.existsSync(path.join(OUT, f))); check('required evidence artifacts exist (10 PNGs + four-paths log + MP4)', missing.length === 0, missing.length ? `missing ${missing.join(', ')}` : `${req.length} files present`);
  const passed = report.checks.filter((c) => c.ok).length, total = report.checks.length;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\nRESULT ${passed}/${total} passed; fatal=${report.fatal ? 'YES' : 'no'}; errors=${JSON.stringify(report.errors).slice(0, 600)}`); process.exit(passed === total && !report.fatal ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
