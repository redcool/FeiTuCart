// T-CART-20261230-002: Track #11 dynamic sandstorm wind cycle (deterministic seed 15801), side push, fog/atmosphere, particles.
import * as THREE from 'three';
import { heightAt, zoneAt, surfaceFactors } from './OpenWorldSandCanyonTerrain.js';

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function sandTexture() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,224,170,0.95)'); gr.addColorStop(0.5, 'rgba(214,160,96,0.55)'); gr.addColorStop(1, 'rgba(180,120,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t; }
export class SandstormWindSystem {
  constructor({ level, scene, track = null, seed = null } = {}) {
    this.level = level; this.scene = scene; this.track = track; this.seed = Number(seed ?? level?.seed ?? 15801) >>> 0; this.rng = mulberry32(this.seed);
    const w = level?.features?.weather || {};
    this.cfg = { firstGustDelayS: w.firstGustDelayS ?? 12, gustIntervalS: w.gustIntervalS || [18, 28], gustDurationS: w.gustDurationS || [6, 9], windDirDeg: w.windDirDeg ?? 78, windDirJitterDeg: w.windDirJitterDeg ?? 18, windSpeedMps: w.windSpeedMps || [8, 13], fogNearGust: w.fogNearGust ?? 40, fogFarGust: w.fogFarGust ?? 130 };
    this.baseFogNear = Number(level?.palette?.fogNear) || 110; this.baseFogFar = Number(level?.palette?.fogFar) || 300;
    this.baseFogColor = new THREE.Color(level?.palette?.sky || '#b3653f'); this.gustFogColor = new THREE.Color('#c98a58');
    this.elapsed = 0; this.randomJitter = 0; this.state = { phase: 'calm', speed: 0, dirDeg: this.cfg.windDirDeg, dirRad: this.cfg.windDirDeg * DEG, strength: 0, remaining: 0, nextGustIn: this.cfg.firstGustDelayS, warning: false, active: false, fogNear: this.baseFogNear, fogFar: this.baseFogFar, elapsed: 0 };
    this.schedule = this._buildSchedule(8);
    this._buildParticles();
    this._out = new Map();
    this.stats = { particlesActive: 0, dustActive: 0, gusts: 0, resets: 0, sidePushProbes: 0 };
    this._prevPhase = 'calm';
  }
  _buildSchedule(count) {
    const rng = mulberry32((this.seed ^ 0x9e3779b9) >>> 0); const list = []; let cursor = this.cfg.firstGustDelayS;
    for (let i = 0; i < count; i += 1) {
      const dur = this.cfg.gustDurationS[0] + rng() * (this.cfg.gustDurationS[1] - this.cfg.gustDurationS[0]);
      const period = this.cfg.gustIntervalS[0] + rng() * (this.cfg.gustIntervalS[1] - this.cfg.gustIntervalS[0]);
      const gap = Math.max(0, period - dur);
      const dir = this.cfg.windDirDeg + (rng() * 2 - 1) * this.cfg.windDirJitterDeg;
      const speed = this.cfg.windSpeedMps[0] + rng() * (this.cfg.windSpeedMps[1] - this.cfg.windSpeedMps[0]);
      const jitter = rng();
      list.push({ start: cursor, end: cursor + dur, duration: dur, dirDeg: dir, speed, jitter }); cursor += dur + gap;
    }
    return list;
  }
  _buildParticles() {
    const count = 2400; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const rng = mulberry32((this.seed + 77) >>> 0);
    for (let i = 0; i < count; i += 1) { pos[i * 3] = (rng() - 0.5) * 220; pos[i * 3 + 1] = 0.6 + rng() * 26; pos[i * 3 + 2] = (rng() - 0.5) * 220; const s = 0.75 + rng() * 0.25; col[i * 3] = 0.85 * s; col[i * 3 + 1] = 0.67 * s; col[i * 3 + 2] = 0.42 * s; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const tex = sandTexture(); const mat = new THREE.PointsMaterial({ size: 2.5, map: tex, transparent: true, opacity: 0.0, depthWrite: false, vertexColors: true, sizeAttenuation: true });
    const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.name = 'openworld-wind-sand'; this.scene?.add(points); this.windPoints = points; this.windGeo = geo; this.windMat = mat; this.windTex = tex; this.windCount = count;
    const dustCount = 800; const dgeo = new THREE.BufferGeometry(); const dpos = new Float32Array(dustCount * 3); for (let i = 0; i < dustCount; i += 1) { dpos[i * 3] = 0; dpos[i * 3 + 1] = -100; dpos[i * 3 + 2] = 0; }
    dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); const dmat = new THREE.PointsMaterial({ size: 1.9, map: tex, transparent: true, opacity: 0.62, depthWrite: false, color: 0xc8a36a }); const dp = new THREE.Points(dgeo, dmat); dp.frustumCulled = false; dp.name = 'openworld-dust-trail'; this.scene?.add(dp); this.dustPoints = dp; this.dustGeo = dgeo; this.dustMat = dmat; this.dustCount = dustCount; this.dustCursor = 0; this.dustAcc = new Map();
  }
  _evaluate(elapsed) {
    let g = null; for (const s of this.schedule) if (elapsed >= s.start - 3 && elapsed <= s.end) { g = s; break; }
    if (!g) { const next = this.schedule.find((s) => s.start > elapsed); this.state.phase = next && next.start - elapsed <= 2 ? 'warn' : 'calm'; this.state.speed = 0; this.state.strength = 0; this.state.active = false; this.state.warning = this.state.phase === 'warn'; this.state.nextGustIn = next ? Math.max(0, next.start - elapsed) : 999; this.state.remaining = 0; this.state.dirDeg = next ? next.dirDeg : this.cfg.windDirDeg; return this.state; }
    const local = elapsed - g.start; const dur = g.duration; let ramp = 1;
    if (local < 1.2) ramp = clamp(local / 1.2, 0, 1); else if (local > dur - 1.5) ramp = clamp((dur - local) / 1.5, 0, 1);
    const active = local >= 0 && local <= dur; this.state.phase = active ? 'gust' : 'warn'; this.state.speed = g.speed * ramp; this.state.dirDeg = g.dirDeg; this.state.strength = ramp; this.state.active = active && ramp > 0.02; this.state.warning = local < 0 || local > dur - 2; this.state.remaining = Math.max(0, dur - local); this.state.nextGustIn = Math.max(0, g.start - elapsed); this.randomJitter = g.jitter; return this.state;
  }
  resetClock() { this.elapsed = 0; this.state.phase = 'calm'; this.state.nextGustIn = this.cfg.firstGustDelayS; this.state.remaining = 0; }
  update(dt, time, world) {
    const race = world?.race; const running = race && (race.phase === 'racing' || race.phase === 'done'); this.elapsed = running ? race.raceTime : 0;
    const st = this._evaluate(this.elapsed); st.dirRad = st.dirDeg * DEG; st.elapsed = this.elapsed;
    if (this._prevPhase !== st.phase && st.phase === 'gust') this.stats.gusts += 1; this._prevPhase = st.phase;
    // fog/atmosphere linked to gust strength
    const gf = st.phase === 'gust' ? clamp(st.strength, 0, 1) : 0;
    if (this.scene?.fog) { const targetNear = this.baseFogNear + (this.cfg.fogNearGust - this.baseFogNear) * gf; const targetFar = this.baseFogFar + (this.cfg.fogFarGust - this.baseFogFar) * gf; this.scene.fog.near += (targetNear - this.scene.fog.near) * Math.min(1, dt * 2.5); this.scene.fog.far += (targetFar - this.scene.fog.far) * Math.min(1, dt * 2.5); this.scene.fog.color.copy(this.baseFogColor).lerp(this.gustFogColor, gf * 0.75); st.fogNear = this.scene.fog.near; st.fogFar = this.scene.fog.far; }
    if (this.track?.sun) this.track.sun.intensity = 1.55 - 0.5 * gf; if (this.track?.hemi) this.track.hemi.intensity = 1.15 - 0.18 * gf;
    this._applyForces(dt, world, st, gf);
    this._updateParticles(dt, world, st, gf);
  }
  _applyForces(dt, world, st, gf) {
    const karts = world?.karts || []; const player = world?.player; const windX = Math.cos(st.dirRad) * st.speed, windZ = Math.sin(st.dirRad) * st.speed; const lim = 720;
    for (const k of karts) {
      if (!k || !k.position || k.finished) continue;
      const info = this.track?.getSurfaceInfo?.(k.position, k.trackT) || null; const zone = info?.zone || zoneAt(k.position.x, k.position.z); const f = surfaceFactors(zone);
      k.owSurface = f; k.owZone = zone;
      const fx = Math.sin(k.heading || 0), fz = Math.cos(k.heading || 0); const rx = fz, rz = -fx;
      const along = windX * fx + windZ * fz; const cross = windX * rx + windZ * rz; const airborne = !!k.airborne || (k.position.y > heightAt(k.position.x, k.position.z) + 0.6);
      k.owAirborne = airborne; const kz = airborne ? 0.15 : f.k;
      const sideA = st.active ? kz * st.speed * Math.sign(cross) * Math.min(1, Math.abs(cross) / Math.max(0.001, st.speed)) : 0;
      if (st.active && k.velocity && Number.isFinite(sideA)) { k.velocity.x += rx * sideA * dt; k.velocity.z += rz * sideA * dt; if (k === player) this.stats.sidePushProbes += 1; }
      k.owWindSpeedFactor = 1 + clamp(along * 0.0035, -0.05, 0.05);
      // soft boundary push & auto-reset after 5s outside core
      const outX = Math.abs(k.position.x) > lim, outZ = Math.abs(k.position.z) > lim;
      if (outX || outZ) { const dx = -k.position.x, dz = -k.position.z, l = Math.hypot(dx, dz) || 1; k.velocity.x += (dx / l) * 14 * dt; k.velocity.z += (dz / l) * 14 * dt; const t = (this._out.get(k) || 0) + dt; this._out.set(k, t); if (t > 5) { this._resetKart(k, world); this._out.set(k, 0); this.stats.resets += 1; } } else if (this._out.has(k)) this._out.set(k, 0);
      const ground = heightAt(k.position.x, k.position.z); if (!Number.isFinite(k.position.y) || k.position.y < ground - 0.2) k.position.y = ground + 0.35;
    }
  }
  _resetKart(k, world) {
    const track = this.track; if (!track) return; const r = track.project?.(k.position.x, k.position.z, k.trackT) || { t: 0 }; const p = track.getPointAt(r.t); k.position.set(p.x, heightAt(p.x, p.z) + 0.4, p.z); k.velocity?.set?.(0, 0, 0); k.speed = 0; k.invulnTimer = Math.max(k.invulnTimer || 0, 2); k.airborne = false;
  }
  _updateParticles(dt, world, st, gf) {
    const player = world?.player; const cx = player?.position?.x || 0, cz = player?.position?.z || 0; const active = st.active || st.phase === 'warn'; const pos = this.windGeo.attributes.position; const arr = pos.array; const windX = Math.cos(st.dirRad), windZ = Math.sin(st.dirRad); const spd = 8 + st.speed * 2.8;
    const activeRatio = st.active ? 0.35 + 0.65 * gf : (st.phase === 'warn' ? 0.16 : 0.07); const activeCount = Math.floor(this.windCount * activeRatio);
    for (let i = 0; i < activeCount; i += 1) { let x = arr[i * 3], y = arr[i * 3 + 1], z = arr[i * 3 + 2]; x += windX * spd * dt; z += windZ * spd * dt; y += Math.sin(time3(i, this.elapsed)) * 0.25 * dt; const dx = x - cx, dz = z - cz; if (dx * dx + dz * dz > 120 * 120) { x = cx + (dx > 0 ? -120 : 120) * (0.2 + ((i * 37) % 100) / 125); z = cz + (dz > 0 ? -120 : 120) * (0.2 + ((i * 53) % 100) / 125); y = heightAt(x, z) + 1.5 + ((i * 17) % 20); } arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z; }
    for (let i = activeCount; i < this.windCount; i += 1) { arr[i * 3 + 1] = -100; }
    pos.needsUpdate = true; this.windMat.opacity = st.active ? 0.42 + 0.4 * gf : (st.phase === 'warn' ? 0.26 : 0.12); this.stats.particlesActive = activeCount;
    // dust trail: only soft-sand karts at speed > 6, <=20/s per kart, pool 800
    const dpos = this.dustGeo.attributes.position; const darr = dpos.array; const rng = mulberry32((this.seed + Math.floor(this.elapsed * 8)) >>> 0);
    for (const k of world?.karts || []) { if (!k || !k.position) continue; const zone = k.owZone || zoneAt(k.position.x, k.position.z); const soft = zone === 'dunes_east' || zone === 'west_dunes'; if (!soft || k.airborne || Math.abs(k.speed || 0) < 6) continue; const key = k.index ?? 0; let acc = this.dustAcc.get(key) || 0; acc += dt * 20; const n = Math.min(4, Math.floor(acc)); if (n <= 0) continue; this.dustAcc.set(key, acc - n); for (let j = 0; j < n; j += 1) { const idx = this.dustCursor++ % this.dustCount; const back = 1.2 + rng() * 1.5; darr[idx * 3] = k.position.x - Math.sin(k.heading || 0) * back + (rng() - 0.5) * 1.4; darr[idx * 3 + 1] = k.position.y + 0.5 + rng() * 1.4; darr[idx * 3 + 2] = k.position.z - Math.cos(k.heading || 0) * back + (rng() - 0.5) * 1.4; } }
    dpos.needsUpdate = true; this.stats.dustActive = Array.from(this.dustAcc.values()).reduce((a, b) => a + b, 0) > 0 ? this.dustCount : 0;
  }
  forceGustForTest(strength = 1) { const g = this.schedule[0]; if (g) { this.elapsed = g.start + 1.3; this.state = { phase: 'gust', speed: g.speed * strength, dirDeg: g.dirDeg, dirRad: g.dirDeg * DEG, strength, remaining: g.duration - 1.3, nextGustIn: 0, warning: false, active: true, fogNear: this.cfg.fogNearGust, fogFar: this.cfg.fogFarGust, elapsed: this.elapsed }; } return this.state; }
  dispose() { this.scene?.remove(this.windPoints); this.scene?.remove(this.dustPoints); this.windGeo?.dispose(); this.windMat?.dispose(); this.windTex?.dispose(); this.dustGeo?.dispose(); this.dustMat?.dispose(); }
}
function time3(i, t) { return ((i % 7) * 0.7 + t * 1.3); }
