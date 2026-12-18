// EscapeStormSystem — 「大逃生」 rule module (Decision 90 §6④, 4x 64m only, 16-32 racers).
// 15s after GO a radioactive acid-dust storm front advances from the start line at 26 m/s (+2 m/s per gate).
// A 20m iron-curtain band sits in front of the acid front: touching it eliminates; the open storm behind it
// deals 25 armor/s and locks weapons for 5s. Four stage gates pass only the top K (20/12/6/1).
import * as THREE from 'three';

const START_DELAY = 15;
const BASE_SPEED = 26;
const SPEED_PER_GATE = 2;
const CURTAIN_BAND = 20;
const STORM_DPS = 25;
const WEAPON_LOCK = 5;
const GATE_FRACTIONS = [0.30, 0.55, 0.78, 0.99];
const GATE_TOP_K = [20, 12, 6, 1];

export class EscapeStormSystem {
  constructor({ scene, track, karts, upgrades, onEliminate, onWin, racerCount }) {
    this.track = track;
    this.karts = karts;
    this.upgrades = upgrades;
    this.onEliminate = onEliminate;
    this.onWin = onWin;
    const n = Math.max(1, racerCount || karts.length);
    this.gateTopK = GATE_TOP_K.map((k) => Math.min(n, k));
    this.frontDistance = 0;
    this.speed = BASE_SPEED;
    this.elapsed = 0;
    this.started = false;
    this.finished = false;
    this.passedGates = 0;
    this.gateDone = [false, false, false, false];
    this.eliminatedOrder = [];
    this.group = new THREE.Group();
    this.group.name = 'great-escape-storm';
    const width = Math.max(16, track?.roadWidth || 64);
    this._width = width;
    const stormMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
    const hazeMat = new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const curtainMat = new THREE.MeshBasicMaterial({ color: 0x1a1512, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0xff5522 });
    this._storm = new THREE.Mesh(new THREE.PlaneGeometry(width, 16), stormMat);
    this._haze = new THREE.Mesh(new THREE.PlaneGeometry(width, 12), hazeMat);
    this._curtain = new THREE.Mesh(new THREE.BoxGeometry(width, 6.2, 1.2), curtainMat);
    this._edge = new THREE.Mesh(new THREE.BoxGeometry(width, 0.35, 0.5), edgeMat);
    this._edgeTop = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, 0.5), edgeMat);
    this.group.add(this._storm, this._haze, this._curtain, this._edge, this._edgeTop);
    this._tmp = new THREE.Vector3();
    this._tan = new THREE.Vector3();
    this.group.visible = false;
    scene?.add(this.group);
    this._materials = [stormMat, hazeMat, curtainMat, edgeMat];
    this._geos = [this._storm.geometry, this._haze.geometry, this._curtain.geometry, this._edge.geometry, this._edgeTop.geometry];
  }

  start() {
    this.started = true;
    this.elapsed = 0;
    this.frontDistance = 0;
    this.speed = BASE_SPEED;
    this.passedGates = 0;
    this.gateDone = [false, false, false, false];
    this.eliminatedOrder = [];
    this.finished = false;
  }

  /** Distance along the lap for a kart: 0 before it crosses the start line, then trackT * length. */
  progressDistance(kart) {
    if (!kart || kart.finished) return this.track.length;
    if ((kart._lapCount || 0) < 1) return 0;
    return Math.max(0, Math.min(1, kart.trackT || 0)) * this.track.length;
  }

  progressFraction(kart) {
    return this.track.length > 0 ? this.progressDistance(kart) / this.track.length : 0;
  }

  _aliveKarts() {
    return this.karts.filter((k) => k && !k.eliminated);
  }

  _rankAlive() {
    const alive = this._aliveKarts();
    alive.sort((a, b) => this.progressDistance(b) - this.progressDistance(a));
    return alive;
  }

  _checkGates() {
    const alive = this._aliveKarts();
    if (alive.length === 0) return;
    let leaderFrac = 0;
    for (const k of alive) leaderFrac = Math.max(leaderFrac, this.progressFraction(k));
    for (let g = 0; g < GATE_FRACTIONS.length; g++) {
      if (this.gateDone[g] || leaderFrac < GATE_FRACTIONS[g]) continue;
      this.gateDone[g] = true;
      this.passedGates += 1;
      this.speed = BASE_SPEED + this.passedGates * SPEED_PER_GATE;
      const ranked = this._rankAlive();
      const keep = this.gateTopK[g];
      const survivors = ranked.slice(0, keep);
      const out = ranked.slice(keep);
      for (const k of out) {
        this.eliminatedOrder.push(k.index);
        this.onEliminate?.(k, 'gate', g + 1);
      }
      if (g === GATE_FRACTIONS.length - 1 && survivors.length > 0) {
        this.finished = true;
        this.onWin?.(survivors[0], 'finish_gate');
      }
    }
  }

  _hitCurtainOrStorm(dt) {
    const front = this.frontDistance;
    const len = this.track.length;
    if (front <= 0) return;
    for (const k of this.karts) {
      if (!k || k.eliminated || k.finished) continue;
      const dist = this.progressDistance(k);
      if (dist > front) continue;
      if (dist >= front - CURTAIN_BAND) {
        // Iron curtain zone [front-20m, front]: instant elimination.
        this.eliminatedOrder.push(k.index);
        this.onEliminate?.(k, 'iron_curtain');
        continue;
      }
      // Storm interior: 25 armor/s + 5s weapon lock. Elimination is evaluated through the normal armor path.
      k.weaponLockTimer = Math.max(k.weaponLockTimer || 0, WEAPON_LOCK);
      this.upgrades?.damageKart?.(k, STORM_DPS * dt, null, 'storm');
    }
    // expose fraction for visuals
    this._frontFraction = len > 0 ? Math.min(0.999, front / len) : 0;
  }

  update(dt, active) {
    if (!this.started || this.finished || !(dt > 0)) { this._syncVisual(); return; }
    if (!active) return;
    this.elapsed += dt;
    if (this.elapsed < START_DELAY) { this._syncVisual(); return; }
    this.frontDistance = Math.min(this.track.length, this.frontDistance + this.speed * dt);
    this._checkGates();
    this._hitCurtainOrStorm(dt);
    this._syncVisual();
  }

  _place(mesh, distance, yOffset) {
    const len = this.track.length || 1;
    const t = Math.max(0, Math.min(0.9995, distance / len));
    const p = this.track.getPointAt(t);
    const tan = this.track.getTangentAt(t);
    mesh.position.set(p.x, (p.y || 0) + yOffset, p.z);
    mesh.rotation.y = Math.atan2(tan.x, tan.z);
  }

  _syncVisual() {
    const active = this.started && this.elapsed >= START_DELAY && !this.finished;
    // Keep the storm visible even after the winner is decided for the result camera.
    const vis = this.started && this.elapsed >= START_DELAY;
    this.group.visible = vis;
    if (!vis) return;
    const front = this.frontDistance;
    this._place(this._curtain, front, 3.1);
    this._place(this._edge, front + 0.8, 0.3);
    this._place(this._edgeTop, front + 0.8, 6.25);
    this._place(this._storm, front - CURTAIN_BAND, 7.0);
    this._place(this._haze, front - CURTAIN_BAND * 0.5, 4.5);
    this._storm.visible = active;
    this._haze.visible = active;
    this._curtain.visible = vis;
  }

  /** Debug/test helper: force a gate to resolve immediately (still uses the real top-K rule). */
  debugForceGate(gateIndex) {
    if (gateIndex < 0 || gateIndex >= GATE_FRACTIONS.length) return false;
    const wasDone = this.gateDone[gateIndex];
    this.gateDone[gateIndex] = false;
    const savedElapsed = this.elapsed;
    this.elapsed = START_DELAY;
    // Resolve the selected gate directly with the real ranking and elimination path.
    const ranked = this._rankAlive();
    this.gateDone[gateIndex] = true;
    this.passedGates += 1;
    this.speed = BASE_SPEED + this.passedGates * SPEED_PER_GATE;
    const keep = this.gateTopK[gateIndex];
    for (const k of ranked.slice(keep)) {
      this.eliminatedOrder.push(k.index);
      this.onEliminate?.(k, 'gate', gateIndex + 1);
    }
    if (gateIndex === GATE_FRACTIONS.length - 1 && ranked.length > 0) {
      const survivor = ranked[0];
      if (!wasDone) { this.finished = true; this.onWin?.(survivor, 'finish_gate'); }
    }
    this.elapsed = savedElapsed;
    return true;
  }

  describe() {
    return {
      started: this.started,
      active: this.started && this.elapsed >= START_DELAY,
      elapsed: Math.round(this.elapsed * 100) / 100,
      startDelay: START_DELAY,
      frontDistance: Math.round(this.frontDistance * 100) / 100,
      frontFraction: Math.round((this.frontFraction ?? 0) * 1000) / 1000,
      speed: this.speed,
      passedGates: this.passedGates,
      gateDone: this.gateDone.slice(),
      gateTopK: this.gateTopK.slice(),
      gateFractions: GATE_FRACTIONS.slice(),
      curtainBand: CURTAIN_BAND,
      stormDps: STORM_DPS,
      weaponLock: WEAPON_LOCK,
      eliminatedOrder: this.eliminatedOrder.slice(),
    };
  }

  dispose() {
    if (this.group.parent) this.group.parent.remove(this.group);
    for (const g of this._geos || []) g.dispose?.();
    for (const m of this._materials || []) m.dispose?.();
    this.karts = [];
  }
}

export const ESCAPE_RULES = Object.freeze({ START_DELAY, BASE_SPEED, SPEED_PER_GATE, CURTAIN_BAND, STORM_DPS, WEAPON_LOCK, GATE_FRACTIONS, GATE_TOP_K });
