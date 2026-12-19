#!/usr/bin/env node
// T-CART-20261218-005 self-check: Decision 90 Wave 1 (in-race scrap upgrades, 1x/2x/4x tracks,
// five race modes, Phase 1 P2 leftovers) + screenshots + <=12MB H.264 MP4.
// Uses an isolated headless Chromium (temporary profile). Never touches the human's Chrome.
// Requires the local static server: node tools/dev-server.mjs (port 4190).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(projectRoot, 'tmp', 'decision90-w1-selfcheck');
const FRAME_DIR = path.join(OUT_DIR, 'frames');
const GAME_URL = process.env.FT_GAME_URL || 'http://localhost:4190/';
const FFMPEG = process.env.FT_FFMPEG || 'H:/Program Files/ffmpeg/bin/ffmpeg.exe';
const FFPROBE = process.env.FT_FFPROBE || 'H:/Program Files/ffmpeg/bin/ffprobe.exe';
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
  if (process.env.FT_CHROMIUM && fs.existsSync(process.env.FT_CHROMIUM)) return process.env.FT_CHROMIUM;
  const base = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  if (fs.existsSync(base)) {
    for (const dir of fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
      for (const rel of ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']) {
        const candidate = path.join(base, dir, rel);
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error('No isolated Chromium executable found (set FT_CHROMIUM).');
}

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: String(detail).slice(0, 600) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 300)}` : ''}`);
}

