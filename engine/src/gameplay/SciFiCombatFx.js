// Decision 119 Wave 12 - sci-fi combat contrast: Lv2/3 ion conduits, drift ion trails, pooled hex shield flash.
// All pools/geometries are created once; no per-frame geometry allocations (60s geometry delta stays 0).
import * as THREE from 'three';
import { bus } from '../events.js';

const ION_MAX = 160;
const HEX_MAX = 24;
const HEX_LIFE = 0.18;

export class SciFiCombatFx {
  constructor({ scene, karts = [], players = [], upgrades = null, weapons = null } = {}) {
    this.scene = scene; this.karts = karts || []; this.players = players || []; this.upgrades = upgrades; this.weapons = weapons;
    this.time = 0; this._offs = []; this._m4 = new THREE.Matrix4(); this._p = new THREE.Vector3(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._v = new THREE.Vector3();
    this.cyan = new THREE.Color(0x3ce8ff); this.amber = new THREE.Color(0xff9a2e);
    this.stats = { ionSpawned: 0, hexSpawned: 0, conduitsShown: 0, lastHexAt: 0, lastHexScale: 0 };
    this._ionGeo = new THREE.BoxGeometry(0.07, 0.07, 1);
    this._ionMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false });
    this.ionMesh = new THREE.InstancedMesh(this._ionGeo, this._ionMat, ION_MAX);
    this.ionMesh.name = 'scifi-ion-trails'; this.ionMesh.frustumCulled = false; this.ionMesh.renderOrder = 4; this.ionMesh.raycast = () => {};
    this.ionMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._ion = []; for (let i = 0; i < ION_MAX; i += 1) { this._ion.push({ life: 0, max: 1, x: 0, y: -80, z: 0, vx: 0, vy: 0, vz: 0, len: 1, yaw: 0, color: 0 }); this._hideInstance(this.ionMesh, i); }
    this.ionMesh.setColorAt(0, this.cyan); this.ionMesh.instanceMatrix.needsUpdate = true; this.scene?.add(this.ionMesh);
    this._hexGeo = new THREE.RingGeometry(0.84, 1, 6);
    this._hexMat = new THREE.MeshBasicMaterial({ color: 0x3ce8ff, transparent: true, opacity: 0.57, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    this.hexMesh = new THREE.InstancedMesh(this._hexGeo, this._hexMat, HEX_MAX);
    this.hexMesh.name = 'scifi-hex-shield-flash'; this.hexMesh.frustumCulled = false; this.hexMesh.renderOrder = 5; this.hexMesh.raycast = () => {};
    this.hexMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._hex = []; for (let i = 0; i < HEX_MAX; i += 1) { this._hex.push({ life: 0, max: HEX_LIFE, x: 0, y: 0, z: 0, yaw: 0, size: 1, color: 0 }); this._hideInstance(this.hexMesh, i); }
    this.hexMesh.setColorAt(0, this.cyan); this.hexMesh.instanceMatrix.needsUpdate = true; this.scene?.add(this.hexMesh);
    this._finGeo = new THREE.BoxGeometry(0.16, 0.2, 0.92);
    this._ringGeo = new THREE.TorusGeometry(0.3, 0.045, 6, 14);
    this._matCyan = new THREE.MeshBasicMaterial({ color: 0x3ce8ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    this._matAmber = new THREE.MeshBasicMaterial({ color: 0xff9a2e, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    this._prewarmGroup = new THREE.Group(); this._prewarmGroup.name = 'scifi-fx-prewarm'; this._prewarmGroup.position.set(0, -500, 0);
    for (const [geo, mat] of [[this._ionGeo, this._ionMat], [this._hexGeo, this._hexMat], [this._finGeo, this._matCyan], [this._ringGeo, this._matCyan]]) {
      const pm = new THREE.Mesh(geo, mat); pm.frustumCulled = false; pm.raycast = () => {}; this._prewarmGroup.add(pm);
    }
    this.scene?.add(this._prewarmGroup);
    this.conduits = [];
    for (const kart of this.karts) {
      if (!kart?.object3D) continue;
      const group = new THREE.Group(); group.name = `scifi-conduit-${kart.index ?? 0}`; group.visible = false;
      const fins = [];
      for (const sx of [-1, 1]) { const f = new THREE.Mesh(this._finGeo, this._matCyan || this._matAmber); f.position.set(sx * 0.68, 0.56, -0.42); f.rotation.x = 0.18; f.raycast = () => {}; group.add(f); fins.push(f); }
      const ring = new THREE.Mesh(this._ringGeo, this._matCyan); ring.position.set(0, 0.5, -1.08); ring.raycast = () => {}; group.add(ring);
      kart.object3D.add(group);
      this.conduits.push({ kart, group, fins, ring });
    }
    const on = (name, fn) => { this._offs.push(bus.on(name, (d) => { try { fn(d || {}); } catch (error) { console.warn('[scifi-fx]', name, error?.message || error); } })); };
    on('combat:damage', (d) => { this.spawnHex(d.kart, d.destroyed ? 1.5 : 1.0, 0); });
    on('kart:hit', (d) => { this.spawnHex(d.kart, 0.9, 1); });
    on('combat:upgraded', (d) => { this.spawnHex(d.kart, 1.25, d.kind === 'weapon' ? 0 : 1); });
  }

  _hideInstance(mesh, i) {
    this._p.set(0, -120, 0); this._q.identity(); this._s.setScalar(0.0001); this._m4.compose(this._p, this._q, this._s); mesh.setMatrixAt(i, this._m4);
  }

  spawnHex(kart, scale = 1, color = 0) {
    if (!kart?.position || this._hex.length === 0) return false;
    const slot = this._hex.find((h) => h.life <= 0) || this._hex[0];
    slot.life = HEX_LIFE; slot.max = HEX_LIFE; slot.x = kart.position.x; slot.y = kart.position.y + 0.78; slot.z = kart.position.z;
    slot.yaw = kart.heading || 0; slot.size = Math.max(0.6, Number(scale) || 1); slot.color = color ? 1 : 0;
    this.stats.hexSpawned += 1; this.stats.lastHexAt = this.time; this.stats.lastHexScale = slot.size;
    return true;
  }

  _spawnIon(kart, color) {
    if (!kart?.position) return;
    const slot = this._ion.find((p) => p.life <= 0) || this._ion[0];
    const h = kart.heading || 0, hx = Math.sin(h), hz = Math.cos(h), sp = Math.abs(Number(kart.speed) || 0);
    slot.life = 0.25 + Math.random() * 0.12; slot.max = slot.life; slot.x = kart.position.x - hx * 1.15 + (Math.random() - 0.5) * 0.35;
    slot.y = kart.position.y + 0.38 + Math.random() * 0.18; slot.z = kart.position.z - hz * 1.15 + (Math.random() - 0.5) * 0.35;
    slot.vx = -hx * (1.5 + Math.random() * 2.5) + (Math.random() - 0.5) * 0.7; slot.vy = 0.5 + Math.random() * 1.0; slot.vz = -hz * (1.5 + Math.random() * 2.5) + (Math.random() - 0.5) * 0.7;
    slot.len = 1.0 + Math.min(2.6, sp * 0.055); slot.yaw = h; slot.color = color;
    this.stats.ionSpawned += 1;
  }

  update(dt, time = 0) {
    dt = Math.min(0.1, Math.max(0, Number(dt) || 0)); this.time += dt;
    if (this._prewarmGroup && this.time > 0.25) this._prewarmGroup.visible = false;
    const pulse = 0.68 + 0.24 * Math.sin(this.time * 4.4);
    this._matCyan.opacity = pulse; this._matAmber.opacity = 0.62 + 0.22 * Math.sin(this.time * 4.4 + 1.1);
    let shown = 0;
    for (const rec of this.conduits) {
      const k = rec.kart, c = k?.combat || {};
      const wLv = Number(c.weaponLv) || 1, aLv = Number(c.armorLv) || 1;
      const show = !k.eliminated && (wLv >= 2 || aLv >= 2);
      rec.group.visible = show; if (show) shown += 1;
      rec.fins[0].visible = wLv >= 2; rec.fins[1].visible = aLv >= 2;
      rec.fins[0].material = wLv >= 3 ? this._matAmber : this._matCyan; rec.fins[1].material = aLv >= 3 ? this._matAmber : this._matCyan;
      rec.ring.visible = show; rec.ring.material = wLv >= 2 ? this._matCyan : this._matAmber;
    }
    this.stats.conduitsShown = shown;
    if (this.time <= 0.35) { this.ionMesh.visible = true; this.hexMesh.visible = true; }
    if (this.players.length > 1) { this.ionMesh.visible = false; this.hexMesh.visible = false; this._ionActive = 0; this._hexActive = 0; return; }
    // Drift / boost ion trails for local players (split-screen only P1 to protect 4P frame budget).
    const ionPlayerCount = this.players.length > 1 ? 1 : this.players.length;
    for (let pi = 0; pi < ionPlayerCount; pi += 1) { const k = this.players[pi];
      if (!k || k.eliminated) continue;
      const sp = Math.abs(Number(k.speed) || 0);
      const active = (k.drifting && sp > 6) || (k.boostTimer || 0) > 0 || (k.starTimer || 0) > 0;
      if (!active) continue;
      const last = k._scifiIonAt || 0;
      if (this.time - last < 0.024) continue;
      k._scifiIonAt = this.time; this._spawnIon(k, 0); if (this.time - last > 0.05 || (k.boostTimer || 0) > 0) this._spawnIon(k, 1);
    }
    let ionActive = 0;
    for (let i = 0; i < ION_MAX; i += 1) {
      const p = this._ion[i];
      if (p.life > 0) {
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 1.6 * dt;
        if (p.life > 0) {
          ionActive += 1; this._p.set(p.x, p.y, p.z); this._q.setFromAxisAngle(this._v.set(0, 1, 0), p.yaw);
          const k = Math.max(0.1, p.life / p.max); this._s.set(0.9 * k, 0.9 * k, p.len * (0.55 + 0.45 * k)); this._m4.compose(this._p, this._q, this._s);
          this.ionMesh.setMatrixAt(i, this._m4); this.ionMesh.setColorAt(i, p.color ? this.amber : this.cyan);
        } else this._hideInstance(this.ionMesh, i);
      }
    }
    this.ionMesh.instanceMatrix.needsUpdate = true; if (this.ionMesh.instanceColor) this.ionMesh.instanceColor.needsUpdate = true; this.ionMesh.visible = ionActive > 0 || this.time <= 0.35;
    let hexActive = 0;
    for (let i = 0; i < HEX_MAX; i += 1) {
      const h = this._hex[i];
      if (h.life > 0) {
        h.life -= dt;
        if (h.life > 0) {
          hexActive += 1; const t = 1 - h.life / h.max; const grow = 0.72 + 0.95 * t;
          this._p.set(h.x, h.y, h.z); this._q.setFromAxisAngle(this._v.set(0, 1, 0), h.yaw);
          this._s.set(grow * h.size, grow * h.size, 1); this._m4.compose(this._p, this._q, this._s);
          this.hexMesh.setMatrixAt(i, this._m4); this.hexMesh.setColorAt(i, h.color ? this.amber : this.cyan);
        } else this._hideInstance(this.hexMesh, i);
      }
    }
    this.hexMesh.instanceMatrix.needsUpdate = true; if (this.hexMesh.instanceColor) this.hexMesh.instanceColor.needsUpdate = true; this.hexMesh.visible = hexActive > 0 || this.time <= 0.35;
    this._ionActive = ionActive; this._hexActive = hexActive;
  }

  describe() {
    return {
      kind: 'scifi-combat-fx', conduitsShown: this.stats.conduitsShown, conduits: this.conduits.length,
      ion: { active: this._ionActive || 0, spawned: this.stats.ionSpawned, pool: ION_MAX },
      hex: { active: this._hexActive || 0, spawned: this.stats.hexSpawned, pool: HEX_MAX, life: HEX_LIFE, lastAt: +this.stats.lastHexAt.toFixed(3), lastScale: this.stats.lastHexScale },
      pools: { ion: ION_MAX, hex: HEX_MAX }, materials: 3, geometries: 4,
    };
  }

  dispose() {
    for (const off of this._offs) { try { if (typeof off === 'function') off(); } catch (error) { console.warn('[scifi-fx] off', error?.message || error); } }
    this._offs.length = 0;
    for (const rec of this.conduits) { rec.kart?.object3D?.remove?.(rec.group); }
    this.conduits.length = 0;
    if (this._prewarmGroup) { this.scene?.remove(this._prewarmGroup); this._prewarmGroup.clear?.(); this._prewarmGroup = null; }
    for (const mesh of [this.ionMesh, this.hexMesh]) { this.scene?.remove(mesh); mesh?.dispose?.(); }
    for (const geo of [this._ionGeo, this._hexGeo, this._finGeo, this._ringGeo]) geo?.dispose?.();
    for (const mat of [this._ionMat, this._hexMat, this._matCyan, this._matAmber]) mat?.dispose?.();
  }
}
