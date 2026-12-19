// WeaponMountVisuals — Wave 3 procedural 3D heavy weapons mounted on Socket_H1~H4.
// Geometries/materials are cached per kind; every mesh is marked noFlash (hit flash must not recolour weapons).
import * as THREE from 'three';
import { cloneWeaponModel, weaponGlbFile } from './WeaponAssetLibrary.js';

const COMMERCIAL_MUZZLE = {
  machinegun: [0, 0.34, 1.36], cannon: [0, 0.35, 2.16], missile_pod: [0, 0.42, 0.68],
  ram_shield: [0, 0.45, 1.02], chainsaw: [0, 0.34, 2.25], flamethrower: [0, 0.34, 0.82],
};
const geoCache = new Map();
const G = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
const box = (w, h, d) => G(`b:${w}:${h}:${d}`, () => new THREE.BoxGeometry(w, h, d));
const cyl = (r, l, s = 10) => G(`c:${r}:${l}:${s}`, () => new THREE.CylinderGeometry(r, r, l, s));
const cone = (r, h, s = 10) => G(`k:${r}:${h}:${s}`, () => new THREE.ConeGeometry(r, h, s));
const torus = (r, t, rs = 6, ts = 18, arc = Math.PI * 2) => G(`t:${r}:${t}:${rs}:${ts}:${arc}`, () => new THREE.TorusGeometry(r, t, rs, ts, arc));
const sphere = (r, s = 10) => G(`s:${r}:${s}`, () => new THREE.SphereGeometry(r, s, s));