function staticChecks() {
  const limits = {
    'engine/src/combat/ScrapUpgradeSystem.js': 350,
    'engine/src/modes/AdaptiveTrackScaler.js': 250,
    'engine/src/modes/RaceModeController.js': 420,
    'engine/src/debug/GameDebugBridge.js': 300,
    'engine/src/main.js': 825,
    'engine/src/combat/ScrapUpgradeVisuals.js': 450,
    'engine/src/modes/EscapeStormSystem.js': 450,
    'engine/src/modes/SurvivalHazardSystem.js': 450,
    'engine/src/modes/CoreCarrierSystem.js': 450,
    'engine/src/debug/ItemDebugProbes.js': 450,
    'engine/src/debug/Decision90Probes.js': 450,
  };
  for (const [rel, limit] of Object.entries(limits)) {
    const text = fs.readFileSync(path.join(projectRoot, rel), 'utf8');
    const lines = text.split(/\r?\n/).length;
    const emptyCatch = [...text.matchAll(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g)].length;
    check(`${path.basename(rel)} <= ${limit}L & 0 empty catch`, lines <= limit && emptyCatch === 0, `${lines}L, emptyCatch=${emptyCatch}`);
  }
  let syntaxFailed = 0;
  const dirs = ['engine/src', 'tools'];
  const jsFiles = [];
  for (const dir of dirs) {
    const walk = (p) => {
      for (const entry of fs.readdirSync(p, { withFileTypes: true })) {
        if (entry.name === 'vendor' || entry.name === 'generated') continue;
        const full = path.join(p, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(mjs|js)$/.test(entry.name) && !full.includes(`${path.sep}debug-boot`)) jsFiles.push(full);
      }
    };
    walk(path.join(projectRoot, dir));
  }
  for (const file of jsFiles) {
    try { execFileSync(process.execPath, ['--check', file], { stdio: 'ignore' }); } catch (error) { syntaxFailed += 1; console.log('SYNTAX FAIL', file); }
  }
  check('all engine/tools JS syntax check', syntaxFailed === 0, `${jsFiles.length} files, ${syntaxFailed} failed`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.rmSync(FRAME_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAME_DIR, { recursive: true });
  staticChecks();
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
    defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
  });
  const errors = { console: [], page: [], failed: [] };
  const report = { gameUrl: GAME_URL, browser: executablePath, startedAt: new Date().toISOString(), checks, probes: {}, metrics: {}, errors, artifacts: [] };
  let page;
  try {
    page = await browser.newPage();
    page.on('console', (msg) => { if (msg.type() === 'error') errors.console.push(msg.text().slice(0, 300)); });
    page.on('pageerror', (err) => errors.page.push(String(err.message || err).slice(0, 300)));
    page.on('requestfailed', (req) => errors.failed.push(`${req.url()} ${req.failure()?.errorText || ''}`.slice(0, 200)));

    const startRace = async (cfg) => {
      await page.evaluate((c) => window.__game.startRace(c), cfg);
      await page.waitForFunction((c) => {
        const w = window.__game.world;
        if (window.__game.state !== 'intro' || w?.mode !== 'race' || w.raceModeId !== c.raceMode) return false;
        if (w.players.length !== c.players) return false;
        return w.karts.length === c.expectedKarts;
      }, { timeout: 90000 }, cfg);
    };
    const goRacing = async (autopilot = false) => {
      await page.evaluate(() => window.__game.skipIntro());
      await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
      await page.evaluate((v) => window.__game.setAutopilot(v), Boolean(autopilot));
    };
    const auditMenu = () => page.evaluate(() => {
      const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
      const raceBtn = document.querySelector('.race-btn');
      const help = document.querySelector('.controls-help');
      const a = raceBtn ? rect(raceBtn) : null;
      const b = help ? rect(help) : null;
      let overlapArea = 0;
      if (a && b) {
        const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.x, b.x));
        const h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y));
        overlapArea = w * h;
      }
      const screen = document.querySelector('.select-screen');
      return {
        window: { w: innerWidth, h: innerHeight }, raceBtn: a, controlsHelp: b, overlapArea,
        gapPx: a && b ? Math.round(b.y - a.bottom) : null,
        scroll: screen ? { clientH: screen.clientHeight, scrollH: screen.scrollHeight } : null,
        labels: [...document.querySelectorAll('.opt')].map((o) => o.textContent.replace(/\s+/g, ' ').trim()),
      };
    });
    const measureFps = () => page.evaluate(() => new Promise((resolve) => {
      let frames = 0; const start = performance.now();
      function tick() { frames += 1; if (performance.now() - start < 1000) requestAnimationFrame(tick); else resolve(+(frames / ((performance.now() - start) / 1000)).toFixed(1)); }
      requestAnimationFrame(tick);
    }));

    // ---------- boot + menu ----------
    await page.goto(GAME_URL, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__game?.world && window.__game.state === 'title', { timeout: 60000 });
    const boot = await page.evaluate(() => ({ state: __game.state, settings: __game.menu.settings, optCount: __game.menu.optEls?.length }));
    report.probes.boot = boot;
    check('boot to title and menu exposes MODE + RACERS + P1-P4 CAR', boot.state === 'title' && boot.optCount === 11 && Array.isArray(boot.settings.vehicles), JSON.stringify(boot.settings));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__game.menu.screen === 'select', { timeout: 10000 });
    const menu800 = await auditMenu();
    report.probes.menu800 = menu800;
    check('menu 1280x800: RACE! and controls-help have 0px overlap', menu800.overlapArea === 0 && menu800.gapPx >= 0, `overlap=${menu800.overlapArea} gap=${menu800.gapPx}px`);
    check('menu 1280x800: no vertical overflow', !menu800.scroll || menu800.scroll.scrollH <= menu800.scroll.clientH + 1, JSON.stringify(menu800.scroll));
    check('menu lists CLASS/MODE/RACERS/LAPS/LEVEL/PLAYERS/P1-P4 CAR + RACE', menu800.labels.length === 10 && menu800.labels[1].includes('MODE') && menu800.labels[2].includes('RACERS') && menu800.labels[5].includes('PLAYERS') && menu800.labels[6].includes('P1 CAR') && menu800.labels[9].includes('P4 CAR'), menu800.labels.join(' | '));
    await sleep(250);
    const shot01 = path.join(OUT_DIR, '01_menu_modes_no_overlap.png');
    await page.screenshot({ path: shot01 });
    report.artifacts.push(shot01);
    // cycle all five modes and three racer counts via UI arrows
    const menuCycle = await page.evaluate(() => {
      const menu = window.__game.menu;
      const clickUntil = (selector, getter, target, max = 10) => {
        for (let i = 0; i < max; i += 1) { if (getter() === target) return true; document.querySelector(selector).click(); }
        return getter() === target;
      };
      const modes = [];
      const modeBefore = menu.settings.raceMode;
      for (let i = 0; i < 5; i += 1) { modes.push(menu.settings.raceMode); document.querySelector('.opt[data-i="1"] .r').click(); }
      const modeCycled = new Set(modes).size === 5;
      clickUntil('.opt[data-i="1"] .r', () => menu.settings.raceMode, modeBefore);
      clickUntil('.opt[data-i="2"] .r', () => menu.settings.racers, 8);
      const racers = [];
      for (let i = 0; i < 3; i += 1) { racers.push(menu.settings.racers); document.querySelector('.opt[data-i="2"] .r').click(); }
      const racersCycled = racers.join(',') === '8,16,32';
      clickUntil('.opt[data-i="2"] .r', () => menu.settings.racers, 8);
      const escapeForced = (() => { clickUntil('.opt[data-i="1"] .r', () => menu.settings.raceMode, 'escape'); return menu.settings.racers >= 16 && menu.settings.racers <= 32; })();
      clickUntil('.opt[data-i="1"] .r', () => menu.settings.raceMode, modeBefore);
      return { modes, modeCycled, racers, racersCycled, escapeForced, settings: menu.settings };
    });
    report.probes.menuCycle = menuCycle;
    check('menu MODE cycles 5 modes (elimination/cup/core/escape/survival)', menuCycle.modeCycled, menuCycle.modes.join(','));
    check('menu RACERS cycles 8/16/32 and Great Escape forces >=16', menuCycle.racersCycled && menuCycle.escapeForced, menuCycle.racers.join(','));
    // 1920x1080 overlap audit
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await sleep(400);
    const menu1080 = await auditMenu();
    report.probes.menu1080 = menu1080;
    check('menu 1920x1080: RACE! and controls-help have 0px overlap', menu1080.overlapArea === 0 && menu1080.gapPx >= 0, `overlap=${menu1080.overlapArea} gap=${menu1080.gapPx}px`);
    check('menu 1920x1080: no vertical overflow', !menu1080.scroll || menu1080.scroll.scrollH <= menu1080.scroll.clientH + 1, JSON.stringify(menu1080.scroll));
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    await sleep(300);

    // ---------- pure AdaptiveTrackScaler ----------
    const scaler = await page.evaluate(async () => {
      const mod = await import(new URL('./src/modes/AdaptiveTrackScaler.js', location.href).href);
      return {
        tiers: [1, 4, 8, 9, 16, 17, 32].map((n) => [n, mod.selectTrackTier(n)]),
        widths: [8, 16, 32].map((n) => mod.buildTrackSpec({ racers: n, raceMode: 'cup' }).widthMeters),
        grids: [8, 16, 32].map((n) => { const g = mod.buildTrackSpec({ racers: n, raceMode: 'cup' }).grid; return [g.cols, g.rows]; }),
        escape: mod.buildTrackSpec({ racers: 8, raceMode: 'escape' }),
      };
    });
    report.probes.scaler = scaler;
    check('tier rule upper-bound: 8->1x, 16->2x, 17/32->4x', JSON.stringify(scaler.tiers) === '[[1,1],[4,1],[8,1],[9,2],[16,2],[17,4],[32,4]]', JSON.stringify(scaler.tiers));
    check('adaptive widths 16/32/64m + grids 4x2/4x4/8x4', JSON.stringify(scaler.widths) === '[16,32,64]' && JSON.stringify(scaler.grids) === '[[4,2],[4,4],[8,4]]', JSON.stringify(scaler.grids));
    check('Great Escape forces 4x 64m + >=16 racers + 3s ghost', scaler.escape.tier === 4 && scaler.escape.widthMeters === 64 && scaler.escape.racerCount === 16 && scaler.escape.ghostSeconds === 3, JSON.stringify(scaler.escape));

    // ---------- 1P cup: upgrades, scrap sources, respawn retention, LOD0 ----------
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'cup', racers: 8, expectedKarts: 8 });
    await goRacing(true);
    const tier1 = await page.evaluate(() => __game.decision90State());
    report.probes.tier1 = tier1.track;
    check('1P cup (8 racers): 1x 16m track, 8 karts, grid 4x2, no ghost', tier1.track.widthMeters === 16 && tier1.track.actualRoadWidth === 16 && tier1.track.racerCount === 8 && tier1.track.startPositions === 8 && tier1.track.grid.cols === 4 && tier1.track.grid.rows === 2 && tier1.track.ghostSeconds === 0, JSON.stringify(tier1.track));
    const upgradeFlow = await page.evaluate(() => {
      const game = window.__game; const w = game.world; const ups = w.upgrades; const k = w.players[0];
      const out = {};
      k.place = 1; k.combat.prevPlace = 1;
      for (const x of w.karts) if (x !== k) x.place = 2;
      out.initial = ups.getState(k);
      out.insufficient = ups.tryUpgrade(k, 'armor');
      const speed0 = k._topSpeed();
      const grant = (amt) => ups.addScrap(k, amt, 'probe', { raw: true });
      grant(180);
      out.armorStart = ups.tryUpgrade(k, 'armor');
      out.armorPendingBeforeStep = ups.getState(k);
      for (let i = 0; i < 29; i += 1) ups.update(1 / 60);
      out.armorBefore500ms = ups.getState(k);
      ups.update(1 / 60); ups.update(1 / 60);
      out.armorLv2 = ups.getState(k);
      out.speedSameAfterArmorLv2 = Math.abs(k._topSpeed() - speed0) < 1e-6;
      grant(500); ups.tryUpgrade(k, 'armor');
      for (let i = 0; i < 32; i += 1) ups.update(1 / 60);
      out.armorLv3 = ups.getState(k);
      grant(720);
      out.weaponStart = ups.tryUpgrade(k, 'weapon');
      out.weaponPending = ups.getState(k);
      for (let i = 0; i < 32; i += 1) ups.update(1 / 60);
      out.weaponLv2 = ups.getState(k);
      out.weaponLv2TryAgain = ups.tryUpgrade(k, 'weapon');
      out.weaponLv2Pending = ups.getState(k);
      for (let i = 0; i < 32; i += 1) ups.update(1 / 60);
      out.weaponLv3 = ups.getState(k);
      out.visualParts = k.upgradeVisuals ? Object.keys(k.upgradeVisuals).filter((n) => n !== 'host').map((n) => [n, k.upgradeVisuals[n].children.length, k.upgradeVisuals[n].visible]) : null;
      out.events = [];
      return out;
    });
    report.probes.upgradeFlow = upgradeFlow;
    check('upgrade Lv1->Lv2->Lv3 armor + weapon flow, 0.5s delay, no slow', upgradeFlow.armorLv2.armorLv === 2 && upgradeFlow.armorLv2.armorMax === 130 && upgradeFlow.armorLv2.visuals?.armor2 === true
      && upgradeFlow.armorLv3.armorLv === 3 && upgradeFlow.armorLv3.armorMax === 160 && upgradeFlow.armorLv3.visuals?.armor3 === true
      && upgradeFlow.weaponLv2.weaponLv === 2 && upgradeFlow.weaponLv2.visuals?.weapon2 === true
      && upgradeFlow.weaponLv3.weaponLv === 3 && upgradeFlow.weaponLv3.visuals?.weapon3 === true
      && upgradeFlow.armorPendingBeforeStep.armorLv === 1 && upgradeFlow.armorBefore500ms.armorLv === 1 && upgradeFlow.armorPendingBeforeStep.pending?.timer > 0
      && upgradeFlow.speedSameAfterArmorLv2 === true, JSON.stringify({ a2: upgradeFlow.armorLv2?.armorMax, a3: upgradeFlow.armorLv3?.armorMax, w3: upgradeFlow.weaponLv3?.weaponStats }));
    check('upgrade costs: armor 180+500, weapon 200+520, shared pool', upgradeFlow.armorPendingBeforeStep.scrapS === 0 && upgradeFlow.armorLv2.scrapS === 0 && upgradeFlow.weaponPending.scrapS === 520 && upgradeFlow.weaponLv3.scrapS === 0
      && upgradeFlow.insufficient?.ok === false && upgradeFlow.insufficient?.reason === 'insufficient', JSON.stringify({ ins: upgradeFlow.insufficient, wp: upgradeFlow.weaponPending?.scrap }));
    check('weapon stats Lv2/Lv3 real multipliers', upgradeFlow.weaponLv2.weaponStats?.damage === 1.35 && upgradeFlow.weaponLv2.weaponStats?.cooldown === 0.9 && upgradeFlow.weaponLv3.weaponStats?.damage === 1.8 && upgradeFlow.weaponLv3.weaponStats?.cooldown === 0.78 && upgradeFlow.weaponLv3.weaponStats?.range === 1.25 && upgradeFlow.weaponLv3.weaponStats?.armorPen === 1.35,
      JSON.stringify(upgradeFlow.weaponLv3.weaponStats));
    check('procedural Lv2/Lv3 attachments exist and visible', upgradeFlow.visualParts?.length === 4 && upgradeFlow.visualParts.every(([, n, v]) => n > 0 && v === true), JSON.stringify(upgradeFlow.visualParts));

    const scrapSources = await page.evaluate(() => {
      const game = window.__game; const w = game.world; const ups = w.upgrades; const bus = game.bus; const k = w.players[0];
      const other = w.karts.find((x) => x !== k);
      const out = {};
      k.place = 1;
      other.combat.armorLv = 1; other.combat.armorMax = 100; other.combat.armorHp = 100;
      const beforeDamage = other.combat.armorHp;
      const s0 = k.combat.scrapS;
      const dmg = ups.damageKart(other, 10, k, 'probe');
      out.armorDamage = { actual: dmg.actual, scrapGain: +(k.combat.scrapS - s0).toFixed(2), hpDrop: +(beforeDamage - other.combat.armorHp).toFixed(2) };
      const s1 = k.combat.scrapS;
      const killsBefore = k.combat.kills;
      const kill = ups.damageKart(other, 99999, k, 'probe');
      out.breakAndKill = { destroyed: kill.destroyed, scrapGain: +(k.combat.scrapS - s1).toFixed(2), kills: k.combat.kills - killsBefore, victimDestroyed: other.combat.destroyed === true };
      // overtake: 15 S per opponent, +8 under 3m, 8s per-opponent cooldown
      k.combat.scrapS = 0; k.place = 3; k.combat.prevPlace = 5;
      const a = w.karts.find((x) => x !== k && x !== other);
      const b = w.karts.find((x) => x !== k && x !== other && x !== a);
      for (const x of w.karts) x.place = 2;
      a.place = 4; b.place = 5;
      k.position.x = 0; k.position.z = 0; a.position.x = 100; a.position.z = 100; b.position.x = 100; b.position.z = 100;
      ups.time = 100; ups._overtakeAt.fill(-1e9);
      ups._creditOvertakes(k);
      out.overtakeTwo = +(k.combat.scrapS - 0).toFixed(2);
      // cooldown blocks the same opponent, 8s later it pays again (far -> 15)
      k.combat.scrapS = 0; k.place = 2; k.combat.prevPlace = 3;
      for (const x of w.karts) if (x !== k) x.place = 2;
      a.place = 3;
      ups.time += 4;
      ups._creditOvertakes(k);
      out.overtakeCooldownBlocked = +(k.combat.scrapS).toFixed(2);
      ups.time += 8.1;
      k.combat.prevPlace = 3; k.place = 2;
      ups._creditOvertakes(k);
      out.overtakeAfter8s = +(k.combat.scrapS).toFixed(2);
      // close overtake adds +8 (total 23) after cooldown
      ups.time += 8.1; k.combat.scrapS = 0; k.combat.prevPlace = 3; k.place = 2; a.place = 3; a.position.x = 1; a.position.z = 1; k.position.x = 0; k.position.z = 0;
      ups._creditOvertakes(k);
      out.overtakeClose = +(k.combat.scrapS).toFixed(2);
      // drift: 4 S/s after 1.5s; near shoulder 6 S/s
      for (const x of w.karts) x.place = x === k ? 1 : 2;
      k.combat.scrapS = 0; k.place = 1; k.combat.prevPlace = 1; k.drifting = true; k.driftTime = 1.6; k.lateral = 0;
      for (let i = 0; i < 10; i += 1) ups.update(0.1);
      out.drift1s = +(k.combat.scrapS).toFixed(2);
      k.combat.scrapS = 0; k.lateral = w.track.roadWidth / 2 - 0.5;
      for (let i = 0; i < 10; i += 1) ups.update(0.1);
      out.driftEdge1s = +(k.combat.scrapS).toFixed(2);
      k.drifting = false; k.driftTime = 0; k.lateral = 0;
      // scrap box +10, behind-half subsidy x1.5
      k.place = 1; k.combat.scrapS = 0; bus.emit('item:pickup', { kart: k, position: k.position });
      out.scrapBox = +(k.combat.scrapS).toFixed(2);
      k.place = 8; k.combat.scrapS = 0; bus.emit('item:pickup', { kart: k, position: k.position });
      out.scrapBoxBehind = +(k.combat.scrapS).toFixed(2);
      k.place = 1;
      // respawn retention: kill local kart after upgrades; 5s respawn + 2s invuln, levels/scrap/visuals kept
      k.combat.scrapS = 55;
      const before = ups.getState(k);
      const killRes = game.modeDebug('killKart', { slot: 0 });
      const destroyed = { destroyed: k.combat.destroyed, timer: k.combat.destroyedTimer, levels: [k.combat.armorLv, k.combat.weaponLv], scrap: k.combat.scrapS };
      for (let i = 0; i < 315; i += 1) ups.update(1 / 60);
      const after = ups.getState(k);
      out.respawn = {
        killOk: !!killRes?.ok, destroyed, respawned: !after.destroyed, armorHp: after.armorHp, armorMax: after.armorMax,
        armorLv: after.armorLv, weaponLv: after.weaponLv, scrap: after.scrapS, invuln: +k.invulnTimer.toFixed(2), visual: after.visuals,
        killedLevels: [before.armorLv, before.weaponLv],
      };
      return out;
    });
    report.probes.scrapSources = scrapSources;
    check('scrap: armor damage +0.30/point', scrapSources.armorDamage.actual === 10 && scrapSources.armorDamage.scrapGain === 3, JSON.stringify(scrapSources.armorDamage));
    check('scrap: armor break +40 and armed kill +80', scrapSources.breakAndKill.destroyed === true && scrapSources.breakAndKill.scrapGain === 147 && scrapSources.breakAndKill.kills === 1, JSON.stringify(scrapSources.breakAndKill));
    check('scrap: overtake +15 x2, 8s per-opponent cooldown, close +8 (23)', scrapSources.overtakeTwo === 30 && scrapSources.overtakeCooldownBlocked === 0 && scrapSources.overtakeAfter8s === 15 && scrapSources.overtakeClose === 23, JSON.stringify({ two: scrapSources.overtakeTwo, blocked: scrapSources.overtakeCooldownBlocked, after8: scrapSources.overtakeAfter8s, close: scrapSources.overtakeClose }));
    check('scrap: drift 4 S/s (>=1.5s), edge 6 S/s, box +10, back-half x1.5 -> 15', scrapSources.drift1s === 4 && scrapSources.driftEdge1s === 6 && scrapSources.scrapBox === 10 && scrapSources.scrapBoxBehind === 15, JSON.stringify({ drift: scrapSources.drift1s, edge: scrapSources.driftEdge1s, box: scrapSources.scrapBox, behind: scrapSources.scrapBoxBehind }));
    check('respawn keeps Lv3/Lv3 + scrap + visuals, armor full, 2s invuln after 5s', scrapSources.respawn.killOk && scrapSources.respawn.destroyed.destroyed && scrapSources.respawn.respawned && scrapSources.respawn.armorLv === 3 && scrapSources.respawn.weaponLv === 3 && scrapSources.respawn.scrap === 55 && scrapSources.respawn.armorHp === scrapSources.respawn.armorMax && scrapSources.respawn.invuln === 2 && scrapSources.respawn.visual.armor3 === true && scrapSources.respawn.visual.weapon3 === true, JSON.stringify(scrapSources.respawn));
    const lod1p = await page.evaluate(() => {
      const w = window.__game.world; const placements = w.vehicles?.placements || [];
      if (!placements.length) return { ok: false, reason: 'no vehicle placements', counts: w.vehicles?.describe?.().counts };
      const node = placements[0].node;
      const near = { x: node.position.x + 3, y: 1.7, z: node.position.z + 3 };
      w.vehicles.update([near], { splitscreen: false, mobile: false });
      const d = w.vehicles.describe();
      return { ok: true, splitscreen: d.splitscreen, counts: d.counts.slice(), available: d.available.length, nearestDistance: 4.2 };
    });
    report.probes.lod1p = lod1p;
    check('1P LOD0 evidence: near camera -> lodCounts[0] > 0 (not splitscreen)', lod1p.ok && lod1p.splitscreen === false && lod1p.counts?.[0] > 0, JSON.stringify(lod1p));
    await sleep(1800);
    const shot02 = path.join(OUT_DIR, '02_upgrade_lv3_and_hud.png');
    await page.screenshot({ path: shot02 });
    report.artifacts.push(shot02);
    const hudProbe = await page.evaluate(() => ({
      combat: document.querySelector('.hud-combat')?.textContent.replace(/\s+/g, ' ').trim(),
      armor: document.querySelector('.hud-combat .hc-armor-lv')?.textContent,
      weapon: document.querySelector('.hud-combat .hc-weapon-lv')?.textContent,
      mode: document.querySelector('.hud-mode')?.textContent.replace(/\s+/g, ' ').trim(),
    }));
    report.probes.hudProbe = hudProbe;
    check('single HUD shows Lv3/Lv3 + scrap + mode info', /Lv3/.test(hudProbe.armor || '') && /Lv3/.test(hudProbe.weapon || '') && /SCRAP/.test(hudProbe.combat || '') && /WASTELAND CUP|ELIMINATION|CORE HEIST|GREAT ESCAPE|SURVIVAL/.test(hudProbe.mode || ''), JSON.stringify(hudProbe));
    report.metrics.onePFps = await measureFps();

    // ---------- 2P split: upgrade keys are per-slot + split HUD combat ----------
    await startRace({ players: 2, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'cup', racers: 8, expectedKarts: 8 });
    await goRacing(true);
    await sleep(250);
    await page.evaluate(() => { window.__game.grantScrap(200, 0, { raw: true }); window.__game.grantScrap(200, 1, { raw: true }); });
    await page.keyboard.down('KeyQ'); await sleep(80); await page.keyboard.up('KeyQ');
    await page.keyboard.down('Comma'); await sleep(80); await page.keyboard.up('Comma');
    const twoP = await page.evaluate(() => {
      const w = window.__game.world; const out = { states: w.players.map((p) => window.__game.world.upgrades.getState(p)), splitCombat: [...document.querySelectorAll('.split-hud .sp-combat-text')].map((e) => e.textContent) };
      return out;
    });
    report.probes.twoP = twoP;
    check('2P split: P1 Q upgrades armor, P2 Comma upgrades armor independently', twoP.states[0].pending?.kind === 'armor' && twoP.states[1].pending?.kind === 'armor' && twoP.states[0].pending?.cost === 180 && twoP.states[1].pending?.cost === 180 && twoP.states[0].armorLv === 1 && twoP.states[1].armorLv === 1 && twoP.states[0].scrapS >= 20 && twoP.states[1].scrapS >= 20 && twoP.states[0].scrapS < 150 && twoP.states[1].scrapS < 150, JSON.stringify(twoP.states.map((s) => ({ pending: s.pending?.kind, scrap: s.scrapS }))));
    check('2P split HUD has per-player scrap/armor/weapon line', twoP.splitCombat.length === 2 && twoP.splitCombat.every((t) => /S \d+ · A\d · W\d/.test(t)), JSON.stringify(twoP.splitCombat));

    // ---------- 16 / 32 racers: 2x/4x widths + 3s ghost ----------
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'cup', racers: 16, expectedKarts: 16 });
    const tier2 = await page.evaluate(() => __game.decision90State());
    report.probes.tier2 = tier2.track;
    check('16 racers -> 2x 32m, grid 4x4, no ghost', tier2.track.widthMeters === 32 && tier2.track.actualRoadWidth === 32 && tier2.track.racerCount === 16 && tier2.track.startPositions === 16 && tier2.track.grid.cols === 4 && tier2.track.grid.rows === 4 && tier2.track.ghostSeconds === 0, JSON.stringify(tier2.track));
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'cup', racers: 32, expectedKarts: 32 });
    await goRacing(false);
    const tier4 = await page.evaluate(() => {
      const w = window.__game.world; const k = w.karts[0];
      const hit = w.items?._hitKart(k, 'tumble', 'homing_round', w.karts[1]);
      return { state: __game.decision90State(), ghostTimer: k.ghostTimer, ghostVisual: k._ghostOn, hitDuringGhost: w.items ? hit : 'items-not-ready', itemsLoaded: !!w.items };
    });
    report.probes.tier4 = { track: tier4.state.track, ghostTimer: tier4.ghostTimer, ghostVisual: tier4.ghostVisual, hitDuringGhost: tier4.hitDuringGhost };
    check('32 racers -> 4x 64m, grid 8x4, ghost 3s + transparent', tier4.state.track.widthMeters === 64 && tier4.state.track.actualRoadWidth === 64 && tier4.state.track.racerCount === 32 && tier4.state.track.startPositions === 32 && tier4.state.track.grid.cols === 8 && tier4.state.track.grid.rows === 4 && tier4.state.track.ghostSeconds === 3 && tier4.ghostTimer > 2.4 && tier4.ghostVisual === true, JSON.stringify({ track: tier4.state.track, ghostTimer: tier4.ghostTimer }));
    check('4x ghost start makes weapon hits ineffective', tier4.hitDuringGhost === false, JSON.stringify({ hit: tier4.hitDuringGhost, itemsLoaded: tier4.itemsLoaded }));
    await page.waitForFunction(() => { const k = window.__game.world?.karts?.[0]; return !!k && k.ghostTimer <= 0; }, { timeout: 25000 });
    const ghostEnd = await page.evaluate(() => { const k = window.__game.world.karts[0]; return { ghostTimer: k.ghostTimer, ghostVisual: k._ghostOn }; });
    check('ghost expires after 3s (visual restored)', ghostEnd.ghostTimer <= 0 && ghostEnd.ghostVisual === false, JSON.stringify(ghostEnd));
    report.metrics.tier4Fps = await measureFps();

    // ---------- five modes ----------
    // 1) elimination
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'elimination', racers: 8, expectedKarts: 8 });
    await goRacing(true); await sleep(300);
    const elimination = await page.evaluate(() => {
      const g = window.__game; const seq = [];
      for (let i = 0; i < 10; i += 1) { const r = g.modeDebug('forceQuarter'); seq.push({ alive: r.alive, cut: r.cut }); if (g.world.modeController.ended) break; }
      return { seq, ended: g.world.modeController.ended, alive: g.decision90State().mode.aliveCount };
    });
    report.probes.elimination = elimination;
    check('elimination: every checkpoint cuts floor(alive*25%), 8 -> 6 -> 5 -> 4 -> 3 -> 2 -> 1', elimination.seq.map((s) => s.alive).join(',') === '6,5,4,3,2,1' && elimination.ended === true && elimination.alive === 1, JSON.stringify(elimination));

    // 2) cup
    await startRace({ players: 1, characterIndex: 0, laps: 3, difficulty: 'normal', levelIndex: 0, raceMode: 'cup', racers: 8, expectedKarts: 8 });
    await goRacing(false); await sleep(200);
    const cup = await page.evaluate(() => {
      const g = window.__game; const w = g.world; const mc = w.modeController;
      g.modeDebug('setKartProgress', { all: true, lapCount: 2, t: 0.1 });
      const st1 = g.modeDebug('stepMode', { seconds: 0.05 });
      const p1 = w.karts.map((k) => ({ i: k.index, pts: k.cupPoints, place: k.place }));
      g.modeDebug('setKartProgress', { all: true, lapCount: 3, t: 0.1 });
      g.modeDebug('stepMode', { seconds: 0.05 });
      const p2 = w.karts.map((k) => ({ i: k.index, pts: k.cupPoints, place: k.place }));
      const attacker = w.race.standings[0] || w.karts[0];
      const victim = w.karts.find((k) => k !== attacker);
      w.upgrades.damageKart(victim, 99999, attacker, 'probe');
      const kills = attacker._modeStationKills;
      g.modeDebug('setKartProgress', { all: true, lapCount: 4, t: 0.1 });
      g.modeDebug('stepMode', { seconds: 0.05 });
      const stationRows = mc.lastCupStationRows || [];
      const attackerRow = stationRows.find((r) => r.index === attacker.index);
      const finished = mc.finalizeResults(w.race.computeResults());
      return { station: mc.cupStation, p1, p2, kills, attackerRow, top: finished[0]?.kart?.index, topPts: finished[0]?.cupPoints, sumStation1: p1.reduce((a, b) => a + b.pts, 0), sumStation2: p2.reduce((a, b) => a + b.pts, 0) };
    });
    report.probes.cup = cup;
    check('cup: 8-place points 15/12/10/8/6/5/4/3 & cumulative 3 stations', cup.station === 3 && cup.sumStation1 === 63 && cup.sumStation2 === 126 && Math.max(...cup.p1.map((r) => r.pts)) === 15 && Math.min(...cup.p1.map((r) => r.pts)) === 3, JSON.stringify({ station: cup.station, s1: cup.sumStation1, s2: cup.sumStation2 }));
    check('cup: kill bonus (+1, capped 5) and champion ranked by total cup points', cup.kills === 1 && cup.attackerRow?.killBonus === 1 && cup.attackerRow?.gained === cup.attackerRow?.base + 1 && cup.topPts >= Math.max(...cup.p2.map((r) => r.pts)), JSON.stringify({ kills: cup.kills, row: cup.attackerRow, top: cup.top, topPts: cup.topPts }));

    // 3) core
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'core', racers: 8, expectedKarts: 8 });
    await goRacing(false); await sleep(200);
    const core = await page.evaluate(() => {
      const g = window.__game; const w = g.world; const k = w.players[0];
      g.modeDebug('spawnCore');
      const pick = g.modeDebug('giveCore', { slot: 0 });
      const carried = k.coreCarrier;
      const tCarry = k._topSpeed();
      k.coreCarrier = false; const tBase = k._topSpeed(); k.coreCarrier = true;
      k.item = 'booster_canister'; k.itemCount = 1;
      const boostUsed = w.items._useItem(k);
      const itemAfter = k.item;
      g.modeDebug('stepMode', { seconds: 1 });
      const scoreCarry = k.modeScore;
      const del = g.modeDebug('deliverCore', { slot: 0 });
      const scoreDelivery = k.modeScore;
      const carrierAfter = k.coreCarrier;
      const deliveries = k.coreDeliveries;
      for (let i = 0; i < 3; i += 1) { g.modeDebug('spawnCore'); g.modeDebug('deliverCore', { slot: 0 }); }
      g.modeDebug('stepMode', { seconds: 0.15 });
      return { pick, carried, ratio: +(tCarry / Math.max(1e-6, tBase)).toFixed(3), boostUsed, itemAfter, scoreCarry: +scoreCarry.toFixed(1), scoreDelivery: +scoreDelivery.toFixed(1), carrierAfter, deliveries, ended: w.modeController.ended, finalScore: Math.round(k.modeScore), core: w.modeController.core.describe() };
    });
    report.probes.core = core;
    check('core: neutral pickup, carrier speed x0.85 + booster blocked (item kept)', core.pick.ok === true && core.carried === true && Math.abs(core.ratio - 0.85) < 0.02 && core.boostUsed === false && core.itemAfter === 'booster_canister', JSON.stringify({ ratio: core.ratio, boostUsed: core.boostUsed, itemAfter: core.itemAfter }));
    check('core: +25/s carry, +300 delivery, drop carrier flag, 1200 ends match', core.scoreCarry >= 24 && core.scoreCarry <= 26 && core.scoreDelivery >= 324 && core.carrierAfter === false && core.deliveries === 1 && core.ended === true && core.finalScore >= 1200, JSON.stringify({ carry: core.scoreCarry, delivery: core.scoreDelivery, final: core.finalScore, ended: core.ended }));

    // 4) escape: storm screenshot 03 (32 racers, 4x) + gate rule test
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'escape', racers: 32, expectedKarts: 32 });
    await goRacing(true);
    await sleep(500);
    const escapeStart = await page.evaluate(() => { const s = __game.decision90State(); const k = __game.world.karts[0]; return { track: s.track, ghostTimer: k.ghostTimer, escape: s.mode.escape }; });
    check('Great Escape 32 racers: 4x 64m, 3s ghost, 4 gates K=20/12/6/1', escapeStart.track.widthMeters === 64 && escapeStart.track.racerCount === 32 && escapeStart.track.ghostSeconds === 3 && escapeStart.ghostTimer > 2.4 && JSON.stringify(escapeStart.escape.gateTopK) === '[20,12,6,1]', JSON.stringify({ track: escapeStart.track, ghost: escapeStart.ghostTimer, gateK: escapeStart.escape.gateTopK }));
    check('Great Escape storm waits 15s after GO before activating', escapeStart.escape.active === false && escapeStart.escape.startDelay === 15 && escapeStart.escape.elapsed < 15, JSON.stringify({ active: escapeStart.escape.active, delay: escapeStart.escape.startDelay, elapsed: escapeStart.escape.elapsed }));
    // Visual capture: let the pack cross the start line, then move the live storm wall behind the player and look back.
    await sleep(3800);
    await page.evaluate(() => { window.__game.modeDebug('startStorm'); window.__game.modeDebug('stormNearPlayer', { behind: 30 }); });
    await page.keyboard.down('KeyC');
    await sleep(700);
    const escapeStorm = await page.evaluate(() => ({ ...__game.decision90State().mode.escape, localEliminated: !!__game.world.players[0].eliminated, timerText: document.querySelector('.hud-timer')?.textContent }));
    const shot03 = path.join(OUT_DIR, '03_4x_32cars_great_escape_storm.png');
    await page.screenshot({ path: shot03 });
    report.artifacts.push(shot03);
    await page.keyboard.up('KeyC');
    report.probes.escapeStorm = escapeStorm;
    check('Great Escape storm active after 15s, front advancing, speed >=26 m/s', escapeStorm.active === true && escapeStorm.frontDistance > 0 && escapeStorm.speed >= 26 && escapeStorm.elapsed >= 15 && escapeStorm.localEliminated === false && !/^\d{4,}:/.test(escapeStorm.timerText || ''), JSON.stringify({ active: escapeStorm.active, speed: escapeStorm.speed, elapsed: escapeStorm.elapsed, localEliminated: escapeStorm.localEliminated, timer: escapeStorm.timerText }));
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'escape', racers: 32, expectedKarts: 32 });
    await goRacing(false); await sleep(200);
    const gates = await page.evaluate(() => {
      const g = window.__game; const seq = [];
      for (let i = 0; i < 4; i += 1) { g.modeDebug('forceGate', { gateIndex: i }); const s = g.decision90State().mode; seq.push({ alive: s.aliveCount, gates: s.escape.passedGates, speed: s.escape.speed, ended: s.ended }); }
      return { seq, ended: g.world.modeController.ended };
    });
    report.probes.escapeGates = gates;
    check('Great Escape gates 32 -> 20 -> 12 -> 6 -> 1 and first through finish wins', gates.seq.map((s) => s.alive).join(',') === '20,12,6,1' && gates.seq[0].speed === 28 && gates.seq[1].speed === 30 && gates.seq[2].speed === 32 && gates.ended === true, JSON.stringify(gates.seq));

    // 5) survival
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'survival', racers: 8, expectedKarts: 8 });
    await goRacing(true); await sleep(300);
    const survival = await page.evaluate(() => {
      const g = window.__game; const w = g.world; const mc = w.modeController; const k = w.players[0];
      const hz = mc.hazards.describe();
      g.modeDebug('killKart', { slot: 0 });
      const after1 = { lives: k.lives, alive: k.modeAlive, destroyed: k.combat.destroyed, score: Math.round(k.modeScore) };
      for (let i = 0; i < 312; i += 1) w.upgrades.update(1 / 60);
      const respawn = { destroyed: k.combat.destroyed, alive: k.modeAlive, armorHp: k.combat.armorHp, armorMax: k.combat.armorMax, invuln: +k.invulnTimer.toFixed(2) };
      // wait out the 2s respawn invulnerability (Kart.update ticks the invulnerability timer)
      for (let i = 0; i < 150; i += 1) k.update(1 / 60);
      respawn.invulnAfter2s = +k.invulnTimer.toFixed(2);
      g.modeDebug('killKart', { slot: 0 });
      const after2 = { lives: k.lives, alive: k.modeAlive, eliminated: k.eliminated };
      g.modeDebug('setModeTime', { seconds: 179.9 });
      g.modeDebug('stepMode', { seconds: 0.4 });
      return { hz, after1, respawn, after2, ended: mc.ended, aliveCount: mc._aliveCount(), mode: g.decision90State().mode.survival };
    });
    report.probes.survival = survival;
    check('survival: 4 hazard families (roller/fire/rocks/turret), 180s, 2 lives', survival.hz.total === 4 && survival.hz.counts.roller === 1 && survival.hz.counts.fire === 1 && survival.hz.counts.rocks === 1 && survival.hz.counts.turret === 1 && survival.hz.duration === 180 && survival.hz.lives === 2, JSON.stringify(survival.hz));
    check('survival: first death -> -80 + respawn full armor; second -> eliminated; 180s ends', survival.after1.lives === 1 && survival.after1.score <= -79 && survival.after1.destroyed === true && survival.respawn.destroyed === false && survival.respawn.armorHp === survival.respawn.armorMax && survival.respawn.invulnAfter2s <= 0 && survival.after2.lives === 0 && survival.after2.alive === false && survival.after2.eliminated === true && survival.ended === true, JSON.stringify({ a1: survival.after1, r: survival.respawn, a2: survival.after2, ended: survival.ended }));
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'survival', racers: 16, expectedKarts: 16 });
    const survival16 = await page.evaluate(() => __game.decision90State().mode.survival);
    check('survival 2x tier scales hazards x2 (8 hazards)', survival16.counts.roller === 2 && survival16.counts.fire === 2 && survival16.counts.rocks === 2 && survival16.counts.turret === 2 && survival16.total === 8, JSON.stringify(survival16.counts));

    // ---------- 1P~4P split regression is run separately (tools/check-splitscreen.mjs) ----------
    await page.evaluate(() => window.__game.goToTitle());
    await page.waitForFunction(() => window.__game.state === 'title' && window.__game.menu.screen === 'title', { timeout: 15000 });
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__game.menu.screen === 'select', { timeout: 10000 });
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    await sleep(350);
    const menu1080b = await auditMenu();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    check('menu 1920x1080 after mode/racers added: still 0px overlap', menu1080b.overlapArea === 0 && menu1080b.gapPx >= 0, `overlap=${menu1080b.overlapArea} gap=${menu1080b.gapPx}px`);

    // ---------- MP4 recording (1280x720 / 24fps / crf 26 / <=12MB) ----------
    const mp4 = await recordMp4(page, startRace, goRacing);
    report.mp4 = mp4;
    check('MP4: H.264, 1280x720, 24fps, <= 12MB', mp4.ok === true, `codec=${mp4.ffprobe?.streams?.[0]?.codec_name} ${mp4.ffprobe?.streams?.[0]?.width}x${mp4.ffprobe?.streams?.[0]?.height} fps=${mp4.ffprobe?.streams?.[0]?.r_frame_rate} bytes=${mp4.outputBytes} duration=${mp4.durationSec}s`);
    report.artifacts.push(mp4.output, ...(mp4.previewFrames || []));
  } catch (error) {
    report.fatal = String(error?.stack || error).slice(0, 3000);
    console.error('FATAL', report.fatal);
    check('script completed without fatal error', false, report.fatal.split('\n')[0]);
  }
  check('0 console errors, 0 page errors, 0 failed requests', errors.console.length === 0 && errors.page.length === 0 && errors.failed.length === 0, `console=${errors.console.length} page=${errors.page.length} failed=${errors.failed.length} ${errors.page.concat(errors.console).slice(0, 2).join(' | ')}`);
  report.passed = checks.filter((c) => c.ok).length;
  report.failed = checks.filter((c) => !c.ok).length;
  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`\n${report.passed} passed, ${report.failed} failed → ${path.join(OUT_DIR, 'report.json')}`);
  await browser.close();
  process.exit(report.failed === 0 ? 0 : 1);
}

