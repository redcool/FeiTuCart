// DeathRaceHazards — Decision 108 Wave 4: destructible scrap crate stacks (lap-reset) + periodic flame oil-pipe traps.
// Everything is pooled InstancedMesh + the existing pooled Effects chunks/smoke/sparks; no per-frame geometry allocation.
import * as THREE from 'three';
import { bus } from '../events.js';

const CRATE_T = [0.07, 0.16, 0.27, 0.38, 0.50, 0.62, 0.75, 0.88];
const TRAP_T = [0.30, 0.59, 0.86];
const TRAP_SIDE = [1, -1, 1];
const TRAP_PERIOD = 5.5, TRAP_WARN = 3.0, TRAP_FLAME = 2.5;
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const ease = (x) => x * x * (3 - 2 * x);

export class DeathRaceHazards {
  constructor({ scene, track, karts = [], players = [], upgrades = null, effects = null, sparkBurst = null } = {}) {
    this.scene = scene; this.track = track; this.karts = karts; this.players = players; this.upgrades = upgrades; this.effects = effects; this.sparkBurst = sparkBurst;
    this.time = 0; this.lastReset = -99; this.stats = { crateBroken: 0, crateScrap: 0, resets: 0, trapHits: 0, trapFlames: 0, trapSmokePuffs: 0 };
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._e = new THREE.Euler(); this._c = new THREE.Color();
    // Charred timber / rusted iron debris + soot smoke (replaces the pale Wave-4 dust & large beige blocks).
    this.wood = new THREE.Color(0x4b3422); this.woodDark = new THREE.Color(0x2d2017); this.rust = new THREE.Color(0x5a3324);
    this.smokeA = new THREE.Color(0x1c1916); this.smokeB = new THREE.Color(0x0f0d0b);
    this._unsubs = [];
    this._unsubs.push(bus.on('item:explode', (d) => this._explodeAt(d.position, d.radius || 3)));
    this._unsubs.push(bus.on('race:lap', () => this._lapReset()));
    this._buildCrates(); this._buildTraps();
  }

  _frameAt(t) {
    const pt = this.track.getPointAt(t), tan = this.track.getTangentAt(t), info = this.track.getSurfaceInfo(pt, t) || {};
    return { x: pt.x, z: pt.z, y: info.height ?? pt.y ?? 0, tx: tan.x, tz: tan.z, rx: tan.z, rz: -tan.x, yaw: Math.atan2(tan.x, tan.z) };
  }

