// Shared tuning + roster. Every module reads from here; do not duplicate these values.
import { WEAPON_IDS } from './weapons/WeaponsCatalog.js';

export const GAME_TITLE = '废土狂飙 · 死亡飞车';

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
  { id: 'scavenger',   name: '拾荒者',   color: 0x9a4f2e, accent: 0xe0b57a, skin: 0xc79a78, hat: 'cap',    stats: { speed: 3, accel: 3, handling: 3, weight: 3 } },
  { id: 'mechanic',    name: '机械师',   color: 0x7a6a3a, accent: 0xd8c07a, skin: 0xc79a78, hat: 'cap',    stats: { speed: 3, accel: 4, handling: 3, weight: 2 } },
  { id: 'houndHandler',name: '驯犬者',   color: 0x8a5a6e, accent: 0xe6c28a, skin: 0xc79a78, hat: 'crown',  stats: { speed: 2, accel: 4, handling: 5, weight: 2 } },
  { id: 'recruit',     name: '新兵',     color: 0x4a6478, accent: 0xd0c0a0, skin: 0xc79a78, hat: 'bandana',stats: { speed: 2, accel: 5, handling: 4, weight: 1 } },
  { id: 'bulwark',     name: '铁壁重装', color: 0x5a5a48, accent: 0xffa040, skin: 0x9a8a70, hat: 'horns',  stats: { speed: 5, accel: 1, handling: 2, weight: 5 } },
  { id: 'convoDriver', name: '车队司机', color: 0xb08a3a, accent: 0x4a2a1a, skin: 0xc79a78, hat: 'cap',    stats: { speed: 4, accel: 2, handling: 2, weight: 4 } },
  { id: 'arsenalTech', name: '兵工厂技工', color: 0x4a7078, accent: 0xe0c080, skin: 0xa89a80, hat: 'helmet', stats: { speed: 3, accel: 3, handling: 4, weight: 2 } },
  { id: 'courier',     name: '信使',     color: 0x6e4a7a, accent: 0xd8b060, skin: 0xc79a78, hat: 'bow',    stats: { speed: 2, accel: 4, handling: 4, weight: 1 } },
];

// Decision 101 Wave 3: 12 wasteland deathrace weapons (legacy item ids stay as internal aliases).
export const ITEMS = [...WEAPON_IDS];

// Decision 90 Wave 1: five race modes and three racer-count tiers (1x / 2x / 4x).
export const RACE_MODES = [
  { id: 'elimination', label: '淘汰赛', nameZh: '淘汰赛' },
  { id: 'cup', label: '废土战神杯', nameZh: '废土战神杯' },
  { id: 'core', label: '夺取高熵核心', nameZh: '夺取高熵核心' },
  { id: 'escape', label: '大逃生', nameZh: '大逃生' },
  { id: 'survival', label: '存活赛', nameZh: '存活赛' },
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