async function recordMp4(page, startRace, goRacing) {
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.evaluate(() => window.__game.goToTitle());
  await page.waitForFunction(() => window.__game.state === 'title', { timeout: 15000 });
  await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'cup', racers: 8, expectedKarts: 8 });
  await page.evaluate(() => window.__game.setAutopilot(true));
  await page.evaluate(() => window.__game.skipIntro());
  await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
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
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
  try {
    setCollect(true);
    await sleep(900); // Lv1 baseline
    await page.evaluate(() => window.__game.grantScrap(180, 0, { raw: true }));
    marks.lv1 = await page.evaluate(() => window.__game.upgradeState(0));
    await sleep(450); // READY prompt
    await page.evaluate(() => window.__game.triggerUpgrade(0, 'armor'));
    await sleep(800); // armor Lv2 visual
    marks.lv2 = await page.evaluate(() => window.__game.upgradeState(0));
    await page.evaluate(() => { window.__game.grantScrap(500, 0, { raw: true }); window.__game.triggerUpgrade(0, 'armor'); });
    await sleep(900); // armor Lv3 visual
    marks.armor3 = await page.evaluate(() => window.__game.upgradeState(0));
    await page.evaluate(() => { window.__game.grantScrap(720, 0, { raw: true }); window.__game.triggerUpgrade(0, 'weapon'); });
    await sleep(750); // weapon Lv2
    await page.evaluate(() => window.__game.triggerUpgrade(0, 'weapon'));
    await sleep(900); // weapon Lv3
    marks.lv3 = await page.evaluate(() => window.__game.upgradeState(0));
    setCollect(false);
    // 4x 32-car Great Escape: record ghost start, then only the storm chase take (wait is not recorded).
    await startRace({ players: 1, characterIndex: 0, laps: 1, difficulty: 'normal', levelIndex: 0, raceMode: 'escape', racers: 32, expectedKarts: 32 });
    await page.evaluate(() => window.__game.setAutopilot(true));
    await page.evaluate(() => window.__game.skipIntro());
    await page.waitForFunction(() => window.__game.state === 'racing', { timeout: 60000 });
    marks.escapeGhost = await page.evaluate(() => ({ ghost: window.__game.world.karts[0].ghostTimer, track: window.__game.decision90State().track }));
    setCollect(true);
    await sleep(2800);
    setCollect(false);
    await sleep(1600);
    await page.evaluate(() => { window.__game.modeDebug('startStorm'); window.__game.modeDebug('stormNearPlayer', { behind: 22 }); });
    await page.keyboard.down('KeyC');
    setCollect(true);
    await sleep(4200);
    marks.escapeStorm = await page.evaluate(() => window.__game.decision90State().mode.escape);
    setCollect(false);
    await page.keyboard.up('KeyC');
  } finally {
    setCollect(false);
    await client.send('Page.stopScreencast').catch(() => {});
  }
  for (let index = 0; index < frames.length; index += 1) {
    fs.writeFileSync(path.join(FRAME_DIR, `frame-${String(index + 1).padStart(5, '0')}.jpg`), Buffer.from(frames[index], 'base64'));
  }
  const collectedSec = collectedMs / 1000;
  const effectiveFps = collectedSec > 0 ? frames.length / collectedSec : 24;
  const output = path.join(OUT_DIR, '01_decision90_w1_upgrade_and_4x_escape.mp4');
  const ffmpeg = spawnSync(FFMPEG, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-framerate', effectiveFps.toFixed(4), '-i', path.join(FRAME_DIR, 'frame-%05d.jpg'),
    '-vf', 'fps=24,scale=1280:720', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', output,
  ], { encoding: 'utf8' });
  const probe = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size', '-of', 'json', output], { encoding: 'utf8' });
  const ffprobe = probe.status === 0 ? JSON.parse(probe.stdout) : { error: (probe.stderr || '').slice(-500) };
  const outputBytes = fs.existsSync(output) ? fs.statSync(output).size : 0;
  const stream = ffprobe.streams?.[0] || {};
  const durationSec = Number(ffprobe.format?.duration || collectedSec) || 0;
  const previewFrames = [];
  const previewTimes = [0.5, 1.8, 2.8, 3.8, 5.0, 6.5, 8.0, 9.5, 11.0];
  for (let i = 0; i < previewTimes.length; i += 1) {
    const preview = path.join(OUT_DIR, `preview-${String(i + 1).padStart(2, '0')}.jpg`);
    const cut = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(Math.min(previewTimes[i], Math.max(0, durationSec - 0.1))), '-i', output, '-frames:v', '1', '-q:v', '2', preview], { encoding: 'utf8' });
    if (cut.status === 0) previewFrames.push(preview);
  }
  const ok = ffmpeg.status === 0 && stream.codec_name === 'h264' && stream.width === 1280 && stream.height === 720 && stream.r_frame_rate === '24/1' && outputBytes > 0 && outputBytes <= 12 * 1024 * 1024;
  return { ok, output, outputBytes, frames: frames.length, collectedSec: +collectedSec.toFixed(2), sourceFps: +effectiveFps.toFixed(2), durationSec: +durationSec.toFixed(2), ffmpeg: { status: ffmpeg.status, stderr: (ffmpeg.stderr || '').slice(-800) }, ffprobe, previewFrames, marks };
}

main().catch((error) => { console.error(error); process.exit(1); });
