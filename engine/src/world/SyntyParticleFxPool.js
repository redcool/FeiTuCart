// Decision 115 Wave 7 — zero-copy Synty POLYGON Particle FX v1.4.0 pools (4 low-poly 3D FX + tyre decal + spark sprite).
// Fixed-capacity InstancedMesh pools (no per-frame geometry/material allocation) driven by gameplay bus events.
// Mounted + shared-enabled only; four fallback paths do zero /shared-assets requests and keep legacy FX/skid.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';
import { bus } from '../events.js';

const FX_ROOT = 'fx/synty-particle-fx/';
const TYRE_TEX = `${FX_ROOT}textures/synty_decal_tyre_01.png`;
const SPARK_TEX = `${FX_ROOT}textures/synty_fx_sparkle_01.png`;
const KINDS = [
  { key: 'flame', alias: 'synty_mesh_flame_cone', cap: 24 },
  { key: 'rock', alias: 'synty_mesh_rock_shard', cap: 40 },
  { key: 'shock', alias: 'synty_mesh_shock_ring', cap: 16 },
  { key: 'smoke', alias: 'synty_mesh_smoke_puff', cap: 40 },
];
const SPARK_CAP = 48;
const loaded = { meshes: new Map(), textures: new Map() };
let state = { started: false, finished: false, disabled: false, loaded: [], failed: [], aliases: {} };
let preloadPromise = null;

