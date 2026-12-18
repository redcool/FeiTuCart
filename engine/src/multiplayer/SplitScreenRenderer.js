// 分屏多视口渲染器：每个本地玩家一条独立的 PerspectiveCamera + ChaseCamera 状态，
// 同一个 WebGLRenderer 用 setViewport + setScissor + setScissorTest 顺序渲染 2~4 个视口。
// 分屏走轻量直接渲染路径（不跑 EffectComposer / Bloom，也绝不按视口重复后效）；
// 1P 仍由 main.js 的 composer（Bloom + OutputPass）负责，行为保持不变。

import * as THREE from 'three';

const DEFAULT_FOV = 62;
const MIN_FOV = 20;
const MAX_FOV = 120;

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export class SplitScreenRenderer {
  constructor({ renderer, mainCamera, createChase } = {}) {
    if (!renderer) throw new Error('SplitScreenRenderer requires a renderer');
    if (!mainCamera?.isPerspectiveCamera) throw new Error('SplitScreenRenderer requires a PerspectiveCamera');
    if (typeof createChase !== 'function') throw new Error('SplitScreenRenderer requires createChase');
    this.renderer = renderer;
    this.mainCamera = mainCamera;
    this.createChase = createChase;
    this.cameras = [];
    this.chases = [];
    this.stats = [];
    this.playerCount = 0;
    this.layout = null;
  }

  /** 按本地玩家数创建相机与追尾相机；attract（0 玩家）也保留 1 条主相机/追尾器，兼容旧路径。 */
  configure(players = []) {
    this.dispose();
    this.playerCount = Math.max(1, players.length);
    this.cameras = [this.mainCamera];
    for (let slot = 1; slot < this.playerCount; slot += 1) {
      this.cameras.push(new THREE.PerspectiveCamera(DEFAULT_FOV, 1, 0.1, 3000));
    }
    this.chases = this.cameras.map((camera) => this.createChase(camera));
    this.stats = this.cameras.map(() => ({ drawCalls: 0, triangles: 0 }));
    return this;
  }

  setLayout(layout) { this.layout = layout; }

  /** 让每个本地玩家的相机立刻贴到各自车手身后（进入倒计时 / 重建世界时调用）。 */
  snap(players = []) {
    for (let slot = 0; slot < this.chases.length; slot += 1) {
      const chase = this.chases[slot];
      const player = players[slot];
      if (!chase || !player) continue;
      try {
        chase.snap(player);
      } catch (error) {
        console.warn('[split] chase.snap failed', error);
      }
    }
  }

  /**
   * 每帧推进各追尾相机，并在分屏时按格子的宽高比与 FOV 补偿系数修正投影矩阵。
   * @param {number} dt
   * @param {Array} players 本地玩家车手（按槽位顺序）
   * @param {{modes?: string[], lookBacks?: boolean[]}} options
   */
  update(dt, players = [], { modes = [], lookBacks = [] } = {}) {
    for (let slot = 0; slot < this.chases.length; slot += 1) {
      const chase = this.chases[slot];
      const player = players[slot];
      if (!chase || !player) continue;
      try {
        chase.update(dt, player, { mode: modes[slot] || 'race', lookBack: Boolean(lookBacks[slot]) });
        if (this.playerCount > 1 && this.layout) {
          const cell = this.layout.playerCells[slot];
          const camera = this.cameras[slot];
          if (cell && camera) {
            camera.aspect = cell.aspect;
            camera.fov = clamp(camera.fov * cell.fovScale, MIN_FOV, MAX_FOV);
            camera.updateProjectionMatrix();
          }
        }
      } catch (error) {
        console.warn('[split] chase.update failed', error);
      }
    }
  }

  /** 用单渲染器顺序渲染每个玩家视口；只做直接渲染，不跑 Bloom。 */
  render(scene, layout) {
    if (!scene || !layout || this.playerCount <= 1) return;
    const renderer = this.renderer;
    renderer.setScissorTest(true);
    for (let slot = 0; slot < this.playerCount; slot += 1) {
      const cell = layout.playerCells[slot];
      const camera = this.cameras[slot];
      if (!cell || !camera) continue;
      const viewport = cell.glViewport;
      renderer.setViewport(viewport.x, viewport.y, viewport.width, viewport.height);
      renderer.setScissor(viewport.x, viewport.y, viewport.width, viewport.height);
      renderer.render(scene, camera);
      const info = renderer.info.render;
      this.stats[slot] = { drawCalls: info.calls, triangles: info.triangles };
    }
    this.restore();
  }

  /** 恢复全画布视口/裁剪，避免影响 1P composer 或后续帧。 */
  restore() {
    const size = this.renderer.getSize(new THREE.Vector2());
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, size.x, size.y);
    this.renderer.setScissor(0, 0, size.x, size.y);
  }

  /** 探针用：每个槽位最近一次相机状态与最近一次渲染的 drawCalls / triangles。 */
  probe(players = []) {
    return players.map((player, slot) => {
      const camera = this.cameras[slot];
      return {
        slot,
        camera: camera ? {
          x: Number(camera.position.x.toFixed(1)),
          y: Number(camera.position.y.toFixed(1)),
          z: Number(camera.position.z.toFixed(1)),
          fov: Number(camera.fov.toFixed(1)),
          aspect: Number(camera.aspect.toFixed(3)),
        } : null,
        stats: this.stats[slot] ? { ...this.stats[slot] } : null,
      };
    });
  }

  dispose() {
    for (const chase of this.chases) {
      try {
        if (chase && typeof chase.dispose === 'function') chase.dispose();
      } catch (error) {
        console.warn('[split] chase.dispose failed', error);
      }
    }
    this.chases = [];
    this.cameras = [];
    this.stats = [];
    this.playerCount = 0;
    this.layout = null;
  }
}
