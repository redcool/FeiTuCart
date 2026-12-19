// Decision 101 Wave 3 — 12 wasteland deathrace weapons (legacy item ids remain compatible aliases).
export const WEAPONS = Object.freeze([
  Object.freeze({ id: 'machinegun', code: 'WPN-01', nameZh: '车顶重机枪', shortZh: '重机枪', desc: '双联转管机枪，金橙曳光连射破甲', icon: 'ICON_SM_Wep_AssaultRifle_01.png', socket: 'H1', fallbackPos: [0, 1.32, 0.12], accent: 0xffb454 }),
  Object.freeze({ id: 'cannon', code: 'WPN-02', nameZh: '75mm 重炮', shortZh: '重炮', desc: '车顶重炮，后坐抛壳与剧烈爆炸', icon: 'ICON_SM_Wep_SniperRifle_01.png', socket: 'H1', fallbackPos: [0, 1.42, 0.08], accent: 0xff8a3d }),
  Object.freeze({ id: 'missile_pod', code: 'WPN-03', nameZh: '追踪导弹巢', shortZh: '导弹巢', desc: '多联火箭巢，带锁定框的追踪轰炸', icon: 'ICON_SM_Wep_RPG_01_Mil.png', socket: 'H1', fallbackPos: [0, 1.44, 0.0], accent: 0xff5a36 }),
  Object.freeze({ id: 'ram_shield', code: 'WPN-04', nameZh: '液压冲击盾', shortZh: '冲击盾', desc: '车头带刺钢盾，正面免伤并撞飞敌车', icon: 'ICON_Status_Armor.png', socket: 'H2', fallbackPos: [0, 0.72, 1.48], accent: 0xffc857 }),
  Object.freeze({ id: 'chainsaw', code: 'WPN-05', nameZh: '链锯大剑', shortZh: '链锯剑', desc: '双侧高速链锯，贴身侧斩强顿帧', icon: 'ICON_SM_Wep_ChainSaw_01.png', socket: 'H3', fallbackPos: [0.98, 0.92, -0.22], accent: 0xe8e0cf }),
  Object.freeze({ id: 'flamethrower', code: 'WPN-06', nameZh: '烈焰推进喷射器', shortZh: '烈焰喷射', desc: '车尾双管喷焰推进并灼烧追兵', icon: 'ICON_SM_Prop_GasCan_01.png', socket: 'H4', fallbackPos: [0, 0.86, -1.55], accent: 0xff7a2a }),
  Object.freeze({ id: 'emp', code: 'WPN-07', nameZh: '电磁脉冲发生器', shortZh: '电磁脉冲', desc: '瘫痪全场对手电控与武装四秒', icon: 'ICON_Map_Lightning.png', socket: 'H1', fallbackPos: [0, 1.46, -0.05], accent: 0x7fdcff }),
  Object.freeze({ id: 'mine', code: 'WPN-08', nameZh: '反坦克地雷', shortZh: '地雷', desc: '延时引信的废土地雷，范围掀翻', icon: 'ICON_SM_Prop_Mine_01.png', socket: 'H4', fallbackPos: [0, 0.86, -1.52], accent: 0xff6b3d }),
  Object.freeze({ id: 'tar_barrel', code: 'WPN-09', nameZh: '焦油腐蚀桶', shortZh: '焦油桶', desc: '抛投腐蚀焦油，减速并持续灼烧', icon: 'ICON_Map_Biohazard.png', socket: 'H4', fallbackPos: [0, 0.95, -1.5], accent: 0xa6c94d }),
  Object.freeze({ id: 'shotgun', code: 'WPN-10', nameZh: '车载霰弹炮', shortZh: '霰弹炮', desc: '扇形霰弹近距齐射，多发高伤', icon: 'ICON_SM_Wep_Shotgun_01_Apoc.png', socket: 'H1', fallbackPos: [0, 1.34, 0.1], accent: 0xffb347 }),
  Object.freeze({ id: 'grapple', code: 'WPN-11', nameZh: '钩爪牵引', shortZh: '钩爪', desc: '车头绞盘钩爪，牵制前方敌车', icon: 'ICON_SM_Wep_Bat_Metal_01.png', socket: 'H2', fallbackPos: [0, 0.78, 1.46], accent: 0xd8c4a0 }),
  Object.freeze({ id: 'emergency_armor', code: 'WPN-12', nameZh: '全车应急焊甲', shortZh: '应急焊甲', desc: '焊甲修复车体并短时护盾反弹', icon: 'ICON_Inventory_Armor.png', socket: 'H1', fallbackPos: [0, 1.3, 0.22], accent: 0xffc857 }),
]);

export const WEAPON_IDS = WEAPONS.map((w) => w.id);
export const WEAPON_BY_ID = Object.freeze(Object.fromEntries(WEAPONS.map((w) => [w.id, w])));
export const LEGACY_ITEM_TO_WEAPON = Object.freeze({
  booster_canister: 'flamethrower', booster_trio: 'flamethrower',
  bomb_box: 'mine', piercing_round: 'machinegun', homing_round: 'missile_pod',
  cruise_missile: 'missile_pod', reactor_shield: 'emergency_armor', emp_burst: 'emp',
});
export const ALL_SUPPORTED_ITEMS = Object.freeze([...WEAPON_IDS, ...Object.keys(LEGACY_ITEM_TO_WEAPON)]);

export function weaponForItem(itemId) {
  if (!itemId) return null;
  return WEAPON_BY_ID[itemId] || WEAPON_BY_ID[LEGACY_ITEM_TO_WEAPON[itemId]] || null;
}
export function weaponClassOf(itemId) {
  return weaponForItem(itemId)?.id || null;
}
export function weaponDisplayName(itemId) {
  const w = weaponForItem(itemId);
  return w ? `${w.code} ${w.nameZh}` : (itemId || '');
}
export function weaponShortName(itemId) {
  const w = weaponForItem(itemId);
  return w ? w.shortZh : (itemId || '');
}
export function weaponIconFile(itemId) {
  return weaponForItem(itemId)?.icon || 'ICON_Inventory_Weapon.png';
}
export function isCanonicalWeapon(itemId) {
  return Boolean(WEAPON_BY_ID[itemId]);
}
export function weaponCatalog() {
  return WEAPONS.map((w) => ({ id: w.id, code: w.code, nameZh: w.nameZh, shortZh: w.shortZh, desc: w.desc, icon: w.icon, socket: w.socket }));
}
