// T-CART-20261231-002 Wave 14: Track #11 missile long flame/smoke trails + explosion fireball/shockwave (V5). Preallocated pools.
import * as THREE from 'three';
import { bus } from '../events.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function glowTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
export function createOpenWorldFx({ world, scene } = {}) {
  const group = new THREE.Group(); group.name = 'ow-missile-fx'; scene.add(group);
  const texFlame = glowTex('rgba(255,241,214,1)', 'rgba(255,120,40,0.9)');
  const texSmoke = glowTex('rgba(70,58,44,0.8)', 'rgba(45,38,30,0.4)');
  const flameTex = glowTex('rgba(255,241,214,1)', 'rgba(255,180,84,0.9)');
  const mkPool = (count, size, color, tex, opacity, additive) => {
    const pos = new Float32Array(count * 3).fill(-1000); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size, map: tex, color, transparent: true, opacity, depthWrite: false, blending: additive ? 'additive' : 'normal', sizeAttenuation: true, depthTest: !additive }); mat.blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.renderOrder = additive ? 5 : 4; group.add(points);
    return { points, geo, mat, pos, count };
  };
  const flame = mkPool(260, 2.1, 0xffb454, texFlame, 0.96, true); const smoke = mkPool(240, 3.4, 0x6b5a45, texSmoke, 0.5, false);
  const trailVel = new Float32Array(260 * 3), smokeVel = new Float32Array(240 * 3), flameLife = new Float32Array(260), smokeLife = new Float32Array(240);
  let fCur = 0, sCur = 0; let spawnAcc = 0, smokeSpawnAcc = 0; const missSpawnId = new Map();
  const ringGeo = new THREE.RingGeometry(0.82, 1.0, 40); const shock = [];
  for (let i = 0; i < 4; i += 1) { const mat = new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, depthTest: false }); const mesh = new THREE.Mesh(ringGeo, mat); mesh.visible = false; mesh.frustumCulled = false; mesh.renderOrder = 5; group.add(mesh); shock.push({ mesh, mat, life: 0, maxLife: 0.35, radius: 10 }); }
  const fireballTex = glowTex('rgba(255,241,214,1)', 'rgba(255,120,40,0.85)'); const fireballs = [];
  for (let i = 0; i < 4; i += 1) { const mat = new THREE.SpriteMaterial({ map: fireballTex, color: 0xffb454, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(mat); sp.visible = false; sp.renderOrder = 5; group.add(sp); fireballs.push({ sp, mat, life: 0, maxLife: 0.34, radius: 5 }); }
  const trailLines = []; const trailHist = [];
  for (let i = 0; i < 6; i += 1) { const geo = new THREE.BufferGeometry(); const arr = new Float32Array(28 * 3); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3)); const mat = new THREE.LineBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }); const line = new THREE.Line(geo, mat); line.frustumCulled = false; line.visible = false; line.renderOrder = 5; group.add(line); trailLines.push({ line, geo, mat, arr, life: 0 }); trailHist.push([]); }
  let ringIdx = 0, fbIdx = 0; const stats = { trailSpawned: 0, trailActive: 0, smokeSpawned: 0, smokeActive: 0, explosions: 0, shockwaves: 0, fireballs: 0 };
  const _v = new THREE.Vector3();
  function spawnFlame(x, y, z) { const i = fCur; fCur = (fCur + 1) % flame.count; flame.pos[i * 3] = x; flame.pos[i * 3 + 1] = y; flame.pos[i * 3 + 2] = z; trailVel[i * 3] = (Math.sin(i * 3.1) * 0.4); trailVel[i * 3 + 1] = 0.35 + (i % 3) * 0.2; trailVel[i * 3 + 2] = Math.cos(i * 2.3) * 0.4; flameLife[i] = 1.9; stats.trailSpawned += 1; }
  function spawnSmoke(x, y, z, vx = 0, vy = 0.6, vz = 0, life = 2.8) { const i = sCur; sCur = (sCur + 1) % smoke.count; smoke.pos[i * 3] = x; smoke.pos[i * 3 + 1] = y; smoke.pos[i * 3 + 2] = z; smokeVel[i * 3] = vx; smokeVel[i * 3 + 1] = vy; smokeVel[i * 3 + 2] = vz; smokeLife[i] = life; stats.smokeSpawned += 1; }
  function onExplode(ev) { const p = ev?.position; if (!p) return; stats.explosions += 1; const isMissile = String(ev.kind || '').includes('missile'); const ring = shock[ringIdx]; ringIdx = (ringIdx + 1) % shock.length; ring.mesh.position.set(p.x, p.y + 0.4, p.z); ring.life = ring.maxLife; ring.radius = isMissile ? 11 : 7.5; ring.mat.opacity = 0.55; ring.mesh.visible = true; stats.shockwaves += 1;
    const fb = fireballs[fbIdx]; fbIdx = (fbIdx + 1) % fireballs.length; fb.sp.position.set(p.x, p.y + 1.2, p.z); fb.life = fb.maxLife; fb.radius = isMissile ? 5.2 : 4.2; fb.mat.opacity = 0.95; fb.sp.visible = true; stats.fireballs += 1;
    for (let i = 0; i < 14; i += 1) { const a = (i / 14) * Math.PI * 2; spawnSmoke(p.x + Math.cos(a) * (1.5 + (i % 3)), p.y + 1.0 + (i % 4) * 0.4, p.z + Math.sin(a) * (1.5 + (i % 3)), Math.cos(a) * (1.5 + (i % 3)), 0.8 + (i % 2) * 0.6, Math.sin(a) * (1.5 + (i % 3)), 1.6 + (i % 3) * 0.2); } }
  const subscribed = typeof bus?.on === 'function'; if (subscribed) bus.on('item:explode', onExplode);
  function update(dt, time, worldRef) {
    const d = Math.min(0.05, dt || 0);
    // missile trail emission from active WeaponProjectiles missiles (existing weapon system untouched).
    const ms = worldRef?.weapons?.projectiles?.missiles || [];
    let activeMissiles = 0;
    for (let mi = 0; mi < ms.length; mi += 1) { const m = ms[mi]; if (!m?.active || !m.pos) continue; activeMissiles += 1; spawnAcc += d; if (spawnAcc >= 0.022) { spawnAcc = 0; spawnFlame(m.pos.x, m.pos.y + 0.25, m.pos.z); spawnSmoke(m.pos.x - (m.vel?.x || 0) * 0.02, m.pos.y + 0.3, m.pos.z - (m.vel?.z || 0) * 0.02, (m.vel?.x || 0) * -0.04, 0.3, (m.vel?.z || 0) * -0.04, 2.8); }
      const li = mi % trailLines.length, tl = trailLines[li], hist = trailHist[li]; hist.push([m.pos.x, m.pos.y + 0.3, m.pos.z]); if (hist.length > 28) hist.shift(); tl.life = 0.9; for (let k = 0; k < hist.length; k += 1) { tl.arr[k * 3] = hist[k][0]; tl.arr[k * 3 + 1] = hist[k][1]; tl.arr[k * 3 + 2] = hist[k][2]; } tl.geo.setDrawRange(0, hist.length); tl.geo.attributes.position.needsUpdate = true; tl.line.visible = hist.length >= 2; tl.mat.opacity = 0.9;
    }
    for (let li = 0; li < trailLines.length; li += 1) { const tl = trailLines[li]; if (tl.life > 0) { tl.life -= d; tl.mat.opacity = Math.max(0, tl.life / 0.9) * 0.9; if (tl.life <= 0) { tl.line.visible = false; trailHist[li].length = 0; } } }
    // advance flame / smoke pools
    let fa = 0; for (let i = 0; i < flame.count; i += 1) { if (flameLife[i] <= 0) { if (flame.pos[i * 3 + 1] > -900) flame.pos[i * 3 + 1] = -1000; continue; } flameLife[i] -= d; fa += 1; flame.pos[i * 3] += trailVel[i * 3] * d; flame.pos[i * 3 + 1] += trailVel[i * 3 + 1] * d; flame.pos[i * 3 + 2] += trailVel[i * 3 + 2] * d; }
    let sa = 0; const wind = worldRef?.openWorld?.wind?.state; const wx = wind?.active ? Math.cos(wind.dirRad) * 1.4 : 0, wz = wind?.active ? Math.sin(wind.dirRad) * 1.4 : 0;
    for (let i = 0; i < smoke.count; i += 1) { if (smokeLife[i] <= 0) { if (smoke.pos[i * 3 + 1] > -900) smoke.pos[i * 3 + 1] = -1000; continue; } smokeLife[i] -= d; sa += 1; smoke.pos[i * 3] += (smokeVel[i * 3] + wx) * d; smoke.pos[i * 3 + 1] += smokeVel[i * 3 + 1] * d; smoke.pos[i * 3 + 2] += (smokeVel[i * 3 + 2] + wz) * d; }
    flame.geo.attributes.position.needsUpdate = true; smoke.geo.attributes.position.needsUpdate = true; stats.trailActive = fa; stats.smokeActive = sa;
    const cam = worldRef?.cameras?.[0] || worldRef?.camera;
    for (const r of shock) { if (r.life <= 0) { if (r.mesh.visible) r.mesh.visible = false; continue; } r.life -= d; const t = clamp(1 - r.life / r.maxLife, 0, 1); const sc = 1.2 + r.radius * t; r.mesh.scale.setScalar(sc); r.mat.opacity = 0.55 * (1 - t); if (cam?.quaternion) r.mesh.quaternion.copy(cam.quaternion); if (r.life <= 0) r.mesh.visible = false; }
    for (const f of fireballs) { if (f.life <= 0) { if (f.sp.visible) f.sp.visible = false; continue; } f.life -= d; const t = clamp(1 - f.life / f.maxLife, 0, 1); f.sp.scale.setScalar(f.radius * (0.7 + 0.7 * t)); f.mat.opacity = 0.95 * (1 - t * t); if (f.life <= 0) f.sp.visible = false; }
    // expose a lightweight probe for QA: active trail particles source and newest trail point.
    const qa = worldRef?.openWorld?.fxStats; if (qa) { qa.trailActive = fa; qa.smokeActive = sa; qa.activeMissiles = activeMissiles; }
  }
  return {
    group, stats, update,
    dispose() { if (subscribed) bus.off?.('item:explode', onExplode); for (const pl of [flame, smoke]) { scene.remove(pl.points); pl.geo.dispose(); pl.mat.dispose(); } for (const tl of trailLines) { tl.geo.dispose(); tl.mat.dispose(); } for (const r of shock) r.mat.dispose(); for (const f of fireballs) f.mat.dispose(); ringGeo.dispose(); fireballTex.dispose(); texFlame.dispose(); texSmoke.dispose(); scene.remove(group); },
  };
}
