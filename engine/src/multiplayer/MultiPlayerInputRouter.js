// 本地多人多槽输入路由（2P+ 使用；1P 仍由 input.js 的单人 InputController 负责，含触控）。
// 键盘拆分：P1 = WASD + 左 Shift 漂移 + Space/E 道具；P2 = 方向键 + 右 Shift 漂移 + Enter/Ctrl 道具。
// 手柄：原生 Web Gamepad API，最多 4 支独立操控。手柄充足（>= 玩家数）时按 index 对应槽位；
// 手柄不足时优先分给没有键盘的 P3 / P4，再把多余手柄给 P1 / P2（键盘始终可用）。
// 每个槽位独立维护转向斜率与道具/漂移边沿，绝不串键。

const PREVENT = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'NumpadEnter']);
const STICK_DEADZONE = 0.18;
const STEER_RAMP_TIME = 0.08;
const STEER_RELEASE_TIME = 0.06;
const MAX_SLOTS = 4;

// 槽位键盘表：槽位 2 / 3 无键盘（仅手柄）。
const SLOT_KEYBOARD = [
  {
    accelerate: ['KeyW'], brake: ['KeyS'], left: ['KeyA'], right: ['KeyD'],
    drift: ['ShiftLeft'], item: ['Space', 'KeyE'], lookBack: ['KeyC'],
  },
  {
    accelerate: ['ArrowUp'], brake: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'],
    drift: ['ShiftRight'], item: ['Enter', 'NumpadEnter', 'ControlLeft', 'ControlRight'], lookBack: ['Numpad0'],
  },
  null,
  null,
];

const GP = {
  A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7,
  BACK: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15,
};
const GP_ACTIONS = {
  accelerate: [GP.A, GP.RT],
  brake: [GP.B, GP.LT],
  drift: [GP.RB, GP.X],
  item: [GP.LB, GP.Y],
  lookBack: [GP.R3, GP.L3],
  upgradeArmor: [GP.UP],
  upgradeWeapon: [GP.DOWN],
  pause: [GP.START],
  left: [GP.LEFT],
  right: [GP.RIGHT],
  up: [GP.UP],
  down: [GP.DOWN],
};

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function now() {
  return (typeof performance !== 'undefined' ? performance.now() : Date.now());
}

function padButtonValue(pad, index) {
  const button = pad.buttons?.[index];
  if (!button) return 0;
  if (typeof button === 'object') return button.pressed ? Math.max(button.value || 0, 1) : (button.value || 0);
  return button ? 1 : 0;
}

export class MultiPlayerInputRouter {
  constructor({ target = (typeof window !== 'undefined' ? window : null), playerCount = 2 } = {}) {
    this.target = target;
    this.playerCount = Math.max(2, Math.min(MAX_SLOTS, Math.round(Number(playerCount) || 2)));
    this.keys = new Set();
    this._pads = [];
    this._padIndexBySlot = new Array(MAX_SLOTS).fill(-1);
    this._padPollError = null;
    this._lastPoll = -1;
    this.slots = Array.from({ length: MAX_SLOTS }, () => ({
      latch: Object.create(null),
      itemEdge: false,
      gpHeld: Object.create(null),
      gpPrev: Object.create(null),
      gpSteer: 0,
      gpThrottle: 0,
      gpBrake: 0,
      padConnected: false,
      steer: 0,
      lastTime: now(),
      state: { throttle: 0, brake: 0, steer: 0, drift: false, item: false, lookBack: false },
    }));

    this._codeMap = new Map();
    for (let slot = 0; slot < 2; slot += 1) {
      const table = SLOT_KEYBOARD[slot];
      if (!table) continue;
      for (const [action, codes] of Object.entries(table)) {
        for (const code of codes || []) {
          if (!this._codeMap.has(code)) this._codeMap.set(code, []);
          this._codeMap.get(code).push({ slot, action });
        }
      }
    }

    this._onKeyDown = (event) => this._handleKeyDown(event);
    this._onKeyUp = (event) => this._handleKeyUp(event);
    this._onBlur = () => { this.keys.clear(); };
    if (target?.addEventListener) {
      target.addEventListener('keydown', this._onKeyDown, { passive: false });
      target.addEventListener('keyup', this._onKeyUp, { passive: false });
      target.addEventListener('blur', this._onBlur);
    }
  }

