// Decision 102/106 Wave 3.1 — zero-copy Houdini 18.5 procedural landmarks (arch, broken overpass, edgy canyon rocks).
// GLBs live only in ../SharedAssets/glb/houdini-procedural; dev-server /shared-assets mount, no marker => 0 requests.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const ROOT = 'glb/houdini-procedural/';
export const HOU_ARCH = 'track_canyon_steel_arch_01';
export const HOU_OVERPASS = 'track_broken_overpass_01';
export const HOU_ROCKS = Object.freeze(['canyon_cliff_rock_01', 'canyon_cliff_rock_02', 'canyon_cliff_rock_03']);
export const HOU_ASSETS = Object.freeze([HOU_ARCH, HOU_OVERPASS, ...HOU_ROCKS]);
const ROCK_COUNT = 36;
const ARCH_T = [0, 0.34, 0.67];
const OVERPASS_SPECS = [
  { t: 0.03, side: -1, extra: 6, yaw: -0.22, scale: 1.0 },
  { t: 0.47, side: -1, extra: 14, yaw: -0.22, scale: 1.0 },
  { t: 0.79, side: 1, extra: 15, yaw: 0.28, scale: 1.0 },
];
// Warm wasteland tint per asset (vertex colours carry the original palette; material.color multiplies it).
const TINTS = {
  [HOU_ARCH]: 0xb59c82, [HOU_OVERPASS]: 0xb29a82,
  canyon_cliff_rock_01: 0xb28b6a, canyon_cliff_rock_02: 0xbe9470, canyon_cliff_rock_03: 0xa88566,
};
const prototypes = new Map();
const failures = new Map();
let preloadPromise = null;
let state = { started: false, finished: false, disabled: false, loaded: [], failed: [], loadedCount: 0, failedCount: 0 };

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function preloadHoudiniLandmarks() {
  if (preloadPromise) return preloadPromise;
  const disabled = !sharedAssetsEnabled();
  state = { started: true, finished: false, disabled, loaded: [], failed: [], loadedCount: 0, failedCount: 0 };
  preloadPromise = (async () => {
    if (disabled) { state.finished = true; return getHoudiniLandmarkState(); }
    const loader = new GLTFLoader();
    await Promise.all(HOU_ASSETS.flatMap((name) => [0, 1].map(async (lod) => {
      const file = `${name}${lod === 1 ? '.lod1' : ''}.glb`;
      try {
        const gltf = await loader.loadAsync(sharedAssetUrl(`${ROOT}${file}`));
        const scene = gltf.scene || gltf.scenes?.[0];
        let mesh = null;
        scene?.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
        if (!mesh?.geometry) throw new Error('GLB has no mesh');
        const geometry = mesh.geometry.clone();
        geometry.computeBoundingBox(); geometry.computeBoundingSphere();
        const material = mesh.material?.clone?.() || mesh.material;
        if (material?.color && TINTS[name]) { material.color.setHex(TINTS[name]); material.roughness = 0.92; material.needsUpdate = true; }
        prototypes.set(`${name}:${lod}`, { geometry, material, file });
        state.loaded.push(file);
      } catch (error) {
        const message = String(error?.message || error).slice(0, 160);
        failures.set(file, message);
        state.failed.push({ file, error: message });
      }
    })));
    state.finished = true; state.loadedCount = state.loaded.length; state.failedCount = state.failed.length;
    return getHoudiniLandmarkState();
  })();
  return preloadPromise;
}

export function getHoudiniLandmarkState() {
  return {
    enabled: sharedAssetsEnabled(), started: state.started, finished: state.finished, disabled: state.disabled,
    total: HOU_ASSETS.length * 2, loaded: [...state.loaded], failed: state.failed.map((f) => ({ ...f })),
    loadedCount: state.loaded.length, failedCount: state.failed.length,
    assets: HOU_ASSETS.map((name) => ({ name, lod0: prototypes.has(`${name}:0`), lod1: prototypes.has(`${name}:1`) })),
  };
}

function proto(name, lod) {
  return prototypes.get(`${name}:${lod === 1 ? 1 : 0}`) || prototypes.get(`${name}:0`) || null;
}

// Wave 7: FT-Instance bridge reads the shared LOD0/LOD1 rock protos (zero copy; hides the original InstancedMesh when active).
export function getHoudiniRockPrototype(styleIndex = 0, lod = 0) {
  const name = HOU_ROCKS[Math.max(0, Math.min(HOU_ROCKS.length - 1, styleIndex | 0))];
  const item = proto(name, lod);
  return item ? { name, geometry: item.geometry, material: item.material } : null;
}

function instanced(group, name, item, matrices) {
  const inst = new THREE.InstancedMesh(item.geometry, item.material, matrices.length);
  inst.name = name;
  for (let i = 0; i < matrices.length; i += 1) inst.setMatrixAt(i, matrices[i]);
  inst.instanceMatrix.needsUpdate = true;
  inst.frustumCulled = false; inst.castShadow = false; inst.receiveShadow = false;
  group.add(inst);
  return inst;
}

