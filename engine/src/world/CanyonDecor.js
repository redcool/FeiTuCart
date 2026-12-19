// CanyonDecor — Wave 3 industrial wasteland props via zero-copy Synty Apocalypse modular kit.
// Loads a small set of GLBs from /shared-assets/glb/synty-modular-kit/apocalypse and places
// them as InstancedMesh rows outside the track walls. Explicit shared switch / missing assets
// fall back to low-poly rust props with zero network requests.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const KIT_ROOT = 'glb/synty-modular-kit/apocalypse/';
export const CANYON_PROP_DEFS = Object.freeze([
  Object.freeze({ file: 'SM_Prop_Car_Wrecked_Rusted_01.glb', count: 7, scale: [0.9, 1.15], dist: [2.2, 8], tall: false }),
  Object.freeze({ file: 'SM_Prop_Car_Wrecked_Van_01.glb', count: 5, scale: [0.9, 1.1], dist: [2.8, 9], tall: false }),
  Object.freeze({ file: 'SM_Prop_Car_Wrecked_SUV_01.glb', count: 5, scale: [0.9, 1.1], dist: [2.5, 9], tall: false }),
  Object.freeze({ file: 'SM_Prop_BarrelStack_01.glb', count: 8, scale: [0.9, 1.25], dist: [1.3, 4.5], tall: false }),
  Object.freeze({ file: 'SM_Prop_Barrier_Concrete_Broken_01.glb', count: 9, scale: [0.9, 1.15], dist: [1.2, 3.5], tall: false }),
  Object.freeze({ file: 'SM_Prop_Sign_Danger_01.glb', count: 8, scale: [1.0, 1.35], dist: [1.4, 3.0], tall: false }),
  Object.freeze({ file: 'SM_Prop_LightPole_01.glb', count: 10, scale: [0.95, 1.15], dist: [1.8, 4.0], tall: true }),
  Object.freeze({ file: 'SM_Prop_Wall_Quarantine_BarbedWire_02.glb', count: 14, scale: [1.0, 1.3], dist: [1.0, 2.2], tall: false }),
  Object.freeze({ file: 'SM_Bld_Bunker_Wall_Container_x2_01.glb', count: 6, scale: [0.95, 1.15], dist: [5.0, 14.0], tall: true }),
  Object.freeze({ file: 'SM_Prop_Floodlights_01.glb', count: 6, scale: [0.9, 1.1], dist: [4.0, 10.0], tall: true }),
]);

const prototypes = new Map();
const failures = new Map();
let preloadPromise = null;
let state = { started: false, finished: false, disabled: false, loaded: [], failed: [] };

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function preloadCanyonProps() {
  if (preloadPromise) return preloadPromise;
  const disabled = !sharedAssetsEnabled();
  state = { started: true, finished: false, disabled, loaded: [], failed: [] };
  preloadPromise = (async () => {
    if (disabled) {
      state.finished = true;
      state.failed = CANYON_PROP_DEFS.map((d) => ({ file: d.file, error: 'shared-assets-disabled' }));
      return getCanyonDecorState();
    }
    const loader = new GLTFLoader();
    await Promise.all(CANYON_PROP_DEFS.map(async (def) => {
      try {
        const gltf = await loader.loadAsync(sharedAssetUrl(`${KIT_ROOT}${def.file}`));
        const scene = gltf.scene || gltf.scenes?.[0];
        let mesh = null;
        scene?.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
        if (!mesh || !mesh.geometry) throw new Error('GLB has no mesh');
        const geometry = mesh.geometry.clone();
        geometry.computeBoundingBox();
        const box = geometry.boundingBox;
        const center = box.getCenter(new THREE.Vector3());
        geometry.translate(-center.x, -box.min.y, -center.z);
        geometry.computeBoundingSphere();
        prototypes.set(def.file, { geometry, material: mesh.material });
        state.loaded.push(def.file);
      } catch (error) {
        const message = String(error?.message || error).slice(0, 160);
        failures.set(def.file, message);
        state.failed.push({ file: def.file, error: message });
      }
    }));
    state.finished = true;
    return getCanyonDecorState();
  })();
  return preloadPromise;
}

export function getCanyonDecorState() {
  return { started: state.started, finished: state.finished, disabled: state.disabled, loaded: state.loaded.slice(), failed: state.failed.slice(), loadedCount: state.loaded.length, failedCount: state.failed.length };
}

function placeInstances(track, count, seed, scaleRange, minDist, spread, tall) {
  const rnd = seeded(seed);
  const list = [];
  for (let i = 0; i < count; i += 1) {
    const t = (((i + rnd() * 0.65) / count) + (seed % 7) * 0.013) % 1;
    const pt = track.getPointAt(t); const tan = track.getTangentAt(t);
    const rx = tan.z, rz = -tan.x;
    const side = i % 2 === 0 ? 1 : -1;
    let wall = 9;
    try { const w = track.getWallOffsets?.(t); wall = Math.max(Math.abs(w?.left ?? 9), Math.abs(w?.right ?? 9), 8); } catch (error) { wall = 9; }
    const dist = wall + minDist + rnd() * spread;
    const scale = scaleRange[0] + rnd() * (scaleRange[1] - scaleRange[0]);
    const yaw = tall ? Math.atan2(rz, rx) + (side > 0 ? 0 : Math.PI) : rnd() * Math.PI * 2;
    list.push({ x: pt.x + rx * side * dist, y: (pt.y || 0) - 0.08, z: pt.z + rz * side * dist, scale, yaw, tilt: tall ? 0 : (rnd() - 0.5) * 0.12 });
  }
  return list;
}