  _buildCrates() {
    const half = (this.track.roadWidth || 16) / 2;
    this.crates = []; this.crateEntries = [];
    CRATE_T.forEach((t, ci) => {
      const side = ci % 2 === 0 ? -1 : 1, lat = side * (half - 2.7), f = this._frameAt(t);
      const cx = f.x + f.rx * lat, cz = f.z + f.rz * lat;
      const cluster = { index: ci, t, side, lat, x: cx, y: f.y, z: cz, yaw: f.yaw + (ci % 3 - 1) * 0.18, radius: 2.15, active: true, parts: [] };
      const parts = [{ kind: 'crate', ox: -0.62 * side, oz: 0.18, oy: 0.62, sy: 1.18, yaw: 0.12 }, { kind: 'crate', ox: 0.48 * side, oz: -0.5, oy: 0.62, sy: 1.18, yaw: -0.22 }, { kind: 'barrel', ox: 0.52 * side, oz: 0.52, oy: 0.6, sy: 1.2, yaw: 0 }];
      parts.forEach((p) => { const entry = this.crateEntries.length; cluster.parts.push({ ...p, entry }); this.crateEntries.push({ cluster, part: p }); });
      this.crates.push(cluster);
    });
    const crateCount = this.crateEntries.filter((e) => e.part.kind === 'crate').length, barrelCount = this.crateEntries.length - crateCount;
    this.crateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.05 });
    this.barrelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.35 });
    this.crateMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.12, 1.12, 1.12), this.crateMat, Math.max(1, crateCount));
    this.barrelMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.46, 0.5, 1.1, 10), this.barrelMat, Math.max(1, barrelCount));
    this.crateMesh.name = 'wave4-crates'; this.barrelMesh.name = 'wave4-barrels';
    this.crateMesh.castShadow = this.barrelMesh.castShadow = true; this.crateMesh.receiveShadow = this.barrelMesh.receiveShadow = true;
    this.crateMesh.frustumCulled = this.barrelMesh.frustumCulled = false;
    let ci = 0, bi = 0;
    for (const e of this.crateEntries) {
      const p = e.part, cl = e.cluster;
      const target = p.kind === 'crate' ? this.crateMesh : this.barrelMesh, idx = p.kind === 'crate' ? ci++ : bi++;
      const rx = Math.cos(cl.yaw), rz = -Math.sin(cl.yaw);
      const x = cl.x + rz * p.ox + rx * p.oz, z = cl.z + rx * p.ox + rz * p.oz;
      this._p.set(x, cl.y + p.oy, z); this._e.set(0, cl.yaw + p.yaw, 0); this._q.setFromEuler(this._e); this._s.setScalar(1);
      this._m4.compose(this._p, this._q, this._s); target.setMatrixAt(idx, this._m4);
      if (p.kind === 'crate') target.setColorAt(idx, this._c.setHex((e.entry % 2 ? 0x7b5b2d : 0x674c27))); else target.setColorAt(idx, this._c.setHex(0x5c2f23));
      e.mesh = target; e.idx = idx; e.x = x; e.y = cl.y + p.oy; e.z = z;
    }
    this.crateMesh.instanceMatrix.needsUpdate = true; this.barrelMesh.instanceMatrix.needsUpdate = true;
    if (this.crateMesh.instanceColor) this.crateMesh.instanceColor.needsUpdate = true; if (this.barrelMesh.instanceColor) this.barrelMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.crateMesh, this.barrelMesh);
  }

  _buildTraps() {
    const half = (this.track.roadWidth || 16) / 2;
    this.traps = [];
    TRAP_T.forEach((t, i) => {
      const f = this._frameAt(t), lat = TRAP_SIDE[i] * (half - 3.5), x = f.x + f.rx * lat, z = f.z + f.rz * lat;
      this.traps.push({ index: i, t, side: TRAP_SIDE[i], lat, x, y: f.y, z, radius: 2.2, timer: (i * 2.2) % TRAP_PERIOD, state: 'warning', flames: 0, hits: 0, smokeAcc: 0 });
    });
    this.ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
    this.flameMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.84, depthWrite: false, side: THREE.DoubleSide });
    const ringGeo = new THREE.RingGeometry(1.15, 2.05, 28); ringGeo.rotateX(-Math.PI / 2);
    this.ringMesh = new THREE.InstancedMesh(ringGeo, this.ringMat, this.traps.length);
    // Double-layer cone: dark-red outer flame + hot gold-orange core (plus soot smoke puffs via Effects.smoke).
    this.flameMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1.02, 4.3, 9, 1, true), this.flameMat, this.traps.length);
    this.flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide });
    this.flameCoreMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.48, 3.25, 8, 1, true), this.flameCoreMat, this.traps.length);
    this.ringMesh.name = 'wave4-trap-rings'; this.flameMesh.name = 'wave4-trap-flames'; this.flameCoreMesh.name = 'wave4-trap-flame-cores'; this.ringMesh.frustumCulled = this.flameMesh.frustumCulled = this.flameCoreMesh.frustumCulled = false;
    this.ringMesh.renderOrder = 0; this.flameMesh.renderOrder = 1; this.flameCoreMesh.renderOrder = 2; // core always overdraws the dark outer cone
    for (const tr of this.traps) {
      this._p.set(tr.x, tr.y + 0.07, tr.z); this._q.identity(); this._s.setScalar(1); this._m4.compose(this._p, this._q, this._s); this.ringMesh.setMatrixAt(tr.index, this._m4); this.ringMesh.setColorAt(tr.index, this._c.setHex(0x6b3428));
      this._p.set(tr.x, tr.y + 2.15, tr.z); this._s.setScalar(0.001); this._m4.compose(this._p, this._q, this._s); this.flameMesh.setMatrixAt(tr.index, this._m4); this.flameMesh.setColorAt(tr.index, this._c.setHex(0x9e321f));
      this._p.set(tr.x, tr.y + 1.65, tr.z); this.flameCoreMesh.setMatrixAt(tr.index, this._m4); this.flameCoreMesh.setColorAt(tr.index, this._c.setHex(0xffc45a));
    }
    this.ringMesh.instanceMatrix.needsUpdate = this.flameMesh.instanceMatrix.needsUpdate = this.flameCoreMesh.instanceMatrix.needsUpdate = true;
    if (this.ringMesh.instanceColor) this.ringMesh.instanceColor.needsUpdate = true; if (this.flameMesh.instanceColor) this.flameMesh.instanceColor.needsUpdate = true; if (this.flameCoreMesh.instanceColor) this.flameCoreMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.ringMesh, this.flameMesh, this.flameCoreMesh);
  }

  _crateWorld(cluster) { return { x: cluster.x, y: cluster.y + 0.7, z: cluster.z }; }

  _hideCluster(cluster) {
    for (const part of cluster.parts) { const e = this.crateEntries[part.entry]; this._p.set(e.x, e.y, e.z); this._q.identity(); this._s.setScalar(0.001); this._m4.compose(this._p, this._q, this._s); e.mesh.setMatrixAt(e.idx, this._m4); e.mesh.instanceMatrix.needsUpdate = true; }
  }

  _showCluster(cluster) {
    for (const part of cluster.parts) {
      const e = this.crateEntries[part.entry]; const rx = Math.cos(cluster.yaw), rz = -Math.sin(cluster.yaw);
      const x = cluster.x + rz * part.ox + rx * part.oz, z = cluster.z + rx * part.ox + rz * part.oz;
      this._p.set(x, cluster.y + part.oy, z); this._e.set(0, cluster.yaw + part.yaw, 0); this._q.setFromEuler(this._e); this._s.setScalar(1);
      this._m4.compose(this._p, this._q, this._s); e.mesh.setMatrixAt(e.idx, this._m4); e.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  breakCrate(index, kart = null, source = 'ram') {
    const cluster = this.crates[index]; if (!cluster || !cluster.active) return false;
    cluster.active = false; this.stats.crateBroken += 1;
    this._hideCluster(cluster);
    const pos = this._crateWorld(cluster);
    if (this.effects) {
      // Fine pooled metal spark streaks + charred timber/rust chips + soot puffs; no pale dust burst or big beige blocks.
      this.sparkBurst?.(pos, 18, { speed: 10, spread: 1.2 });
      if (this.effects.smoke?.spawn) {
        for (let i = 0; i < 3; i += 1) this.effects.smoke.spawn(pos.x + (Math.random() - 0.5) * 1.4, pos.y + 0.1 + Math.random() * 0.5, pos.z + (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.6, 0.9 + Math.random() * 1.1, (Math.random() - 0.5) * 1.6, 0.45 + Math.random() * 0.3, 0.42, 1.35, this.smokeA, this.smokeB, 0.58, -1.1, 1.4, 0, Math.random() * 2 - 1);
      }
      if (this.effects.chunks?.spawn) {
        for (let i = 0; i < 18; i += 1) {
          const a = Math.random() * Math.PI * 2, sp = 2.5 + Math.random() * 5.5, col = i % 4 === 0 ? this.rust : (i % 2 ? this.wood : this.woodDark);
          this.effects.chunks.spawn(pos.x, pos.y, pos.z, Math.cos(a) * sp, 3 + Math.random() * 6, Math.sin(a) * sp, 0.55 + Math.random() * 0.55, 0.055 + Math.random() * 0.075, 0.035 + Math.random() * 0.045, 0.07 + Math.random() * 0.08, col, 26, 0.35, cluster.y + 0.1);
        }
      }
    }
    if (kart && this.upgrades?.addScrap) {
      const gained = this.upgrades.addScrap(kart, 25, 'crate_smash', { raw: true });
      this.stats.crateScrap += num(gained, 25);
      bus.emit('wave4:crate', { kart, position: pos, scrap: gained || 25, source, index });
    }
    return true;
  }

  _explodeAt(position, radius) {
    if (!position) return;
    for (const cl of this.crates) {
      if (!cl.active) continue;
      const dx = cl.x - position.x, dz = cl.z - position.z;
      if (dx * dx + dz * dz <= (radius + 1.5) ** 2) this.breakCrate(cl.index, null, 'explosion');
    }
  }

  resetCrates() {
    for (const cl of this.crates) { cl.active = true; this._showCluster(cl); }
    this.stats.resets += 1; this.lastReset = this.time;
  }

  _lapReset() { if (this.time - this.lastReset > 1.5) this.resetCrates(); }

  _updateTrap(tr, dt) {
    tr.timer = (tr.timer + dt) % TRAP_PERIOD;
    const state = tr.timer < TRAP_WARN ? 'warning' : tr.timer < TRAP_PERIOD ? 'flame' : 'idle';
    if (state === 'flame' && tr.state !== 'flame') this.stats.trapFlames += 1;
    tr.state = state;
    const warn = state === 'warning', flame = state === 'flame';
    const ringScale = flame ? 1.05 : warn ? 1 + 0.08 * Math.sin(this.time * 9 + tr.index) : 0.7;
    this._p.set(tr.x, tr.y + 0.07, tr.z); this._q.identity(); this._s.setScalar(ringScale); this._m4.compose(this._p, this._q, this._s); this.ringMesh.setMatrixAt(tr.index, this._m4);
    this.ringMesh.setColorAt(tr.index, this._c.setHex(flame ? 0xd07a38 : warn ? 0xb85a32 : 0x4a352a));
    const fs = flame ? 1 + 0.08 * Math.sin(this.time * 17 + tr.index) : 0.001;
    this._p.set(tr.x, tr.y + 2.15, tr.z); this._q.identity(); this._s.set(1, fs, 1); this._m4.compose(this._p, this._q, this._s); this.flameMesh.setMatrixAt(tr.index, this._m4);
    this.flameMesh.setColorAt(tr.index, this._c.setHex(flame ? 0x9e321f : 0x4a241b));
    this._p.set(tr.x, tr.y + 1.65, tr.z); this._s.set(1, fs * 0.92, 1); this._m4.compose(this._p, this._q, this._s); this.flameCoreMesh.setMatrixAt(tr.index, this._m4);
    this.flameCoreMesh.setColorAt(tr.index, this._c.setHex(flame ? 0xffc45a : 0x4a241b));
    if (flame) {
      tr.smokeAcc = (tr.smokeAcc || 0) + dt;
      if (tr.smokeAcc >= 0.11) {
        tr.smokeAcc = 0;
        let near = true;
        if (this.players?.length) { near = false; for (const p of this.players) { if (!p) continue; const dx = p.position.x - tr.x, dz = p.position.z - tr.z; if (dx * dx + dz * dz < 60 * 60) { near = true; break; } } }
        if (near && this.effects?.smoke?.spawn) { this.effects.smoke.spawn(tr.x + (Math.random() - 0.5) * 0.9, tr.y + 3.3 + Math.random() * 0.6, tr.z + (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.7, 1.3 + Math.random() * 1.1, (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.35, 0.34, 1.25, this.smokeA, this.smokeB, 0.46, -0.8, 1.2, 0, Math.random() * 2 - 1); this.stats.trapSmokePuffs += 1; }
      }
    }
    this.ringMesh.instanceMatrix.needsUpdate = this.flameMesh.instanceMatrix.needsUpdate = this.flameCoreMesh.instanceMatrix.needsUpdate = true;
    if (this.ringMesh.instanceColor) this.ringMesh.instanceColor.needsUpdate = true; if (this.flameMesh.instanceColor) this.flameMesh.instanceColor.needsUpdate = true; if (this.flameCoreMesh.instanceColor) this.flameCoreMesh.instanceColor.needsUpdate = true;
  }

  forceTrap(index, phase) { const tr = this.traps[index]; if (!tr) return null; tr.timer = phase === 'flame' ? TRAP_WARN + 0.4 : phase === 'idle' ? TRAP_PERIOD - 0.1 : 0.1; this._updateTrap(tr, 0); return tr.state; }

  update(dt, karts = this.karts) {
    dt = Math.min(Math.max(0, dt), 0.1); this.time += dt;
    for (const tr of this.traps) this._updateTrap(tr, dt);
    for (const k of karts) {
      if (!k || k.eliminated || k.combat?.destroyed) continue;
      if (num(k.wave4TrapCooldown, 0) > 0) k.wave4TrapCooldown = Math.max(0, k.wave4TrapCooldown - dt);
      for (const cl of this.crates) {
        if (!cl.active) continue;
        const dx = k.position.x - cl.x, dz = k.position.z - cl.z;
        if (dx * dx + dz * dz < cl.radius * cl.radius && Math.abs(k.position.y - cl.y) < 4) { this.breakCrate(cl.index, k, 'ram'); break; }
      }
      if (num(k.wave4TrapCooldown, 0) <= 0) {
        for (const tr of this.traps) {
          if (tr.state !== 'flame') continue;
          const dx = k.position.x - tr.x, dz = k.position.z - tr.z;
          if (dx * dx + dz * dz > tr.radius * tr.radius || Math.abs(k.position.y - tr.y) > 4) continue;
          k.wave4TrapCooldown = 1.4; tr.hits += 1; this.stats.trapHits += 1;
          k.slowTimer = Math.max(num(k.slowTimer, 0), 1.25);
          k.spinTimer = Math.max(num(k.spinTimer, 0), 0.18);
          k.hitKind = k.hitKind || 'stall';
          this.upgrades?.damageKart?.(k, 16, null, 'flame_trap');
          this.sparkBurst?.(k.position, 12, { speed: 8, spread: 0.8 });
          bus.emit('wave4:trap', { kart: k, trapIndex: tr.index });
          break;
        }
      }
    }
  }

  describe() {
    return {
      crates: { clusters: this.crates.length, parts: this.crateEntries.length, active: this.crates.filter((c) => c.active).length, broken: this.stats.crateBroken, resets: this.stats.resets, scrap: this.stats.crateScrap, reward: 25, instanced: true, debris: 'charred-wood-rust-small', debrisCount: 18, debrisColors: ['#4b3422', '#2d2017', '#5a3324'], paleDustRemoved: true },
      traps: { count: this.traps.length, period: TRAP_PERIOD, warningSec: TRAP_WARN, flameSec: TRAP_FLAME, hits: this.stats.trapHits, flameStarts: this.stats.trapFlames, smokePuffs: this.stats.trapSmokePuffs, layers: 2, outerHex: '#9e321f', innerHex: '#ffc45a', smokeHex: '#1c1916', states: this.traps.map((t) => ({ i: t.index, state: t.state, timer: +t.timer.toFixed(2), hits: t.hits })), instanced: true },
      cratePositions: this.crates.map((c) => ({ i: c.index, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), t: c.t, active: c.active, radius: c.radius })),
      trapPositions: this.traps.map((t) => ({ i: t.index, x: +t.x.toFixed(2), y: +t.y.toFixed(2), z: +t.z.toFixed(2), t: t.t, radius: t.radius })),
      drawCalls: { crates: 2, traps: 3 },
    };
  }

  dispose() {
    for (const off of this._unsubs) { try { if (typeof off === 'function') off(); } catch (e) { console.warn('[hazards] off', e); } }
    this._unsubs.length = 0;
    for (const m of [this.crateMesh, this.barrelMesh, this.ringMesh, this.flameMesh, this.flameCoreMesh]) { if (m) { this.scene?.remove(m); m.geometry?.dispose?.(); m.material?.dispose?.(); m.dispose?.(); } }
    this.crateMesh = this.barrelMesh = this.ringMesh = this.flameMesh = this.flameCoreMesh = null; this.crates = []; this.crateEntries = []; this.traps = [];
  }
}
