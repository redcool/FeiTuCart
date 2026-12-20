// Wave4EmotionJuice — Decision 108 Wave 4 death-race emotion generator.
// Owns: pure-WebAudio synth bridge, low-armor black smoke/sparks, kill banner + streak + +1.5s "fight-to-speed" nitro,
// near-miss scrap, pooled drift skidmarks + warm speed lines + FOV stretch, destructible crates & flame traps.
// New pooled objects only (512 InstancedMesh skidmarks, 2D canvas overlay); no per-frame geometry allocation.
import * as THREE from 'three';
import { bus } from '../events.js';
import { DeathRaceAudioSynth } from '../audio/DeathRaceAudioSynth.js';
import { DeathRaceHazards } from '../world/DeathRaceHazards.js';
import { createWeaponVisual } from '../weapons/WeaponMountVisuals.js';
import { WEAPONS } from '../weapons/WeaponsCatalog.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const SKID_MAX = 512;
const SPEED_LINE_KMH = 135;

export class Wave4EmotionJuice {
  constructor({ scene, track, karts = [], players = [], cameras = [], effects = null, upgrades = null, race = null, audio = null, items = null } = {}) {
    this.scene = scene; this.track = track; this.karts = karts; this.players = players; this.cameras = cameras; this.effects = effects; this.upgrades = upgrades; this.race = race; this.items = items;
    this.time = 0; this._offs = []; this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.dustA = new THREE.Color(0x9a7c58); this.dustB = new THREE.Color(0x6f5a40); this.metalA = new THREE.Color(0x8a8175); this.metalB = new THREE.Color(0xb59a66);
    this.stats = { skidMarks: 0, skidPuffs: 0, lowHpPuffs: 0, lowHpSparks: 0, nearMiss: 0, kills: 0, killNitro: 0, debrisPieces: 0, speedLineFrames: 0, banners: 0, maxStreak: 0 };
    this._up = new THREE.Vector3(0, 1, 0);
    this.audioSynth = new DeathRaceAudioSynth({ audio });
    this.audio = audio; if (audio) { audio._wave4Synth = true; audio.deathRaceSynth = this.audioSynth; }
    this.hazards = new DeathRaceHazards({ scene, track, karts, players, upgrades, effects });
    this._buildSkids();
    this._buildOverlay();
    this.killStreak = new Map(); this.lastKillAt = new Map(); this.nearAt = new Map(); this.skidTimers = new Map();
    this._bannerTimer = 0; this._popupTimer = 0; this._lastBanner = ''; this._lastPopup = '';
    this._lowCount = 0; this._speedActive = false; this._fovNow = [0, 0, 0, 0];
    const on = (name, fn) => this._offs.push(bus.on(name, (d) => { try { fn(d || {}); } catch (e) { console.warn('[wave4]', name, e); } }));
    on('combat:destroyed', (d) => this._onDestroyed(d));
    on('wave4:crate', (d) => this._popup(`+${d.scrap || 25} 废料 · 撞碎路障`, 1.15));
    on('wave4:trap', (d) => { if (d.kart && this.players.includes(d.kart)) this._popup('废油管烈焰 · 装甲受损', 1.0); });
    this.hazards.describe?.();
    this._prewarmPools();
  }

  // Warm the pooled item/projectile visuals once (off-stage, frustumCulled=false) so 32-car first-use geometry uploads
  // happen before the race's steady state instead of inflating the 10 s geometry-growth metric.
  _prewarmPools() {
    this._prewarm = []; this._prewarmUntil = this.time + 0.5; this._prewarmWeapons = [];
    const items = this.items;
    if (items?._acquire && items?._release) {
      const plan = { bomb_box: 24, piercing_round: 24, homing_round: 24, cruise_missile: 24, booster_canister: 6, booster_trio: 6, reactor_shield: 6, emp_burst: 6 };
      for (const [type, count] of Object.entries(plan)) {
        for (let i = 0; i < count; i += 1) {
          try {
            const holder = items._acquire(type);
            holder.position.set(0, -400 - i * 2, 0);
            holder.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
            this._prewarm.push(holder);
          } catch (e) { console.warn('[wave4] prewarm', type, e); }
        }
      }
    }
    // First-render upload of every weapon mount kit (commercial GLB LOD1 + procedural spares), once, before the race clock.
    for (const def of WEAPONS) {
      try {
        const visual = createWeaponVisual(def.id, { lod: 1 });
        if (!visual?.root) continue;
        const g = new THREE.Group(); g.name = 'wave4-prewarm-weapons'; g.position.set(0, -400, 0); g.add(visual.root);
        visual.root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
        this.scene.add(g); this._prewarmWeapons.push(g);
      } catch (e) { console.warn('[wave4] prewarm weapon', def?.id, e); }
    }
  }