function buildInstanced(group, geometry, material, placements, cast) {
  if (!geometry || !material || !placements.length) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  placements.forEach((pl, i) => {
    e.set(pl.tilt || 0, pl.yaw, 0); q.setFromEuler(e);
    p.set(pl.x, pl.y, pl.z); s.setScalar(pl.scale);
    m.compose(p, q, s); mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = Boolean(cast); mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  return mesh;
}

function buildFallback(track, group) {
  const matRust = new THREE.MeshStandardMaterial({ color: 0x5a3224, roughness: 0.95, metalness: 0.2, flatShading: true });
  const matIron = new THREE.MeshStandardMaterial({ color: 0x3c3a38, roughness: 0.82, metalness: 0.45, flatShading: true });
  const matWarn = new THREE.MeshStandardMaterial({ color: 0x9a6b2f, roughness: 0.8, metalness: 0.25, flatShading: true });
  const gWreck = new THREE.BoxGeometry(2.1, 1.25, 4.4); gWreck.translate(0, 0.65, 0);
  const gCrate = new THREE.BoxGeometry(2.4, 2.5, 6.0); gCrate.translate(0, 1.25, 0);
  const gBarrel = new THREE.CylinderGeometry(0.5, 0.5, 1.2, 10); gBarrel.translate(0, 0.6, 0);
  const gBarrier = new THREE.BoxGeometry(2.0, 0.85, 0.55); gBarrier.translate(0, 0.45, 0);
  const gPost = new THREE.CylinderGeometry(0.12, 0.16, 5.2, 6); gPost.translate(0, 2.6, 0);
  const specs = [
    [gWreck, matRust, placeInstances(track, 14, 41, [0.85, 1.1], 2.8, 11, false), true],
    [gCrate, matIron, placeInstances(track, 8, 42, [0.9, 1.15], 5, 15, true), true],
    [gBarrel, matWarn, placeInstances(track, 18, 43, [0.9, 1.2], 1.4, 5, false), false],
    [gBarrier, matIron, placeInstances(track, 20, 44, [0.9, 1.15], 1.2, 3, false), false],
    [gPost, matIron, placeInstances(track, 14, 45, [0.9, 1.1], 1.8, 4, true), true],
  ];
  let count = 0;
  for (const [geo, mat, placements, cast] of specs) { const mesh = buildInstanced(group, geo, mat, placements, cast); if (mesh) count += placements.length; }
  return { count, kind: 'procedural-fallback' };
}

export function populateCanyonDecor({ scene, track } = {}) {
  if (!scene || !track || typeof track.getPointAt !== 'function') return null;
  const group = new THREE.Group();
  group.name = 'wasteland-industrial-props';
  let total = 0, kind = 'synty-modular-kit';
  const loadedDefs = CANYON_PROP_DEFS.filter((def) => prototypes.has(def.file));
  if (loadedDefs.length > 0) {
    loadedDefs.forEach((def, i) => {
      const proto = prototypes.get(def.file);
      const placements = placeInstances(track, def.count, 500 + i * 17, def.scale, def.dist[0], def.dist[1], def.tall);
      // tint slightly warm/rusty without destroying the embedded Synty atlas
      const material = proto.material ? proto.material.clone() : new THREE.MeshStandardMaterial({ color: 0x6e4c3a, roughness: 0.9 });
      if (material.color) material.color.multiplyScalar(0.86);
      material.roughness = Math.min(1, (material.roughness ?? 0.8) * 1.05);
      material.needsUpdate = true;
      const mesh = buildInstanced(group, proto.geometry, material, placements, def.tall || def.count <= 8);
      if (mesh) total += placements.length;
    });
  }
  if (total === 0) {
    const fb = buildFallback(track, group);
    total = fb.count; kind = fb.kind;
  }
  if (total === 0) return null;
  scene.add(group);
  return {
    group, totalCount: total, kind,
    describe() {
      return {
        kind, totalCount: total, groupName: group.name,
        instancedMeshes: group.children.filter((c) => c.isInstancedMesh).length,
        syntyLoaded: getCanyonDecorState().loadedCount,
        syntyFailed: getCanyonDecorState().failedCount,
        sharedDisabled: getCanyonDecorState().disabled,
      };
    },
    dispose() {
      scene.remove(group);
      for (const child of group.children) {
        if (child.isInstancedMesh) { child.geometry?.dispose?.(); child.material?.dispose?.(); child.dispose?.(); }
      }
      group.clear();
    },
  };
}
