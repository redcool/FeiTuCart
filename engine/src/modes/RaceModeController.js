// RaceModeController — Decision 90 Wave 1: five playable race modes sharing the same kart/track/upgrade base.
// Modes: elimination (quarter-lap cuts), cup (3-station points), core (objective carrier),
// escape (storm + gates), survival (180s, 2 lives, hazards). Each closes its own state machine and
// reports final results through onEnd(results, meta). Rule helpers live in sibling modules.
import { RACE_MODES } from '../config.js';
import { bus } from '../events.js';
import { CoreCarrierSystem } from './CoreCarrierSystem.js';
import { EscapeStormSystem } from './EscapeStormSystem.js';
import { SurvivalHazardSystem, SURVIVAL_RULES } from './SurvivalHazardSystem.js';

const CUP_POINTS = [15, 12, 10, 8, 6, 5, 4, 3];
const ELIMINATION_QUARTERS = 4;
const ELIMINATION_LAPS_CAP = 3;

function cupPlacePoints(place) {
  if (place <= 8) return CUP_POINTS[place - 1];
  if (place <= 16) return 2;
  return 1;
}

function fmtTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${String(Math.floor(r)).padStart(2, '0')}.${String(Math.floor((r % 1) * 100)).padStart(2, '0')}`;
}

export class RaceModeController {
  constructor({ raceMode = 'cup', track, karts, players = [], race, upgrades, scene, spec, onEnd }) {
    this.mode = RACE_MODES.find((m) => m.id === raceMode) || RACE_MODES[1];
    this.modeId = this.mode.id;
    this.track = track;
    this.karts = karts;
    this.players = players;
    this.race = race;
    this.upgrades = upgrades;
    // Decision 96: core mode factions are friendly (no ram/weapon/EMP/shield friendly fire).
    if (this.modeId === 'core' && upgrades) upgrades.friendlyFire = true;
    this.spec = spec;
    this.onEnd = onEnd;
    this.started = false;
    this.ended = false;
    this.modeTime = 0;
    this.eliminationOrder = [];
    this.lastElimQuarter = 0;
    this.eliminationLapsCap = ELIMINATION_LAPS_CAP;
    // cup
    this.maxStations = Math.max(1, race?.laps || 3);
    this.cupStation = 0;
    this.lastCupLapCount = 1;
    // survival
    this._survivalTicks = 0;
    // per-kart mode fields
    for (const k of karts) {
      k.modeAlive = true;
      k.modeScore = 0;
      k.cupPoints = 0;
      k.lives = SURVIVAL_RULES.lives;
      k._modeStationKills = 0;
      k._modeElimProgress = 0;
    }
    this.core = this.modeId === 'core' ? new CoreCarrierSystem({ scene, track, karts, upgrades, onScore: () => {} }) : null;
    this.escape = this.modeId === 'escape'
      ? new EscapeStormSystem({
        scene, track, karts, upgrades, racerCount: spec?.racerCount || karts.length,
        onEliminate: (k, reason) => this.eliminate(k, reason),
        onWin: (kart) => this.finishWithWinner(kart, 'escape_finish'),
      })
      : null;
    this.hazards = this.modeId === 'survival'
      ? new SurvivalHazardSystem({ scene, track, karts, upgrades, tier: spec?.tier || 1, onScore: (kart, amount) => { kart.modeScore = (kart.modeScore || 0) + amount; } })
      : null;
    this._unsubs = [];
    const on = (name, fn) => this._unsubs.push(bus.on(name, (payload) => { try { fn(payload || {}); } catch (error) { console.warn('[mode] handler failed', name, error); } }));
    on('race:go', () => this._onGo());
    on('combat:destroyed', (d) => this._onKartDestroyed(d.kart, d.attacker, d.source));
    on('combat:damage', (d) => this._onDamage(d));
    on('item:use', (d) => { if (this.modeId === 'survival' && d.kart && this.hazards) this.hazards.hitTurretsByKart(d.kart); });
  }

  _onGo() {
    this.started = true;
    this.modeTime = 0;
    this.lastElimQuarter = 0;
    this.lastCupLapCount = 1;
    this._survivalTicks = 0;
    if (this.spec?.ghostSeconds > 0) {
      for (const k of this.karts) {
        if (!k || k.eliminated) continue;
        if (typeof k.setGhost === 'function') k.setGhost(this.spec.ghostSeconds);
        else k.ghostTimer = this.spec.ghostSeconds;
      }
    }
    if (this.escape) this.escape.start();
  }

  _onDamage(d) {
    if (this.modeId !== 'survival' || !d.kart || !d.attacker || d.attacker === d.kart) return;
    if (!d.attacker.modeAlive || !(d.actual > 0)) return;
    d.attacker.modeScore = (d.attacker.modeScore || 0) + d.actual * SURVIVAL_RULES.damageScoreFactor;
  }

  _onKartDestroyed(kart, attacker, source) {
    if (!kart || this.ended) return;
    if (attacker && attacker !== kart) {
      if (this.modeId === 'cup') attacker._modeStationKills = (attacker._modeStationKills || 0) + 1;
      if (this.modeId === 'survival') attacker.modeScore = (attacker.modeScore || 0) + SURVIVAL_RULES.killScore;
    }
    if (this.modeId === 'core' && this.core) {
      this.core.onKartDestroyed(kart, attacker);
    } else if (this.modeId === 'escape') {
      if (kart.combat) kart.combat.suppressRespawn = true;
      this.eliminate(kart, source || 'destroyed');
    } else if (this.modeId === 'survival') {
      kart.lives = Math.max(0, (kart.lives ?? SURVIVAL_RULES.lives) - 1);
      if (kart.lives <= 0) {
        if (kart.combat) kart.combat.suppressRespawn = true;
        this.eliminate(kart, 'lives_out');
      } else {
        kart.modeScore = (kart.modeScore || 0) - SURVIVAL_RULES.respawnPenalty;
      }
    }
  }

  // ---------------------------------------------------------------- elimination
  _quarterProgress(k) {
    if (k.finished) return this.race?.laps || 0;
    const lc = k._lapCount || 0;
    if (lc < 1) return 0;
    return Math.min(this.eliminationLapsCap, lc - 1 + (k.trackT || 0));
  }

  _checkElimination() {
    let maxQ = 0;
    for (const k of this.karts) if (k.modeAlive) maxQ = Math.max(maxQ, this._quarterProgress(k));
    const quarterIndex = Math.floor(maxQ * ELIMINATION_QUARTERS + 1e-6);
    while (this.lastElimQuarter < quarterIndex) {
      this.lastElimQuarter += 1;
      this._eliminationCheckpoint();
      if (this.ended) break;
    }
  }

  _eliminationCheckpoint() {
    const alive = this.karts.filter((k) => k && k.modeAlive && !k.eliminated);
    if (alive.length <= 1) return 0;
    alive.sort((a, b) => this._quarterProgress(b) - this._quarterProgress(a));
    const cut = Math.min(alive.length - 1, Math.max(1, Math.floor(alive.length * 0.25)));
    const out = alive.slice(alive.length - cut);
    for (const k of out) this.eliminate(k, 'checkpoint');
    if (alive.length - cut <= 1) {
      const winner = this.karts.find((k) => k.modeAlive && !k.eliminated) || null;
      if (winner) this.finishWithWinner(winner, 'last_survivor');
    }
    return cut;
  }

  // ---------------------------------------------------------------- cup
  _checkCupStations() {
    let maxLapCount = 1;
    for (const k of this.karts) maxLapCount = Math.max(maxLapCount, k._lapCount || 0);
    while (this.lastCupLapCount < maxLapCount && this.cupStation < this.maxStations) {
      this.lastCupLapCount += 1;
      this._awardCupStation();
    }
  }

  _awardCupStation() {
    if (this.cupStation >= this.maxStations) return 0;
    this.cupStation += 1;
    const order = this.race?.standings?.length ? this.race.standings : this.karts;
    const rows = [];
    for (let i = 0; i < order.length; i++) {
      const k = order[i];
      if (!k || !k.modeAlive) continue;
      const base = cupPlacePoints(i + 1);
      const killBonus = Math.min(5, k._modeStationKills || 0);
      const gained = base + killBonus;
      k.cupPoints = (k.cupPoints || 0) + gained;
      k._modeStationKills = 0;
      rows.push({ index: k.index, place: i + 1, base, killBonus, gained, total: k.cupPoints });
    }
    this.lastCupStationRows = rows;
    bus.emit('mode:cupStation', { station: this.cupStation, maxStations: this.maxStations, rows });
    return this.cupStation;
  }

  // ---------------------------------------------------------------- shared elimination / end
  eliminate(kart, reason = 'unknown', extra = null) {
    if (!kart || !kart.modeAlive || this.ended) return false;
    kart.modeAlive = false;
    kart.eliminated = true;
    kart.coreCarrier = false;
    if (kart.combat) kart.combat.suppressRespawn = true;
    if (this.escape) kart._modeElimProgress = this.escape.progressFraction(kart);
    else kart._modeElimProgress = this._quarterProgress(kart);
    kart.controlsLocked = true;
    kart.velocity.set(0, 0, 0);
    kart.speed = 0;
    kart.boostTimer = 0;
    this.eliminationOrder.push(kart.index);
    kart.finished = true;
    kart.finishTime = 1e6 - this.eliminationOrder.length;
    bus.emit('mode:eliminated', { kart, reason, extra, alive: this._aliveCount() });
    if (this.modeId === 'elimination' || this.modeId === 'escape' || this.modeId === 'survival') {
      const alive = this.karts.filter((k) => k.modeAlive && !k.eliminated);
      if (alive.length === 1 && this.modeId === 'elimination') this.finishWithWinner(alive[0], 'last_survivor');
    }
    return true;
  }

  _aliveCount() { return this.karts.filter((k) => k && k.modeAlive && !k.eliminated).length; }

  _rankForResults(winner = null) {
    const all = this.karts.slice();
    const eliminatedRank = (a, b) => (this.eliminationOrder.indexOf(b.index) - this.eliminationOrder.indexOf(a.index));
    if (this.modeId === 'core' || this.modeId === 'survival') {
      all.sort((a, b) => {
        if (a.modeAlive !== b.modeAlive) return a.modeAlive ? -1 : 1;
        const ds = (b.modeScore || 0) - (a.modeScore || 0);
        if (Math.abs(ds) > 1e-6) return ds;
        const dd = (b.coreDeliveries || 0) - (a.coreDeliveries || 0);
        if (dd) return dd;
        return (b.combat?.kills || 0) - (a.combat?.kills || 0);
      });
    } else if (this.modeId === 'escape') {
      all.sort((a, b) => {
        if (a.modeAlive !== b.modeAlive) return a.modeAlive ? -1 : 1;
        if (a.modeAlive) return (b._lapCount || 0) * 10 + (b.trackT || 0) - ((a._lapCount || 0) * 10 + (a.trackT || 0));
        return (b._modeElimProgress || 0) - (a._modeElimProgress || 0);
      });
    } else if (this.modeId === 'elimination') {
      all.sort((a, b) => {
        if (a.modeAlive !== b.modeAlive) return a.modeAlive ? -1 : 1;
        return eliminatedRank(a, b);
      });
    }
    if (winner) {
      const i = all.indexOf(winner);
      if (i > 0) { all.splice(i, 1); all.unshift(winner); }
    }
    return all;
  }

  _resultsFor(ranked) {
    return ranked.map((k, i) => ({
      place: i + 1, kart: k, character: k.character,
      name: k.character ? k.character.name : `Racer ${i + 1}`,
      isPlayer: !!k.isPlayer,
      time: k.finishTime ?? this.race?.raceTime ?? 0,
      estimated: !k.finishTime,
      bestLap: k.lapTimes?.length ? Math.min(...k.lapTimes) : null,
      modeScore: Math.round((k.modeScore || 0) * 10) / 10,
      cupPoints: k.cupPoints || 0,
      kills: k.combat?.kills || 0,
      scrapS: k.combat ? Math.round((k.combat.scrapS || 0) * 10) / 10 : 0,
    }));
  }

  finishWithWinner(kart, reason = 'winner') {
    if (this.ended || !kart) return;
    this.ended = true;
    const results = this._resultsFor(this._rankForResults(kart));
    this.lastResults = results;
    this.onEnd?.(results, { winner: kart, reason, mode: this.modeId });
  }

  /** main.js asks this to re-rank natural race finishes (cup champion is the points leader). */
  finalizeResults(rawResults) {
    if (this.modeId === 'cup') {
      const karts = this.karts.slice();
      const rawPlace = new Map((rawResults || []).map((r) => [r.kart, r.place]));
      karts.sort((a, b) => {
        const d = (b.cupPoints || 0) - (a.cupPoints || 0);
        if (d) return d;
        const p = (rawPlace.get(a) || 99) - (rawPlace.get(b) || 99);
        if (p) return p;
        const k = (b.combat?.kills || 0) - (a.combat?.kills || 0);
        if (k) return k;
        return ((a.bestLap ?? Infinity) - (b.bestLap ?? Infinity)) || 0;
      });
      return this._resultsFor(karts);
    }
    return this._resultsFor(this._rankForResults(null));
  }

  update(dt) {
    if (!this.started || this.ended || !(dt > 0)) return;
    if (!this.race || (this.race.phase !== 'racing' && this.race.phase !== 'done')) return;
    dt = Math.min(dt, 0.1);
    this.modeTime += dt;
    if (this.modeId === 'elimination') {
      this._checkElimination();
    } else if (this.modeId === 'cup') {
      this._checkCupStations();
    } else if (this.modeId === 'core' && this.core) {
      this.core.update(dt, true);
      const leader = this.core.leader();
      if (leader && (leader.modeScore || 0) >= 1200) this.finishWithWinner(leader, 'core_score');
      else if (this.modeTime >= 240) this.finishWithWinner(this._rankForResults(null)[0], 'core_time');
    } else if (this.modeId === 'escape' && this.escape) {
      this.escape.update(dt, true);
    } else if (this.modeId === 'survival' && this.hazards) {
      this.hazards.update(dt, true, this.modeTime);
      for (const k of this.karts) {
        if (!k || !k.modeAlive || k.eliminated || k.combat?.destroyed) continue;
        this.upgrades?.addScrap?.(k, SURVIVAL_RULES.survivalScrapPerSecond * dt, 'survival');
      }
      const ticks = Math.floor(this.modeTime / SURVIVAL_RULES.survivalScoreEvery);
      while (this._survivalTicks < ticks) {
        this._survivalTicks += 1;
        for (const k of this.karts) if (k && k.modeAlive && !k.eliminated) k.modeScore = (k.modeScore || 0) + SURVIVAL_RULES.survivalScore;
      }
      if (this.modeTime >= SURVIVAL_RULES.duration) {
        const ranked = this._rankForResults(null);
        const winner = ranked.find((k) => k.modeAlive && !k.eliminated) || ranked[0];
        this.finishWithWinner(winner, 'survival_time');
      }
    }
  }

  getHudInfo(player = null) {
    const info = { id: this.modeId, label: this.mode.label, nameZh: this.mode.nameZh, time: fmtTime(this.modeTime), lines: [] };
    if (this.modeId === 'elimination') {
      info.lines = [`ALIVE ${this._aliveCount()}/${this.karts.length}`, `CUT ${this.eliminationOrder.length}`];
    } else if (this.modeId === 'cup') {
      info.lines = [`STATION ${Math.min(this.cupStation, this.maxStations)}/${this.maxStations}`, `CUP ${Math.round(player?.cupPoints || 0)} PTS`];
    } else if (this.modeId === 'core' && this.core) {
      const c = this.core.describe();
      const lead = this.core.leader();
      info.lines = [`SCORE ${Math.round(lead?.modeScore || 0)}/1200`, c.carried ? 'CORE: CARRIED' : c.active ? 'CORE: NEUTRAL' : `CORE IN ${Math.ceil(c.nextSpawn)}s`];
    } else if (this.modeId === 'escape' && this.escape) {
      const e = this.escape.describe();
      info.lines = [`GATE ${e.passedGates}/4`, e.active ? `STORM ${e.speed}m/s` : `STORM IN ${Math.max(0, Math.ceil(e.startDelay - e.elapsed))}s`];
    } else if (this.modeId === 'survival') {
      info.lines = [`LIVES ${player?.lives ?? 0}`, `SCORE ${Math.round(player?.modeScore || 0)}`, `END IN ${Math.max(0, Math.ceil(SURVIVAL_RULES.duration - this.modeTime))}s`];
    }
    return info;
  }

  debugAction(action, payload = {}) {
    const slot = Number.isFinite(Number(payload.slot)) ? Math.max(0, Math.min(this.karts.length - 1, Number(payload.slot))) : 0;
    const kart = this.players[slot] || this.karts[slot];
    if (action === 'forceQuarter') return { cut: this._eliminationCheckpoint(), alive: this._aliveCount() };
    if (action === 'forceGate') return { ok: this.escape ? this.escape.debugForceGate(Number(payload.gateIndex) || 0) : false };
    if (action === 'startStorm') { if (this.escape) this.escape.elapsed = 15; return { ok: !!this.escape }; }
    if (action === 'stormNearPlayer') {
      if (!this.escape) return { ok: false };
      const lead = this.players[0] || this.karts[0];
      const dist = lead ? this.escape.progressDistance(lead) : 0;
      const behind = Number(payload.behind);
      this.escape.elapsed = Math.max(this.escape.elapsed, 15);
      this.escape.frontDistance = Math.max(0, Math.min(this.track.length, dist - (Number.isFinite(behind) ? behind : 45)));
      this.escape._syncVisual();
      return { ok: true, front: this.escape.frontDistance, playerDist: dist };
    }
    if (action === 'setModeTime') { this.modeTime = Number(payload.seconds) || 0; return { modeTime: this.modeTime }; }
    if (action === 'awardCupStation') return { station: this._awardCupStation(), rows: this.lastCupStationRows };
    if (action === 'spawnCore') { if (this.core) this.core.forceSpawn(); return { ok: !!this.core }; }
    if (action === 'giveCore') { if (!this.core) return { ok: false }; if (!this.core.core.active) this.core.forceSpawn(); const ok = this.core._pickup(kart); return { ok, carrier: this.core.core.carrier?.index ?? null }; }
    if (action === 'deliverCore') { if (!this.core || !kart) return { ok: false }; if (this.core.core.carrier !== kart) this.core._pickup(kart); const ok = this.core._deliver(kart); return { ok, deliveries: kart.coreDeliveries, score: kart.modeScore }; }
    if (action === 'stepMode') {
      const steps = Math.max(1, Math.min(3600, Math.round((Number(payload.seconds) || 1) / (1 / 30))));
      for (let i = 0; i < steps; i++) { this.upgrades?.update?.(1 / 30); this.update(1 / 30); if (this.ended) break; }
      return { modeTime: Math.round(this.modeTime * 100) / 100, ended: this.ended };
    }
    if (action === 'setKartProgress') {
      const targets = payload.all ? this.karts : [kart];
      for (const k of targets) {
        if (!k) continue;
        if (Number.isFinite(Number(payload.lapCount))) k._lapCount = Number(payload.lapCount);
        if (Number.isFinite(Number(payload.t))) k.trackT = ((Number(payload.t) % 1) + 1) % 1;
      }
      return { ok: true };
    }
    if (action === 'killKart') {
      if (!kart || !kart.combat) return { ok: false };
      const attacker = this.karts.find((k) => k && k !== kart && k.modeAlive) || null;
      const res = this.upgrades.damageKart(kart, 99999, attacker, 'probe');
      return { ok: true, res };
    }
    return { ok: false, reason: 'unknown_action' };
  }

  describe() {
    const summary = this.karts.map((k) => ({
      index: k.index, slot: k.isLocalPlayer ? k.playerSlot : null, name: k.character?.name,
      alive: !!(k.modeAlive && !k.eliminated), eliminated: !!k.eliminated,
      place: k.place, score: Math.round((k.modeScore || 0) * 10) / 10, cupPoints: k.cupPoints || 0,
      lives: k.lives, kills: k.combat?.kills || 0,
      armorLv: k.combat?.armorLv, weaponLv: k.combat?.weaponLv, scrapS: k.combat ? Math.round(k.combat.scrapS * 10) / 10 : null,
      ghostTimer: Math.round((k.ghostTimer || 0) * 100) / 100,
    }));
    return {
      modeId: this.modeId, modeLabel: this.mode.label, modeNameZh: this.mode.nameZh,
      started: this.started, ended: this.ended, modeTime: Math.round(this.modeTime * 100) / 100,
      aliveCount: this._aliveCount(), racerCount: this.karts.length,
      eliminationOrder: this.eliminationOrder.slice(), lastElimQuarter: this.lastElimQuarter,
      cup: { station: this.cupStation, maxStations: this.maxStations, rows: this.lastCupStationRows || [] },
      core: this.core ? this.core.describe() : null,
      escape: this.escape ? this.escape.describe() : null,
      survival: this.hazards ? { ...this.hazards.describe(), duration: SURVIVAL_RULES.duration, lives: SURVIVAL_RULES.lives } : null,
      karts: summary,
    };
  }

  dispose() {
    for (const off of this._unsubs) {
      try { if (typeof off === 'function') off(); } catch (error) { console.warn('[mode] unsubscribe failed', error); }
    }
    this._unsubs.length = 0;
    try { this.core?.dispose?.(); } catch (error) { console.warn('[mode] core dispose failed', error); }
    try { this.escape?.dispose?.(); } catch (error) { console.warn('[mode] escape dispose failed', error); }
    try { this.hazards?.dispose?.(); } catch (error) { console.warn('[mode] hazards dispose failed', error); }
    this.core = null; this.escape = null; this.hazards = null;
    this.karts = []; this.players = [];
  }
}
