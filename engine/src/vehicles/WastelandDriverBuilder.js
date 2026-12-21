// WastelandDriverBuilder — Decision 110 Wave 5 shared low-poly wasteland driver for all 4 commercial vehicles (LOD0/LOD1)
// and procedural fallback karts. ONE shared geometry set + cached palette materials per world process; each driver only
// adds Mesh instances, so 32-car steady geometry stays flat (prewarmed by Wave4 full-scene pass).
import * as THREE from 'three';

const G = {};
function geo(key, make) { if (!G[key]) G[key] = make(); return G[key]; }
const M = new Map();
function mat(hex, roughness = 0.85, metalness = 0.05, emissive = 0x000000, emissiveIntensity = 0) {
  const key = `${hex}:${roughness}:${metalness}:${emissive}:${emissiveIntensity}`;
  let m = M.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, flatShading: true, emissive, emissiveIntensity }); M.set(key, m); }
  return m;
}

function makeMesh(geometry, material) { const m = new THREE.Mesh(geometry, material); m.castShadow = true; m.receiveShadow = false; m.userData.noFlash = true; return m; }

// Shared geometry set (created once for the whole game).
const helmetGeo = () => geo('helmet', () => new THREE.IcosahedronGeometry(0.23, 1));
const brimGeo = () => geo('brim', () => new THREE.BoxGeometry(0.36, 0.055, 0.2));
const ridgeGeo = () => geo('ridge', () => new THREE.BoxGeometry(0.1, 0.06, 0.34));
const goggleFrameGeo = () => geo('goggleFrame', () => new THREE.BoxGeometry(0.34, 0.105, 0.075));
const lensGeo = () => geo('lens', () => new THREE.BoxGeometry(0.13, 0.07, 0.03));
const maskGeo = () => geo('mask', () => new THREE.BoxGeometry(0.25, 0.14, 0.06));
const torsoGeo = () => geo('torso', () => new THREE.CylinderGeometry(0.22, 0.28, 0.5, 6));
const shoulderGeo = () => geo('shoulder', () => new THREE.BoxGeometry(0.62, 0.16, 0.3));
const padGeo = () => geo('pad', () => new THREE.IcosahedronGeometry(0.12, 0));
const scarfGeo = () => geo('scarf', () => new THREE.TorusGeometry(0.18, 0.055, 4, 8).rotateX(Math.PI / 2));
const scarfTailGeo = () => geo('scarfTail', () => new THREE.BoxGeometry(0.12, 0.07, 0.42));
const plateGeo = () => geo('plate', () => new THREE.BoxGeometry(0.4, 0.26, 0.07));
const armGeo = () => geo('arm', () => new THREE.BoxGeometry(0.13, 0.13, 0.52));
const gloveGeo = () => geo('glove', () => new THREE.BoxGeometry(0.14, 0.12, 0.16));
const neckGeo = () => geo('neck', () => new THREE.CylinderGeometry(0.1, 0.11, 0.12, 6));
// Wave 5 P1 hotfix: one shared low-poly commander hatch collar (VEH-07 only). Ring seats on the turret roof and wraps
// the driver's torso so the exposed head/shoulders are supported by a real hatch instead of floating above the chassis.
const hatchCollarGeo = () => geo('hatchCollar', () => new THREE.TorusGeometry(0.52, 0.09, 4, 8).rotateX(Math.PI / 2));

const LEATHER = 0x33271f, ARMOR = 0x5a4a3a, STEEL = 0x6f6454, HELMET = 0x6b5a45, FRAME = 0x2a2622, GLOVE = 0x241d18;

/**
 * Create a wasteland driver group (pivot at seat hip). lod 0 = full helmet/goggles/scarf/armor/arms; lod 1 = compact torso/head/shoulders for far cars & split.
 * @param {{lod?: number, accent?: number, armor?: number, scale?: number, seat?: {x?:number,y?:number,z?:number}}} opts
 */
