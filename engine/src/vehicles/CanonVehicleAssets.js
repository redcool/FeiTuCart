// Zero-copy loader for the Batch A canon vehicles mounted at /shared-assets (never copied into the repo).
// Every failure is recorded and swallowed: createCanonVehicleModel() returns null and main.js falls back
// to the existing procedural kart with no uncaught errors.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CANON_VEHICLES, CANON_VEHICLE_SHARED_BASE } from './CanonVehicleCatalog.js';
import { sharedAssetsEnabled } from '../assets/SharedAssetGate.js';

const prototypes = new Map(); // `${id}:${lod}` -> raw gltf.scene
const failures = new Map();
let preloadPromise = null;
let state = { started: false, finished: false, disabled: false, base: CANON_VEHICLE_SHARED_BASE, loaded: [], failed: [] };

function readDisabled() {
  try {
    if (!sharedAssetsEnabled()) return true;
    if (typeof window !== 'undefined') {
      if (window.__ftCanonVehiclesDisabled === true) return true;
      const search = new URLSearchParams(window.location.search || '');
      if (search.get('canon') === 'off' || search.get('canonVehicles') === '0') return true;
    }
  } catch (error) {
    console.warn('[canon-assets] config check failed', error?.message);
  }
  return false;
}

export function canonAssetsBase() {
  let base = CANON_VEHICLE_SHARED_BASE;
  try {
    if (typeof window !== 'undefined' && typeof window.__ftCanonVehicleBase === 'string' && window.__ftCanonVehicleBase) {
      base = window.__ftCanonVehicleBase;
    }
  } catch (error) {
    console.warn('[canon-assets] base override failed', error?.message);
  }
  return base.endsWith('/') ? base : `${base}/`;
}

export function preloadCanonVehicles() {
  if (preloadPromise) return preloadPromise;
  state = { started: true, finished: false, disabled: readDisabled(), base: canonAssetsBase(), loaded: [], failed: [] };
  preloadPromise = (async () => {
    if (state.disabled) {
      state.finished = true;
      state.failed = CANON_VEHICLES.flatMap((v) => [`${v.id}:lod0`, `${v.id}:lod1`].map((id) => ({ id, error: 'disabled' })));
      return getCanonAssetState();
    }
    const loader = new GLTFLoader();
    await Promise.all(CANON_VEHICLES.map(async (vehicle) => {
      for (const lod of ['lod0', 'lod1']) {
        const key = `${vehicle.id}:${lod}`;
        const file = lod === 'lod1' ? vehicle.lod1File : vehicle.file;
        try {
          const gltf = await loader.loadAsync(`${state.base}${file}`);
          const scene = gltf.scene || gltf.scenes?.[0];
          if (!scene) throw new Error('GLB contains no scene');
          prototypes.set(key, scene);
          state.loaded.push(key);
        } catch (error) {
          const message = String(error?.message || error);
          failures.set(key, message);
          state.failed.push({ id: key, error: message.slice(0, 160) });
        }
      }
    }));
    state.finished = true;
    return getCanonAssetState();
  })();
  return preloadPromise;
}

export function getCanonVehiclePrototype(vehicleId, lod = 'lod0') {
  return prototypes.get(`${vehicleId}:${lod}`) || null;
}

export function hasCanonVehicleAsset(vehicleId, lod = 'lod0') {
  return prototypes.has(`${vehicleId}:${lod}`);
}

export function getCanonAssetState() {
  return {
    started: state.started,
    finished: state.finished,
    disabled: state.disabled,
    base: state.base,
    loaded: state.loaded.slice(),
    failed: state.failed.slice(),
    loadedCount: state.loaded.length,
    failedCount: state.failed.length,
    prototypes: [...prototypes.keys()],
  };
}

export function resetCanonVehicleAssetsForTests() {
  prototypes.clear();
  failures.clear();
  preloadPromise = null;
  state = { started: false, finished: false, disabled: false, base: CANON_VEHICLE_SHARED_BASE, loaded: [], failed: [] };
}

