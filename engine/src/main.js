// 废土狂飙 (FeiTuCart) — bootstrap, renderer, post-processing, game state machine and main loop.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { bus } from './events.js';
import { CHARACTERS, RACE, PHYSICS, RACE_MODES } from './config.js';
import { RaceManager } from './race.js';
import { HUD } from './hud.js';
import { Menu } from './menu.js';
import { AudioEngine } from './audio.js';
import { trackUnlocks } from './gameplay/TrackUnlockSystem.js';
import { createViewportListener } from '../vendor/FTCommonTools/responsive-viewport/ViewportListener.js';
import { preloadModels, describeAssetState } from './assets/asset-loader.js';
import { computeSplitScreenLayout } from './multiplayer/SplitScreenLayout.js';
import { MultiPlayerInputRouter } from './multiplayer/MultiPlayerInputRouter.js';
import { SplitScreenHudManager } from './multiplayer/SplitScreenHudManager.js';
import { SplitScreenRenderer } from './multiplayer/SplitScreenRenderer.js';
import { createVehicleLodController } from './assets/vehicle-lod.js';
import { ScrapUpgradeSystem } from './combat/ScrapUpgradeSystem.js';
import { RaceModeController } from './modes/RaceModeController.js';
import { OpenWorldRaceDirector } from './modes/OpenWorldRaceDirector.js';
import { buildTrackSpec } from './modes/AdaptiveTrackScaler.js';
import { createGameDebugBridge } from './debug/GameDebugBridge.js';
// ---------------------------------------------------------------------------------------------
// Error isolation: one failing subsystem must never freeze the loop. Log once per error type.
// ---------------------------------------------------------------------------------------------
const seenErrors = new Set();
function report(tag, err) {
  const key = tag + '|' + (err && err.message);
  if (seenErrors.has(key)) return;
  seenErrors.add(key);
  console.error(`[${tag}]`, err);
}
function safe(tag, fn) {
  try { return fn(); } catch (err) { report(tag, err); return undefined; }
}
// ---------------------------------------------------------------------------------------------
// Renderer / camera / post
// ---------------------------------------------------------------------------------------------
const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui-root');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 3000);
camera.position.set(0, 30, 60);

const fallbackScene = new THREE.Scene();
fallbackScene.background = new THREE.Color(0x2a6fdb);

const composer = new EffectComposer(renderer);
composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
composer.setSize(window.innerWidth, window.innerHeight);
const renderPass = new RenderPass(fallbackScene, camera);
composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.32, 0.45, 0.88);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.setSize(w, h);
}
window.addEventListener('resize', onResize);

// ---------------------------------------------------------------------------------------------
// 视口适配：交给 FTCommonTools 统一处理，替代上面的临时 resize 逻辑。
// 设计基准按 1280×720 / 垂直视场 62 度；铺满模式，比例差异由视场角补偿。
// ---------------------------------------------------------------------------------------------
const DESIGN_WIDTH = 1280;
const DESIGN_HEIGHT = 720;
const DESIGN_VERTICAL_FIELD_OF_VIEW = 62;
let viewportLayout = null;
let splitLayoutSync = null;

function applyViewportLayout(layout) {
  viewportLayout = layout;
  renderer.setPixelRatio(layout.pixelRatio);
  renderer.setSize(layout.canvasWidth, layout.canvasHeight, false);
  composer.setPixelRatio(layout.pixelRatio);
  composer.setSize(layout.canvasWidth, layout.canvasHeight);
  bloom.setSize(layout.canvasWidth, layout.canvasHeight);
  camera.aspect = layout.aspectRatio;
  camera.fov = layout.suggestedVerticalFieldOfView ?? DESIGN_VERTICAL_FIELD_OF_VIEW;
  camera.updateProjectionMatrix();
  if (splitLayoutSync) safe('split.layout', () => splitLayoutSync());
}

createViewportListener({
  element: document.getElementById('game-root'),
  designWidth: DESIGN_WIDTH,
  designHeight: DESIGN_HEIGHT,
  mode: 'expand',
  maximumPixelRatio: 2,
  designVerticalFieldOfView: DESIGN_VERTICAL_FIELD_OF_VIEW,
  onLayoutChange: applyViewportLayout,
});
window.__viewportLayout = () => viewportLayout;

// ---------------------------------------------------------------------------------------------
// Modules from other agents are loaded dynamically so a broken file degrades instead of killing the game.
// ---------------------------------------------------------------------------------------------
const mods = {};
async function loadModules() {
  const specs = {
    track: './track.js', kart: './kart.js', ai: './ai.js', input: './input.js',
    items: './items.js', effects: './effects.js', models: './models.js', camera: './camera.js', scenery: './scenery.js', levels: './generated/LevelCatalog.js',
    canon: './vehicles/CanonVehicleModelRig.js', juice: './gameplay/CombatFeelAndDriftJuice.js', upgradeInput: './gameplay/UpgradeInputRouter.js',
    wasteland: './world/WastelandTheme.js', canyon: './world/CanyonDecor.js', syntyHud: './ui/SyntyHudTheme.js', art2d: './ui/Art2dTheme.js', weapons: './weapons/DeathRaceWeaponSystem.js',
    weaponAssets: './weapons/WeaponAssetLibrary.js', houdini: './world/HoudiniLandmarks.js', houdiniRemaster: './world/HoudiniRemasterSetpieces.js', wave4: './gameplay/Wave4EmotionJuice.js', ftInstance: './world/FtInstanceSceneryBridge.js', scifiStructures: './world/SciFiMegastructurePlacer.js', syntyFx: './world/SyntyParticleFxPool.js', fpsBridge: './gameplay/FtFpsMeterBridge.js',
  };
  await Promise.all(Object.entries(specs).map(async ([k, p]) => {
    try { mods[k] = await import(p); } catch (e) { console.error(`[main] failed to load ${p}`, e); }
  }));
}

