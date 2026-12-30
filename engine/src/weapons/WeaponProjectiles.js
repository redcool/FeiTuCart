// WeaponProjectiles — pooled heavy-weapon projectiles, tar puddles, grapple beams and missile lock rings.
// Zero per-shot geometry creation: every pool is allocated once in the constructor and reused.
import * as THREE from 'three';
import { bus } from '../events.js';

const _f = new THREE.Vector3(), _v = new THREE.Vector3(), _d = new THREE.Vector3(), _m = new THREE.Vector4();
const UP = new THREE.Vector3(0, 1, 0);

function forwardOf(kart, out) {
  const h = Number(kart?.heading) || 0;
  return out.set(Math.sin(h), 0, Math.cos(h));
}
function finite(v, d = 0) { return Number.isFinite(Number(v)) ? Number(v) : d; }

export class WeaponProjectiles {
  constructor({ scene, karts = [], players = [], track = null, effects = null, items = null } = {}) {
    this.scene = scene; this.karts = karts; this.players = players; this.track = track; this.effects = effects; this.items = items;
    this.group = new THREE.Group(); this.group.name = 'deathrace-weapon-projectiles';
    scene?.add(this.group);
    this.tracers = []; this.shells = []; this.missiles = []; this.tarBarrels = []; this.puddles = []; this.beams = []; this.locks = []; this.time = 0;
    this._initPools();
  }

  _mat(key, make) { this._mats = this._mats || new Map(); if (!this._mats.has(key)) this._mats.set(key, make()); return this._mats.get(key); }
  _geo(key, make) { this._geos = this._geos || new Map(); if (!this._geos.has(key)) this._geos.set(key, make()); return this._geos.get(key); }

