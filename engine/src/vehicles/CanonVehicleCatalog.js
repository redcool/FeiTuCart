// Decision 96 Wave 2 — canon Batch A vehicles (VEH-01 / VEH-04 / VEH-07 / VEH-10).
// Pure data: display names, palette, driving stats used by Kart, and zero-copy asset URLs.
// The GLBs stay outside the repository and are mounted by tools/dev-server.mjs at /shared-assets.
export const CANON_VEHICLES = Object.freeze([
  Object.freeze({
    index: 0, code: 'VEH-01', id: 'veh_01_highway_mule', nameZh: '国道铁骡', shortZh: '铁骡', en: 'Highway Mule',
    faction: '旧厂公路技师团', role: '均衡重装皮卡', weapon: 'WPN-01 转管机枪',
    color: 0xc29b6b, accent: 0xffb454,
    file: 'veh_01_highway_mule.glb', lod1File: 'veh_01_highway_mule.lod1.glb',
    // Driving stats feed Kart (same 1..5 scale as character stats).
    stats: Object.freeze({ speed: 4, accel: 3, handling: 4, weight: 3 }),
    // Menu display bars: 极速 / 加速 / 重甲 / 撞击.
    bars: Object.freeze({ speed: 4, accel: 3, armor: 3, ram: 3 }),
    canonical: Object.freeze({ topSpeedKmh: 142, accelSec: 3.4, control: 7, baseArmor: 124, massT: 2.5 }),
  }),
  Object.freeze({
    index: 1, code: 'VEH-04', id: 'veh_04_ironthorn_raider', nameZh: '铁棘突击车', shortZh: '铁棘', en: 'Ironthorn Raider',
    faction: '荒原油井掠夺帮', role: '高速突击撞击车', weapon: 'WPN-05 链锯大剑',
    color: 0x5a2320, accent: 0xffb454,
    file: 'veh_04_ironthorn_raider.glb', lod1File: 'veh_04_ironthorn_raider.lod1.glb',
    stats: Object.freeze({ speed: 4, accel: 5, handling: 5, weight: 2 }),
    bars: Object.freeze({ speed: 4, accel: 5, armor: 1, ram: 2 }),
    canonical: Object.freeze({ topSpeedKmh: 146, accelSec: 2.9, control: 9, baseArmor: 96, massT: 1.9 }),
  }),
  Object.freeze({
    index: 2, code: 'VEH-07', id: 'veh_07_pingchuan_recon', nameZh: '平川侦察装甲', shortZh: '侦察', en: 'Pingchuan Recon',
    faction: '旧纪元战备残部', role: '装甲稳重侦察车', weapon: 'WPN-02 车载重炮',
    color: 0x4c564a, accent: 0xffb454,
    file: 'veh_07_pingchuan_recon.glb', lod1File: 'veh_07_pingchuan_recon.lod1.glb',
    stats: Object.freeze({ speed: 3, accel: 3, handling: 4, weight: 4 }),
    bars: Object.freeze({ speed: 3, accel: 3, armor: 4, ram: 4 }),
    canonical: Object.freeze({ topSpeedKmh: 140, accelSec: 3.6, control: 6, baseArmor: 138, massT: 3.2 }),
  }),
  Object.freeze({
    index: 3, code: 'VEH-10', id: 'veh_10_unchained_hound', nameZh: '断链试作犬', shortZh: '试作犬', en: 'Unchained Hound',
    faction: '天启早期逆向队', role: '高敏捷试作突袭车', weapon: 'WPN-07 EMP 瘫痪炮',
    color: 0x23272c, accent: 0xf09c38,
    file: 'veh_10_unchained_hound.glb', lod1File: 'veh_10_unchained_hound.lod1.glb',
    stats: Object.freeze({ speed: 5, accel: 5, handling: 5, weight: 1 }),
    bars: Object.freeze({ speed: 5, accel: 5, armor: 1, ram: 1 }),
    canonical: Object.freeze({ topSpeedKmh: 162, accelSec: 2.4, control: 7, baseArmor: 78, massT: 1.7 }),
  }),
]);

export const CANON_VEHICLE_COUNT = CANON_VEHICLES.length;
export const CANON_VEHICLE_SHARED_BASE = '/shared-assets/glb/feitucart-vehicles/';

export function getCanonVehicle(index) {
  const n = CANON_VEHICLES.length;
  const i = ((Math.trunc(Number(index) || 0) % n) + n) % n;
  return CANON_VEHICLES[i];
}

export function pickCanonVehicle(vehicles, index, isLocal = false) {
  const n = CANON_VEHICLES.length;
  const desired = isLocal && Array.isArray(vehicles) ? Number(vehicles[index]) : Number(index);
  const raw = Number.isFinite(desired) ? Math.trunc(desired) : 0;
  return CANON_VEHICLES[((raw % n) + n) % n];
}

export function vehicleDisplayName(index) {
  const v = getCanonVehicle(index);
  return `${v.code} ${v.nameZh}`;
}

export function vehicleShortName(index) {
  const v = getCanonVehicle(index);
  return `${v.code} ${v.shortZh}`;
}

export function vehicleList() {
  return CANON_VEHICLES.map((v) => ({
    code: v.code, id: v.id, nameZh: v.nameZh, role: v.role, faction: v.faction, weapon: v.weapon,
    color: v.color, accent: v.accent, bars: { ...v.bars }, stats: { ...v.stats }, canonical: { ...v.canonical },
  }));
}
