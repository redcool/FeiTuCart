// Decision 115 Wave 7 — zero-copy FTCommonTools/ft-instance bridge for static scenery (3 LOD tiers + frustum batching).
// Takes over the pooled 128 road-shoulder pieces + 108 old-Houdini canyon rocks (7 pools / 236 instances), hides the
// original InstancedMeshes while active, and restores them untouched when /ft-common is absent or ?shared=off.
import * as THREE from 'three';
import { sharedAssetsEnabled } from '../assets/SharedAssetGate.js';
import { getHoudiniRockPrototype } from './HoudiniLandmarks.js';

const LOD0_DISTANCE = 45;
const LOD1_DISTANCE = 130;
const CULL_DISTANCE = 6000;

export function createFtInstanceSceneryBridge({ scene = null, theme = null, houdini = null } = {}) {
  const mounted = typeof window !== 'undefined' && window.__ftCommonMounted === true && sharedAssetsEnabled();
  const state = {
    mode: mounted ? 'ft-instance-loading' : 'legacy-instanced-fallback', ready: false, active: false, mounted,
    totalInstances: 0, visibleInstances: 0, culledRatio: 0, drawCalls: 0, lodCounts: [0, 0, 0], pools: [],
    sourcesHidden: false, splitMode: false, cameraCount: 0, reason: mounted ? 'init' : 'no-mount-or-shared-off', lastCull: null,
  };
  const adapters = [];
  const originals = [];
  let disposed = false;
  const api = {
    kind: 'ft-instance-scenery',
    update(cameras = []) {
      if (disposed || !state.active) return describe();
      const cams = Array.isArray(cameras) ? cameras.filter(Boolean) : [];
      if (!cams.length) return describe();
      const split = cams.length > 1;
      let visible = 0, culled = 0, l0 = 0, l1 = 0, l2 = 0, draw = 0;
      for (const adapter of adapters) {
        const res = adapter.update(cams[0], { enableFrustum: !split });
        if (res) {
          visible += res.visibleTotal; culled += res.culledCount;
          l0 += res.lodCounts?.[0] || 0; l1 += res.lodCounts?.[1] || 0; l2 += res.lodCounts?.[2] || 0;
        }
        for (const mesh of adapter.meshes) if (mesh.count > 0) draw += 1;
      }
      state.visibleInstances = visible; state.splitMode = split; state.cameraCount = cams.length;
      state.culledRatio = state.totalInstances > 0 ? +((state.totalInstances - visible) / state.totalInstances).toFixed(4) : 0;
      state.drawCalls = draw; state.lodCounts = [l0, l1, l2];
      state.lastCull = { totalActive: state.totalInstances, visibleTotal: visible, culledCount: culled, cullRatio: state.culledRatio, lodCounts: [l0, l1, l2] };
      return describe();
    },
    describe() { return describe(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const a of adapters) { try { a.dispose(); } catch (error) { /* optional */ } }
      adapters.length = 0;
      for (const o of originals) { if (o && o.original) o.original.visible = true; }
      originals.length = 0;
      state.active = false; state.ready = false; state.sourcesHidden = false; state.mode = 'legacy-instanced-fallback'; state.reason = 'disposed';
    },
  };
  function describe() {
    return {
      kind: 'ft-instance-scenery', active: state.active, ready: state.ready, mode: state.mode, mounted: state.mounted,
      enabled: sharedAssetsEnabled(), totalInstances: state.totalInstances, visibleInstances: state.visibleInstances,
      culledRatio: state.culledRatio, drawCalls: state.drawCalls, lodCounts: state.lodCounts.slice(), pools: state.pools.slice(),
      sourceNames: originals.map((o) => o.key), hiddenOriginals: state.sourcesHidden, splitMode: state.splitMode, cameraCount: state.cameraCount,
      reason: state.reason, lastCull: state.lastCull ? { ...state.lastCull, lodCounts: state.lastCull.lodCounts.slice() } : null,
      api: 'FTCommonTools/ft-instance createThreeFtInstanceRenderer', lodDistances: { lod0: LOD0_DISTANCE, lod1: LOD1_DISTANCE, cull: CULL_DISTANCE },
    };
  }
  function collectSources() {
    const out = [];
    const shoulder = theme?.shoulderGroup;
    if (shoulder?.children) {
      for (const mesh of shoulder.children) {
        if (!mesh?.isInstancedMesh || !mesh.geometry || !mesh.material || !(mesh.count > 0)) continue;
        const geo = mesh.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere();
        const n = mesh.count;
        out.push({ key: mesh.name || 'shoulder', count: n, matrices: new Float32Array(mesh.instanceMatrix.array.subarray(0, n * 16)), geometries: [geo, geo, geo], materials: [mesh.material, mesh.material, mesh.material], radius: geo.boundingSphere?.radius || 2.2, original: mesh });
      }
    }
    const rockGroup = (houdini?.group && houdini.group.isObject3D) ? houdini.group : scene?.getObjectByName('houdini-landmarks');
    if (rockGroup?.children) {
      for (const mesh of rockGroup.children) {
        if (!mesh?.isInstancedMesh || !/^houdini-canyon-rocks-\d+$/.test(mesh.name || '') || !(mesh.count > 0)) continue;
        const style = Math.max(0, (Number(mesh.name.split('-').pop()) || 1) - 1);
        const p0 = getHoudiniRockPrototype(style, 0), p1 = getHoudiniRockPrototype(style, 1) || p0;
        if (!p0?.geometry || !p1?.geometry) continue;
        if (!p0.geometry.boundingSphere) p0.geometry.computeBoundingSphere();
        const geo = p0.geometry; const n = mesh.count;
        out.push({ key: mesh.name, count: n, matrices: new Float32Array(mesh.instanceMatrix.array.subarray(0, n * 16)), geometries: [p0.geometry, p1.geometry, p1.geometry], materials: [p0.material, p1.material, p1.material], radius: geo.boundingSphere?.radius || 6, original: mesh });
      }
    }
    return out;
  }
  async function init() {
    if (!mounted || disposed) return;
    try {
      let mod = typeof window !== 'undefined' ? window.__ftInstanceModule : null;
      if (!mod) mod = await import((typeof window !== 'undefined' && window.__ftEngineMounted) ? '/ft-engine/foundation/ft-instance/index.js' : '/ft-common/ft-instance/index.js');
      if (disposed) return;
      const create = mod?.createThreeFtInstanceRenderer;
      if (typeof create !== 'function') throw new Error('createThreeFtInstanceRenderer missing');
      const sources = collectSources();
      if (!sources.length) { state.reason = 'no-scenery-sources'; state.mode = 'legacy-instanced-fallback'; state.mounted = mounted; return; }
      for (const src of sources) {
        if (disposed) return;
        const adapter = create({ THREE, scene, geometries: src.geometries, materials: src.materials, maxInstances: src.count, lod0Distance: LOD0_DISTANCE, lod1Distance: LOD1_DISTANCE, cullDistance: CULL_DISTANCE, name: `ft-instance-${src.key}` });
        for (let i = 0; i < src.count; i += 1) adapter.kernel.setInstanceMatrix16(i, src.matrices.subarray(i * 16, i * 16 + 16), src.radius);
        src.original.visible = false;
        adapters.push(adapter); originals.push(src); state.pools.push({ key: src.key, count: src.count, lodTiers: 3 });
        state.totalInstances += src.count;
      }
      state.ready = true; state.active = true; state.mode = 'ft-instance'; state.reason = 'ok'; state.sourcesHidden = true;
    } catch (error) {
      for (const a of adapters) { try { a.dispose(); } catch (e) { /* optional */ } }
      adapters.length = 0;
      for (const o of originals) if (o?.original) o.original.visible = true;
      originals.length = 0; state.pools = []; state.totalInstances = 0;
      state.active = false; state.ready = false; state.mode = 'legacy-instanced-fallback'; state.sourcesHidden = false;
      state.reason = String(error?.message || error).slice(0, 140);
    }
  }
  if (mounted) init();
  return api;
}
