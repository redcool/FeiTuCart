// Decision 113 Wave 6 — zero-copy Houdini 18.5 Death Canyon remaster setpieces (6 cart landmarks).
// GLBs stay in ../SharedAssets/glb/houdini-scene-remaster; dev-server mounts /shared-assets, plain/off => 0 requests.
// Preserves each GLB's 3-layer AO/sand/rust vertex colours (material.color=white, vertexColors=true), 1 InstancedMesh per asset.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const RA_ROOT = 'glb/houdini-scene-remaster/';
export const RA_NAMES = Object.freeze([
  'cart_canyon_mesa_arch_01', 'cart_canyon_rib_tunnel_01', 'cart_ruined_highway_pylon_01',
  'cart_scrap_grandstand_01', 'cart_oil_derrick_wreck_01', 'cart_boulder_cluster_01',
]);
// Native manifest clearances (metres); side props use native X/Z footprint.
export const RA_CLEAR = Object.freeze({
  arch: { netWidth: 26.8, netHeight: 10.89 },
  tunnel: { netWidth: 24.4, netHeight: 8.57 },
});
const ARCH_T = [0.12, 0.60];
const TUNNEL_T = [0.42];
const GRAND = { t: 0.018, side: 1, extra: 3.0 };
const PYLON_SPECS = [
  { t: 0.20, side: -1, extra: 11, yaw: -0.22 }, { t: 0.31, side: 1, extra: 15, yaw: 0.18 },
  { t: 0.53, side: -1, extra: 10, yaw: 0.28 }, { t: 0.72, side: 1, extra: 14, yaw: -0.16 },
  { t: 0.86, side: -1, extra: 17, yaw: 0.24 },
];
const DERRICK_SPECS = [
  { t: 0.08, side: -1, extra: 13, yaw: -0.3 }, { t: 0.28, side: 1, extra: 18, yaw: 0.26 },
  { t: 0.64, side: -1, extra: 12, yaw: 0.32 }, { t: 0.90, side: 1, extra: 16, yaw: -0.2 },
];
const BOULDER_SPECS = [
  { t: 0.05, side: 1, extra: 3 }, { t: 0.16, side: -1, extra: 7 }, { t: 0.23, side: 1, extra: 10 },
  { t: 0.37, side: -1, extra: 5 }, { t: 0.44, side: 1, extra: 9 }, { t: 0.50, side: -1, extra: 6 },
  { t: 0.69, side: 1, extra: 11 }, { t: 0.77, side: -1, extra: 4 }, { t: 0.83, side: 1, extra: 8 },
  { t: 0.94, side: -1, extra: 12 },
];
const prototypes = new Map();
const failures = new Map();
let preloadPromise = null;
let state = { started: false, finished: false, disabled: false, loaded: [], failed: [], vertexColorAssets: 0 };

function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function preloadHoudiniRemaster() {
  if (preloadPromise) return preloadPromise;
  const disabled = !sharedAssetsEnabled();
  state = { started: true, finished: false, disabled, loaded: [], failed: [], vertexColorAssets: 0 };
  preloadPromise = (async () => {
    if (disabled) { state.finished = true; return getHoudiniRemasterState(); }
    const loader = new GLTFLoader();
    await Promise.all(RA_NAMES.flatMap((name) => [0, 1].map(async (lod) => {
      const file = `${name}${lod === 1 ? '.lod1' : ''}.glb`;
      try {
        const gltf = await loader.loadAsync(sharedAssetUrl(`${RA_ROOT}${file}`));
        const scene = gltf.scene || gltf.scenes?.[0];
        let mesh = null;
        scene?.traverse((o) => { if (!mesh && o.isMesh && o.geometry) mesh = o; });
        if (!mesh?.geometry) throw new Error('GLB has no mesh');
        const geometry = mesh.geometry.clone();
        geometry.computeBoundingBox(); geometry.computeBoundingSphere();
        const hasColor = !!geometry.getAttribute('color');
        const material = mesh.material?.clone?.() || new THREE.MeshStandardMaterial();
        if (hasColor) { material.vertexColors = true; material.color?.setRGB(1, 1, 1); }
        material.roughness = Number.isFinite(material.roughness) ? Math.max(0.78, material.roughness) : 0.9;
        material.needsUpdate = true;
        prototypes.set(`${name}:${lod}`, { name, lod, file, geometry, material, hasColor, bytes: geometry.getAttribute('position')?.count || 0 });
        state.loaded.push(file);
        if (hasColor) state.vertexColorAssets += 1;
      } catch (error) {
        const message = String(error?.message || error).slice(0, 160);
        failures.set(file, message); state.failed.push({ file, error: message });
      }
    })));
    state.finished = true;
    return getHoudiniRemasterState();
  })();
  return preloadPromise;
}

