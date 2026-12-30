#!/usr/bin/env node
// T-CART-20261223-011: deterministic 10-archetype 3D track generator + Houdini 22 spline importer + hard verify.
// CLI: --all [--seed-base 12000] | --track N --archetype ID --seed N | --import-houdini [path] | --verify [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../engine/vendor/three/three.module.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS_PATH = path.join(ROOT, 'content/data/levels.json');
const HOUDINI_PATH = path.resolve(ROOT, '../SharedAssets/tracks/houdini-procedural-tracks/track_splines_10_archetypes.json');
const ARCHETYPES = [
  { order: 1, id: 'speed_tri_oval', label: '高速三角环', key: 'southern-wasteland', pads: [[0.18,-0.5],[0.22,0.5],[0.62,-0.45],[0.66,0.45],[0.82,0]], ramps: [[0.42,0.75,1.7]] },
  { order: 2, id: 'technical_s_valley', label: '双 S 弯谷', key: 'grassland-ranch', pads: [[0.15,-0.5],[0.33,0.5],[0.5,-0.5],[0.68,0.5]], ramps: [[0.35,0.7,1.5],[0.7,0.7,1.5]] },
  { order: 3, id: 'touge_hairpin_ridge', label: '发卡盘山', key: 'deep-forest', pads: [[0.2,-0.45],[0.24,0.45],[0.78,-0.45],[0.82,0.45]], ramps: [[0.5,0.7,1.8]] },
  { order: 4, id: 'brutalist_90_loop', label: '90° 地下折返', key: 'subway-east', pads: [[0.12,-0.5],[0.2,0.5],[0.48,-0.5],[0.56,0.5],[0.84,0]], ramps: [[0.44,0.72,1.6]] },
  { order: 5, id: 'highway_clover', label: '270° 回旋立交', key: 'north-abandoned-highway', pads: [[0.15,-0.5],[0.18,0.5],[0.58,-0.5],[0.62,0.5],[0.88,0]], ramps: [[0.36,0.8,1.8],[0.7,0.75,1.6]] },
  { order: 6, id: 'urban_block_grid', label: '直角街区', key: 'changan-city-block', idOut: 'rust-capital-block', pads: [[0.14,-0.5],[0.3,0.5],[0.46,-0.5],[0.62,0.5],[0.8,0]], ramps: [[0.5,0.7,1.5]] },
  { order: 7, id: 'figure8_overpass', label: '8 字立体跨桥', key: 'east-old-arsenal', pads: [[0.14,-0.5],[0.3,0.5],[0.58,-0.5],[0.72,0.5],[0.86,0]], ramps: [[0.12,0.75,1.7],[0.84,0.7,1.6]] },
  { order: 8, id: 'tight_lab_spiral', label: '双环螺旋', key: 'cell-research-institute', pads: [[0.15,-0.45],[0.25,0.45],[0.4,-0.45],[0.55,0.45],[0.7,-0.45],[0.8,0.45]], ramps: [[0.4,0.65,1.5]] },
  { order: 9, id: 'sawtooth_compound', label: '锯齿工业环', key: 'pharma-corporation', pads: [[0.18,-0.5],[0.34,0.5],[0.52,-0.5],[0.68,0.5],[0.85,0]], ramps: [[0.3,0.75,1.7],[0.64,0.75,1.7]] },
  { order: 10, id: 'epic_rally_dunes', label: '史诗拉力大环', key: 'desert-park', pads: [[0.12,-0.5],[0.28,0.5],[0.45,-0.5],[0.62,0.5],[0.8,0]], ramps: [[0.3,0.75,1.8],[0.62,0.72,1.7]] },
];
const r3 = (v) => Number(Number(v).toFixed(3));
const r4 = (v) => Number(Number(v).toFixed(4));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function curveOf(cp3d, y = true) {
  const pts = cp3d.map((p) => new THREE.Vector3(p[0], y ? (p[1] || 0) : 0, p[2]));
  const c = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5); c.arcLengthDivisions = 4000; c.updateArcLengths(); return c;
}
function wrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
function computeMetrics(cp3d, hasOverpass) {
  const curve = curveOf(cp3d, true), length = curve.getLength(), M = 512, pts = [];
  for (let i = 0; i < M; i += 1) pts.push(curve.getPointAt(i / M));
  const ds = length / M; let minClear = Infinity, minR = Infinity, maxGrade = 0, maxY = -Infinity, minY = Infinity;
  for (const p of pts) { maxY = Math.max(maxY, p.y); minY = Math.min(minY, p.y); }
  const heads = pts.map((p, i) => { const q = pts[(i + 1) % M]; return Math.atan2(q.x - p.x, q.z - p.z); });
  for (let i = 0; i < M; i += 1) {
    const dh = Math.abs(wrap(heads[(i + 1) % M] - heads[(i - 1 + M) % M])) / (2 * ds); if (dh > 1e-6) minR = Math.min(minR, 1 / dh);
    const grade = Math.abs(pts[(i + 1) % M].y - pts[i].y) / ds * 100; if (grade > maxGrade) maxGrade = grade;
  }
  let overpass = null, crossD = Infinity, clearance = 0;
  for (let i = 0; i < M; i += 1) for (let j = i + 1; j < M; j += 1) {
    const arc = Math.min(j - i, M - (j - i)) * ds; if (arc < 120) continue;
    const dy = Math.abs(pts[i].y - pts[j].y), d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z);
    if (Math.abs(dy) < 15) { if (d < minClear) minClear = d; continue; }
    if (hasOverpass && d < crossD && dy >= 10) { crossD = d; clearance = dy; const hi = pts[i].y >= pts[j].y ? i : j, lo = hi === i ? j : i; overpass = { upperT: hi / M, lowerT: lo / M, crossPoint: [r3((pts[hi].x + pts[lo].x) / 2), r3((pts[hi].z + pts[lo].z) / 2)], clearanceM: r3(clearance) }; }
  }
  if (hasOverpass && overpass) { const arc = (t, half) => { const a = t - half, b = t + half; return a < 0 ? [a + 1, b] : b > 1 ? [a, b - 1] : [a, b]; }; overpass.upperArc = arc(overpass.upperT, 0.08); overpass.lowerArc = arc(overpass.lowerT, 0.08); }
  let straight = 0; for (let i = 0; i < M; i += 1) { const p = pts[i]; if (i > 2 && (Math.abs(p.x) > 2 || Math.abs(p.y) > 1)) break; straight = (i + 1) * ds; }
  return { lengthMeters: r3(length), startStraightMeters: r3(Math.min(straight, length)), minClearanceMeters: r3(Number.isFinite(minClear) ? minClear : 9999), minTurnRadiusMeters: r3(Number.isFinite(minR) ? minR : 9999), maxGradePct: r3(maxGrade), elevationSpanMeters: r3(maxY - minY), overpassClearanceMeters: overpass ? overpass.clearanceM: null, overpass };
}
function findOverpass(cp3d) {
  let hit = null;
  for (let i = 0; i < cp3d.length && !hit; i += 1) for (let j = i + 2; j < cp3d.length; j += 1) {
    if (i === 0 && j === cp3d.length - 1) continue; const a = cp3d[i], b = cp3d[(i + 1) % cp3d.length], c = cp3d[j], d = cp3d[(j + 1) % cp3d.length];
    const rx = b[0] - a[0], rz = b[2] - a[2], sx = d[0] - c[0], sz = d[2] - c[2], den = rx * sz - rz * sx; if (Math.abs(den) < 1e-6) continue;
    const t = ((c[0] - a[0]) * sz - (c[2] - a[2]) * sx) / den, u = ((c[0] - a[0]) * rz - (c[2] - a[2]) * rx) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { const y1 = a[1] + (b[1] - a[1]) * t, y2 = c[1] + (d[1] - c[1]) * u; const hi = y1 >= y2 ? i + t : j + u, lo = y1 >= y2 ? j + u : i + t; hit = { upperT: hi / cp3d.length, lowerT: lo / cp3d.length, crossPoint: [r3(a[0] + rx * t), r3(a[2] + rz * t)], clearanceM: r3(Math.abs(y1 - y2)) }; break; }
  }
  if (!hit) return null;
  const arc = (t, half) => { const a = t - half, b = t + half; return a < 0 ? [a + 1, b] : b > 1 ? [a, b - 1] : [a, b]; };
  hit.upperArc = arc(hit.upperT, 0.08); hit.lowerArc = arc(hit.lowerT, 0.08); return hit;
}
function featuresFor(arch, seed, overpass) {
  const rng = mulberry32((seed * 2654435761) >>> 0); const jit = (v, amp) => r4(clamp(v + (rng() * 2 - 1) * amp, 0.03, 0.95));
  const itemRows = [0.12, 0.28, 0.42, 0.58, 0.72, 0.86].map((t) => jit(t, 0.006));
  const boostPads = arch.pads.map(([t, lat]) => ({ t: jit(t, 0.012), lat }));
  const ramps = arch.ramps.map(([t, hw, h]) => ({ t: jit(t, 0.012), hw, h }));
  return { itemRows, boostPads, ramps, overpass: overpass ? { upperArc: overpass.upperArc.map(r3), lowerArc: overpass.lowerArc.map(r3), crossPoint: overpass.crossPoint, clearanceM: r3(overpass.clearanceM) } : null, lake: null };
}
function roundPoints(cp) { return cp.map((p) => [r3(p[0]), r3(p[1] || 0), r3(p[2])]); }
function applyTrack(level, arch, seed, base, houdiniTrack, source) {
  const cp3d = roundPoints(base.controlPoints3d); const hasOverpass = arch.id === 'figure8_overpass';
  let over = findOverpass(cp3d); if (!hasOverpass) over = null; else if (!over) over = computeMetrics(cp3d, true).overpass;
  if (over && houdiniTrack?.overpassClearanceMeters) over.clearanceM = houdiniTrack.overpassClearanceMeters;
  const metrics = { lengthMeters: r3(houdiniTrack?.lengthMeters ?? base.metrics?.lengthMeters ?? computeMetrics(cp3d, hasOverpass).lengthMeters), startStraightMeters: r3(houdiniTrack?.startStraightMeters ?? base.metrics?.startStraightMeters ?? computeMetrics(cp3d, hasOverpass).startStraightMeters), minClearanceMeters: r3(houdiniTrack?.minClearanceMeters ?? base.metrics?.minClearanceMeters ?? computeMetrics(cp3d, hasOverpass).minClearanceMeters), minTurnRadiusMeters: r3(houdiniTrack?.minTurnRadiusMeters ?? base.metrics?.minTurnRadiusMeters ?? computeMetrics(cp3d, hasOverpass).minTurnRadiusMeters), maxGradePct: r3(houdiniTrack?.maxGradePct ?? base.metrics?.maxGradePct ?? computeMetrics(cp3d, hasOverpass).maxGradePct), elevationSpanMeters: r3(houdiniTrack?.elevationSpanMeters ?? base.metrics?.elevationSpanMeters ?? computeMetrics(cp3d, hasOverpass).elevationSpanMeters), overpassClearanceMeters: hasOverpass ? r3(houdiniTrack?.overpassClearanceMeters ?? base.metrics?.overpassClearanceMeters ?? over?.clearanceM ?? 0) : null };
  level.id = arch.idOut || level.id; level.archetype = arch.id; level.archetypeLabel = arch.label; level.seed = seed; level.hasOverpass = hasOverpass; level.controlPoints3d = cp3d; level.controlPoints = cp3d.map((p) => [p[0], p[2]]); level.features = featuresFor(arch, seed, over); level.metrics = metrics; delete level.scale; delete level.warp;
  return level;
}
function baselineFromHoudini() {
  if (!fs.existsSync(HOUDINI_PATH)) return null; const j = readJson(HOUDINI_PATH); const out = {};
  for (const arch of ARCHETYPES) {
    const t = j.tracks.find((x) => x.seed === 12000 + arch.order) || j.tracks.find((x) => x.order === arch.order) || j.tracks[arch.order - 1]; if (!t) continue;
    out[arch.order] = { controlPoints3d: t.controlPoints3d, metrics: { lengthMeters: t.lengthMeters, startStraightMeters: t.startStraightMeters, minClearanceMeters: t.minClearanceMeters, minTurnRadiusMeters: t.minTurnRadiusMeters, maxGradePct: t.maxGradePct, elevationSpanMeters: t.elevationSpanMeters, overpassClearanceMeters: t.overpassClearanceMeters }, houdiniTrack: t };
  }
  return { tracks: out, reference: j.distinctnessMetrics || null };
}
function baselineFromLevels(levels) { const out = {}; for (const l of levels) if (l.controlPoints3d) out[l.order] = { controlPoints3d: l.controlPoints3d, metrics: l.metrics || {}, houdiniTrack: null }; return { tracks: out, reference: null }; }
function variantPoints(cp3d, seed) { const rng = mulberry32(seed >>> 0); const n = cp3d.length; return cp3d.map((p, i) => { if (i < 4 || i >= n - 2) return p.slice(); const amp = 0.25; return [r3(p[0] + (rng() * 2 - 1) * amp), r3((p[1] || 0) + (rng() * 2 - 1) * 0.04), r3(p[2] + (rng() * 2 - 1) * amp)]; }); }
function buildAll(opts) {
  const catalog = readJson(LEVELS_PATH); let base = null;
  if (opts.importPath) { const j = readJson(path.resolve(ROOT, opts.importPath)); const tracks = {}; for (const arch of ARCHETYPES) { const t = j.tracks.find((x) => x.seed === 12000 + arch.order) || j.tracks.find((x) => x.order === arch.order); if (t) tracks[arch.order] = { controlPoints3d: t.controlPoints3d, metrics: { lengthMeters: t.lengthMeters, startStraightMeters: t.startStraightMeters, minClearanceMeters: t.minClearanceMeters, minTurnRadiusMeters: t.minTurnRadiusMeters, maxGradePct: t.maxGradePct, elevationSpanMeters: t.elevationSpanMeters, overpassClearanceMeters: t.overpassClearanceMeters }, houdiniTrack: t }; } base = { tracks, reference: j.distinctnessMetrics || null }; }
  if (!base) base = baselineFromHoudini(); if (!base) base = baselineFromLevels(catalog.levels); if (!base) throw new Error('no track baseline available');
  const seedBase = Number(opts.seedBase ?? 12000); const seedBaseDefault = seedBase === 12000;
  for (const level of catalog.levels) {
    if (level.trackMode === 'openworld_offroad') continue; // Wave 13 Track #11 is generated by generate-openworld-sandstorm.mjs
    const arch = ARCHETYPES.find((a) => a.order === level.order) || ARCHETYPES[level.order - 1]; const b = base.tracks[level.order]; if (!b) throw new Error(`missing baseline for order ${level.order}`);
    const seed = opts.track ? (opts.seed ?? 12000 + arch.order) : seedBase + arch.order; let cp = b.controlPoints3d; if (!seedBaseDefault || (opts.track && opts.seed && opts.seed !== 12000 + arch.order)) cp = variantPoints(cp, seed);
    applyTrack(level, arch, seed, { controlPoints3d: cp, metrics: b.metrics }, b.houdiniTrack, opts.importPath ? 'houdini-import' : 'generator-baseline');
  }
  delete catalog.trackBase; catalog.$comment = 'FeiTuCart 关卡表（T-CART-20261223-011：10 关独立 3D 拓扑；trackBase 已废弃删除）。改动后运行 node tools/generate-tracks.mjs --verify && node tools/build-data.mjs。'; catalog.generator = { version: 1, seedBase, archetypes: ARCHETYPES.map((a) => a.id), reference: base.reference || null };
  return { catalog, reference: base.reference };
}
function similarityOf(levels) {
  const norm = (pts) => { const s = curveOf(pts, false).getSpacedPoints(255).map((p) => [p.x, p.z]); let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const [x, z] of s) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } return s.map(([x, z]) => [(x - a) / (b - a || 1) * 2 - 1, (z - c) / (d - c || 1) * 2 - 1]); };
  const hd = (A, B) => { let h = 0; for (const a of A) { let m = Infinity; for (const b of B) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < m) m = d; } if (m > h) h = m; } return h; };
  const shapes = levels.map((l) => norm(l.controlPoints3d)); const pairs = [];
  for (let i = 0; i < shapes.length; i += 1) for (let j = i + 1; j < shapes.length; j += 1) { const d = Math.max(hd(shapes[i], shapes[j]), hd(shapes[j], shapes[i])); pairs.push({ a: i + 1, b: j + 1, hausdorff: r4(d), S: r4(1 - d / Math.SQRT2) }); }
  pairs.sort((x, y) => y.S - x.S); const ds = pairs.map((p) => p.hausdorff); return { method: '2D closed CatmullRom 256 samples, axis unit-box [-1,1], symmetric Hausdorff, S=1-dH/sqrt2', pairs: pairs.length, minHausdorff: r4(Math.min(...ds)), meanHausdorff: r4(ds.reduce((a, b) => a + b, 0) / ds.length), maxHausdorff: r4(Math.max(...ds)), S_max: pairs[0].S, allBelow072: pairs.every((p) => p.S < 0.72), pairsList: pairs };
}
function verifyCatalog(catalog, reference) {
  const errors = []; const rows = []; const oldLevels = (catalog.levels || []).filter((l) => l.trackMode !== 'openworld_offroad');
  if (oldLevels.length !== 10) errors.push('old 10 levels length != 10');
  if ('trackBase' in catalog) errors.push('trackBase still present');
  for (const level of oldLevels) {
    const arch = ARCHETYPES.find((a) => a.order === level.order); const cp = level.controlPoints3d; const p = { order: level.order, id: level.id, archetype: level.archetype, seed: level.seed };
    if (!arch || level.archetype !== arch.id) errors.push(`order ${level.order}: archetype mismatch`);
    if (!Array.isArray(cp) || cp.length < 24 || cp.length > 28) errors.push(`order ${level.order}: cp3d count ${cp?.length}`);
    if (!Array.isArray(level.controlPoints) || level.controlPoints.length !== cp?.length) errors.push(`order ${level.order}: cp2d count mismatch`);
    if (level.controlPoints2d && level.controlPoints2d.length !== cp?.length) errors.push(`order ${level.order}: cp2d count mismatch`);
    const metric = computeMetrics(cp, !!level.hasOverpass); const ov = findOverpass(cp);
    p.gates = { startStraight: metric.startStraightMeters, clearance: metric.minClearanceMeters, minRadius: metric.minTurnRadiusMeters, gradePct: metric.maxGradePct, overpass: level.hasOverpass ? (level.metrics?.overpassClearanceMeters ?? ov?.clearanceM ?? metric.overpassClearanceMeters) : null };
    if (metric.startStraightMeters < 150) errors.push(`order ${level.order}: startStraight ${metric.startStraightMeters}`);
    if (metric.minClearanceMeters < 76) errors.push(`order ${level.order}: clearance ${metric.minClearanceMeters}`);
    if (metric.minTurnRadiusMeters < 38) errors.push(`order ${level.order}: radius ${metric.minTurnRadiusMeters}`);
    if (metric.maxGradePct > 11) errors.push(`order ${level.order}: grade ${metric.maxGradePct}`);
    if (level.hasOverpass && !(p.gates.overpass >= 15)) errors.push(`order ${level.order}: overpass ${p.gates.overpass}`);
    if (!level.features || !Array.isArray(level.features.itemRows) || level.features.lake !== null) errors.push(`order ${level.order}: features/lake`);
    if (!level.metrics || typeof level.metrics.lengthMeters !== 'number') errors.push(`order ${level.order}: metrics`);
    if (level.order === 6 && level.id !== 'rust-capital-block') errors.push('order 6 id != rust-capital-block');
    rows.push(p);
  }
  const sim = similarityOf(oldLevels); const ref = reference || catalog.generator?.reference || null;
  if (!sim.allBelow072) errors.push(`similarity S_max ${sim.S_max} >= 0.72`);
  const refSmax = ref?.minPairwiseHausdorff != null ? r4(1 - ref.minPairwiseHausdorff / Math.SQRT2) : (ref?.S_max ?? null);
  return { ok: errors.length === 0, errors, tracks: rows, gates: { startStraightMin: 150, clearanceMin: 76, minRadiusMin: 38, maxGradePct: 11, overpassMin: 15 }, similarity: { ...sim, reference: ref ? { minPairwiseHausdorff: ref.minPairwiseHausdorff, meanPairwiseHausdorff: ref.meanPairwiseHausdorff, maxPairwiseHausdorff: ref.maxPairwiseHausdorff, S_max: refSmax } : null, S_maxReference: refSmax } };
}
function main() {
  const argv = process.argv.slice(2); const has = (f) => argv.includes(f); const val = (f, d = null) => { const i = argv.indexOf(f); return i >= 0 ? (argv[i + 1] ?? d) : d; };
  let catalog = readJson(LEVELS_PATH), reference = catalog.generator?.reference || null;
  if (has('--verify')) { const v = verifyCatalog(catalog, reference); console.log(JSON.stringify(v, null, 2)); process.exit(v.ok ? 0 : 1); }
  const importPath = has('--import-houdini') ? (val('--import-houdini') && !val('--import-houdini').startsWith('--') ? val('--import-houdini') : path.relative(ROOT, HOUDINI_PATH)) : null;
  if (has('--all')) { const b = buildAll({ seedBase: val('--seed-base', '12000'), importPath }); catalog = b.catalog; reference = b.reference; }
  else if (has('--track')) {
    const order = Number(val('--track', '0')); const archId = val('--archetype'); const seed = Number(val('--seed', String(12000 + order))); const arch = ARCHETYPES.find((a) => a.id === archId || a.order === order); if (!arch) throw new Error(`unknown archetype/track ${archId}/${order}`);
    const lv = catalog.levels.find((l) => l.order === order); if (!lv) throw new Error(`no level order ${order}`); const b0 = baselineFromHoudini() || baselineFromLevels(catalog.levels); const bt = b0.tracks[order] || b0.tracks[arch.order]; if (!bt) throw new Error('no baseline'); let cp = bt.controlPoints3d; if (seed !== 12000 + arch.order) cp = variantPoints(cp, seed); applyTrack(lv, arch, seed, { controlPoints3d: cp, metrics: bt.metrics || lv.metrics || {} }, bt.houdiniTrack, 'generator-cli'); reference = b0.reference || catalog.generator?.reference || null;
  } else if (importPath) { const b = buildAll({ seedBase: 12000, importPath }); catalog = b.catalog; reference = b.reference; }
  else if (has('--archetype') || has('--seed') || has('--seed-base')) { console.error('use --all | --track N --archetype ID --seed N | --import-houdini'); process.exit(2); }
  else { console.error('use --all | --track N --archetype ID --seed N | --import-houdini | --verify'); process.exit(2); }
  if (has('--dry-run')) { console.log(JSON.stringify({ levels: catalog.levels.map((l) => ({ order: l.order, id: l.id, archetype: l.archetype, seed: l.seed, controlPoints3d: l.controlPoints3d })) }, null, 2)); return; }
  fs.writeFileSync(LEVELS_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  const v = verifyCatalog(catalog, reference || catalog.generator?.reference); console.log(JSON.stringify({ wrote: path.relative(ROOT, LEVELS_PATH), levels: catalog.levels.length, ok: v.ok, errors: v.errors.slice(0, 8), similarity: { S_max: v.similarity.S_max, referenceSmax: v.similarity.reference?.S_max ?? null, min: v.similarity.minHausdorff, max: v.similarity.maxHausdorff, allBelow072: v.similarity.allBelow072 } }, null, 2)); if (!v.ok) process.exit(1);
}
main();
