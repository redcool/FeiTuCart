// Wave 9: data-driven track unlock rules + career progress (localStorage with safe in-memory fallback).
// Default preview mode exposes all 10 tracks; strict mode gates by content/data/levels.json unlock rules.
import { LEVEL_CATALOG } from '../generated/LevelCatalog.js';

export const DEFAULT_UNLOCK_ALL_PREVIEW = true;
export const TRACK_UNLOCK_STATS_KEY = 'tkr-career-stats-v1';
export const TRACK_UNLOCK_MODE_KEY = 'tkr-unlock-mode-v1';
const STAT_KEYS = ['racesCompleted', 'wins', 'top3Count', 'kills', 'escapeSurvived'];
const EMPTY_STATS = () => ({ racesCompleted: 0, wins: 0, top3Count: 0, kills: 0, escapeSurvived: 0 });

export class TrackUnlockSystem {
  constructor(levels = LEVEL_CATALOG) {
    this.levels = Array.isArray(levels) ? levels : [];
    this.stats = EMPTY_STATS();
    this.mode = DEFAULT_UNLOCK_ALL_PREVIEW ? 'preview' : 'strict';
    this.lastNewlyUnlocked = [];
    this.lastRecord = null;
    this._seenRaces = new WeakSet();
    this._loadStats();
    this._initMode();
  }

