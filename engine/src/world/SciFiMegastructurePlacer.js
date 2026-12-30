// Decision 119/120 Wave 12 - zero-copy Houdini 22 lost megastructures + magnetic track kit on FT-Instance.
// GLBs live only in ../SharedAssets/glb/houdini-scifi-megastructures (16 LOD0/LOD1 GLBs, 8 assets).
// ?shared=off / plain static server => 0 requests, 0-404, compact procedural silhouettes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const ROOT = 'glb/houdini-scifi-megastructures/';
export const SCIFI_ASSETS = Object.freeze([
  'scifi_crashed_starship_hull', 'scifi_space_elevator_pylon', 'scifi_orbital_railgun_battery',
  'scifi_reactor_cooling_tower', 'scifi_subway_megadome_arch', 'scifi_solar_radar_monolith',
  'scifi_chamfer_barrier_seg', 'scifi_chevron_corner_beacon',
]);
const LOD0_DISTANCE = 70;
const LOD1_DISTANCE = 240;
const CULL_DISTANCE = 1200;
const prototypes = new Map();
let preloadPromise = null;
let pstate = { started: false, finished: false, disabled: false, loaded: [], failed: [] };

export function getSciFiMegastructureState() {
  return {
    enabled: sharedAssetsEnabled(), started: pstate.started, finished: pstate.finished, disabled: pstate.disabled,
    total: SCIFI_ASSETS.length * 2, loaded: [...pstate.loaded], failed: pstate.failed.map((f) => ({ ...f })),
    loadedCount: pstate.loaded.length, failedCount: pstate.failed.length,
    assets: SCIFI_ASSETS.map((name) => ({ name, lod0: prototypes.has(`${name}:0`), lod1: prototypes.has(`${name}:1`) })),
  };
}

export function preloadSciFiMegastructures() {
  if (preloadPromise) return preloadPromise;
  const disabled = !sharedAssetsEnabled();
  pstate = { started: true, finished: false, disabled, loaded: [], failed: [] };
  preloadPromise = (async () => {
    if (disabled) { pstate.finished = true; return getSciFiMegastructureState(); }
    const loader = new GLTFLoader();
    await Promise.all(SCIFI_ASSETS.flatMap((name) => [0, 1].map(async (lod) => {
      const file = `${name}${lod === 1 ? '.lod1' : ''}.glb`;
      try {
        const gltf = await loader.loadAsync(sharedAssetUrl(`${ROOT}${file}`));
        let mesh = null;
        gltf.scene?.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
        if (!mesh?.geometry) throw new Error('GLB has no mesh');
        const geometry = mesh.geometry.clone();
        geometry.computeBoundingBox(); geometry.computeBoundingSphere();
        const material = mesh.material?.clone?.() || mesh.material;
        if (material) {
          material.vertexColors = !!geometry.attributes?.color;
          if (material.color) material.color.setHex(0xffffff);
          if (material.roughness !== undefined) material.roughness = Math.min(0.94, Math.max(0.46, Number(material.roughness) || 0.72));
          const isBeacon = name.includes('beacon'); const isArch = name.includes('arch');
          if (material.emissive) {
            material.emissive.setHex(isBeacon ? 0xd46828 : isArch ? 0x3399a8 : 0x14110f);
            material.emissiveIntensity = isBeacon ? 0.7 : isArch ? 0.42 : 0.0;
          }
          material.needsUpdate = true;
        }
        prototypes.set(`${name}:${lod}`, { geometry, material, file, name, lod });
        pstate.loaded.push(file);
      } catch (error) {
        pstate.failed.push({ file, error: String(error?.message || error).slice(0, 140) });
      }
    })));
    if (typeof window !== 'undefined' && window.__ftCommonMounted === true && sharedAssetsEnabled()) {
      try { window.__ftInstanceModule = await import((typeof window !== 'undefined' && window.__ftEngineMounted) ? '/ft-engine/foundation/ft-instance/index.js' : '/ft-common/ft-instance/index.js'); } catch (error) { console.warn('[scifi-megastructures] FT-Instance preload failed:', error?.message || error); }
    }
    pstate.finished = true;
    return getSciFiMegastructureState();
  })();
  return preloadPromise;
}