// ---- fallbacks -------------------------------------------------------------------------------
function fallbackKartModel(character) {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: character ? character.color : 0xff0000 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2.4), mat);
  body.position.y = 0.5; body.castShadow = true; root.add(body);
  const anchors = {};
  for (const [n, x, y, z] of [['exhaustL', 0.4, 0.5, -1.3], ['exhaustR', -0.4, 0.5, -1.3], ['wheelRL', 0.8, 0.3, -0.8], ['wheelRR', -0.8, 0.3, -0.8],
    ['wheelFL', 0.8, 0.3, 0.8], ['wheelFR', -0.8, 0.3, 0.8], ['itemHold', 0, 0.6, -1.8]]) {
    const o = new THREE.Object3D(); o.position.set(x, y, z); root.add(o); anchors[n] = o;
  }
  return { root, anchors, animate() {}, setShrunk(s) { root.scale.setScalar(s); }, dispose() { body.geometry.dispose(); mat.dispose(); } };
}
function makeKartModel(character, vehicle = null) {
  if (vehicle && mods.canon && mods.canon.createCanonVehicleModel) {
    try { const canon = mods.canon.createCanonVehicleModel(vehicle.index); if (canon) return canon; } catch (e) { report('canon.model', e); }
  }
  if (mods.models?.createKartModel) { try { return mods.models.createKartModel(character); } catch (e) { report('models.createKartModel', e); } }
  return fallbackKartModel(character);
}

class FallbackAI {
  constructor(kart, track) { this.kart = kart; this.track = track; }
  update() {
    const k = this.kart, tr = this.track;
    const p = tr.getPointAt(((k.trackT || 0) + 25 / (tr.length || 2000)) % 1);
    const dx = p.x - k.position.x, dz = p.z - k.position.z;
    const want = Math.atan2(dx, dz);
    let d = want - k.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
    k.input = { throttle: 1, brake: 0, steer: THREE.MathUtils.clamp(-d * 2, -1, 1), drift: false, item: !!k.item && Math.random() < 0.01, lookBack: false };
  }
}

class FallbackCamera {
  constructor(cam) { this.cam = cam; this.pos = new THREE.Vector3(); this.look = new THREE.Vector3(); }
  snap(k) { this._target(k, this.pos, this.look); this.cam.position.copy(this.pos); this.cam.lookAt(this.look); }
  _target(k, pos, look) {
    const h = k.heading || 0;
    pos.set(k.position.x - Math.sin(h) * 9, k.position.y + 4, k.position.z - Math.cos(h) * 9);
    look.set(k.position.x + Math.sin(h) * 4, k.position.y + 1.2, k.position.z + Math.cos(h) * 4);
  }
  update(dt, k) {
    const p = new THREE.Vector3(), l = new THREE.Vector3();
    this._target(k, p, l);
    const a = 1 - Math.exp(-dt * 6);
    this.pos.lerp(p, a); this.look.lerp(l, a);
    this.cam.position.copy(this.pos); this.cam.lookAt(this.look);
  }
}

// ---------------------------------------------------------------------------------------------
// UI + audio
// ---------------------------------------------------------------------------------------------
const audio = new AudioEngine();
const hud = new HUD(uiRoot);
const menu = new Menu(uiRoot, {
  onStart: (settings) => startRace(settings),
  onResume: () => resume(),
  onRestart: () => { menu.hideAll(); startRace(lastSettings); },
  onQuit: () => goToTitle(),
  onScreen: (s) => { setState(s === 'select' ? 'select' : 'title'); },
});
let input = null;

// ---------------------------------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------------------------------
let state = 'boot';
let prevState = null;
let world = null;
// FTEngine 统计面板（按需启用，默认不挂载）。
let statisticsOverlay = null;
let statisticsPromise = null;
let statisticsScene = null;
let fpsBridge = null;
let lastSettings = { characterIndex: 0, difficulty: 'normal', laps: RACE.laps, players: 1, raceMode: 'cup', racers: 8, vehicles: [0, 1, 2, 3] };
let introTimer = 0;
let resultsShown = false;
let time = 0;
const clock = new THREE.Clock();
const NEUTRAL = Object.freeze({ throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false });

function setState(s) {
  if (state === s) return;
  state = s;
  document.body.dataset.state = s;
  bus.emit('game:state', { state: s });
}

const RACE_STATES = new Set(['intro', 'countdown', 'racing', 'finished']);

// ---------------------------------------------------------------------------------------------
// World lifecycle
// ---------------------------------------------------------------------------------------------
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

/**
 * 解析当前要跑的关卡。?level=N 优先（N 从 1 开始），否则第一关。
 * 关卡数据来自 content/data/levels.json，经 tools/build-data.mjs 生成到 src/generated。
 */
function resolveActiveLevel(preferredIndex = 0) {
  const catalog = mods.levels?.LEVEL_CATALOG;
  if (!Array.isArray(catalog) || catalog.length === 0) return null;
  // 优先级：桥接强制值（验收用） > URL 参数 > 第一关。
  const requested = Number(window.__ftForceLevel ?? new URLSearchParams(window.location.search).get('level'));
  // 优先级：桥接强制值 > 标题页选择 > URL 参数 > 第一关。
  const index = Number.isFinite(Number(window.__ftForceLevel))
    ? Number(window.__ftForceLevel) - 1
    : (Number.isFinite(preferredIndex) && preferredIndex >= 0 ? preferredIndex : (Number.isFinite(requested) && requested >= 1 ? requested - 1 : 0));
  return catalog[Math.min(Math.max(index, 0), catalog.length - 1)];
}

