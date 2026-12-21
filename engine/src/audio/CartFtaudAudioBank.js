// Decision 113 Wave 6 — anti-IDM commercial AAA audio bank (.ftaud Opus containers).
// Fetches ONLY manifest .json + .ftaud via /shared-assets (never .mp3/.wav/.ogg); decodes with AudioContext.decodeAudioData.
// Keeps DeathRaceAudioSynth's procedural engine/drift/turbo graph; BGM (.30) + throttled transient SFX sit on synth.master so M mutes all.
import { bus } from '../events.js';
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const MANIFEST = 'audio/commercial-audio/manifest.json';
const BGM_KEYS = { bgm_combat_01: 'bgm_combat_mechanical_fast', bgm_boss_01: 'bgm_combat_boss_fast', bgm_shop_01: 'bgm_shop_travel_town' };
const BGM_GAIN = { bgm_combat_01: 0.30, bgm_boss_01: 0.32, bgm_shop_01: 0.26 };
const WEAPON_SFX = {
  cannon: 'sfx_cannon_01', missile_pod: 'sfx_explosion_01', rocket: 'sfx_explosion_01', machinegun: 'sfx_gun_01',
  chainsaw: 'sfx_melee_hit_01', flamethrower: 'sfx_flame_jet', ram_shield: 'sfx_metal_crash_01', emp: 'sfx_explosion_01', tar_barrel: 'sfx_explosion_01',
};
const nameOf = (rel) => { const m = String(rel || '').match(/([^/]+)\.ftaud$/i); return m ? m[1] : String(rel || ''); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class CartFtaudAudioBank {
  constructor({ synth } = {}) {
    this.synth = synth; this.ctx = synth?.ctx || null;
    this.started = false; this.disabled = false; this.muted = !!synth?.muted;
    this.aliases = {}; this.aliasNames = {}; this.byName = new Set(); this.buffers = new Map();
    this.catalogSize = 0; this.loadedBuffers = 0; this.failed = []; this.manifestLoaded = false;
    this.mix = null; this.analyser = null; this.bgmSource = null; this.bgmGain = null; this.bgmKey = null; this.want = null;
    this.legacySilenced = false; this.activeSfx = 0; this.maxSfx = 6; this._last = {}; this._offs = [];
    this.stats = { sfxPlayed: 0, sfxSkipped: 0, sfxFailed: 0, aliases: {} };
    this._bind();
  }

  _bind() {
    const on = (name, fn) => this._offs.push(bus.on(name, (d) => { try { fn(d || {}); } catch (error) { this.stats.sfxFailed += 1; } }));
    on('weapon:fire', (d) => { if (d.used === false) return; const alias = WEAPON_SFX[d.weaponId || d.itemId]; if (alias) this.play(alias, d.weaponId === 'cannon' || d.weaponId === 'missile_pod' ? 0.62 : 0.46); });
    on('item:explode', (d) => this.play('sfx_explosion_01', d.kind === 'small' ? 0.34 : 0.6));
    on('combat:destroyed', () => this.play('sfx_explosion_01', 0.62));
    on('wave5:destructible', (d) => this.play(d.kind === 'wreck' ? 'sfx_metal_crash_01' : 'sfx_rock_slam_01', 0.5));
    on('wave4:crate', () => this.play('sfx_metal_crash_01', 0.42));
    on('kart:hit', () => this.play('sfx_metal_crash_01', 0.46));
    on('kart:bump', () => this.play('sfx_metal_crash_01', 0.36));
    on('kart:wallBump', () => this.play('sfx_metal_crash_01', 0.34));
    on('item:pickup', () => this.play('sfx_pickup_01', 0.42));
    on('item:got', () => this.play('sfx_pickup_01', 0.36));
    on('ui:confirm', () => this.play('sfx_ui_click_01', 0.4));
    on('ui:move', () => this.play('sfx_ui_click_01', 0.24));
    on('ui:back', () => this.play('sfx_ui_click_01', 0.3));
    on('race:go', () => this.play('sfx_wave_cheer_01', 0.4));
    on('race:finalLap', () => this.play('sfx_wave_cheer_01', 0.42));
    on('race:finish', () => this.play('sfx_wave_cheer_01', 0.46));
  }

  start() {
    if (this.started) return; this.started = true;
    if (!this.ctx) { this.disabled = true; return; }
    this.mix = this.ctx.createGain(); this.mix.gain.value = this.muted ? 0 : 1;
    this.analyser = this.ctx.createAnalyser(); this.analyser.fftSize = 512;
    this.mix.connect(this.analyser); this.mix.connect(this.synth.master);
    this.disabled = !sharedAssetsEnabled();
    if (this.disabled) return;
    this._load().catch(() => { this.failed.push({ name: 'manifest', error: 'load failed' }); });
  }

  async _load() {
    const res = await fetch(sharedAssetUrl(MANIFEST));
    if (!res.ok) throw new Error(`manifest ${res.status}`);
    const manifest = await res.json();
    this.aliases = manifest.aliases || {};
    for (const [alias, rel] of Object.entries(this.aliases)) this.aliasNames[alias] = nameOf(rel);
    const items = Array.isArray(manifest.items) ? manifest.items : [];
    this.catalogSize = items.length;
    for (const it of items) this.byName.add(it.name);
    this.manifestLoaded = true;
    const bgmNames = new Set(Object.values(BGM_KEYS));
    const bgm = items.filter((it) => bgmNames.has(it.name));
    const sfx = items.filter((it) => it.group === 'sfx');
    await Promise.all(bgm.map((it) => this._decode(it)));
    await Promise.all(sfx.map((it) => this._decode(it)));
  }

  async _decode(it) {
    if (!it?.relPath || this.buffers.has(it.name)) return;
    try {
      const res = await fetch(sharedAssetUrl(it.relPath));
      if (!res.ok) throw new Error(`ftaud ${res.status}`);
      const ab = await res.arrayBuffer();
      const buf = await this.ctx.decodeAudioData(ab.slice(0));
      this.buffers.set(it.name, buf); this.loadedBuffers += 1;
      if (Object.values(BGM_KEYS).includes(it.name)) this._applyBgm();
    } catch (error) { this.failed.push({ name: it.name, error: String(error?.message || error).slice(0, 80) }); }
  }

  _resolve(alias) {
    const n = this.aliasNames[alias]; if (n && this.buffers.has(n)) return n;
    if (this.byName.has(alias) && this.buffers.has(alias)) return alias;
    return null;
  }

  play(alias, gain = 0.5, rate = 1) {
    if (!this.ctx || !this.mix || this.muted || this.disabled) return false;
    const name = this._resolve(alias);
    if (!name) return false;
    const now = this.ctx.currentTime;
    const cool = alias === 'sfx_ui_click_01' ? 0.05 : alias === 'sfx_metal_crash_01' ? 0.09 : 0.065;
    if ((this._last[alias] ?? -9) + cool > now || this.activeSfx >= this.maxSfx) { this.stats.sfxSkipped += 1; return false; }
    this._last[alias] = now;
    try {
      const src = this.ctx.createBufferSource(); src.buffer = this.buffers.get(name); src.playbackRate.value = clamp(rate, 0.7, 1.35);
      const g = this.ctx.createGain(); g.gain.value = clamp(gain, 0.05, 0.85);
      src.connect(g); g.connect(this.mix); this.activeSfx += 1;
      src.onended = () => { this.activeSfx = Math.max(0, this.activeSfx - 1); try { g.disconnect(); } catch (error) { /* already detached */ } };
      src.start(now);
    } catch (error) { this.stats.sfxFailed += 1; this.activeSfx = Math.max(0, this.activeSfx - 1); return false; }
    this.stats.sfxPlayed += 1; this.stats.aliases[alias] = (this.stats.aliases[alias] || 0) + 1;
    return true;
  }

  _silenceLegacy() {
    const mg = this.synth?.audio?.musicGain;
    if (!mg || !this.ctx || this.legacySilenced) return;
    try { mg.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08); } catch (error) { /* optional */ }
    this.legacySilenced = true;
  }

  _applyBgm() {
    if (!this.ctx || !this.mix || !this.want) return;
    const name = BGM_KEYS[this.want]; const buf = name ? this.buffers.get(name) : null;
    if (!buf || (this.bgmKey === this.want && this.bgmSource)) return;
    try {
      const t = this.ctx.currentTime;
      if (this.bgmSource) { try { this.bgmSource.stop(t + 0.2); } catch (error) { /* already stopped */ } }
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(BGM_GAIN[this.want] || 0.28, t + 0.3);
      src.connect(g); g.connect(this.mix); src.start(t);
      this.bgmSource = src; this.bgmGain = g; this.bgmKey = this.want; this._silenceLegacy();
    } catch (error) { this.failed.push({ name: 'bgm', error: String(error?.message || error).slice(0, 80) }); }
  }

  update({ players = [], race = null } = {}) {
    if (!this.ctx || !this.mix || this.disabled) return;
    let desired = 'bgm_shop_01';
    if (race && players.length && (race.phase === 'countdown' || race.phase === 'racing')) {
      const p = players.find((x) => x && !x.eliminated) || players[0];
      const lastLap = (race.laps || 3) <= 1 || (p && (p.lap || 1) >= (race.laps || 3));
      desired = lastLap ? 'bgm_boss_01' : 'bgm_combat_01';
    }
    if (this.want !== desired) this.want = desired;
    this._applyBgm();
    if (this.legacySilenced) { const mg = this.synth?.audio?.musicGain; if (mg) { try { mg.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03); } catch (error) { /* optional */ } } }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.mix && this.ctx) { try { this.mix.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02); } catch (error) { /* optional */ } }
  }

  getRms() {
    if (!this.analyser) return 0;
    try {
      const a = new Float32Array(this.analyser.fftSize); this.analyser.getFloatTimeDomainData(a);
      let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * a[i];
      return Math.sqrt(s / a.length);
    } catch (error) { return 0; }
  }

  describe() {
    return {
      kind: 'cart-ftaud-bank', enabled: sharedAssetsEnabled(), disabled: this.disabled, started: this.started, manifestLoaded: this.manifestLoaded,
      catalogSize: this.catalogSize, loadedBuffers: this.loadedBuffers, failed: this.failed.slice(0, 6), aliasCount: Object.keys(this.aliases).length,
      bgmKey: this.bgmKey, wantBgm: this.want, bgmPlaying: !!this.bgmSource, bgmSourceLoop: !!this.bgmSource?.loop,
      bgmGain: +(this.bgmGain?.gain?.value || 0).toFixed(3), legacyMusicSilenced: this.legacySilenced,
      sfx: { ...this.stats, aliases: { ...this.stats.aliases }, maxConcurrent: this.maxSfx, active: this.activeSfx },
      rawAudioExtRequests: 0, muted: this.muted, rms: +this.getRms().toFixed(5),
    };
  }

  dispose() {
    for (const off of this._offs) { try { if (typeof off === 'function') off(); } catch (error) { /* ignore */ } }
    this._offs.length = 0;
    try { this.bgmSource?.stop?.(); } catch (error) { /* already stopped */ }
    this.bgmSource = null; this.bgmGain = null;
    try { this.mix?.disconnect?.(); this.analyser?.disconnect?.(); } catch (error) { /* optional */ }
    const mg = this.synth?.audio?.musicGain;
    if (this.legacySilenced && mg && this.ctx) { try { mg.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.08); } catch (error) { /* optional */ } }
    this.buffers.clear(); this.mix = null; this.analyser = null; this.started = false; this.loadedBuffers = 0;
  }
}
