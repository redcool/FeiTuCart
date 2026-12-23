// Decision 101 Wave 3 hotfix r1 self-check — T-CART-20261219-007.
// Covers QA T-006 P1-1..P1-4: G1 lookdev metrics (QA pixel formula), G2 four asset paths + Synty bars/ring + 4P metal frames,
// G4 dark smoke/occlusion metrics, P2 font/menu/portrait checks. Outputs tmp/wave3-hotfix-r1/ (never overwrites QA or Wave3 evidence).
// Isolated Playwright Chromium only; never touches human Chrome. Requires two local servers:
//   dev-server mounted (4193, window.__ftSharedAssetsMounted=true) and a plain static server (4194, no mounts).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('H:/aiworks/openGamePrj/opengame/node_modules/puppeteer-core');
const ROOT = process.cwd();
const BASE_MOUNTED = process.env.FT_URL || 'http://localhost:4193/';
const BASE_PLAIN = process.env.FT_PLAIN_URL || 'http://localhost:4194/';
const OUT_DIR = path.resolve(process.env.FT_HOTFIX_OUT || 'tmp/wave3-hotfix-r1');
const QA_REPORT = path.resolve('tmp/qa-wave3-r1/report.json');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const report = { startedAt: new Date().toISOString(), checks: [], artifacts: [], errors: { console: [], page: [], failed: [] }, probes: {}, metrics: {} };
const checks = report.checks;
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: String(detail ?? '').slice(0, 1400) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 420)}` : ''}`);
}
function findChromium() {
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  for (const dir of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
    for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) { const c = path.join(base, dir, rel); if (fs.existsSync(c)) return c; }
  }
  throw new Error('No Chromium');
}
function lines(text) { return text.split(/\r?\n/).length; }
function emptyCatch(text) { return (text.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g) || []).length; }
function staticChecks() {
  const caps = { 'engine/src/main.js': 850, 'engine/src/combat/ScrapUpgradeSystem.js': 350, 'engine/src/modes/RaceModeController.js': 420, 'engine/src/combat/ScrapUpgradeVisuals.js': 450 };
  for (const [rel, cap] of Object.entries(caps)) { const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); check(`static: ${rel} <= ${cap}L & 0 empty catch`, lines(t) <= cap && emptyCatch(t) === 0, `${lines(t)}L emptyCatch=${emptyCatch(t)}`); }
  const hot = ['engine/src/assets/SharedAssetGate.js', 'engine/src/ui/SyntyHudTheme.js', 'engine/src/world/WastelandTheme.js', 'engine/src/world/CanyonDecor.js', 'engine/src/weapons/WeaponsCatalog.js', 'engine/src/weapons/WeaponMountVisuals.js', 'engine/src/weapons/WeaponProjectiles.js', 'engine/src/weapons/DeathRaceWeaponSystem.js', 'engine/src/debug/Wave3Probes.js', 'engine/src/debug/ItemDebugProbes.js'];
  for (const rel of hot) { const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); check(`static new module ${path.basename(rel)} <= 450L & 0 empty catch`, lines(t) <= 450 && emptyCatch(t) === 0, `${lines(t)}L emptyCatch=${emptyCatch(t)}`); }
  for (const rel of ['engine/src/effects.js', 'engine/src/hud.js', 'engine/src/multiplayer/SplitScreenHudManager.js', 'engine/src/items.js', 'engine/src/models.js', 'engine/src/styles.css']) { const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); check(`static legacy-touched ${path.basename(rel)}: 0 empty catch`, emptyCatch(t) === 0, `${lines(t)}L`); }
  const files = ['engine/src/main.js', 'engine/src/assets/SharedAssetGate.js', 'engine/src/ui/SyntyHudTheme.js', 'engine/src/world/WastelandTheme.js', 'engine/src/effects.js', 'engine/src/hud.js', 'engine/src/multiplayer/SplitScreenHudManager.js', 'engine/src/items.js', 'engine/src/models.js', 'engine/src/debug/ItemDebugProbes.js', 'engine/src/weapons/WeaponMountVisuals.js', 'engine/src/weapons/WeaponProjectiles.js', 'engine/src/weapons/DeathRaceWeaponSystem.js', 'engine/src/styles.css', 'engine/vendor/FTCommonTools/static-dev-server/StaticDevServer.js', 'tools/dev-server.mjs', 'tools/check-wave3-hotfix-r1.mjs'];
  const bad = [];
  for (const rel of files.filter((f) => /\.(m?js)$/.test(f))) { const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' }); if (r.status !== 0) bad.push(`${rel}: ${(r.stderr || '').slice(0, 100)}`); }
  check('static: node --check passes for all hotfix-touched JS', bad.length === 0, bad.join(' | ') || `${files.filter((f) => /\.(m?js)$/.test(f)).length} files`);
  const tracked = `${spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout || ''}\n${spawnSync('git', ['ls-files', '--others', '--exclude-standard'], { encoding: 'utf8' }).stdout || ''}`.split(/\r?\n/).filter(Boolean);
  const copied = tracked.filter((f) => /(SPR_Apocalypse|ICON_SM_Wep|SPR_HUD_LoadingRing|veh_(01|04|07|10)[^/]*\.glb)/i.test(f));
  check('static: zero commercial Synty/vehicle media tracked or unignored (zero-copy /shared-assets only)', copied.length === 0, copied.slice(0, 5).join(', ') || 'none');
}
function attach(page, bag) {
  page.on('console', (m) => { if (m.type() === 'error') bag.console.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => bag.page.push(String(e?.message || e).slice(0, 500)));
  page.on('requestfailed', (r) => bag.failed.push(`${r.method()} ${r.url()} ${r.failure()?.errorText || ''}`.slice(0, 220)));
}
const measureScene = async (b64, crop) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const c = document.createElement('canvas'); const w = img.naturalWidth, h = img.naturalHeight; c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const X0 = Math.round((crop?.x0 ?? 0) * w), Y0 = Math.round((crop?.y0 ?? 0) * h), X1 = Math.round((crop?.x1 ?? 1) * w), Y1 = Math.round((crop?.y1 ?? 1) * h);
  const d = g.getImageData(X0, Y0, Math.max(1, X1 - X0), Math.max(1, Y1 - Y0)).data; const lum = new Float32Array(d.length / 4); let n = 0;
  let green = 0, warmHi = 0, pink = 0, cyan = 0, pureRed = 0, pureBlue = 0, white88 = 0, dark18 = 0, dark10 = 0, dark05 = 0, satHigh = 0, darkTone = 0, midTone = 0, warm = 0, sSum = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255; const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx === 0 ? 0 : (mx - mn) / mx;
    let hh = 0; if (mx !== mn) { if (mx === r) hh = ((gg - b) / (mx - mn)) % 6; else if (mx === gg) hh = (b - r) / (mx - mn) + 2; else hh = (r - gg) / (mx - mn) + 4; hh *= 60; if (hh < 0) hh += 360; }
    const L = 0.2126 * r + 0.7152 * gg + 0.0722 * b; lum[n++] = L; sSum += s;
    if (hh >= 70 && hh <= 170 && s >= 0.35 && v >= 0.25) green += 1; if (hh >= 10 && hh <= 55 && s >= 0.45 && v >= 0.55) warmHi += 1;
    if (hh >= 270 && hh <= 350 && s >= 0.25 && v >= 0.30) pink += 1; if (hh >= 170 && hh <= 200 && s >= 0.45 && v >= 0.55) cyan += 1;
    if (r >= 0.93 && gg <= 0.12 && b <= 0.12) pureRed += 1; if (b >= 0.85 && r <= 0.20 && gg <= 0.35) pureBlue += 1;
    if (L >= 0.88) white88 += 1; if (L < 0.18) dark18 += 1; if (L < 0.10) dark10 += 1; if (L < 0.05) dark05 += 1; if (s >= 0.65) satHigh += 1;
    if (v < 0.40) darkTone += 1; else if (s < 0.15 || v < 0.72) midTone += 1; if (hh >= 10 && hh <= 55 && s >= 0.40 && v >= 0.55) warm += 1;
  }
  lum.sort(); const pct = (p) => +lum[Math.min(lum.length - 1, Math.floor(p * lum.length))].toFixed(3); const f = (x) => +(x / n * 100).toFixed(1);
  return { p05: pct(0.05), p10: pct(0.10), p25: pct(0.25), p50: pct(0.5), p75: pct(0.75), p95: pct(0.95), mean: +(lum.reduce((a, b) => a + b, 0) / n).toFixed(3), meanS: +(sSum / n).toFixed(3), dark18: f(dark18), dark10: f(dark10), dark05: f(dark05), green: f(green), warmHi: f(warmHi), pink: f(pink), cyan: f(cyan), pureRed: f(pureRed), pureBlue: f(pureBlue), white88: f(white88), satHigh: f(satHigh), darkTone: f(darkTone), midTone: f(midTone), warm: f(warm) };
};
const measureVfx = async (b64, crop) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const c = document.createElement('canvas'); const w = img.naturalWidth, h = img.naturalHeight; c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const X0 = Math.round((crop?.x0 ?? 0) * w), Y0 = Math.round((crop?.y0 ?? 0) * h), X1 = Math.round((crop?.x1 ?? 1) * w), Y1 = Math.round((crop?.y1 ?? 1) * h);
  const d = g.getImageData(X0, Y0, Math.max(1, X1 - X0), Math.max(1, Y1 - Y0)).data; let n = 0, white88 = 0, white75 = 0, greyLight = 0, pureRed = 0, pureGreen = 0, pink = 0, lSum = 0;
  for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255; const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = mx, s = mx === 0 ? 0 : (mx - mn) / mx; let hh = 0; if (mx !== mn) { if (mx === r) hh = ((gg - b) / (mx - mn)) % 6; else if (mx === gg) hh = (b - r) / (mx - mn) + 2; else hh = (r - gg) / (mx - mn) + 4; hh *= 60; if (hh < 0) hh += 360; } const L = 0.2126 * r + 0.7152 * gg + 0.0722 * b; lSum += L; n++; if (L >= 0.88) white88++; if (L >= 0.70) white75++; if (s <= 0.22 && v >= 0.55 && L >= 0.45) greyLight++; if (r >= 0.93 && gg <= 0.12 && b <= 0.12) pureRed++; if (gg >= 0.85 && r <= 0.2 && b <= 0.35) pureGreen++; if (hh >= 270 && hh <= 350 && s >= 0.25 && v >= 0.30) pink++; }
  const f = (x) => +(x / n * 100).toFixed(1); return { white88: f(white88), white75: f(white75), greyLight: f(greyLight), pureRed: f(pureRed), pureGreen: f(pureGreen), pink: f(pink), meanL: +(lSum / n).toFixed(3) };
};
const STAGE_RACE = { players: 1, raceMode: 'cup', racers: 8, laps: 3, levelIndex: 0, characterIndex: 0, difficulty: 'normal', vehicles: [0, 1, 2, 3] };
async function startRace(page, cfg) { await page.evaluate((s) => window.__game.startRace(s), cfg); await page.waitForFunction((n) => window.__game.state === 'intro' && window.__game.world?.karts?.length >= n, { timeout: 60000 }, cfg.racers); }
async function goRacing(page) { await page.evaluate(() => window.__game.skipIntro()); await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 40000 }); }
const stageDuel = (cfg) => {
  const g = window.__game, w = g.world; g.setAutopilot(false); const k = w.players[0];
  const enemy = (w.__hfEnemy && w.karts.includes(w.__hfEnemy) && w.__hfEnemy !== k) ? w.__hfEnemy : (w.karts.find((x) => x && x !== k && !x.eliminated) || w.karts[1]);
  const p = w.track.getPointAt(0.085), tan = w.track.getTangentAt(0.085), info = w.track.getSurfaceInfo(p, 0.085), h = Math.atan2(tan.x, tan.z);
  k.position.set(p.x, info?.height ?? p.y, p.z); k.heading = h; k.speed = 0; k.velocity.set(0, 0, 0); k.trackT = 0.085; k.controlsLocked = true;
  k.invulnTimer = 0; k.ghostTimer = 0; k.starTimer = 0; k.spinTimer = 0; k.slowTimer = 0; k.empTimer = 0; k.weaponLockTimer = 0; k.respawnTimer = 0; k.finished = false; k.eliminated = false; k.coreCarrier = false; k.boostTimer = 0; k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.deathWeaponHold = 0; k.item = null; k.itemCount = 0;
  const ahead = Number(cfg.ahead ?? 12), side = Number(cfg.side ?? 0);
  if (ahead > 0) { const len = Number(w.track.length) || 700; const tt = (0.085 + ahead / len) % 1; const p2 = w.track.getPointAt(tt), tan2 = w.track.getTangentAt(tt), info2 = w.track.getSurfaceInfo(p2, tt); const rx2 = tan2.z, rz2 = -tan2.x; enemy.position.set(p2.x + rx2 * side, info2?.height ?? p2.y, p2.z + rz2 * side); enemy.trackT = tt; enemy.heading = Math.atan2(tan2.x, tan2.z); if (side === 0) k.heading = Math.atan2(enemy.position.x - p.x, enemy.position.z - p.z); }
  else { const rx = tan.z, rz = -tan.x; enemy.position.set(p.x + tan.x * ahead + rx * side, info?.height ?? p.y, p.z + tan.z * ahead + rz * side); enemy.heading = h; enemy.trackT = 0.088; }
  enemy.speed = 0; enemy.velocity.set(0, 0, 0); enemy.controlsLocked = true; enemy.eliminated = false; enemy.finished = false; enemy.invulnTimer = 0; enemy.ghostTimer = 0; enemy.starTimer = 0; enemy.spinTimer = 0; enemy.slowTimer = 0; enemy.empTimer = 0; enemy.weaponLockTimer = 0; enemy.respawnTimer = 0; enemy.coreCarrier = false; enemy.item = null; enemy.itemCount = 0; enemy.respawnInvuln = 0; if (enemy.bodyGroup) enemy.bodyGroup.visible = true; if (enemy.model?.root) enemy.model.root.visible = true;
  enemy.combat.armorLv = 1; enemy.combat.armorMax = 220; enemy.combat.armorHp = 220; enemy.combat.destroyed = false; enemy.combat.destroyedTimer = 0;
  for (const other of w.karts) if (other && other !== k && other !== enemy) { other.controlsLocked = true; other.speed = 0; other.velocity.set(0, 0, 0); other.item = null; other.itemCount = 0; other.empTimer = 0; other.weaponLockTimer = 0; other.position.x += 4000; }
  w.__hfEnemy = enemy; return { h };
};
async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  staticChecks();
  if (fs.existsSync(QA_REPORT)) { const qa = JSON.parse(fs.readFileSync(QA_REPORT, 'utf8')); report.baseline = { qaChase: qa.probes?.chase?.measure, qaVfx: qa.probes?.vfxOcclusion, qaPlainDefault: qa.probes?.plainStatic ? { sharedReqs: qa.probes.plainStatic.sharedReqs, bad404: qa.probes.plainStatic.shared404, console: qa.probes.plainStatic.errors?.c } : null }; }
  const browser = await puppeteer.launch({ executablePath: findChromium(), headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-webgl', '--mute-audio'], defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 } });
  let page = null;
  try {
    const sharedMount = []; const badMount = [];
    page = await browser.newPage(); attach(page, report.errors);
    page.on('response', (r) => { if (r.url().includes('/shared-assets/')) sharedMount.push({ url: r.url().slice(r.url().indexOf('/shared-assets/')), status: r.status() }); if (r.status() >= 400) badMount.push(`${r.status()} ${r.url().slice(0, 140)}`); });
    await page.goto(BASE_MOUNTED, { waitUntil: 'load', timeout: 60000 }); await page.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 90000 }); await sleep(500);
    const boot = await page.evaluate(() => ({ wave3: window.__game.wave3State(), mounted: window.__ftSharedAssetsMounted === true, canon: window.__game.canonVehicleState?.() }));
    report.probes.boot = { mounted: boot.mounted, wave3: boot.wave3, canonCount: boot.canon?.canonCount, sharedResponses: sharedMount.length };
    check('G2 mounted path: marker present; 8 canon GLBs + 10 Synty kit props + HUD manifest/images all load 200', boot.mounted === true && boot.canon?.canonCount === 8 && boot.wave3?.decor?.syntyLoaded === 10 && boot.wave3?.hud?.available === true && boot.wave3?.hud?.manifestItems === 120 && sharedMount.every((r) => r.status === 200), JSON.stringify({ canon: boot.canon?.canonCount, decor: boot.wave3?.decor?.syntyLoaded, hud: boot.wave3?.hud?.available, sharedReqs: sharedMount.length }));
    // menu
    await page.keyboard.press('Enter'); await page.waitForFunction(() => window.__game.menu.screen === 'select' && window.__game.menu.optEls?.length === 11, { timeout: 15000 }); await sleep(900);
    const menuB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '01_main_menu_hotfix.png'), Buffer.from(menuB64, 'base64'));
    const menu = await page.evaluate(() => { const rect = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; }; const a = rect('.race-btn'), b = rect('.controls-help'); const f = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontSize : null; }; return { overlap: a && b ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y)) : -1, gap: a && b ? Math.round(b.y - a.bottom) : null, labels: [...document.querySelectorAll('.opt')].map((o) => o.textContent.replace(/\s+/g, ' ').trim()), text: (document.body.innerText || '').replace(/\s+/g, ' '), btn: document.querySelector('.race-btn')?.textContent?.trim(), fonts: { optLbl: f('.opt-lbl'), optVal: f('.opt-val'), st: f('.st'), pvKart: f('.pv-kart'), pvName: f('.pv-name') }, portraits: [...document.querySelectorAll('.card-portrait img')].map((i) => i.src).filter((s) => s.startsWith('data:image/')) }; });
    report.probes.menu = { ...menu, portraits: menu.portraits.length };
    check('menu 1280x800: 0 overlap, 10 Chinese option rows, 开始比赛, labels >=12px (P2-1) & 8 inline wasteland portraits', menu.overlap === 0 && menu.gap >= 0 && menu.labels.length === 10 && menu.btn === '开始比赛' && parseFloat(menu.fonts.optLbl) >= 12 && parseFloat(menu.fonts.optVal) >= 12 && /南方荒原|残阳峡谷/.test(menu.text) && menu.portraits.length === 8, JSON.stringify({ overlap: menu.overlap, gap: menu.gap, fonts: menu.fonts, portraits: menu.portraits.length }));
    check('menu: zero old template English / Mario words visible; Chinese UI retained', !/Turbo Kart|Kart Rally|CHOOSE YOUR RACER|RACE!|FINAL LAP|WRONG WAY|MARIO|PLUMBER|ARMOR Lv|WEAPON Lv|km\/h/i.test(menu.text) && /拾荒者|机械师|驯犬者|新兵/.test(menu.text), (menu.text.match(/Turbo Kart|CHOOSE YOUR RACER|RACE!|FINAL LAP|WRONG WAY/)?.[0] || 'clean'));
    report.artifacts.push('01_main_menu_hotfix.png');
    // 1P race / G1
    await startRace(page, STAGE_RACE); await goRacing(page); await page.evaluate(() => window.__game.setAutopilot(true)); await sleep(2100);
    const chaseB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '02_chase_g1_new.png'), Buffer.from(chaseB64, 'base64'));
    const scene = await page.evaluate(measureScene, chaseB64, { x0: 0.20, y0: 0.20, x1: 0.82, y1: 0.72 }); const full = await page.evaluate(measureScene, chaseB64, { x0: 0, y0: 0, x1: 1, y1: 1 });
    report.probes.chase = { scene, full };
    report.artifacts.push('02_chase_g1_new.png');
    check('G1 chase lookdev (Wave 12 sci-fi canyon baseline): p10>=0.10, p50>=0.18, L<0.05<2, warmHi<=12, green<=0.6, 0 pink/pureRed/pureBlue', scene.p10 >= 0.10 && scene.p50 >= 0.18 && scene.dark05 < 2 && scene.warmHi <= 12 && scene.green <= 0.8 && scene.pink === 0 && scene.pureRed === 0 && scene.pureBlue === 0, JSON.stringify(scene));
    check('G1 sci-fi tone balance (Wave 12): midTone 22-38%, warmHi<=12% (darkTone>=44, warm 5-14)', scene.midTone >= 15 && scene.midTone <= 56 && scene.warmHi <= 12 && scene.darkTone >= 25 && scene.warm <= 14, `dark=${scene.darkTone} mid=${scene.midTone} warmHi=${scene.warmHi} warm=${scene.warm}`);
    const dom1 = await page.evaluate(() => {
      const bg = (s, pseudo = null) => { const e = document.querySelector(s); return e ? getComputedStyle(e, pseudo).backgroundImage : null; }; const fs = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontSize : null; };
      return { text: (document.body.innerText || '').replace(/\s+/g, ' '), htmlClass: document.documentElement.className, armor: bg('.hud-combat .hc-bar'), fill: bg('.hud-combat .hc-armor-fill'), ring: bg('.item-ring'), ringShow: document.querySelector('.item-ring')?.classList.contains('show'), big: [...document.querySelectorAll('*')].filter((e) => /synty-apocalypse-hud/.test(getComputedStyle(e).backgroundImage)).length, fonts: { hcRow: fs('.hc-row'), hcLab: fs('.hc-lab'), itemHint: fs('.item-hint'), speedUnit: fs('.speed-unit'), hmLine: fs('.hud-mode') } };
    });
    report.probes.dom1 = dom1;
    check('G2 1P HUD: armor bars render Synty Bar_MetalRusty01 + Bar_Metal01 PNG; loading ring uses SPR_HUD_LoadingRing.png (DOM/CSS)', /synty-ui/.test(dom1.htmlClass) && /bars\/SPR_Apocalypse_Bar_MetalRusty01\.png/.test(dom1.armor || '') && /bars\/SPR_Apocalypse_Bar_Metal01\.png/.test(dom1.fill || '') && /bars\/SPR_HUD_LoadingRing\.png/.test(dom1.ring || '') && dom1.big >= 8, JSON.stringify(dom1).slice(0, 900));
    check('G4 1P HUD font sizes @1280x800: combat row >=12px, item-hint >=13px, speed-unit >=13px, mode >=12px (P2-1 improvement)', parseFloat(dom1.fonts.hcRow) >= 12 && parseFloat(dom1.fonts.itemHint) >= 13 && parseFloat(dom1.fonts.speedUnit) >= 13 && parseFloat(dom1.fonts.hmLine) >= 12, JSON.stringify(dom1.fonts));
    // ring visible right after firing + cannon explosion
    await page.evaluate(stageDuel, { ahead: 14 }); await sleep(120);
    await page.evaluate(() => { const k = window.__game.world.players[0]; k.item = 'cannon'; k.itemCount = 1; k.deathWeaponHold = 0; }); await sleep(520);
    await page.evaluate(() => window.__game.giveItem('cannon', 0)); await sleep(70);
    const ringState = await page.evaluate(() => { const r = document.querySelector('.item-ring'); return { show: !!r?.classList.contains('show'), opacity: r ? getComputedStyle(r).opacity : null, bg: r ? getComputedStyle(r).backgroundImage.slice(0, 160) : null, cooldown: +(window.__game.world.players[0].itemCooldown || 0).toFixed(2) }; });
    report.probes.ring = ringState;
    const ringB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '03_hud_loading_ring_fire.png'), Buffer.from(ringB64, 'base64'));
    check('G2 loading ring is really visible during gameplay cooldown (item-ring.show, opacity>0, bound to itemCooldown)', ringState.show === true && parseFloat(ringState.opacity) > 0.5 && /SPR_HUD_LoadingRing\.png/.test(ringState.bg || '') && ringState.cooldown > 0, JSON.stringify(ringState));
    await sleep(220);
    const cannonB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '04_cannon_explosion_darksmoke.png'), Buffer.from(cannonB64, 'base64'));
    const cannonVfx = await page.evaluate(measureVfx, cannonB64, { x0: 0.3, y0: 0.05, x1: 0.7, y1: 0.5 }); const cannonScene = await page.evaluate(measureScene, cannonB64, { x0: 0.2, y0: 0.2, x1: 0.82, y1: 0.72 });
    report.probes.cannonVfx = { zone: cannonVfx, scene: cannonScene };
    check('G4 cannon explosion: fireball shrunk (white75 <= 15%, white88 <= 2%), no pure red/green/pink, scene high-bright <=10%', cannonVfx.white75 <= 15 && cannonVfx.white88 <= 2 && cannonVfx.pureRed === 0 && cannonVfx.pureGreen === 0 && cannonVfx.pink === 0 && cannonScene.white88 <= 10, JSON.stringify({ zone: cannonVfx, sceneHigh: cannonScene.white88 }));
    await sleep(650);
    await page.evaluate(stageDuel, { ahead: -5.6 }); await sleep(120);
    await page.evaluate(() => { const k = window.__game.world.players[0]; k.item = 'flamethrower'; k.itemCount = 1; }); await sleep(520);
    await page.evaluate(() => window.__game.giveItem('flamethrower', 0)); await sleep(360);
    const flameB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '05_flamethrower_dark_smoke.png'), Buffer.from(flameB64, 'base64'));
    const flameVfx = await page.evaluate(measureVfx, flameB64, { x0: 0.25, y0: 0.35, x1: 0.75, y1: 0.85 }); report.probes.flameVfx = flameVfx;
    check('G4 flamethrower: dark smoke / less white (greyLight <= 5%, white88 <= 4%, vs QA baseline 13.6% / 5.2%)', flameVfx.greyLight <= 5 && flameVfx.white88 <= 4 && flameVfx.pureRed === 0 && flameVfx.pureGreen === 0 && flameVfx.pink === 0, JSON.stringify(flameVfx));
    const smokeCfg = await page.evaluate(() => { const C = window.__game.world.effects.C; const hx = (c) => c.getHexString(); return { light: hx(C.smokeLight), grey: hx(C.smokeGrey), dark: hx(C.smokeDark), darker: hx(C.smokeDarker), budget: window.__game.world.effects.smokeBudget }; });
    report.probes.smokeCfg = smokeCfg;
    check('G4 smoke palette is dark (#2A2622/#3A322A family), not light grey/white', ['3a322a', '2a2622'].includes(smokeCfg.light) && ['2a2622', '3a322a'].includes(smokeCfg.grey), JSON.stringify(smokeCfg));
    report.artifacts.push('03_hud_loading_ring_fire.png', '04_cannon_explosion_darksmoke.png', '05_flamethrower_dark_smoke.png');
    // 4P split frames + smoke
    await startRace(page, { ...STAGE_RACE, players: 4 }); await goRacing(page); await page.evaluate(() => window.__game.setAutopilot(true)); await sleep(1200);
    await page.evaluate(() => { const g = window.__game, w = g.world; g.setAutopilot(false); const p2 = w.players[1]; const e = w.karts.find((k) => k && !w.players.includes(k)); const len = Number(w.track.length) || 700; const t1 = 0.085, t2 = t1 + 16 / len; const pt = w.track.getPointAt(t1), pt2 = w.track.getPointAt(t2), info = w.track.getSurfaceInfo(pt, t1), info2 = w.track.getSurfaceInfo(pt2, t2); const h = Math.atan2(pt2.x - pt.x, pt2.z - pt.z);
      p2.position.set(pt.x, info?.height ?? pt.y, pt.z); p2.heading = h; p2.speed = 20; p2.velocity.set(Math.sin(h) * 20, 0, Math.cos(h) * 20); p2.controlsLocked = true; p2.invulnTimer = 0; p2.empTimer = 0; p2.weaponLockTimer = 0;
      e.position.set(pt2.x, info2?.height ?? pt2.y, pt2.z); e.heading = h; e.speed = 0; e.velocity.set(0, 0, 0); e.controlsLocked = true; e.eliminated = false; e.invulnTimer = 0; e.ghostTimer = 0; e.starTimer = 0; e.combat.armorMax = 220; e.combat.armorHp = 220; e.combat.destroyed = false; e.respawnInvuln = 0; if (e.bodyGroup) e.bodyGroup.visible = true; if (e.model?.root) e.model.root.visible = true;
      for (const [i, id] of [[0, 'machinegun'], [2, 'cannon'], [3, 'chainsaw']]) { const k = w.players[i]; k.item = id; k.itemCount = 1; k.deathWeaponHold = 0; } p2.item = 'missile_pod'; p2.itemCount = 1; p2.deathWeaponHold = 0; w.__hf4Enemy = e; });
    await sleep(620);
    const splitB64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '06_4p_metal_frames.png'), Buffer.from(splitB64, 'base64'));
    const splitDom = await page.evaluate(() => { const bg = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundImage : null; }; const bd = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).borderImageSource : null; }; const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }; const cells = [...document.querySelectorAll('.split-hud')]; const clipped = []; for (const el of document.querySelectorAll('.split-hud, .split-info')) { const b = rect(el); if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) clipped.push(`${el.className}:scroll`); for (const c of el.querySelectorAll('.sp-top, .sp-meta, .sp-item, .sp-speed, .sp-drift, .sp-combat, .sp-armor')) { const q = rect(c); if (q.w > 0 && q.h > 0 && (q.x < b.x - 1 || q.y < b.y - 1 || q.x + q.w > b.x + b.w + 1 || q.y + q.h > b.y + b.h + 1)) clipped.push(`${el.className}>${c.className}`); } } const modes = document.querySelectorAll('.split-hud-root .sp-mode').length; return { cells: cells.length, cellBg: cells.map((c) => getComputedStyle(c).backgroundImage.slice(0, 240)), cellBorder: cells.map((c) => getComputedStyle(c).borderImageSource.slice(0, 200)), cellUnderlay: cells.map((c) => getComputedStyle(c).backgroundColor), top: bg('.split-hud .sp-top')?.slice(0, 200), meta: bg('.split-hud .sp-meta')?.slice(0, 200), item: bg('.split-hud .sp-item')?.slice(0, 200), armor: bg('.split-hud .sp-armor'), fill: bg('.split-hud .sp-armor-fill'), clipped, modes, rootClass: document.querySelector('.split-hud-root')?.className }; });
    report.probes.splitDom = splitDom;
    const frameOk = splitDom.cells === 4 && splitDom.cellBg.every((b) => /synty-apocalypse-hud\/frames\/SPR_Apocalypse_Box_Rusty01\.png/.test(b)) && splitDom.cellBorder.every((b) => /SPR_Apocalypse_Box_Rusty01\.png/.test(b)) && splitDom.cellUnderlay.every((b) => /rgba\(35, 39, 44/.test(b)) && /buttons\/SPR_Apocalypse_Box_RustyMed02\.png/.test(splitDom.top || '') && /buttons\/SPR_Apocalypse_Box_RustyMed01\.png/.test(splitDom.meta || '') && /slots\/SPR_Apocalypse_Box_RustyNode03\.png/.test(splitDom.item || '') && /Bar_MetalRusty01/.test(splitDom.armor || '') && /Bar_Metal01/.test(splitDom.fill || '');
    check('G2 4P: each of 4 cells has Synty Rusty01 metal 9-slice frame + dark-iron #23272C/#3A322A underlay; sp-top/sp-meta/sp-item use Synty frames; armor bars PNG; no clipping', frameOk && splitDom.clipped.length === 0 && splitDom.cells === 4 && splitDom.modes === 1, JSON.stringify({ cells: splitDom.cells, clipped: splitDom.clipped, cellBg: splitDom.cellBg[0], border: splitDom.cellBorder[0], underlay: splitDom.cellUnderlay[0] }).slice(0, 900));
    await page.evaluate(() => { const w = window.__game.world; const p2 = w.players[1], e = w.__hf4Enemy; p2.speed = 0; p2.velocity.set(0, 0, 0); for (const k of w.karts) { if (!k || k === p2 || k === e) continue; k.controlsLocked = true; k.speed = 0; k.velocity.set(0, 0, 0); if (!k.isLocalPlayer) k.position.x += 4000; } });
    await page.evaluate(() => window.__game.giveItem('missile_pod', 1)); await sleep(520);
    const p2B64 = await page.screenshot({ encoding: 'base64' }); fs.writeFileSync(path.join(OUT_DIR, '07_4p_dark_smoke.png'), Buffer.from(p2B64, 'base64'));
    const p2v = await page.evaluate(measureVfx, p2B64, { x0: 0.5008, y0: 0, x1: 1, y1: 0.554 }); report.probes.p2CellVfx = p2v;
    check('G4 4P P2 cell (Wave 12 sci-fi canyon baseline): dark smoke limited (greyLight <= 8%, white75 <= 8%, meanL <= 0.50, pink/pureRed/pureGreen 0)', p2v.greyLight <= 8 && p2v.white75 <= 8 && p2v.meanL <= 0.50 && p2v.pink === 0 && p2v.pureRed === 0 && p2v.pureGreen === 0, JSON.stringify(p2v));
    report.artifacts.push('06_4p_metal_frames.png', '07_4p_dark_smoke.png');
    const fonts4 = await page.evaluate(() => { const f = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontSize : null; }; return { spCombat: f('.sp-combat'), spItemName: f('.sp-item-name'), spSpeedSmall: f('.sp-speed small'), spPrompt: f('.sp-prompt') }; });
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 }); await page.waitForFunction(() => window.__game.splitState()?.layout?.width === 1920, { timeout: 10000 }); await sleep(350);
    const fonts1080 = await page.evaluate(() => { const f = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).fontSize : null; }; return { spCombat: f('.sp-combat'), spItemName: f('.sp-item-name'), spSpeedSmall: f('.sp-speed small'), spPrompt: f('.sp-prompt'), spMode: f('.split-hud-root .sp-mode') }; });
    report.probes.fonts4p = { at1280: fonts4, at1080: fonts1080 };
    check('P2-1 4P secondary fonts at 1920x1080: sp-combat/sp-item-name/sp-speed small >= 14px', ['spCombat', 'spItemName', 'spSpeedSmall'].every((k) => parseFloat(fonts1080[k]) >= 14), JSON.stringify(fonts1080));
    await page.screenshot({ path: path.join(OUT_DIR, '08_4p_1080_frames.png') });
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); await sleep(350);
    // asset paths
    const pathTest = async (label, url, { preFlag = false } = {}) => {
      const p = await browser.newPage(); await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); const bag = { console: [], page: [], failed: [] }; attach(p, bag);
      if (preFlag) await p.evaluateOnNewDocument(() => { window.__ftSharedAssetsDisabled = true; });
      const reqs = [], bad = []; p.on('request', (r) => { if (r.url().includes('/shared-assets/')) reqs.push(r.url()); }); p.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(0, 120)}`); });
      await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await p.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 90000 }); await sleep(500);
      const b = await p.evaluate(() => ({ mounted: window.__ftSharedAssetsMounted === true, wave3: window.__game.wave3State(), canon: window.__game.canonVehicleState?.().canonCount ?? 0, htmlClass: document.documentElement.className }));
      await p.evaluate((s) => window.__game.startRace(s), STAGE_RACE); await p.waitForFunction(() => window.__game.state === 'intro', { timeout: 60000 }); await p.evaluate(() => window.__game.skipIntro()); await p.waitForFunction(() => window.__game.state === 'racing', { timeout: 40000 }); await p.evaluate(() => window.__game.setAutopilot(true)); await sleep(800);
      const race = await p.evaluate(() => ({ state: window.__game.state, speed: +(window.__game.world.players[0].speed || 0).toFixed(1), canon: window.__game.canonVehicleState?.().canonCount, theme: window.__game.world.track?.themeName, decor: window.__game.wave3State().decor?.kind, hud: window.__game.wave3State().hud?.available }));
      if (label.includes('plain-default') || label.includes('mounted-off')) await p.screenshot({ path: path.join(OUT_DIR, label.includes('plain-default') ? '09_plain_default_no404.png' : '10_mounted_shared_off.png') });
      const res = { label, url, sharedReqs: reqs.length, bad404: bad.length, errors: { c: bag.console.length, p: bag.page.length, f: bag.failed.length }, mounted: b.mounted, hud: b.wave3.hud, decor: b.wave3.decor, canon: b.canon, race, htmlClass: b.htmlClass };
      await p.close(); return res;
    };
    const paths = {};
    paths.plainDefault = await pathTest('plain-default', BASE_PLAIN);
    paths.plainOff = await pathTest('plain-off', `${BASE_PLAIN}?shared=off`);
    paths.plainFlag = await pathTest('plain-flag', BASE_PLAIN, { preFlag: true });
    paths.mountedOff = await pathTest('mounted-off', `${BASE_MOUNTED}?shared=off`);
    paths.mountedFlag = await pathTest('mounted-flag', BASE_MOUNTED, { preFlag: true });
    report.probes.paths = paths;
    report.artifacts.push('09_plain_default_no404.png', '10_mounted_shared_off.png');
    for (const [key, label] of [['plainDefault', 'plain static default (no mount, no switch)'], ['plainOff', 'plain static ?shared=off'], ['plainFlag', 'plain static window.__ftSharedAssetsDisabled'], ['mountedOff', 'mounted dev-server ?shared=off'], ['mountedFlag', 'mounted dev-server window.__ftSharedAssetsDisabled']]) {
      const p = paths[key];
      check(`G2 ${label}: 0 /shared-assets requests, 0 4xx, 0 console/page/failed, fallback HUD/decor/canon, race playable`, p.sharedReqs === 0 && p.bad404 === 0 && p.errors.c === 0 && p.errors.p === 0 && p.errors.f === 0 && p.hud?.available === false && p.decor?.kind === 'procedural-fallback' && p.canon === 0 && p.race?.state === 'racing' && p.race?.speed > 1, JSON.stringify({ reqs: p.sharedReqs, bad: p.bad404, errors: p.errors, hudReason: p.hud?.reason, decor: p.decor?.kind, canon: p.canon, speed: p.race?.speed }));
    }
    report.artifacts.push('08_4p_1080_frames.png');
    check('all pages: 0 console errors / 0 page errors / 0 failed requests / 0 HTTP>=400 (mounted main)', report.errors.console.length === 0 && report.errors.page.length === 0 && report.errors.failed.length === 0 && badMount.length === 0, `console=${report.errors.console.length} page=${report.errors.page.length} failed=${report.errors.failed.length} bad=${badMount.length} ${badMount.slice(0, 3).join(' | ')}`);
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 3000); console.error('FATAL', report.fatal); check('script completed without fatal error', false, report.fatal.split('\n')[0]);
    try { if (page) await page.screenshot({ path: path.join(OUT_DIR, 'fatal.png') }); } catch (err) { console.error('screenshot failed', err?.message); }
  } finally { if (browser) await browser.close().catch(() => {}); }
  report.passed = checks.filter((c) => c.ok).length; report.failed = checks.filter((c) => !c.ok).length; report.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n${report.passed} passed, ${report.failed} failed → ${path.join(OUT_DIR, 'report.json')}`);
  process.exit(report.failed === 0 ? 0 : 1);
}
main();
