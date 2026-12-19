// Shared tuning + roster. Every module reads from here; do not duplicate these values.

export const GAME_TITLE = '废土狂飙';

export const RACE = {
  laps: 3,
  racers: 8,
  countdownSeconds: 3,
};

// World scale: 1 unit = 1 meter. Y is up. Track lies roughly in the XZ plane.
export const PHYSICS = {
  gravity: 38,
  kartRadius: 1.3,          // collision radius (kart vs kart / wall / items)
  maxSpeed: 38,             // base top speed on road (units/s) before stat modifiers
  reverseMaxSpeed: 12,
  accel: 22,
  brakeDecel: 45,
  coastDecel: 8,
  offroadMaxSpeedFactor: 0.45,
  boostSpeedBonus: 16,      // added to max speed while boosting
  miniTurboTimes: [0.65, 0.85, 1.05], // blue, orange, purple turbo burst durations (s) — Wave 2 stronger feel
  driftChargeThresholds: [0.9, 1.9, 3.0], // seconds of drifting needed to reach each level
  boosterBoostTime: 1.3,
  // 推进剂过热：短时间连用（三连推进剂正好三发）会过热，期间不能再加速且极速打折。
  boosterHeatPerUse: 1 / 3,
  boosterHeatCoolPerSecond: 0.6,
  boosterOverheatTime: 2.5,
  boosterOverheatSpeedFactor: 0.85,
  // 反应堆护盾：4.5 秒无敌（不含持续加速）；激活时脉冲把 11 米内对手打转，受击时把攻击者反弹。
    shieldTime: 4.5,
    shieldPulseRadius: 11,
    // 电磁脉冲弹：命中除自己外全部对手，被干扰期间熄火、降速、无法加速、无法使用道具。
    empJamTime: 4,
    empSpeedFactor: 0.85,
  spinOutTime: 1.1,
  tumbleTime: 1.6,
  lightningShrinkTime: 5,
};

// stats are 1..5. speed -> top speed, accel -> acceleration, handling -> turn rate/drift,
// weight -> bump resolution (heavier pushes lighter).
export const CHARACTERS = [
  // 八个车手都是废土上讨生活的身份，数值沿用原有 speed / accel / handling / weight 分档。
  { id: 'scavenger',   name: '拾荒者',   color: 0xe53935, accent: 0xffffff, skin: 0xffcc99, hat: 'cap',    stats: { speed: 3, accel: 3, handling: 3, weight: 3 } },
  { id: 'mechanic',    name: '机械师',   color: 0x43a047, accent: 0xffffff, skin: 0xffcc99, hat: 'cap',    stats: { speed: 3, accel: 4, handling: 3, weight: 2 } },
  { id: 'houndHandler',name: '驯犬者',   color: 0xf06292, accent: 0xfff176, skin: 0xffe0bd, hat: 'crown',  stats: { speed: 2, accel: 4, handling: 5, weight: 2 } },
  { id: 'recruit',     name: '新兵',     color: 0x1e88e5, accent: 0xffffff, skin: 0xffe0bd, hat: 'bandana',stats: { speed: 2, accel: 5, handling: 4, weight: 1 } },
  { id: 'bulwark',     name: '铁壁重装', color: 0x2e7d32, accent: 0xff8f00, skin: 0x9ccc65, hat: 'horns',  stats: { speed: 5, accel: 1, handling: 2, weight: 5 } },
  { id: 'convoDriver', name: '车队司机', color: 0xfdd835, accent: 0x6a1b9a, skin: 0xffcc99, hat: 'cap',    stats: { speed: 4, accel: 2, handling: 2, weight: 4 } },
  { id: 'arsenalTech', name: '兵工厂技工', color: 0x00acc1, accent: 0xfff9c4, skin: 0xaed581, hat: 'helmet', stats: { speed: 3, accel: 3, handling: 4, weight: 2 } },
  { id: 'courier',     name: '信使',     color: 0x8e24aa, accent: 0xffeb3b, skin: 0xffe0bd, hat: 'bow',    stats: { speed: 2, accel: 4, handling: 4, weight: 1 } },
];

export const ITEMS = ['booster_canister', 'booster_trio', 'bomb_box', 'piercing_round', 'homing_round', 'reactor_shield', 'emp_burst', 'cruise_missile'];

// Decision 90 Wave 1: five race modes and three racer-count tiers (1x / 2x / 4x).
export const RACE_MODES = [
  { id: 'elimination', label: 'ELIMINATION', nameZh: '淘汰赛' },
  { id: 'cup', label: 'WASTELAND CUP', nameZh: '废土战神杯' },
  { id: 'core', label: 'CORE HEIST', nameZh: '夺取高熵核心' },
  { id: 'escape', label: 'GREAT ESCAPE', nameZh: '大逃生' },
  { id: 'survival', label: 'SURVIVAL', nameZh: '存活赛' },
];
export const RACER_COUNTS = [8, 16, 32];

export const DIFFICULTY = {
  easy:   { aiSpeedFactor: 0.86, aiSkill: 0.55, rubberBand: 0.08 },
  normal: { aiSpeedFactor: 0.94, aiSkill: 0.75, rubberBand: 0.12 },
  hard:   { aiSpeedFactor: 1.00, aiSkill: 0.95, rubberBand: 0.16 },
};

export const KEYS = {
  accelerate: ['ArrowUp', 'KeyW'],
  brake: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  drift: ['Space', 'ShiftRight'],
  item: ['KeyE', 'ShiftLeft', 'KeyX'],
  lookBack: ['KeyC'],
  pause: ['Escape', 'KeyP'],
};
