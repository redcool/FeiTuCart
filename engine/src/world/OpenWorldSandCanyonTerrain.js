// T-CART-20261231-002 Wave 14: Track #11 open-world terrain. Houdini heightfield (shared pack) is authoritative;
// deterministic analytic heightfield remains the ?shared=off / no-mount fallback. Shared by physics, AI, props, camera.
import * as THREE from 'three';
import { getHoudiniPack, samplePackHeight, extractMeshTemplates } from './OpenWorldHoudiniPack.js';
import { makeLayerTextures, makeFallbackSplatTex, createSplatMaterial } from './OpenWorldTerrainMaterial.js';

const SIZE = 1600; const HALF = SIZE / 2; const SEED = 15801;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rectW = (x, z, cx, cz, hx, hz, s = 22) => (1 - smooth(hx - s, hx + s, Math.abs(x - cx))) * (1 - smooth(hz - s, hz + s, Math.abs(z - cz)));
function segDist(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az; const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); const u = Math.min(1, Math.max(0, t)); return Math.hypot(x - (ax + dx * u), z - (az + dz * u)); }
const CANYON = [[560, 100], [420, -180], [200, -420], [-80, -560]];
export const OPENWORLD_RAMPS = Object.freeze([{ id: 'R1', x: 350, z: 440, halfW: 26, halfL: 28, height: 5.0 }, { id: 'R2', x: 530, z: 240, halfW: 26, halfL: 28, height: 5.0 }, { id: 'R3', x: -320, z: 470, halfW: 26, halfL: 28, height: 4.2 }]);
export function canyonDistance(x, z) { let d = Infinity; for (let i = 0; i < CANYON.length - 1; i += 1) d = Math.min(d, segDist(x, z, CANYON[i][0], CANYON[i][1], CANYON[i + 1][0], CANYON[i + 1][1])); return d; }
export function zoneAt(x, z) {
  if (Math.abs(x) <= 130 && z >= 470 && z <= 750) return 'salt_flat';
  if (x >= -560 && x <= -100 && z >= 280 && z <= 590) return 'west_dunes';
  if (x >= -720 && x <= -280 && z >= -490 && z <= 480) return 'dry_basin';
  if (canyonDistance(x, z) <= 92) return 'red_canyon';
  if (x >= 110 && z >= 0 && z <= 560) return 'dunes_east';
  return z > 0 && x < -100 ? 'west_dunes' : (x >= 0 ? 'dunes_east' : 'dry_basin');
}
function hash2(ix, iz, seed) { let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(seed | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z, seed) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz; const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed), c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed); return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v; }
function fbm(x, z, oct = 4) { let v = 0, amp = 0.5, f = 1, norm = 0; for (let i = 0; i < oct; i += 1) { v += vnoise(x * f, z * f, SEED + i * 17) * amp; norm += amp; amp *= 0.5; f *= 2.03; } return v / norm; }
function gaussianRamp(x, z, cx, cz, halfW, halfL, height) { const lx = (x - cx) / halfW, lz = (z - cz) / halfL; const q = lx * lx + lz * lz; return q > 9 ? 0 : height * Math.exp(-q * 1.15); }
function analyticHeight(x, z) {
  const lim = 790; const xx = clamp(x, -lim, lim), zz = clamp(z, -lim, lim);
  const n = fbm(xx / 130, zz / 130, 4), n2 = fbm(xx / 55 + 17, zz / 55 - 9, 3);
  const hSalt = (n2 - 0.5) * 0.5;
  const ang = 25 * Math.PI / 180; const u = xx * Math.cos(ang) + zz * Math.sin(ang), v = -xx * Math.sin(ang) + zz * Math.cos(ang);
  const ridge = Math.pow(0.5 + 0.5 * Math.sin(u / 47 + n * 2.4), 1.55);
  const hEast = ridge * (17 + 7 * fbm(v / 150, u / 240, 3)) + n2 * 2.2, hWest = ridge * (10 + 6 * fbm(v / 160 + 5, u / 230 + 3, 3)) + n2 * 1.8;
  const hBasin = 1.3 + (n - 0.5) * 2.6 + (n2 - 0.5) * 0.7;
  const d = canyonDistance(xx, zz); const floor = 1.5 + (n2 - 0.5) * 2.4; const wallH = 32 + 18 * fbm(xx / 90 + 3, zz / 90 - 7, 3); const hCanyon = floor + smooth(27, 55, d) * wallH;
  const wSalt = rectW(xx, zz, 0, 610, 130, 130), wWest = rectW(xx, zz, -330, 435, 230, 155) * (1 - wSalt * 0.8), wBasin = rectW(xx, zz, -500, -5, 220, 485), wEast = rectW(xx, zz, 435, 280, 325, 280) * (1 - wSalt * 0.8);
  const sum = wSalt + wWest + wBasin + wEast; let h = sum > 1e-4 ? (wSalt * hSalt + wWest * hWest + wBasin * hBasin + wEast * hEast) / sum : (n * 8 + n2 * 2);
  h += gaussianRamp(xx, zz, 350, 440, 30, 24, 5.0) + gaussianRamp(xx, zz, 530, 240, 30, 24, 5.0) + gaussianRamp(xx, zz, -320, 470, 30, 24, 4.2);
  const cw = 1 - smooth(68, 108, d); h = h * (1 - cw) + hCanyon * cw; const rim = smooth(725, 790, Math.max(Math.abs(xx), Math.abs(zz))); return h + rim * (42 + 16 * n);
}
// Continuous raw height sampling (no 0.5m quantized cache key) so guide-line/build/physics/QA samples agree.
export function heightAtExact(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
  const packH = samplePackHeight(clamp(x, -800, 800), clamp(z, -800, 800));
  return packH !== null ? packH : analyticHeight(x, z);
}
export function heightAt(x, z) { return heightAtExact(x, z); }
export function sampleHeightAndNormal(x, z) {
  const y = heightAt(x, z), e = 1.5; const hx = heightAt(x + e, z) - heightAt(x - e, z), hz = heightAt(x, z + e) - heightAt(x, z - e); const nx = -hx / (2 * e), nz = -hz / (2 * e); const len = Math.hypot(nx, 1, nz) || 1;
  return { y, nx: nx / len, ny: 1 / len, nz: nz / len, zone: zoneAt(x, z) };
}
export function surfaceAt(x, z) { return zoneAt(x, z); }
export function surfaceFactors(zone) {
  if (zone === 'dunes_east' || zone === 'west_dunes' || zone === 'dune') return { speed: 0.88, accel: 0.85, grip: 0.62, drift: 1.35, charge: 1.15, k: 0.11, label: 'dune' };
  if (zone === 'red_canyon' || zone === 'rock') return { speed: 1.0, accel: 1.06, grip: 1.0, drift: 1.0, charge: 1.0, k: 0.06, label: 'rock' };
  if (zone === 'salt_flat' || zone === 'dry_basin' || zone === 'basin') return { speed: 1.02, accel: 1.08, grip: 1.05, drift: 0.92, charge: 0.92, k: 0.06, label: 'basin' };
  return { speed: 0.92, accel: 0.9, grip: 0.75, drift: 1.15, charge: 1.08, k: 0.1, label: 'dune' };
}
export function createTerrainMesh(scene, opts = {}) {
  const pack = getHoudiniPack(); let geo = null; let source = 'fallback-plane';
  if (pack?.glbs?.sandstorm_canyon_terrain) {
    const templates = extractMeshTemplates(pack.glbs.sandstorm_canyon_terrain);
    if (templates.length) { geo = templates[0].geometry; source = 'houdini-terrain-glb'; }
  }
  if (!geo) { geo = new THREE.PlaneGeometry(SIZE, SIZE, 256, 256); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position; for (let i = 0; i < pos.count; i += 1) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i))); geo.computeVertexNormals(); }
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const layers = makeLayerTextures();
  const splatTex = pack?.splatTex || makeFallbackSplatTex({ zoneAt, canyonDistance, nearRoute: opts.nearRoute || (() => 999), sampleHeight: heightAt });
  const mat = createSplatMaterial({ splatTex, layers });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'openworld-terrain'; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.terrainSource = source; scene.add(mesh);
  const textures = [splatTex, layers.R, layers.G, layers.B, layers.A];
  return { mesh, geo, mat, source, splatTex, layers, zoneAt, surfaceAt, sampleHeightAndNormal, heightAt, dispose() { scene.remove(mesh); geo.dispose(); mat.dispose(); for (const t of textures) t?.dispose?.(); } };
}
export const OPENWORLD_TERRAIN = Object.freeze({ sizeM: SIZE, playableHalfM: 720, seed: SEED, zones: ['salt_flat', 'dunes_east', 'red_canyon', 'dry_basin', 'west_dunes'] });
