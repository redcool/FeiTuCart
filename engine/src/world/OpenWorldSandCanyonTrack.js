// T-CART-20261230-002: Track #11 Sandstorm Canyon open-world track adapter.
// No asphalt ribbon / guardrails: continuous heightfield + 12 beacon gates + route ridge for AI/minimap.
import * as THREE from 'three';
import { createTerrainMesh, sampleHeightAndNormal, heightAt, surfaceAt, surfaceFactors, zoneAt, canyonDistance, OPENWORLD_TERRAIN } from './OpenWorldSandCanyonTerrain.js';

const _v = new THREE.Vector3();
const TAU = Math.PI * 2;
const mod1 = (t) => ((t % 1) + 1) % 1;

export function createOpenWorldTrack(scene, renderer, level) {
  const routePts = level.controlPoints3d.map((p) => new THREE.Vector3(p[0], 0, p[2]));
  const curve = new THREE.CatmullRomCurve3(routePts, true, 'centripetal', 0.5); curve.arcLengthDivisions = 2400; curve.updateArcLengths();
  const N = 1400; const rx = new Float32Array(N), rz = new Float32Array(N), ry = new Float32Array(N), rtx = new Float32Array(N), rtz = new Float32Array(N);
  for (let i = 0; i < N; i += 1) { const p = curve.getPointAt(i / N); rx[i] = p.x; rz[i] = p.z; ry[i] = heightAt(p.x, p.z); }
  for (let i = 0; i < N; i += 1) { const a = (i + N - 1) % N, b = (i + 1) % N; const dx = rx[b] - rx[a], dz = rz[b] - rz[a]; const l = Math.hypot(dx, dz) || 1; rtx[i] = dx / l; rtz[i] = dz / l; }
  const length = curve.getLength();
  const HALF_ROUTE = 14;
  const startGate = level.beaconGates?.[0] || { x: 0, z: 620 };
  const nextGate = level.beaconGates?.[1] || { x: 220, z: 520 };
  const fx0 = nextGate.x - startGate.x, fz0 = nextGate.z - startGate.z; const fl = Math.hypot(fx0, fz0) || 1; const forward = { x: fx0 / fl, z: fz0 / fl }; const right0 = { x: forward.z, z: -forward.x };
  const startPositions = [];
  for (let i = 0; i < 16; i += 1) {
    const row = Math.floor(i / 4), col = i % 4; const lat = (col - 1.5) * 6 + (row % 2 ? 3.5 : 0); const back = 26 + row * 8;
    const x = startGate.x - forward.x * back + right0.x * lat, z = startGate.z - forward.z * back + right0.z * lat;
    const heading = Math.atan2(forward.x, forward.z);
    startPositions.push({ position: new THREE.Vector3(x, heightAt(x, z) + 0.35, z), heading });
  }
  // terrain visual + sky/fog/lights (no road, no sidewalks)
  const terrain = createTerrainMesh(scene);
  const fogColor = new THREE.Color(level.palette?.sky || '#b3653f');
  const prevFog = scene.fog; scene.fog = new THREE.Fog(fogColor, level.palette?.fogNear || 110, level.palette?.fogFar || 300);
  const prevBg = scene.background; scene.background = fogColor.clone();
  const hemi = new THREE.HemisphereLight(0xffd8b0, 0x5a2c1a, 1.15); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc58a, 1.55); sun.position.set(-320, 420, 220); sun.castShadow = false; scene.add(sun);
  // 12 tall beacon gates (2 steel truss pillars + lintel + 60m light beam)
  const gateGroups = [], gateMats = [];
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x5c4638, roughness: 0.82, metalness: 0.35 });
  const tealMat = new THREE.MeshBasicMaterial({ color: 0x3399a8 }); const orangeMat = new THREE.MeshStandardMaterial({ color: 0xd46828, roughness: 0.7, metalness: 0.15 });
  const beamGeo = new THREE.CylinderGeometry(0.75, 0.75, 60, 8, 1, true); beamGeo.translate(0, 30, 0);
  for (const g of (level.beaconGates || [])) {
    const gy = heightAt(g.x, g.z); const grp = new THREE.Group(); grp.position.set(g.x, gy, g.z);
    const mat = tealMat.clone(); const beamMat = new THREE.MeshBasicMaterial({ color: 0x3399a8, transparent: true, opacity: 0.16, depthWrite: false });
    const half = Number(g.halfWidthM) || 18; const h = Number(g.heightM) || 12;
    for (const side of [-1, 1]) { const pole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.5, 1.1), steelMat); pole.position.set(side * half, 4.75, 0); grp.add(pole); const band = new THREE.Mesh(new THREE.BoxGeometry(1.25, 5.5, 1.25), mat); band.position.set(side * half, 4.2, 0); grp.add(band); const warn = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 1.35), orangeMat); warn.position.set(side * half, 9.2, 0); grp.add(warn); }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(half * 2 + 1.2, 0.75, 1.0), steelMat); lintel.position.set(0, h, 0); grp.add(lintel);
    const beam = new THREE.Mesh(beamGeo, beamMat); beam.position.set(0, h, 0); grp.add(beam); grp.userData = { gate: g, beam, beamMat, bandMat: mat, beamBase: gy + h, defaultColor: 0x3399a8 };
    scene.add(grp); gateGroups.push(grp); gateMats.push(mat);
  }
  // low-poly zero-copy scenery silhouettes (failure fallback; always procedural, no binary/GLB files added)
  const anchorGroups = [];
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5f3b2f, roughness: 0.95 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x6b5c4e, roughness: 0.8, metalness: 0.4 });
  function addAnchor(a) {
    const grp = new THREE.Group(); const sc = Number(a.scale) || 1; grp.position.set(a.x, heightAt(a.x, a.z), a.z); grp.scale.setScalar(sc);
    if (a.asset === 'crashed_starship_hull') { const hull = new THREE.Mesh(new THREE.ConeGeometry(19, 78, 7), metalMat); hull.rotation.z = 1.15; hull.position.y = 16; grp.add(hull); const wing = new THREE.Mesh(new THREE.BoxGeometry(52, 4, 18), metalMat); wing.position.y = 9; wing.rotation.y = 0.35; grp.add(wing); }
    else if (a.asset === 'sky_ladder_tower') { const base = new THREE.Mesh(new THREE.CylinderGeometry(9, 15, 76, 6), rockMat); base.position.y = 38; grp.add(base); const mast = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4, 44, 6), metalMat); mast.position.y = 92; grp.add(mast); }
    else if (a.asset === 'radar_obelisk') { const ob = new THREE.Mesh(new THREE.ConeGeometry(11, 62, 4), rockMat); ob.position.y = 31; grp.add(ob); const dish = new THREE.Mesh(new THREE.SphereGeometry(13, 8, 5, 0, TAU, 0, Math.PI / 2), metalMat); dish.position.y = 56; dish.rotation.x = -0.9; grp.add(dish); }
    else if (a.asset === 'cooling_tower') { const tw = new THREE.Mesh(new THREE.CylinderGeometry(21, 30, 58, 10, 1, true), rockMat); tw.position.y = 29; grp.add(tw); const lip = new THREE.Mesh(new THREE.TorusGeometry(21, 2.2, 6, 14), metalMat); lip.rotation.x = Math.PI / 2; lip.position.y = 58; grp.add(lip); }
    else { for (let k = 0; k < 3; k += 1) { const p = new THREE.Mesh(new THREE.BoxGeometry(10, 34 + k * 6, 10), rockMat); p.position.set((k - 1) * 22, 17 + k * 3, 0); grp.add(p); } }
    scene.add(grp); anchorGroups.push(grp);
  }
  for (const a of (level.features?.sceneryAnchors || [])) addAnchor(a);
  // item boxes along the ridge (6 rows x 5 columns); no boost pads/ramps in open world
  const itemBoxPositions = [];
  for (const t of [0.08, 0.22, 0.36, 0.52, 0.66, 0.82]) {
    const i = Math.round(mod1(t) * N) % N; const nx = -rtz[i], nz = rtx[i];
    for (const f of [-0.62, -0.31, 0, 0.31, 0.62]) { const lat = f * HALF_ROUTE; const x = rx[i] + nx * lat, z = rz[i] + nz * lat; itemBoxPositions.push(new THREE.Vector3(x, heightAt(x, z) + 1.35, z)); }
  }
  const startLineInfo = { x: startGate.x, z: startGate.z, y: heightAt(startGate.x, startGate.z) };
  const minimap = { points: [], bounds: { minX: -800, maxX: 800, minZ: -800, maxZ: 800 }, gates: (level.beaconGates || []).map((g) => ({ order: g.order, name: g.name, x: g.x, z: g.z })), isOpenWorld: true, overpass: null, hasOverpass: false };
  for (let i = 0; i < 256; i += 1) { const j = Math.floor(i * N / 256); minimap.points.push({ x: rx[j], y: ry[j], z: rz[j] }); }

  function nearestRoute(x, z, hintT) {
    let best = -1, bd = Infinity;
    const scan = (a, b) => { for (let k = 0; k < b; k += 1) { const i = ((a + k) % N + N) % N; const dx = rx[i] - x, dz = rz[i] - z; const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } } };
    if (typeof hintT === 'number' && Number.isFinite(hintT)) { const c = Math.round(mod1(hintT) * N); scan(c - 70, 141); if (best >= 0 && Math.sqrt(bd) < 46) return best; }
    best = -1; bd = Infinity; scan(0, N); return best;
  }
  function routeInfoAt(x, z, hintT) {
    const i = nearestRoute(x, z, hintT); const j = (i + 1) % N; const ax = rx[i], az = rz[i], bx = rx[j], bz = rz[j]; const dx = bx - ax, dz = bz - az; const len2 = dx * dx + dz * dz || 1;
    let f = ((x - ax) * dx + (z - az) * dz) / len2; f = Math.min(1, Math.max(0, f)); const cx = ax + dx * f, cz = az + dz * f; const t = mod1((i + f) / N); const lat = (x - ax) * (-dz / Math.sqrt(len2)) + (z - az) * (dx / Math.sqrt(len2));
    return { i, t, lateral: lat, dist: Math.hypot(x - cx, z - cz), cx, cz, tx: dx / Math.sqrt(len2), tz: dz / Math.sqrt(len2) };
  }
  function pointOnRoute(t) { const s = curve.getPointAt(mod1(t)); return new THREE.Vector3(s.x, heightAt(s.x, s.z) + 0.04, s.z); }

  const track = {
    isOpenWorld: true, trackMode: 'openworld_offroad', name: level.nameZh, displayName: level.nameZh, levelId: level.id, level, world: null,
    roadWidth: 28, halfWidth: HALF_ROUTE, length, N, startPositions, itemBoxPositions, boostPads: [], jumpRamps: [], rampStrips: [],
    minimap, startLine: startLineInfo, terrain, gateGroups, anchorGroups, fog: scene.fog, hemi, sun, curve,
    zones: OPENWORLD_TERRAIN.zones, worldSize: 1600, playableHalf: 720, heightAt, surfaceAt, zoneAt, sampleHeightAndNormal, canyonDistance,
    getPointAt(t) { const p = curve.getPointAt(mod1(t)); return new THREE.Vector3(p.x, heightAt(p.x, p.z) + 0.04, p.z); },
    getTangentAt(t) { return curve.getTangentAt(mod1(t)).setY(0).normalize(); },
    getRacingLine(t) { return track.getPointAt(t); },
    nearest(x, z, hintT) { const r = routeInfoAt(x, z, hintT); return { i: r.i, d2: r.dist * r.dist }; },
    project(x, z, hintT) { return routeInfoAt(x, z, hintT); },
    getSurfaceInfo(pos, hintT) {
      const x = Number(pos?.x) || 0, z = Number(pos?.z) || 0; const h = sampleHeightAndNormal(x, z); const r = routeInfoAt(x, z, hintT); const zone = h.zone; const f = surfaceFactors(zone);
      return { height: h.y, normal: { x: h.nx, y: h.ny, z: h.nz }, surface: 'road', onRoad: true, t: r.t, lateral: r.lateral, zone, speedFactor: f.speed, accelFactor: f.accel, gripFactor: f.grip, driftFactor: f.drift, chargeFactor: f.charge };
    },
    resolveWall() { return null; },
    setTargetGate(order) { for (const grp of gateGroups) { const g = grp.userData.gate; grp.userData.state = g.order === order ? 'target' : (g.order < order ? 'passed' : 'idle'); } },
    update(dt, time) {
      for (let i = 0; i < gateGroups.length; i += 1) { const grp = gateGroups[i], u = grp.userData; const target = u.state === 'target'; const passed = u.state === 'passed'; const pulse = 0.72 + 0.28 * Math.sin(time * 3.2 + i); u.beamMat.opacity = target ? 0.42 * pulse : passed ? 0.06 : 0.14; u.beamMat.color.setHex(target ? 0xb9f6ff : passed ? 0x3a3a3a : 0x8a6a3a); u.bandMat.color.setHex(target ? 0x8fe8ef : passed ? 0x3d3d3d : 0xb07a36); u.beam.visible = target || !passed; }
      if (this.director) this.director.update(dt, time);
    },
    attachWorld(world) { this.world = world; if (!this.director) { const d = world?.openWorldDirector; if (d) { this.director = d; } } },
    dispose() { this.director?.dispose?.(); this.director = null; terrain.dispose(); scene.remove(hemi); scene.remove(sun); scene.fog = prevFog; scene.background = prevBg; },
  };
  return track;
}