function buildWorld({ mode, characterIndex = 0, difficulty = 'normal', laps = RACE.laps, levelIndex = 0, players = 1, raceMode = 'cup', racers = 8, vehicles = null }) {
  if (!mods.track || !mods.track.createTrack) throw new Error('track.js unavailable');
  if (!mods.kart || !mods.kart.Kart) throw new Error('kart.js unavailable');
  const localCount = mode === 'race' ? Math.max(1, Math.min(4, Math.round(Number(players) || 1))) : 0;
  const modeId = mode === 'race' ? (RACE_MODES.some((m) => m.id === raceMode) ? raceMode : 'cup') : 'cup';
  const trackSpec = buildTrackSpec({ raceMode: modeId, racers: mode === 'race' ? racers : 8 });
  let totalRacers = trackSpec.racerCount;
  let modeLaps = mode !== 'race' ? RACE.laps : modeId === 'escape' ? 1 : (modeId === 'core' || modeId === 'survival') ? 99 : modeId === 'elimination' ? 3 : Math.max(1, Math.round(Number(laps) || RACE.laps));
  const w = {
    mode, difficulty, laps: modeLaps, raceModeId: modeId, trackSpec, karts: [], ais: [], players: [], playerAIs: new Map(), playerInputs: [],
    player: null, playerAI: null, inputRouter: null, splitLayout: null, splitHud: null, upgrades: null, modeController: null,
    rig: null, cameras: [], chases: [], vehicles: null, scene: new THREE.Scene(),
  };
  w.level = resolveActiveLevel(levelIndex); const isOpenWorld = w.level?.trackMode === 'openworld_offroad';
  if (isOpenWorld) { totalRacers = Math.min(16, Math.max(8, totalRacers)); trackSpec.racerCount = totalRacers; modeLaps = Math.min(3, Math.max(2, Number(laps) || 2)); }
  w.track = mods.track.createTrack(w.scene, renderer, w.level, { widthMeters: trackSpec.widthMeters, grid: trackSpec.grid, openWorld: isOpenWorld });
  // 景物层：把已加载的 Synty 道具沿赛道两侧铺开。没有可用模型时返回 null，不影响赛道。
  w.scenery = safe('scenery', () => (!isOpenWorld && mods.scenery ? mods.scenery.populateScenery(w.scene, w.track, w.level) : null));
  // 车辆 LOD 景物（中台 SM_Veh_Buggy_01 lod0/1/2）：缺资源时数量为 0，不影响赛道与赛车。
  w.vehicles = safe('vehicleLod', () => (!isOpenWorld ? createVehicleLodController({ scene: w.scene, track: w.track, level: w.level }) : null));
  // Decision 101 Wave 3: 残阳废土死亡峡谷 theme + industrial Synty props.
  w.theme = safe('wasteland.theme', () => (!isOpenWorld && mods.wasteland ? mods.wasteland.applyWastelandTheme({ scene: w.scene, track: w.track, renderer, level: w.level }) : null));
  w.decor = safe('canyon.decor', () => (!isOpenWorld && mods.canyon ? mods.canyon.populateCanyonDecor({ scene: w.scene, track: w.track }) : null));
  w.houdini = safe('houdini.landmarks', () => (!isOpenWorld && mods.houdini ? mods.houdini.populateHoudiniLandmarks({ scene: w.scene, track: w.track, useLod1: localCount > 1 || totalRacers >= 16, theme: w.theme }) : null));
w.houdiniRemaster = safe('houdini.remaster', () => (!isOpenWorld && mods.houdiniRemaster ? mods.houdiniRemaster.populateHoudiniRemaster({ scene: w.scene, track: w.track, useLod1: localCount > 1 || totalRacers >= 16 }) : null)); w.megastructures = safe('scifi.megastructures', () => (!isOpenWorld && mods.scifiStructures ? mods.scifiStructures.populateSciFiMegastructures({ scene: w.scene, track: w.track, level: w.level, useLod1: localCount > 1 || totalRacers >= 16 }) : null));
w.ftInstance = safe('ftInstance.bridge', () => (!isOpenWorld && mods.ftInstance ? mods.ftInstance.createFtInstanceSceneryBridge({ scene: w.scene, theme: w.theme, houdini: w.houdini }) : null));

  // roster: attract mode = every character in order (kart index == character index)
  let chars;
  if (mode === 'race') {
    const localCharacters = [];
    for (let i = 0; i < localCount; i += 1) localCharacters.push(CHARACTERS[(characterIndex + i) % CHARACTERS.length]);
    const localIds = new Set(localCharacters.map((c) => c.id));
    const others = shuffle(CHARACTERS.filter((c) => !localIds.has(c.id)));
    chars = [...localCharacters, ...others];
    while (chars.length < totalRacers) chars.push(CHARACTERS[chars.length % CHARACTERS.length]);
  } else chars = CHARACTERS.slice();

  const { Kart } = mods.kart;
  const vehicleFor = (index, local) => (mods.canon && mods.canon.pickCanonVehicle ? mods.canon.pickCanonVehicle(vehicles, index, local) : null);
  for (let i = 0; i < totalRacers; i += 1) {
    const character = chars[i % chars.length];
    const isLocalPlayer = mode === 'race' && i < localCount;
    const isPlayer = isLocalPlayer;
    const vehicle = vehicleFor(i, isLocalPlayer);
    const model = makeKartModel(character, vehicle);
    const kart = new Kart({ scene: w.scene, track: w.track, character, isPlayer, index: i, model, vehicle, vehicleIndex: vehicle ? vehicle.index : -1 });
    kart.isLocalPlayer = isLocalPlayer;
    kart.playerSlot = isLocalPlayer ? i : -1;
    w.karts.push(kart);
    if (isLocalPlayer) w.players.push(kart);
  }
  w.player = w.players[0] || null;

  // 多人输入路由（2P+）：键盘拆分 + 最多 4 手柄；1P 继续用 input.js 的 InputController（含触控）。
  if (localCount > 1) {
    w.inputRouter = new MultiPlayerInputRouter({ playerCount: localCount });
    for (let slot = 0; slot < w.players.length; slot += 1) {
      const kart = w.players[slot];
      kart.peekThrottle = () => w.inputRouter?.peekThrottle(kart.playerSlot) ?? 0;
    }
  }

  // grid order: local players mid-pack (1P slot 4/5; 2P-4P slots 4,5,3,6), others shuffled
  const gridOrder = new Array(totalRacers);
  const rest = shuffle(w.karts.filter((k) => !k.isLocalPlayer));
  const localSlots = w.players.length <= 1 ? [4 + ((Math.random() * 2) | 0)] : [4, 5, 3, 6];
  w.players.forEach((kart, slot) => { gridOrder[localSlots[slot] ?? (slot + 3) % totalRacers] = kart; });
  for (let i = 0; i < gridOrder.length; i += 1) if (!gridOrder[i]) gridOrder[i] = rest.shift();

  w.race = new RaceManager({ track: w.track, karts: w.karts, player: w.player, players: w.players, laps: modeLaps, silent: mode !== 'race' });
  w.race.placeOnGrid(gridOrder);

  // Decision 90 Wave 1: in-race scrap dual upgrades + mode rules (attract mode keeps the plain race behavior).
  if (mode === 'race') {
    w.upgrades = safe('upgrades.ctor', () => new ScrapUpgradeSystem({ karts: w.karts, track: w.track, scene: w.scene }));
    w.modeController = safe('mode.ctor', () => new RaceModeController({
      raceMode: modeId, track: w.track, karts: w.karts, players: w.players, race: w.race, upgrades: w.upgrades, scene: w.scene, spec: trackSpec,
      onEnd: (results, meta) => { if (world !== w || !w.race) return; Object.assign(w.race, { ended: true, phase: 'done', results }); setState('finished'); bus.emit('race:end', { results, mode: meta || null }); },
    }));
  }

  const AIClass = (mods.ai && mods.ai.AIDriver) || null;
  for (const k of w.karts) {
    if (k.isLocalPlayer) continue;
    let ai = null;
    if (AIClass) ai = safe('ai.ctor', () => new AIClass(k, w.track, { difficulty: mode === 'race' ? difficulty : 'hard' }));
    w.ais.push(ai || new FallbackAI(k, w.track));
  }

  if (mods.items && mods.items.ItemSystem) w.items = safe('items.ctor', () => new mods.items.ItemSystem({ scene: w.scene, track: w.track, karts: w.karts }));
  if (mods.effects && mods.effects.Effects) w.effects = safe('effects.ctor', () => new mods.effects.Effects(w.scene, camera));

  // 每个本地玩家独立相机与追尾器（1P 只建主相机一条）。
  const createChase = (cam) => (mods.camera && mods.camera.ChaseCamera && safe('camera.ctor', () => new mods.camera.ChaseCamera(cam))) || new FallbackCamera(cam);
  w.rig = new SplitScreenRenderer({ renderer, mainCamera: camera, createChase });
  w.rig.configure(w.players);
  w.cameras = w.rig.cameras;
  w.chases = w.rig.chases;
  w.chase = w.chases[0] || null;
  if (mods.juice && mods.juice.CombatFeelAndDriftJuice) w.juice = safe('juice.ctor', () => new mods.juice.CombatFeelAndDriftJuice({ karts: w.karts, players: w.players, chases: w.chases, cameras: w.cameras, effects: w.effects, scene: w.scene }));
  if (mods.weapons && mods.weapons.DeathRaceWeaponSystem) w.weapons = safe('weapons.ctor', () => new mods.weapons.DeathRaceWeaponSystem({ scene: w.scene, karts: w.karts, players: w.players, track: w.track, items: w.items, effects: w.effects, upgrades: w.upgrades }));
  w.wave4 = safe('wave4.ctor', () => (mods.wave4 && mods.wave4.Wave4EmotionJuice ? new mods.wave4.Wave4EmotionJuice({ scene: w.scene, track: w.track, karts: w.karts, players: w.players, cameras: w.cameras, effects: w.effects, upgrades: w.upgrades, race: w.race, audio, items: w.items, weapons: w.weapons, renderer, vehicles: w.vehicles }) : null));
  w.syntyFx = safe('syntyFx.pool', () => (mods.syntyFx && w.wave4 ? mods.syntyFx.createSyntyParticleFxPool({ scene: w.scene, wave4: w.wave4, karts: w.karts, players: w.players, cameras: w.cameras }) : null));

  if (w.players.length > 1) {
    const size = renderer.getSize(new THREE.Vector2());
    w.splitLayout = computeSplitScreenLayout({ width: size.x, height: size.y, players: w.players.length });
    w.rig.setLayout(w.splitLayout);
  }
  if (isOpenWorld) safe('openworld.director', () => { w.openWorldDirector = new OpenWorldRaceDirector({ world: w, track: w.track, level: w.level }); w.track.attachWorld?.(w); });
  w.ctx = { karts: w.karts, player: w.player || w.karts[0], itemSystem: w.items || null, time: 0 };
  if (w.players.length > 0) safe('camera.snap', () => w.rig.snap(w.players));

  renderPass.scene = w.scene;
  return w;
}