export function createWastelandDriver(opts = {}) {
  const lod = opts.lod === 1 ? 1 : 0;
  const accent = Number.isFinite(Number(opts.accent)) ? Number(opts.accent) : 0xffb454;
  const armorColor = Number.isFinite(Number(opts.armor)) ? Number(opts.armor) : ARMOR;
  const scale = Number.isFinite(Number(opts.scale)) && Number(opts.scale) > 0.1 ? Number(opts.scale) : 1;
  const root = new THREE.Group(); root.name = `wasteland-driver-${lod ? 'lod1' : 'lod0'}`;
  const body = new THREE.Group(); body.name = 'driver-body'; root.add(body);
  const mk = (geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = makeMesh(geometry, material); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); body.add(m); return m; };
  let meshCount = 0;
  const add = (...args) => { mk(...args); meshCount += 1; };
  // torso + shoulders + faction shoulder armor
  add(torsoGeo(), mat(LEATHER, 0.9, 0.02), 0, 0.26, 0, 0, 0, 0);
  add(shoulderGeo(), mat(ARMOR, 0.72, 0.25), 0, 0.55, 0, 0, 0, 0);
  add(scarfGeo(), mat(accent, 0.82, 0.04), 0, 0.62, 0.02);
  if (lod === 0) {
    add(scarfTailGeo(), mat(accent, 0.86, 0.02), 0.08, 0.52, -0.27, 0.5, 0.2, 0.15);
    add(plateGeo(), mat(STEEL, 0.42, 0.62), 0, 0.27, 0.25, -0.1, 0, 0);
    add(padGeo(), mat(armorColor, 0.72, 0.28), 0.32, 0.56, 0.0, 0, 0, -0.25);
    add(padGeo(), mat(armorColor, 0.72, 0.28), -0.32, 0.56, 0.0, 0, 0, 0.25);
    add(armGeo(), mat(LEATHER, 0.9, 0.02), 0.33, 0.37, 0.24, -0.82, 0.1, -0.15);
    add(armGeo(), mat(LEATHER, 0.9, 0.02), -0.33, 0.37, 0.24, -0.82, -0.1, 0.15);
    add(gloveGeo(), mat(GLOVE, 0.86, 0.02), 0.28, 0.25, 0.54, 0, 0, 0);
    add(gloveGeo(), mat(GLOVE, 0.86, 0.02), -0.28, 0.25, 0.54, 0, 0, 0);
  }
  // head pivot (helmet + brim + face mask; goggles only on LOD0)
  const head = new THREE.Group(); head.name = 'driver-head'; head.position.set(0, 0.62, 0.02); body.add(head);
  const hk = (geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = makeMesh(geometry, material); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); head.add(m); meshCount += 1; };
  hk(neckGeo(), mat(LEATHER, 0.92, 0.02), 0, 0.02, 0);
  hk(helmetGeo(), mat(HELMET, 0.62, 0.3), 0, 0.22, 0, 0, 0, 0);
  hk(brimGeo(), mat(HELMET, 0.6, 0.3), 0, 0.3, 0.15, 0.12, 0, 0);
  hk(ridgeGeo(), mat(STEEL, 0.45, 0.55), 0, 0.38, -0.03, 0.08, 0, 0);
  hk(maskGeo(), mat(ARMOR, 0.85, 0.08), 0, 0.1, 0.16, 0, 0, 0);
  if (lod === 0) {
    hk(goggleFrameGeo(), mat(FRAME, 0.45, 0.4), 0, 0.23, 0.19);
    hk(lensGeo(), mat(0xffc46a, 0.18, 0.25, 0x7a3a0c, 0.95), 0.085, 0.23, 0.215);
    hk(lensGeo(), mat(0xffc46a, 0.18, 0.25, 0x7a3a0c, 0.95), -0.085, 0.23, 0.215);
  }
  let hatch = null;
  if (opts.hatch) {
    hatch = makeMesh(hatchCollarGeo(), mat(armorColor, 0.58, 0.5));
    hatch.name = 'driver-hatch-collar'; hatch.position.set(0, 0.406, 0); root.add(hatch); meshCount += 1;
  }
  const seat = opts.seat || {};
  root.position.set(Number(seat.x) || 0, Number(seat.y) || 0, Number(seat.z) || 0);
  root.scale.setScalar(scale);
  const st = { baseY: root.position.y, steer: 0, yaw: 0, lean: 0, bob: 0, phase: Math.random() * 6.28 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
  function update(o = {}) {
    const dt = Math.min(Math.max(0, num(o.dt, 1 / 60)), 0.1), time = num(o.time, 0), steer = clamp(num(o.steer, 0), -1, 1), speed = Math.abs(num(o.speed, 0));
    const sf = clamp(speed / 36, 0, 1.35), boost = o.boosting ? 1 : 0, drift = o.drifting ? (num(o.driftDir, 1) >= 0 ? 1 : -1) : 0;
    st.steer = clamp(steer, -1, 1);
    const targetYaw = -steer * 0.34 + drift * 0.12;
    const targetLean = -steer * 0.13 - drift * 0.08;
    st.yaw += (targetYaw - st.yaw) * Math.min(1, dt * 10); st.lean += (targetLean - st.lean) * Math.min(1, dt * 9);
    st.bob += (((Math.sin(time * 19 + st.phase) * 0.5 + Math.sin(time * 31 + st.phase) * 0.5) * 0.014 * sf) - st.bob) * Math.min(1, dt * 16);
    body.rotation.z = st.lean; body.rotation.x = -boost * 0.09 - (o.airborne ? 0.05 : 0) - st.bob * 0.8;
    head.rotation.y = st.yaw; head.rotation.z = -st.lean * 0.35 + (drift ? -drift * 0.05 : 0);
    root.position.y = st.baseY + st.bob + (o.airborne ? -0.012 : 0);
  }
  root.userData.wastelandDriver = { lod, meshCount, accent, armor: armorColor, sharedGeometry: true, hatch: !!hatch };
  return { root, body, head, hatch, lod, meshCount, update, seat: { x: root.position.x, y: root.position.y, z: root.position.z }, scale };
}

export function getWastelandDriverStats() { return { geometries: Object.keys(G).length, materials: M.size }; }