export function getHoudiniRemasterState() {
  return {
    enabled: sharedAssetsEnabled(), started: state.started, finished: state.finished, disabled: state.disabled,
    total: RA_NAMES.length * 2, loaded: [...state.loaded], failed: state.failed.map((f) => ({ ...f })),
    loadedCount: state.loaded.length, failedCount: state.failed.length, vertexColorAssets: state.vertexColorAssets,
    assets: RA_NAMES.map((name) => ({ name, lod0: prototypes.has(`${name}:0`), lod1: prototypes.has(`${name}:1`), vertexColors: (prototypes.get(`${name}:0`) || prototypes.get(`${name}:1`))?.hasColor === true })),
  };
}

function proto(name, lod) { return prototypes.get(`${name}:${lod === 1 ? 1 : 0}`) || prototypes.get(`${name}:0`) || null; }
function instanced(group, name, item, matrices) {
  const inst = new THREE.InstancedMesh(item.geometry, item.material, matrices.length);
  inst.name = name; inst.frustumCulled = false; inst.castShadow = false; inst.receiveShadow = true;
  for (let i = 0; i < matrices.length; i += 1) inst.setMatrixAt(i, matrices[i]);
  inst.instanceMatrix.needsUpdate = true; group.add(inst);
  return inst;
}

function describePlacement(track, t, lateral, sink, yaw, sx, sy, sz) {
  const pt = track.getPointAt(t), tan = track.getTangentAt(t), rx = tan.z, rz = -tan.x;
  return { t, lateral, x: pt.x + rx * lateral, y: pt.y - sink, z: pt.z + rz * lateral, yaw: Math.atan2(tan.x, tan.z) + yaw, sx, sy, sz };
}

