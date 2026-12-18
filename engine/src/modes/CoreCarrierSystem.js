// CoreCarrierSystem — 「夺取高熵核心」 rule module (Decision 90 §6③).
// One neutral core at a time; 3 mine points rotate every spawn, 4 faction bases, carrier speed x0.85,
// +25 score/s while carrying, +300 on delivery, +150 for destroying a carrier; destroyed drops core (5s lockout).
import * as THREE from 'three';

const SPAWN_INTERVAL = 25;
const DELIVERY_INTERVAL = 20;
const PICKUP_RADIUS = 3;
const DELIVERY_RADIUS = 4;
const DROP_LOCKOUT = 5;
const CARRY_RATE = 25;
const DELIVERY_POINTS = 300;
const CARRIER_KILL_POINTS = 150;
const SCORE_TO_WIN = 1200;
const TIME_LIMIT = 240;
const MINE_TS = [0.2, 0.5, 0.8];
const BASE_TS = [0.125, 0.375, 0.625, 0.875];
const FACTION_COLORS = [0xffb454, 0x4fc3f7, 0x81c784, 0xe57373];

export class CoreCarrierSystem {
  constructor({ scene, track, karts, upgrades, onScore }) {
    this.track = track;
    this.karts = karts;
    this.upgrades = upgrades;
    this.onScore = onScore;
    this.group = new THREE.Group();
    this.group.name = 'core-objective';
    this.mines = MINE_TS.map((t) => this._pointAt(t, 0));
    this.bases = BASE_TS.map((t, i) => ({ point: this._pointAt(t, 0), faction: i }));
    this.core = {
      active: false, carried: false, carrier: null, dropped: false,
      position: new THREE.Vector3(), pickupLock: 0, nextSpawn: SPAWN_INTERVAL,
      mineIndex: -1, spawnCount: 0, deliveries: 0,
    };
    this._mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.25, 1),
      new THREE.MeshStandardMaterial({ color: 0xffb454, emissive: 0xff7a1a, emissiveIntensity: 1.6, roughness: 0.3 }),
    );
    this._mesh.visible = false;
    this._halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.12, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85 }),
    );
    this._mesh.add(this._halo);
    this.group.add(this._mesh);
    const baseGeo = new THREE.CylinderGeometry(2.6, 2.6, 0.2, 24);
    this._baseMeshes = this.bases.map((b) => {
      const m = new THREE.Mesh(baseGeo, new THREE.MeshBasicMaterial({ color: FACTION_COLORS[b.faction], transparent: true, opacity: 0.55 }));
      m.position.set(b.point.x, b.point.y + 0.15, b.point.z);
      this.group.add(m);
      return m;
    });
    const mineGeo = new THREE.RingGeometry(2.0, 2.7, 24).rotateX(-Math.PI / 2);
    for (const mine of this.mines) {
      const ring = new THREE.Mesh(mineGeo, new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
      ring.position.set(mine.x, mine.y + 0.08, mine.z);
      this.group.add(ring);
    }
    this._baseGeo = baseGeo;
    this._mineGeo = mineGeo;
    scene?.add(this.group);
    for (const kart of karts) {
      kart.faction = (kart.index || 0) % 4;
      kart.coreDeliveries = 0;
      kart.coreCarrier = false;
    }
  }

  _pointAt(t, lateral) {
    const p = this.track.getPointAt(t);
    const tan = this.track.getTangentAt(t);
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    return new THREE.Vector3(p.x + right.x * lateral, p.y || 0, p.z + right.z * lateral);
  }

  _spawn() {
    const c = this.core;
    if (c.active) return;
    c.active = true; c.carried = false; c.dropped = false; c.carrier = null;
    c.spawnCount += 1;
    c.mineIndex = (c.mineIndex + 1) % this.mines.length;
    const p = this.mines[c.mineIndex];
    c.position.copy(p);
    c.pickupLock = 0;
    c.nextSpawn = SPAWN_INTERVAL;
  }

  forceSpawn() { this.core.nextSpawn = 0; this._spawn(); }

  _pickup(kart) {
    const c = this.core;
    if (!c.active || c.carried || kart.eliminated || (kart.combat && kart.combat.destroyed)) return false;
    c.carried = true; c.dropped = false; c.carrier = kart; c.pickupLock = 0;
    kart.coreCarrier = true;
    return true;
  }

  _drop(by = null, lock = DROP_LOCKOUT) {
    const c = this.core;
    if (!c.active) return;
    const carrier = c.carrier;
    if (carrier) {
      carrier.coreCarrier = false;
      c.position.copy(carrier.position);
    }
    c.carried = false; c.carrier = null; c.dropped = true; c.pickupLock = lock;
  }

  _deliver(kart) {
    const c = this.core;
    c.active = false; c.carried = false; c.dropped = false; c.carrier = null;
    c.pickupLock = 0; c.nextSpawn = DELIVERY_INTERVAL;
    kart.coreCarrier = false;
    kart.coreDeliveries = (kart.coreDeliveries || 0) + 1;
    c.deliveries += 1;
    kart.modeScore = (kart.modeScore || 0) + DELIVERY_POINTS;
    this.onScore?.(kart, DELIVERY_POINTS, 'core_delivery');
    return true;
  }

  /** Called by RaceModeController when a kart is destroyed. */
  onKartDestroyed(kart, attacker) {
    const c = this.core;
    if (kart.coreCarrier) {
      this._drop(attacker, DROP_LOCKOUT);
      if (attacker && attacker !== kart) {
        attacker.modeScore = (attacker.modeScore || 0) + CARRIER_KILL_POINTS;
        this.onScore?.(attacker, CARRIER_KILL_POINTS, 'core_carrier_kill');
      }
    }
  }

  update(dt, active) {
    const c = this.core;
    if (!active || !(dt > 0)) { this._syncMesh(); return; }
    if (!c.active) {
      c.nextSpawn -= dt;
      if (c.nextSpawn <= 0) this._spawn();
      this._syncMesh();
      return;
    }
    if (c.carried && c.carrier) {
      const carrier = c.carrier;
      c.position.copy(carrier.position);
      carrier.modeScore = (carrier.modeScore || 0) + CARRY_RATE * dt;
      const base = this.bases[carrier.faction || 0];
      const dx = carrier.position.x - base.point.x, dz = carrier.position.z - base.point.z;
      if (dx * dx + dz * dz <= DELIVERY_RADIUS * DELIVERY_RADIUS) this._deliver(carrier);
    } else {
      if (c.pickupLock > 0) c.pickupLock = Math.max(0, c.pickupLock - dt);
      if (c.pickupLock <= 0) {
        for (const k of this.karts) {
          if (!k || k.eliminated || (k.combat && k.combat.destroyed)) continue;
          const dx = k.position.x - c.position.x, dz = k.position.z - c.position.z;
          if (dx * dx + dz * dz <= PICKUP_RADIUS * PICKUP_RADIUS) { this._pickup(k); break; }
        }
      }
    }
    this._syncMesh();
  }

  _syncMesh() {
    const c = this.core;
    this._mesh.visible = c.active;
    if (!c.active) return;
    this._mesh.position.set(c.position.x, c.position.y + 2.2, c.position.z);
    this._mesh.rotation.y += 0.03;
    this._halo.rotation.z += 0.06;
  }

  leader() {
    let best = null;
    for (const k of this.karts) {
      if (!best || (k.modeScore || 0) > (best.modeScore || 0)) best = k;
    }
    return best;
  }

  shouldEnd(active) {
    if (!active) return null;
    if (this.core.deliveries >= 0 && this.leader() && (this.leader().modeScore || 0) >= SCORE_TO_WIN) return 'score';
    return null;
  }

  describe() {
    const c = this.core;
    return {
      active: c.active, carried: c.carried, dropped: c.dropped,
      carrier: c.carrier ? (c.carrier.isLocalPlayer ? `P${(c.carrier.playerSlot ?? 0) + 1}` : c.carrier.character?.name) : null,
      carrierIndex: c.carrier?.index ?? null,
      nextSpawn: Math.max(0, Math.round(c.nextSpawn * 10) / 10),
      pickupLock: Math.max(0, Math.round(c.pickupLock * 10) / 10),
      deliveries: c.deliveries,
      mines: this.mines.length, bases: this.bases.length,
      timeLimit: TIME_LIMIT, scoreToWin: SCORE_TO_WIN, carryRate: CARRY_RATE,
    };
  }

  dispose() {
    if (this.group.parent) this.group.parent.remove(this.group);
    this.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) m.dispose?.();
    });
  }
}

export const CORE_RULES = Object.freeze({ SPAWN_INTERVAL, DELIVERY_INTERVAL, PICKUP_RADIUS, DELIVERY_RADIUS, DROP_LOCKOUT, CARRY_RATE, DELIVERY_POINTS, CARRIER_KILL_POINTS, SCORE_TO_WIN, TIME_LIMIT });
