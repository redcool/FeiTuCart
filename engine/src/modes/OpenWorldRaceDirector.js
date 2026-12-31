// T-CART-20261230-002: Track #11 race director — beacon gates/laps/timeout, wind/combat/HUD orchestration and extended stats.
import { bus } from '../events.js';
import { heightAt } from '../world/OpenWorldSandCanyonTerrain.js';
import { SandstormWindSystem } from '../world/SandstormWindSystem.js';
import { OpenWorldCombat } from '../gameplay/OpenWorldCombat.js';
import { OpenWorldHudBridge } from '../gameplay/OpenWorldHudBridge.js';
import { createOpenWorldSuspension } from '../world/OpenWorldSuspension.js';
import { createOpenWorldFx } from '../gameplay/OpenWorldFx.js';

export class OpenWorldRaceDirector {
  constructor({ world, track, level }) {
    this.world = world; this.track = track; this.level = level; this.time = 0; this.totalGates = (level.beaconGates || []).length || 12; this.timeLimit = Number(level.timeLimitSeconds) || 420;
    this.gates = new Map(); this.timeout = false; this.finishedAt = null; this.stats = { gatesPassed: 0, timeout: false, resets: 0 };
    this.wind = new SandstormWindSystem({ level, scene: world.scene, track, seed: level.seed });
    this.combat = new OpenWorldCombat({ world, track, level });
    this.hud = new OpenWorldHudBridge({ world, track, level });
    this.suspension = createOpenWorldSuspension({ world, scene: world.scene });
    this.fx = createOpenWorldFx({ world, scene: world.scene }); this.fxStats = { trailActive: 0, smokeActive: 0, activeMissiles: 0 };
    this.targetOrder = 1; track.setTargetGate?.(1);
    this._unsubs = [bus.on('race:go', () => { this.wind.resetClock(); })];
    for (const k of world.karts || []) this._state(k);
    this.world.openWorld = this;
  }
  _state(k) { let s = this.gates.get(k); if (!s) { s = { next: 1, gatesPassed: 0, lap: 1, passedThisLap: new Set(), lastGate: 0 }; this.gates.set(k, s); } return s; }
  currentGate(k) { const s = this._state(k); return (this.level.beaconGates || [])[s.next - 1] || (this.level.beaconGates || [])[0]; }
  _updateGates(dt) {
    const gates = this.level.beaconGates || []; const race = this.world.race;
    for (const k of this.world.karts || []) {
      if (!k?.position || k.finished || k.eliminated) continue; const s = this._state(k);
      for (let guard = 0; guard < 2; guard += 1) {
        const g = gates[s.next - 1]; if (!g) break; const gy = heightAt(g.x, g.z); const dx = k.position.x - g.x, dz = k.position.z - g.z; if (Math.hypot(dx, dz) > (Number(g.halfWidthM) || 18) || Math.abs(k.position.y - gy) > 10) break;
        s.lastGate = g.order; s.gatesPassed += 1; s.passedThisLap.add(g.order); s.next = g.order >= gates.length ? 1 : g.order + 1;
        if (g.order === 1 && s.gatesPassed > 1) { s.lap += 1; s.passedThisLap = new Set(); const lapsTarget = race?.laps || this.level.laps || 2; if (s.lap > lapsTarget && race && !k.finished && race.phase !== 'done') { try { race._finish(k); } catch (error) { console.warn('[openworld] finish', error?.message || error); } } }
        bus.emit('openworld:gate', { kart: k, order: g.order, gatesPassed: s.gatesPassed, lap: s.lap });
      }
    }
    const player = this.world.player; const ps = player ? this._state(player) : null; const next = ps?.next || 1; if (next !== this.targetOrder) { this.targetOrder = next; this.track.setTargetGate?.(next); }
    this.stats.gatesPassed = ps?.gatesPassed || 0;
  }
  update(dt, time) {
    this.time = time; const w = this.world, race = w.race; if (!race) return;
    const racing = race.phase === 'racing' || race.phase === 'done';
    if (racing) { this.suspension.update(dt, w, time); this.wind.update(dt, time, w); }
    if (racing || race.ended) { this.combat.update(dt, time); this.fx.update(dt, time, w); }
    if (race.phase === 'racing') {
      this._updateGates(dt);
      if (w.race.raceTime >= this.timeLimit && !race.ended) { this.timeout = true; this.stats.timeout = true; if (typeof race._end === 'function') race._end(); }
    }
    const player = w.player; const nextGate = player ? this.currentGate(player) : (this.level.beaconGates?.[0] || null);
    const ps = player ? this._state(player) : null; const gatesPassed = ps && race && race.laps ? Math.max(0, (ps.lap - 1) * this.totalGates + ps.passedThisLap.size) : (ps?.gatesPassed || 0);
    this.hud.update(dt, time, { race, player, nextGate, wind: this.wind.state, lock: this.combat.getLockInfo(), combat: this.combat, gatesPassed: ps?.gatesPassed || 0, totalGates: this.totalGates });
    if (race.ended && this.finishedAt == null) this.finishedAt = time;
  }
  getState() {
    const player = this.world.player; const ps = player ? this._state(player) : null; return { targetOrder: this.targetOrder, gatesPassed: ps?.gatesPassed || 0, lap: ps?.lap || 1, timeout: this.timeout, wind: { ...this.wind.state, schedule: this.wind.schedule.map((s) => ({ start: s.start, end: s.end, duration: s.duration, dirDeg: s.dirDeg, speed: s.speed })) }, windStats: this.wind.stats, combat: this.combat.stats, lock: this.combat.getLockInfo(), airdrops: this.combat.airdrops.map((a) => ({ id: a.def.id, type: a.def.type, active: a.active, timer: a.timer, x: a.def.x, z: a.def.z })), stats: this.stats, suspension: this.suspension.stats(), fx: { ...this.fx.stats, ...this.fxStats }, houdini: this.track?.houdini || null, guide: this.track?.guideProps?.stats || null, dash: this.track?.sandLines?.stats || null, timeLimit: this.timeLimit };
  }
  forceGust() { try { if (this.world.race) this.world.race.raceTime = this.wind.schedule[0].start + 1.4; } catch (error) { console.warn('[openworld] forceGust', error?.message || error); } }
  dispose() { for (const u of this._unsubs || []) { try { if (typeof u === 'function') u(); else u?.dispose?.(); } catch (error) { console.warn('[openworld] unsub', error?.message || error); } } this.fx?.dispose?.(); this.suspension?.dispose?.(); this.hud?.dispose?.(); this.combat?.dispose?.(); this.wind?.dispose?.(); if (this.world.openWorld === this) this.world.openWorld = null; }
}