function disposeWorld() {
  const w = world;
  world = null;
  renderPass.scene = fallbackScene;
  if (!w) return;
  safe('dispose.weapons', () => { w.weapons?.dispose?.(); w.theme?.dispose?.(); w.decor?.dispose?.(); });
  safe('dispose.juice', () => w.juice && w.juice.dispose && w.juice.dispose());
  safe('dispose.wave4', () => w.wave4 && w.wave4.dispose && w.wave4.dispose()); safe('dispose.wave7', () => { w.syntyFx?.dispose?.(); w.ftInstance?.dispose?.(); w.megastructures?.dispose?.(); });
  safe('dispose.mode', () => w.modeController && w.modeController.dispose && w.modeController.dispose());
  safe('dispose.upgrades', () => w.upgrades && w.upgrades.dispose && w.upgrades.dispose());
  safe('dispose.items', () => w.items && w.items.dispose && w.items.dispose());
  safe('dispose.effects', () => w.effects && w.effects.dispose && w.effects.dispose());
  for (const k of w.karts) safe('dispose.kart', () => k.dispose && k.dispose());
  safe('dispose.scenery', () => w.scenery && w.scenery.dispose && w.scenery.dispose());
  safe('dispose.vehicleLod', () => w.vehicles && w.vehicles.dispose && w.vehicles.dispose());
  safe('dispose.openworld', () => { w.openWorldDirector?.dispose?.(); });
  safe('dispose.track', () => w.track && w.track.dispose && w.track.dispose());
  safe('dispose.race', () => w.race && w.race.dispose());
  safe('dispose.ai', () => {
    const aiList = new Set([...w.ais, w.playerAI, ...(w.playerAIs ? w.playerAIs.values() : [])]);
    for (const ai of aiList) if (ai && typeof ai.dispose === 'function') ai.dispose();
  });
  safe('dispose.rig', () => w.rig && w.rig.dispose && w.rig.dispose());
  safe('dispose.splitHud', () => w.splitHud && w.splitHud.dispose && w.splitHud.dispose());
  safe('dispose.inputRouter', () => w.inputRouter && w.inputRouter.dispose && w.inputRouter.dispose());
  // sweep anything left in the scene graph
  safe('dispose.scene', () => {
    const seen = new Set();
    const dispTex = (m) => {
      for (const key in m) {
        const v = m[key];
        if (v && v.isTexture && !seen.has(v)) { seen.add(v); v.dispose(); }
      }
    };
    w.scene.traverse((o) => {
      if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) if (!seen.has(m)) { seen.add(m); dispTex(m); m.dispose(); }
      if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose();
    });
    if (w.scene.background && w.scene.background.isTexture) w.scene.background.dispose();
    if (w.scene.environment && w.scene.environment.isTexture) w.scene.environment.dispose();
    w.scene.clear();
  });
  renderer.renderLists.dispose();
}

