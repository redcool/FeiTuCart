// Decision 103 Wave 3.1: zero-copy commercial heavy-weapon GLB library (LOD0/LOD1).
// Files live only under ../SharedAssets and are mounted through /shared-assets by tools/dev-server.mjs.
// No marker / ?shared=off / flag => zero requests, every mount falls back to procedural WeaponMountVisuals.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

export const WEAPON_GLB = Object.freeze({
  machinegun: 'wpn_heavy_minigun',
  cannon: 'wpn_heavy_cannon_75mm',
  missile_pod: 'wpn_homing_missile_pod',
  ram_shield: 'wpn_hydraulic_ram_shield',
  chainsaw: 'wpn_chainsaw_greatsword',
  flamethrower: 'wpn_flame_thruster',
});
const GLB_ROOT = 'glb/feitucart-weapons/';
const LODS = [0, 1];
const prototypes = new Map();
let preloadPromise = null;
let state = { started: false, finished: false, disabled: false, loaded: [], failed: [], loadedCount: 0, failedCount: 0 };

export function weaponGlbFile(weaponId, lod = 0) {
  const base = WEAPON_GLB[weaponId];
  if (!base) return null;
  return `${base}${lod === 1 ? '.lod1' : ''}.glb`;
}

export function preloadWeaponAssets() {
  if (preloadPromise) return preloadPromise;
  const disabled = !sharedAssetsEnabled();
  state = { started: true, finished: false, disabled, loaded: [], failed: [], loadedCount: 0, failedCount: 0 };
  preloadPromise = (async () => {
    if (disabled) { state.finished = true; return getWeaponAssetState(); }
    const loader = new GLTFLoader();
    await Promise.all(Object.keys(WEAPON_GLB).map(async (weaponId) => {
      for (const lod of LODS) {
        const file = weaponGlbFile(weaponId, lod);
        try {
          const gltf = await loader.loadAsync(sharedAssetUrl(`${GLB_ROOT}${file}`));
          const scene = gltf.scene || gltf.scenes?.[0];
          if (!scene) throw new Error('GLB has no scene');
          prototypes.set(`${weaponId}:${lod}`, scene);
          state.loaded.push(file);
        } catch (error) {
          state.failed.push({ file, error: String(error?.message || error).slice(0, 160) });
        }
      }
    }));
    state.finished = true;
    state.loadedCount = state.loaded.length;
    state.failedCount = state.failed.length;
    return getWeaponAssetState();
  })();
  return preloadPromise;
}

export function cloneWeaponModel(weaponId, lod = 0) {
  const scene = prototypes.get(`${weaponId}:${lod === 1 ? 1 : 0}`) || prototypes.get(`${weaponId}:0`);
  if (!scene) return null;
  const clone = scene.clone(true);
  clone.traverse((node) => {
    if (!node.isMesh) return;
    node.userData.noFlash = true;
    node.castShadow = false;
    node.receiveShadow = false;
    if (node.material) node.material.side = node.material.side ?? 0;
  });
  return clone;
}

export function getWeaponAssetState() {
  return {
    enabled: sharedAssetsEnabled(),
    started: state.started, finished: state.finished, disabled: state.disabled,
    total: Object.keys(WEAPON_GLB).length * LODS.length,
    loaded: [...state.loaded], failed: state.failed.map((f) => ({ ...f })),
    loadedCount: state.loaded.length, failedCount: state.failed.length,
    models: Object.keys(WEAPON_GLB).map((id) => ({
      weaponId: id, base: WEAPON_GLB[id],
      lod0: prototypes.has(`${id}:0`), lod1: prototypes.has(`${id}:1`),
    })),
  };
}