  _initPools() {
    const tracerGeo = this._geo('tracer', () => new THREE.CylinderGeometry(0.055, 0.055, 1.6, 5).rotateX(Math.PI / 2));
    const tracerMat = this._mat('tracer', () => new THREE.MeshBasicMaterial({ color: 0xffc36a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 64; i += 1) {
      const mesh = new THREE.Mesh(tracerGeo, tracerMat); mesh.visible = false; mesh.userData.noFlash = true; this.group.add(mesh);
      this.tracers.push({ mesh, active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, owner: null, damage: 5, source: 'machinegun', heavy: false });
    }
    const shellGeo = this._geo('shell', () => new THREE.CylinderGeometry(0.2, 0.14, 1.2, 8).rotateX(Math.PI / 2));
    const shellMat = this._mat('shell', () => new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 10; i += 1) {
      const mesh = new THREE.Mesh(shellGeo, shellMat); mesh.visible = false; mesh.userData.noFlash = true; this.group.add(mesh);
      this.shells.push({ mesh, active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, owner: null });
    }
    const misGeo = this._geo('missile', () => new THREE.ConeGeometry(0.16, 1.05, 7).rotateX(Math.PI / 2));
    const misMat = this._mat('missile', () => new THREE.MeshStandardMaterial({ color: 0x4b4d50, roughness: 0.5, metalness: 0.7 }));
    const flameGeo = this._geo('misflame', () => new THREE.ConeGeometry(0.22, 1.3, 7).rotateX(-Math.PI / 2));
    const flameMat = this._mat('misflame', () => new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 12; i += 1) {
      const mesh = new THREE.Group(); const body = new THREE.Mesh(misGeo, misMat); body.userData.noFlash = true; const flame = new THREE.Mesh(flameGeo, flameMat); flame.position.z = -0.95; flame.userData.noFlash = true; mesh.add(body, flame); mesh.visible = false; this.group.add(mesh);
      this.missiles.push({ mesh, active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, owner: null, target: null, trail: 0, damage: 30 });
    }
    const tarGeo = this._geo('tar', () => new THREE.CylinderGeometry(0.36, 0.4, 1.0, 10));
    const tarMat = this._mat('tar', () => new THREE.MeshStandardMaterial({ color: 0x433a26, roughness: 0.85, metalness: 0.35, emissive: 0x1d2410, emissiveIntensity: 0.8 }));
    for (let i = 0; i < 8; i += 1) {
      const mesh = new THREE.Mesh(tarGeo, tarMat); mesh.visible = false; mesh.userData.noFlash = true; this.group.add(mesh);
      this.tarBarrels.push({ mesh, active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), spin: 0, owner: null });
    }
    const pudGeo = this._geo('puddle', () => new THREE.CircleGeometry(1, 22).rotateX(-Math.PI / 2));
    const pudMat = this._mat('puddle', () => new THREE.MeshBasicMaterial({ color: 0x323d1c, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    for (let i = 0; i < 10; i += 1) {
      const mesh = new THREE.Mesh(pudGeo, pudMat); mesh.visible = false; mesh.userData.noFlash = true; this.group.add(mesh);
      this.puddles.push({ mesh, active: false, radius: 4, life: 0, tick: 0, owner: null });
    }
    const beamGeo = this._geo('beam', () => new THREE.CylinderGeometry(0.055, 0.055, 1, 6));
    const beamMat = this._mat('beam', () => new THREE.MeshBasicMaterial({ color: 0xffc36a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 4; i += 1) {
      const mesh = new THREE.Mesh(beamGeo, beamMat); mesh.visible = false; mesh.userData.noFlash = true; this.group.add(mesh);
      this.beams.push({ mesh, active: false, life: 0 });
    }
    const lockGeo = this._geo('lock', () => new THREE.TorusGeometry(1.5, 0.085, 6, 24).rotateX(Math.PI / 2));
    const lockMat = this._mat('lock', () => new THREE.MeshBasicMaterial({ color: 0xff6a36, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 4; i += 1) {
      const mesh = new THREE.Mesh(lockGeo, lockMat); mesh.visible = false; mesh.userData.noFlash = true; this.group.add(mesh);
      this.locks.push({ mesh, active: false, target: null });
    }
  }

  _hit(target, owner, damage, source, tumble = false) {
    if (!target || target === owner || target.eliminated || (target.ghostTimer || 0) > 0) return false;
    if (owner && owner.faction !== undefined && target.faction === owner.faction) return false;
    const base = typeof owner?.weaponDamage === 'function' ? owner.weaponDamage(damage) : damage;
    const res = target.takeCombatDamage?.(base, owner, source);
    if (res && res.applied === false) return false;
    if (tumble) target.applyHit?.('tumble');
    bus.emit('item:hit', { kart: target, item: source, by: owner, damage: res?.actual ?? base });
    return true;
  }

  _explode(owner, pos, radius, damage, source, kind) {
    const r = radius * (typeof owner?.weaponRangeFactor === 'function' ? finite(owner.weaponRangeFactor(), 1) : 1);
    bus.emit('item:explode', { position: pos.clone(), radius: r, kind });
    this.effects?.burst?.('explosion', pos, { radius: r, kind });
    for (const k of this.karts) {
      if (!k || !k.position || k === owner) continue;
      const dx = k.position.x - pos.x, dz = k.position.z - pos.z, dy = k.position.y - pos.y;
      if (dx * dx + dz * dz <= r * r && Math.abs(dy) < 6) this._hit(k, owner, damage, source, true);
    }
  }

  _spawnTracer(owner, angle, speed, life, damage, source, heavy = false) {
    const slot = this.tracers.find((t) => !t.active); if (!slot) return false;
    forwardOf(owner, _f); const h = Number(owner.heading) || 0;
    _v.set(Math.sin(h + angle), 0, Math.cos(h + angle));
    slot.active = true; slot.owner = owner; slot.life = life; slot.damage = damage; slot.source = source; slot.heavy = heavy;
    slot.pos.copy(owner.position).addScaledVector(_v, 2.0); slot.pos.y += 0.9;
    slot.vel.copy(_v).multiplyScalar(speed);
    slot.mesh.position.copy(slot.pos); slot.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v);
    slot.mesh.scale.set(heavy ? 1.5 : 1, heavy ? 1.5 : 1, 1); slot.mesh.visible = true;
    return true;
  }

  fireMachinegun(owner) { forwardOf(owner, _f); for (let i = 0; i < 4; i += 1) this._spawnTracer(owner, (i - 1.5) * 0.022, 100, 0.55 * (owner.weaponRangeFactor?.() || 1), 5, 'machinegun', false); return true; }
  fireShotgun(owner) { for (let i = 0; i < 7; i += 1) this._spawnTracer(owner, (i - 3) * 0.075, 82, 0.36 * (owner.weaponRangeFactor?.() || 1), 4.5, 'shotgun', true); return true; }

  fireCannon(owner) {
    const slot = this.shells.find((s) => !s.active); if (!slot) return false;
    forwardOf(owner, _f);
    slot.active = true; slot.owner = owner; slot.life = 2.4 * (owner.weaponRangeFactor?.() || 1);
    slot.pos.copy(owner.position).addScaledVector(_f, 2.2); slot.pos.y += 1.0;
    slot.vel.copy(_f).multiplyScalar(64); slot.mesh.position.copy(slot.pos); slot.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _f); slot.mesh.visible = true;
    return true;
  }

  _nearestAhead(owner, maxDist = 140) {
    forwardOf(owner, _f);
    let best = null, bestD = maxDist;
    for (const k of this.karts) {
      if (!k || k === owner || k.eliminated || k.finished || !k.position) continue;
      if (owner?.faction !== undefined && k.faction === owner.faction) continue;
      const dx = k.position.x - owner.position.x, dz = k.position.z - owner.position.z;
      const ahead = dx * _f.x + dz * _f.z;
      const dist = Math.hypot(dx, dz);
      let da = Math.atan2(dx, dz) - Math.atan2(_f.x, _f.z); da = Math.atan2(Math.sin(da), Math.cos(da));
      if (ahead > 1.5 && Math.abs(da) < 2.4 && dist < bestD) { bestD = dist; best = k; }
    }
    return best;
  }

  fireMissiles(owner, count = 2) {
    forwardOf(owner, _f); const target = this._nearestAhead(owner, 130);
    let fired = 0;
    for (let n = 0; n < count; n += 1) {
      const slot = this.missiles.find((m) => !m.active); if (!slot) break;
      slot.active = true; slot.owner = owner; slot.target = target; slot.life = 6; slot.trail = 0; slot.damage = 30;
      slot.pos.copy(owner.position).addScaledVector(_f, 1.2); slot.pos.y += 2.1 + n * 0.28;
      const side = n === 0 ? -1 : 1; slot.pos.x += _f.z * side * 0.55; slot.pos.z -= _f.x * side * 0.55;
      slot.vel.copy(_f).multiplyScalar(38); slot.vel.y = 5 + n * 1.5;
      slot.mesh.position.copy(slot.pos); slot.mesh.visible = true; fired += 1;
    }
    return fired > 0;
  }

  fireTarBarrel(owner) {
    const slot = this.tarBarrels.find((t) => !t.active); if (!slot) return false;
    forwardOf(owner, _f);
    slot.active = true; slot.owner = owner; slot.spin = 0;
    slot.pos.copy(owner.position).addScaledVector(_f, -3.0); slot.pos.y += 2.0;
    slot.vel.set(-_f.x * 9, 7.5, -_f.z * 9);
    slot.mesh.position.copy(slot.pos); slot.mesh.visible = true; return true;
  }

  fireGrapple(owner) {
    const target = this._nearestAhead(owner, 46 * (owner.weaponRangeFactor?.() || 1)); if (!target) return false;
    forwardOf(owner, _f);
    const from = _v.copy(owner.position); from.y += 1.1;
    const to = _d.copy(target.position); to.y += 0.9;
    const slot = this.beams.find((b) => !b.active); if (slot) {
      const len = Math.max(0.1, from.distanceTo(to)); slot.active = true; slot.life = 0.38;
      slot.mesh.visible = true; slot.mesh.position.copy(from).add(to).multiplyScalar(0.5);
      slot.mesh.scale.set(1, len, 1);
      slot.mesh.quaternion.setFromUnitVectors(UP, _f.copy(to).sub(from).normalize());
    }
    target.slowTimer = Math.max(target.slowTimer || 0, 2.0);
    target.applyHit?.('spin');
    target.speed = Math.min(target.speed || 0, 9);
    this._hit(target, owner, 10, 'grapple', false);
    this.effects?.burst?.('sparks', target.position, { intensity: 0.9 });
    return true;
  }

  _dropTar(pos, owner) {
    const slot = this.puddles.find((p) => !p.active); if (!slot) return;
    slot.active = true; slot.owner = owner; slot.radius = 4.2 * (owner.weaponRangeFactor?.() || 1); slot.life = 5.0; slot.tick = 0;
    slot.mesh.position.set(pos.x, (pos.y || 0) + 0.06, pos.z); slot.mesh.scale.setScalar(slot.radius); slot.mesh.visible = true;
  }

  update(dt, time = 0) {
    if (!(dt > 0)) return; this.time = time;
    const d = Math.min(dt, 0.1);
    // tracers
    for (const t of this.tracers) {
      if (!t.active) continue;
      t.life -= d; if (t.life <= 0) { t.active = false; t.mesh.visible = false; continue; }
      t.pos.addScaledVector(t.vel, d); t.mesh.position.copy(t.pos);
      if (this.track?.resolveWall?.(t.pos, 0.45)) { t.active = false; t.mesh.visible = false; this.effects?.burst?.('sparks', t.pos, { intensity: 0.4 }); continue; }
      for (const k of this.karts) {
        if (!k || k === t.owner || k.eliminated || !k.position) continue;
        const dx = k.position.x - t.pos.x, dz = k.position.z - t.pos.z, dy = k.position.y + 0.8 - t.pos.y;
        if (dx * dx + dz * dz < 2.0 && Math.abs(dy) < 1.8) {
          if (this._hit(k, t.owner, t.damage, t.source, false)) {
            this.effects?.burst?.('sparks', k.position, { intensity: t.heavy ? 1.0 : 0.6 });
            t.active = false; t.mesh.visible = false; break;
          }
        }
      }
    }
    // cannon shells
    for (const s of this.shells) {
      if (!s.active) continue;
      s.life -= d; s.pos.addScaledVector(s.vel, d); s.mesh.position.copy(s.pos);
      let boom = s.life <= 0 || Boolean(this.track?.resolveWall?.(s.pos, 0.5));
      if (!boom) for (const k of this.karts) {
        if (!k || k === s.owner || k.eliminated || !k.position) continue;
        const dx = k.position.x - s.pos.x, dz = k.position.z - s.pos.z;
        if (dx * dx + dz * dz < 4.2) { boom = true; break; }
      }
      if (boom) { s.active = false; s.mesh.visible = false; this._explode(s.owner, s.pos, 7.5, 42, 'cannon', 'cannon'); }
    }
    // homing missiles
    for (const m of this.missiles) {
      if (!m.active) continue;
      m.life -= d; m.trail -= d;
      if (m.target && m.target.position && !m.target.eliminated) {
        _d.copy(m.target.position); _d.y += 1.0; _d.sub(m.pos);
        const dist = _d.length();
        if (dist < 3.2) { m.active = false; m.mesh.visible = false; this._explode(m.owner, m.pos, 8.0, 30, 'missile_pod', 'missile'); continue; }
        _d.normalize().multiplyScalar(54);
        const k = 1 - Math.exp(-4.5 * d);
        m.vel.lerp(_d, k);
      }
      m.pos.addScaledVector(m.vel, d); m.mesh.position.copy(m.pos);
      m.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v.copy(m.vel).normalize());
      if (m.trail <= 0) { m.trail = 0.07; this.effects?.burst?.('smoke', m.pos, { intensity: 0.35 }); this.effects?.burst?.('sparks', m.pos, { intensity: 0.25 }); }
      const boom = m.life <= 0 || Boolean(this.track?.resolveWall?.(m.pos, 0.5));
      if (boom) { m.active = false; m.mesh.visible = false; this._explode(m.owner, m.pos, 8.0, 30, 'missile_pod', 'missile'); }
    }
    // tar barrels
    for (const b of this.tarBarrels) {
      if (!b.active) continue;
      b.vel.y -= 26 * d; b.pos.addScaledVector(b.vel, d); b.spin += d * 7;
      b.mesh.position.copy(b.pos); b.mesh.rotation.x += d * 7; b.mesh.rotation.z += d * 5;
      const ground = (() => { try { return this.track?.getSurfaceInfo?.(b.pos)?.height; } catch (error) { return undefined; } })() ?? b.owner.position.y;
      if (b.pos.y <= ground + 0.35 || b.spin > 4) {
        b.active = false; b.mesh.visible = false; b.pos.y = ground; this._dropTar(b.pos, b.owner);
        this.effects?.burst?.('smoke', b.pos, { intensity: 0.8 });
      }
    }
    // tar puddles
    for (const p of this.puddles) {
      if (!p.active) continue;
      p.life -= d; p.tick -= d;
      if (p.life <= 0) { p.active = false; p.mesh.visible = false; continue; }
      if (p.tick <= 0) {
        p.tick = 0.4;
        for (const k of this.karts) {
          if (!k || k === p.owner || k.eliminated || !k.position) continue;
          const dx = k.position.x - p.mesh.position.x, dz = k.position.z - p.mesh.position.z;
          if (dx * dx + dz * dz <= p.radius * p.radius) {
            k.slowTimer = Math.max(k.slowTimer || 0, 0.7);
            this._hit(k, p.owner, 4, 'tar_barrel', false);
          }
        }
        this.effects?.burst?.('smoke', p.mesh.position, { intensity: 0.25 });
      }
    }
    // grapple beams
    for (const b of this.beams) {
      if (!b.active) continue;
      b.life -= d; if (b.life <= 0) { b.active = false; b.mesh.visible = false; }
    }
  }

  updateLocks(players = []) {
    for (let i = 0; i < this.locks.length; i += 1) {
      const lock = this.locks[i]; const p = players[i];
      const has = p && !p.finished && !p.eliminated && (p.item === 'missile_pod' || p.item === 'homing_round' || p.item === 'cruise_missile' || ((p.deathWeaponHold || 0) > 0 && p.deathWeaponId === 'missile_pod'));
      const target = has ? this._nearestAhead(p, 130) : null;
      lock.target = target || null;
      if (target && target.position) {
        if (!lock.active) lock.active = true;
        lock.mesh.visible = true; lock.mesh.position.set(target.position.x, target.position.y + 2.25, target.position.z);
        lock.mesh.scale.setScalar(0.85 + Math.sin(this.time * 8 + i) * 0.08);
        lock.mesh.rotation.y = this.time * 1.2;
      } else { lock.active = false; lock.mesh.visible = false; }
    }
  }

  describe() {
    const count = (arr) => arr.filter((x) => x.active).length;
    return {
      tracers: count(this.tracers), shells: count(this.shells), missiles: count(this.missiles), tarBarrels: count(this.tarBarrels),
      puddles: count(this.puddles), beams: count(this.beams), locks: this.locks.filter((l) => l.active).map((l) => l.target?.character?.name || 'target'),
      poolSizes: { tracers: this.tracers.length, shells: this.shells.length, missiles: this.missiles.length, tarBarrels: this.tarBarrels.length, puddles: this.puddles.length, beams: this.beams.length, locks: this.locks.length },
    };
  }

  dispose() {
    this.scene?.remove(this.group);
    for (const arr of [this.tracers, this.shells, this.missiles, this.tarBarrels, this.puddles, this.beams, this.locks]) for (const e of arr) e.active = false;
    const seenGeo = new Set(), seenMat = new Set();
    const dropMat = (m) => {
      if (!m || seenMat.has(m)) return;
      seenMat.add(m);
      for (const key in m) { const v = m[key]; if (v && v.isTexture) v.dispose?.(); }
      m.dispose?.();
    };
    this.group.traverse((o) => {
      if (o.geometry && !seenGeo.has(o.geometry)) { seenGeo.add(o.geometry); o.geometry.dispose?.(); }
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) dropMat(m);
    });
    this._geos?.forEach((g) => g?.dispose?.());
    this._mats?.forEach((m) => dropMat(m));
    this._geos?.clear(); this._mats?.clear();
  }
}
