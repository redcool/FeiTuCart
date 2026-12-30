#!/usr/bin/env node
// T-CART-20261230-002: deterministic Track #11 open-world Sandstorm Canyon data generator.
// Appends only order 11 to content/data/levels.json; old 10 entries stay semantically byte-identical.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = path.join(ROOT, 'content/data/levels.json');
const GATES = [
  [1, 'G01', 0, 620], [2, 'G02', 220, 520], [3, 'G03', 480, 360], [4, 'G04', 560, 100],
  [5, 'G05', 420, -180], [6, 'G06', 200, -420], [7, 'G07', -80, -560], [8, 'G08', -380, -480],
  [9, 'G09', -560, -220], [10, 'G10', -600, 80], [11, 'G11', -420, 360], [12, 'G12', -200, 560],
];
const r2 = (v) => Number(Number(v).toFixed(2));
function buildRoute() {
  const pts = [];
  for (let i = 0; i < GATES.length; i += 1) {
    const a = GATES[i], b = GATES[(i + 1) % GATES.length];
    pts.push([a[2], 0, a[3]]);
    if (i !== 0 || true) pts.push([r2((a[2] + b[2]) / 2), 0, r2((a[3] + b[3]) / 2)]);
  }
  // 24 points (12 gates + 12 segment midpoints); order stays deterministic and loop-closed.
  return pts;
}
function buildLevel() {
  const cp3 = buildRoute();
  const gates = GATES.map(([order, name, x, z]) => ({ order, name, x, z, halfWidthM: 18, heightM: 12 }));
  let routeLength = 0;
  for (let i = 0; i < gates.length; i += 1) { const a = gates[i], b = gates[(i + 1) % gates.length]; routeLength += Math.hypot(b.x - a.x, b.z - a.z); }
  const airdrops = [
    ['A01', 'shield', 250, 505], ['A02', 'shield', 545, 105], ['A03', 'armor', 430, -160], ['A04', 'armor', -590, 55],
    ['A05', 'nitro', 190, -400], ['A06', 'nitro', -395, -470], ['A07', 'weapon', -95, -545], ['A08', 'weapon', -350, 445],
  ].map(([id, type, x, z]) => ({ id, type, x, z, respawnS: 30 }));
  return {
    id: 'sandstorm-canyon-openworld', order: 11, nameZh: '沙海狂风峡谷', nameEn: 'Sandstorm Canyon', trackMode: 'openworld_offroad',
    archetype: 'openworld_sand_canyon', archetypeLabel: '大世界·沙海狂风峡谷', seed: 15801,
    unlock: { type: 'always', target: 0, descZh: '大世界直达（默认解锁）' },
    interior: false, surfaceZh: '沙丘/赤岩峡谷/干涸河床/盐碱起跑坪', roadWidth: 16, laps: 2, timeLimitSeconds: 420,
    controlPoints3d: cp3.map((p) => [r2(p[0]), 0, r2(p[2])]), controlPoints: cp3.map((p) => [r2(p[0]), r2(p[2])]),
    world: { sizeM: 1600, playableHalfM: 720, heightSeed: 15801, zones: ['salt_flat', 'dunes_east', 'red_canyon', 'dry_basin', 'west_dunes'] },
    beaconGates: gates,
    features: {
      airdrops,
      duneRamps: [
        { x: 350, z: 440, headingDeg: 0, lengthM: 60, heightM: 5, widthM: 24 },
        { x: 530, z: 240, headingDeg: 0, lengthM: 60, heightM: 5, widthM: 24 },
        { x: -320, z: 470, headingDeg: 0, lengthM: 60, heightM: 5, widthM: 24 },
      ],
      sceneryAnchors: [
        { asset: 'crashed_starship_hull', x: -660, z: -660, scale: 1.6 },
        { asset: 'sky_ladder_tower', x: 680, z: -650, scale: 1.4 },
        { asset: 'radar_obelisk', x: 700, z: 520, scale: 1.3 },
        { asset: 'cooling_tower', x: -690, z: 610, scale: 1.5 },
        { asset: 'broken_bridge_pillars', x: 40, z: -720, scale: 1.4 },
      ],
      weather: { firstGustDelayS: 12, gustIntervalS: [18, 28], gustDurationS: [6, 9], windDirDeg: 78, windDirJitterDeg: 18, windSpeedMps: [8, 13], fogNearGust: 40, fogFarGust: 130 },
    },
    metrics: { routeLengthM: Math.round(routeLength), gatesPerLap: 12, lapsDefault: 2, lapsMax: 3, racers: [8, 16] },
    palette: { sky: '#b3653f', ground: '#8a6242', edge: '#c08a58', fogNear: 110, fogFar: 300 },
  };
}
function main() {
  const catalog = JSON.parse(fs.readFileSync(LEVELS, 'utf8'));
  const old = catalog.levels.slice(0, 10); const oldHash = crypto.createHash('sha256').update(JSON.stringify(old)).digest('hex');
  if (oldHash !== '6db88fc9249783c54e8f0ab49df3c1a83deda2ca40695520f039346630fdc5aa') throw new Error(`old 10 baseline changed: ${oldHash}`);
  const lv = buildLevel(); const rest = catalog.levels.filter((l) => l.order !== 11); catalog.levels = [...rest, lv];
  fs.writeFileSync(LEVELS, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({ appended: lv.id, order: 11, cp3d: lv.controlPoints3d.length, gates: lv.beaconGates.length, airdrops: lv.features.airdrops.length, routeLengthM: lv.metrics.routeLengthM, old10Sha: oldHash }));
}
main();
