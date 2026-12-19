// CombatFeelAndDriftJuice — Decision 96 Wave 2 3C juice.
// - three-stage drift (blue -> orange -> purple) turbo burst with extra boost, FOV kick and longer flames
// - 35-45ms local hit-stop, camera shake, metal sparks, root jitter and ~80ms white flash on hit / ram
// - armor breach explosion cue through the existing effects pool.
// The colored drift sparks / flames themselves are emitted by effects.js (anchors come from the canon rigs).
import * as THREE from 'three';
import { bus } from '../events.js';

const FLASH_TIME = 0.08;
const JITTER_TIME = 0.22;
const HIT_STOP = 0.04;
const MAX_KICK = 14;

function safeNum(v, d = 0) { return Number.isFinite(Number(v)) ? Number(v) : d; }

export class CombatFeelAndDriftJuice {
  constructor({ karts = [], players = [], chases = [], cameras = [], effects = null, scene = null } = {}) {
    this.karts = karts;
    this.players = players;
    this.chases = chases;
    this.cameras = cameras;
    this.effects = effects;
    this.scene = scene;
    this.slotKick = [0, 0, 0, 0];
    this.kartFx = new Map();
    this.stats = { turboBursts: 0, hits: 0, flashOn: 0, shakes: 0 };
    for (const kart of karts) if (kart) this.kartFx.set(kart, { flash: 0, jitter: 0, jitterAmp: 0, flashOn: false, flashTime: 0, time: 0, entries: [] });
    this._unsubs = [];
    const on = (name, fn) => this._unsubs.push(bus.on(name, (d) => { try { fn(d || {}); } catch (error) { console.warn('[juice] handler failed', name, error); } }));
    on('kart:miniTurbo', (d) => this._onMiniTurbo(d));
    on('kart:boost', (d) => this._onBoost(d));
    on('combat:damage', (d) => this._onDamage(d));
    on('kart:bump', (d) => this._onBump(d));
    on('combat:destroyed', (d) => this._onDestroyed(d));
  }

  _slotOf(kart) { return kart ? this.players.indexOf(kart) : -1; }

  _kick(slot, amount) {
    if (slot < 0 || slot >= 4) return;
    this.slotKick[slot] = Math.min(MAX_KICK, Math.max(this.slotKick[slot], amount));
  }

  _shake(slot, amount) {
    if (slot < 0) return;
    const chase = this.chases[slot];
    if (chase && typeof chase.addShake === 'function') {
      chase.addShake(amount);
      this.stats.shakes += 1;
    }
  }

  _onMiniTurbo({ kart, level }) {
    if (!kart) return;
    const lv = Math.max(1, Math.min(3, Math.round(safeNum(level, 1))));
    // Perceptible turbo burst: extra boost time + strength, longer flames and a camera FOV stretch.
    if (typeof kart.applyBoost === 'function') kart.applyBoost(0.8 + 0.2 * lv, 0.85 + 0.1 * lv, 'miniTurboJuice');
    const slot = this._slotOf(kart);
    this._kick(slot, 5 + lv * 2.2);
    this._shake(slot, 0.12 + lv * 0.04);
    this.stats.turboBursts += 1;
    const fx = this.kartFx.get(kart);
    if (fx) { fx.jitter = Math.max(fx.jitter, 0.08); fx.jitterAmp = 0.25; }
  }

  _onBoost({ kart, source }) {
    const slot = this._slotOf(kart);
    if (slot < 0) return;
    if (source !== 'miniTurboJuice') this._kick(slot, 2.5);
  }

  _entriesFor(kart) {
    let fx = this.kartFx.get(kart);
    if (!fx) { fx = { flash: 0, jitter: 0, jitterAmp: 0, flashOn: false, flashTime: 0, time: 0, entries: [] }; this.kartFx.set(kart, fx); }
    return fx;
  }

  _flashOn(kart, fx) {
    if (fx.flashOn) return;
    fx.entries.length = 0;
    const root = kart.model?.root;
    if (root) {
      const seen = new Set();
      root.traverse((node) => {
        if (!node.isMesh || node.userData?.noFlash) return;
        const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
        for (const mat of mats) {
          if (!mat || seen.has(mat)) continue;
          seen.add(mat);
          const entry = { mat, emissive: null, emissiveIntensity: 0, color: null };
          if (mat.emissive) {
            entry.emissive = mat.emissive.clone();
            entry.emissiveIntensity = mat.emissiveIntensity;
            mat.emissive.setHex(0xffffff);
            mat.emissiveIntensity = 2.2;
          } else if (mat.color) {
            entry.color = mat.color.clone();
            mat.color.setHex(0xffffff);
          }
          mat.needsUpdate = true;
          fx.entries.push(entry);
        }
      });
    }
    fx.flashOn = true;
    this.stats.flashOn += 1;
  }

  _flashOff(kart, fx) {
    if (!fx.flashOn) return;
    for (const entry of fx.entries) {
      if (entry.emissive && entry.mat.emissive) {
        entry.mat.emissive.copy(entry.emissive);
        entry.mat.emissiveIntensity = entry.emissiveIntensity;
      } else if (entry.color && entry.mat.color) {
        entry.mat.color.copy(entry.color);
      }
      entry.mat.needsUpdate = true;
    }
    fx.entries.length = 0;
    fx.flashOn = false;
    const root = kart.model?.root;
    if (root) { root.position.x = 0; root.position.z = 0; }
  }

