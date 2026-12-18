// 外部模型清单。资源使用方式有两种：
//   1) 外部资产：这里的 GLB 文件（本项目选用 Kenney Car Kit，CC0，可随仓库分发）
//   2) 程序化生成：由代码或数据配方即时构建（见 models.js 与将来的 procedural-models.json）
// 两种方式共用同一套逻辑：能拿到外部模型就用它，拿不到自动回退程序化版本，游戏不会因为缺资源而失败。
export const ASSET_MANIFEST = Object.freeze({
  // 炸弹盒：木质弹药箱，正好对上"铁皮箱里塞炸药"的设定
  bombBoxCrate: {
    file: 'assets/models/box.glb',
    targetHeight: 1.0,
    description: '炸弹盒箱体（Kenney box）',
  },
  // 赛道上的路锥与废料，用来替换纯色方块
  trackCone: {
    file: 'assets/models/cone.glb',
    targetHeight: 0.9,
    description: '路锥（Kenney cone）',
  },
  trackConeFlat: {
    file: 'assets/models/cone-flat.glb',
    targetHeight: 0.35,
    description: '扁平路标（Kenney cone-flat）',
  },
  trackTyre: {
    file: 'assets/models/debris-tire.glb',
    targetHeight: 0.8,
    description: '废轮胎（Kenney debris-tire）',
  },
  trackBumper: {
    file: 'assets/models/debris-bumper.glb',
    targetHeight: 0.5,
    description: '保险杠残骸（Kenney debris-bumper）',
  },
  trackPlate: {
    file: 'assets/models/debris-plate-a.glb',
    targetHeight: 0.35,
    description: '装甲碎片（Kenney debris-plate-a）',
  },
  // Synty POLYGON Apocalypse 系列（商业授权，仅本地；缺失时自动回退程序化版本）
  // 导出器会剥离内嵌贴图并写占位材质，因此这里声明共用图集，由加载器统一贴图。
  syntyBuggy: {
    file: 'assets/models/synty/veh-buggy.glb',
    targetHeight: 1.9,
    atlas: 'assets/models/synty/atlas/vehicle-atlas.jpg',
    description: '废土改装越野车（Synty Apocalypse）',
  },
  // 中台减面车辆 LOD（SM_Veh_Buggy_01）：lod1 约 9,511 三角面、lod2 约 5,319 三角面，
  // 与 syntyBuggy（lod0）共享车辆图集；缺失时 loader 记录失败并回退可用 LOD / 程序化场景。
  syntyBuggyLod1: {
    file: 'assets/models/synty/veh-buggy.lod1.glb',
    targetHeight: 1.9,
    atlas: 'assets/models/synty/atlas/vehicle-atlas.jpg',
    description: '废土改装越野车 LOD1（Synty Apocalypse 减面）',
  },
  syntyBuggyLod2: {
    file: 'assets/models/synty/veh-buggy.lod2.glb',
    targetHeight: 1.9,
    atlas: 'assets/models/synty/atlas/vehicle-atlas.jpg',
    description: '废土改装越野车 LOD2（Synty Apocalypse 减面）',
  },

  syntyBarrier: {
    file: 'assets/models/synty/prop-barrier.glb',
    targetHeight: 0.9,
    atlas: 'assets/models/synty/atlas/props-atlas.jpg',
    description: '混凝土隔离墩（Synty Apocalypse）',
  },
  syntyDeadTree: {
    file: 'assets/models/synty/env-tree-dead.glb',
    targetHeight: 4.5,
    atlas: 'assets/models/synty/atlas/props-atlas.jpg',
    description: '枯树（Synty Apocalypse）',
  },
  syntyCarWrecked: {
    file: 'assets/models/synty/prop-car-wrecked.glb',
    targetHeight: 1.6,
    atlas: 'assets/models/synty/atlas/vehicle-atlas.jpg',
    description: '烧毁的废车（Synty Apocalypse）',
  },
  syntyBarricade: {
    file: 'assets/models/synty/prop-barricade.glb',
    targetHeight: 1.2,
    atlas: 'assets/models/synty/atlas/props-atlas.jpg',
    description: '路障（Synty Apocalypse）',
  },
  syntyTirePile: {
    file: 'assets/models/synty/prop-tire-pile.glb',
    targetHeight: 1.1,
    atlas: 'assets/models/synty/atlas/props-atlas.jpg',
    description: '废轮胎堆（Synty Apocalypse）',
  },
  syntyRock: {
    file: 'assets/models/synty/env-rock.glb',
    targetHeight: 1.8,
    atlas: 'assets/models/synty/atlas/props-atlas.jpg',
    description: '荒原岩石（Synty Apocalypse）',
  },
  syntyPineTree: {
    file: 'assets/models/synty/env-tree-pine.glb',
    targetHeight: 9,
    atlas: 'assets/models/synty/atlas/props-atlas.jpg',
    description: '高大松树（Synty Apocalypse）',
  },
  trackSpoiler: {
    file: 'assets/models/debris-spoiler-a.glb',
    targetHeight: 0.45,
    description: '尾翼残骸（Kenney debris-spoiler-a）',
  },
});

/** 资源授权说明，随清单一并对外可见，避免误用。 */
export const ASSET_LICENSES = Object.freeze({
  'Kenney Car Kit': {
    author: 'Kenney (www.kenney.nl)',
    license: 'CC0 1.0',
    usage: '可自由用于商业项目，可随代码仓库一并分发',
    licenseFile: 'assets/models/LICENSE-kenney-car-kit.txt',
  },
});
