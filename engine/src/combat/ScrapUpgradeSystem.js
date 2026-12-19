// ScrapUpgradeSystem — Decision 90 Wave 1 (in-race scrap S, Lv1 -> Lv3 armor / weapon upgrades).
// One shared scrap pool per kart. Upgrades are confirmed by the player, take 0.5s, never slow the kart,
// and survive destruction / respawn (5s at the nearest checkpoint, 2s invulnerability).
import * as THREE from 'three';
import { bus } from '../events.js';
import { createScrapUpgradeArt, createScrapUpgradeVisuals, disposeScrapUpgradeArt } from './ScrapUpgradeVisuals.js';

export const ARMOR_COSTS = Object.freeze([180, 500]);
export const WEAPON_COSTS = Object.freeze([200, 520]);
export const ARMOR_MAX_FACTOR = Object.freeze([1, 1.3, 1.6]);
export const WEAPON_LEVEL_STATS = Object.freeze([
  Object.freeze({ damage: 1, cooldown: 1, range: 1, armorPen: 1 }),
  Object.freeze({ damage: 1.35, cooldown: 0.9, range: 1.1, armorPen: 1.15 }),
  Object.freeze({ damage: 1.8, cooldown: 0.78, range: 1.25, armorPen: 1.35 }),
]);
export const UPGRADE_DELAY = 0.5;
const DESTROY_RESPAWN = 5;
const RESPAWN_INVULN = 2;
const OVERTAKE_COOLDOWN = 8;
const BASE_ARMOR = 100;

const round2 = (v) => Math.round(v * 100) / 100;

export class ScrapUpgradeSystem {
  constructor({ karts = [], track = null, scene = null, baseArmor = BASE_ARMOR } = {}) {
    this.karts = karts;
    this.track = track;
    this.scene = scene;
    this.baseArmor = baseArmor;
    this.friendlyFire = false; // Decision 96: core mode turns this on so same-faction hits never damage
    this.time = 0;
    this._unsubs = [];
    this._overtakeAt = new Float64Array(Math.max(1, karts.length) * Math.max(1, karts.length)).fill(-1e9);
    this.art = createScrapUpgradeArt();
    for (const kart of karts) if (kart) this._initKart(kart);
    this._unsubs.push(bus.on('item:pickup', (d) => {
      if (d && d.kart) this.addScrap(d.kart, 10, 'scrap_box');
    }));
    this._unsubs.push(bus.on('kart:bump', (d) => this._onBump(d)));
  }

  _initKart(kart) {
    const state = {
      armorLv: 1, weaponLv: 1, scrapS: 0, armorInvested: 0, weaponInvested: 0,
      armorMax: this.baseArmor, armorHp: this.baseArmor, baseArmor: this.baseArmor,
      pending: null, destroyed: false, destroyedTimer: 0, suppressRespawn: false,
      readyArmor: false, readyWeapon: false, deaths: 0, kills: 0, prevPlace: kart.place ?? 1,
    };
    kart.combat = state;
    kart.takeCombatDamage = (amount, attacker, source) => this.damageKart(kart, amount, attacker, source);
    kart.weaponDamage = (base) => (Number(base) || 0) * WEAPON_LEVEL_STATS[state.weaponLv - 1].damage;
    kart.weaponCooldownFactor = () => WEAPON_LEVEL_STATS[state.weaponLv - 1].cooldown;
    kart.weaponRangeFactor = () => WEAPON_LEVEL_STATS[state.weaponLv - 1].range;
    kart.weaponArmorPenFactor = () => WEAPON_LEVEL_STATS[state.weaponLv - 1].armorPen;
    kart.upgradeVisuals = createScrapUpgradeVisuals(kart, this.art);
    this._refreshVisual(kart);
  }

  // ---------------------------------------------------------------- scrap sources
  addScrap(kart, amount, source = 'generic', { raw = false } = {}) {
    const s = kart?.combat;
    if (!s || s.destroyed || kart.eliminated) return 0;
    const value = Number(amount);
    if (!Number.isFinite(value) || value === 0) return 0;
    const fieldSize = this.karts.length;
    const half = Math.ceil(fieldSize / 2);
    const behind = (kart.place ?? 1) > half;
    const gain = raw ? value : value * (behind ? 1.5 : 1);
    s.scrapS = Math.max(0, s.scrapS + gain);
    this._refreshReady(kart, s, source);
    return gain;
  }

