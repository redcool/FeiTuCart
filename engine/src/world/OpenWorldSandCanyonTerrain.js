// T-CART-20261230-002: Track #11 open-world heightfield (sand dunes + red canyon + dry basin + salt flat).
// Deterministic (seed 15801), C1-smooth analytical/noise terrain; shared by physics, AI, props and camera.
import * as THREE from 'three';

const SIZE = 1600;
const HALF = SIZE / 2;
const SEED = 15801;
const CACHE = new Map();
function hash2(ix, iz, seed) { let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iz | 0, 668265263) ^ Math.imul(seed | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z, seed) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz; const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed), c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, z, oct = 4) { let v = 0, amp = 0.5, f = 1, norm = 0; for (let i = 0; i < oct; i += 1) { v += vnoise(x * f, z * f, SEED + i * 17) * amp; norm += amp; amp *= 0.5; f *= 2.03; } return v / norm; }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rectW = (x, z, cx, cz, hx, hz, s = 22) => (1 - smooth(hx - s, hx + s, Math.abs(x - cx))) * (1 - smooth(hz - s, hz + s, Math.abs(z - cz)));
function segDist(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az; const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); const u = Math.min(1, Math.max(0, t)); return Math.hypot(x - (ax + dx * u), z - (az + dz * u)); }
const CANYON = [[560, 100], [420, -180], [200, -420], [-80, -560]];
export function canyonDistance(x, z) { let d = Infinity; for (let i = 0; i < CANYON.length - 1; i += 1) d = Math.min(d, segDist(x, z, CANYON[i][0], CANYON[i][1], CANYON[i + 1][0], CANYON[i + 1][1])); return d; }
export function zoneAt(x, z) {
  if (Math.abs(x) <= 130 && z >= 470 && z <= 750) return 'salt_flat';
  if (x >= -560 && x <= -100 && z >= 280 && z <= 590) return 'west_dunes';
  if (x >= -720 && x <= -280 && z >= -490 && z <= 480) return 'dry_basin';
  if (canyonDistance(x, z) <= 92) return 'red_canyon';
  if (x >= 110 && z >= 0 && z <= 560) return 'dunes_east';
  return z > 0 && x < -100 ? 'west_dunes' : (x >= 0 ? 'dunes_east' : 'dry_basin');
}
function rawHeight(x, z) {
  const n = fbm(x / 130, z / 130, 4);
  const n2 = fbm(x / 55 + 17, z / 55 - 9, 3);
  // salt flat
  const hSalt = (n2 - 0.5) * 0.5;
  // east/west dunes: rolling ridges aligned ~25deg, 0..24m
  const ang = 25 * Math.PI / 180; const u = x * Math.cos(ang) + z * Math.sin(ang), v = -x * Math.sin(ang) + z * Math.cos(ang);
  const ridge = Math.pow(0.5 + 0.5 * Math.sin(u / 47 + n * 2.4), 1.55);
  const hEast = ridge * (17 + 7 * fbm(v / 150, u / 240, 3)) + n2 * 2.2;
  const hWest = ridge * (10 + 6 * fbm(v / 160 + 5, u / 230 + 3, 3)) + n2 * 1.8;
  // dry basin -1..3m
  const hBasin = 1.3 + (n - 0.5) * 2.6 + (n2 - 0.5) * 0.7;
  // red canyon: floor 0..6, steep red sandstone walls +35..55 from edge 30..55m
  const d = canyonDistance(x, z);
  const floor = 1.5 + (n2 - 0.5) * 2.4;
  const wallH = 32 + 18 * fbm(x / 90 + 3, z / 90 - 7, 3);
  const wall = smooth(27, 55, d) * wallH;
  const hCanyon = floor + wall;
  // weights (smooth)
  const wSalt = rectW(x, z, 0, 610, 130, 130);
  const wWest = rectW(x, z, -330, 435, 230, 155) * (1 - wSalt * 0.8);
  const wBasin = rectW(x, z, -500, -5, 220, 485);
  const wEast = rectW(x, z, 435, 280, 325, 280) * (1 - wSalt * 0.8);
  const sum = wSalt + wWest + wBasin + wEast;
  let h = sum > 1e-4 ? (wSalt * hSalt + wWest * hWest + wBasin * hBasin + wEast * hEast) / sum : (n * 8 + n2 * 2);
  // sand ramps (3 gaussian ridges, windward 12-16deg)
  h += gaussianRamp(x, z, 350, 440, 30, 24, 5.0) + gaussianRamp(x, z, 530, 240, 30, 24, 5.0) + gaussianRamp(x, z, -320, 470, 30, 24, 4.2);
  // canyon blend (smooth corridor)
  const cw = 1 - smooth(68, 108, d);
  h = h * (1 - cw) + hCanyon * cw;
  // raised red rock rim outside playable core keeps the world closed and hides the void
  const rim = smooth(725, 790, Math.max(Math.abs(x), Math.abs(z)));
  h += rim * (42 + 16 * n);
  return h;
}
function gaussianRamp(x, z, cx, cz, halfW, halfL, height) {
  // heading 0 (+Z): ramp rises toward +Z center, landing zone open
  const lx = (x - cx) / halfW, lz = (z - cz) / halfL; const q = lx * lx + lz * lz;
  return q > 9 ? 0 : height * Math.exp(-q * 1.15);
}
export function heightAt(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
  const key = `${Math.round(x * 2) / 2},${Math.round(z * 2) / 2}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const lim = 790; const xx = Math.min(lim, Math.max(-lim, x)), zz = Math.min(lim, Math.max(-lim, z));
  const h = rawHeight(xx, zz); if (CACHE.size > 20000) CACHE.clear(); CACHE.set(key, h); return h;
}
export function sampleHeightAndNormal(x, z) {
  const y = heightAt(x, z), e = 1.5;
  const hx = heightAt(x + e, z) - heightAt(x - e, z), hz = heightAt(x, z + e) - heightAt(x, z - e);
  const nx = -hx / (2 * e), nz = -hz / (2 * e); const len = Math.hypot(nx, 1, nz) || 1;
  return { y, nx: nx / len, ny: 1 / len, nz: nz / len, zone: zoneAt(x, z) };
}
export function surfaceAt(x, z) { return zoneAt(x, z); }
export function surfaceFactors(zone) {
  if (zone === 'dunes_east' || zone === 'west_dunes' || zone === 'dune') return { speed: 0.88, accel: 0.85, grip: 0.62, drift: 1.35, charge: 1.15, k: 0.11, label: 'dune' };
  if (zone === 'red_canyon' || zone === 'rock') return { speed: 1.0, accel: 1.06, grip: 1.0, drift: 1.0, charge: 1.0, k: 0.06, label: 'rock' };
  if (zone === 'salt_flat' || zone === 'dry_basin' || zone === 'basin') return { speed: 1.02, accel: 1.08, grip: 1.05, drift: 0.92, charge: 0.92, k: 0.06, label: 'basin' };
  return { speed: 0.92, accel: 0.9, grip: 0.75, drift: 1.15, charge: 1.08, k: 0.1, label: 'dune' };
}
const COLORS = { salt_flat: 0xcbbca4, dunes_east: 0xb48550, red_canyon: 0x8d402c, dry_basin: 0x9a8262, west_dunes: 0xaa7a50 };
export function createTerrainMesh(scene) {
  const seg = 128; const geo = new THREE.PlaneGeometry(SIZE, SIZE, seg, seg); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position; const colors = new Float32Array(pos.count * 3); const c = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i), z = pos.getZ(i); const y = heightAt(x, z); pos.setY(i, y);
    const zone = zoneAt(x, z); c.setHex(COLORS[zone] || 0x9a7a56); const shade = 0.82 + 0.28 * fbm(x / 40, z / 40, 2);
    colors[i * 3] = c.r * shade; colors[i * 3 + 1] = c.g * shade; colors[i * 3 + 2] = c.b * shade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3)); geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0, flatShading: false });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'openworld-terrain'; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  return { mesh, geo, mat, zoneAt, surfaceAt, sampleHeightAndNormal, heightAt, dispose() { scene.remove(mesh); geo.dispose(); mat.dispose(); } };
}
export const OPENWORLD_TERRAIN = Object.freeze({ sizeM: SIZE, playableHalfM: 720, seed: SEED, zones: ['salt_flat', 'dunes_east', 'red_canyon', 'dry_basin', 'west_dunes'] });