// 视口尺寸变化时（横竖屏 / 窗口缩放）重算分屏布局，并让 Split HUD 与相机补偿跟上。
function refreshSplitLayout() {
  const w = world;
  if (!w || !w.players || w.players.length < 2 || !w.rig) return;
  const size = renderer.getSize(new THREE.Vector2());
  w.splitLayout = computeSplitScreenLayout({ width: size.x, height: size.y, players: w.players.length });
  w.rig.setLayout(w.splitLayout);
  if (w.splitHud) w.splitHud.resize(w.splitLayout);
}
splitLayoutSync = refreshSplitLayout;

// ---------------------------------------------------------------------------------------------
// Flow
// ---------------------------------------------------------------------------------------------
function buildAttract() {
  disposeWorld();
  try {
    world = buildWorld({ mode: 'attract' });
    world.race.startImmediately();
    // stagger: let them drive for a few seconds instantly so the title shows a spread-out pack
    attractCam.targetIndex = 0; attractCam.switchT = 0;
    uiRoot.classList.remove('no-world');
  } catch (e) {
    report('attract', e);
    disposeWorld();
    uiRoot.classList.add('no-world');
  }
}

function goToTitle() {
  hud.hide(); hud.hideResults();
  audio.setPaused(false);
  audio.setGameplayActive(false);
  resultsShown = false;
  menu.showLoading('载入中…');
  setTimeout(() => {
    buildAttract();
    menu.showTitle();
    setState('title');
    audio.playMusic('menu');
  }, 30);
}

function startRace(settings) {
  lastSettings = { ...lastSettings, ...settings };
  if ((lastSettings.levelIndex ?? 0) === 10 && !lastSettings.__owPreloaded) { setState('loading'); menu.showLoading('载入沙海地形'); import('./world/OpenWorldHoudiniPack.js').then((m) => m.preloadHoudiniSandCanyonPack()).catch(() => null).finally(() => startRace({ __owPreloaded: true })); return; }
  if (trackUnlocks.mode === 'strict' && !trackUnlocks.isUnlocked(Number.isFinite(Number(window.__ftForceLevel)) ? Number(window.__ftForceLevel) - 1 : (lastSettings.levelIndex ?? 0))) { hud.toast(trackUnlocks.lockedMessage(Number.isFinite(Number(window.__ftForceLevel)) ? Number(window.__ftForceLevel) - 1 : (lastSettings.levelIndex ?? 0))); return; }
  hud.hide(); hud.hideResults();
  menu.showLoading('准备战斗');
  audio.setPaused(false);
  audio.stopMusic();
  setState('loading');
  setTimeout(() => {
    disposeWorld();
    try {
      world = buildWorld({ mode: 'race', ...lastSettings });
    } catch (e) {
      report('buildWorld', e);
      menu.showLoading('赛道加载失败 · 查看控制台');
      setTimeout(goToTitle, 2500);
      return;
    }
    resultsShown = false;
    introTimer = 0;
    seenErrors.clear();
    const localCount = world.players.length;
    if (localCount > 1) {
      hud.hide();
      safe('splitHud', () => {
        world.splitHud = new SplitScreenHudManager({ uiRoot, layout: world.splitLayout, track: world.track, laps: lastSettings.laps, players: world.players });
      });
    } else {
      hud.reset({ player: world.player, track: world.track, laps: lastSettings.laps });
      hud.show();
    }
    menu.hideAll();
    audio.setGameplayActive(true);
    uiRoot.classList.remove('no-world');
    setState('intro');
    showIntroCard();
  }, 40);
}

let introCard = null;
function showIntroCard() {
  if (!introCard) introCard = Object.assign(document.createElement('div'), { className: 'intro-card' });
  uiRoot.appendChild(introCard);
  const name = (world && world.track && world.track.name) || '残阳废土峡谷';
  const d = { easy: '50cc', normal: '100cc', hard: '150cc' }[lastSettings.difficulty] || '';
  const splitLabel = (lastSettings.players || 1) > 1 ? ` · ${lastSettings.players}人分屏` : '';
  const modeInfo = RACE_MODES.find((m) => m.id === lastSettings.raceMode);
  const modeLabel = modeInfo ? `${modeInfo.nameZh} · ` : '';
  introCard.innerHTML = `<div class="ic-sub">${modeLabel}${d} · ${lastSettings.laps} 圈${splitLabel}</div><div class="ic-name">${name}</div><div class="ic-skip">按 Enter 跳过</div>`;
  introCard.classList.remove('show'); void introCard.offsetWidth; introCard.classList.add('show');
}
function hideIntroCard() { if (introCard) introCard.classList.remove('show'); }