  _hitFeedback(victim, attacker, strength) {
    if (!victim) return;
    const s = Math.max(0.15, Math.min(1.2, safeNum(strength, 0.4)));
    const fx = this._entriesFor(victim);
    this._flashOn(victim, fx);
    fx.flash = FLASH_TIME;
    fx.flashTime = FLASH_TIME;
    fx.time = 0;
    fx.jitter = JITTER_TIME;
    fx.jitterAmp = 0.055 + s * 0.055;
    victim.hitFreezeTimer = Math.max(safeNum(victim.hitFreezeTimer, 0), HIT_STOP);
    const victimSlot = this._slotOf(victim);
    const attackerSlot = this._slotOf(attacker);
    if (victimSlot >= 0) {
      this._shake(victimSlot, 0.28 + s * 0.28);
      this._kick(victimSlot, 2.5 + s * 2.5);
    }
    if (attackerSlot >= 0 && attackerSlot !== victimSlot) {
      this._shake(attackerSlot, 0.15 + s * 0.2);
    }
    this.stats.hits += 1;
  }

  _onDamage({ kart, attacker, actual, destroyed, source }) {
    const amount = safeNum(actual, 0);
    if (!kart || amount <= 0) return;
    const strength = Math.min(1, amount / 45 + (destroyed ? 0.35 : 0));
    this._hitFeedback(kart, attacker, strength);
    if (destroyed && !['bomb_box', 'cruise_missile'].includes(source)) {
      if (this.effects && typeof this.effects.burst === 'function') {
        this.effects.burst('explosion', kart.position, { radius: 5.5, kind: 'vehicle_armor' });
      }
    }
  }

  _onBump({ a, b, intensity }) {
    const s = Math.max(0.1, Math.min(1, safeNum(intensity, 0.3)));
    for (const kart of [a, b]) {
      if (!kart) continue;
      const slot = this._slotOf(kart);
      if (slot >= 0) { this._shake(slot, 0.08 + s * 0.16); this._kick(slot, 1.5 + s * 1.5); }
    }
  }

  _onDestroyed({ kart }) {
    if (!kart) return;
    const fx = this._entriesFor(kart);
    fx.flash = FLASH_TIME;
    fx.jitter = JITTER_TIME * 1.5;
    fx.jitterAmp = 0.11;
  }

  update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    for (let i = 0; i < 4; i += 1) {
      if (this.slotKick[i] > 0) {
        this.slotKick[i] *= Math.exp(-5.5 * dt);
        if (this.slotKick[i] < 0.04) this.slotKick[i] = 0;
      }
    }
    for (const kart of this.karts) {
      const fx = kart ? this.kartFx.get(kart) : null;
      if (!fx) continue;
      if (fx.flash > 0) {
        fx.flash -= dt;
        if (fx.flash <= 0) { fx.flash = 0; this._flashOff(kart, fx); }
      }
      if (fx.jitter > 0) {
        fx.jitter -= dt;
        fx.time += dt;
        const root = kart.model?.root;
        if (root) {
          const t = fx.time;
          const amp = fx.jitterAmp * Math.max(0, fx.jitter / JITTER_TIME);
          root.position.x = Math.sin(t * 96) * amp;
          root.position.z = Math.cos(t * 77) * amp * 0.7;
          root.position.y = Math.sin(t * 133) * amp * 0.25;
        }
        if (fx.jitter <= 0) {
          fx.jitter = 0;
          if (root) { root.position.x = 0; root.position.z = 0; root.position.y = 0; }
        }
      }
    }
  }

  /** Applied after the chase cameras update so the turbo FOV stretch is visible for its decay window. */
  applyCamera() {
    const cameras = this.cameras || [];
    for (let slot = 0; slot < Math.min(4, this.players.length); slot += 1) {
      const kick = this.slotKick[slot];
      if (!(kick > 0.04)) continue;
      const cam = cameras[slot];
      if (!cam) continue;
      cam.fov = Math.min(120, cam.fov + kick);
      cam.updateProjectionMatrix();
    }
  }

  describe(kart = null) {
    if (kart) {
      const fx = this.kartFx.get(kart);
      const slot = this._slotOf(kart);
      return {
        slot, flash: fx ? Number(fx.flash.toFixed(3)) : 0, flashOn: !!fx?.flashOn,
        jitter: fx ? Number(fx.jitter.toFixed(3)) : 0, hitFreezeTimer: Number(safeNum(kart.hitFreezeTimer, 0).toFixed(3)),
        fovKick: slot >= 0 ? Number((this.slotKick[slot] || 0).toFixed(2)) : 0,
      };
    }
    return {
      fovKick: this.slotKick.slice(),
      turboBursts: this.stats.turboBursts, hits: this.stats.hits, shakes: this.stats.shakes,
      activeFlash: this.karts.filter((k) => this.kartFx.get(k)?.flash > 0).length,
      driftColors: ['#3fb8ff', '#ff9a1f', '#c04dff'],
      flashMs: FLASH_TIME * 1000, hitStopMs: HIT_STOP * 1000, jitterMs: JITTER_TIME * 1000,
    };
  }

  dispose() {
    for (const off of this._unsubs) {
      try { if (typeof off === 'function') off(); } catch (error) { console.warn('[juice] unsubscribe failed', error); }
    }
    this._unsubs.length = 0;
    for (const kart of this.karts) {
      const fx = this.kartFx.get(kart);
      if (fx) this._flashOff(kart, fx);
    }
    this.kartFx.clear();
    this.karts = []; this.players = []; this.chases = []; this.cameras = [];
  }
}