  _refreshReady(kart, s, source = null) {
    const armorCost = ARMOR_COSTS[s.armorLv - 1];
    const weaponCost = WEAPON_COSTS[s.weaponLv - 1];
    const readyArmor = s.armorLv < 3 && s.scrapS >= armorCost;
    const readyWeapon = s.weaponLv < 3 && s.scrapS >= weaponCost;
    if (readyArmor && !s.readyArmor) bus.emit('combat:ready', { kart, kind: 'armor', level: s.armorLv + 1, cost: armorCost, source });
    if (readyWeapon && !s.readyWeapon) bus.emit('combat:ready', { kart, kind: 'weapon', level: s.weaponLv + 1, cost: weaponCost, source });
    s.readyArmor = readyArmor;
    s.readyWeapon = readyWeapon;
  }

  /** Player-confirmed upgrade: deducts scrap immediately, applies after 0.5s without slowing the kart. */
  tryUpgrade(kart, kind) {
    const s = kart?.combat;
    if (!s || s.destroyed || kart.eliminated) return { ok: false, reason: 'destroyed' };
    if (kind !== 'armor' && kind !== 'weapon') return { ok: false, reason: 'bad_kind' };
    if (s.pending) return { ok: false, reason: 'busy', pending: { ...s.pending } };
    const lv = kind === 'armor' ? s.armorLv : s.weaponLv;
    if (lv >= 3) return { ok: false, reason: 'max' };
    const cost = kind === 'armor' ? ARMOR_COSTS[lv - 1] : WEAPON_COSTS[lv - 1];
    if (s.scrapS < cost - 1e-6) return { ok: false, reason: 'insufficient', cost, scrap: round2(s.scrapS) };
    s.scrapS = Math.max(0, s.scrapS - cost);
    s.pending = { kind, timer: UPGRADE_DELAY, cost, fromLevel: lv, toLevel: lv + 1 };
    s.readyArmor = false;
    s.readyWeapon = false;
    bus.emit('combat:upgradeStart', { kart, kind, level: lv + 1, cost, delay: UPGRADE_DELAY });
    return { ok: true, pending: true, kind, cost, fromLevel: lv, toLevel: lv + 1, delay: UPGRADE_DELAY, scrap: round2(s.scrapS) };
  }

  _applyPending(kart) {
    const s = kart.combat;
    const p = s.pending;
    s.pending = null;
    if (!p) return;
    if (p.kind === 'armor') {
      const oldMax = s.armorMax;
      s.armorLv = p.toLevel;
      s.armorInvested += p.cost;
      s.armorMax = Math.round(s.baseArmor * ARMOR_MAX_FACTOR[s.armorLv - 1]);
      s.armorHp = Math.min(s.armorMax, s.armorHp + (s.armorMax - oldMax));
    } else {
      s.weaponLv = p.toLevel;
      s.weaponInvested += p.cost;
    }
    this._refreshVisual(kart);
    this._refreshReady(kart, s, 'upgrade');
    bus.emit('combat:upgraded', { kart, kind: p.kind, level: p.toLevel, armorMax: s.armorMax, armorHp: s.armorHp, stats: this.getWeaponStats(kart) });
  }

  _refreshVisual(kart) {
    const s = kart?.combat;
    const v = kart?.upgradeVisuals;
    if (!s || !v) return;
    v.armor2.visible = s.armorLv >= 2;
    v.armor3.visible = s.armorLv >= 3;
    v.weapon2.visible = s.weaponLv >= 2;
    v.weapon3.visible = s.weaponLv >= 3;
  }

  // ---------------------------------------------------------------- damage / destruction
  _onBump(d) {
    if (!d || !d.a || !d.b) return;
    if (this.friendlyFire && d.a.faction !== undefined && d.a.faction === d.b.faction) return;
    const impact = Math.max(0, Number(d.impactSpeed) || 0);
    if (impact < 4) return;
    const raw = impact * 0.6;
    this.damageKart(d.a, raw, d.b, 'ram');
    this.damageKart(d.b, raw, d.a, 'ram');
  }

