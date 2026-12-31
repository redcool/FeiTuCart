// T-CART-20261231-002 Wave 14: Track #11 Houdini open-world track adapter. No asphalt ribbon / guardrails / block pillars.
// Houdini heightfield + 4-channel splat terrain, 12 beacon gates, 3-layer implicit guidance, 30 item boxes, minimap and route API.
import * as THREE from 'three';
import { createTerrainMesh, sampleHeightAndNormal, heightAt, heightAtExact, surfaceAt, surfaceFactors, zoneAt, canyonDistance, OPENWORLD_TERRAIN } from './OpenWorldSandCanyonTerrain.js';
import { getHoudiniPack } from './OpenWorldHoudiniPack.js';
import { createSkyTexture } from './OpenWorldTerrainMaterial.js';
import { createGuideProps } from './OpenWorldGuideProps.js';
import { createSandGuideLines } from './OpenWorldSandTrailLines.js';

const TAU = Math.PI * 2; const mod1 = (t) => ((t % 1) + 1) % 1;
export function createOpenWorldTrack(scene, renderer, level) {
  const routePts = level.controlPoints3d.map((p) => new THREE.Vector3(p[0], 0, p[2]));
  const curve = new THREE.CatmullRomCurve3(routePts, true, 'centripetal', 0.5); curve.arcLengthDivisions = 2400; curve.updateArcLengths();
  const N = 1400; const rx = new Float32Array(N), rz = new Float32Array(N), ry = new Float32Array(N), rtx = new Float32Array(N), rtz = new Float32Array(N);
  for (let i = 0; i < N; i += 1) { const p = curve.getPointAt(i / N); rx[i] = p.x; rz[i] = p.z; ry[i] = heightAt(p.x, p.z); }
  for (let i = 0; i < N; i += 1) { const a = (i + N - 1) % N, b = (i + 1) % N; const dx = rx[b] - rx[a], dz = rz[b] - rz[a]; const l = Math.hypot(dx, dz) || 1; rtx[i] = dx / l; rtz[i] = dz / l; }
  const length = curve.getLength(); const HALF_ROUTE = 14;
  const startGate = level.beaconGates?.[0] || { x: 0, z: 620 }; const nextGate = level.beaconGates?.[1] || { x: 220, z: 520 };
  const fx0 = nextGate.x - startGate.x, fz0 = nextGate.z - startGate.z; const fl = Math.hypot(fx0, fz0) || 1; const forward = { x: fx0 / fl, z: fz0 / fl }; const right0 = { x: forward.z, z: -forward.x };
  const startPositions = [];
  for (let i = 0; i < 16; i += 1) { const row = Math.floor(i / 4), col = i % 4; const lat = (col - 1.5) * 6 + (row % 2 ? 3.5 : 0); const back = 26 + row * 8; const x = startGate.x - forward.x * back + right0.x * lat, z = startGate.z - forward.z * back + right0.z * lat; startPositions.push({ position: new THREE.Vector3(x, heightAt(x, z) + 0.35, z), heading: Math.atan2(forward.x, forward.z) }); }
  // Houdini terrain + 4-channel splat material (fallback: analytic height + procedural 4-channel splat).
  const pack = getHoudiniPack();
  const fallbackNearRoute = (x, z) => { let bd = Infinity; for (let i = 0; i < N; i += 12) { const dx = rx[i] - x, dz = rz[i] - z, d = dx * dx + dz * dz; if (d < bd) bd = d; } return Math.sqrt(bd); };
  const terrain = createTerrainMesh(scene, { nearRoute: fallbackNearRoute });
  const prevFog = scene.fog; const prevBg = scene.background; const prevExposure = renderer?.toneMappingExposure; const OW_EXPOSURE = 1.02; if (renderer) renderer.toneMappingExposure = OW_EXPOSURE;
  const fogColor = new THREE.Color('#c99a66'); scene.fog = new THREE.Fog(fogColor, 110, 300); const skyTex = createSkyTexture(); scene.background = skyTex;
  const hemi = new THREE.HemisphereLight(0xffd9a8, 0x6b4a33, 0.68); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb066, 2.6); sun.position.set(-380, 150, 260); sun.castShadow = false; scene.add(sun);
  // 12 gate anchors: no block pillars / no lintel. Houdini beacon towers (2 per gate) are instanced by GuideProps; beam + world state live here.
  const gateGroups = []; const beamGeo = new THREE.CylinderGeometry(0.75, 0.75, 60, 8, 1, true); beamGeo.translate(0, 30, 0);
  for (const g of (level.beaconGates || [])) {
    const gy = heightAt(g.x, g.z); const grp = new THREE.Group(); grp.position.set(g.x, gy, g.z);
    const half = Number(g.halfWidthM) || 18; const h = Number(g.heightM) || 12; const beamMat = new THREE.MeshBasicMaterial({ color: 0x3399a8, transparent: true, opacity: 0.14, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); const beam = new THREE.Mesh(beamGeo, beamMat); beam.position.set(0, h, 0); grp.add(beam);
    grp.userData = { gate: g, beam, beamMat, beamBase: gy + h, half, height: h }; scene.add(grp); gateGroups.push(grp);
  }
  // 5 far scenery anchors (procedural low-poly silhouettes; Houdini canyon arches/monoliths are added by GuideProps).
  const anchorGroups = []; const rockMat = new THREE.MeshStandardMaterial({ color: 0x5f3b2f, roughness: 0.95 }); const metalMat = new THREE.MeshStandardMaterial({ color: 0x6b5c4e, roughness: 0.8, metalness: 0.4 });
  function addAnchor(a) {
    const grp = new THREE.Group(); const sc = Number(a.scale) || 1; grp.position.set(a.x, heightAt(a.x, a.z), a.z); grp.scale.setScalar(sc);
    if (a.asset === 'crashed_starship_hull') { const hull = new THREE.Mesh(new THREE.ConeGeometry(19, 78, 7), metalMat); hull.rotation.z = 1.15; hull.position.y = 16; grp.add(hull); const wing = new THREE.Mesh(new THREE.BoxGeometry(52, 4, 18), metalMat); wing.position.set(8, 10, 0); wing.rotation.z = 0.2; grp.add(wing); }
    else if (a.asset === 'sky_ladder_tower') { const base = new THREE.Mesh(new THREE.CylinderGeometry(9, 15, 76, 6), rockMat); base.position.y = 38; grp.add(base); const mast = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4, 44, 6), metalMat); mast.position.y = 88; grp.add(mast); }
    else if (a.asset === 'radar_obelisk') { const ob = new THREE.Mesh(new THREE.ConeGeometry(11, 62, 4), rockMat); ob.position.y = 31; grp.add(ob); const dish = new THREE.Mesh(new THREE.SphereGeometry(13, 8, 5, 0, TAU, 0, Math.PI / 2), metalMat); dish.position.y = 54; grp.add(dish); }
    else if (a.asset === 'cooling_tower') { const tw = new THREE.Mesh(new THREE.CylinderGeometry(21, 30, 58, 10, 1, true), rockMat); tw.position.y = 29; grp.add(tw); const lip = new THREE.Mesh(new THREE.TorusGeometry(21, 2.2, 6, 14), metalMat); lip.rotation.x = Math.PI / 2; lip.position.y = 58; grp.add(lip); }
    else { for (let k = 0; k < 3; k += 1) { const p = new THREE.Mesh(new THREE.CylinderGeometry(6, 9, 22 + k * 7, 6), rockMat); p.position.set((k - 1) * 22, 11 + k * 3.5, 0); grp.add(p); } }
    scene.add(grp); anchorGroups.push(grp);
  }
  for (const a of (level.features?.sceneryAnchors || [])) addAnchor(a);
  // item boxes along the ridge (6 rows x 5 columns).
  const itemBoxPositions = [];
  for (const t of [0.08, 0.22, 0.36, 0.52, 0.66, 0.82]) { const i = Math.round(mod1(t) * N) % N; const nx = -rtz[i], nz = rtx[i]; for (const f of [-0.62, -0.31, 0, 0.31, 0.62]) { const lat = f * HALF_ROUTE; const x = rx[i] + nx * lat, z = rz[i] + nz * lat; itemBoxPositions.push(new THREE.Vector3(x, heightAt(x, z) + 1.35, z)); } }
  const startLineInfo = { x: startGate.x, z: startGate.z, y: heightAt(startGate.x, startGate.z) };
  const minimap = { points: [], bounds: { minX: -800, maxX: 800, minZ: -800, maxZ: 800 }, gates: (level.beaconGates || []).map((g) => ({ order: g.order, name: g.name, x: g.x, z: g.z })), isOpenWorld: true, overpass: null, hasOverpass: false };
  for (let i = 0; i < 256; i += 1) { const j = Math.floor(i * N / 256); minimap.points.push({ x: rx[j], y: ry[j], z: rz[j] }); }
  // implicit guidance: 3-layer Houdini props + terrain-hugging dual tire dashes.
  const route = { rx, rz, rtx, rtz, N, length };
  const guideProps = createGuideProps({ scene, pack, level, route, heightAt, halfWidth: HALF_ROUTE });
  const sandLines = createSandGuideLines({ scene, rx, rz, rtx, rtz, N, length, heightAt, halfWidth: HALF_ROUTE });
  function nearestRoute(x, z, hintT) { let best = -1, bd = Infinity; const scan = (a, b) => { for (let k = 0; k < b; k += 1) { const i = ((a + k) % N + N) % N; const dx = rx[i] - x, dz = rz[i] - z; const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } } }; if (typeof hintT === 'number' && Number.isFinite(hintT)) { const c = Math.round(mod1(hintT) * N); scan(c - 70, 141); if (best >= 0 && Math.sqrt(bd) < 46) return best; } best = -1; bd = Infinity; scan(0, N); return best; }
  function routeInfoAt(x, z, hintT) { const i = nearestRoute(x, z, hintT); const j = (i + 1) % N; const ax = rx[i], az = rz[i], bx = rx[j], bz = rz[j]; const dx = bx - ax, dz = bz - az; const len2 = dx * dx + dz * dz || 1; let f = ((x - ax) * dx + (z - az) * dz) / len2; f = Math.min(1, Math.max(0, f)); const cx = ax + dx * f, cz = az + dz * f; const t = mod1((i + f) / N); const lat = (x - ax) * (-dz / Math.sqrt(len2)) + (z - az) * (dx / Math.sqrt(len2)); return { i, t, lateral: lat, dist: Math.hypot(x - cx, z - cz), cx, cz, tx: dx / Math.sqrt(len2), tz: dz / Math.sqrt(len2) }; }
  const track = {
    isOpenWorld: true, trackMode: 'openworld_offroad', name: level.nameZh, displayName: level.nameZh, levelId: level.id, level, world: null,
    roadWidth: 28, halfWidth: HALF_ROUTE, length, N, startPositions, itemBoxPositions, boostPads: [], jumpRamps: [], rampStrips: [], minimap, startLine: startLineInfo,
    terrain, gateGroups, anchorGroups, guideProps, sandLines, fog: scene.fog, hemi, sun, curve, skyTex, pack: pack || null,
    exposure: OW_EXPOSURE, heightAtExact,
    houdini: { source: pack?.ready ? 'shared' : 'fallback', terrainSource: terrain.source, pack: pack?.ready ? 'houdini-sandstorm-canyon' : null, splatSource: pack?.splatTex ? 'shared-1024' : 'procedural-4ch', splatBlend: 'top2-normalized+minor-slope-mask', heightSampling: 'continuous-raw', exposure: OW_EXPOSURE, guideSource: guideProps.stats.source, guideStats: guideProps.stats, dashStats: sandLines.stats, layers: ['flowing_fine_sand', 'weathered_red_canyon_cliff', 'cracked_alkali_riverbed', 'implicit_track_tire_rut_gravel'] },
    zones: OPENWORLD_TERRAIN.zones, worldSize: 1600, playableHalf: 720, heightAt, surfaceAt, zoneAt, sampleHeightAndNormal, canyonDistance,
    getPointAt(t) { const p = curve.getPointAt(mod1(t)); return new THREE.Vector3(p.x, heightAt(p.x, p.z) + 0.04, p.z); },
    getTangentAt(t) { return curve.getTangentAt(mod1(t)).setY(0).normalize(); }, getRacingLine(t) { return track.getPointAt(t); },
    nearest(x, z, hintT) { const r = routeInfoAt(x, z, hintT); return { i: r.i, d2: r.dist * r.dist }; }, project(x, z, hintT) { return routeInfoAt(x, z, hintT); },
    getSurfaceInfo(pos, hintT) { const x = Number(pos?.x) || 0, z = Number(pos?.z) || 0; const h = sampleHeightAndNormal(x, z); const r = routeInfoAt(x, z, hintT); const zone = h.zone; const f = surfaceFactors(zone); return { height: h.y, normal: { x: h.nx, y: h.ny, z: h.nz }, surface: 'road', onRoad: true, t: r.t, lateral: r.lateral, zone, speedFactor: f.speed, accelFactor: f.accel, gripFactor: f.grip, driftFactor: f.drift, chargeFactor: f.charge }; },
    resolveWall() { return null; },
    setTargetGate(order) { this.targetOrder = order; for (const grp of gateGroups) { const g = grp.userData.gate; grp.userData.state = g.order === order ? 'target' : (g.order < order ? 'passed' : 'idle'); } guideProps.setTarget(order); },
    update(dt, time) { for (const grp of gateGroups) { const u = grp.userData, target = u.state === 'target', passed = u.state === 'passed'; const pulse = 0.72 + 0.28 * Math.sin(time * (TAU / 2.4)); u.beamMat.color.setHex(target ? 0x3399a8 : passed ? 0x2a2a26 : 0xb07838); u.beamMat.opacity = target ? 0.36 + 0.14 * pulse : passed ? 0.03 : 0.09; u.beam.scale.x = u.beam.scale.z = target ? 1.15 : 1.0; } guideProps.update(dt, time); if (this.director) this.director.update(dt, time); },
    attachWorld(world) { this.world = world; if (!this.director) { const d = world?.openWorldDirector; if (d) this.director = d; } },
    dispose() { this.director?.dispose?.(); this.director = null; guideProps.dispose(); sandLines.dispose(); terrain.dispose(); scene.remove(hemi); scene.remove(sun); scene.fog = prevFog; scene.background = prevBg; if (renderer && prevExposure != null) renderer.toneMappingExposure = prevExposure; skyTex.dispose(); },
  };
  return track;
}
