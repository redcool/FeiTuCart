// T-CART-20261231-002 Wave 14: three-layer implicit track guidance for Track #11.
// Near: arrow iron boards + terrain-hugging dual tire dashes; Mid: 24 Houdini beacon towers (replace block pillars) + cliff chevron rails + arch/monolith;
// Far: 12 tall flare pylons with 6s pulse + additive sky glow + 60m beam (depthTest off so sandstorm fogFar 130m cannot hide it).
import * as THREE from 'three';
import { extractMeshTemplates } from './OpenWorldHoudiniPack.js';
import { makeFallbackGuideTemplate } from './OpenWorldGuideFallback.js';
import { mergeGeometries } from '../../vendor/jsm/utils/BufferGeometryUtils.js';

const fallbackGeoCache = new Map();
function fallbackMergedGeometry(name) {
  if (fallbackGeoCache.has(name)) return fallbackGeoCache.get(name);
  const proto = makeFallbackGuideTemplate(name); proto.updateMatrixWorld(true); const parts = [];
  proto.traverse((o) => { if (!o.isMesh || !o.geometry) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld); const c = new THREE.Color(o.material.color); const arr = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < g.attributes.position.count; i += 1) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); parts.push(g); });
  const merged = mergeGeometries(parts, false) || new THREE.BufferGeometry(); fallbackGeoCache.set(name, merged); return merged;
}
const fallbackMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, metalness: 0.26, side: THREE.DoubleSide });

// GLB arrow board default front arrow points screen-right; left signs mirror local X (front stays toward the driver),
// right signs are used as-is, straight signs strip the orange arrow triangles and receive a procedural up-arrow plate.
function stripArrowTriangles(geo) {
  const g = geo.clone(); const idx = g.index, col = g.attributes.color, pos = g.attributes.position; if (!idx || !col || !pos) return g;
  const isArrow = (v) => col.getX(v) > 0.15 && pos.getY(v) > 1.5; const keep = [];
  for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2); if (isArrow(a) || isArrow(b) || isArrow(c)) continue; keep.push(a, b, c); }
  const ng = new THREE.BufferGeometry(); for (const name of Object.keys(g.attributes)) ng.setAttribute(name, g.attributes[name].clone()); ng.setIndex(keep); ng.computeBoundingBox(); ng.computeBoundingSphere(); return ng;
}
function straightArrowGeometry() {
  const sh = new THREE.Shape(); const pts = [[-0.16, 0], [0.16, 0], [0.16, 0.58], [0.44, 0.58], [0, 1.12], [-0.44, 0.58], [-0.16, 0.58]];
  sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 1) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
  const g = new THREE.ShapeGeometry(sh); g.translate(0, 2.24, 0.36); return g;
}
let fallbackStraightBoardGeo = null;
function getFallbackStraightBoard() {
  if (fallbackStraightBoardGeo) return fallbackStraightBoardGeo;
  const parts = []; const add = (geo, color, x, y, z) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.translate(x, y, z); const c = new THREE.Color(color); const arr = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < g.attributes.position.count; i += 1) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); parts.push(g); };
  add(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 6), 0x5b4a3a, 0, 1.1, 0); add(new THREE.BoxGeometry(2.4, 1.2, 0.1), 0x5b4a3a, 0, 2.35, 0);
  fallbackStraightBoardGeo = mergeGeometries(parts, false) || new THREE.BufferGeometry(); return fallbackStraightBoardGeo;
}