function beginCountdown() {
  if (state !== 'intro' || !world) return;
  hideIntroCard();
  world.race.startCountdown();
  setState('countdown');
  safe('camera.snap', () => world.rig.snap(world.players));
}

function pause() {
  if (!RACE_STATES.has(state) || resultsShown) return;
  prevState = state;
  setState('paused');
  menu.showPause();
  audio.setPaused(true);
}
function resume() {
  if (state !== 'paused') return;
  menu.hideAll();
  setState(prevState || 'racing');
  audio.setPaused(false);
  clock.getDelta();
}

bus.on('race:go', () => {
  if (state === 'countdown' || (state === 'paused' && prevState === 'countdown')) {
    if (state === 'paused') prevState = 'racing'; else setState('racing');
    audio.playMusic('race');
  }
});
function ensurePlayerAI(w, kart, difficulty = 'hard') {
  if (!w || !kart) return null;
  let ai = w.playerAIs.get(kart);
  if (ai) return ai;
  const AIClass = mods.ai && mods.ai.AIDriver;
  ai = (AIClass && safe('ai.player', () => new AIClass(kart, w.track, { difficulty }))) || new FallbackAI(kart, w.track);
  w.playerAIs.set(kart, ai);
  if (kart === w.player) w.playerAI = ai;
  return ai;
}
bus.on('race:finish', (d) => {
  if (!world || !d || !d.kart || !d.kart.isPlayer) return;
  // hand the finished local kart to an AI so it keeps cruising during the finish camera
  ensurePlayerAI(world, d.kart, 'easy');
  // 多人分屏：所有本地玩家都冲线后才切到 finished；先冲线的由 AI 巡航，其余玩家继续比赛
  const localPlayers = world.players.length ? world.players : [world.player].filter(Boolean);
  if (localPlayers.every((kart) => kart.finished)) setState('finished');
});
bus.on('race:end', (d) => {
  if (!world || world.mode !== 'race') return;
  resultsShown = true;
  const raw = (d && d.results) || world.race.computeResults();
  const ranked = safe('mode.finalize', () => world.modeController?.finalizeResults?.(raw));
  const results = Array.isArray(ranked) && ranked.length ? ranked : raw;
  trackUnlocks.recordFinish(world, results, d && d.mode);
  if (state !== 'finished') setState('finished');
  if (state === 'paused') resume();
  if (world.splitHud) safe('splitHud.hide', () => world.splitHud.hide());
  setTimeout(() => {
    if (!world || !resultsShown) return;
    audio.playMusic('menu');
    hud.showResults(results, {
      laps: world.race.laps,
      onRestart: () => startRace(lastSettings),
      onMenu: () => goToTitle(),
    });
  }, 200);
});

// ---------------------------------------------------------------------------------------------
// Keyboard (global)
// ---------------------------------------------------------------------------------------------
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM' && !e.repeat) {
    const muted = audio.toggleMute();
    hud.toast(muted ? 'SOUND OFF' : 'SOUND ON');
    return;
  }
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (state === 'paused') { if (e.code === 'Escape' || e.code === 'KeyP') { bus.emit('ui:back'); resume(); } }
    else if (RACE_STATES.has(state)) pause();
    return;
  }
  if (state === 'intro' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') && !e.repeat) {
    beginCountdown();
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && state !== 'boot') e.preventDefault();
});
canvas.addEventListener('click', () => { if (state === 'intro') beginCountdown(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && (state === 'racing' || state === 'countdown')) pause(); });

// ---------------------------------------------------------------------------------------------
// Attract-mode camera (title / select): cinematic orbit around a kart, or around the track centre
// ---------------------------------------------------------------------------------------------
const attractCam = {
  targetIndex: 0, switchT: 0, angle: 0,
  pos: new THREE.Vector3(0, 40, 80), look: new THREE.Vector3(), init: false,
  _p: new THREE.Vector3(), _l: new THREE.Vector3(),
};
function updateAttractCamera(dt) {
  const w = world;
  const ac = attractCam;
  ac.angle += dt * (state === 'select' ? 0.28 : 0.16);
  let target = null;
  if (w && w.karts.length) {
    if (state === 'select') target = w.karts[menu.charIndex] || w.karts[0];
    else {
      ac.switchT -= dt;
      if (ac.switchT <= 0) {
        ac.switchT = 9;
        const st = w.race.standings;
        const pick = st[(Math.random() * Math.min(4, st.length)) | 0];
        ac.targetIndex = w.karts.indexOf(pick);
      }
      target = w.karts[ac.targetIndex] || w.karts[0];
    }
  }
  if (target) {
    const close = state === 'select';
    const r = close ? 7.5 : 14 + Math.sin(ac.angle * 0.7) * 3;
    const h = target.heading || 0;
    const a = h + (close ? Math.PI * 0.75 + Math.sin(ac.angle) * 0.5 : ac.angle);
    ac._p.set(target.position.x + Math.sin(a) * r, target.position.y + (close ? 2.6 : 5 + Math.sin(ac.angle * 0.5) * 2), target.position.z + Math.cos(a) * r);
    ac._l.set(target.position.x, target.position.y + (close ? 1.1 : 1.5), target.position.z);
    // lead by velocity so the exponential smoothing below has no steady-state lag behind a moving kart
    const v = target.velocity;
    if (v) { const lead = 1 / 2.5; ac._p.addScaledVector(v, lead); ac._l.addScaledVector(v, lead); }
  } else {
    let cx = 0, cz = 0, span = 200;
    const mm = w && w.track && w.track.minimap && w.track.minimap.bounds;
    if (mm) { cx = (mm.minX + mm.maxX) / 2; cz = (mm.minZ + mm.maxZ) / 2; span = Math.max(mm.maxX - mm.minX, mm.maxZ - mm.minZ); }
    ac._p.set(cx + Math.cos(ac.angle) * span * 0.6, span * 0.3, cz + Math.sin(ac.angle) * span * 0.6);
    ac._l.set(cx, 0, cz);
  }
  const k = ac.init ? 1 - Math.exp(-dt * 2.5) : 1;
  ac.init = true;
  ac.pos.lerp(ac._p, k); ac.look.lerp(ac._l, k);
  camera.position.copy(ac.pos);
  camera.lookAt(ac.look);
  if (camera.fov !== 55) { camera.fov = 55; camera.updateProjectionMatrix(); }
}

