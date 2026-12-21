// WastelandDestructibles — Decision 110 Wave 5: pooled smashable wasteland rocks and rusted vehicle wrecks.
// 12 rock clusters (+10 scrap) + 10 wreck clusters (+20 scrap) + 8 existing crate clusters (+25) = 30 groups.
// Fixed InstancedMesh pools only; pooled Effects chunks/smoke/sparks; zero per-frame geometry allocation.
import * as THREE from 'three';
import { bus } from '../events.js';

const ROCK_T = [0.025, 0.115, 0.215, 0.335, 0.445, 0.555, 0.67, 0.785, 0.82, 0.91, 0.965, 0.995];
const WRECK_T = [0.10, 0.235, 0.355, 0.475, 0.585, 0.705, 0.815, 0.925, 0.04, 0.64];
const ROCK_REWARD = 10, WRECK_REWARD = 20;
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export class WastelandDestructibles {
  constructor({ scene, track, karts = [], players = [], upgrades = null, effects = null, sparkBurst = null } = {}) {
    this.scene = scene; this.track = track; this.karts = karts; this.players = players; this.upgrades = upgrades; this.effects = effects; this.sparkBurst = sparkBurst;
    this.time = 0; this.lastReset = -99;
    this.stats = { rockBroken: 0, wreckBroken: 0, rockScrap: 0, wreckScrap: 0, resets: 0, rockParts: 0, wreckParts: 0 };
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._e = new THREE.Euler(); this._c = new THREE.Color();
    this.rockColors = [new THREE.Color(0x8a7d6a), new THREE.Color(0x75695a), new THREE.Color(0x60564a), new THREE.Color(0x51483e)];
    this.rockDustA = new THREE.Color(0x8e7b64); this.rockDustB = new THREE.Color(0x6f5f4d);
    this.rustColors = [new THREE.Color(0x7a4a32), new THREE.Color(0x5a3626), new THREE.Color(0x3c322c), new THREE.Color(0x6e5a48)];
    this.smokeA = new THREE.Color(0x1c1916); this.smokeB = new THREE.Color(0x0f0d0b);
    this._unsubs = [];
    this._unsubs.push(bus.on('item:explode', (d) => this._explodeAt(d.position, d.radius || 3)));
    this._unsubs.push(bus.on('race:lap', () => { if (this.time - this.lastReset > 1.5) this.resetAll(); }));
    this._buildRocks(); this._buildWrecks();
  }

  _frameAt(t) {
    const pt = this.track.getPointAt(t), tan = this.track.getTangentAt(t), info = this.track.getSurfaceInfo?.(pt, t) || {};
    return { x: pt.x, z: pt.z, y: info.height ?? pt.y ?? 0, rx: tan.z, rz: -tan.x, yaw: Math.atan2(tan.x, tan.z) };
  }

  _buildRocks() {
    const half = (this.track.roadWidth || 16) / 2, parts = [
      { ox: -0.58, oz: 0.16, oy: 0.48, s: 0.66, sy: 0.82, yaw: 0.3 },
      { ox: 0.54, oz: -0.22, oy: 0.38, s: 0.52, sy: 0.78, yaw: -0.7 },
      { ox: 0.08, oz: 0.62, oy: 0.3, s: 0.38, sy: 0.72, yaw: 1.1 },
    ];
    this.rocks = [];
    const entries = [];
    ROCK_T.forEach((t, i) => {
      const side = i % 2 === 0 ? 1 : -1, lat = side * (half - 2.45 - (i % 3) * 0.75), f = this._frameAt(t);
      const cx = f.x + f.rx * lat, cz = f.z + f.rz * lat;
      const cl = { kind: 'rock', index: i, t, side, lat, x: cx, y: f.y, z: cz, yaw: f.yaw + (i % 3 - 1) * 0.22, radius: 1.85, active: true, parts: [] };
      for (const p of parts) { const entry = entries.length; cl.parts.push({ ...p, entry }); entries.push({ cluster: cl, part: p, idx: entry, x: 0, y: 0, z: 0 }); }
      this.rocks.push(cl);
    });
    this.rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true });
    this.rockMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), this.rockMat, entries.length);
    this.rockMesh.name = 'wave5-rock-clusters'; this.rockMesh.frustumCulled = false; this.rockMesh.castShadow = true; this.rockMesh.receiveShadow = true;
    for (const e of entries) {
      const cl = e.cluster, p = e.part, rx = Math.cos(cl.yaw), rz = -Math.sin(cl.yaw);
      const x = cl.x + rz * (p.ox * cl.side) + rx * p.oz, z = cl.z + rx * (p.ox * cl.side) + rz * p.oz;
      this._p.set(x, cl.y + p.oy, z); this._e.set((e.idx % 3 - 1) * 0.25, cl.yaw + p.yaw, (e.idx % 2 - 0.5) * 0.3); this._q.setFromEuler(this._e);
      this._s.set(p.s, p.s * p.sy, p.s * 1.08); this._m4.compose(this._p, this._q, this._s); this.rockMesh.setMatrixAt(e.idx, this._m4);
      this.rockMesh.setColorAt(e.idx, this._c.copy(this.rockColors[e.idx % this.rockColors.length]));
      e.x = x; e.y = cl.y + p.oy; e.z = z; e.s = p.s; e.sy = p.sy;
    }
    this.rockEntries = entries;
    this.rockMesh.instanceMatrix.needsUpdate = true; if (this.rockMesh.instanceColor) this.rockMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.rockMesh); this.stats.rockParts = entries.length;
  }

  _buildWrecks() {
    const half = (this.track.roadWidth || 16) / 2;
    this.wrecks = [];
    const bodies = [], tires = [], plates = [];
    WRECK_T.forEach((t, i) => {
      const side = i % 2 === 0 ? 1 : -1, lat = side * (half - 2.9 - (i % 2) * 0.9), f = this._frameAt(t);
      const cx = f.x + f.rx * lat, cz = f.z + f.rz * lat;
      const cl = { kind: 'wreck', index: i, t, side, lat, x: cx, y: f.y, z: cz, yaw: f.yaw + (i % 4 - 1.5) * 0.3, radius: 2.0, active: true, parts: [] };
      const px = (arr, ox, oz, oy, sx, sy, sz, tiltX, tiltZ) => { const e = { cluster: cl, x: 0, y: cl.y + oy, z: 0, sx, sy, sz, tiltX, tiltZ, meshIdx: arr.length }; arr.push(e); cl.parts.push(e); return e; };
      const bx = Math.cos(cl.yaw), bz = -Math.sin(cl.yaw);
      const place = (e, ox, oz, oy) => { e.x = cl.x + bz * (ox * side) + bx * oz; e.z = cl.z + bx * (ox * side) + bz * oz; e.y = cl.y + oy; };
      place(px(bodies, 0, 0, 0.5, 1.7, 0.56, 0.95, 0.12, 0.18), 0, 0, 0.5);
      place(px(tires, 0, 0, 0.38, 1, 1, 1, Math.PI / 2, 0.2), -1.0, 0.5, 0.38);
      place(px(plates, 0, 0, 0.16, 1.2, 0.09, 0.75, 0.55, 0.1), 0.72, -0.18, 0.16);
      this.wrecks.push(cl);
    });
    this.wreckBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.64, metalness: 0.38, flatShading: true });
    this.wreckTireMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.05, flatShading: true });
    this.wreckPlateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.56, metalness: 0.55, flatShading: true });
    this.wreckBodyMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.wreckBodyMat, Math.max(1, bodies.length));
    this.wreckTireMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.23, 10), this.wreckTireMat, Math.max(1, tires.length));
    this.wreckPlateMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.wreckPlateMat, Math.max(1, plates.length));
    this.wreckBodyMesh.name = 'wave5-wreck-bodies'; this.wreckTireMesh.name = 'wave5-wreck-tires'; this.wreckPlateMesh.name = 'wave5-wreck-plates';
    for (const m of [this.wreckBodyMesh, this.wreckTireMesh, this.wreckPlateMesh]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; }
    const setup = (mesh, arr, paletteStart) => {
      arr.forEach((e, idx) => {
        this._p.set(e.x, e.y, e.z); this._e.set(e.tiltX, e.cluster.yaw + (idx % 2 - 0.5) * 0.2, e.tiltZ); this._q.setFromEuler(this._e);
        this._s.set(e.sx, e.sy, e.sz); this._m4.compose(this._p, this._q, this._s); mesh.setMatrixAt(idx, this._m4);
        mesh.setColorAt(idx, this._c.copy(this.rustColors[(idx + paletteStart) % this.rustColors.length]));
      });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; this.scene.add(mesh);
    };
    setup(this.wreckBodyMesh, bodies, 0); setup(this.wreckTireMesh, tires, 2); setup(this.wreckPlateMesh, plates, 1);
    this._wreckParts = { bodies, tires, plates }; this.stats.wreckParts = bodies.length + tires.length + plates.length;
  }

  _hideCluster(cl) {
    const e = cl.kind === 'rock' ? this.rockEntries : null;
    if (cl.kind === 'rock') { for (const p of cl.parts) { const pe = e[p.entry]; this._p.set(pe.x, pe.y, pe.z); this._q.identity(); this._s.setScalar(0.001); this._m4.compose(this._p, this._q, this._s); this.rockMesh.setMatrixAt(p.entry, this._m4); } this.rockMesh.instanceMatrix.needsUpdate = true; return; }
    const groups = this._wreckParts;
    for (const [mesh, arr] of [[this.wreckBodyMesh, groups.bodies], [this.wreckTireMesh, groups.tires], [this.wreckPlateMesh, groups.plates]]) {
      arr.forEach((e, idx) => { if (e.cluster !== cl) return; this._p.set(e.x, e.y, e.z); this._q.identity(); this._s.setScalar(0.001); this._m4.compose(this._p, this._q, this._s); mesh.setMatrixAt(idx, this._m4); });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  _showCluster(cl) {
    if (cl.kind === 'rock') {
      for (const p of cl.parts) { const pe = this.rockEntries[p.entry], idx = p.entry; this._p.set(pe.x, pe.y, pe.z); this._e.set((idx % 3 - 1) * 0.25, cl.yaw + pe.sy * 0, (idx % 2 - 0.5) * 0.3); this._q.setFromEuler(this._e); this._s.set(pe.s, pe.s * pe.sy, pe.s * 1.08); this._m4.compose(this._p, this._q, this._s); this.rockMesh.setMatrixAt(idx, this._m4); }
      this.rockMesh.instanceMatrix.needsUpdate = true; return;
    }
    const groups = this._wreckParts;
    for (const [mesh, arr, kind] of [[this.wreckBodyMesh, groups.bodies, 'body'], [this.wreckTireMesh, groups.tires, 'tire'], [this.wreckPlateMesh, groups.plates, 'plate']]) {
      arr.forEach((e, idx) => { if (e.cluster !== cl) return; this._p.set(e.x, e.y, e.z); this._e.set(e.tiltX, cl.yaw + (idx % 2 - 0.5) * 0.2, e.tiltZ); this._q.setFromEuler(this._e); this._s.set(e.sx, e.sy, e.sz); this._m4.compose(this._p, this._q, this._s); mesh.setMatrixAt(idx, this._m4); });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  _break(cl, kart = null, source = 'ram') {
    if (!cl || !cl.active) return false;
    cl.active = false;
    const rock = cl.kind === 'rock';
    const reward = rock ? ROCK_REWARD : WRECK_REWARD;
    this._hideCluster(cl);
    const pos = { x: cl.x, y: cl.y + (rock ? 0.55 : 0.5), z: cl.z };
    if (rock) this.stats.rockBroken += 1; else this.stats.wreckBroken += 1;
    if (this.effects) {
      if (this.effects.chunks?.spawn) {
        const n = rock ? 16 : 14;
        for (let i = 0; i < n; i += 1) {
          const a = Math.random() * Math.PI * 2, sp = 2.2 + Math.random() * 5.2;
          const col = rock ? this.rockColors[i % this.rockColors.length] : this.rustColors[i % this.rustColors.length];
          if (rock) this.effects.chunks.spawn(pos.x, pos.y, pos.z, Math.cos(a) * sp, 2.6 + Math.random() * 5.4, Math.sin(a) * sp, 0.6 + Math.random() * 0.5, 0.08 + Math.random() * 0.13, 0.06 + Math.random() * 0.1, 0.08 + Math.random() * 0.12, col, 24, 0.3, cl.y + 0.05, 0.15);
          else this.effects.chunks.spawn(pos.x, pos.y, pos.z, Math.cos(a) * sp, 3 + Math.random() * 6, Math.sin(a) * sp, 0.55 + Math.random() * 0.45, 0.06 + Math.random() * 0.12, 0.035 + Math.random() * 0.05, 0.08 + Math.random() * 0.14, col, 26, 0.35, cl.y + 0.05, 0.25);
        }
      }
      if (this.effects.smoke?.spawn) {
        const n = rock ? 5 : 3;
        for (let i = 0; i < n; i += 1) {
          const dust = rock;
          this.effects.smoke.spawn(pos.x + (Math.random() - 0.5) * 1.4, pos.y + 0.1 + Math.random() * 0.5, pos.z + (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.8, 0.8 + Math.random() * 1.2, (Math.random() - 0.5) * 1.8, 0.5 + Math.random() * 0.5, 0.48, 1.65, dust ? this.rockDustA : this.smokeA, dust ? this.rockDustB : this.smokeB, dust ? 0.48 : 0.68, -0.6, 1.4, 0, 0);
        }
      }
      if (!rock) this.sparkBurst?.(pos, 16, { speed: 9, spread: 1.15 });
      else this.sparkBurst?.(pos, 3, { speed: 5, spread: 0.8 });
    }
    if (kart && this.upgrades?.addScrap) {
      const gained = this.upgrades.addScrap(kart, reward, rock ? 'rock_smash' : 'wreck_smash', { raw: true });
      if (rock) this.stats.rockScrap += num(gained, reward); else this.stats.wreckScrap += num(gained, reward);
    }
    bus.emit('wave5:destructible', { kind: cl.kind, kart, position: pos, scrap: reward, source, index: cl.index });
    return true;
  }

  breakRock(index, kart = null, source = 'ram') { return this._break(this.rocks[index], kart, source); }
  breakWreck(index, kart = null, source = 'ram') { return this._break(this.wrecks[index], kart, source); }

  _explodeAt(position, radius) {
    if (!position) return;
    for (const cl of [...this.rocks, ...this.wrecks]) {
      if (!cl.active) continue;
      const dx = cl.x - position.x, dz = cl.z - position.z;
      if (dx * dx + dz * dz <= (radius + 1.6) ** 2) this._break(cl, null, 'explosion');
    }
  }

  resetAll() {
    for (const cl of [...this.rocks, ...this.wrecks]) { if (!cl.active) { cl.active = true; this._showCluster(cl); } }
    this.stats.resets += 1; this.lastReset = this.time;
  }

  update(dt, karts = this.karts) {
    dt = Math.min(Math.max(0, dt), 0.1); this.time += dt;
    for (const k of karts) {
      if (!k || k.eliminated || k.combat?.destroyed) continue;
      for (const cl of this.rocks) {
        if (!cl.active) continue; const dx = k.position.x - cl.x, dz = k.position.z - cl.z;
        if (dx * dx + dz * dz < cl.radius * cl.radius && Math.abs(k.position.y - cl.y) < 4) { this._break(cl, k, 'ram'); break; }
      }
      for (const cl of this.wrecks) {
        if (!cl.active) continue; const dx = k.position.x - cl.x, dz = k.position.z - cl.z;
        if (dx * dx + dz * dz < cl.radius * cl.radius && Math.abs(k.position.y - cl.y) < 4) { this._break(cl, k, 'ram'); break; }
      }
    }
  }

  describe() {
    const active = (arr) => arr.filter((c) => c.active).length;
    return {
      totalGroups: this.rocks.length + this.wrecks.length + 8,
      rocks: this.rocks.length, wrecks: this.wrecks.length, crates: 8,
      rockParts: this.rockEntries.length, wreckParts: this.stats.wreckParts,
      active: { rocks: active(this.rocks), wrecks: active(this.wrecks) },
      broken: { rocks: this.stats.rockBroken, wrecks: this.stats.wreckBroken },
      rewards: { rock: ROCK_REWARD, wreck: WRECK_REWARD, crate: 25 },
      popups: { rock: '+10 废料 · 撞碎乱石', wreck: '+20 废料 · 碾碎残骸' },
      resets: this.stats.resets, instanced: true, drawCalls: 4,
      rockPositions: this.rocks.map((c) => ({ i: c.index, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), t: c.t, active: c.active, radius: c.radius })),
      wreckPositions: this.wrecks.map((c) => ({ i: c.index, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), t: c.t, active: c.active, radius: c.radius })),
    };
  }

  dispose() {
    for (const off of this._unsubs) { try { if (typeof off === 'function') off(); } catch (e) { console.warn('[destructibles] off', e); } }
    this._unsubs.length = 0;
    for (const m of [this.rockMesh, this.wreckBodyMesh, this.wreckTireMesh, this.wreckPlateMesh]) { if (m) { this.scene?.remove(m); m.geometry?.dispose?.(); m.material?.dispose?.(); m.dispose?.(); } }
    this.rockMesh = this.wreckBodyMesh = this.wreckTireMesh = this.wreckPlateMesh = null; this.rocks = []; this.wrecks = []; this.rockEntries = []; this._wreckParts = null;
  }
}
