// T-CART-20261231-002 Wave 14: terrain-hugging implicit sand guide lines (dual tire-rut dashes + amber curve glow dashes).
// Straight dashes ~3.6m every ~12m; curve dashes ~2.8m every ~5.6m; all vertices sampled on terrain +0.02..0.04m, no z-fighting.
import * as THREE from 'three';

const Y_OFF = 0.032;
const COL_DARK = [0.102, 0.068, 0.042], COL_EDGE = [0.42, 0.30, 0.15], COL_GLOW = [0.66, 0.15, 0.02];
const OPACITY_DARK = 0.22, OPACITY_EDGE = 0.19, OPACITY_GLOW = 0.24;
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
function seedRand(i) { let a = (i + 1) * 2654435761 >>> 0; a = Math.imul(a ^ (a >>> 15), 2246822519); a = Math.imul(a ^ (a >>> 13), 3266489917); return (((a ^ (a >>> 16)) >>> 0) / 4294967296); }

export function createSandGuideLines({ scene, rx, rz, rtx, rtz, N, length, heightAt, halfWidth = 14 }) {
  const dark = [], edge = [], glow = [];
  const routeAt = (s) => { const t = ((s / length) % 1 + 1) % 1; const f = t * N; const i0 = Math.floor(f) % N, i1 = (i0 + 1) % N, k = f - Math.floor(f); const x = rx[i0] + (rx[i1] - rx[i0]) * k, z = rz[i0] + (rz[i1] - rz[i0]) * k; let tx = rtx[i0] + (rtx[i1] - rtx[i0]) * k, tz = rtz[i0] + (rtz[i1] - rtz[i0]) * k; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; return { x, z, tx, tz, nx: -tz, nz: tx }; };
  const turnAt = (s) => { const a = routeAt(s - 14), b = routeAt(s + 14); return angDiff(Math.atan2(b.tx, b.tz), Math.atan2(a.tx, a.tz)); };
  const emitStrip = (arr, s0, s1, lateral, width, color, step = 1.1) => {
    const n = Math.max(1, Math.ceil((s1 - s0) / step)); let prev = null;
    for (let j = 0; j <= n; j += 1) {
      const s = s0 + (s1 - s0) * (j / n); const p = routeAt(s); const cx = p.x + p.nx * lateral, cz = p.z + p.nz * lateral; const hw = width * 0.5; const ax = cx - p.nx * hw, az = cz - p.nz * hw, bx = cx + p.nx * hw, bz = cz + p.nz * hw;
      const cur = { ax, az, bx, bz, ay: heightAt(ax, az) + Y_OFF, by: heightAt(bx, bz) + Y_OFF, cx, cz, cy: heightAt(cx, cz) + Y_OFF };
      if (prev) { const quad = [prev.ax, prev.ay, prev.az, prev.bx, prev.by, prev.bz, cur.bx, cur.by, cur.bz, prev.ax, prev.ay, prev.az, cur.bx, cur.by, cur.bz, cur.ax, cur.ay, cur.az]; for (let q = 0; q < quad.length; q += 3) { arr.push(quad[q], quad[q + 1], quad[q + 2], color[0], color[1], color[2]); } }
      prev = cur;
    }
  };
  let s = 0; let dashes = 0, glowDashes = 0, cursor = 0;
  while (s < length && cursor < 900) {
    cursor += 1; const turn = turnAt(s); const curve = Math.abs(turn) > 0.018; const cycle = curve ? 5.6 : 12.0; const dashLen = curve ? 2.8 : 3.6;
    const e = Math.min(length - 0.1, s + dashLen);
    for (const lat of [-0.35, 0.35]) {
      emitStrip(dark, s, e, lat, 0.35, COL_DARK); emitStrip(edge, s, e, lat - 0.22, 0.06, COL_EDGE); emitStrip(edge, s, e, lat + 0.22, 0.06, COL_EDGE);
    }
    dashes += 1;
    if (curve && seedRand(dashes * 7 + 3) > 0.30) {
      const side = Math.sign(turn) || 1; const outer = side * (halfWidth + 0.65); const gs = s + 0.8; emitStrip(glow, gs, Math.min(length - 0.1, gs + 1.2), outer, 0.25, COL_GLOW); glowDashes += 1;
    }
    s += cycle;
  }
  const mk = (arr, opacity, additive) => { const geo = new THREE.BufferGeometry(); const pos = [], col = []; for (let i = 0; i < arr.length; i += 6) { pos.push(arr[i], arr[i + 1], arr[i + 2]); col.push(arr[i + 3], arr[i + 4], arr[i + 5]); } geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }); const m = new THREE.Mesh(geo, mat); m.name = additive ? 'ow-sand-guide-glow' : 'ow-sand-guide-dash'; m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m; };
  const darkMesh = mk(dark, OPACITY_DARK, false), edgeMesh = mk(edge, OPACITY_EDGE, false), glowMesh = mk(glow, OPACITY_GLOW, true);
  const group = new THREE.Group(); group.name = 'ow-sand-guide-lines'; scene.add(group);
  const stats = { dashes, glowDashes, tireBands: 2, trackGapM: 0.70, trackLatM: 0.35, bandWidthM: 0.35, yOffset: Y_OFF, straightCycleM: 12.0, curveCycleM: 5.6, opacityDark: OPACITY_DARK, opacityEdge: OPACITY_EDGE, opacityGlow: OPACITY_GLOW, glowOuterOnly: true, glowIntermittent: 0.30, heightMode: 'continuous-raw', darkVerts: dark.length / 6, edgeVerts: edge.length / 6, glowVerts: glow.length / 6 };
  return {
    group, meshes: { darkMesh, edgeMesh, glowMesh }, stats,
    setTarget() {}, update() {},
    dispose() { for (const m of [darkMesh, edgeMesh, glowMesh]) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } scene.remove(group); },
  };
}