// ---------------------------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------------------------
let playerInput = null;
const debug = { autopilot: false };
function simulate(w, dt) {
  time += dt;
  w.ctx.time = time;
  const racing = w.mode === 'race';
  const localPlayers = w.players && w.players.length ? w.players : (w.player ? [w.player] : []);
  const multiplayer = localPlayers.length > 1;
  const resultsThrottle = racing && state === 'finished' && multiplayer;

  // local player input (always drain the controller so edge-triggered presses don't queue up)
  if (racing && localPlayers.length) {
    if (input) safe('input.pause', () => input.consumePressed && input.consumePressed('pause'));
    for (let slot = 0; slot < localPlayers.length; slot += 1) {
      const player = localPlayers[slot];
      let raw = null;
      if (multiplayer && w.inputRouter) raw = safe('inputRouter.getInput', () => w.inputRouter.getInput(slot));
      else if (input) raw = safe('input.getInput', () => input.getInput());
      w.playerInputs[slot] = raw || NEUTRAL;
      if (debug.autopilot && !player.controlsLocked) ensurePlayerAI(w, player, 'hard');
      const playerAI = w.playerAIs.get(player);
      if ((player.finished || debug.autopilot) && playerAI) {
        safe('ai.player', () => playerAI.update(dt, w.ctx));
      } else if (player.controlsLocked) {
        player.input = { ...NEUTRAL };
      } else {
        player.input = raw || { ...NEUTRAL };
      }
    }
    playerInput = w.playerInputs[0] || NEUTRAL;
    safe('upgrade.input', () => mods.upgradeInput && mods.upgradeInput.pollUpgradeInputs(w));
  }

  for (let i = 0; i < w.ais.length; i += 1) {
    const ai = w.ais[i];
    try { ai.update(dt, w.ctx); } catch (e) { report('ai.update', e); }
  }
  for (let i = 0; i < w.karts.length; i += 1) {
    try { w.karts[i].update(dt); } catch (e) { report('kart.update', e); }
  }
  if (mods.kart && mods.kart.resolveKartCollisions) safe('resolveKartCollisions', () => mods.kart.resolveKartCollisions(w.karts));
  if (w.items && !resultsThrottle) safe('items.update', () => w.items.update(dt, time));
  safe('race.update', () => w.race.update(dt));
  if (w.upgrades && !resultsThrottle) safe('upgrades.update', () => w.upgrades.update(dt));
  if (w.modeController) safe('mode.update', () => w.modeController.update(dt));
  if (w.effects) safe('effects.update', () => w.effects.update(dt, w.karts));
  if (w.juice) safe('juice.update', () => w.juice.update(dt, w));
  if (w.weapons) safe('weapons.update', () => w.weapons.update(dt, w));
  if (w.wave4) safe('wave4.update', () => w.wave4.update(dt, w));
  safe('track.update', () => w.track.update && w.track.update(dt, time));
  // keep the sun's shadow frustum centred on the lead local player (single shadow map)
  const focus = racing ? (localPlayers[0] || w.karts[0]) : (w.karts[attractCam.targetIndex] || w.karts[0]);
  if (focus && w.track.setShadowFocus) safe('track.setShadowFocus', () => w.track.setShadowFocus(focus.position));
  // vehicle LOD tracks the nearest of all local cameras (1P: main camera; 2P+: each player camera)
  if (w.vehicles) {
    const cameraPositions = [];
    if (racing && localPlayers.length) {
      for (let slot = 0; slot < localPlayers.length; slot += 1) cameraPositions.push(w.cameras[slot]?.position ?? camera.position);
    } else cameraPositions.push(camera.position);
    const mobile = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    safe('vehicleLod.update', () => w.vehicles.update(cameraPositions, { splitscreen: localPlayers.length > 1, mobile }));
    if (mods.canon && mods.canon.updateCanonVehicleLods) safe('canon.lods', () => mods.canon.updateCanonVehicleLods(w.karts, cameraPositions, { splitscreen: localPlayers.length > 1, racers: w.karts.length }));
  }

  if (racing && state === 'intro') {
    introTimer += dt;
    if (introTimer > 4.0) beginCountdown();
  }
}
// 按需加载 FTEngine 的 profiler 域（?stats=1 或 window.__game.enableStatistics()）。
function enableStatistics() {
  if (statisticsOverlay) return Promise.resolve(true);
  if (statisticsPromise) return statisticsPromise;
  statisticsPromise = import('../vendor/FTEngine/profiler/FtStatisticsOverlay.js')
    .then((module) => {
      const overlay = module.createFtStatisticsOverlay({
        title: '废土狂飙 · FT Statistics',
        position: 'top-right',
        hotkey: 'F3',
      });
      overlay.mount();
      statisticsScene = world?.scene ?? null;
      overlay.bindRenderer(renderer, statisticsScene);
      statisticsOverlay = overlay;
      return true;
    })
    .catch((error) => {
      report('statistics', error);
      statisticsPromise = null;
      return false;
    });
  return statisticsPromise;
}

