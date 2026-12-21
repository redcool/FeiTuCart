// DeathRaceAudioSynth — Decision 108 Wave 4: 100% procedural WebAudio death-race soundscape.
// No audio files: dynamic engine / drift / turbo + 6 heavy-weapon signatures + metallic kill explosions.
// Reuses the game's AudioContext when supplied, auto-unlocks on first gesture, M toggles mute, all nodes pooled (one graph).
import { bus } from '../events.js';
import { CartFtaudAudioBank } from './CartFtaudAudioBank.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export class DeathRaceAudioSynth {
  constructor({ audio = null, masterVolume = 0.62 } = {}) {
    this.audio = audio;
    this.ctx = null;
    this.master = null;
    this.sfx = null;
    this.unlocked = false;
    this.ready = false;
    this.muted = false;
    this.active = false;
    this.volume = masterVolume;
    this.time = 0;
    this.ownerCtx = false;
    this._offs = [];
    this.stats = { weaponFire: {}, explosions: 0, turboBursts: 0, unlocks: 0, muteToggles: 0, events: 0, smashes: {} };
    this.engineState = { speedKmh: 0, rpm: 55, drift: 0, turbo: 0, gain: 0 };
    this._onGesture = () => this.unlock();
    this._onKey = (e) => { this.unlock(); if ((e.key || '').toLowerCase() === 'm') { e.preventDefault(); this.toggleMute(); } };
    window.addEventListener('pointerdown', this._onGesture);
    window.addEventListener('touchstart', this._onGesture);
    window.addEventListener('keydown', this._onKey);
    const on = (name, fn) => this._offs.push(bus.on(name, (d) => { try { fn(d || {}); } catch (e) { console.warn('[audioSynth]', name, e); } }));
    on('weapon:fire', (d) => this.playWeapon(d.weaponId || d.itemId, { kart: d.kart, used: d.used }));
    on('item:explode', (d) => this.explosion(d.kind === 'small' ? 0.45 : 1));
    on('combat:destroyed', () => this.explosion(1.15));
    on('kart:miniTurbo', (d) => this.turbo(1 + num(d.level, 1)));
    on('kart:boost', (d) => { if (d.source !== 'miniTurbo' && d.source !== 'miniTurboJuice') this.turbo(1); });
    on('wave4:crate', () => this.smash('crate'));
    on('wave5:destructible', (d) => this.smash(d.kind === 'wreck' ? 'wreck' : 'rock'));
  }

  // Wave 5 pooled smash SFX: rock = low muted noise burst + sub thud; wreck = bright metallic band noise + inharmonic ping; crate = wooden mid knock.
  smash(kind = 'crate') {
    if (!this.ready || !this.ctx || !this.sfx || !this.noiseBuf) return;
    try {
      const ctx = this.ctx, t = ctx.currentTime, rock = kind === 'rock', wreck = kind === 'wreck';
      const dur = rock ? 0.42 : wreck ? 0.36 : 0.25;
      const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = rock ? 'lowpass' : wreck ? 'bandpass' : 'bandpass';
      f.frequency.value = rock ? 220 : wreck ? 2300 : 820; f.Q.value = wreck ? 3.5 : 1.1;
      const g = ctx.createGain(); g.gain.setValueAtTime(rock ? 0.5 : 0.34, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.sfx); src.start(t); src.stop(t + dur + 0.02);
      const tone = (freq, endFreq, delay, peak, type) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t + delay); o.frequency.exponentialRampToValueAtTime(endFreq, t + delay + dur); const og = ctx.createGain(); og.gain.setValueAtTime(peak, t + delay); og.gain.exponentialRampToValueAtTime(0.001, t + delay + dur + 0.02); o.connect(og); og.connect(this.sfx); o.start(t + delay); o.stop(t + delay + dur + 0.04); };
      if (rock) tone(96, 46, 0, 0.42, 'sine');
      else if (wreck) { tone(640, 360, 0, 0.16, 'triangle'); tone(970, 520, 0.025, 0.12, 'square'); }
      else { tone(180, 90, 0, 0.18, 'triangle'); }
      this.stats.smashes[kind] = (this.stats.smashes[kind] || 0) + 1; this.stats.events += 1;
    } catch (e) { console.warn('[audioSynth] smash failed', e); }
  }

  unlock() {
    if (!this.unlocked) {
      try {
        if (!this.ctx) {
          if (this.audio && !this.audio.ctx) this.audio.unlock?.();
          if (this.audio?.ctx) this.ctx = this.audio.ctx;
          if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return false;
            this.ctx = new AC();
            this.ownerCtx = true;
          }
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        this._build();
        this.unlocked = true;
        this.active = true;
        this.stats.unlocks += 1;
      } catch (e) { console.warn('[audioSynth] unlock failed', e); return false; }
    } else if (this.ctx?.state === 'suspended') { this.ctx.resume().catch(() => {}); }
    return !!this.ready;
  }

  _build() {
    if (this.ready) return;
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    this.master.connect(comp); comp.connect(ctx.destination);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.85; this.sfx.connect(this.master);

    // 2 s looping white-noise buffer shared by drift / tyre / fire / explosions (no external files).
    const len = Math.floor(ctx.sampleRate * 2);
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;

    // Engine: two detuned growl oscillators + sub through a resonant low-pass.
    this.engGain = ctx.createGain(); this.engGain.gain.value = 0;
    this.engFilter = ctx.createBiquadFilter(); this.engFilter.type = 'lowpass'; this.engFilter.frequency.value = 420; this.engFilter.Q.value = 3.5;
    this.engA = ctx.createOscillator(); this.engA.type = 'sawtooth'; this.engA.frequency.value = 55;
    this.engB = ctx.createOscillator(); this.engB.type = 'square'; this.engB.frequency.value = 55; this.engB.detune.value = 17;
    this.engSub = ctx.createOscillator(); this.engSub.type = 'sine'; this.engSub.frequency.value = 27.5;
    const gA = ctx.createGain(); gA.gain.value = 0.48; const gB = ctx.createGain(); gB.gain.value = 0.26; const gS = ctx.createGain(); gS.gain.value = 0.55;
    this.engA.connect(gA); this.engB.connect(gB); this.engSub.connect(gS);
    gA.connect(this.engFilter); gB.connect(this.engFilter); gS.connect(this.engFilter);
    this.engFilter.connect(this.engGain); this.engGain.connect(this.sfx);
    for (const o of [this.engA, this.engB, this.engSub]) o.start();

    // Drift: band-passed noise screech with speed/drift-level modulated pitch.
    this.driftSrc = ctx.createBufferSource(); this.driftSrc.buffer = this.noiseBuf; this.driftSrc.loop = true;
    this.driftFilter = ctx.createBiquadFilter(); this.driftFilter.type = 'bandpass'; this.driftFilter.frequency.value = 1500; this.driftFilter.Q.value = 5;
    this.driftGain = ctx.createGain(); this.driftGain.gain.value = 0;
    this.driftSrc.connect(this.driftFilter); this.driftFilter.connect(this.driftGain); this.driftGain.connect(this.sfx); this.driftSrc.start();

    // Turbo: high sawtooth whine (swept by update).
    this.turboOsc = ctx.createOscillator(); this.turboOsc.type = 'sawtooth'; this.turboOsc.frequency.value = 420;
    this.turboFilter = ctx.createBiquadFilter(); this.turboFilter.type = 'bandpass'; this.turboFilter.frequency.value = 1400; this.turboFilter.Q.value = 4;
    this.turboGain = ctx.createGain(); this.turboGain.gain.value = 0;
    this.turboOsc.connect(this.turboFilter); this.turboFilter.connect(this.turboGain); this.turboGain.connect(this.sfx); this.turboOsc.start();

    this.ftaud = new CartFtaudAudioBank({ synth: this }); this.ftaud.start();
    this.ready = true;
  }

  toggleMute() {
    this.muted = !this.muted;
    this.stats.muteToggles += 1;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    this.ftaud?.setMuted?.(this.muted);
    return this.muted;
  }

  _noiseBurst(t, dur, peak, filterType, freq, q = 1, sweepTo = null) {
    const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.setValueAtTime(freq, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), t + dur); f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.sfx); src.start(t, Math.random() * 1.4, dur + 0.03);
  }

  _tone(t, type, f0, f1, dur, peak, filterType = null, cutoff = 0) {
    const ctx = this.ctx, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (filterType) { const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = cutoff || f0; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(this.sfx); o.start(t); o.stop(t + dur + 0.04);
  }

  turbo(level = 1) {
    this.stats.turboBursts += 1; this.stats.events += 1;
    if (!this.ready || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime, lv = clamp(level, 1, 3);
    this._noiseBurst(t, 0.34 + lv * 0.08, 0.28, 'highpass', 900, 1.2, 3800 + lv * 600);
    this._tone(t, 'sawtooth', 260 + lv * 40, 760 + lv * 120, 0.3 + lv * 0.06, 0.12, 'bandpass', 900 + lv * 260);
    this._tone(t + 0.03, 'sine', 140, 48, 0.22, 0.22);
  }

  playWeapon(id, { used = true } = {}) {
    if (!id) return;
    this.stats.weaponFire[id] = (this.stats.weaponFire[id] || 0) + 1; this.stats.events += 1;
    if (!this.ready || !this.ctx || this.muted || used === false) return;
    const t = this.ctx.currentTime;
    switch (id) {
      case 'machinegun':
        for (let i = 0; i < 7; i += 1) { const tt = t + i * 0.058; this._noiseBurst(tt, 0.055, 0.2, 'bandpass', 1800 + i * 60, 1.4); this._tone(tt, 'square', 760 - i * 25, 280, 0.05, 0.1); }
        break;
      case 'cannon':
        this._tone(t, 'sine', 105, 34, 0.48, 0.55); this._tone(t, 'triangle', 180, 60, 0.24, 0.3);
        this._noiseBurst(t, 0.42, 0.4, 'lowpass', 900, 0.8, 160);
        break;
      case 'missile_pod':
        for (let i = 0; i < 2; i += 1) this._tone(t + i * 0.11, 'square', 1480, 1480, 0.055, 0.09);
        this._noiseBurst(t + 0.22, 0.62, 0.3, 'bandpass', 420, 1.2, 2400); this._tone(t + 0.22, 'sawtooth', 180, 620, 0.55, 0.13, 'lowpass', 1100);
        break;
      case 'ram_shield':
        this._tone(t, 'triangle', 240, 70, 0.28, 0.35); this._noiseBurst(t, 0.22, 0.28, 'bandpass', 2600, 3.5); this._tone(t + 0.03, 'square', 620, 140, 0.16, 0.12);
        break;
      case 'chainsaw':
        this._tone(t, 'sawtooth', 112, 128, 0.72, 0.2, 'bandpass', 780);
        for (let i = 0; i < 6; i += 1) this._noiseBurst(t + i * 0.1, 0.07, 0.12, 'highpass', 1300 + i * 120, 1);
        break;
      case 'flamethrower':
        this._noiseBurst(t, 0.9, 0.32, 'lowpass', 520, 0.6, 1800); this._tone(t, 'sawtooth', 78, 150, 0.8, 0.09, 'lowpass', 500);
        break;
      default:
        this._noiseBurst(t, 0.22, 0.26, 'bandpass', 1600, 1.2, 500); this._tone(t, 'square', 420, 90, 0.18, 0.16);
    }
  }

  explosion(intensity = 1) {
    this.stats.explosions += 1; this.stats.events += 1;
    if (!this.ready || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime, s = clamp(intensity, 0.35, 1.4);
    this._tone(t, 'sine', 86, 24, 0.62 * s, 0.5 * s); this._tone(t, 'triangle', 160, 46, 0.32, 0.28 * s);
    this._noiseBurst(t, 0.58 * s, 0.45 * s, 'lowpass', 1200, 0.7, 120);
    this._noiseBurst(t, 0.24, 0.22, 'bandpass', 3200, 2.8); // metal shrapnel ring
  }

  update(dt, { players = [], race = null } = {}) {
    this.time += num(dt, 0);
    if (!this.ready || !this.ctx) return;
    const player = players.find((p) => p && !p.eliminated) || players[0] || null;
    const sp = player ? Math.abs(num(player.speed, 0)) : 0;
    const kmh = sp * 3.6;
    const boosting = !!(player && ((player.boostTimer || 0) > 0 || (player.starTimer || 0) > 0));
    const drifting = !!(player && player.drifting && sp > 6 && !player.airborne);
    const f = 54 + sp * 2.05 + (boosting ? 26 : 0);
    const t = this.ctx.currentTime;
    this.engA.frequency.setTargetAtTime(clamp(f, 40, 260), t, 0.05);
    this.engB.frequency.setTargetAtTime(clamp(f * 1.008, 40, 262), t, 0.05);
    this.engSub.frequency.setTargetAtTime(clamp(f * 0.5, 20, 130), t, 0.06);
    this.engFilter.frequency.setTargetAtTime(260 + sp * 38 + (boosting ? 850 : 0), t, 0.07);
    this.engGain.gain.setTargetAtTime(player ? 0.15 + Math.min(sp, 45) * 0.0018 + (boosting ? 0.05 : 0) : 0, t, 0.08);
    this.driftFilter.frequency.setTargetAtTime(1200 + (player?.driftLevel || 0) * 300, t, 0.05);
    this.driftGain.gain.setTargetAtTime(drifting ? 0.075 + (player.driftLevel || 0) * 0.02 : 0, t, drifting ? 0.035 : 0.08);
    this.turboOsc.frequency.setTargetAtTime(boosting ? 520 + sp * 5 : 260, t, 0.06);
    this.turboGain.gain.setTargetAtTime(boosting && player ? 0.045 : 0, t, 0.06);
    this.engineState = { speedKmh: +kmh.toFixed(1), rpm: +f.toFixed(1), drift: +this.driftGain.gain.value.toFixed(3), turbo: +this.turboGain.gain.value.toFixed(3), gain: +this.engGain.gain.value.toFixed(3), boosting, drifting };
    this.ftaud?.update?.({ players, race });
  }

  describe() {
    return {
      kind: 'pure-webaudio-procedural', ready: this.ready, unlocked: this.unlocked, active: this.active, muted: this.muted,
      ctxState: this.ctx?.state || 'none', ownsContext: this.ownerCtx, masterVolume: this.volume,
      engine: { ...this.engineState }, stats: { ...this.stats, weaponFire: { ...this.stats.weaponFire } },
      nodes: { engineOsc: 3, driftNoise: 1, turboOsc: 1, transientSynth: 'per-shot nodes auto-GC' },
      usesAudioFiles: false, ftAud: this.ftaud?.describe?.() || null,
    };
  }

  dispose() {
    for (const off of this._offs) { try { if (typeof off === 'function') off(); } catch (e) { console.warn('[audioSynth] off', e); } }
    this._offs.length = 0;
    window.removeEventListener('pointerdown', this._onGesture); window.removeEventListener('touchstart', this._onGesture); window.removeEventListener('keydown', this._onKey);
    for (const o of [this.engA, this.engB, this.engSub, this.turboOsc]) { try { o?.stop?.(); } catch (e) { /* already stopped */ } }
    try { this.driftSrc?.stop?.(); } catch (e) { /* already stopped */ }
    this.ftaud?.dispose?.(); this.ftaud = null;
for (const n of [this.engA, this.engB, this.engSub, this.turboOsc, this.driftSrc, this.driftFilter, this.driftGain, this.turboFilter, this.turboGain, this.engFilter, this.engGain, this.sfx, this.master]) { try { n?.disconnect?.(); } catch (e) { /* disconnected */ } }
    if (this.ownerCtx && this.ctx) this.ctx.close?.().catch?.(() => {});
    this.ready = false; this.unlocked = false; this.active = false; this.ctx = null;
  }
}