function seeded(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function quatYaw(yaw, pitch = 0) { return new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')); }
function compose(pos, quat, scale, scaleZ = scale) { return new THREE.Matrix4().compose(pos, quat, new THREE.Vector3(scale, scale, scaleZ)); }

export function populateSciFiMegastructures({ scene, track, level = null, useLod1 = false } = {}) {
  if (!scene || !track) return null;
  const biome = track.biomeId || 'canyon_starship';
  const group = new THREE.Group(); group.name = 'scifi-megastructures'; scene.add(group);
  const roadWidth = Number(track.roadWidth) || 16;
  const terrain = []; scene.traverse((o) => { if (o.isMesh && (o.name === 'terrain' || o.name === 'offroad')) terrain.push(o); });
  const ray = new THREE.Raycaster(); const down = new THREE.Vector3(0, -1, 0); const origin = new THREE.Vector3();
  const groundAt = (x, z, fallbackY) => {
    if (!terrain.length) return fallbackY;
    origin.set(x, fallbackY + 160, z); ray.set(origin, down);
    try { const hit = ray.intersectObjects(terrain, false)[0]; if (hit && Number.isFinite(hit.point?.y)) return hit.point.y; } catch (error) { /* visual terrain optional */ }
    return fallbackY;
  };
  const frameAt = (t, lateral) => {
    const p = track.getPointAt(t), tan = track.getTangentAt(t).normalize();
    const rx = -tan.z, rz = tan.x;
    return { p, tan, rx, rz, x: p.x + rx * lateral, z: p.z + rz * lateral, yaw: Math.atan2(tan.x, tan.z) };
  };
  const buckets = new Map(SCIFI_ASSETS.map((n) => [n, []]));
  const push = (name, matrix, label, extra = {}) => { if (!buckets.has(name)) buckets.set(name, []); buckets.get(name).push({ matrix, label, ...extra }); };
  const placeSkyline = (name, t, side, dist, { scale = 1, embed = 0.4, yawOffset = 0, pitch = 0, label = name, primary = false } = {}) => {
    if (useLod1) return;
    const f = frameAt(t, side * dist); const gy = groundAt(f.x, f.z, f.p.y - 0.5);
    const pos = new THREE.Vector3(f.x, gy - embed, f.z);
    push(name, compose(pos, quatYaw(f.yaw + yawOffset, pitch), scale), label, { side, dist, t });
  };
  // 1) 6 skyline megastructures per biome mapping (8:2 wasteland sci-fi art bible).
  if (biome === 'canyon_starship') {
    placeSkyline('scifi_crashed_starship_hull', 0.36, 1, 46, { embed: 1.2, yawOffset: 0.85, scale: 1.08, label: 'hull', primary: true });
    placeSkyline('scifi_space_elevator_pylon', 0.14, -1, 150, { scale: 1.9, label: 'elevator' });
    placeSkyline('scifi_space_elevator_pylon', 0.72, 1, 140, { scale: 1.7, label: 'elevator' });
  } else if (biome === 'arsenal_railgun') {
    placeSkyline('scifi_orbital_railgun_battery', 0.28, -1, 58, { pitch: -0.44, yawOffset: Math.PI / 2, scale: 1.05, label: 'railgun', primary: true });
    placeSkyline('scifi_orbital_railgun_battery', 0.68, 1, 54, { pitch: -0.44, yawOffset: -Math.PI / 2, scale: 1.0, label: 'railgun' });
    placeSkyline('scifi_reactor_cooling_tower', 0.17, 1, 86, { scale: 1.15, label: 'cooling' });
    placeSkyline('scifi_reactor_cooling_tower', 0.55, -1, 102, { scale: 1.05, label: 'cooling' });
    placeSkyline('scifi_reactor_cooling_tower', 0.86, 1, 74, { scale: 0.95, label: 'cooling' });
  } else if (biome === 'ruin_monolith') {
    placeSkyline('scifi_solar_radar_monolith', 0.24, -1, 76, { scale: 1.1, label: 'radar', primary: true });
    placeSkyline('scifi_solar_radar_monolith', 0.70, 1, 88, { scale: 1.0, label: 'radar' });
    placeSkyline('scifi_space_elevator_pylon', 0.48, 1, 195, { scale: 2.0, label: 'elevator' });
  } else if (biome === 'crimson_black_sand') {
    placeSkyline('scifi_crashed_starship_hull', 0.42, 1, 66, { embed: 1.2, yawOffset: -0.9, scale: 1.0, label: 'hull', primary: true });
    placeSkyline('scifi_solar_radar_monolith', 0.78, -1, 112, { scale: 1.05, label: 'radar' });
  }
  // 2) Subway megadome arches: centered over the road, feet outside shoulders, clearance guaranteed for 1x/2x/4x widths.
  const arch = { count: 0, netWidth: 0, netHeight: 0, roadWidth };
  if (biome === 'subway_megadome') {
    const n = Math.max(10, Math.min(14, Math.round((track.length || 1800) / 100)));
    const scale = Math.max(1, (roadWidth + 5) / 28.55);
    arch.count = n; arch.netWidth = +(28.55 * scale).toFixed(2); arch.netHeight = +(11.38 * scale).toFixed(2);
    for (let i = 0; i < n; i += 1) {
      const t = (i + 0.5) / n; const f = frameAt(t, 0);
      push('scifi_subway_megadome_arch', compose(new THREE.Vector3(f.p.x, f.p.y - 0.06, f.p.z), quatYaw(f.yaw), scale), 'arch', { t, scale, netWidth: arch.netWidth });
    }
  }
  // 3) Magnetic track kit: chamfered barriers both sides + amber chevron beacons on sharp outside corners.
  const barrierStep = useLod1 ? 72 : 24; const barrierN = Math.max(24, Math.floor((track.length || 1800) / barrierStep));
  const barrierStretch = useLod1 ? 8.6 : 2.85;
  const halfW = roadWidth / 2 + 1.45;
  for (let i = 0; i < barrierN; i += 1) {
    const t = (i + 0.5) / barrierN; const f = frameAt(t, 0);
    for (const side of [-1, 1]) {
      const bx = f.p.x + f.rx * halfW * side, bz = f.p.z + f.rz * halfW * side;
      push('scifi_chamfer_barrier_seg', compose(new THREE.Vector3(bx, f.p.y + 0.02, bz), quatYaw(f.yaw), 1, barrierStretch), 'barrier', { t, side });
    }
  }
  const beacons = [];
  const probeN = useLod1 ? 0 : 160; let lastT = -1;
  for (let i = 0; i < probeN; i += 1) {
    const t = i / probeN; const t0 = (t - 0.011 + 1) % 1, t1 = (t + 0.011) % 1;
    const a = track.getTangentAt(t0), b = track.getTangentAt(t1);
    const dot = Math.max(-1, Math.min(1, a.x * b.x + a.z * b.z)); const turn = Math.acos(dot);
    if (turn < 0.30) continue; if (lastT >= 0 && t - lastT < 0.028) continue;
    const crossY = a.x * b.z - a.z * b.x; const side = crossY > 0 ? -1 : 1;
    const f = frameAt(t, side * (roadWidth / 2 + 2.35));
    push('scifi_chevron_corner_beacon', compose(new THREE.Vector3(f.x, f.p.y + 0.05, f.z), quatYaw(f.yaw + Math.PI), 1.0), 'beacon', { t, side });
    beacons.push({ t: +t.toFixed(3), side }); lastT = t; if (beacons.length >= (useLod1 ? 8 : 16)) break;
  }
  const instances = Object.fromEntries([...buckets.entries()].map(([k, v]) => [k, v.length]));
  const totalInstances = Object.values(instances).reduce((a, b) => a + b, 0);
  let mode = 'procedural-fallback', ready = false, disposed = false;
  const adapters = []; const plainMeshes = []; const fallbackOwn = []; let prewarmGroup = null; let lodCounts = [0, 0, 0];
  const state = { visibleInstances: totalInstances, culledRatio: 0, drawCalls: 0, splitMode: false, cameraCount: 1 };
  const procedural = () => {
    const g = new THREE.Group(); g.name = 'scifi-fallback-silhouettes'; const seed = seeded(119); const mat = new THREE.MeshStandardMaterial({ color: 0x4b443c, roughness: 0.86, metalness: 0.25 });
    const box = new THREE.BoxGeometry(1, 1, 1); const cone = new THREE.ConeGeometry(0.5, 1, 5);
    const barMat = new THREE.MeshStandardMaterial({ color: 0x5a5147, roughness: 0.9, metalness: 0.15 }); fallbackOwn.push(mat, box, cone, barMat);
    const meshes = [];
    for (let i = 0; i < 8; i += 1) {
      const t = (i + 0.5) / 8; const side = i % 2 ? 1 : -1; const f = frameAt(t, side * (roadWidth / 2 + 15 + seed() * 22));
      const h = 9 + seed() * 22, w = 4 + seed() * 8; const gy = groundAt(f.x, f.z, f.p.y - 0.4);
      const m = new THREE.Mesh(i % 3 === 0 ? cone : box, mat); m.position.set(f.x, gy + h / 2 - 0.4, f.z); m.scale.set(w, h, w); m.rotation.y = f.yaw + seed(); m.name = `scifi-fallback-${i}`; m.raycast = () => {}; g.add(m); meshes.push(m);
    }
    for (let i = 0; i < Math.min(40, barrierN); i += 1) { const f = frameAt((i + 0.5) / Math.min(40, barrierN), 0); const c = new THREE.Mesh(box, barMat); c.position.set(f.p.x + f.rx * halfW, f.p.y + 0.35, f.p.z + f.rz * halfW); c.scale.set(0.5, 0.7, 4.5); c.rotation.y = f.yaw; c.raycast = () => {}; g.add(c); meshes.push(c); }
    group.add(g); plainMeshes.push(...meshes); state.visibleInstances = totalInstances; state.drawCalls = plainMeshes.length; lodCounts = [plainMeshes.length, 0, 0]; mode = 'procedural-fallback'; ready = true; return g;
  };
  const buildPlain = () => {
    for (const name of SCIFI_ASSETS) {
      const list = buckets.get(name); if (!list.length) continue;
      const p0 = prototypes.get(`${name}:0`); if (!p0?.geometry) continue;
      const mesh = new THREE.InstancedMesh(p0.geometry, p0.material, list.length);
      mesh.name = `scifi-${name}`; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
      for (let i = 0; i < list.length; i += 1) mesh.setMatrixAt(i, list[i].matrix);
      mesh.instanceMatrix.needsUpdate = true; group.add(mesh); plainMeshes.push(mesh);
    }
    state.visibleInstances = totalInstances; state.drawCalls = plainMeshes.length; lodCounts = [totalInstances, 0, 0];
    mode = 'instanced-fallback'; ready = true;
  };
  function makePrewarm() {
    prewarmGroup = new THREE.Group(); prewarmGroup.name = 'scifi-megastructure-prewarm'; prewarmGroup.position.set(0, -650, 0);
    for (const name of SCIFI_ASSETS) {
      if (!buckets.get(name)?.length) continue;
      for (const lod of (useLod1 ? [1] : [0, 1])) {
        const proto = prototypes.get(`${name}:${lod}`); if (!proto?.geometry) continue;
        const pm = new THREE.Mesh(proto.geometry, proto.material); pm.frustumCulled = false; pm.raycast = () => {}; prewarmGroup.add(pm);
      }
    }
    if (prewarmGroup.children.length) scene.add(prewarmGroup);
  }
  async function init() {
    if (disposed) return;
    const ftMounted = typeof window !== 'undefined' && window.__ftCommonMounted === true && sharedAssetsEnabled();
    if (!ftMounted || !prototypes.size) { if (!prototypes.size) procedural(); else buildPlain(); return; }
    try {
      let mod = typeof window !== 'undefined' ? window.__ftInstanceModule : null;
      if (!mod) mod = await import((typeof window !== 'undefined' && window.__ftEngineMounted) ? '/ft-engine/foundation/ft-instance/index.js' : '/ft-common/ft-instance/index.js');
      const create = mod?.createThreeFtInstanceRenderer;
      if (typeof create !== 'function') throw new Error('createThreeFtInstanceRenderer missing');
      for (const name of SCIFI_ASSETS) {
        const list = buckets.get(name); if (!list.length) continue;
        const p0 = prototypes.get(`${name}:0`), p1 = prototypes.get(`${name}:1`) || p0; if (!p0?.geometry) continue;
        if (!p0.geometry.boundingSphere) p0.geometry.computeBoundingSphere();
        const radius = (p0.geometry.boundingSphere?.radius || 8) * 2.8;
        const single = !!useLod1;
        const adapter = create({ THREE, scene: group, geometries: single ? [p1.geometry] : [p0.geometry, p1.geometry, p1.geometry], materials: single ? [p1.material] : [p0.material, p1.material, p1.material], maxInstances: list.length, lod0Distance: LOD0_DISTANCE, lod1Distance: LOD1_DISTANCE, cullDistance: CULL_DISTANCE, name: `ft-scifi-${name}` });
        for (let i = 0; i < list.length; i += 1) adapter.kernel.setInstanceMatrix16(i, list[i].matrix.elements, radius);
        adapters.push({ name, adapter, count: list.length });
      }
      makePrewarm();
      mode = 'ft-instance'; ready = true;
    } catch (error) {
      console.warn('[scifi-megastructures] FT-Instance unavailable, instanced fallback:', error?.message || error);
      buildPlain();
    }
  }
  init();
  const defaultBlocks = { barrier: Math.min(40, barrierN) };
  function describe() {
    return {
      kind: 'scifi-megastructures', mode, ready, enabled: sharedAssetsEnabled(), biome, useLod1: !!useLod1,
      assetCount: SCIFI_ASSETS.length, loadedAssets: prototypes.size, instancesByAsset: { ...instances }, totalInstances,
      arches: arch.count, archClearance: { ...arch }, beacons: beacons.length, barriers: instances.scifi_chamfer_barrier_seg || 0,
      visibleInstances: state.visibleInstances, culledRatio: state.culledRatio, drawCalls: state.drawCalls,
      lodCounts: lodCounts.slice(), splitMode: state.splitMode, cameraCount: state.cameraCount,
      sourceRoot: '/shared-assets/glb/houdini-scifi-megastructures/', fallbackBlocks: mode === 'procedural-fallback' ? defaultBlocks : null,
    };
  }
  return {
    kind: 'scifi-megastructures', group, describe,
    update(cameras = [], time = 0) {
      if (disposed) return describe();
      if (prewarmGroup && time > 1) { scene.remove(prewarmGroup); prewarmGroup.clear?.(); prewarmGroup = null; }
      const pulse = 0.55 + 0.35 * Math.sin((Number(time) || 0) * 2.2);
      const archProto = prototypes.get('scifi_subway_megadome_arch:0'); const beaconProto = prototypes.get('scifi_chevron_corner_beacon:0');
      if (archProto?.material?.emissive) archProto.material.emissiveIntensity = 0.3 + 0.18 * pulse;
      if (beaconProto?.material?.emissive) beaconProto.material.emissiveIntensity = 0.45 + 0.5 * pulse;
      if (!ready) return describe();
      const cams = Array.isArray(cameras) ? cameras.filter(Boolean) : []; if (!cams.length) return describe();
      const split = cams.length > 1; let visible = 0, culled = 0, l0 = 0, l1 = 0, l2 = 0, draw = 0;
      if (adapters.length) {
        for (const rec of adapters) {
          const res = rec.adapter.update(cams[0], { enableFrustum: !split });
          if (res) { visible += res.visibleTotal || 0; culled += res.culledCount || 0; l0 += res.lodCounts?.[0] || 0; l1 += res.lodCounts?.[1] || 0; l2 += res.lodCounts?.[2] || 0; }
          for (const mesh of rec.adapter.meshes || []) if (mesh.count > 0) draw += 1;
        }
      } else { visible = totalInstances; draw = plainMeshes.length; l0 = totalInstances; lodCounts = [l0, 0, 0]; }
      state.visibleInstances = visible; state.culledRatio = totalInstances > 0 ? +((totalInstances - visible) / totalInstances).toFixed(4) : 0;
      state.drawCalls = draw; state.splitMode = split; state.cameraCount = cams.length;
      if (adapters.length) lodCounts = [l0, l1, l2];
      return describe();
    },
    dispose() {
      if (disposed) return; disposed = true;
      for (const rec of adapters) { try { rec.adapter.dispose?.(); } catch (error) { /* optional */ } }
      adapters.length = 0;
      for (const m of plainMeshes) { try { m.dispose?.(); } catch (error) { /* optional */ } }
      for (const r of fallbackOwn) { try { r?.dispose?.(); } catch (error) { /* optional */ } }
      plainMeshes.length = 0; fallbackOwn.length = 0; if (prewarmGroup) { scene.remove(prewarmGroup); prewarmGroup.clear?.(); prewarmGroup = null; } scene.remove(group);
    },
  };
}
