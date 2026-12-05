// 赛道景物层。职责单一：把已加载的外部模型沿赛道两侧摆放，填补"只有护栏、没有环境"的空白。
// 它不改动赛道几何，只往场景里加一层可整体移除的装饰；模型缺失时整层跳过，游戏照常运行。
import * as THREE from '../vendor/three/three.module.js';
import { getModel, isModelLoaded } from './assets/asset-loader.js';

/**
 * 摆放规则。count 是按赛道上均匀分布的数量，nearEdge 是离护栏的最近距离，
 * spread 是向外扩散的随机范围，scaleRange 是每个实例的缩放区间。
 */
const SCATTER_LAYOUT = [
  { model: 'syntyPineTree', count: 26, nearEdge: 7, spread: 30, scaleRange: [0.75, 1.35] },
  { model: 'syntyDeadTree', count: 22, nearEdge: 5, spread: 26, scaleRange: [0.8, 1.5] },
  { model: 'syntyRock', count: 20, nearEdge: 4, spread: 34, scaleRange: [0.6, 1.8] },
  { model: 'syntyBarrier', count: 18, nearEdge: 1.5, spread: 4, scaleRange: [0.9, 1.1] },
  { model: 'syntyBarricade', count: 14, nearEdge: 2, spread: 6, scaleRange: [0.9, 1.2] },
  { model: 'syntyTirePile', count: 12, nearEdge: 3, spread: 10, scaleRange: [0.8, 1.3] },
  { model: 'syntyCarWrecked', count: 9, nearEdge: 8, spread: 24, scaleRange: [0.85, 1.15] },
];

// 各关的景物倾向：同一种道具在不同关卡的数量倍率。数值来自关卡设计（scenery.kind）。
const SCENERY_KIND_WEIGHTS = Object.freeze({
  sandMound: { syntyRock: 1.8, syntyDeadTree: 0.5, syntyPineTree: 0.15, syntyBarrier: 0.8 },
  grassland: { syntyPineTree: 1.5, syntyBarrier: 0.7, syntyRock: 0.5 },
  forest: { syntyPineTree: 2.0, syntyDeadTree: 1.4, syntyRock: 0.5, syntyCarWrecked: 0.4 },
  subway: { syntyBarricade: 2.0, syntyCarWrecked: 1.4, syntyTirePile: 1.2, syntyPineTree: 0, syntyDeadTree: 0.2 },
  highway: { syntyCarWrecked: 1.8, syntyBarrier: 1.4, syntyDeadTree: 0.8, syntyPineTree: 0.4 },
  cityBlock: { syntyBarrier: 1.8, syntyBarricade: 1.4, syntyCarWrecked: 1.2, syntyPineTree: 0.2 },
  factory: { syntyTirePile: 1.8, syntyBarricade: 1.5, syntyDeadTree: 0.4, syntyPineTree: 0 },
  lab: { syntyBarricade: 1.6, syntyTirePile: 0.8, syntyPineTree: 0, syntyDeadTree: 0.2 },
  pharma: { syntyBarricade: 1.6, syntyPineTree: 0.3, syntyDeadTree: 0.4 },
  desertPark: { syntyRock: 1.6, syntyDeadTree: 1.2, syntyPineTree: 0.3 },
});

/**
 * 摆放道具。
 * @param {THREE.Scene} scene 场景
 * @param {object} track 赛道对象（需要 getPointAt / getTangentAt / getWallOffsets）
 * @param {object|null} level 关卡定义；提供 scenery.density 与 scenery.kind
 */
export function populateScenery(scene, track, level = null) {
  const densityMultiplier = Number.isFinite(level?.scenery?.density) ? level.scenery.density : 1;
  const kindWeights = SCENERY_KIND_WEIGHTS[level?.scenery?.kind ?? ''] ?? {};
  const group = new THREE.Group();
  group.name = 'scenery';

  // 相位错开，避免同一圈里各类道具在同一个 t 上排成一条直线。
  let phase = Math.random();
  const placements = {};

  for (const entry of SCATTER_LAYOUT) {
    if (!isModelLoaded(entry.model)) continue;

    const kindWeight = kindWeights[entry.model] ?? 1;
    const targetCount = Math.round(entry.count * densityMultiplier * kindWeight);
    if (targetCount <= 0) continue;

    for (let index = 0; index < targetCount; index += 1) {
      const clone = getModel(entry.model);
      if (!clone) continue;

      // 均匀分布 + 抖动：既不会堆在一起，也不会整齐得像栅栏。
      const t = (index + phase + Math.random() * 0.6) / targetCount;
      const side = Math.random() < 0.5 ? -1 : 1;

      const point = track.getPointAt(t);
      const tangent = track.getTangentAt(t);
      // 赛道横向单位向量：把切线在水平面内旋转 90 度。
      const right = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();

      const wallOffsets = track.getWallOffsets(t);
      const wallDistance = Math.abs(side > 0 ? wallOffsets.right : wallOffsets.left);
      const distance = wallDistance + entry.nearEdge + Math.random() * entry.spread;

      clone.position.set(
        point.x + right.x * side * distance,
        0,
        point.z + right.z * side * distance,
      );
      clone.rotation.y = Math.random() * Math.PI * 2;

      const [minimumScale, maximumScale] = entry.scaleRange;
      clone.scale.multiplyScalar(minimumScale + Math.random() * (maximumScale - minimumScale));

      group.add(clone);
      placements[entry.model] = (placements[entry.model] ?? 0) + 1;
    }
    phase += 0.37;
  }

  const totalCount = Object.values(placements).reduce((sum, value) => sum + value, 0);
  if (totalCount === 0) {
    // 一个模型都没加载成功时不加空组，避免场景里多出一个无用节点。
    return null;
  }

  scene.add(group);

  return {
    group,
    placements,
    totalCount,
    dispose() {
      // 几何体与材质由资产缓存共享，这里只移除实例，不销毁共享资源。
      scene.remove(group);
    },
  };
}
