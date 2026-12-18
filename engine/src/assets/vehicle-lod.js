// 赛道车辆 LOD 控制器：接入中台减面后的车辆资产 SM_Veh_Buggy_01.lod0 / lod1 / lod2。
// 说明：FeiTuCart 的赛车实体是 models.js 的程序化卡丁车（车手 / 头饰 / 涂装是角色辨识的一部分，且比 9.5k 面 GLB 更轻）；
// 因此这里把 Synty 改装越野车作为赛道两侧的废土车辆景物使用，按“最近本地相机距离 + 是否分屏”在 lod0/1/2 间切换，
// 多人分屏与远距车辆优先 LOD1 / LOD2。缺任何外部商业模型时整组跳过，程序化卡丁车与场景照常运行。

import * as THREE from 'three';
import { getModel, isModelLoaded } from './asset-loader.js';

export const VEHICLE_LOD_MODELS = Object.freeze(['syntyBuggy', 'syntyBuggyLod1', 'syntyBuggyLod2']);
export const VEHICLE_LOD_POLICY = Object.freeze({
  singleNear: 22,   // 1P: 0~22m 用 lod0
  singleMid: 60,    // 1P: 22~60m 用 lod1，>60m 用 lod2
  splitNear: 26,    // 2P+: <=26m 优先 lod1，更远用 lod2（不使用 lod0）
});

/**
 * 纯函数：按相机距离、是否分屏与是否移动端选择 LOD 级别 0/1/2。
 */
export function selectVehicleLodLevel(distance, { splitscreen = false, mobile = false } = {}) {
  const numeric = Number.isFinite(distance) ? distance : Infinity;
  if (splitscreen) return numeric <= VEHICLE_LOD_POLICY.splitNear ? 1 : 2;
  if (mobile) return numeric <= VEHICLE_LOD_POLICY.singleMid ? 1 : 2;
  if (numeric <= VEHICLE_LOD_POLICY.singleNear) return 0;
  if (numeric <= VEHICLE_LOD_POLICY.singleMid) return 1;
  return 2;
}

function resolveAvailableLevel(models, desired) {
  if (!models || models.length === 0) return -1;
  if (models[desired]) return desired;
  for (let offset = 1; offset <= 2; offset += 1) {
    if (models[desired + offset]) return desired + offset;
    if (models[desired - offset]) return desired - offset;
  }
  return -1;
}

/**
 * 在赛道两侧摆放若干辆 Synty 越野车，并维护每辆车的 LOD 可见性。
 * @param {{scene: THREE.Scene, track: object, level: object|null}} options
 */
export function createVehicleLodController({ scene, track, level = null } = {}) {
  const available = VEHICLE_LOD_MODELS.filter((name) => isModelLoaded(name));
  const group = new THREE.Group();
  group.name = 'vehicle-lod';
  const placements = [];
  const density = Number.isFinite(level?.scenery?.density) ? level.scenery.density : 1;
  const targetCount = available.length > 0 ? Math.max(2, Math.min(8, Math.round(5 * density))) : 0;
  const phase = Math.random();

  for (let index = 0; index < targetCount; index += 1) {
    const t = (index + 0.15 + phase + Math.random() * 0.5) / targetCount;
    const side = Math.random() < 0.5 ? -1 : 1;
    const point = track.getPointAt(((t % 1) + 1) % 1);
    const tangent = track.getTangentAt(((t % 1) + 1) % 1);
    const right = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const wallOffsets = track.getWallOffsets(((t % 1) + 1) % 1);
    const wallDistance = Math.abs(side > 0 ? wallOffsets.right : wallOffsets.left);
    const distance = wallDistance + 6 + Math.random() * 20;

    const node = new THREE.Group();
    node.position.set(point.x + right.x * side * distance, 0, point.z + right.z * side * distance);
    node.rotation.y = Math.random() * Math.PI * 2;
    node.scale.setScalar(1.2 + Math.random() * 0.4);

    const models = [];
    for (const name of VEHICLE_LOD_MODELS) {
      let clone = null;
      if (available.includes(name)) clone = getModel(name);
      if (clone) {
        clone.visible = false;
        node.add(clone);
      }
      models.push(clone);
    }
    group.add(node);
    placements.push({ node, models, currentLod: -1, visibleLevel: -1, distance: null });
  }

  if (placements.length > 0) scene.add(group);

  let cameraCount = 0;
  let splitscreen = false;
  let mobile = false;
  const counts = [0, 0, 0];

  function refreshCounts() {
    counts[0] = 0;
    counts[1] = 0;
    counts[2] = 0;
    for (const placement of placements) {
      if (placement.visibleLevel >= 0 && placement.visibleLevel <= 2) counts[placement.visibleLevel] += 1;
    }
  }

  return {
    group,
    placements,
    available,
    get count() { return placements.length; },

    /**
     * 每帧由主循环调用：传入所有本地相机（或 1P 主相机）的位置，按最近距离切换 LOD。
     */
    update(cameraPositions = [], options = {}) {
      splitscreen = Boolean(options.splitscreen);
      mobile = Boolean(options.mobile);
      cameraCount = cameraPositions.length;
      if (placements.length === 0) return;
      for (const placement of placements) {
        let nearest = Infinity;
        for (const position of cameraPositions) {
          const dx = position.x - placement.node.position.x;
          const dy = (position.y || 0) - 1.2;
          const dz = position.z - placement.node.position.z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (distance < nearest) nearest = distance;
        }
        const desired = selectVehicleLodLevel(nearest, { splitscreen, mobile });
        placement.distance = Number.isFinite(nearest) ? Number(nearest.toFixed(1)) : null;
        const visibleLevel = resolveAvailableLevel(placement.models, desired);
        if (visibleLevel !== placement.visibleLevel) {
          placement.visibleLevel = visibleLevel;
          for (let lod = 0; lod < placement.models.length; lod += 1) {
            const model = placement.models[lod];
            if (model) model.visible = lod === visibleLevel;
          }
          placement.currentLod = visibleLevel;
        }
      }
      refreshCounts();
    },

    describe() {
      refreshCounts();
      return {
        enabled: placements.length > 0,
        available: available.slice(),
        count: placements.length,
        counts: counts.slice(),
        splitscreen,
        mobile,
        cameras: cameraCount,
        policy: { ...VEHICLE_LOD_POLICY },
        models: VEHICLE_LOD_MODELS.slice(),
      };
    },

    dispose() {
      if (group.parent) group.parent.remove(group);
      placements.length = 0;
    },
  };
}
