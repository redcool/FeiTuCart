// T-CART-20261231-002 Wave 14: Track #11 deterministic sandstorm wind, 2400 wind-sand points, 800-pool 4-wheel dust + landing rings (P2-27).
import * as THREE from 'three';
import { heightAt, zoneAt, surfaceFactors } from './OpenWorldSandCanyonTerrain.js';

const DEG = Math.PI / 180; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function sandTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  gr.addColorStop(0, 'rgba(255,224,170,0.95)'); gr.addColorStop(0.5, 'rgba(214,170,110,0.55)'); gr.addColorStop(1, 'rgba(200,160,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
export class SandstormWindSystem {
  constructor({ level, scene, track = null, seed = null } = {}) {
    this.level = level; this.scene = scene; this.track = track; this.seed = Number(seed ?? level?.seed ?? 15801) >>> 0;
    const w = level?.features?.weather || {};
    this.cfg = { firstGustDelayS: w.firstGustDelayS ?? 12, gustIntervalS: w.gustIntervalS || [18, 28], gustDurationS: w.gustDurationS || [6, 9], windDirDeg: w.windDirDeg ?? 78, windDirJitterDeg: w.windDirJitterDeg ?? 18, windSpeedMps: w.windSpeedMps || [8, 13], fogNearGust: 40, fogFarGust: 130, fogRampS: 1.5 };
    this.baseFogNear = 110; this.baseFogFar = 300; this.baseFogColor = new THREE.Color('#c99a66'); this.gustFogColor = new THREE.Color('#b58b5c');
    this.elapsed = 0; this.randomJitter = 0;
    this.state = { phase: 'calm', speed: 0, dirDeg: this.cfg.windDirDeg, dirRad: this.cfg.windDirDeg * DEG, strength: 0, remaining: 0, nextGustIn: this.cfg.firstGustDelayS, warning: false, active: false, fogNear: this.baseFogNear, fogFar: this.baseFogFar, elapsed: 0 };
    this.schedule = this._buildSchedule(8); this._buildParticles(); this._buildDust(); this._out = new Map(); this._prevPhase = 'calm';
    this.stats = { particlesActive: 0, dustActive: 0, dustEmitted: 0, dustPerKart: {}, dustRate: 0, dustPool: 800, windPool: 2400, landingRings: 0, ringEmitted: 0, gusts: 0, resets: 0, sidePushProbes: 0 };
  }
  _buildSchedule(count) {
    const rng = mulberry32((this.seed ^ 0x9e3779b9) >>> 0); const list = []; let cursor = this.cfg.firstGustDelayS;
    for (let i = 0; i < count; i += 1) {
      const dur = this.cfg.gustDurationS[0] + rng() * (this.cfg.gustDurationS[1] - this.cfg.gustDurationS[0]);
      const period = this.cfg.gustIntervalS[0] + rng() * (this.cfg.gustIntervalS[1] - this.cfg.gustIntervalS[0]); const gap = Math.max(0, period - dur);
      const dir = this.cfg.windDirDeg + (rng() * 2 - 1) * this.cfg.windDirJitterDeg; const speed = this.cfg.windSpeedMps[0] + rng() * (this.cfg.windSpeedMps[1] - this.cfg.windSpeedMps[0]); const jitter = rng();
      list.push({ start: cursor, end: cursor + dur, duration: dur, dirDeg: dir, speed, jitter }); cursor += dur + gap;
    }
    return list;
  }
  _buildParticles() {
    const count = 2400; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3), col = new Float32Array(count * 3); const rng = mulberry32((this.seed + 77) >>> 0);
    for (let i = 0; i < count; i += 1) { pos[i * 3] = (rng() - 0.5) * 220; pos[i * 3 + 1] = 0.6 + rng() * 26; pos[i * 3 + 2] = (rng() - 0.5) * 220; const s = 0.75 + rng() * 0.25; col[i * 3] = 0.85 * s; col[i * 3 + 1] = 0.67 * s; col[i * 3 + 2] = 0.42 * s; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const tex = sandTexture(); const mat = new THREE.PointsMaterial({ size: 2.5, map: tex, transparent: true, opacity: 0.0, depthWrite: false, vertexColors: true, sizeAttenuation: true });
    const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.name = 'openworld-wind-sand'; this.scene?.add(points); this.windPoints = points; this.windGeo = geo; this.windMat = mat; this.windTex = tex; this.windCount = count;
  }
  _buildDust() {
    this.dustCount = 800; this.dustPositions = new Float32Array(this.dustCount * 3); for (let i = 0; i < this.dustCount; i += 1) { this.dustPositions[i * 3 + 1] = -100; }
    this.dustVel = new Float32Array(this.dustCount * 3); this.dustLife = new Float32Array(this.dustCount); this.dustMaxLife = new Float32Array(this.dustCount).fill(1); this.dustCursor = 0; this.dustAcc = new Map(); this._wheelCycle = new Map(); this.dustActive = 0;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3)); const mat = new THREE.PointsMaterial({ size: 2.2, map: this.windTex, transparent: true, opacity: 0.72, depthWrite: false, color: 0xc8a36a, sizeAttenuation: true });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.name = 'openworld-wheel-dust'; this.scene?.add(pts); this.dustGeo = geo; this.dustMat = mat; this.dustPoints = pts;
  }
  _evaluate(elapsed) {
    let g = null; for (const s of this.schedule) if (elapsed >= s.start - 3 && elapsed <= s.end) { g = s; break; }
    if (!g) { const next = this.schedule.find((s) => s.start > elapsed); this.state.phase = next && next.start - elapsed <= 2 ? 'warn' : 'calm'; this.state.speed = 0; this.state.strength = 0; this.state.active = false; this.state.warning = this.state.phase === 'warn'; this.state.remaining = 0; this.state.nextGustIn = next ? Math.max(0, next.start - elapsed) : 0; this.state.dirDeg = this.cfg.windDirDeg; return this.state; }
    const local = elapsed - g.start, dur = g.duration; let ramp = 1; if (local < 1.2) ramp = clamp(local / 1.2, 0, 1); else if (local > dur - 1.5) ramp = clamp((dur - local) / 1.5, 0, 1);
    const active = local >= 0 && local <= dur; this.state.phase = active ? 'gust' : 'warn'; this.state.speed = g.speed * ramp; this.state.dirDeg = g.dirDeg; this.state.strength = ramp; this.state.active = active && ramp > 0.02; this.state.warning = local < 0 || local > dur - 2; this.state.remaining = active ? Math.max(0, dur - local) : 0; this.state.nextGustIn = local < 0 ? Math.max(0, -local) : 0; return this.state;
  }
  resetClock() { this.elapsed = 0; this.state.phase = 'calm'; this.state.nextGustIn = this.cfg.firstGustDelayS; this.state.remaining = 0; }
  update(dt, time, world) {
    const race = world?.race; const running = race && (race.phase === 'racing' || race.phase === 'done'); this.elapsed = running ? race.raceTime : 0; const st = this._evaluate(this.elapsed); st.dirRad = st.dirDeg * DEG; st.elapsed = this.elapsed;
    if (this._prevPhase !== st.phase && st.phase === 'gust') this.stats.gusts += 1; this._prevPhase = st.phase;
    const gf = st.phase === 'gust' ? clamp(st.strength, 0, 1) : 0;
    if (this.scene?.fog) { const targetNear = this.baseFogNear + (this.cfg.fogNearGust - this.baseFogNear) * gf, targetFar = this.baseFogFar + (this.cfg.fogFarGust - this.baseFogFar) * gf; this.scene.fog.near += (targetNear - this.scene.fog.near) * Math.min(1, dt * 2.5); this.scene.fog.far += (targetFar - this.scene.fog.far) * Math.min(1, dt * 2.5); this.scene.fog.color.copy(this.baseFogColor).lerp(this.gustFogColor, gf * 0.75); st.fogNear = this.scene.fog.near; st.fogFar = this.scene.fog.far; }
    if (this.track?.sun) this.track.sun.intensity = 2.6 - 0.55 * gf; if (this.track?.hemi) this.track.hemi.intensity = 0.68 - 0.12 * gf;
    this._applyForces(dt, world, st, gf); this._updateParticles(dt, world, st, gf); this._updateDust(dt, world, st, gf);
  }
  _applyForces(dt, world, st, gf) {
    const karts = world?.karts || []; const player = world?.player; const windX = Math.cos(st.dirRad) * st.speed, windZ = Math.sin(st.dirRad) * st.speed; const lim = 720;
    for (const k of karts) {
      if (!k || !k.position || k.finished) continue;
      const info = this.track?.getSurfaceInfo?.(k.position, k.trackT) || null; const zone = info?.zone || zoneAt(k.position.x, k.position.z); const f = surfaceFactors(zone); k.owSurface = f; k.owZone = zone;
      const fx = Math.sin(k.heading || 0), fz = Math.cos(k.heading || 0); const rx = fz, rz = -fx; const along = windX * fx + windZ * fz, cross = windX * rx + windZ * rz; const airborne = !!k.airborne || (k.position.y > heightAt(k.position.x, k.position.z) + 0.6);
      k.owAirborne = airborne; const kz = airborne ? 0.15 : f.k; const sideA = st.active ? kz * st.speed * Math.sign(cross) * Math.min(1, Math.abs(cross) / Math.max(0.001, st.speed)) : 0;
      if (st.active && k.velocity && Number.isFinite(sideA)) { k.velocity.x += rx * sideA * dt; k.velocity.z += rz * sideA * dt; if (k === player) this.stats.sidePushProbes += 1; }
      k.owWindSpeedFactor = 1 + clamp(along * 0.0035, -0.05, 0.05);
      const outX = Math.abs(k.position.x) > lim, outZ = Math.abs(k.position.z) > lim;
      if (outX || outZ) { const dx = -k.position.x, dz = -k.position.z, l = Math.hypot(dx, dz) || 1; k.velocity.x += (dx / l) * 14 * dt; k.velocity.z += (dz / l) * 14 * dt; const t = (this._out.get(k) || 0) + dt; this._out.set(k, t); if (t > 5) { this._resetKart(k, world); this._out.set(k, 0); this.stats.resets += 1; } } else if (this._out.has(k)) this._out.set(k, 0);
      const ground = heightAt(k.position.x, k.position.z); if (!Number.isFinite(k.position.y) || k.position.y < ground - 0.2) k.position.y = ground + 0.35;
    }
  }
  _resetKart(k) { const track = this.track; if (!track) return; const r = track.project?.(k.position.x, k.position.z, k.trackT) || { t: 0 }; const p = track.getPointAt(r.t); k.position.set(p.x, heightAt(p.x, p.z) + 0.4, p.z); k.velocity?.set?.(0, 0, 0); k.speed = 0; k.invulnTimer = Math.max(k.invulnTimer || 0, 2); k.airborne = false; }
  _updateParticles(dt, world, st, gf) {
    const player = world?.player; const cx = player?.position?.x || 0, cz = player?.position?.z || 0; const pos = this.windGeo.attributes.position; const arr = pos.array; const windX = Math.cos(st.dirRad), windZ = Math.sin(st.dirRad); const spd = 8 + st.speed * 2.8;
    const activeRatio = st.active ? 0.35 + 0.65 * gf : (st.phase === 'warn' ? 0.16 : 0.07); const activeCount = Math.floor(this.windCount * activeRatio);
    for (let i = 0; i < activeCount; i += 1) { let x = arr[i * 3], y = arr[i * 3 + 1], z = arr[i * 3 + 2]; x += windX * spd * dt; z += windZ * spd * dt; y += Math.sin(((i % 7) * 0.7 + this.elapsed * 1.3)) * 0.25 * dt; const dx = x - cx, dz = z - cz; if (dx * dx + dz * dz > 120 * 120) { x = cx + (dx > 0 ? -120 : 120) * (0.2 + ((i * 37) % 100) / 125); z = cz + (dz > 0 ? -120 : 120) * (0.2 + ((i * 53) % 100) / 125); y = heightAt(x, z) + 1.5 + ((i * 17) % 20); } arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z; }
    for (let i = activeCount; i < this.windCount; i += 1) { arr[i * 3 + 1] = -100; }
    pos.needsUpdate = true; this.windMat.opacity = st.active ? 0.42 + 0.4 * gf : (st.phase === 'warn' ? 0.26 : 0.12); this.stats.particlesActive = activeCount;
  }
  _spawnDust(x, y, z, vx, vy, vz, life, maxLife) {
    const i = this.dustCursor; this.dustCursor = (this.dustCursor + 1) % this.dustCount; const p = this.dustPositions, v = this.dustVel;
    p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; v[i * 3] = vx; v[i * 3 + 1] = vy; v[i * 3 + 2] = vz; this.dustLife[i] = life; this.dustMaxLife[i] = maxLife || life;
  }
  _updateDust(dt, world, st, gf) {
    const rng = mulberry32((this.seed + Math.floor(this.elapsed * 17)) >>> 0); const windX = Math.cos(st.dirRad) * st.speed, windZ = Math.sin(st.dirRad) * st.speed; const gust = st.active ? 1 : 0;
    for (const k of world?.karts || []) {
      if (!k || !k.position || k.finished) continue; const key = k.index ?? 0; const vx = k.velocity?.x || 0, vz = k.velocity?.z || 0; const speed = Math.hypot(vx, vz); const fx = Math.sin(k.heading || 0), fz = Math.cos(k.heading || 0), rx = fz, rz = -fx;
      const fwd = vx * fx + vz * fz, lat = vx * rx + vz * rz; const slip = Math.atan2(lat, Math.max(1, Math.abs(fwd))); k.owSlipAngle = slip; const slipDeg = Math.abs(slip) * 180 / Math.PI;
      const zone = k.owZone || zoneAt(k.position.x, k.position.z); const soft = zone === 'dunes_east' || zone === 'west_dunes' || zone === 'dune'; const zoneMul = soft ? 1 : 0.42;
      if (k.airborne || speed < 6) { this.dustAcc.set(key, 0); continue; }
      let rate = (8 + Math.min(4, Math.max(0, (speed - 6) / 6) * 4) + (slipDeg >= 20 ? Math.min(8, 8 + (slipDeg - 20) * 0.1) : 0)) * zoneMul; rate = Math.min(20, rate); this.stats.dustRate = rate;
      let acc = this.dustAcc.get(key) || 0; acc += dt * rate; const n = Math.min(5, Math.floor(acc)); this.dustAcc.set(key, acc - n);
      if (n > 0) {
        let wc = this._wheelCycle.get(key) || 0; const spread = slipDeg >= 20 ? 0.65 : 0.28;
        for (let j = 0; j < n; j += 1) { const w = wc % 4; wc += 1; const ox = (w === 0 || w === 2 ? -0.95 : 0.95), oz = (w < 2 ? 1.35 : -1.35); const wx = k.position.x + rx * ox + fx * oz, wz = k.position.z + rz * ox + fz * oz; const gy = heightAt(wx, wz); const by = Math.min(gy + 1.15, (Number.isFinite(k.position.y) ? k.position.y : gy) + 0.25 + rng() * 0.25);
          const back = (0.8 + rng() * 1.6) * (slipDeg >= 20 ? 1.3 : 1); const side = (rng() - 0.5) * (2.2 + spread * 4); const dvx = -fx * back + rx * side, dvz = -fz * back + rz * side; const life = 0.6 + rng() * 0.5;
          this._spawnDust(wx, by, wz, dvx + windX * 0.12 * gust, 0.35 + rng() * 0.45, dvz + windZ * 0.12 * gust, life, life); this.stats.dustEmitted += 1; this.stats.dustPerKart[key] = (this.stats.dustPerKart[key] || 0) + 1; }
        this._wheelCycle.set(key, wc);
      }
    }
    // physics: short-lived warm dust particles, ground-hugging <=1.2m, wind biased during gusts.
    const p = this.dustPositions, v = this.dustVel; let active = 0;
    for (let i = 0; i < this.dustCount; i += 1) { if (this.dustLife[i] <= 0) { if (p[i * 3 + 1] > -900) p[i * 3 + 1] = -100; continue; } this.dustLife[i] -= dt; if (this.dustLife[i] <= 0) { p[i * 3 + 1] = -100; continue; } active += 1; v[i * 3] += windX * 0.35 * gust * dt; v[i * 3 + 2] += windZ * 0.35 * gust * dt; v[i * 3 + 1] = Math.max(0.1, v[i * 3 + 1] - 0.3 * dt); p[i * 3] += v[i * 3] * dt; p[i * 3 + 1] += v[i * 3 + 1] * dt; p[i * 3 + 2] += v[i * 3 + 2] * dt; const g = heightAt(p[i * 3], p[i * 3 + 2]); if (p[i * 3 + 1] > g + 1.25) p[i * 3 + 1] = g + 1.25; if (p[i * 3 + 1] < g + 0.05) p[i * 3 + 1] = g + 0.05; }
    this.dustGeo.attributes.position.needsUpdate = true; this.dustActive = active; this.stats.dustActive = active;
  }
  emitLandingRing(k, impact = 8) {
    if (!k?.position) return 0; const gy = heightAt(k.position.x, k.position.z); const count = Math.min(24, Math.max(8, Math.round(10 + (impact || 0) * 0.7))); const seed = (k.index || 0) * 31 + 7;
    for (let i = 0; i < count; i += 1) { const a = (i / count) * Math.PI * 2 + seed * 0.01; const r = 1.5 + (i % 3) * 0.25; const life = 0.4; this._spawnDust(k.position.x + Math.cos(a) * r, gy + 0.15, k.position.z + Math.sin(a) * r, Math.cos(a) * (4.5 + (i % 4)), 0.5 + (i % 3) * 0.25, Math.sin(a) * (4.5 + (i % 4)), life, life); }
    this.stats.landingRings += 1; this.stats.ringEmitted += count; this.stats.dustEmitted += count; return count;
  }
  forceGustForTest(strength = 1) { const g = this.schedule[0]; if (g) { this.elapsed = g.start + 1.3; this.state = { phase: 'gust', speed: g.speed * strength, dirDeg: g.dirDeg, dirRad: g.dirDeg * DEG, strength, remaining: g.duration - 1.3, nextGustIn: 0, warning: false, active: true, fogNear: this.cfg.fogNearGust, fogFar: this.cfg.fogFarGust, elapsed: this.elapsed }; } return this.state; }
  dispose() { this.scene?.remove(this.windPoints); this.scene?.remove(this.dustPoints); this.windGeo?.dispose(); this.windMat?.dispose(); this.windTex?.dispose(); this.dustGeo?.dispose(); this.dustMat?.dispose(); }
}
