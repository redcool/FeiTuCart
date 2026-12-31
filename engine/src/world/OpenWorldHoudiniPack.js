// T-CART-20261231-002 Wave 14: zero-copy Houdini sandstorm-canyon pack (heightfield + 4-channel splat + terrain/guide GLBs).
// Only /shared-assets is touched when SharedAssets is mounted and ?shared=off is not set. No bytes are copied into the repo.
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/jsm/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

export const HOUDINI_PACK = Object.freeze({
  root: 'tracks/houdini-sandstorm-canyon/',
  manifest: 'manifest.json',
  heightfield: 'sandstorm_canyon_heightfield_257x257.json',
  splat: 'sandstorm_canyon_splat_rgba_1024.png',
  terrain: 'sandstorm_canyon_terrain.glb',
  props: ['guide_arrow_signboard', 'guide_beacon_tower', 'guide_flare_pylon', 'guide_cliff_chevron_rail', 'canyon_arch_rock', 'canyon_monolith_pillar'],
});
let pack = null; let pending = null;
export function getHoudiniPack() { return pack; }
export function isHoudiniPackReady() { return !!(pack && pack.ready); }

async function fetchJson(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}
function parseHeightfield(j) {
  const N = Number(j.gridSize) || 257; const hf = new Float32Array(N * N);
  for (let i = 0; i < hf.length; i += 1) hf[i] = Number(j.heights?.[i]) || 0;
  return { N, minX: Number(j.minX) || -800, minZ: Number(j.minZ) || -800, cell: Number(j.cellSizeMeters) || 6.25, minY: j.minY, maxY: j.maxY, heights: hf, raw: j };
}
export function samplePackHeight(x, z) {
  if (!pack?.heightfield) return null;
  const { N, minX, minZ, cell, heights } = pack.heightfield;
  let gx = (x - minX) / cell, gz = (z - minZ) / cell;
  gx = Math.min(N - 1.001, Math.max(0, gx)); gz = Math.min(N - 1.001, Math.max(0, gz));
  const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, i = iz * N + ix;
  const a = heights[i], b = heights[i + 1], c = heights[i + N], d = heights[i + N + 1];
  return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
}

export async function preloadHoudiniSandCanyonPack() {
  if (pack?.ready) return pack;
  if (!sharedAssetsEnabled()) return null;
  if (pending) return pending;
  pending = (async () => {
    const root = HOUDINI_PACK.root;
    const [manifest, hfRaw] = await Promise.all([
      fetchJson(sharedAssetUrl(root + HOUDINI_PACK.manifest)),
      fetchJson(sharedAssetUrl(root + HOUDINI_PACK.heightfield)),
    ]);
    const items = new Map((manifest.items || []).map((it) => [it.name, it]));
    const itemUrl = (name) => sharedAssetUrl((items.get(name)?.path || (root + name + (name === 'sandstorm_canyon_terrain' ? '.glb' : '.glb'))));
    const texLoader = new THREE.TextureLoader();
    const splatTex = await texLoader.loadAsync(sharedAssetUrl((items.get('splat')?.path || (root + HOUDINI_PACK.splat))));
    splatTex.flipY = false; splatTex.colorSpace = THREE.NoColorSpace; splatTex.wrapS = splatTex.wrapT = THREE.ClampToEdgeWrapping; splatTex.anisotropy = 8; splatTex.needsUpdate = true;
    const loader = new GLTFLoader();
    const names = ['sandstorm_canyon_terrain', ...HOUDINI_PACK.props];
    const glbs = {};
    await Promise.all(names.map(async (name) => {
      const gltf = await loader.loadAsync(itemUrl(name));
      gltf.scene.updateMatrixWorld(true);
      glbs[name] = gltf.scene;
    }));
    pack = { ready: true, source: 'shared', manifest, heightfield: parseHeightfield(hfRaw), splatTex, glbs, items, requested: [...names.map(itemUrl), sharedAssetUrl(root + HOUDINI_PACK.splat), sharedAssetUrl(root + HOUDINI_PACK.manifest), sharedAssetUrl(root + HOUDINI_PACK.heightfield)] };
    return pack;
  })().catch((error) => {
    console.warn('[ow-houdini] pack unavailable, procedural fallback:', error?.message || error);
    pending = null; return null;
  });
  return pending;
}

// Extract renderable mesh templates from one loaded GLB scene. Geometry is cloned and baked with the node world matrix,
// so every instance shares the same uploaded buffers (zero-copy of the shared asset pack, zero per-instance geometry).
export function extractMeshTemplates(root) {
  const out = [];
  if (!root) return out;
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    out.push({ geometry: geo, material: mat ? mat.clone() : new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.85 }), name: o.name || '' });
  });
  return out;
}