  _handleKeyDown(event) {
    if (isTypingTarget(event.target)) return;
    if (PREVENT.has(event.code)) event.preventDefault();
    if (event.repeat || this.keys.has(event.code)) return;
    const entries = this._codeMap.get(event.code) || [];
    for (const { slot, action } of entries) {
      if (!this._keyboardHeld(slot, action)) {
        this.slots[slot].latch[action] = true;
        if (action === 'item') this.slots[slot].itemEdge = true;
      }
    }
    this.keys.add(event.code);
  }

  _handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  _keyboardHeld(slot, action) {
    const table = SLOT_KEYBOARD[slot];
    if (!table) return false;
    const codes = table[action] || [];
    for (const code of codes) if (this.keys.has(code)) return true;
    return false;
  }

  _normalizeSlot(slotIndex) {
    const numeric = Number(slotIndex);
    return Number.isFinite(numeric) ? Math.max(0, Math.min(MAX_SLOTS - 1, Math.trunc(numeric))) : 0;
  }

  /** 按当前玩家数与已连接手柄数，决定每个槽位使用哪支手柄（-1 表示无）。 */
  _assignPads(devices) {
    const assignment = new Array(MAX_SLOTS).fill(-1);
    const connectedIndices = [];
    for (let i = 0; i < devices.length; i += 1) {
      const device = devices[i];
      if (device && device.connected !== false) {
        connectedIndices.push(i);
        if (connectedIndices.length >= MAX_SLOTS) break;
      }
    }
    const allHavePads = connectedIndices.length >= this.playerCount;
    if (allHavePads) {
      for (let slot = 0; slot < this.playerCount; slot += 1) assignment[slot] = connectedIndices[slot];
    } else {
      const queue = [];
      for (let slot = 2; slot < this.playerCount; slot += 1) queue.push(slot);
      for (let slot = 0; slot < Math.min(2, this.playerCount); slot += 1) queue.push(slot);
      for (let cursor = 0; cursor < connectedIndices.length && cursor < queue.length; cursor += 1) {
        assignment[queue[cursor]] = connectedIndices[cursor];
      }
    }
    return assignment;
  }

  _pollGamepads() {
    const timestamp = now();
    if (timestamp === this._lastPoll) return;
    this._lastPoll = timestamp;

    let devices = [];
    try {
      devices = (typeof navigator !== 'undefined' && navigator.getGamepads) ? Array.from(navigator.getGamepads()) : [];
    } catch (error) {
      devices = [];
      this._padPollError = String(error?.message ?? error);
    }
    this._pads = devices;
    this._padIndexBySlot = this._assignPads(devices);

    for (let slot = 0; slot < MAX_SLOTS; slot += 1) {
      const state = this.slots[slot];
      const held = state.gpHeld;
      for (const action in GP_ACTIONS) held[action] = false;
      state.gpSteer = 0;
      state.gpThrottle = 0;
      state.gpBrake = 0;

      const padIndex = this._padIndexBySlot[slot];
      const pad = padIndex >= 0 ? devices[padIndex] : null;
      state.padConnected = Boolean(pad && pad.connected !== false);
      if (state.padConnected) {
        for (const [action, indices] of Object.entries(GP_ACTIONS)) {
          for (const index of indices) {
            if (padButtonValue(pad, index) > 0.35) { held[action] = true; break; }
          }
        }
        state.gpThrottle = Math.max(padButtonValue(pad, GP.A) > 0.5 ? 1 : 0, padButtonValue(pad, GP.RT));
        state.gpBrake = Math.max(padButtonValue(pad, GP.B) > 0.5 ? 1 : 0, padButtonValue(pad, GP.LT));
        const axisX = pad.axes?.[0] ?? 0;
        if (Math.abs(axisX) > STICK_DEADZONE) {
          const normalized = (Math.abs(axisX) - STICK_DEADZONE) / (1 - STICK_DEADZONE);
          state.gpSteer = Math.sign(axisX) * Math.min(1, normalized);
        }
        if (held.left) state.gpSteer = -1;
        if (held.right) state.gpSteer = 1;
        for (const action in GP_ACTIONS) {
          if (held[action] && !state.gpPrev[action]) {
            state.latch[action] = true;
            if (action === 'item') state.itemEdge = true;
          }
        }
      }
      for (const action in GP_ACTIONS) state.gpPrev[action] = held[action];
    }
  }