const std = (key, opts) => G(`m:${key}`, () => new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.7, ...opts }));
const M = {
  steel: () => std('steel', { color: 0x3f4247, roughness: 0.48, metalness: 0.82 }),
  dark: () => std('dark', { color: 0x1f2125, roughness: 0.62, metalness: 0.65 }),
  rust: () => std('rust', { color: 0x7a3f28, roughness: 0.88, metalness: 0.3 }),
  brass: () => std('brass', { color: 0xb8863f, roughness: 0.42, metalness: 0.85 }),
  amber: () => std('amber', { color: 0xffb454, emissive: 0xff7a1a, emissiveIntensity: 1.6, roughness: 0.35, metalness: 0.3 }),
  red: () => std('red', { color: 0xd94a32, emissive: 0xb62a10, emissiveIntensity: 1.1, roughness: 0.45, metalness: 0.35 }),
  cyan: () => std('cyan', { color: 0x8fdcff, emissive: 0x3fb8ff, emissiveIntensity: 1.8, roughness: 0.3, metalness: 0.3 }),
  green: () => std('green', { color: 0x9ab848, emissive: 0x5a7a12, emissiveIntensity: 0.7, roughness: 0.6, metalness: 0.3 }),
};
const basicGlow = (key, color, opacity = 0.8) => G(`g:${key}`, () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
const glowAmber = () => basicGlow('amber', 0xffa63a, 0.78);
const glowCyan = () => basicGlow('cyan', 0x8fdcff, 0.8);
const flameMat = () => basicGlow('flame', 0xff5a12, 0.34);
const flameCore = () => basicGlow('flameCore', 0xffa24a, 0.38);

function mesh(parent, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, name = '') {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.userData.noFlash = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}
const addBox = (p, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0, name = '') => mesh(p, box(w, h, d), mat, x, y, z, rx, ry, rz, name);
const addCyl = (p, r, l, mat, x, y, z, rx = 0, ry = 0, rz = 0, name = '') => mesh(p, cyl(r, l), mat, x, y, z, rx, ry, rz, name);
const addCone = (p, r, h, mat, x, y, z, rx = 0, ry = 0, rz = 0, name = '') => mesh(p, cone(r, h), mat, x, y, z, rx, ry, rz, name);

function newKit() {
  return { root: new THREE.Group(), spinners: [], recoils: [], flames: [], glows: [] };
}
function spinner(kit, obj, axis, speed) { kit.spinners.push({ obj, axis, speed }); return obj; }
function recoilPart(kit, obj) { obj.userData.baseZ = obj.position.z; kit.recoils.push(obj); return obj; }
function flame(kit, parent, x, y, z, radius, length, core = false) {
  const geo = G(`flame:${radius}:${length}`, () => new THREE.ConeGeometry(radius, length, 8, 1, true).rotateX(-Math.PI / 2));
  const m = mesh(parent, geo, core ? flameCore() : flameMat(), x, y, z);
  m.visible = false; kit.flames.push(m); return m;
}
function glow(kit, parent, geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = mesh(parent, geometry, material, x, y, z, rx, ry, rz);
  kit.glows.push(m); return m;
}

function buildMachinegun(kit) {
  const p = kit.root;
  addCyl(p, 0.38, 0.16, M.dark(), 0, 0.06, 0);
  addBox(p, 0.56, 0.26, 0.62, M.steel(), 0, 0.28, 0);
  addBox(p, 0.34, 0.18, 0.42, M.brass(), 0.42, 0.24, -0.08);
  const spin = new THREE.Group(); spin.position.set(0, 0.52, 0.02); p.add(spin);
  for (const x of [-0.16, 0.16]) {
    addCyl(spin, 0.075, 1.45, M.steel(), x, 0, 0.78, Math.PI / 2);
    addCyl(spin, 0.105, 0.16, M.dark(), x, 0, 1.48, Math.PI / 2);
    addCyl(spin, 0.1, 0.1, M.brass(), x, 0, 0.35, Math.PI / 2);
  }
  addBox(spin, 0.58, 0.12, 0.22, M.steel(), 0, 0, 0.32);
  spinner(kit, spin, 'z', 18);
  addBox(p, 0.72, 0.08, 0.1, M.amber(), 0, 0.43, -0.28);
  glow(kit, p, sphere(0.11, 8), glowAmber(), 0, 0.52, 1.6);
  return kit;
}

function buildCannon(kit) {
  const p = kit.root;
  addCyl(p, 0.5, 0.22, M.dark(), 0, 0.08, -0.1);
  addBox(p, 0.9, 0.32, 0.8, M.steel(), 0, 0.3, -0.25);
  addBox(p, 0.34, 0.26, 0.5, M.rust(), 0.5, 0.34, -0.25);
  const recoil = new THREE.Group(); recoil.position.set(0, 0.58, 0); p.add(recoil);
  addCyl(recoil, 0.19, 2.15, M.steel(), 0, 0, 0.85, Math.PI / 2);
  addCyl(recoil, 0.27, 0.32, M.dark(), 0, 0, 1.82, Math.PI / 2);
  addCyl(recoil, 0.23, 0.12, M.brass(), 0, 0, 1.2, Math.PI / 2);
  addBox(recoil, 0.55, 0.46, 0.5, M.rust(), 0, 0, -0.1);
  addBox(recoil, 0.7, 0.1, 0.16, M.amber(), 0, 0.22, 0.3);
  recoilPart(kit, recoil);
  glow(kit, p, sphere(0.2, 8), glowAmber(), 0, 0.58, 2.0);
  return kit;
}

function buildMissilePod(kit) {
  const p = kit.root;
  addCyl(p, 0.36, 0.18, M.dark(), 0, 0.06, 0);
  addBox(p, 0.9, 0.24, 0.86, M.steel(), 0, 0.24, 0);
  const pod = new THREE.Group(); pod.position.set(0, 0.62, 0.05); pod.rotation.x = -0.08; p.add(pod);
  addBox(pod, 1.0, 0.62, 0.95, M.steel(), 0, 0, 0);
  for (const y of [-0.16, 0.16]) for (const x of [-0.3, 0, 0.3]) {
    addCyl(pod, 0.115, 0.82, M.dark(), x, y, 0.42, Math.PI / 2);
    addCone(pod, 0.09, 0.24, M.amber(), x, y, 0.9, Math.PI / 2);
  }
  addBox(pod, 1.08, 0.08, 0.96, M.rust(), 0, 0.34, 0);
  addBox(pod, 0.1, 0.5, 0.3, M.amber(), -0.46, 0.0, -0.3);
  addBox(pod, 0.1, 0.5, 0.3, M.amber(), 0.46, 0.0, -0.3);
  glow(kit, p, sphere(0.14, 8), glowAmber(), 0, 0.68, 1.02);
  return kit;
}

function buildRamShield(kit) {
  const p = kit.root;
  addBox(p, 0.8, 0.28, 0.5, M.dark(), 0, 0.12, 0.12);
  addBox(p, 2.6, 1.35, 0.16, M.steel(), 0, 0.02, 0.38);
  addBox(p, 2.72, 0.16, 0.22, M.rust(), 0, 0.72, 0.4);
  addBox(p, 2.72, 0.16, 0.22, M.rust(), 0, -0.68, 0.4);
  addBox(p, 0.24, 1.1, 0.26, M.dark(), 0, 0.02, 0.46);
  addCone(p, 0.3, 0.7, M.amber(), 0, 0.02, 0.86, Math.PI / 2);
  for (const x of [-1.05, -0.55, 0.55, 1.05]) for (const y of [-0.5, 0.5]) addCyl(p, 0.075, 0.08, M.brass(), x, y, 0.49, Math.PI / 2);
  for (const x of [-0.75, 0.75]) addBox(p, 0.22, 1.38, 0.18, M.amber(), x, 0.02, 0.5);
  glow(kit, p, torus(1.18, 0.055, 6, 24, Math.PI), glowAmber(), 0, 0.02, 0.66, 0, 0, 0);
  return kit;
}

function buildChainsaw(kit) {
  const p = kit.root;
  addBox(p, 0.24, 0.32, 0.85, M.dark(), 0, 0.02, 0);
  addBox(p, 0.46, 0.44, 0.62, M.rust(), 0.1, 0.04, 0.1);
  const spin = new THREE.Group(); spin.position.set(0.18, 0.08, -0.42); p.add(spin);
  addCyl(spin, 0.7, 0.1, M.steel(), 0, 0, 0, 0, 0, Math.PI / 2);
  addCyl(spin, 0.18, 0.16, M.brass(), 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    addBox(spin, 0.24, 0.12, 0.09, M.steel(), 0.0, Math.cos(a) * 0.76, Math.sin(a) * 0.76, a, 0, 0);
  }
  addBox(p, 0.06, 0.06, 1.1, M.amber(), 0.28, 0.22, -0.15);
  spinner(kit, spin, 'x', 26);
  addBox(p, 0.5, 0.2, 0.7, M.amber(), 0, 0.3, 0.1);
  return kit;
}

function buildFlamethrower(kit) {
  const p = kit.root;
  addBox(p, 1.15, 0.22, 0.75, M.dark(), 0, 0.12, 0);
  for (const x of [-0.34, 0.34]) {
    addCyl(p, 0.23, 1.05, M.rust(), x, 0.42, 0.05, Math.PI / 2);
    addCyl(p, 0.25, 0.12, M.steel(), x, 0.42, 0.58, Math.PI / 2);
    addCyl(p, 0.14, 0.95, M.steel(), x, 0.3, -0.68, Math.PI / 2);
    addCyl(p, 0.19, 0.2, M.amber(), x, 0.3, -1.15, Math.PI / 2);
    flame(kit, p, x, 0.28, -1.45, 0.14, 0.8, false);
    flame(kit, p, x, 0.28, -1.55, 0.07, 1.1, true);
  }
  addBox(p, 1.2, 0.12, 0.22, M.amber(), 0, 0.62, -0.1);
  glow(kit, p, sphere(0.12, 8), glowAmber(), 0, 0.3, -1.28);
  return kit;
}

function buildEmp(kit) {
  const p = kit.root;
  addCyl(p, 0.4, 0.18, M.dark(), 0, 0.06, 0);
  addBox(p, 0.6, 0.26, 0.54, M.steel(), 0, 0.26, 0);
  addCyl(p, 0.16, 1.15, M.steel(), 0, 0.86, 0);
  for (const y of [0.62, 0.92, 1.22]) addCyl(p, 0.42, 0.1, M.amber(), 0, y, 0, 0, 0, 0);
  const spin = new THREE.Group(); spin.position.set(0, 0.9, 0); p.add(spin);
  for (const y of [-0.22, 0.05, 0.32]) mesh(spin, torus(0.46, 0.055, 6, 20), M.cyan(), 0, y, 0, Math.PI / 2);
  spinner(kit, spin, 'y', 7);
  addCone(p, 0.18, 0.42, M.cyan(), 0, 1.55, 0);
  addBox(p, 0.7, 0.08, 0.12, M.amber(), 0, 0.44, -0.3);
  glow(kit, p, sphere(0.26, 10), glowCyan(), 0, 1.48, 0);
  return kit;
}

function buildMine(kit) {
  const p = kit.root;
  addBox(p, 0.9, 0.2, 0.75, M.dark(), 0, 0.08, 0);
  for (const x of [-0.3, 0.3]) {
    addCyl(p, 0.32, 0.16, M.steel(), x, 0.34, 0.05);
    addCyl(p, 0.12, 0.2, M.red(), x, 0.46, 0.05);
    addBox(p, 0.75, 0.05, 0.14, M.amber(), x, 0.36, 0.05);
  }
  addBox(p, 1.0, 0.12, 0.2, M.rust(), 0, 0.14, -0.36);
  return kit;
}

function buildTarBarrel(kit) {
  const p = kit.root;
  addBox(p, 0.95, 0.22, 0.7, M.dark(), 0, 0.08, 0);
  addCyl(p, 0.4, 1.1, M.rust(), 0, 0.62, -0.05);
  for (const y of [0.3, 0.62, 0.94]) addCyl(p, 0.43, 0.1, M.steel(), 0, y, -0.05);
  addBox(p, 0.7, 0.18, 0.2, M.amber(), 0, 0.55, 0.38);
  addBox(p, 0.7, 0.18, 0.2, M.amber(), 0, 0.86, 0.38);
  addCyl(p, 0.16, 0.36, M.green(), 0.25, 0.35, 0.3, 0.6);
  addCone(p, 0.2, 0.32, M.green(), 0.24, 0.72, 0.5, 0.6);
  return kit;
}

function buildShotgun(kit) {
  const p = kit.root;
  addCyl(p, 0.36, 0.16, M.dark(), 0, 0.06, 0);
  addBox(p, 0.8, 0.26, 0.6, M.steel(), 0, 0.28, 0);
  const recoil = new THREE.Group(); recoil.position.set(0, 0.52, 0); p.add(recoil);
  for (const x of [-0.24, 0.24]) {
    addCyl(recoil, 0.11, 1.55, M.steel(), x, 0, 0.75, Math.PI / 2);
    addCyl(recoil, 0.16, 0.22, M.dark(), x, 0, 1.52, Math.PI / 2);
  }
  addBox(recoil, 0.9, 0.16, 0.34, M.brass(), 0, 0.14, 0.05);
  addBox(recoil, 0.74, 0.09, 0.14, M.amber(), 0, 0.25, 0.25);
  recoilPart(kit, recoil);
  addBox(p, 0.44, 0.3, 0.42, M.rust(), 0.44, 0.24, -0.18);
  glow(kit, p, sphere(0.22, 8), glowAmber(), 0, 0.52, 1.68);
  return kit;
}

function buildGrapple(kit) {
  const p = kit.root;
  addBox(p, 1.0, 0.26, 0.6, M.dark(), 0, 0.1, 0);
  addBox(p, 0.5, 0.34, 0.52, M.rust(), 0.38, 0.2, -0.05);
  addCyl(p, 0.22, 0.72, M.brass(), 0, 0.42, 0.1, 0, 0, Math.PI / 2);
  for (const x of [-0.42, 0.42]) addCyl(p, 0.3, 0.08, M.steel(), x, 0.42, 0.1, 0, 0, Math.PI / 2);
  addCyl(p, 0.08, 0.9, M.steel(), 0, 0.42, 0.62, Math.PI / 2);
  addCone(p, 0.2, 0.5, M.steel(), 0, 0.42, 1.16, Math.PI / 2);
  for (const x of [-0.2, 0.2]) addBox(p, 0.08, 0.08, 0.26, M.amber(), x, 0.42, 1.26, 0, 0, x > 0 ? -0.4 : 0.4);
  addBox(p, 0.85, 0.08, 0.12, M.amber(), 0, 0.64, -0.25);
  return kit;
}

function buildEmergencyArmor(kit) {
  const p = kit.root;
  addBox(p, 1.45, 0.16, 1.1, M.steel(), 0, 0.08, 0);
  addBox(p, 1.55, 0.12, 0.22, M.rust(), 0, 0.2, 0.5);
  addBox(p, 1.55, 0.12, 0.22, M.rust(), 0, 0.2, -0.5);
  for (const x of [-0.55, 0, 0.55]) addBox(p, 0.32, 0.18, 0.95, M.amber(), x, 0.23, 0);
  for (const x of [-0.7, 0.7]) {
    addCyl(p, 0.09, 0.55, M.brass(), x, 0.42, -0.2, 0.4);
    addCone(p, 0.1, 0.24, M.cyan(), x, 0.72, -0.3);
  }
  addBox(p, 1.3, 0.06, 0.08, M.amber(), 0, 0.45, 0.4);
  glow(kit, p, sphere(0.16, 8), glowCyan(), 0, 0.36, 0.15);
  return kit;
}

const BUILDERS = {
  machinegun: buildMachinegun, cannon: buildCannon, missile_pod: buildMissilePod, ram_shield: buildRamShield,
  chainsaw: buildChainsaw, flamethrower: buildFlamethrower, emp: buildEmp, mine: buildMine,
  tar_barrel: buildTarBarrel, shotgun: buildShotgun, grapple: buildGrapple, emergency_armor: buildEmergencyArmor,
};

// Decision 103: use the mounted commercial GLB when available (LOD0 in 1P, LOD1 in 4P/32-car),
// keeping recoil / muzzle glow / twin flame cones; otherwise fall back to the existing procedural kit.
function buildCommercialKit(weaponId, lod) {
  const model = cloneWeaponModel(weaponId, lod);
  if (!model) return null;
  const kit = newKit();
  kit.commercial = true; kit.lod = lod === 1 ? 1 : 0; kit.modelName = weaponGlbFile(weaponId, kit.lod);
  const recoil = new THREE.Group(); recoil.name = 'commercial-recoil'; kit.root.add(recoil);
  recoilPart(kit, recoil); recoil.add(model);
  const mz = COMMERCIAL_MUZZLE[weaponId] || [0, 0.35, 1];
  glow(kit, recoil, sphere(0.12, 8), glowAmber(), mz[0], mz[1], mz[2]);
  if (weaponId === 'flamethrower') {
    for (const x of [-0.34, 0.34]) {
      flame(kit, recoil, x, 0.3, -0.48, 0.14, 0.8, false);
      flame(kit, recoil, x, 0.3, -0.54, 0.07, 1.1, true);
    }
  }
  return kit;
}

export function createWeaponVisual(weaponId, opts = {}) {
  const builder = BUILDERS[weaponId];
  if (!builder) return null;
  let kit = null;
  if (opts.commercial !== false) kit = buildCommercialKit(weaponId, opts.lod ?? 0);
  if (!kit) kit = builder(newKit());
  kit.root.name = `weapon-visual-${weaponId}`;
  kit.root.userData.weaponId = weaponId;
  kit.root.traverse((o) => { if (o.isMesh) o.userData.noFlash = true; });
  kit.update = (dt, opts = {}) => {
    const d = Math.min(0.1, Math.max(0, Number(dt) || 0));
    const spin = Number(opts.spin) || 0;
    for (const s of kit.spinners) s.obj.rotation[s.axis] += spin * s.speed * d;
    const recoil = Math.max(0, Math.min(1, Number(opts.recoil) || 0));
    for (const r of kit.recoils) r.position.z = (r.userData.baseZ || 0) - recoil * 0.42;
    const flameAmt = Math.max(0, Number(opts.flame) || 0);
    for (const f of kit.flames) {
      f.visible = flameAmt > 0.02;
      if (f.visible) {
        const flick = 0.8 + 0.2 * Math.sin((opts.time || 0) * 27 + f.position.x * 5);
        f.scale.set(1 + flameAmt * 0.18, 1 + flameAmt * 0.14, (0.35 + flameAmt * 0.45) * flick);
      }
    }
    const glowAmt = Math.max(0, Number(opts.glow) || 0);
    for (const g of kit.glows) {
      g.visible = glowAmt > 0.02;
      if (g.visible) g.scale.setScalar(0.75 + glowAmt * 0.7 + Math.sin((opts.time || 0) * 19) * 0.08);
    }
  };
  return kit;
}