  damageKart(kart, rawDamage, attacker = null, source = 'unknown') {
    const s = kart?.combat;
    if (!s || s.destroyed || s.destroyedTimer > 0 || kart.eliminated) return { applied: false, reason: 'inactive' };
    if ((kart.ghostTimer || 0) > 0) return { applied: false, reason: 'ghost' };
    if ((kart.invulnTimer || 0) > 0 || (kart.starTimer || 0) > 0) return { applied: false, reason: 'immune' };
    if ((kart.deathShieldTimer || 0) > 0 && attacker && attacker !== kart && attacker.position) {
      const fx = Math.sin(kart.heading || 0), fz = Math.cos(kart.heading || 0);
      const dx = attacker.position.x - kart.position.x, dz = attacker.position.z - kart.position.z;
      if (dx * fx + dz * fz > -0.6) return { applied: false, reason: 'shield_front' };
    }
    if (this.friendlyFire && attacker && attacker !== kart && attacker.faction !== undefined && attacker.faction === kart.faction) {
      return { applied: false, reason: 'friendly' };
    }
    const raw = Number(rawDamage);
    if (!Number.isFinite(raw) || raw <= 0) return { applied: false, reason: 'zero' };
    // Weapon Lv2/Lv3 armor penetration (x1.15 / x1.35) applies to weapon sources, not ram/storm/hazard/probe.
    let amount = raw;
    const noPen = source === 'ram' || source === 'storm' || source === 'hazard' || source === 'probe';
    if (!noPen && attacker && attacker !== kart && typeof attacker.weaponArmorPenFactor === 'function') {
      const pen = Number(attacker.weaponArmorPenFactor());
      if (Number.isFinite(pen) && pen > 0) amount *= pen;
    }
    // WPN-04 hydraulic ram shield: charging ram hits much harder.
    if (attacker && attacker !== kart && (attacker.deathShieldTimer || 0) > 0 && source === 'ram') amount *= 1.8;
    // Armor Lv2: -10% incoming; Lv3: another -10% (stacks with Lv2 -> 0.81).
    let factor = 1;
    if (s.armorLv >= 2) factor *= 0.9;
    if (s.armorLv >= 3) factor *= 0.9;
    amount *= factor;
    const before = s.armorHp;
    s.armorHp = Math.max(0, before - amount);
    const actual = before - s.armorHp;
    if (attacker && attacker !== kart && attacker.combat && actual > 0) {
      this.addScrap(attacker, actual * 0.3, 'armor_damage');
    }
    let destroyed = false;
    if (before > 0 && s.armorHp <= 0) {
      if (attacker && attacker !== kart && attacker.combat) {
        this.addScrap(attacker, 40, 'armor_break');
        attacker.combat.kills += 1;
      }
      destroyed = true;
      bus.emit('combat:damage', { kart, attacker, source, raw, actual, armorHp: s.armorHp, destroyed });
      this._destroy(kart, attacker, source);
    } else {
      bus.emit('combat:damage', { kart, attacker, source, raw, actual, armorHp: s.armorHp, destroyed });
    }
    return { applied: true, actual, armorHp: s.armorHp, destroyed };
  }

  _destroy(kart, attacker, source) {
    const s = kart.combat;
    if (s.destroyed) return;
    s.destroyed = true;
    s.destroyedTimer = DESTROY_RESPAWN;
    s.deaths += 1;
    if (s.pending) {
      s.scrapS += s.pending.cost;
      s.pending = null;
      this._refreshReady(kart, s, 'refund');
    }
    kart.controlsLocked = true;
    kart.respawnTimer = Math.max(kart.respawnTimer || 0, DESTROY_RESPAWN);
    kart.velocity.set(0, 0, 0);
    kart.speed = 0;
    kart.boostTimer = 0;
    kart.starTimer = 0;
    if (attacker && attacker !== kart && attacker.combat) this.addScrap(attacker, 80, 'armor_kill');
    bus.emit('combat:destroyed', { kart, attacker, source, respawnIn: DESTROY_RESPAWN });
  }

  _respawnDestroyed(kart) {
    const s = kart.combat;
    s.destroyed = false;
    s.destroyedTimer = 0;
    if (s.suppressRespawn || kart.eliminated) {
      s.armorHp = 0;
      return;
    }
    s.armorHp = s.armorMax;
    try { kart.respawn?.(kart.trackT); } catch (error) { console.warn('[upgrades] respawn failed', error); }
    kart.respawnInvuln = RESPAWN_INVULN;
    kart.invulnTimer = RESPAWN_INVULN;
    kart.controlsLocked = false;
    bus.emit('combat:respawned', {
      kart,
      armorHp: s.armorHp, armorMax: s.armorMax, armorLv: s.armorLv, weaponLv: s.weaponLv, scrapS: round2(s.scrapS),
    });
  }