  /** 读取槽位的 kart.input 形状；item 是单帧边沿。 */
  getInput(slotIndex = 0) {
    this._pollGamepads();
    const slot = this._normalizeSlot(slotIndex);
    const state = this.slots[slot];
    const timestamp = now();
    const dt = Math.min(0.05, Math.max(0, (timestamp - state.lastTime) / 1000));
    state.lastTime = timestamp;

    const keyboardTarget = (this._keyboardHeld(slot, 'right') ? 1 : 0) - (this._keyboardHeld(slot, 'left') ? 1 : 0);
    if (state.gpSteer !== 0) {
      state.steer = state.gpSteer;
    } else if (keyboardTarget === 0) {
      const step = dt / STEER_RELEASE_TIME;
      state.steer = Math.abs(state.steer) <= step ? 0 : state.steer - Math.sign(state.steer) * step;
    } else {
      if (Math.sign(state.steer) === -keyboardTarget) state.steer = 0;
      const step = dt / STEER_RAMP_TIME;
      state.steer = Math.abs(keyboardTarget - state.steer) <= step
        ? keyboardTarget
        : state.steer + Math.sign(keyboardTarget - state.steer) * step;
    }

    const out = state.state;
    out.throttle = Math.max(this._keyboardHeld(slot, 'accelerate') ? 1 : 0, state.gpThrottle);
    out.brake = Math.max(this._keyboardHeld(slot, 'brake') ? 1 : 0, state.gpBrake);
    out.steer = Math.max(-1, Math.min(1, state.steer));
    out.drift = this._keyboardHeld(slot, 'drift') || Boolean(state.gpHeld.drift);
    out.item = state.itemEdge;
    state.itemEdge = false;
    out.lookBack = this._keyboardHeld(slot, 'lookBack') || Boolean(state.gpHeld.lookBack);
    return { ...out };
  }

  /** 不消费边沿，只读当前是否按住某动作（用于起步火箭蓄力等）。 */
  isPressed(slotIndex, action) {
    this._pollGamepads();
    const slot = this._normalizeSlot(slotIndex);
    return this._keyboardHeld(slot, action) || Boolean(this.slots[slot].gpHeld[action]);
  }

  consumePressed(slotIndex, action) {
    this._pollGamepads();
    const slot = this._normalizeSlot(slotIndex);
    if (this.slots[slot].latch[action]) {
      this.slots[slot].latch[action] = false;
      return true;
    }
    return false;
  }

  peekThrottle(slotIndex = 0) {
    this._pollGamepads();
    const slot = this._normalizeSlot(slotIndex);
    const state = this.slots[slot];
    return Math.max(this._keyboardHeld(slot, 'accelerate') ? 1 : 0, state.gpThrottle);
  }

  reset() {
    this.keys.clear();
    for (let slot = 0; slot < MAX_SLOTS; slot += 1) {
      const state = this.slots[slot];
      for (const action in state.latch) state.latch[action] = false;
      state.itemEdge = false;
      state.steer = 0;
      state.gpSteer = 0;
      state.gpThrottle = 0;
      state.gpBrake = 0;
      state.lastTime = now();
    }
  }

  /** 探针用：汇报槽位按键表与手柄绑定，便于确认没有串键。 */
  describe() {
    this._pollGamepads();
    return {
      playerCount: this.playerCount,
      padPollError: this._padPollError,
      slots: this.slots.slice(0, this.playerCount).map((state, slot) => ({
        slot,
        keyboard: slot === 0 ? 'WASD + LShift drift + Space/KeyE item' : slot === 1 ? 'Arrows + RShift drift + Enter/Ctrl item' : null,
        padConnected: state.padConnected,
        padIndex: this._padIndexBySlot[slot],
      })),
    };
  }

  dispose() {
    const target = this.target;
    if (target?.removeEventListener) {
      target.removeEventListener('keydown', this._onKeyDown);
      target.removeEventListener('keyup', this._onKeyUp);
      target.removeEventListener('blur', this._onBlur);
    }
    this.keys.clear();
    this._pads = [];
  }
}
