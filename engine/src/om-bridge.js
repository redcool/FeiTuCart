// 技术验证用适配层（临时）。
// 职责：把本游戏自己的 window.__game 映射成 OpenGame 工具链认识的 window.__omGame，
// 让无头试玩能读到状态、量到帧率、探测输入与道具模型。
//
// 重要：默认不改动玩法。
// 自动驾驶与自动开局只在 URL 带 verify=1 时启用，仅供自动化测量；
// 正常打开时保持原作流程——标题 → 选人 → 比赛，方向键与漂移全部手操。
const STATE_PHASE_MAP = {
  grid: 'ready',
  countdown: 'ready',
  racing: 'playing',
  done: 'done',
};

const searchParameters = new URLSearchParams(window.location.search);
const isVerificationMode = searchParameters.get('verify') === '1';

// 探测结果：软件渲染下帧率极低，靠"车有没有动"无法证明接线，因此直接读各层输出。
let lastInputProbe = null;
let lastItemProbe = null;

function dispatchKeyboardEvent(type, code) {
  window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
}

function probeKeyboardActions() {
  const controller = typeof window.__ftInputController === 'function' ? window.__ftInputController() : null;
  if (!controller) return { available: false };

  dispatchKeyboardEvent('keydown', 'ArrowUp');
  dispatchKeyboardEvent('keydown', 'ArrowLeft');
  dispatchKeyboardEvent('keydown', 'Space');
  const snapshot = controller.getInput();
  dispatchKeyboardEvent('keyup', 'ArrowUp');
  dispatchKeyboardEvent('keyup', 'ArrowLeft');
  dispatchKeyboardEvent('keyup', 'Space');

  return {
    available: true,
    throttle: snapshot.throttle,
    steer: snapshot.steer,
    drift: snapshot.drift,
  };
}

function probeTouchActions() {
  const controller = typeof window.__ftInputController === 'function' ? window.__ftInputController() : null;
  if (!controller || typeof controller.setTouchAnalog !== 'function') return { available: false };

  controller.setTouchAnalog({ steer: 0.5, throttle: 1, brake: 0 });
  controller.setVirtualHeld('drift', true);
  const snapshot = controller.getInput();
  controller.setTouchAnalog({ steer: 0, throttle: 0, brake: 0 });
  controller.setVirtualHeld('drift', false);

  return {
    available: true,
    throttle: snapshot.throttle,
    steer: snapshot.steer,
    drift: snapshot.drift,
  };
}

// 道具模型探测：直接调建模函数，确认新道具能建出网格，而不是等到赛道上才暴露错误。
function probeItemModel(itemType = 'bomb_box') {
  const models = window.__game?.mods?.models;
  if (!models || typeof models.createItemModel !== 'function') return { available: false, itemType };
  try {
    const model = models.createItemModel(itemType);
    const firstMesh = model?.children?.[0];
    const geometryAttributes = firstMesh?.geometry?.attributes
      ? Object.keys(firstMesh.geometry.attributes)
      : [];
    return {
      available: true,
      itemType,
      built: Boolean(model),
      name: model?.name ?? null,
      childCount: model?.children?.length ?? 0,
      geometryAttributes,
    };
  } catch (error) {
    return { available: true, itemType, built: false, error: String(error?.message ?? error) };
  }
}

function readWorld() {
  const game = window.__game;
  const world = game?.world;
  return { game, world, race: world?.race, player: world?.player };
}

function describeState() {
  const { race, player } = readWorld();
  const position = player?.position ?? { x: 0, z: 0 };
  const isFinished = Boolean(player?.finished);

  let phase = STATE_PHASE_MAP[race?.phase] ?? 'ready';
  if (race?.phase === 'done') phase = isFinished ? 'win' : 'loss';

  return {
    phase,
    selfId: 'player',
    players: { player: { x: position.x, z: position.z, connected: true } },
    lap: (player?.lap ?? 0) + 1,
    laps: race?.laps ?? 3,
    place: player?.place ?? 1,
    hearts: 100,
    score: Math.round((position.x || 0) + (position.z || 0)),
    fps: 0,
    heat: 0,
    energy: 100,
    kills: 0,
    pickups: [],
    enemies: [],
    world: { w: 2000, h: 2000 },
    pursuer: null,
    // 视口适配结果，供验证使用：能直接读出画布尺寸、像素比与建议视场角。
    viewport: typeof window.__viewportLayout === 'function' ? window.__viewportLayout() : null,
    inputProbe: lastInputProbe,
    // 外部资产管线状态：确认 GLB 是否加载成功，取不到时应为空并自动回退程序化版本。
    assets: typeof window.__game?.assets === 'function' ? window.__game.assets() : null,
    // 景物层统计：确认 Synty 道具真的被摆进赛道，而不是只加载了没用。
    scenery: typeof window.__game?.scenery === 'function' ? window.__game.scenery() : null,
    // 当前关卡：确认赛道确实按关卡数据生成。
    level: typeof window.__game?.level === 'function' ? window.__game.level() : null,
    // 推进剂热量 / 过热状态，供行为验证读取。
    kart: typeof window.__game?.kartState === 'function' ? window.__game.kartState() : null,
    // FTEngine 统计面板状态（默认未挂载，启用后可用）。
    statistics: typeof window.__game?.statistics === 'function' ? window.__game.statistics() : null,
    // 本地分屏探针：玩家槽位 / 视口 / 相机 / 速度 / 名次 / 道具 / drawCalls。
    splitscreen: typeof window.__game?.splitState === 'function' ? window.__game.splitState() : null,
    // 车辆 LOD 探针：可用模型、LOD 计数、当前策略。
    vehicleLod: typeof window.__game?.vehicleLod === 'function' ? window.__game.vehicleLod() : null,
    // Decision 90 Wave 1：模式/赛道档位/升级状态。
    decision90: typeof window.__game?.decision90State === 'function' ? window.__game.decision90State() : null,
    canonVehicles: typeof window.__game?.canonVehicleState === 'function' ? window.__game.canonVehicleState() : null,
    wave3: typeof window.__game?.wave3State === 'function' ? window.__game.wave3State() : null,
    probeLog: window.__ftProbeLog ?? [],
    itemProbe: lastItemProbe,
  };
}