  // ---------------------------------------------------------------- per-frame
  update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const halfW = (this.track?.roadWidth ?? 16) / 2;
    for (const kart of this.karts) {
      const s = kart?.combat;
      if (!s) continue;
      if (s.destroyedTimer > 0) {
        s.destroyedTimer -= dt;
        if (s.destroyedTimer <= 0) this._respawnDestroyed(kart);
      }
      if (s.pending) {
        s.pending.timer -= dt;
        if (s.pending.timer <= 0) this._applyPending(kart);
      }
      if (s.destroyed || kart.eliminated) continue;
      if (kart.drifting && (kart.driftTime || 0) >= 1.5) {
        const nearEdge = Math.abs(kart.lateral || 0) > halfW - 1;
        this.addScrap(kart, (nearEdge ? 6 : 4) * dt, 'drift');
      }
      if (!kart.isLocalPlayer && !s.pending) {
        if (s.readyArmor) this.tryUpgrade(kart, 'armor');
        else if (s.readyWeapon) this.tryUpgrade(kart, 'weapon');
      }
      this._creditOvertakes(kart);
    }
  }

  _creditOvertakes(kart) {
    const s = kart.combat;
    const now = kart.place ?? s.prevPlace;
    const old = s.prevPlace;
    if (now < old) {
      const n = this.karts.length;
      for (const other of this.karts) {
        if (!other || other === kart || other.eliminated) continue;
        const p = other.place ?? 0;
        if (p <= now || p > old) continue;
        const key = kart.index * n + other.index;
        if (this.time - this._overtakeAt[key] < OVERTAKE_COOLDOWN) continue;
        const dx = (kart.position?.x ?? 0) - (other.position?.x ?? 0);
        const dz = (kart.position?.z ?? 0) - (other.position?.z ?? 0);
        const close = dx * dx + dz * dz < 9;
        this._overtakeAt[key] = this.time;
        this.addScrap(kart, close ? 23 : 15, 'overtake');
      }
    }
    s.prevPlace = now;
  }

  // ---------------------------------------------------------------- queries / cleanup
  getWeaponStats(kart) {
    const s = kart?.combat;
    if (!s) return { ...WEAPON_LEVEL_STATS[0] };
    return { ...WEAPON_LEVEL_STATS[s.weaponLv - 1] };
  }

  getState(kart) {
    const s = kart?.combat;
    if (!s) return null;
    return {
      armorLv: s.armorLv, weaponLv: s.weaponLv,
      scrapS: round2(s.scrapS),
      armorHp: round2(s.armorHp), armorMax: s.armorMax,
      armorInvested: s.armorInvested, weaponInvested: s.weaponInvested,
      nextArmorCost: s.armorLv < 3 ? ARMOR_COSTS[s.armorLv - 1] : null,
      nextWeaponCost: s.weaponLv < 3 ? WEAPON_COSTS[s.weaponLv - 1] : null,
      readyArmor: s.readyArmor, readyWeapon: s.readyWeapon,
      pending: s.pending ? { ...s.pending } : null,
      destroyed: s.destroyed, destroyedTimer: round2(s.destroyedTimer),
      deaths: s.deaths, kills: s.kills,
      armorDamageFactor: s.armorLv === 1 ? 1 : s.armorLv === 2 ? 0.9 : 0.81,
      weaponStats: this.getWeaponStats(kart),
      visuals: kart.upgradeVisuals ? {
        armor2: kart.upgradeVisuals.armor2.visible, armor3: kart.upgradeVisuals.armor3.visible,
        weapon2: kart.upgradeVisuals.weapon2.visible, weapon3: kart.upgradeVisuals.weapon3.visible,
      } : null,
    };
  }

  dispose() {
    for (const off of this._unsubs) {
      try { if (typeof off === 'function') off(); } catch (error) { console.warn('[upgrades] unsubscribe failed', error); }
    }
    this._unsubs.length = 0;
    for (const kart of this.karts) {
      const v = kart?.upgradeVisuals;
      if (typeof v?.dispose === 'function') v.dispose();
      else if (v?.host) v.host.remove(v.armor2, v.armor3, v.weapon2, v.weapon3);
      if (kart) {
        delete kart.upgradeVisuals;
        delete kart.combat;
        delete kart.takeCombatDamage;
        delete kart.weaponDamage;
        delete kart.weaponCooldownFactor;
        delete kart.weaponRangeFactor;
        delete kart.weaponArmorPenFactor;
      }
    }
    disposeScrapUpgradeArt(this.art);
    this.art = null;
    this.karts = [];
  }
}