export function populateHoudiniRemaster({ scene, track, useLod1 = false } = {}) {
  const lod = useLod1 ? 1 : 0;
  const st0 = getHoudiniRemasterState();
  const empty = {
    kind: 'procedural-fallback', lod, group: '', roadWidth: Number(track?.roadWidth) || 0, instances: 0, drawCalls: 0,
    counts: { arch: 0, tunnel: 0, grandstand: 0, pylon: 0, derrick: 0, boulder: 0 },
    archT: ARCH_T, tunnelT: TUNNEL_T, archScale: 0, archClearWidth: 0, archClearHeight: 0,
    tunnelScale: 0, tunnelClearWidth: 0, tunnelClearHeight: 0, placements: [], sharedDisabled: st0.disabled, loadedCount: st0.loadedCount,
    describe() { return { ...empty, sharedDisabled: getHoudiniRemasterState().disabled, loadedCount: getHoudiniRemasterState().loadedCount, loaded: [...getHoudiniRemasterState().loaded] }; },
    dispose() {},
  };
  if (!scene || !track || typeof track.getPointAt !== 'function' || !st0.loadedCount) return empty;
  const group = new THREE.Group(); group.name = 'houdini-remaster-landmarks'; scene.add(group);
  const roadWidth = Number(track.roadWidth) || Number(track.halfWidth) * 2 || 16;
  const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
  const wallOf = (t, side) => {
    let w = Math.max(9, roadWidth / 2 + 2);
    try { const o = track.getWallOffsets?.(t); if (o) w = Math.max(Math.abs(o.left ?? 0), Math.abs(o.right ?? 0), w); } catch (error) { /* default wall */ }
    return side > 0 ? Math.max(w, Number(track.getWallOffsets?.(t)?.right ?? w)) : Math.max(w, Number(track.getWallOffsets?.(t)?.left ?? w));
  };
  const pose = (t, lateral, sink, yaw, sx, sy = sx, sz = sx) => {
    const pt = track.getPointAt(t), tan = track.getTangentAt(t), rx = tan.z, rz = -tan.x;
    _p.set(pt.x + rx * lateral, pt.y - sink, pt.z + rz * lateral);
    _e.set(0, Math.atan2(tan.x, tan.z) + yaw, 0); _q.setFromEuler(_e); _s.set(sx, sy, sz);
    return new THREE.Matrix4().compose(_p, _q, _s);
  };
  const counts = { arch: 0, tunnel: 0, grandstand: 0, pylon: 0, derrick: 0, boulder: 0 };
  const placements = [];
  let archScale = 0, archClearWidth = 0, archClearHeight = 0, tunnelScale = 0, tunnelClearWidth = 0, tunnelClearHeight = 0;
  const rnd = seeded(113006);
  const addPool = (key, name, specs) => {
    const item = proto(name, lod); if (!item) return;
    const mats = specs.map((sp) => { const s = sp.scale || 1; const m = pose(sp.t, sp.lateral, sp.sink ?? 0.05, sp.yaw ?? 0, s); placements.push({ kind: key, t: sp.t, lateral: +sp.lateral.toFixed(2), scale: s, sink: sp.sink ?? 0.05 }); return m; });
    instanced(group, `houdini-remaster-${key}`, item, mats); counts[key] += mats.length;
  };
  // 42m layered mesa arch: spans two high-speed straights/canyon mouths; uniform scale guarantees net width >= road + 4m.
  const archSpecs = ARCH_T.map((t) => { const s = Math.max(1, (roadWidth + 4) / RA_CLEAR.arch.netWidth); archScale = s; archClearWidth = RA_CLEAR.arch.netWidth * s; archClearHeight = RA_CLEAR.arch.netHeight * s; return { t, lateral: 0, sink: 0.05, yaw: 0, scale: s }; });
  const archItem = proto(RA_NAMES[0], lod);
  if (archItem) { const mats = archSpecs.map((sp) => pose(sp.t, 0, sp.sink, 0, sp.scale)); instanced(group, 'houdini-remaster-arch', archItem, mats); counts.arch = mats.length; archSpecs.forEach((sp) => placements.push({ kind: 'arch', t: sp.t, lateral: 0, scale: +sp.scale.toFixed(3), sink: sp.sink })); }
  // 28m rust rib tunnel: mid-course high-speed sprint; net width/height scale with road.
  const tunnelSpecs = TUNNEL_T.map((t) => { const s = Math.max(1, (roadWidth + 4) / RA_CLEAR.tunnel.netWidth); tunnelScale = s; tunnelClearWidth = RA_CLEAR.tunnel.netWidth * s; tunnelClearHeight = RA_CLEAR.tunnel.netHeight * s; return { t, lateral: 0, sink: 0.05, yaw: 0, scale: s }; });
  const tunnelItem = proto(RA_NAMES[1], lod);
  if (tunnelItem) { const mats = tunnelSpecs.map((sp) => pose(sp.t, 0, sp.sink, 0, sp.scale)); instanced(group, 'houdini-remaster-tunnel', tunnelItem, mats); counts.tunnel = mats.length; tunnelSpecs.forEach((sp) => placements.push({ kind: 'tunnel', t: sp.t, lateral: 0, scale: +sp.scale.toFixed(3), sink: sp.sink })); }
  // 18m scrap grandstand outside the start line (long axis along the straight, faces the grid).
  addPool('grandstand', RA_NAMES[3], [{ t: GRAND.t, lateral: GRAND.side * (wallOf(GRAND.t, GRAND.side) + 8.172 / 2 + GRAND.extra), sink: 0.08, yaw: 0, scale: 1 }]);
  // 15m broken highway pylons along the skyline (never on the road).
  addPool('pylon', RA_NAMES[2], PYLON_SPECS.map((sp) => ({ t: sp.t, lateral: sp.side * (wallOf(sp.t, sp.side) + 7.474 / 2 + sp.extra + rnd() * 3), sink: 0.12, yaw: sp.yaw, scale: 0.85 + rnd() * 0.2 })));
  // 18.5m half-collapsed oil derricks.
  addPool('derrick', RA_NAMES[4], DERRICK_SPECS.map((sp) => ({ t: sp.t, lateral: sp.side * (wallOf(sp.t, sp.side) + 9.735 / 2 + sp.extra + rnd() * 4), sink: 0.15, yaw: sp.yaw, scale: 0.9 + rnd() * 0.15 })));
  // Bend-side weathered boulder clusters.
  addPool('boulder', RA_NAMES[5], BOULDER_SPECS.map((sp) => { const s = 0.8 + rnd() * 0.55; return { t: sp.t, lateral: sp.side * (wallOf(sp.t, sp.side) + 4.2 * s + sp.extra + rnd() * 5), sink: 0.18, yaw: rnd() * Math.PI * 2, scale: s }; }));
  const instances = Object.values(counts).reduce((a, b) => a + b, 0);
  const result = {
    kind: instances ? 'houdini-remaster-zero-copy' : 'procedural-fallback', lod, group: group.name, roadWidth: +roadWidth.toFixed(2), instances,
    drawCalls: group.children.length, counts, archT: ARCH_T, tunnelT: TUNNEL_T,
    archScale: +archScale.toFixed(3), archClearWidth: +archClearWidth.toFixed(2), archClearHeight: +archClearHeight.toFixed(2),
    tunnelScale: +tunnelScale.toFixed(3), tunnelClearWidth: +tunnelClearWidth.toFixed(2), tunnelClearHeight: +tunnelClearHeight.toFixed(2),
    placements, sharedDisabled: st0.disabled, loadedCount: st0.loadedCount,
    describe() { const st = getHoudiniRemasterState(); return { kind: result.kind, lod, group: group.name, roadWidth: result.roadWidth, instances, drawCalls: result.drawCalls, counts: { ...counts }, archT: ARCH_T, tunnelT: TUNNEL_T, archScale: result.archScale, archClearWidth: result.archClearWidth, archClearHeight: result.archClearHeight, tunnelScale: result.tunnelScale, tunnelClearWidth: result.tunnelClearWidth, tunnelClearHeight: result.tunnelClearHeight, placements: placements.slice(), vertexColors: st.assets?.every?.((a) => a.vertexColors) || false, loadedCount: st.loadedCount, loaded: [...st.loaded], failedCount: st.failedCount, failed: st.failed.map((f) => ({ ...f })), disabled: st.disabled, sharedDisabled: st.disabled }; },
    dispose() { scene.remove(group); group.clear(); },
  };
  return result;
}