window.__omGame = {
  getState: describeState,
  state: describeState,
  start() {
    const { game, race } = readWorld();
    if (!game) return;
    if (race && race.phase !== 'done') return;
    game.startRace({ laps: 3 });
  },
  restart() {
    window.__game?.startRace({ laps: 3 });
  },
  selectLevel() {
    return false;
  },
  sendAction(action) {
    if (action?.restart === true) {
      // 可选同时切关：{ restart: true, level: N }，便于逐关验收。
      if (Number.isFinite(Number(action.level))) window.__ftForceLevel = Number(action.level);
      this.restart();
      return true;
    }
    if (action?.probeKeyboard === true) {
      lastInputProbe = { kind: 'keyboard', ...probeKeyboardActions() };
      return true;
    }
    if (action?.probeTouch === true) {
      lastInputProbe = { kind: 'touch', ...probeTouchActions() };
      return true;
    }
    // 记录探针序列，便于一次运行看清前后状态（否则只留最后一次）。
    const recordProbe = (entry) => {
      window.__ftProbeLog = window.__ftProbeLog ?? [];
      window.__ftProbeLog.push({ at: Math.round(performance.now()), ...entry });
      if (window.__ftProbeLog.length > 12) window.__ftProbeLog.shift();
    };
    if (action?.giveItem) {
      // 验收：发一件道具并立即使用，用于验证道具行为（不参与正式流程）。
      if (typeof window.__game?.bus?.on === 'function' && !window.__ftBombProbeHooked) {
        window.__ftBombProbeHooked = true;
        window.__ftExplosionCount = 0;
        window.__ftCruiseExplosionCount = 0;
        window.__game.bus.on('item:explode', (payload) => {
          if (payload?.kind === 'bomb_box') window.__ftExplosionCount += 1;
          if (payload?.kind === 'cruise_missile') window.__ftCruiseExplosionCount += 1;
        });
      }
      const game = window.__game;
      const ok = game?.giveItem?.(String(action.giveItem)) === true;
      recordProbe({ kind: 'giveItem', itemId: String(action.giveItem), ok, entities: window.__game?.itemEntities?.() ?? null, kart: window.__game?.kartState?.() ?? null });
      lastItemProbe = {
        kind: 'giveItem',
        itemId: String(action.giveItem),
        ok,
        hasGame: Boolean(game),
        hasGiveItem: typeof game?.giveItem === 'function',
        entities: game?.itemEntities?.() ?? null,
      };
      return true;
    }
    if (action?.stepItems) {
      // 验收：确定性推进道具系统，返回逐帧采样（用于观察需要时间积累的行为）。
      const options = typeof action.stepItems === 'object' ? action.stepItems : {};
      const result = window.__game?.debugStepItems?.(options) ?? null;
      recordProbe({ kind: 'stepItems', result });
      lastItemProbe = { kind: 'stepItems', result };
      return true;
    }
    if (action?.probeLevel === true) {
      const info = window.__game?.level?.() ?? null;
      lastItemProbe = { kind: 'level', info };
      recordProbe({ kind: 'level', info });
      return true;
    }
    if (action?.probeEntities === true) {
      recordProbe({ kind: 'entities', types: window.__game?.itemEntities?.() ?? [], explosions: window.__ftExplosionCount ?? 0, cruiseExplosions: window.__ftCruiseExplosionCount ?? 0 });
      lastItemProbe = {
        kind: 'entities',
        types: window.__game?.itemEntities?.() ?? [],
        bombExplosions: window.__ftExplosionCount ?? 0,
        cruiseExplosions: window.__ftCruiseExplosionCount ?? 0,
      };
      return true;
    }
    if (action?.enableStats === true) {
      // 验收：按需启用 FTEngine 统计面板（动态加载 profiler 域）。
      const pending = window.__game?.enableStatistics?.();
      Promise.resolve(pending).then((ok) => {
        recordProbe({ kind: 'enableStats', ok: ok === true });
      });
      return true;
    }
    if (action?.testShieldReflect === true) {
      const info = window.__game?.testShieldReflect?.() ?? null;
      lastItemProbe = { kind: 'shieldReflect', info };
      recordProbe({ kind: 'shieldReflect', info });
      return true;
    }
    if (action?.testEmpLock === true) {
      const info = window.__game?.testEmpLock?.() ?? null;
      lastItemProbe = { kind: 'empLock', info };
      recordProbe({ kind: 'empLock', info });
      return true;
    }
    if (action?.probeKarts === true) {
      const karts = window.__game?.kartList?.() ?? [];
      lastItemProbe = { kind: 'karts', karts };
      recordProbe({ kind: 'karts', karts });
      return true;
    }
    if (action?.probeStats === true) {
      const info = window.__game?.statistics?.() ?? null;
      recordProbe({
        kind: 'statistics',
        present: Boolean(info),
        mounted: info?.mounted === true,
        visible: info?.visible === true,
        fps: info?.snapshot?.fps ?? null,
        drawCalls: info?.snapshot?.drawCalls ?? null,
      });
      lastItemProbe = { kind: 'statistics', info };
      return true;
    }
    if (action?.probeMenu === true) {
      // 菜单探针：确认标题页选项（含关卡）确实接上了，而不是靠肉眼猜。
      const menu = window.__game?.menu;
      lastItemProbe = {
        kind: 'menu',
        settings: typeof menu?.settings === 'object' ? menu.settings : null,
        screen: menu?.screen ?? null,
      };
      return true;
    }
    if (Array.isArray(action?.probeItems)) {
      lastItemProbe = action.probeItems.map(name => probeItemModel(name));
      return true;
    }
    if (action?.probeItem != null) {
      lastItemProbe = probeItemModel(
        typeof action.probeItem === 'string' ? action.probeItem : 'bomb_box',
      );
      return true;
    }
    if (action?.splitRace != null) {
      // 验收：直接开一局本地分屏（players: 1~4），可带关卡 / 圈数 / 角色。
      const spec = typeof action.splitRace === 'object' ? action.splitRace : {};
      const players = Math.max(1, Math.min(4, Math.round(Number(spec.players) || 2)));
      if (Number.isFinite(Number(spec.level))) window.__ftForceLevel = Number(spec.level);
      const settings = { players };
      if (Number.isFinite(Number(spec.characterIndex))) settings.characterIndex = Number(spec.characterIndex);
      if (Number.isFinite(Number(spec.laps))) settings.laps = Number(spec.laps);
      if (typeof spec.difficulty === 'string') settings.difficulty = spec.difficulty;
      if (Number.isFinite(Number(spec.levelIndex))) settings.levelIndex = Number(spec.levelIndex);
      if (typeof spec.raceMode === 'string') settings.raceMode = spec.raceMode;
      if (Number.isFinite(Number(spec.racers))) settings.racers = Number(spec.racers);
      window.__game?.startRace?.(settings);
      lastItemProbe = { kind: 'splitRace', settings };
      recordProbe({ kind: 'splitRace', settings });
      return true;
    }
    if (action?.probeSplit === true) {
      const info = window.__game?.splitState?.() ?? null;
      lastItemProbe = { kind: 'split', info };
      recordProbe({ kind: 'split', info });
      return true;
    }
    if (action?.autopilot != null) {
      const enabled = typeof action.autopilot === 'object' ? action.autopilot.enabled !== false : action.autopilot !== false;
      if (window.__game?.debug) window.__game.debug.autopilot = Boolean(enabled);
      recordProbe({ kind: 'autopilot', enabled: Boolean(enabled) });
      return true;
    }
    if (action?.giveItemAt != null && typeof action.giveItemAt === 'object') {
      const { slot, item } = action.giveItemAt;
      const ok = window.__game?.giveItem?.(String(item), Number(slot) || 0) === true;
      recordProbe({ kind: 'giveItemAt', slot: Number(slot) || 0, item: String(item), ok });
      return true;
    }
    return false;
  },
};

// 仅验证模式：等世界建好后直接开局，并临时开启玩家自动驾驶，用于测量位移与帧率。
// 正常游玩不会走到这里，玩家始终自己开。
if (isVerificationMode) {
  const bootWatchdog = setInterval(() => {
    const { game, race } = readWorld();
    if (!game?.world) return;
    clearInterval(bootWatchdog);
    if (game.debug) game.debug.autopilot = true;
    if (!race || race.phase === 'grid' || race.phase === 'done') game.startRace({ laps: 3 });
  }, 400);
}