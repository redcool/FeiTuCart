// 触控操作层。职责单一：把屏幕上的虚拟摇杆与按钮，接进引擎现有的 InputController。
// 只在粗指针设备（手机、平板）或 URL 带 touch=1 时启用；桌面键盘与手柄不受影响。
//
// 通用模块分工：
//   floating-joystick  负责手指原点、拖拽向量、死区与摇杆头偏移
//   InputController    负责把模拟量并入既有输入出口（转向斜率、道具边缘触发保持不变）
import { createFloatingJoystickListener } from '../vendor/FTCommonTools/floating-joystick/FloatingJoystickListener.js';

const JOYSTICK_RADIUS_PIXELS = 56;
const JOYSTICK_DEAD_ZONE_PIXELS = 6;

const STYLE_TEXT = `
.ft-touch-layer{position:fixed;inset:0;z-index:40;pointer-events:none}
.ft-touch-joystick{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;
  border-radius:50%;border:2px solid #ffffff3d;background:#0d141c66;display:none}
.ft-touch-joystick[data-active="true"]{display:block}
.ft-touch-knob{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;
  border-radius:50%;background:#ffcf8add;box-shadow:0 0 14px #ffb45466}
.ft-touch-button{position:absolute;pointer-events:auto;min-width:76px;height:64px;
  border-radius:16px;border:1px solid #ffffff33;background:#11172fee;color:#ffcf8a;
  font:700 16px/1 system-ui,sans-serif;letter-spacing:.08em}
.ft-touch-button[data-held="true"]{background:#ffb454;color:#241505}
.ft-touch-button.ft-drift{right:18px;bottom:170px}
.ft-touch-button.ft-item{right:104px;bottom:96px}
`;

function injectStyleOnce() {
  if (document.getElementById('ft-touch-style')) return;
  const styleElement = document.createElement('style');
  styleElement.id = 'ft-touch-style';
  styleElement.textContent = STYLE_TEXT;
  document.head.appendChild(styleElement);
}

function createHoldButton(container, className, label, onHoldChange) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `ft-touch-button ${className}`;
  button.textContent = label;
  button.setAttribute('aria-label', label);

  const press = event => {
    event.preventDefault();
    event.stopPropagation();
    button.dataset.held = 'true';
    onHoldChange(true);
  };
  const release = event => {
    event.stopPropagation();
    button.dataset.held = 'false';
    onHoldChange(false);
  };

  button.addEventListener('pointerdown', press);
  for (const releaseEvent of ['pointerup', 'pointercancel', 'pointerleave']) {
    button.addEventListener(releaseEvent, release);
  }
  container.appendChild(button);
  return button;
}

/**
 * 启动触控层。
 * @param {object} options
 * @param {HTMLElement} options.canvas 摇杆落点所在的画布
 * @param {() => object|null} options.getController 取当前 InputController
 * @returns {{ dispose: () => void } | null} 未启用时返回 null
 */
export function createTouchControls(options) {
  const canvas = options.canvas;
  const getController = options.getController;
  if (!canvas || typeof getController !== 'function') return null;

  injectStyleOnce();

  const layer = document.createElement('div');
  layer.className = 'ft-touch-layer';
  document.body.appendChild(layer);

  // 摇杆视觉：静息时隐藏，按下时出现在手指位置。
  const joystickBase = document.createElement('div');
  joystickBase.className = 'ft-touch-joystick';
  const knob = document.createElement('div');
  knob.className = 'ft-touch-knob';
  joystickBase.appendChild(knob);
  layer.appendChild(joystickBase);

  const joystick = createFloatingJoystickListener({
    element: canvas,
    maximumRadiusPixels: JOYSTICK_RADIUS_PIXELS,
    deadZonePixels: JOYSTICK_DEAD_ZONE_PIXELS,
  });

  // 漂移长按、道具点按。
  createHoldButton(layer, 'ft-drift', '漂移', isHeld => getController()?.setVirtualHeld('drift', isHeld));
  const itemButton = createHoldButton(layer, 'ft-item', '道具', () => {});
  itemButton.addEventListener('pointerdown', () => getController()?.pressVirtual('item'), { passive: true });

  let animationHandle = 0;
  function pump() {
    const controller = getController();
    const state = joystick.getState();

    if (state.active) {
      // 手指位置即摇杆原点；偏移量直接换成摇杆头位移。
      const bounds = canvas.getBoundingClientRect();
      joystickBase.dataset.active = 'true';
      joystickBase.style.left = `${state.originX - bounds.left + bounds.left}px`;
      joystickBase.style.top = `${state.originY}px`;
      knob.style.transform = `translate(${state.knobOffsetX}px, ${state.knobOffsetY}px)`;
      // 上推为加速，下推为刹车；横向为转向。
      controller?.setTouchAnalog({
        steer: state.horizontal,
        throttle: Math.max(0, -state.vertical),
        brake: Math.max(0, state.vertical),
      });
    } else {
      joystickBase.dataset.active = 'false';
      controller?.setTouchAnalog({ steer: 0, throttle: 0, brake: 0 });
    }

    animationHandle = requestAnimationFrame(pump);
  }
  animationHandle = requestAnimationFrame(pump);

  return {
    dispose() {
      cancelAnimationFrame(animationHandle);
      layer.remove();
    },
  };
}

/** 是否应当启用触控层：粗指针设备，或显式带 touch=1。 */
export function shouldEnableTouchControls(search = window.location.search) {
  const searchParameters = new URLSearchParams(search);
  if (searchParameters.get('touch') === '1') return true;
  if (searchParameters.get('touch') === '0') return false;
  return Boolean(window.matchMedia?.('(pointer: coarse)').matches);
}

// 自启动：等引擎创建好 InputController 之后再挂载，避免顺序依赖。
if (typeof window !== 'undefined' && shouldEnableTouchControls()) {
  const waitForController = setInterval(() => {
    const controllerAvailable = typeof window.__ftInputController === 'function'
      ? window.__ftInputController()
      : null;
    if (!controllerAvailable) return;
    clearInterval(waitForController);
    window.__ftTouchControls = createTouchControls({
      canvas: document.getElementById('game-canvas') ?? document.body,
      getController: () => window.__ftInputController?.() ?? null,
    });
  }, 300);
}