function frame() {
  requestAnimationFrame(frame);
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 1 / 30);
safe('fps.tick', () => { if (!fpsBridge && mods.fpsBridge?.createFtFpsMeterBridge) fpsBridge = mods.fpsBridge.createFtFpsMeterBridge(); fpsBridge?.tick?.(performance.now()); });
  safe('menu.update', () => menu.update(rawDt, resultsShown ? 'results' : state));

  const w = world;
  if (w) {
    const running = state !== 'paused' && state !== 'loading' && state !== 'boot';
    if (running) simulate(w, dt);

    if (w.mode === 'race' && w.players && w.players.length) {
      if (state !== 'paused') {
        const baseMode = state === 'intro' ? 'intro' : state === 'countdown' ? 'countdown' : 'race';
        // P1-3: split-screen keeps the chase camera on the results screen (orbit view faces the whole pack and dips rAF).
        const modes = w.players.map((player) => (baseMode === 'race' && player.finished && w.players.length <= 1) ? 'finish' : baseMode);
        const lookBacks = w.players.map((_, slot) => !!(state === 'racing' && w.playerInputs[slot] && w.playerInputs[slot].lookBack));
        safe('camera.update', () => w.rig.update(dt, w.players, { modes, lookBacks }));
        if (w.juice) safe('juice.camera', () => w.juice.applyCamera());
        if (w.wave4) safe('wave4.camera', () => w.wave4.applyCamera()); if (w.ftInstance) safe('ftInstance.update', () => w.ftInstance.update(w.cameras || [camera])); if (w.megastructures) safe('megastructures.update', () => w.megastructures.update(w.cameras || [camera], time)); if (w.syntyFx) safe('syntyFx.update', () => w.syntyFx.update(dt, w));
      }
      if (w.players.length > 1) {
        if (w.splitHud && state !== 'paused' && !resultsShown) {
          safe('splitHud.update', () => w.splitHud.update(dt, { players: w.players, karts: w.karts, race: w.race, itemSystem: w.items, track: w.track, time, upgradeSystem: w.upgrades, modeController: w.modeController }));
        }
      } else {
        safe('hud.update', () => hud.update(dt, { player: w.player, karts: w.karts, race: w.race, itemSystem: w.items, track: w.track, time, upgradeSystem: w.upgrades, modeController: w.modeController, weaponSystem: w.weapons }));
      }
    } else {
      updateAttractCamera(dt);
    }
    safe('audio.update', () => audio.update(dt, { player: w.player, karts: w.karts, camera }));
  } else {
    updateAttractCamera(dt);
    safe('audio.update', () => audio.update(dt, { camera }));
  }

  // FTEngine 统计面板（启用时）：每帧采样，场景切换时重新绑定。
  if (statisticsOverlay) {
    const statisticsSceneNow = w?.scene ?? null;
    if (statisticsScene !== statisticsSceneNow) {
      statisticsScene = statisticsSceneNow;
      safe('statistics.bind', () => statisticsOverlay.bindRenderer(renderer, statisticsSceneNow));
    }
    safe('statistics', () => statisticsOverlay.sampleAndUpdate());
  }
  // 分屏走单渲染器多视口轻量路径（无 Bloom）；1P / attract 保持 composer。
  const splitscreen = !!(w && w.mode === 'race' && w.players && w.players.length > 1 && w.rig && w.splitLayout);
  if (w && w.rig && w.rig.setResultsMode) safe('render.splitMode', () => w.rig.setResultsMode(splitscreen && state === 'finished', w, splitscreen && state === 'racing' && w.players.length >= 4 && w.karts.length >= 32));
  if (splitscreen) safe('render.split', () => w.rig.render(w.scene, w.splitLayout));
  else try { composer.render(dt); } catch (e) { report('render', e); }
}
// ---------------------------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------------------------
async function boot() {
  document.body.dataset.state = 'boot';
  menu.showLoading('载入中…');
  requestAnimationFrame(frame);
  await loadModules();
  // 外部模型预加载。失败只记录，不阻塞启动——模型层会自行回退到程序化版本。
  try {
    await preloadModels();
  } catch (error) {
    report('assets.preload', error);
  }
  try { if (mods.canon && mods.canon.preloadCanonVehicles) await mods.canon.preloadCanonVehicles(); } catch (error) { report('canon.preload', error); }
  try { await mods.canyon?.preloadCanyonProps?.(); await mods.syntyHud?.prepareSyntyHud?.(); await mods.art2d?.prepareArt2d?.(); } catch (error) { report('shared.preload', error); }
  try { await mods.weaponAssets?.preloadWeaponAssets?.(); await mods.houdini?.preloadHoudiniLandmarks?.(); await mods.houdiniRemaster?.preloadHoudiniRemaster?.(); await mods.scifiStructures?.preloadSciFiMegastructures?.(); await mods.syntyFx?.preloadSyntyParticleFx?.(); } catch (error) { report('wave31.preload', error); }
  if (mods.input && mods.input.InputController) input = safe('input.ctor', () => new mods.input.InputController());
  if (mods.upgradeInput && mods.upgradeInput.installUpgradeKeyboard) mods.upgradeInput.installUpgradeKeyboard({ getWorld: () => world, getState: () => state });
  // 触控层需要一个稳定的取用入口；这里把当前控制器暴露出去，避免它去猜创建时机。
  window.__ftInputController = () => input;
  if (mods.models && mods.models.createCharacterPortrait) {
    const fn = (c) => mods.models.createCharacterPortrait(c);
    safe('portraits', () => menu.setPortraitProvider(fn));
    hud.setPortraitProvider(fn);
  }
  buildAttract();
  menu.showTitle();
  setState('title');
  audio.playMusic('menu');
  // 统计面板默认不挂载，URL 带 ?stats=1 时按需加载（开发/验收用）。
  if (new URLSearchParams(location.search).has('stats')) enableStatistics();
}
boot();

// ---------------------------------------------------------------------------------------------
// Debug / test hook (implemented in debug/GameDebugBridge.js)
// ---------------------------------------------------------------------------------------------
window.__game = createGameDebugBridge({
  getState: () => state,
  getWorld: () => world,
  getMods: () => mods,
  getDebug: () => debug,
  audio, hud, menu, renderer, camera, bus, PHYSICS,
  describeAssetState,
  enableStatistics,
  getStatistics: () => (statisticsOverlay
    ? { mounted: statisticsOverlay.mounted, visible: statisticsOverlay.visible, statView: statisticsOverlay.statView, snapshot: statisticsOverlay.getLastSnapshot?.() }
    : null),
  startRaceWithDefaults: (s = {}) => startRace({ ...lastSettings, ...s }),
  goToTitle,
  skipIntro: beginCountdown,
  getErrors: () => [...seenErrors],
fpsMeter: () => fpsBridge?.describe?.() || null,
});
