// 技术验证用适配层（临时）。
// 职责：把 Turbo Kart 自己的 window.__game 映射成 OpenGame 工具链认识的 window.__omGame，
// 让无头试玩能读到状态、量到帧率与位移。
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

// 输入链探测结果：用于在软件渲染下验证键盘与触控是否真的接进了控制器。
// 车动没动受帧率与倒计时影响，不能证明接线，所以直接读控制器输出。
let lastInputProbe = null;

function dispatchKeyboardEvent(type, code) {
  const keyName = code.startsWith('Arrow') ? code : code;
  window.dispatchEvent(new KeyboardEvent(type, { code, key: keyName, bubbles: true }));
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
