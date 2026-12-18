// SurvivalHazardSystem — 「存活赛」 industrial hazards (Decision 90 §6⑤).
// Four hazard families, count scaled 1x/2x/4x by tier: scrap roller, fire vent gate, falling rocks, rogue turret.
// Each hazard follows a warning -> active cycle; damage goes through ScrapUpgradeSystem (armor reduction applies),
// and hazards never award scrap (environment damage gives no S).
import * as THREE from 'three';

const TYPES = ['roller', 'fire', 'rocks', 'turret'];
const SPEC = {
  roller: { period: 6, warn: 1.5, active: 0.35, damage: 45 },
  fire: { period: 9, warn: 2, active: 1.5, dps: 60 },
  rocks: { period: 7, warn: 2, active: 0.4, damage: 40, slow: 2 },
  turret: { period: 5, warn: 1.2, active: 0.8, dps: 25, hp: 30 },
};

export class SurvivalHazardSystem {
  constructor({ scene, track, karts, upgrades, tier = 1, onScore }) {
    this.track = track;
    this.karts = karts;
    this.upgrades = upgrades;
    this.tier = tier;
    this.onScore = onScore;
    this.group = new THREE.Group();
    this.group.name = 'survival-hazards';
    this.hazards = [];
    this._geos = [];
    this._mats = [];
    this._halfW = Math.max(8, (track?.roadWidth || 16) / 2);
    const mats = {
      warn: this._mat(new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.55, side: THREE.DoubleSide })),
      amber: this._mat(new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0.5, side: THREE.DoubleSide })),
      steel: this._mat(new THREE.MeshStandardMaterial({ color: 0x4a535c, roughness: 0.55, metalness: 0.6 })),
      fire: this._mat(new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })),
      rock: this._mat(new THREE.MeshStandardMaterial({ color: 0x6b5a48, roughness: 0.9 })),
      turret: this._mat(new THREE.MeshStandardMaterial({ color: 0x2e3236, roughness: 0.5, metalness: 0.5 })),
      red: this._mat(new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.7, side: THREE.DoubleSide })),
    };
    this.mats = mats;
    const ringGeo = this._geo(new THREE.RingGeometry(2.6, 3.2, 24).rotateX(-Math.PI / 2));
    for (let typeIndex = 0; typeIndex < TYPES.length; typeIndex++) {
      const type = TYPES[typeIndex];
      for (let i = 0; i < tier; i++) {
        const t = ((typeIndex + i * 4 + 0.5) / (4 * tier)) % 1;
        const lateral = type === 'fire' ? 0 : (((typeIndex + i) % 2 === 0 ? -1 : 1) * this._halfW * 0.42);
        const p = this._pointAt(t, lateral);
        const h = {
          type, t, lateral, spec: SPEC[type], group: new THREE.Group(),
          ring: null, body: null, parts: [], offset: i * 1.37 + typeIndex * 0.7,
          hit: new Set(), lastPhase: Infinity, destroyed: false, hp: SPEC[type].hp || 0,
        };
        h.ring = new THREE.Mesh(ringGeo, type === 'turret' ? mats.red : mats.warn);
        h.ring.position.set(p.x, (p.y || 0) + 0.08, p.z);
        if (type === 'fire') h.ring.scale.setScalar(2.2);
        h.group.add(h.ring);
        if (type === 'roller') {
          const geo = this._geo(new THREE.CylinderGeometry(1.9, 1.9, 4.2, 12).rotateZ(Math.PI / 2));
          h.body = new THREE.Mesh(geo, mats.steel);
          this._place(h.body, p, 1.9);
        } else if (type === 'fire') {
          const geo = this._geo(new THREE.PlaneGeometry(this._halfW * 2, 4.5));
          h.body = new THREE.Mesh(geo, mats.fire);
          this._place(h.body, p, 2.25);
        } else if (type === 'rocks') {
          h.body = new THREE.Group();
          const geo = this._geo(new THREE.DodecahedronGeometry(1.7, 0));
          for (const lateralOff of [-0.5, 0, 0.5]) {
            const rp = this._pointAt(t, lateral + lateralOff * this._halfW);
            const rock = new THREE.Mesh(geo, mats.rock);
            rock.position.set(rp.x, (rp.y || 0) + 14, rp.z);
            rock.userData.baseY = (rp.y || 0);
            h.body.add(rock);
            h.parts.push(rock);
          }
        } else {
          const geo = this._geo(new THREE.CylinderGeometry(1.3, 1.7, 2.2, 8));
          h.body = new THREE.Mesh(geo, mats.turret);
          this._place(h.body, p, 1.1);
          const lineGeo = this._geo(new THREE.PlaneGeometry(1.2, 9).rotateX(-Math.PI / 2));
          h.aim = new THREE.Mesh(lineGeo, mats.red);
          h.aim.position.set(p.x, (p.y || 0) + 0.12, p.z);
          h.group.add(h.aim);
        }
        h.group.add(h.body);
        this.group.add(h.group);
        this.hazards.push(h);
      }
    }
    scene?.add(this.group);
  }

  _geo(g) { this._geos.push(g); return g; }
  _mat(m) { this._mats.push(m); return m; }
  _place(mesh, p, y) { mesh.position.set(p.x, (p.y || 0) + y, p.z); }

  _pointAt(t, lateral) {
    const point = this.track.getPointAt(t);
    const tan = this.track.getTangentAt(t);
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    return new THREE.Vector3(point.x + right.x * lateral, point.y || 0, point.z + right.z * lateral);
  }

  _alongAndLateral(kart, hazard) {
    const kt = kart.trackT ?? 0;
    let d = kt - hazard.t;
    d = ((d + 1.5) % 1) - 0.5;
    return { along: Math.abs(d) * (this.track.length || 1), dl: Math.abs((kart.lateral ?? 0) - hazard.lateral) };
  }

  _apply(kart, amount) {
    if (!kart || kart.eliminated) return false;
    const res = this.upgrades?.damageKart?.(kart, amount, null, 'hazard');
    return Boolean(res && res.applied);
  }

  update(dt, active, modeTime) {
    if (!(dt > 0) || !active) return;
    const time = Number.isFinite(modeTime) ? modeTime : 0;
    for (const h of this.hazards) {
      if (h.destroyed) continue;
      const phase = ((time + h.offset) % h.spec.period + h.spec.period) % h.spec.period;
      if (phase < h.lastPhase) h.hit.clear();
      h.lastPhase = phase;
      const activeWindow = phase < h.spec.active;
      const warning = !activeWindow && phase >= h.spec.period - h.spec.warn;
      if (h.ring) h.ring.material = activeWindow ? (h.type === 'turret' ? this.mats.red : this.mats.amber) : (h.type === 'turret' ? this.mats.red : this.mats.warn);
      h.ring.visible = activeWindow || warning;
      if (h.type === 'roller') {
        h.body.position.y = (h.ring.position.y - 0.08) + 1.9;
        if (activeWindow) {
          for (const k of this.karts) {
            if (!k || k.eliminated || h.hit.has(k.index)) continue;
            const { along, dl } = this._alongAndLateral(k, h);
            if (along < 4.5 && dl < 4.5 && this._apply(k, h.spec.damage)) {
              h.hit.add(k.index);
              k.applyHit?.('tumble');
              if (k.spinTimer > 0) { k.spinTimer = Math.max(k.spinTimer, 2); k.spinDuration = Math.max(k.spinDuration, 2); }
            }
          }
        }
      } else if (h.type === 'fire') {
        h.body.visible = activeWindow;
        if (activeWindow) {
          for (const k of this.karts) {
            if (!k || k.eliminated) continue;
            const { along } = this._alongAndLateral(k, h);
            if (along < 3) this._apply(k, h.spec.dps * dt);
          }
        }
      } else if (h.type === 'rocks') {
        const fall = activeWindow ? 1 - phase / h.spec.active : 0;
        for (const rock of h.parts) {
          const ground = rock.userData.baseY || 0;
          rock.position.y = ground + 14 * Math.max(0, 1 - fall) + 1.7;
          rock.visible = warning || activeWindow;
        }
        if (activeWindow) {
          for (const k of this.karts) {
            if (!k || k.eliminated || h.hit.has(k.index)) continue;
            const { along, dl } = this._alongAndLateral(k, h);
            if (along < 4 && dl < this._halfW * 0.62 && this._apply(k, h.spec.damage)) {
              h.hit.add(k.index);
              k.slowTimer = Math.max(k.slowTimer || 0, h.spec.slow || 2);
            }
          }
        }
      } else if (h.type === 'turret') {
        h.aim.visible = warning || activeWindow;
        h.body.rotation.y += dt * 2;
        if (activeWindow) {
          for (const k of this.karts) {
            if (!k || k.eliminated) continue;
            const { along, dl } = this._alongAndLateral(k, h);
            if (along < 6 && dl < 4.5) this._apply(k, h.spec.dps * dt);
          }
        }
      }
    }
  }

  /** A kart using an item near a live turret destroys it (prototype: one shot). */
  hitTurretsByKart(kart, radius = 16) {
    let destroyed = 0;
    if (!kart) return 0;
    for (const h of this.hazards) {
      if (h.type !== 'turret' || h.destroyed) continue;
      const p = h.ring.position;
      const dx = kart.position.x - p.x, dz = kart.position.z - p.z;
      if (dx * dx + dz * dz > radius * radius) continue;
      h.destroyed = true;
      h.group.visible = false;
      destroyed += 1;
      this.onScore?.(kart, 20, 'hazard_destroyed');
    }
    return destroyed;
  }

  activeCounts() {
    const out = { roller: 0, fire: 0, rocks: 0, turret: 0, destroyedTurrets: 0 };
    for (const h of this.hazards) {
      if (h.destroyed) { if (h.type === 'turret') out.destroyedTurrets += 1; continue; }
      out[h.type] += 1;
    }
    return out;
  }

  describe() {
    return {
      tier: this.tier, total: this.hazards.length, counts: this.activeCounts(),
      duration: SURVIVAL_RULES.duration, lives: SURVIVAL_RULES.lives,
      periods: Object.fromEntries(Object.entries(SPEC).map(([k, v]) => [k, { period: v.period, warn: v.warn, active: v.active, damage: v.damage ?? v.dps }])),
    };
  }

  dispose() {
    if (this.group.parent) this.group.parent.remove(this.group);
    for (const g of this._geos) g.dispose?.();
    for (const m of this._mats) m.dispose?.();
    this.hazards.length = 0;
    this.karts = [];
  }
}

export const SURVIVAL_RULES = Object.freeze({ duration: 180, lives: 2, respawnPenalty: 80, survivalScoreEvery: 5, survivalScore: 10, survivalScrapPerSecond: 3, killScore: 80, turretKillScore: 20, damageScoreFactor: 0.2 });