export function preloadSyntyParticleFx() {
  if (preloadPromise) return preloadPromise;
  const disabled = !sharedAssetsEnabled();
  state = { started: true, finished: false, disabled, loaded: [], failed: [], aliases: {} };
  preloadPromise = (async () => {
    if (disabled) { state.finished = true; return getSyntyParticleFxState(); }
    try {
      const res = await fetch(sharedAssetUrl(`${FX_ROOT}manifest.json`));
      if (!res.ok) throw new Error(`manifest ${res.status}`);
      const manifest = await res.json();
      state.aliases = manifest.aliases || {};
    } catch (error) { state.failed.push({ name: 'manifest', error: String(error?.message || error).slice(0, 100) }); state.finished = true; return getSyntyParticleFxState(); }
    const loader = new GLTFLoader();
    await Promise.all(KINDS.map(async (k) => {
      try {
        const rel = state.aliases[k.alias] || `${FX_ROOT}meshes/${k.alias}.glb`;
        const gltf = await loader.loadAsync(sharedAssetUrl(rel));
        let mesh = null; gltf.scene?.traverse((o) => { if (!mesh && o.isMesh && o.geometry) mesh = o; });
        if (!mesh?.geometry) throw new Error('no mesh');
        const geometry = mesh.geometry.clone(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
        const hasColor = !!geometry.getAttribute('color');
        let material;
        if (k.key === 'shock') material = new THREE.MeshBasicMaterial({ color: 0xd8e8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false });
        else {
          material = mesh.material?.clone?.() || new THREE.MeshStandardMaterial();
          if (hasColor) { material.vertexColors = true; material.color?.setRGB(1, 1, 1); }
          if (material.side !== undefined) material.side = THREE.DoubleSide;
          material.roughness = Number.isFinite(material.roughness) ? Math.max(0.62, material.roughness) : 0.8;
          material.metalness = Number.isFinite(material.metalness) ? Math.min(0.2, material.metalness) : 0.05;
        }
        material.needsUpdate = true;
        loaded.meshes.set(k.key, { geometry, material, hasColor, triangles: geometry.index ? geometry.index.count / 3 : geometry.getAttribute('position').count / 3 });
        state.loaded.push(`${k.alias}:${rel}`);
      } catch (error) { state.failed.push({ name: k.alias, error: String(error?.message || error).slice(0, 100) }); }
    }));
    const texLoader = new THREE.TextureLoader();
    await Promise.all([['tyre', TYRE_TEX], ['spark', SPARK_TEX]].map(async ([key, rel]) => {
      try {
        const tex = await texLoader.loadAsync(sharedAssetUrl(rel));
        tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
        loaded.textures.set(key, tex); state.loaded.push(`${key}:${rel}`);
      } catch (error) { state.failed.push({ name: key, error: String(error?.message || error).slice(0, 100) }); }
    }));
    state.finished = true;
    return getSyntyParticleFxState();
  })();
  return preloadPromise;
}

export function getSyntyParticleFxState() {
  return {
    enabled: sharedAssetsEnabled(), started: state.started, finished: state.finished, disabled: state.disabled,
    loadedCount: state.loaded.length, loaded: [...state.loaded], failed: state.failed.map((f) => ({ ...f })),
    meshes: KINDS.map((k) => ({ key: k.key, alias: k.alias, loaded: loaded.meshes.has(k.key), vertexColors: loaded.meshes.get(k.key)?.hasColor === true, triangles: loaded.meshes.get(k.key)?.triangles || 0 })),
    textures: { tyre: loaded.textures.has('tyre'), spark: loaded.textures.has('spark') },
  };
}

function posOf(d) {
  if (!d) return null;
  if (d.position && Number.isFinite(d.position.x)) return d.position;
  if (d.kart?.position && Number.isFinite(d.kart.position.x)) return d.kart.position;
  if (d.a?.position && Number.isFinite(d.a.position.x)) return d.a.position;
  if (d.b?.position && Number.isFinite(d.b.position.x)) return d.b.position;
  if (Number.isFinite(d.x)) return { x: d.x, y: Number.isFinite(d.y) ? d.y : 0, z: d.z || 0 };
  return null;
}

export function createSyntyParticleFxPool({ scene = null, wave4 = null, karts = [], cameras = [] } = {}) {
  const st0 = getSyntyParticleFxState();
  const disabled = !sharedAssetsEnabled() || st0.disabled;
  const fallback = {
    kind: 'synty-particle-fx', active: false, mode: disabled ? 'fallback-disabled' : 'fallback-no-assets', drawCalls: 0,
    describe() { return { kind: 'synty-particle-fx', active: false, mode: fallback.mode, loadedCount: getSyntyParticleFxState().loadedCount, meshes: 0, drawCalls: 0, textures: { tyre: false, spark: false }, pools: {}, spawns: {}, triggers: {}, skidTextureAttached: false, sparkTextureAttached: false }; },
    update() {},
    dispose() {},
  };
  if (!scene || disabled) return fallback;
  const readyMeshes = KINDS.filter((k) => loaded.meshes.has(k.key));
  if (readyMeshes.length < 4 || !loaded.textures.has('tyre') || !loaded.textures.has('spark')) return fallback;
  const group = new THREE.Group(); group.name = 'synty-particle-fx'; scene.add(group);
  const pools = {}; const spawns = { flame: 0, rock: 0, shock: 0, smoke: 0, spark: 0 }; const triggers = {};
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  for (const k of KINDS) {
    const it = loaded.meshes.get(k.key);
    const mesh = new THREE.InstancedMesh(it.geometry, it.material, k.cap); mesh.name = `synty-fx-${k.key}`; mesh.frustumCulled = false; mesh.renderOrder = 3;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const states = Array.from({ length: k.cap }, () => ({ active: false, life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s0: 1, s1: 1, rot: 0, vr: 0, pitch: 0, follow: null, ox: 0, oy: 0, oz: 0 }));
    for (let i = 0; i < k.cap; i += 1) { _m4.makeScale(0.0001, 0.0001, 0.0001); mesh.setMatrixAt(i, _m4); }
    mesh.instanceMatrix.needsUpdate = true; group.add(mesh);
    pools[k.key] = { mesh, states, cursor: 0, cap: k.cap, active: 0, kind: k.key };
  }
  const sparkGeo = new THREE.PlaneGeometry(0.24, 0.24);
  const sparkMat = new THREE.MeshBasicMaterial({ map: loaded.textures.get('spark'), color: 0xffb060, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_CAP); sparkMesh.name = 'synty-fx-spark'; sparkMesh.frustumCulled = false; sparkMesh.renderOrder = 4;
  sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const sparkStates = Array.from({ length: SPARK_CAP }, () => ({ active: false, life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 1, rot: 0, vr: 0 }));
  for (let i = 0; i < SPARK_CAP; i += 1) { _m4.makeScale(0.0001, 0.0001, 0.0001); sparkMesh.setMatrixAt(i, _m4); }
  sparkMesh.instanceMatrix.needsUpdate = true; group.add(sparkMesh);
  let sparkCursor = 0;
  const skidMesh = wave4?.skidMesh || scene.getObjectByName('wave4-skidmarks');
  const prevSkidMap = skidMesh?.material?.map || null;
  const prevSkidOpacity = skidMesh?.material?.opacity ?? 1;
  if (skidMesh?.material) { skidMesh.material.map = loaded.textures.get('tyre'); skidMesh.material.opacity = 0.46; skidMesh.material.needsUpdate = true; }
  const sparkStreak = wave4?.sparkMesh || scene.getObjectByName('wave4-spark-streaks');
  const prevStreakMap = sparkStreak?.material?.map || null;
  if (sparkStreak?.material) { sparkStreak.material.map = loaded.textures.get('spark'); sparkStreak.material.needsUpdate = true; }

  function spawn(kind, x, y, z, o = {}) {
    const p = pools[kind]; if (!p) return;
    const s = p.states[p.cursor]; p.cursor = (p.cursor + 1) % p.cap;
    s.active = true; s.life = 0; s.max = o.life || 0.5; s.x = x; s.y = y; s.z = z; s.vx = o.vx || 0; s.vy = o.vy || 0; s.vz = o.vz || 0;
    s.s0 = o.s0 ?? 0.6; s.s1 = o.s1 ?? 1.2; s.rot = o.rot ?? Math.random() * Math.PI * 2; s.vr = o.vr ?? 0; s.pitch = o.pitch ?? 0;
    s.follow = o.follow || null; s.ox = o.ox || 0; s.oy = o.oy || 0; s.oz = o.oz || 0; s.front = !!o.front;
    spawns[kind] = (spawns[kind] || 0) + 1;
  }
  function sparkAt(x, y, z, n = 4, sp = 5) {
    for (let i = 0; i < n; i += 1) {
      const s = sparkStates[sparkCursor]; sparkCursor = (sparkCursor + 1) % SPARK_CAP;
      const a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random() * 0.8);
      s.active = true; s.life = 0; s.max = 0.28 + Math.random() * 0.25; s.x = x; s.y = y; s.z = z; s.vx = Math.cos(a) * v; s.vy = 1.4 + Math.random() * sp * 0.7; s.vz = Math.sin(a) * v; s.size = 0.65 + Math.random() * 0.85; s.rot = Math.random() * 6.28; s.vr = (Math.random() - 0.5) * 9;
      spawns.spark = (spawns.spark || 0) + 1;
    }
  }
  function burstAll(pos, kind, big = false) {
    if (!pos) return; const x = pos.x, y = pos.y, z = pos.z;
    spawn('shock', x, y + 0.25, z, { life: 0.36, s0: 0.45, s1: big ? 3.1 : 2.2 });
    const sm = big ? 4 : 2; for (let i = 0; i < sm; i += 1) spawn('smoke', x + (Math.random() - 0.5) * 1.4, y + 0.45 + Math.random() * 0.55, z + (Math.random() - 0.5) * 1.4, { life: 0.42 + Math.random() * 0.34, vx: (Math.random() - 0.5) * 1.3, vy: 0.7 + Math.random() * 0.9, vz: (Math.random() - 0.5) * 1.3, s0: 0.3, s1: 0.78 + Math.random() * 0.3, vr: 0.7 });
    const rk = big ? 8 : 4; for (let i = 0; i < rk; i += 1) { const a = Math.random() * 6.28, v = 2.2 + Math.random() * 4.5; spawn('rock', x, y + 0.45, z, { life: 0.5 + Math.random() * 0.4, vx: Math.cos(a) * v, vy: 2.4 + Math.random() * 4.2, vz: Math.sin(a) * v, s0: 0.42 + Math.random() * 0.4, s1: 0.12, vr: (Math.random() - 0.5) * 12 }); }
    sparkAt(x, y + 0.4, z, big ? 6 : 3, 6);
  }
  function rearPos(k) { const h = k?.heading || 0; return { x: (k?.position?.x || 0) - Math.sin(h) * 1.7, y: (k?.position?.y || 0) + 0.55, z: (k?.position?.z || 0) - Math.cos(h) * 1.7 }; }
  function frontPos(k) { const h = k?.heading || 0; return { x: (k?.position?.x || 0) + Math.sin(h) * 2.1, y: (k?.position?.y || 0) + 0.55, z: (k?.position?.z || 0) + Math.cos(h) * 2.1 }; }
  const on = (name, fn) => bus.on(name, (d) => { try { triggers[name] = (triggers[name] || 0) + 1; fn(d || {}); } catch (error) { /* ignore payload mismatch */ } });
  const offs = [
    on('kart:boost', (d) => { const k = d.kart; if (!k || k.isLocalPlayer === false || d.source === 'miniTurbo' || d.source === 'miniTurboJuice') return; const p = rearPos(k); spawn('flame', p.x, p.y, p.z, { life: 0.2, follow: k, ox: 0, oy: 0.55, oz: -1.55, front: false, s0: 6.0, s1: 8.0, pitch: Math.PI / 2 }); sparkAt(p.x, p.y, p.z, 3, 5); }),
    on('kart:miniTurbo', (d) => { const k = d.kart; if (!k || k.isLocalPlayer === false) return; const p = rearPos(k); spawn('flame', p.x, p.y, p.z, { life: 0.22, follow: k, ox: 0, oy: 0.55, oz: -1.55, front: false, s0: 6.5, s1: 8.5, pitch: Math.PI / 2 }); sparkAt(p.x, p.y, p.z, 4, 5.5); }),
    on('weapon:fire', (d) => { const k = d.kart, id = d.weaponId || d.itemId; if (!k || d.used === false) return; const p = frontPos(k); if (id === 'flamethrower') { if (k.isLocalPlayer === false) return; spawn('flame', p.x, p.y, p.z, { life: 0.24, follow: k, ox: 0, oy: 0.55, oz: 2.0, front: true, s0: 5.5, s1: 7.5, pitch: Math.PI / 2 }); spawn('smoke', p.x, p.y + 0.2, p.z, { life: 0.34, vx: Math.sin(k.heading) * 2, vy: 0.6, vz: Math.cos(k.heading) * 2, s0: 0.24, s1: 0.6, vr: 0.6 }); sparkAt(p.x, p.y, p.z, 2, 4); } else if (id === 'cannon' || id === 'missile_pod' || id === 'rocket') { spawn('shock', p.x, p.y + 0.1, p.z, { life: 0.28, s0: 0.32, s1: 1.5 }); spawn('smoke', p.x, p.y, p.z, { life: 0.38, vx: Math.sin(k.heading) * 2.5, vy: 0.7, vz: Math.cos(k.heading) * 2.5, s0: 0.22, s1: 0.64, vr: 0.8 }); sparkAt(p.x, p.y, p.z, 3, 5); } }),
    on('item:explode', (d) => { const p = posOf(d); burstAll(p, 'explode', d.kind !== 'small'); }),
    on('combat:destroyed', (d) => { const p = posOf(d); burstAll(p, 'destroyed', true); }),
    on('wave5:destructible', (d) => { const p = posOf(d); burstAll(p, d.kind || 'rock', d.kind === 'wreck'); }),
    on('wave4:crate', (d) => { const p = posOf(d); burstAll(p, 'crate', false); }),
    on('kart:hit', (d) => { const p = posOf(d.kart || d); if (p) { spawn('rock', p.x, p.y + 0.6, p.z, { life: 0.4, vx: (Math.random() - 0.5) * 3, vy: 2.2, vz: (Math.random() - 0.5) * 3, s0: 0.35, s1: 0.12, vr: 8 }); sparkAt(p.x, p.y + 0.6, p.z, 5, 5.5); } }),
    on('kart:bump', (d) => { const p = posOf(d.a || d.b || d.kart); if (p) sparkAt(p.x, p.y + 0.55, p.z, 3, 4.2); }),
    on('kart:wallBump', (d) => { const p = posOf(d.kart || d); if (p) sparkAt(p.x, p.y + 0.55, p.z, 4, 4.8); }),
    on('kart:driftLevel', (d) => { const k = d.kart; if (!k || !(d.level > 0)) return; const p = rearPos(k); sparkAt(p.x, p.y, p.z, 2, 3.8); if (d.level >= 2) spawn('smoke', p.x, p.y, p.z, { life: 0.38, vx: (Math.random() - 0.5) * 1.2, vy: 0.5, vz: (Math.random() - 0.5) * 1.2, s0: 0.22, s1: 0.58, vr: 0.5 }); }),
  ];
  const _cam = new THREE.Vector3();
  function update(dt) {
    const d = Number.isFinite(dt) ? Math.min(dt, 0.05) : 0.016;
    for (const k of Object.keys(pools)) {
      const pool = pools[k], mesh = pool.mesh; let active = 0;
      for (let i = 0; i < pool.cap; i += 1) {
        const s = pool.states[i];
        if (s.active) {
          s.life += d; if (s.life >= s.max) { s.active = false; } else {
            active += 1;
            if (s.follow?.position) { const kk = s.follow, h = kk.heading || 0, f = Math.sin(h), c = Math.cos(h); s.x = kk.position.x + c * s.ox + f * s.oz; s.y = kk.position.y + s.oy; s.z = kk.position.z - f * s.ox + c * s.oz; if (s.pitch) s.rot = h + (s.front ? 0 : Math.PI); }
            s.x += s.vx * d; s.y += s.vy * d; s.z += s.vz * d;
            if (k === 'rock') s.vy -= 12 * d; if (k === 'smoke') { s.vx *= 0.96; s.vz *= 0.96; }
            if (!(s.follow && s.pitch)) s.rot += s.vr * d;
            const t = Math.min(1, s.life / s.max), sc = s.s0 + (s.s1 - s.s0) * t;
            _p.set(s.x, s.y, s.z); _e.set(s.pitch || 0, s.rot, 0, 'YXZ'); _q.setFromEuler(_e); _s.set(sc, sc, sc); _m4.compose(_p, _q, _s); mesh.setMatrixAt(i, _m4);
            mesh.instanceMatrix.needsUpdate = true; continue;
          }
        }
        _m4.makeScale(0.0001, 0.0001, 0.0001); mesh.setMatrixAt(i, _m4); mesh.instanceMatrix.needsUpdate = true;
      }
      pool.active = active;
    }
    let spActive = 0;
    for (let i = 0; i < SPARK_CAP; i += 1) {
      const s = sparkStates[i];
      if (s.active) {
        s.life += d; if (s.life >= s.max) { s.active = false; } else {
          spActive += 1; s.x += s.vx * d; s.y += s.vy * d; s.z += s.vz * d; s.vy -= 7 * d; s.rot += s.vr * d;
          const t = Math.min(1, s.life / s.max), sc = s.size * (1 - t * 0.55);
          _p.set(s.x, s.y, s.z); _e.set(0, s.rot, 0); _q.setFromEuler(_e); _s.set(sc, sc, sc); _m4.compose(_p, _q, _s); sparkMesh.setMatrixAt(i, _m4); sparkMesh.instanceMatrix.needsUpdate = true; continue;
        }
      }
      _m4.makeScale(0.0001, 0.0001, 0.0001); sparkMesh.setMatrixAt(i, _m4); sparkMesh.instanceMatrix.needsUpdate = true;
    }
    sparkMesh.userData = sparkMesh.userData || {}; sparkMesh.userData.active = spActive;
  }
  const api = {
    kind: 'synty-particle-fx', active: true, drawCalls: 5, pools, spawns, triggers,
    update(dt) { update(dt); },
    describe() {
      const st = getSyntyParticleFxState();
      const p = {}; let activeTotal = 0; for (const k of Object.keys(pools)) { p[k] = { capacity: pools[k].cap, active: pools[k].active || 0 }; activeTotal += pools[k].active || 0; }
      const sparkInfo = { capacity: SPARK_CAP, active: sparkMesh.userData?.active || 0 }; activeTotal += sparkInfo.active;
      return {
        kind: 'synty-particle-fx', active: true, mode: 'synty-3d-instanced', meshes: 4, sparkMesh: true, drawCalls: 5, pooledInstances: activeTotal,
        loadedCount: st.loadedCount, failedCount: st.failed.length, loaded: [...st.loaded], meshInfo: st.meshes,
        textures: { tyre: { loaded: st.textures.tyre, size: loaded.textures.get('tyre')?.image ? [loaded.textures.get('tyre').image.width, loaded.textures.get('tyre').image.height] : null }, spark: { loaded: st.textures.spark, size: loaded.textures.get('spark')?.image ? [loaded.textures.get('spark').image.width, loaded.textures.get('spark').image.height] : null } },
        skidTextureAttached: !!skidMesh?.material?.map && skidMesh.material.map === loaded.textures.get('tyre'), sparkTextureAttached: !!sparkStreak?.material?.map && sparkStreak.material.map === loaded.textures.get('spark'),
        pools: { ...p, spark: sparkInfo }, spawns: { ...spawns }, triggers: { ...triggers }, triggerCount: Object.values(triggers).reduce((a, b) => a + b, 0),
      };
    },
    dispose() {
      for (const off of offs) { try { off?.(); } catch (error) { /* optional */ } }
      scene.remove(group); group.clear(); sparkGeo.dispose(); sparkMat.dispose();
      if (skidMesh?.material) { skidMesh.material.map = prevSkidMap; skidMesh.material.opacity = prevSkidOpacity; skidMesh.material.needsUpdate = true; }
      if (sparkStreak?.material) { sparkStreak.material.map = prevStreakMap; sparkStreak.material.needsUpdate = true; }
    },
  };
  return api;
}
