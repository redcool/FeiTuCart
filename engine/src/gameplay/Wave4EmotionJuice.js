// Wave4EmotionJuice — Decision 108 Wave 4 death-race emotion generator.
// Owns: pure-WebAudio synth bridge, low-armor black smoke/sparks, kill banner + streak + +1.5s "fight-to-speed" nitro,
// near-miss scrap, pooled drift skidmarks + warm speed lines + FOV stretch, destructible crates & flame traps.
// New pooled objects only (512 InstancedMesh skidmarks, 2D canvas overlay); no per-frame geometry allocation.
import * as THREE from 'three';
import { bus } from '../events.js';
import { DeathRaceAudioSynth } from '../audio/DeathRaceAudioSynth.js';
import { DeathRaceHazards } from '../world/DeathRaceHazards.js';
import { WastelandDestructibles } from '../world/WastelandDestructibles.js';
import { createWeaponVisual } from '../weapons/WeaponMountVisuals.js';
import { WEAPONS } from '../weapons/WeaponsCatalog.js';
import { SciFiCombatFx } from './SciFiCombatFx.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const SKID_MAX = 1536;
const SKID_INTERVAL = 0.022;
const SPEED_LINE_KMH = 135;
export class Wave4EmotionJuice {
  constructor({ scene, track, karts = [], players = [], cameras = [], effects = null, upgrades = null, race = null, audio = null, items = null, weapons = null, renderer = null, vehicles = null } = {}) {
    this.scene = scene; this.track = track; this.karts = karts; this.players = players; this.cameras = cameras; this.effects = effects; this.upgrades = upgrades; this.race = race; this.items = items; this.weapons = weapons; this.renderer = renderer; this.vehicles = vehicles;
    this.time = 0; this._offs = []; this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.dustA = new THREE.Color(0x9a7c58); this.dustB = new THREE.Color(0x6f5a40); this.metalA = new THREE.Color(0x8a8175); this.metalB = new THREE.Color(0xb59a66);
    this.smokeBlack = new THREE.Color(0x1c1916); this.smokeBlack2 = new THREE.Color(0x0f0d0b);
    this.skidAsphalt = new THREE.Color(0x14110e); this.skidSand = new THREE.Color(0x463423);
    this.stats = { skidMarks: 0, skidPuffs: 0, lowHpPuffs: 0, lowHpSparks: 0, sparkStreaks: 0, nearMiss: 0, kills: 0, killNitro: 0, debrisPieces: 0, speedLineFrames: 0, banners: 0, maxStreak: 0, skidSegments: 0, skidScenes: {} };
    this._up = new THREE.Vector3(0, 1, 0); this._zAxis = new THREE.Vector3(0, 0, 1);
    this.audioSynth = new DeathRaceAudioSynth({ audio });
    this.audio = audio; if (audio) { audio._wave4Synth = true; audio.deathRaceSynth = this.audioSynth; }
    this._buildSparks();
    this.hazards = new DeathRaceHazards({ scene, track, karts, players, upgrades, effects, sparkBurst: (pos, count, opts) => this.sparkBurst(pos, count, opts) });
    this.destructibles = new WastelandDestructibles({ scene, track, karts, players, upgrades, effects, sparkBurst: (pos, count, opts) => this.sparkBurst(pos, count, opts) });
    this._buildSkids();
    this._buildOverlay();
    this.killStreak = new Map(); this.lastKillAt = new Map(); this.nearAt = new Map(); this.skidTimers = new Map();
    this._bannerTimer = 0; this._popupTimer = 0; this._lastBanner = ''; this._lastPopup = '';
    this._lowCount = 0; this._speedActive = false; this._fovNow = [0, 0, 0, 0];
    const on = (name, fn) => this._offs.push(bus.on(name, (d) => { try { fn(d || {}); } catch (e) { console.warn('[wave4]', name, e); } }));
    on('combat:destroyed', (d) => this._onDestroyed(d));
    on('wave4:crate', (d) => { if (d.kart && this.players.includes(d.kart)) this._popup(`+${d.scrap || 25} 废料 · 撞碎路障`, 1.15); });
    on('wave5:destructible', (d) => { if (d.kart && this.players.includes(d.kart)) this._popup(d.kind === 'wreck' ? `+${d.scrap || 20} 废料 · 碾碎残骸` : `+${d.scrap || 10} 废料 · 撞碎乱石`, 1.15); });
    on('wave4:trap', (d) => { if (d.kart && this.players.includes(d.kart)) this._popup('废油管烈焰 · 装甲受损', 1.0); });
    this.hazards.describe?.();
    this._prewarmPools();
    this.scifiFx = new SciFiCombatFx({ scene, karts, players, upgrades: this.upgrades, weapons });
  }
  // Warm the pooled item/projectile visuals once (off-stage, frustumCulled=false) so 32-car first-use geometry uploads
  // happen before the race's steady state instead of inflating the 10 s geometry-growth metric.
  _prewarmPools() {
    this._prewarm = []; this._prewarmUntil = this.time + 0.5; this._prewarmWeapons = []; this._prewarmTargets = []; this._origRender = null;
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
    // First-render upload of every weapon mount kit (commercial GLB LOD0+LOD1 + procedural spares), once, before the race clock.
    for (const lod of [0, 1]) for (const def of WEAPONS) {
      try {
        const visual = createWeaponVisual(def.id, { lod });
        if (!visual?.root) continue;
        const g = new THREE.Group(); g.name = 'wave4-prewarm-weapons'; g.position.set(0, -400 - lod * 40, 0); g.add(visual.root);
        visual.root.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
        this.scene.add(g); this._prewarmWeapons.push(g);
      } catch (e) { console.warn('[wave4] prewarm weapon', def?.id, e); }
    }
    const art = this.upgrades?.art; // shared Lv2/Lv3 art lives under LOD rigs; draw every shape once here
    if (art?.geos?.length) { const g = new THREE.Group(); g.name = 'wave4-prewarm-upgrade-art'; g.position.set(0, -460, 0); for (const geo of art.geos) { const m = new THREE.Mesh(geo, art.steel); m.frustumCulled = false; g.add(m); } this.scene.add(g); this._prewarmWeapons.push(g); }
    // P1 geometry leak R1: hidden pooled FX/projectile meshes, hidden canon LODs, hidden per-kart Lv2/Lv3 upgrade groups and
    // the roadside vehicle-lod decor are all already in the scene but upload their GPU buffers only on first render later.
    // Force one off-stage render pass (inside renderer.render, before Three projects the scene), then put everything back as-is.
    const addTarget = (obj) => {
      if (!obj) return; const kids = [];
      obj.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) kids.push({ o, vis: o.visible, fc: o.frustumCulled }); });
      if (kids.length) this._prewarmTargets.push({ obj, y: obj.position.y, vis: obj.visible, kids });
    };
    // Every top-most hidden scene subtree (pooled FX/round meshes, roadside vehicle-lod models, hidden LOD0/1 karts,
    // hidden Lv2/Lv3 armor & weapon mounts, latent scenery) is rendered once off-stage during prewarm. Visible parts render
    // normally; this removes the later first-use GPU buffer uploads that showed up as steady geometry growth.
    const scan = (o) => { if (!o) return; if (!o.visible) { addTarget(o); return; } for (const c of o.children || []) scan(c); };
    scan(this.scene);
    // Also render every visible scene mesh with frustumCulled=false for this warm-up pass: the title attract camera and
    // race cameras reveal new track regions later, and off-frustum objects would otherwise upload their GPU buffers then.
    this._prewarmCull = [];
    this.scene?.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.geometry) this._prewarmCull.push({ o, fc: o.frustumCulled }); });
    this._prewarmInfo = { targets: this._prewarmTargets.length, weapons: this._prewarmWeapons.length, items: this._prewarm.length, cull: this._prewarmCull.length };
    // R2: snapshot the CURRENT state immediately before each render (LOD updates run every frame), force the warm-up
    // view for that render only, then restore that exact snapshot. Never restore stale states captured at construction.
    this._prewarmCapture = () => {
      const snap = { targets: [], cull: [] };
      for (const rec of this._prewarmTargets || []) snap.targets.push({ rec, vis: rec.obj.visible, y: rec.obj.position.y, kids: rec.kids.map((k) => ({ o: k.o, vis: k.o.visible, fc: k.o.frustumCulled })) });
      for (const rec of this._prewarmCull || []) snap.cull.push({ o: rec.o, fc: rec.o.frustumCulled });
      return snap;
    };
    this._prewarmApply = (snap) => {
      for (const s of snap.targets) { s.rec.obj.visible = true; s.rec.obj.position.y = s.y - 600; for (const k of s.kids) { k.o.visible = true; k.o.frustumCulled = false; } }
      for (const c of snap.cull) c.o.frustumCulled = false;
    };
    this._prewarmRestore = (snap) => {
      for (const s of snap.targets) { s.rec.obj.visible = s.vis; s.rec.obj.position.y = s.y; for (const k of s.kids) { k.o.visible = k.vis; k.o.frustumCulled = k.fc; } }
      for (const c of snap.cull) c.o.frustumCulled = c.fc;
    };
    const r = this.renderer;
    if (r && typeof r.render === 'function' && !r.__wave4Prewarm) {
      this._origRender = r.render; const self = this; r.__wave4Prewarm = true;
      r.render = function (...args) {
        let snap = null;
        if (self._prewarm && self._prewarmTargets) { snap = self._prewarmCapture(); self._prewarmApply(snap); }
        try { return self._origRender.apply(this, args); }
        finally { if (snap) self._prewarmRestore(snap); }
      };
    }
  }
  _finishPrewarm() {
    // Do NOT blanket-force(false) stale states here: the game's per-frame LOD controller may have enabled a hidden LOD
    // during the warm-up window (2P/3P/4P LOD1, 32-car far AI, synty roadside LOD1). Every prewarm render already
    // restored its own pre-render snapshot, so here we only drop targets and re-sync LOD visibility from cached states.
    this._prewarmTargets = []; this._prewarmCull = [];
    for (const h of this._prewarm || []) { try { this.items?._release?.(h); } catch (e) { console.warn('[wave4] prewarm release', e); } }
    this._prewarm = null;
    for (const g of this._prewarmWeapons || []) { this.scene?.remove(g); g.clear?.(); }
    this._prewarmWeapons = [];
    if (this.renderer && this._origRender) { if (this.renderer.render !== this._origRender) this.renderer.render = this._origRender; this.renderer.__wave4Prewarm = false; }
    this._origRender = null;
    for (const k of this.karts) { const rig = k?.model?.canonRig; if (rig?.syncLod) rig.syncLod(); }
    for (const p of this.vehicles?.placements || []) for (let i = 0; i < p.models.length; i += 1) { const m = p.models[i]; if (m) m.visible = i === p.visibleLevel; }
  }
  _buildSkids() {
    const geo = new THREE.PlaneGeometry(0.42, 1.05, 1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide });
    this.skidMesh = new THREE.InstancedMesh(geo, mat, SKID_MAX); this.skidMesh.name = 'wave4-skidmarks'; this.skidMesh.frustumCulled = false; this.skidMesh.renderOrder = 2;
    this.skidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._q.identity(); this._s.setScalar(0.001);
    for (let i = 0; i < SKID_MAX; i += 1) { this._p.set(0, -50, 0); this._m4.compose(this._p, this._q, this._s); this.skidMesh.setMatrixAt(i, this._m4); this.skidMesh.setColorAt(i, this.skidAsphalt); }
    this.skidMesh.instanceMatrix.needsUpdate = true; if (this.skidMesh.instanceColor) this.skidMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.skidMesh); this.skidCursor = 0; this.skidWritten = 0; this._skidPrev = new Map(); this._skidGeom = new Map(); this._skidModes = new Set();
  }
  _buildSparks() {
    const geo = new THREE.BoxGeometry(0.03, 0.03, 1); const mat = new THREE.MeshBasicMaterial({ color: 0xff8f36, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending });
    this.sparkMesh = new THREE.InstancedMesh(geo, mat, 96); this.sparkMesh.name = 'wave4-spark-streaks'; this.sparkMesh.frustumCulled = false; this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.sparkStates = Array.from({ length: 96 }, () => ({ active: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), life: 0, max: 1, scale: 1 }));
    this.sparkCursor = 0; this._sparkActive = 0; this._sparkDir = new THREE.Vector3(); this._sparkQ = new THREE.Quaternion(); this._sparkS = new THREE.Vector3();
    this._q.identity(); this._s.setScalar(0.001); this._p.set(0, -50, 0);
    for (let i = 0; i < 96; i += 1) { this._m4.compose(this._p, this._q, this._s); this.sparkMesh.setMatrixAt(i, this._m4); }
    this.sparkMesh.instanceMatrix.needsUpdate = true; this.scene.add(this.sparkMesh);
  }
  /** Pooled fine metal sparks (thin streak boxes) — used by low-HP exhausts and crate smash; no star-glow particles. */
  sparkBurst(pos, count = 10, { speed = 8, spread = 1 } = {}) {
    if (!this.sparkStates || !pos) return;
    this._sparkActive = Math.min(96, (this._sparkActive || 0) + count);
    for (let n = 0; n < count; n += 1) {
      const st = this.sparkStates[this.sparkCursor]; this.sparkCursor = (this.sparkCursor + 1) % 96;
      const a = Math.random() * Math.PI * 2, up = 1.5 + Math.random() * 4.5, sp = (0.35 + Math.random() * 0.65) * speed;
      st.active = true; st.max = 0.28 + Math.random() * 0.32; st.life = st.max; st.scale = 0.7 + Math.random() * 0.8;
      st.pos.set(pos.x + (Math.random() - 0.5) * spread, (pos.y || 0) + Math.random() * 0.5, pos.z + (Math.random() - 0.5) * spread);
      st.vel.set(Math.cos(a) * sp, up, Math.sin(a) * sp); this.stats.sparkStreaks += 1;
    }
  }

  _updateSparks(dt) {
    if (!this.sparkMesh || !this._sparkActive) return; let dirty = false;
    for (let i = 0; i < 96; i += 1) {
      const st = this.sparkStates[i]; if (!st.active) continue;
      st.life -= dt; if (st.life <= 0) { st.active = false; this._sparkActive = Math.max(0, (this._sparkActive || 1) - 1); this._p.set(0, -50, 0); this._q.identity(); this._s.setScalar(0.001); this._m4.compose(this._p, this._q, this._s); this.sparkMesh.setMatrixAt(i, this._m4); dirty = true; continue; }
      st.pos.addScaledVector(st.vel, dt); st.vel.y -= 15 * dt;
      const len = (0.45 + 0.8 * Math.min(1, st.vel.length() / 12)) * st.scale * Math.min(1, st.life / st.max * 1.6 + 0.2);
      this._sparkDir.copy(st.vel).normalize(); this._sparkQ.setFromUnitVectors(this._zAxis, this._sparkDir); this._sparkS.set(1, 1, len); this._m4.compose(st.pos, this._sparkQ, this._sparkS); this.sparkMesh.setMatrixAt(i, this._m4); dirty = true;
    }
    if (dirty) this.sparkMesh.instanceMatrix.needsUpdate = true;
  }

  _buildOverlay() {
    if (!document.getElementById('wave4-style')) {
      const style = document.createElement('style'); style.id = 'wave4-style';
      // Safe anchors: below the 1P weapon slot/WPN name/E-hint (bottom ~175px) and below every 4P top rank/lap header.
      style.textContent = `.wave4-kill-banner{position:fixed;top:196px;left:50%;transform:translate(-50%,-14px) scale(.92);z-index:36;pointer-events:none;padding:10px 24px 11px;background:linear-gradient(180deg,rgba(38,27,20,.94),rgba(18,14,11,.94));border:2px solid #c9944a;border-radius:8px;box-shadow:0 5px 24px rgba(0,0,0,.55),inset 0 0 18px rgba(201,148,74,.18);color:#ffe3b4;font:900 26px/1.2 "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:1px;text-shadow:0 2px 0 #1a120c;white-space:nowrap;opacity:0;transition:opacity .14s ease,transform .14s ease}.wave4-kill-banner.show{opacity:1;transform:translate(-50%,0) scale(1)}.wave4-popup{position:fixed;top:254px;left:50%;transform:translateX(-50%) translateY(6px);z-index:35;pointer-events:none;padding:6px 16px;background:rgba(24,19,14,.9);border:1px solid #a88650;border-radius:6px;color:#f2d59a;font:800 18px/1.2 "Microsoft YaHei","PingFang SC",sans-serif;opacity:0;transition:opacity .12s ease,transform .12s ease;white-space:nowrap}.wave4-popup.show{opacity:1;transform:translateX(-50%) translateY(0)}`;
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
      this._banner(`轰碎【${name}】 +${total} 废料${streak >= 2 ? ` · ${streak} 连杀！` : '！'}`);
    }
  }

  _spawnLowHpSmoke(kart, dt, far = false) {
    const c = kart?.combat; if (!c || c.destroyed || kart.eliminated) return false;
    const ratio = c.armorMax > 0 ? c.armorHp / c.armorMax : 1;
    if (ratio >= 0.35) { kart._w4Low = false; return false; }
    kart._w4Low = true; kart._w4Smoke = (kart._w4Smoke || 0) + dt * (far ? 0.2 : 1); kart._w4Spark = (kart._w4Spark || 0) + dt * (far ? 0.25 : 1);
    const h = num(kart.heading, 0), fx = Math.sin(h), fz = Math.cos(h), x = kart.position.x + fx * 0.95, y = kart.position.y + 0.95, z = kart.position.z + fz * 0.95;
    if (kart._w4Smoke >= 0.05) {
      kart._w4Smoke = 0;
      // #1C1916 soot-black thick puffs, larger with layered opacity; no white star glow.
      if (this.effects?.smoke?.spawn) { this.effects.smoke.spawn(x, y, z, fx * 1.1 + (Math.random() - 0.5) * 1.1, 1.5 + Math.random() * 1.7, fz * 1.1 + (Math.random() - 0.5) * 1.1, 0.62 + Math.random() * 0.4, 0.52, 1.85, this.smokeBlack, this.smokeBlack2, 0.72, -1.1, 1.4, 0, Math.random() * 2 - 1); this.stats.lowHpPuffs += 1; }
    }
    if (kart._w4Spark >= 0.15) { kart._w4Spark = 0; this.sparkBurst({ x, y, z }, far ? 2 : 4, { speed: 6, spread: 1.0 }); this.stats.lowHpSparks += 1; }
    return true;
  }

  _rearGeom(kart) {
    let g = this._skidGeom.get(kart);
    if (g) return g;
    const a = kart.model?.anchors || {};
    const root = kart.model?.canonRig?.root;
    const rl = a.wheelRL || root?.getObjectByName?.('Wheel_RL');
    const rr = a.wheelRR || root?.getObjectByName?.('Wheel_RR');
    let half = 0.68, rearZ = -0.55;
    if (rl?.position && rr?.position) {
      const dx = Math.abs(rl.position.x - rr.position.x);
      if (dx > 0.5 && dx < 3.2) half = dx / 2;
      if (Number.isFinite(rl.position.z)) rearZ = Math.min(-0.2, rl.position.z);
    }
    g = { half, rearZ };
    this._skidGeom.set(kart, g);
    return g;
  }

  _stampSkid(x, z, y, yaw, len, widthScale, color) {
    const i = this.skidCursor; this.skidCursor = (this.skidCursor + 1) % SKID_MAX; this.skidWritten += 1;
    this._p.set(x, y, z); this._q.setFromAxisAngle(this._up, yaw); this._s.set(widthScale, 1, Math.max(0.18, len / 1.05));
    this._m4.compose(this._p, this._q, this._s); this.skidMesh.setMatrixAt(i, this._m4); this.skidMesh.setColorAt(i, color);
  }

  _writeSkid(kart, dt, mode, offRoad) {
    const h = num(kart.heading, 0), fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), y = num(kart.position.y, 0) + 0.042;
    const rg = this._rearGeom(kart), prev = this._skidPrev.get(kart);
    const color = offRoad ? this.skidSand : this.skidAsphalt, widthScale = offRoad ? 1.18 : 1;
    const next = { lx: 0, lz: 0, rx: 0, rz: 0, t: this.time };
    const sp = Math.abs(num(kart.speed, 0));
    for (const side of [-1, 1]) {
      const wx = kart.position.x + rx * side * rg.half + fx * rg.rearZ;
      const wz = kart.position.z + rz * side * rg.half + fz * rg.rearZ;
      const px = prev ? (side < 0 ? prev.lx : prev.rx) : null, pz = prev ? (side < 0 ? prev.lz : prev.rz) : null;
      const dx = prev ? wx - px : 0, dz = prev ? wz - pz : 0, d = prev ? Math.hypot(dx, dz) : 0;
      if (prev && d > 0.015 && d < 5 && this.time - prev.t < 0.7) {
        this._stampSkid((px + wx) / 2, (pz + wz) / 2, y, Math.atan2(dx, dz), d + 0.13, widthScale, color);
      } else {
        const len = Math.max(0.34, sp * Math.max(dt, 0.016) * 1.32);
        this._stampSkid(wx, wz, y, Math.atan2(fx, fz), len, widthScale, color);
      }
      if (side < 0) { next.lx = wx; next.lz = wz; } else { next.rx = wx; next.rz = wz; }
    }
    this._skidPrev.set(kart, next); this._skidModes.add(mode);
    this.stats.skidMarks += 2; this.stats.skidSegments += 2; this.stats.skidScenes[mode] = (this.stats.skidScenes[mode] || 0) + 2;
    this.skidMesh.instanceMatrix.needsUpdate = true; if (this.skidMesh.instanceColor) this.skidMesh.instanceColor.needsUpdate = true;
  }

  _drawSpeedLines(intensity) {
    const c = this.speedCanvas, g = this.speedCtx; if (!c || !g) return;
    const active = intensity > 0.02;
    // Hot-path saving: idle frames do zero canvas clear/style work; resize only when the viewport actually changed.
    if (!active && !this._speedDrawn) { if (c.style.opacity !== '0') c.style.opacity = '0'; return; }
    if (c.width !== Math.max(320, window.innerWidth || 1280) || c.height !== Math.max(240, window.innerHeight || 800)) this._resizeSpeed();
    const w = c.width, h = c.height, cx = w / 2, cy = h / 2, len = Math.min(w, h) * 0.42;
    if (!active) { g.clearRect(0, 0, w, h); this._speedDrawn = false; this._speedTick = 0; if (c.style.opacity !== '0') c.style.opacity = '0'; return; }
    this._speedDrawn = true; if (c.style.opacity !== '1') c.style.opacity = '1'; this.stats.speedLineFrames += 1;
    // 30 Hz canvas repaint keeps the previous streak frame visible on skipped frames (never a blank flicker).
    this._speedTick = ((this._speedTick || 0) + 1) % 2; if (this._speedTick === 1 && this.stats.speedLineFrames > 1) return;
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 26; i += 1) {
      const a = (i / 26) * Math.PI * 2 + Math.sin(this.time * 21 + i) * 0.025, pulse = 0.55 + 0.45 * Math.sin(this.time * 15 + i * 1.7);
      const inner = Math.min(w, h) * (0.48 - 0.04 * intensity - 0.025 * pulse), outer = inner + len * (0.18 + 0.4 * intensity) * (0.55 + 0.45 * pulse);
      g.strokeStyle = `rgba(238,170,96,${(0.08 + 0.17 * intensity) * (0.55 + 0.45 * pulse)})`; g.lineWidth = 1 + 1.4 * intensity; g.beginPath(); g.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner); g.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer); g.stroke();
    }
  }

  update(dt, world) {
    dt = Math.min(Math.max(0, num(dt, 0)), 0.1); if (!(dt > 0)) return; this.time += dt;
    const w = world || {};
    if (this._prewarm && this.time >= (this._prewarmUntil || 0.5)) this._finishPrewarm();
    this.audioSynth.update(dt, { players: this.players, race: this.race });
    this.hazards.update(dt, this.karts);
    this.destructibles.update(dt, this.karts);
    this.scifiFx?.update(dt, this.time);
    this._updateSparks(dt);
    // Low-armor smoke & sparks, drift/brake skidmarks, dust puffs; far AI (outside the local chase view) is throttled.
    let lowCount = 0, speedTarget = 0;
    for (const k of this.karts) {
      if (!k || k.eliminated) continue;
      const sp = Math.abs(num(k.speed, 0)), kmh = sp * 3.6, boosting = (k.boostTimer || 0) > 0 || (k.starTimer || 0) > 0;
      const local = this.players.includes(k) || k.isPlayer;
      let far = false;
      if (!local && this.players.length > 0) {
        const kx = k.position.x, kz = k.position.z; let best = Infinity;
        for (const p of this.players) { if (!p) continue; const dx = kx - p.position.x, dz = kz - p.position.z, d = dx * dx + dz * dz; if (d < best) best = d; }
        far = best > 28 * 28;
      }
      if (this._spawnLowHpSmoke(k, dt, far)) lowCount += 1;
      if (local) speedTarget = Math.max(speedTarget, boosting ? 1 : clamp((kmh - SPEED_LINE_KMH) / 55, 0, 1));
      const steerAbs = Math.abs(num(k.input?.steer ?? k.steer, 0));
      const offRoad = k.surface === 'offroad' || k.onRoad === false;
      const braking = num(k.input?.brake, 0) > 0.05;
      const modes = [];
      if (!k.airborne) {
        if (k.drifting && sp > 6) modes.push('drift');
        if (steerAbs > 0.32 && sp > 11) modes.push('turn');
        if (braking && sp > 7) modes.push('brake');
        if (boosting && sp > 4) modes.push('burnout');
        if (offRoad && sp > 5) modes.push('offroad');
      }
      const sliding = modes.length > 0;
      if (!sliding || far) { this.skidTimers.set(k, 0); this._skidPrev.delete(k); continue; }
      const mode = modes[0];
      const acc = (this.skidTimers.get(k) || 0) + dt;
      if (acc >= SKID_INTERVAL) { this.skidTimers.set(k, acc % SKID_INTERVAL); this._writeSkid(k, dt, mode, offRoad); } else this.skidTimers.set(k, acc);
      const dustNow = (k.drifting && sp > 10) || (offRoad && sp > 6);
      if (dustNow && !far && (this.time - (k._w4DustAt || 0)) > (local ? (offRoad ? 0.09 : 0.11) : 0.3) && this.effects?.smoke?.spawn) {
        k._w4DustAt = this.time; const h = num(k.heading, 0), hx = Math.sin(h), hz = Math.cos(h), back = offRoad ? 0.9 : 1.1;
        this.effects.smoke.spawn(k.position.x - hx * back, k.position.y + 0.32, k.position.z - hz * back, (Math.random() - 0.5) * 2.2, 0.7 + Math.random(), (Math.random() - 0.5) * 2.2, 0.42 + Math.random() * 0.35, offRoad ? 0.48 : 0.4, 1.45, this.dustA, this.dustB, offRoad ? 0.42 : 0.34, -1.1, 1.4, 0, Math.random() * 2 - 1); this.stats.skidPuffs += 1;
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
      kind: 'wave4-emotion-juice', audio: this.audioSynth.describe(), hazards: this.hazards.describe(), destructibles: this.destructibles.describe(),
      skidmarks: { pool: SKID_MAX, written: this.skidWritten, active: Math.min(SKID_MAX, this.skidWritten), instanced: true, intervalSec: SKID_INTERVAL, lengthDynamic: true, rearWheelAligned: true, colors: { asphalt: '#14110e', sand: '#463423' }, opacity: 0.78, triggers: ['drift', 'turn', 'brake', 'burnout', 'offroad'], scenes: this.stats.skidScenes, segments: this.stats.skidSegments, dustPuffs: this.stats.skidPuffs },
      speed: { thresholdKmh: SPEED_LINE_KMH, active: this._speedActive, intensity: +(this._speedTarget || 0).toFixed(2), frames: this.stats.speedLineFrames, fovExtra: this._fovNow.map((v) => +v.toFixed(2)) },
      lowHealth: { threshold: 0.35, karts: this._lowCount, smokePuffs: this.stats.lowHpPuffs, sparkBursts: this.stats.lowHpSparks, sparkStreaks: this.stats.sparkStreaks, smokeHex: '#1c1916', starBurstsRemoved: true },
      sparks: { pool: 96, active: this.sparkStates ? this.sparkStates.filter((s) => s.active).length : 0, streaks: this.stats.sparkStreaks },
      kills: { count: this.stats.kills, banners: this.stats.banners, maxStreak: this.stats.maxStreak, killNitro: this.stats.killNitro, nitroSec: 1.5, debrisPieces: this.stats.debrisPieces, lastBanner: this._lastBanner },
      nearMiss: { count: this.stats.nearMiss, scrap: 15, lastPopup: this._lastPopup },
      banner: { visible: !!this.bannerEl?.classList.contains('show'), text: this._lastBanner || this.bannerEl?.textContent || '', popup: this._lastPopup },
      dom: { banner: !!this.bannerEl, popup: !!this.popupEl, speedCanvas: !!this.speedCanvas, style: !!document.getElementById('wave4-style') },
    };
  }

  dispose() {
    for (const off of this._offs) { try { if (typeof off === 'function') off(); } catch (e) { console.warn('[wave4] off', e); } }
    this._offs.length = 0;
    if (this._prewarm || this._origRender || this._prewarmTargets?.length || this._prewarmWeapons?.length) this._finishPrewarm();
    this.scifiFx?.dispose?.(); this.scifiFx = null;
    this.hazards?.dispose?.(); this.destructibles?.dispose?.(); this.audioSynth?.dispose?.();
    if (this.audio) { this.audio._wave4Synth = false; this.audio.deathRaceSynth = null; }
    if (this.skidMesh) { this.scene?.remove(this.skidMesh); this.skidMesh.geometry?.dispose?.(); this.skidMesh.material?.dispose?.(); this.skidMesh.dispose?.(); this.skidMesh = null; }
    if (this.sparkMesh) { this.scene?.remove(this.sparkMesh); this.sparkMesh.geometry?.dispose?.(); this.sparkMesh.material?.dispose?.(); this.sparkMesh.dispose?.(); this.sparkMesh = null; }
    window.removeEventListener('resize', this._onResize);
    this.bannerEl?.remove?.(); this.popupEl?.remove?.(); this.speedCanvas?.remove?.(); document.getElementById('wave4-style')?.remove?.();
    this.bannerEl = null; this.popupEl = null; this.speedCanvas = null; this.speedCtx = null;
  }
}