const TAU = Math.PI * 2;
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,246,220,1)'); gr.addColorStop(0.22, 'rgba(255,196,110,0.95)'); gr.addColorStop(0.55, 'rgba(212,104,40,0.5)'); gr.addColorStop(1, 'rgba(212,104,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
export function createGuideProps({ scene, pack, level, route, heightAt, halfWidth = 14 }) {
  const group = new THREE.Group(); group.name = 'ow-guide-props'; scene.add(group);
  const { rx, rz, rtx, rtz, N, length } = route; const gates = level.beaconGates || [];
  const routeAt = (s) => { const t = (((s % length) + length) % length) / length; const f = t * N, i0 = Math.floor(f) % N, i1 = (i0 + 1) % N, k = f - Math.floor(f); const x = rx[i0] + (rx[i1] - rx[i0]) * k, z = rz[i0] + (rz[i1] - rz[i0]) * k; let tx = rtx[i0] + (rtx[i1] - rtx[i0]) * k, tz = rtz[i0] + (rtz[i1] - rtz[i0]) * k; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; return { x, z, tx, tz, nx: -tz, nz: tx }; };
  const headingAt = (s) => { const p = routeAt(s); return Math.atan2(p.tx, p.tz); };
  const turnAt = (s, span = 14) => angDiff(headingAt(s + span), headingAt(s - span));
  const place = (name, placements, o = {}) => {
    const out = []; const shared = !!(pack?.glbs?.[name]);
    if (shared) {
      const templates = extractMeshTemplates(pack.glbs[name]); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(); const c = new THREE.Color();
      for (const tpl of templates) {
        const mat = tpl.material; if (o.doubleSide) mat.side = THREE.DoubleSide; if (o.emissive) { mat.emissive = new THREE.Color(o.emissive); mat.emissiveIntensity = o.emissiveIntensity ?? 0.6; } mat.roughness = Math.min(1, Math.max(0.55, mat.roughness ?? 0.8));
        const geo = o.stripArrow ? stripArrowTriangles(tpl.geometry) : tpl.geometry; const im = new THREE.InstancedMesh(geo, mat, placements.length); im.name = `ow-prop-${name}${o.nameSuffix || ''}`; im.frustumCulled = false;
        for (let i = 0; i < placements.length; i += 1) { const pl = placements[i]; p.set(pl.x, pl.y, pl.z); q.setFromEuler(new THREE.Euler(0, pl.yaw || 0, 0)); const s = pl.scale ?? 1; sc.set(s * (pl.sx ?? 1), s, s); m.compose(p, q, sc); im.setMatrixAt(i, m); if (o.tint) { c.setHex(typeof o.tint === 'function' ? o.tint(i, pl) : o.tint); im.setColorAt(i, c); } }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; group.add(im); out.push(im);
      }
    } else {
      const geo = o.straightBoard ? getFallbackStraightBoard() : fallbackMergedGeometry(name); const mat = fallbackMat; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
      const im = new THREE.InstancedMesh(geo, mat, placements.length); im.name = `ow-prop-fallback-${name}${o.nameSuffix || ''}`; im.frustumCulled = false;
      for (let i = 0; i < placements.length; i += 1) { const pl = placements[i]; p.set(pl.x, pl.y, pl.z); q.setFromEuler(new THREE.Euler(0, pl.yaw || 0, 0)); const s = pl.scale ?? 1; sc.set(s * (pl.sx ?? 1), s, s); m.compose(p, q, sc); im.setMatrixAt(i, m); }
      im.instanceMatrix.needsUpdate = true; group.add(im); out.push(im);
    }
    return out;
  };
  // 1) near: arrow iron signboards along the outside of bends / straights; arrows point toward the next gate direction.
  const arrows = []; let s = 34; let ai = 0;
  while (s < length - 20) { const p = routeAt(s); const turnFuture = turnAt(s + 28, 24); const curve = Math.abs(turnFuture) > 0.028; const side = curve ? (turnFuture > 0 ? 1 : -1) : ((ai % 2) ? 1 : -1); const lat = side * (halfWidth + 3.4); const x = p.x + p.nx * lat, z = p.z + p.nz * lat;
    // GLB front faces the oncoming car with arrow pointing screen-right by default: right = unchanged, left = mirrored local X, straight = stripped arrow + up-arrow overlay.
    const dir = turnFuture > 0.028 ? 'right' : turnFuture < -0.028 ? 'left' : 'straight'; const step = curve ? 23 : 48; const yaw = Math.atan2(-p.tx, -p.tz);
    arrows.push({ x, y: heightAt(x, z) - 0.04, z, yaw, scale: 0.74, dir, mirrored: dir === 'left', straight: dir === 'straight', sx: dir === 'left' ? -1 : 1, step, routeS: +s.toFixed(1) }); ai += 1; s += step; }
  const curvedArrows = arrows.filter((a) => !a.straight), straightArrows = arrows.filter((a) => a.straight);
  place('guide_arrow_signboard', curvedArrows, { doubleSide: true, emissive: 0xd46828, emissiveIntensity: 0.5, tint: 0xffffff });
  place('guide_arrow_signboard', straightArrows, { doubleSide: true, emissive: 0xd46828, emissiveIntensity: 0.5, tint: 0xffffff, stripArrow: true, straightBoard: true, nameSuffix: '-straight' });
  const straightArrowMesh = new THREE.InstancedMesh(straightArrowGeometry(), new THREE.MeshBasicMaterial({ color: 0xffd08a, side: THREE.DoubleSide, fog: true }), Math.max(1, straightArrows.length)); straightArrowMesh.name = 'ow-straight-arrow-overlay'; straightArrowMesh.frustumCulled = false; straightArrowMesh.visible = straightArrows.length > 0;
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(); for (let i = 0; i < straightArrows.length; i += 1) { const pl = straightArrows[i]; p.set(pl.x, pl.y, pl.z); q.setFromEuler(new THREE.Euler(0, pl.yaw || 0, 0)); const sca = pl.scale ?? 1; sc.set(sca, sca, sca); m.compose(p, q, sc); straightArrowMesh.setMatrixAt(i, m); } straightArrowMesh.instanceMatrix.needsUpdate = true; group.add(straightArrowMesh); }
  // 2) mid: 12 gates x 2 Houdini beacon towers (15m) at halfWidth 18m — zero block pillars.
  const towers = []; const beaconPts = []; const gateInfo = [];
  for (const g of gates) { const half = Number(g.halfWidthM) || 18; for (const sd of [-1, 1]) { const x = g.x + sd * half, z = g.z; const y = heightAt(x, z) - 0.15; towers.push({ x, y, z, yaw: 0, scale: 1.0 }); beaconPts.push(x, y + 15.2, z); } gateInfo.push({ gate: g, lampsY: heightAt(g.x, g.z) + 15.2 }); }
  place('guide_beacon_tower', towers, { tint: 0xffffff });
  // 3) cliff chevron rails on strong bends (outside shoulder), 12m spacing in each bend run.
  const chevrons = []; let lastChev = -99;
  for (let cs = 20; cs < length - 10; cs += 7) { const turn = turnAt(cs, 16); if (Math.abs(turn) < 0.034 || cs - lastChev < 12) continue; const p = routeAt(cs); const lat = (turn > 0 ? 1 : -1) * (halfWidth + 3.0); const x = p.x + p.nx * lat, z = p.z + p.nz * lat; chevrons.push({ x, y: heightAt(x, z) - 0.03, z, yaw: Math.atan2(p.tx, p.tz), scale: 1.0 }); lastChev = cs; if (chevrons.length >= 40) break; }
  place('guide_cliff_chevron_rail', chevrons, { emissive: 0xd46828, emissiveIntensity: 0.45 });
  // 4) arches at canyon entrances G05/G07, monoliths far outside the drivable ring.
  const arches = [];
  for (const ord of [5, 7]) { const g = gates.find((q) => q.order === ord); if (!g) continue; let bi = 0, bd = Infinity; for (let i = 0; i < N; i += 1) { const dx = rx[i] - g.x, dz = rz[i] - g.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } } const yaw = Math.atan2(rtx[bi], rtz[bi]); arches.push({ x: g.x, y: heightAt(g.x, g.z) - 0.2, z: g.z, yaw, scale: 1.05 }); }
  place('canyon_arch_rock', arches, {});
  const monoliths = [{ x: -642, z: -636, yaw: 0.6 }, { x: 648, z: -628, yaw: 2.1 }, { x: -652, z: 642, yaw: 4.0 }].map((m) => ({ ...m, y: heightAt(m.x, m.z) - 0.3, scale: 1.0 }));
  place('canyon_monolith_pillar', monoliths, {});
  // 5) far: 12 flare pylons outside each gate + additive sky-glow points (depthTest off) + 60m amber vertical beams.
  const flares = []; const flarePts = []; const flareData = [];
  for (const g of gates) { const half = Number(g.halfWidthM) || 18; const tx = Math.cos((g.order * 1.7) % TAU), tz = Math.sin((g.order * 1.7) % TAU); const x = g.x + (g.order % 2 ? 1 : -1) * (half + 7.0), z = g.z + Math.sign(tx || 1) * 2.0; const y = heightAt(x, z) - 0.1; const hgt = 22.0; flares.push({ x, y, z, yaw: 0.4 * g.order, scale: hgt / 7.4 }); flarePts.push(x, y + hgt, z); flareData.push({ x, y, z, topY: y + hgt, order: g.order }); }
  place('guide_flare_pylon', flares, { emissive: 0xd46828, emissiveIntensity: 0.7 });
  const glowTex = glowTexture();
  const mkPoints = (positions, size, name, o = {}) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); const col = new Float32Array((positions.length / 3) * 3).fill(1); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const mat = new THREE.PointsMaterial({ size, map: glowTex, vertexColors: true, transparent: true, opacity: 0.98, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }); mat.fog = o.fog !== false; const pts = new THREE.Points(geo, mat); pts.name = name; pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts); return pts; };
  const beaconLampPoints = mkPoints(beaconPts, 5.2, 'ow-beacon-lamps'); const flarePoints = mkPoints(flarePts, 14.0, 'ow-flare-glows', { fog: false });
  const flareBeams = []; const beamGeo = new THREE.CylinderGeometry(0.7, 1.2, 60, 8, 1, true); beamGeo.translate(0, 30, 0);
  for (const fd of flareData) { const mat = new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, depthTest: false, fog: false }); const m = new THREE.Mesh(beamGeo, mat); m.position.set(fd.x, fd.topY - 2, fd.z); m.renderOrder = 5; m.frustumCulled = false; group.add(m); flareBeams.push({ mesh: m, mat, fd }); }
  const stats = { source: pack?.ready ? 'shared' : 'procedural-fallback', arrows: arrows.length, arrowsLeft: arrows.filter((a) => a.dir === 'left').length, arrowsRight: arrows.filter((a) => a.dir === 'right').length, arrowsStraight: straightArrows.length, straightArrowOverlay: true, curveArrowStepM: 23, straightArrowStepM: 48, farFlareFog: false, farBeamFog: false, beacons: towers.length, flares: flares.length, chevrons: chevrons.length, arches: arches.length, monoliths: monoliths.length, blockPillars: 0 };
  const _c = new THREE.Color(); const _cref = { target: new THREE.Color(0x3399a8), passed: new THREE.Color(0x3a3a32), idle: new THREE.Color(0x8a5a32), flareOuter: new THREE.Color(0xd46828), flareCore: new THREE.Color(0xffe6b0) };
  let targetOrder = 1;
  return {
    group, stats, arrows, towers, flares, chevrons, arches, monoliths, beaconLampPoints, flarePoints, beaconPts, flareData, flareBeams, glowTex, straightArrowMesh, straightArrows,
    setTarget(order) { targetOrder = order; },
    update(dt, time) {
      // 6.0s pulse: 0.25s rise, 0.35s decay, 1.2s afterglow, remainder calm.
      const p = ((time % 6) + 6) % 6; let pulse = 0; if (p < 0.25) pulse = p / 0.25; else if (p < 0.6) pulse = 1 - (p - 0.25) / 0.35; else if (p < 1.8) pulse = 0.35 * (1 - (p - 0.6) / 1.2); else pulse = 0.06;
      const fcol = flarePoints.geometry.attributes.color; const fpos = flarePoints.geometry.attributes.position;
      for (let i = 0; i < flareData.length; i += 1) { const fd = flareData[i]; const isT = fd.order === targetOrder; const inten = pulse * (isT ? 1.7 : 1.0) + (isT ? 1.15 : 0.85); _c.copy(_cref.flareOuter).lerp(_cref.flareCore, Math.min(1, pulse * 0.9)); fcol.setXYZ(i, _c.r * inten * 1.6, _c.g * inten * 1.6, _c.b * inten * 1.6); fpos.setXYZ(i, fd.x, fd.topY + 1.5, fd.z); }
      fcol.needsUpdate = true; fpos.needsUpdate = true;
      const bcol = beaconLampPoints.geometry.attributes.color;
      for (let gi = 0; gi < gates.length; gi += 1) { const order = gates[gi].order; const state = order === targetOrder ? 'target' : (order < targetOrder ? 'passed' : 'idle'); let k = state === 'target' ? 0.72 + 0.28 * Math.sin((time / 2.4) * TAU) : state === 'passed' ? 0.12 : 0.4; _c.copy(_cref[state]).multiplyScalar(k * (state === 'target' ? 2.4 : 1)); for (const sd of [0, 1]) bcol.setXYZ(gi * 2 + sd, _c.r, _c.g, _c.b); }
      bcol.needsUpdate = true;
      for (const b of flareBeams) { const isT = b.fd.order === targetOrder; b.mat.color.setHex(isT ? 0xffc870 : 0xffb454); b.mat.opacity = (isT ? 0.38 : 0.3) + pulse * (isT ? 0.3 : 0.22); b.mesh.scale.x = b.mesh.scale.z = isT ? 1.25 : 1.0; }
    },
    dispose() { scene.remove(beaconLampPoints); scene.remove(flarePoints); for (const pts of [beaconLampPoints, flarePoints]) { pts.geometry.dispose(); pts.material.dispose(); } for (const b of flareBeams) { group.remove(b.mesh); b.mat.dispose(); } beamGeo.dispose(); glowTex.dispose(); group.traverse((o) => { if (o.isMesh || o.isInstancedMesh) { o.geometry?.dispose?.(); if (o.material && !o.material.userData?.fallbackShared) o.material.dispose?.(); } }); scene.remove(group); },
  };
}