  _buildSkids() {
    const geo = new THREE.PlaneGeometry(0.42, 1.05, 1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0x0b0908, transparent: true, opacity: 0.76, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide });
    this.skidMesh = new THREE.InstancedMesh(geo, mat, SKID_MAX); this.skidMesh.name = 'wave4-skidmarks'; this.skidMesh.frustumCulled = false; this.skidMesh.renderOrder = 2;
    this.skidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._q.identity(); this._s.setScalar(0.001);
    for (let i = 0; i < SKID_MAX; i += 1) { this._p.set(0, -50, 0); this._m4.compose(this._p, this._q, this._s); this.skidMesh.setMatrixAt(i, this._m4); }
    this.skidMesh.instanceMatrix.needsUpdate = true; this.scene.add(this.skidMesh); this.skidCursor = 0; this.skidWritten = 0;
  }

  _buildOverlay() {
    if (!document.getElementById('wave4-style')) {
      const style = document.createElement('style'); style.id = 'wave4-style';
      style.textContent = `.wave4-kill-banner{position:fixed;top:86px;left:50%;transform:translate(-50%,-14px) scale(.92);z-index:36;pointer-events:none;padding:10px 24px 11px;background:linear-gradient(180deg,rgba(38,27,20,.94),rgba(18,14,11,.94));border:2px solid #c9944a;border-radius:8px;box-shadow:0 5px 24px rgba(0,0,0,.55),inset 0 0 18px rgba(201,148,74,.18);color:#ffe3b4;font:900 26px/1.2 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:1px;text-shadow:0 2px 0 #1a120c;white-space:nowrap;opacity:0;transition:opacity .14s ease,transform .14s ease}.wave4-kill-banner.show{opacity:1;transform:translate(-50%,0) scale(1)}.wave4-popup{position:fixed;top:142px;left:50%;transform:translateX(-50%) translateY(6px);z-index:35;pointer-events:none;padding:6px 16px;background:rgba(24,19,14,.9);border:1px solid #a88650;border-radius:6px;color:#f2d59a;font:800 18px/1.2 "Microsoft YaHei","PingFang SC",sans-serif;opacity:0;transition:opacity .12s ease,transform .12s ease;white-space:nowrap}.wave4-popup.show{opacity:1;transform:translateX(-50%) translateY(0)}`;
      document.head.appendChild(style);
    }
    this.bannerEl = document.createElement('div'); this.bannerEl.className = 'wave4-kill-banner'; this.bannerEl.id = 'wave4-kill-banner'; document.body.appendChild(this.bannerEl);
    this.popupEl = document.createElement('div'); this.popupEl.className = 'wave4-popup'; this.popupEl.id = 'wave4-popup'; document.body.appendChild(this.popupEl);
    this.speedCanvas = document.createElement('canvas'); this.speedCanvas.className = 'wave4-speedlines'; this.speedCanvas.id = 'wave4-speedlines';
    Object.assign(this.speedCanvas.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '8', opacity: '0', transition: 'opacity .12s ease' });
    document.body.appendChild(this.speedCanvas); this.speedCtx = this.speedCanvas.getContext('2d');
    this._resizeSpeed(); this._onResize = () => this._resizeSpeed(); window.addEventListener('resize', this._onResize);
  }

  _resizeSpeed() { if (!this.speedCanvas) return; this.speedCanvas.width = Math.max(320, window.innerWidth || 1280); this.speedCanvas.height = Math.max(240, window.innerHeight || 800); }

  _banner(text) {
    this._lastBanner = text; this.stats.banners += 1; this._bannerTimer = 3.0;
    if (!this.bannerEl) return; this.bannerEl.textContent = text; this.bannerEl.classList.remove('show'); void this.bannerEl.offsetWidth; this.bannerEl.classList.add('show');
  }

  _popup(text, sec = 1.2) {
    this._lastPopup = text; this._popupTimer = sec;
    if (!this.popupEl) return; this.popupEl.textContent = text; this.popupEl.classList.add('show');
  }

  _onDestroyed({ kart, attacker, source }) {
    if (!kart || !attacker || kart === attacker) return;
    const t = this.time, last = this.lastKillAt.get(attacker) ?? -99;
    const streak = (t - last <= 3.0) ? (this.killStreak.get(attacker) || 0) + 1 : 1;
    this.lastKillAt.set(attacker, t); this.killStreak.set(attacker, streak); this.stats.kills += 1; this.stats.maxStreak = Math.max(this.stats.maxStreak, streak);
    // "Fight to speed" is a heavy-weapon reward (the six death-race heavies + ram); light item kills keep their normal rules.
    const heavyKill = /cannon|machinegun|missile|ram|chainsaw|flame/i.test(String(source || ''));
    if (heavyKill) { attacker.applyBoost?.(1.5, 0.95, 'killNitro'); this.stats.killNitro += 1; }
    const bonus = streak > 1 ? 20 * (streak - 1) : 0;
    if (bonus > 0) this.upgrades?.addScrap?.(attacker, bonus, 'kill_streak', { raw: true });
    const total = 80 + bonus;
    // Metal debris + sparks (existing pooled chunk & spark pools; no new geometry).
    const pos = kart.position;
    if (this.effects?.chunks?.spawn) {
      for (let i = 0; i < 18; i += 1) {
        const a = Math.random() * Math.PI * 2, sp = 5 + Math.random() * 11;
        this.effects.chunks.spawn(pos.x, pos.y + 0.7, pos.z, Math.cos(a) * sp, 5 + Math.random() * 12, Math.sin(a) * sp, 0.8 + Math.random() * 0.9, 0.16 + Math.random() * 0.26, 0.05 + Math.random() * 0.1, 0.14 + Math.random() * 0.2, i % 2 ? this.metalA : this.metalB, 28, 0.35, pos.y + 0.1);
        this.stats.debrisPieces += 1;
      }
    }
    this.effects?.burst?.('sparks', pos, { intensity: 1.1 });
    if (this.players.includes(attacker) || attacker.isPlayer) {
      const name = kart.character?.name || kart.character?.id || '对手';
      this._banner(`🔥 轰碎【${name}】 +${total} 废料${streak >= 2 ? ` · ${streak} 连杀！` : '！'}`);
    }
  }

  _spawnLowHpSmoke(kart, dt) {
    const c = kart?.combat; if (!c || c.destroyed || kart.eliminated) return false;
    const ratio = c.armorMax > 0 ? c.armorHp / c.armorMax : 1;
    if (ratio >= 0.35) { kart._w4Low = false; return false; }
    kart._w4Low = true; kart._w4Smoke = (kart._w4Smoke || 0) + dt; kart._w4Spark = (kart._w4Spark || 0) + dt;
    const h = num(kart.heading, 0), fx = Math.sin(h), fz = Math.cos(h), x = kart.position.x + fx * 0.95, y = kart.position.y + 0.95, z = kart.position.z + fz * 0.95;
    if (kart._w4Smoke >= 0.06) {
      kart._w4Smoke = 0;
      const C = this.effects?.C;
      if (this.effects?.smoke?.spawn) { this.effects.smoke.spawn(x, y, z, fx * 1.2 + (Math.random() - 0.5) * 1.2, 1.4 + Math.random() * 1.6, fz * 1.2 + (Math.random() - 0.5) * 1.2, 0.55 + Math.random() * 0.35, 0.4, 1.45, C?.smokeDark || C?.smokeDarker || this.dustB, C?.smokeDarker || C?.smokeDark || this.dustB, 0.6, -1.2, 1.4, 0, Math.random() * 2 - 1); this.stats.lowHpPuffs += 1; }
    }
    if (kart._w4Spark >= 0.17) { kart._w4Spark = 0; this.effects?.burst?.('sparks', { x, y, z }, { intensity: 0.55 }); this.stats.lowHpSparks += 1; }
    return true;
  }

  _writeSkid(kart) {
    const h = num(kart.heading, 0), fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), y = num(kart.position.y, 0) + 0.035;
    for (const side of [-1, 1]) {
      const i = this.skidCursor; this.skidCursor = (this.skidCursor + 1) % SKID_MAX; this.skidWritten += 1;
      this._p.set(kart.position.x - fx * 0.55 + rx * side * 0.62, y, kart.position.z - fz * 0.55 + rz * side * 0.62);
      this._q.setFromAxisAngle(this._up, h); this._s.set(1, 1, 1); this._m4.compose(this._p, this._q, this._s); this.skidMesh.setMatrixAt(i, this._m4);
    }
    this.stats.skidMarks += 2; this.skidMesh.instanceMatrix.needsUpdate = true;
  }

  _drawSpeedLines(intensity) {
    const c = this.speedCanvas, g = this.speedCtx; if (!c || !g) return; this._resizeSpeed();
    const w = c.width, h = c.height, cx = w / 2, cy = h / 2, len = Math.min(w, h) * 0.42; g.clearRect(0, 0, w, h);
    if (intensity > 0.02) {
      this.stats.speedLineFrames += 1;
      for (let i = 0; i < 26; i += 1) {
        const a = (i / 26) * Math.PI * 2 + Math.sin(this.time * 21 + i) * 0.025, pulse = 0.55 + 0.45 * Math.sin(this.time * 15 + i * 1.7);
        const inner = Math.min(w, h) * (0.48 - 0.04 * intensity - 0.025 * pulse), outer = inner + len * (0.18 + 0.4 * intensity) * (0.55 + 0.45 * pulse);
        g.strokeStyle = `rgba(238,170,96,${(0.08 + 0.17 * intensity) * (0.55 + 0.45 * pulse)})`; g.lineWidth = 1 + 1.4 * intensity; g.beginPath(); g.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner); g.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer); g.stroke();
      }
    }
    c.style.opacity = intensity > 0.02 ? '1' : '0';
  }

  update(dt, world) {
    dt = Math.min(Math.max(0, num(dt, 0)), 0.1); if (!(dt > 0)) return; this.time += dt;
    const w = world || {};
    if (this._prewarm && this.time >= (this._prewarmUntil || 0.5)) {
      for (const h of this._prewarm) { try { this.items?._release?.(h); } catch (e) { console.warn('[wave4] prewarm release', e); } }
      this._prewarm = null;
      for (const g of this._prewarmWeapons || []) { this.scene?.remove(g); g.clear?.(); }
      this._prewarmWeapons = [];
    } else if (this._prewarmWeapons && this.time >= (this._prewarmUntil || 0.5)) { for (const g of this._prewarmWeapons) { this.scene?.remove(g); g.clear?.(); } this._prewarmWeapons = []; }
    this.audioSynth.update(dt, { players: this.players });
    this.hazards.update(dt, this.karts);
    // Low-armor smoke & sparks, drift/brake skidmarks, dust puffs.
    let lowCount = 0, speedTarget = 0, anyDrift = false;
    for (const k of this.karts) {
      if (!k || k.eliminated) continue;
      if (this._spawnLowHpSmoke(k, dt)) lowCount += 1;
      const sp = Math.abs(num(k.speed, 0)), kmh = sp * 3.6, boosting = (k.boostTimer || 0) > 0 || (k.starTimer || 0) > 0;
      const local = this.players.includes(k) || k.isPlayer;
      if (local) speedTarget = Math.max(speedTarget, boosting ? 1 : clamp((kmh - SPEED_LINE_KMH) / 55, 0, 1));
      const sliding = !k.airborne && ((k.drifting && sp > 8) || ((k.input?.brake) && sp > 17));
      if (!sliding) { this.skidTimers.set(k, 0); continue; }
      anyDrift = true; const acc = (this.skidTimers.get(k) || 0) + dt; this.skidTimers.set(k, acc);
      if (acc >= 0.055) { this.skidTimers.set(k, 0); this._writeSkid(k); }
      if (k.drifting && sp > 10 && (this.time - (k._w4DustAt || 0)) > 0.11 && this.effects?.smoke?.spawn) {
        k._w4DustAt = this.time; const h = num(k.heading, 0);
        this.effects.smoke.spawn(k.position.x - Math.sin(h) * 1.1, k.position.y + 0.35, k.position.z - Math.cos(h) * 1.1, (Math.random() - 0.5) * 2.2, 0.7 + Math.random(), (Math.random() - 0.5) * 2.2, 0.45 + Math.random() * 0.35, 0.4, 1.35, this.dustA, this.dustB, 0.34, -1.1, 1.4, 0, Math.random() * 2 - 1); this.stats.skidPuffs += 1;
      }
    }
    this._lowCount = lowCount; this._speedActive = speedTarget > 0.02; this._speedTarget = speedTarget; this._drawSpeedLines(speedTarget);
    // Near-miss / aggressive ram scrap reward (+15, cooldown 2.5 s per pair).
    for (const k of this.players) {
      if (!k || k.eliminated || k.combat?.destroyed) continue;
      const sp = Math.abs(num(k.speed, 0)); if (sp * 3.6 < 55) continue;
      const aggressive = (k.deathShieldTimer || 0) > 0 || (k.chainsawTimer || 0) > 0, maxD = aggressive ? 3.2 : 2.8, minD = aggressive ? 1.1 : 1.9;
      for (const o of this.karts) {
        if (!o || o === k || o.eliminated || o.combat?.destroyed) continue;
        const dx = k.position.x - o.position.x, dz = k.position.z - o.position.z, d = Math.hypot(dx, dz);
        if (d > maxD || d < minD) continue;
        const key = `${this.players.indexOf(k)}:${o.index ?? 0}`; if ((this.nearAt.get(key) ?? -99) + 2.5 > this.time) continue;
        this.nearAt.set(key, this.time); this.stats.nearMiss += 1;
        const gained = this.upgrades?.addScrap?.(k, 15, aggressive ? 'ram_near' : 'near_miss', { raw: true });
        this._popup(`+${Math.round(num(gained, 15))} 废料 · ${aggressive ? '近身猛撞' : '极限擦车'}`, 1.15);
      }
    }
    // Banner / popup timers.
    if (this._bannerTimer > 0) { this._bannerTimer -= dt; if (this._bannerTimer <= 0) this.bannerEl?.classList.remove('show'); }
    if (this._popupTimer > 0) { this._popupTimer -= dt; if (this._popupTimer <= 0) this.popupEl?.classList.remove('show'); }
  }

  /** Call after chase cameras update (same point as CombatFeelAndDriftJuice.applyCamera) so the stretch is visible. */
  applyCamera() {
    for (let slot = 0; slot < Math.min(4, this.players.length); slot += 1) {
      const cam = this.cameras[slot]; if (!cam) continue;
      const k = this.players[slot], sp = Math.abs(num(k?.speed, 0)), kmh = sp * 3.6, boosting = (k?.boostTimer || 0) > 0 || (k?.starTimer || 0) > 0;
      const target = boosting ? 8.5 : clamp((kmh - 120) / 55, 0, 1) * 7;
      this._fovNow[slot] += (target - this._fovNow[slot]) * 0.16;
      if (this._fovNow[slot] > 0.05) { cam.fov = Math.min(116, cam.fov + this._fovNow[slot]); cam.updateProjectionMatrix(); }
    }
  }

  describe() {
    return {
      kind: 'wave4-emotion-juice', audio: this.audioSynth.describe(), hazards: this.hazards.describe(),
      skidmarks: { pool: SKID_MAX, written: this.skidWritten, active: Math.min(SKID_MAX, this.skidWritten), instanced: true, dustPuffs: this.stats.skidPuffs },
      speed: { thresholdKmh: SPEED_LINE_KMH, active: this._speedActive, intensity: +(this._speedTarget || 0).toFixed(2), frames: this.stats.speedLineFrames, fovExtra: this._fovNow.map((v) => +v.toFixed(2)) },
      lowHealth: { threshold: 0.35, karts: this._lowCount, smokePuffs: this.stats.lowHpPuffs, sparkBursts: this.stats.lowHpSparks },
      kills: { count: this.stats.kills, banners: this.stats.banners, maxStreak: this.stats.maxStreak, killNitro: this.stats.killNitro, nitroSec: 1.5, debrisPieces: this.stats.debrisPieces, lastBanner: this._lastBanner },
      nearMiss: { count: this.stats.nearMiss, scrap: 15, lastPopup: this._lastPopup },
      banner: { visible: !!this.bannerEl?.classList.contains('show'), text: this._lastBanner || this.bannerEl?.textContent || '', popup: this._lastPopup },
      dom: { banner: !!this.bannerEl, popup: !!this.popupEl, speedCanvas: !!this.speedCanvas, style: !!document.getElementById('wave4-style') },
    };
  }

  dispose() {
    for (const off of this._offs) { try { if (typeof off === 'function') off(); } catch (e) { console.warn('[wave4] off', e); } }
    this._offs.length = 0;
    if (this._prewarm) { for (const h of this._prewarm) { try { this.items?._release?.(h); } catch (e) { console.warn('[wave4] prewarm dispose', e); } } this._prewarm = null; }
    for (const g of this._prewarmWeapons || []) { this.scene?.remove(g); g.clear?.(); } this._prewarmWeapons = [];
    this.hazards?.dispose?.(); this.audioSynth?.dispose?.();
    if (this.audio) { this.audio._wave4Synth = false; this.audio.deathRaceSynth = null; }
    if (this.skidMesh) { this.scene?.remove(this.skidMesh); this.skidMesh.geometry?.dispose?.(); this.skidMesh.material?.dispose?.(); this.skidMesh.dispose?.(); this.skidMesh = null; }
    window.removeEventListener('resize', this._onResize);
    this.bannerEl?.remove?.(); this.popupEl?.remove?.(); this.speedCanvas?.remove?.(); document.getElementById('wave4-style')?.remove?.();
    this.bannerEl = null; this.popupEl = null; this.speedCanvas = null; this.speedCtx = null;
  }
}