export function populateHoudiniLandmarks({ scene, track, useLod1 = false, theme = null } = {}) {
  const lod = useLod1 ? 1 : 0;
  const fallback = () => ({
    kind: 'procedural-fallback', lod, arches: 0, overpasses: 0, rockInstances: 0, rockStyles: 0,
    archScale: 0, archClearWidth: 0, roadWidth: Number(track?.roadWidth) || 0, gantryHidden: false, mesasHidden: false,
    describe() { return { kind: 'procedural-fallback', lod, arches: 0, overpasses: 0, rockInstances: 0, rockStyles: 0, gantryHidden: false, mesasHidden: false, sharedDisabled: getHoudiniLandmarkState().disabled, loadedCount: getHoudiniLandmarkState().loadedCount }; },
    dispose() {},
  });
  if (!scene || !track || typeof track.getPointAt !== 'function' || !state.loadedCount) return fallback();
  const group = new THREE.Group(); group.name = 'houdini-landmarks';
  scene.add(group);
  const half = Math.max(6, Number(track.roadWidth || track.halfWidth * 2 || 16) / 2);
  const roadWidth = half * 2;
  const _right = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
  const pose = (t, lateral, yOffset, yaw, scale, scaleY = scale, scaleZ = scale) => {
    _p.copy(track.getPointAt(t));
    const tan = track.getTangentAt(t); _right.set(tan.z, 0, -tan.x);
    _e.set(0, Math.atan2(tan.x, tan.z) + yaw, 0); _q.setFromEuler(_e);
    _p.addScaledVector(_right, lateral); _p.y += yOffset;
    _s.set(scale, scaleY, scaleZ);
    return new THREE.Matrix4().compose(_p, _q, _s);
  };

  let arches = 0, archScale = 0, archClearWidth = 0;
  const arch = proto(HOU_ARCH, lod);
  if (arch) {
    archScale = Math.max(1, roadWidth / 19);
    archClearWidth = 19 * archScale;
    const mats = ARCH_T.map((t) => pose(t, 0, 0.04, 0, archScale));
    instanced(group, 'houdini-steel-arches', arch, mats);
    arches = mats.length;
  }
  let overpasses = 0;
  const overpass = proto(HOU_OVERPASS, lod);
  if (overpass) {
    const mats = OVERPASS_SPECS.map((sp) => pose(sp.t, sp.side * (half + sp.extra), 0.03, Math.PI / 2 + sp.yaw, sp.scale));
    instanced(group, 'houdini-broken-overpasses', overpass, mats);
    overpasses = mats.length;
  }
  let rockInstances = 0, rockStyles = 0;
  const rockProtos = HOU_ROCKS.map((n) => proto(n, lod));
  if (rockProtos.every(Boolean)) {
    const rnd = seeded(102303);
    for (let style = 0; style < rockProtos.length; style += 1) {
      const mats = [];
      for (let i = 0; i < ROCK_COUNT; i += 1) {
        let t = ((i + rnd() * 0.85) / ROCK_COUNT + style * 0.011) % 1;
        if (t > 0.955) t = 0.03 + (t - 0.955);
        const side = rnd() < 0.5 ? -1 : 1;
        const lateral = side * (half + 15 + rnd() * 46 + (half > 10 ? half * 0.35 : 0));
        const s = 1.35 + rnd() * 2.25;
        const m = pose((t + 1) % 1, lateral, -0.25 + rnd() * 1.6, rnd() * Math.PI * 2, s, s * (0.8 + rnd() * 0.5), s * (0.85 + rnd() * 0.35));
        mats.push(m);
      }
      instanced(group, `houdini-canyon-rocks-${style + 1}`, rockProtos[style], mats);
      rockInstances += mats.length;
    }
    rockStyles = rockProtos.length;
  }
  let gantryHidden = false;
  if (arches && track.gantry) { track.gantry.visible = false; gantryHidden = true; }
  let mesasHidden = false;
  const oldMesas = theme?.canyonGroup || scene.getObjectByName('wasteland-canyon-mesas');
  if (rockInstances > 0 && oldMesas) { oldMesas.visible = false; mesasHidden = true; }
  const result = {
    kind: arches || overpasses || rockInstances ? 'houdini-zero-copy' : 'procedural-fallback', lod, group: group.name,
    arches, overpasses, rockInstances, rockStyles, archScale: +archScale.toFixed(3), archClearWidth: +archClearWidth.toFixed(2),
    roadWidth, gantryHidden, mesasHidden,
    describe() {
      const st = getHoudiniLandmarkState();
      return {
        kind: result.kind, lod, group: group.name, arches, overpasses, rockInstances, rockStyles,
        archT: ARCH_T, archScale: result.archScale, archClearWidth: result.archClearWidth, roadWidth,
        overpassLengthMeters: +(18.5 * (OVERPASS_SPECS[0]?.scale || 1)).toFixed(1), gantryHidden, mesasHidden,
        loadedCount: st.loadedCount, failedCount: st.failedCount, disabled: st.disabled,
        instancedMeshes: group.children.filter((c) => c.isInstancedMesh).length,
      };
    },
    dispose() {
      scene.remove(group);
      if (gantryHidden && track.gantry) track.gantry.visible = true;
      if (mesasHidden && oldMesas) oldMesas.visible = true;
      group.clear();
    },
  };
  return result;
}