  _read(key) {
    try {
      return typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (error) {
      console.warn('[track-unlock] storage read failed', error?.message || error);
      return null;
    }
  }

  _write(key, value) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(key, value);
    } catch (error) {
      console.warn('[track-unlock] storage write failed', error?.message || error);
    }
  }

  _loadStats() {
    const raw = this._read(TRACK_UNLOCK_STATS_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      for (const key of STAT_KEYS) {
        const value = Number(parsed?.[key]);
        if (Number.isFinite(value) && value > 0) this.stats[key] = Math.floor(value);
      }
    } catch (error) {
      console.warn('[track-unlock] stats parse failed; using memory stats', error?.message || error);
    }
  }

  _saveStats() {
    this._write(TRACK_UNLOCK_STATS_KEY, JSON.stringify(this.stats));
  }

  _initMode() {
    // Mode is session/URL scoped (not persisted): fresh loads always honor DEFAULT_UNLOCK_ALL_PREVIEW.
    let query = '';
    try { query = typeof window !== 'undefined' && window.location ? window.location.search || '' : ''; } catch (error) { query = ''; }
    const urlMode = new URLSearchParams(query).get('unlock');
    if (urlMode === 'strict') { this.mode = 'strict'; return; }
    if (urlMode === 'all' || urlMode === 'preview') { this.mode = 'preview'; return; }
    this.mode = DEFAULT_UNLOCK_ALL_PREVIEW ? 'preview' : 'strict';
  }

  modeLabel() {
    return this.mode === 'strict' ? '🔒 正式条件解锁' : '🔓 试玩全开放';
  }

  setMode(next) {
    const mode = next === 'strict' ? 'strict' : 'preview';
    if (mode === this.mode) return this.mode;
    this.mode = mode;
    this._emitChange();
    return this.mode;
  }

  toggleMode() {
    return this.setMode(this.mode === 'strict' ? 'preview' : 'strict');
  }

  _emitChange() {
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('trackunlock:change', { detail: { mode: this.mode } }));
      }
    } catch (error) {
      console.warn('[track-unlock] change event failed', error?.message || error);
    }
  }

  _levelOf(levelOrIndex) {
    if (typeof levelOrIndex === 'number') return this.levels[levelOrIndex] || null;
    return levelOrIndex || null;
  }

  progressFor(levelOrIndex) {
    const level = this._levelOf(levelOrIndex);
    const rule = level?.unlock || { type: 'always', target: 0, descZh: '初始开放' };
    const target = Math.max(0, Number(rule.target) || 0);
    if (rule.type === 'always') return { current: 1, target: 1, text: '初始开放', met: true };
    if (rule.type === 'escapeSurvived') {
      const met = this.stats.escapeSurvived >= target || this.stats.racesCompleted >= 6;
      const current = Math.min(target, Math.max(this.stats.escapeSurvived, this.stats.racesCompleted >= 6 ? target : 0));
      return { current, target, text: `${this.stats.escapeSurvived}/${target}（或完赛 ${Math.min(6, this.stats.racesCompleted)}/6）`, met };
    }
    const raw = Number(this.stats[rule.type]) || 0;
    const current = Math.min(target, raw);
    return { current, target, text: `${current}/${target}`, met: raw >= target };
  }

  conditionsMet(levelOrIndex) {
    const level = this._levelOf(levelOrIndex);
    if (!level) return false;
    return this.progressFor(level).met;
  }

  isUnlocked(levelOrIndex) {
    const level = this._levelOf(levelOrIndex);
    if (!level) return false;
    if (this.mode === 'preview') return true;
    return this.conditionsMet(level);
  }

  firstUnlockedIndex() {
    const index = this.levels.findIndex((level) => this.isUnlocked(level));
    return index < 0 ? 0 : index;
  }

  lockedMessage(levelIndex) {
    const level = this.levels[levelIndex];
    if (!level || this.isUnlocked(level)) return '';
    const progress = this.progressFor(level);
    return `🔒 ${level.nameZh} 未解锁：${level.unlock?.descZh || '完成对应条件'}（当前 ${progress.text}）`;
  }

  recordFinish(world, results, meta = null) {
    const race = world?.race;
    if (!race || this._seenRaces.has(race)) return this.lastNewlyUnlocked.map((item) => ({ ...item }));
    this._seenRaces.add(race);
    const rows = Array.isArray(results) ? results : [];
    const me = rows.find((row) => row && row.isPlayer);
    if (!me) return [];
    const before = new Set(this.levels.filter((level) => this.conditionsMet(level)).map((level) => level.id));
    const place = Math.max(0, Math.floor(Number(me.place) || 0));
    const raceMode = world.raceModeId || meta?.mode || 'cup';
    const kills = Math.max(0, Math.floor(Number(world.player?.combat?.kills) || 0));
    this.stats.racesCompleted += 1;
    if (place === 1) this.stats.wins += 1;
    if (place >= 1 && place <= 3) this.stats.top3Count += 1;
    this.stats.kills += kills;
    if (raceMode === 'escape' && me.estimated !== true) this.stats.escapeSurvived += 1;
    const newly = this.levels.filter((level) => !before.has(level.id) && this.conditionsMet(level));
    this._saveStats();
    this.lastNewlyUnlocked = newly.map((level) => ({
      index: this.levels.indexOf(level), id: level.id, order: level.order, nameZh: level.nameZh, descZh: level.unlock?.descZh || '',
    }));
    this.lastRecord = {
      place, kills, raceMode, levelIndex: Math.max(0, (Number(world.level?.order) || 1) - 1),
      newlyUnlocked: this.lastNewlyUnlocked.map((item) => ({ ...item })),
    };
    if (this.mode === 'strict' && this.lastNewlyUnlocked.length) this._scheduleBadge(this.lastNewlyUnlocked);
    return this.lastNewlyUnlocked.map((item) => ({ ...item }));
  }

  _scheduleBadge(list) {
    if (typeof document === 'undefined' || !list?.length) return;
    const names = list.map((item) => item.nameZh).join('、');
    let tries = 0;
    const tick = () => {
      const panel = document.querySelector('.res-panel');
      if (panel) {
        if (!panel.querySelector('.res-unlock-badge')) {
          const badge = document.createElement('div');
          badge.className = 'res-unlock-badge';
          badge.textContent = `🔓 新赛道解锁：${names}`;
          const buttons = panel.querySelector('.res-buttons');
          panel.insertBefore(badge, buttons || null);
        }
        return;
      }
      tries += 1;
      if (tries < 25) setTimeout(tick, 80);
    };
    setTimeout(tick, 240);
  }

  resetProgress() {
    this.stats = EMPTY_STATS();
    this.lastNewlyUnlocked = [];
    this.lastRecord = null;
    this._seenRaces = new WeakSet();
    this._saveStats();
    this._emitChange();
    return this.describe();
  }

  describe() {
    return {
      mode: this.mode,
      modeLabel: this.modeLabel(),
      defaultPreviewAll: DEFAULT_UNLOCK_ALL_PREVIEW,
      stats: { ...this.stats },
      levels: this.levels.map((level, index) => {
        const progress = this.progressFor(level);
        return {
          index, id: level.id, order: level.order || index + 1, nameZh: level.nameZh,
          unlocked: this.isUnlocked(level), conditionMet: progress.met,
          rule: level.unlock || null, descZh: level.unlock?.descZh || '',
          progress: { current: progress.current, target: progress.target, text: progress.text },
        };
      }),
      newlyUnlocked: this.lastNewlyUnlocked.map((item) => ({ ...item })),
      lastRecord: this.lastRecord ? { ...this.lastRecord, newlyUnlocked: this.lastRecord.newlyUnlocked.map((item) => ({ ...item })) } : null,
    };
  }
}

export const trackUnlocks = new TrackUnlockSystem();
export default trackUnlocks;
