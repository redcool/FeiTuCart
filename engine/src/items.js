// Items: item boxes, roulette, projectiles & hazards. See ARCHITECTURE.md §3.
import * as THREE from 'three';
import { PHYSICS, ITEMS } from './config.js';
import { bus } from './events.js';

// models.js is owned by another agent; load it defensively so a missing/broken module never breaks items.
let createItemModelFn = null;
try {
  const mod = await import('./models.js');
  if (typeof mod.createItemModel === 'function') createItemModelFn = mod.createItemModel;
} catch (err) {
  console.warn('[items] models.js unavailable, using fallback item meshes', err?.message || err);
}

// ---------------------------------------------------------------------------------------------
// Tuning
// ---------------------------------------------------------------------------------------------
const BOX_RESPAWN = 2.0;
const BOX_SCALE_IN = 0.4;
const BOX_PICK_RADIUS = 1.2;
const ROULETTE_PLAYER = 1.6;
const ROULETTE_AI_MIN = 0.45;
const ROULETTE_AI_MAX = 0.9;
const USE_COOLDOWN = 0.28;
const OWNER_GRACE = 0.4;

const SHELL_RADIUS = 0.75;
const PIERCING_ROUND_RADIUS = 0.75;
const SHELL_HOVER = 0.05;          // extra clearance of shell bottom above ground
const GREEN_SPEED = 62;
const GREEN_LIFE = 8;
const GREEN_BOUNCES = 5;
// 贯穿弹的身份：命中不消失（穿过去），同一目标只吃一次，穿满次数才耗尽；
// 跳弹上限更高，且每次跳弹略微加速——"越弹越险"。
const PIERCING_MAX_PIERCES = 2;
const PIERCING_MAX_BOUNCES = 8;
const PIERCING_HIT_SLOWDOWN = 0.82;
const PIERCING_BOUNCE_BOOST = 1.06;
const RED_SPEED = 58;
const RED_LIFE = 11;
const RED_TURN = 6.5;              // rad/s steering
// 追踪弹的代价：急转掉速，直飞缓回，上下限夹住。
const HOMING_TURN_DRAG = 2.6;
const HOMING_SPEED_RECOVERY = 0.45;
const HOMING_MINIMUM_SPEED_RATIO = 0.55;
const HOMING_MAXIMUM_SPEED_RATIO = 1.15;
const RED_DIRECT_DIST = 28;
const CRUISE_MISSILE_SPEED = 78;
const CRUISE_MISSILE_ALTITUDE = 7;
const CRUISE_MISSILE_LIFE = 30;
const CRUISE_MISSILE_HOVER_TIME = 1.0;
const CRUISE_MISSILE_RADIUS = 8;
const BOMB_BOX_RADIUS = 0.75;
// 炸弹盒不再只是"碰了打转"的香蕉替身：落地后起引信，到点在范围内爆炸。
const BOMB_BOX_FUSE_SECONDS = 2.6;    // 引信时长
const BOMB_BOX_BLAST_RADIUS = 6.5;    // 爆炸波及半径
const BOMB_BOX_BLAST_HEIGHT = 2.5;    // 垂直分层门禁（|dy|<=2.5m，防 8 字上下层误伤）
const MAX_BOMB_BOXES = 24;
const MAX_SHELLS = 24;
// Decision 90 Wave 1: base armor damage per weapon (weapon Lv1). Upgraded weapons multiply via kart.weaponDamage.
const HIT_DAMAGE = {
  bomb_box: 35, piercing_round: 16, homing_round: 16, cruise_missile: 40,
  reactor_shield_pulse: 12, emp_burst: 10,
};

// Wave 3: 12 wasteland deathrace weapons. Columns follow WeaponsCatalog order:
// machinegun, cannon, missile_pod, ram_shield, chainsaw, flamethrower, emp, mine, tar_barrel, shotgun, grapple, emergency_armor
const WEIGHTS = [
  /*1*/ [32, 22, 6, 4, 12, 8, 0, 8, 2, 22, 2, 4],
  /*2*/ [26, 20, 12, 8, 14, 8, 2, 10, 3, 18, 4, 6],
  /*3*/ [24, 18, 18, 9, 14, 8, 4, 10, 4, 14, 5, 8],
  /*4*/ [20, 16, 22, 10, 12, 8, 6, 9, 5, 12, 6, 10],
  /*5*/ [18, 14, 24, 12, 10, 8, 8, 8, 6, 10, 7, 12],
  /*6*/ [16, 12, 24, 14, 8, 8, 10, 7, 7, 8, 8, 14],
  /*7*/ [14, 10, 22, 16, 6, 8, 12, 6, 8, 6, 10, 16],
  /*8*/ [12, 8, 20, 18, 5, 8, 14, 5, 9, 5, 12, 18],
];
const ITEM_ORDER = ITEMS && ITEMS.length ? [...ITEMS] : ['machinegun', 'cannon', 'missile_pod', 'ram_shield', 'chainsaw', 'flamethrower', 'emp', 'mine', 'tar_barrel', 'shotgun', 'grapple', 'emergency_armor'];
const ROULETTE_CYCLE = ITEM_ORDER;

// Model normalization targets (max dimension in meters)
const MODEL_SIZE = { item_box: 1.7, bomb_box: 1.0, piercing_round: 1.1, homing_round: 1.1, cruise_missile: 1.5 };

// scratch
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _box = new THREE.Box3();

function finite(n, d = 0) { return Number.isFinite(n) ? n : d; }
function wrap01(t) { t %= 1; return t < 0 ? t + 1 : t; }
function kartForward(kart, out) {
  const h = finite(kart.heading, kart.object3D?.rotation?.y ?? 0);
  return out.set(Math.sin(h), 0, Math.cos(h));
}
function kartRadius(kart) { return finite(kart.radius, PHYSICS.kartRadius); }

// ---------------------------------------------------------------------------------------------
// Fallback models (used when models.js is missing or throws)
// ---------------------------------------------------------------------------------------------
let fallbackCache = null;
function getFallbackAssets() {
  if (fallbackCache) return fallbackCache;
  // "?" texture for boxes
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#ff5ca8'); grad.addColorStop(0.33, '#ffd84a');
  grad.addColorStop(0.66, '#4ae3ff'); grad.addColorStop(1, '#9b6bff');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(8, 8, 112, 112);
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
  g.fillStyle = '#ffffff'; g.font = 'bold 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = '#6a2fb8'; g.strokeText('?', 64, 70); g.fillText('?', 64, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  fallbackCache = {
    tex,
    boxGeo: new THREE.BoxGeometry(1.5, 1.5, 1.5),
    boxMat: new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.85, emissive: 0x442266, emissiveIntensity: 0.4, roughness: 0.2 }),
    shellGeo: new THREE.SphereGeometry(0.55, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    rimGeo: new THREE.TorusGeometry(0.55, 0.14, 8, 20),
    rimMat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
    green: new THREE.MeshStandardMaterial({ color: 0x2ecc40, roughness: 0.35 }),
    red: new THREE.MeshStandardMaterial({ color: 0xe8262a, roughness: 0.35 }),
    cruiseMissile: new THREE.MeshStandardMaterial({ color: 0x2f6bff, roughness: 0.3, emissive: 0x0a1a66, emissiveIntensity: 0.6 }),
    spikeGeo: new THREE.ConeGeometry(0.14, 0.4, 8),
    wingGeo: new THREE.BoxGeometry(0.9, 0.05, 0.35),
    wingMat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
    bombBoxGeometry: new THREE.BoxGeometry(0.9, 0.9, 0.9),
    bombBoxMaterial: new THREE.MeshStandardMaterial({ color: 0x2f343c, roughness: 0.55, metalness: 0.35 }),
    bombBoxWarningMaterial: new THREE.MeshStandardMaterial({ color: 0xffb454, roughness: 0.45, metalness: 0.2 }),
    // 贯穿弹兜底资源：弹体圆柱 + 锥形弹头
    piercingBodyGeometry: new THREE.CylinderGeometry(0.26, 0.26, 0.9, 16),
    piercingBodyMaterial: new THREE.MeshStandardMaterial({ color: 0x6e7780, roughness: 0.35, metalness: 0.65 }),
    piercingTipGeometry: new THREE.ConeGeometry(0.26, 0.5, 16),
    piercingTipMaterial: new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.45, metalness: 0.4 }),
    // 追踪弹兜底资源：弹体 + 发光导引头 + 导引环
    homingBodyGeometry: new THREE.CylinderGeometry(0.24, 0.24, 0.9, 16),
    homingBodyMaterial: new THREE.MeshStandardMaterial({ color: 0x8a929b, roughness: 0.3, metalness: 0.7 }),
    homingTipGeometry: new THREE.ConeGeometry(0.24, 0.45, 16),
    homingTipMaterial: new THREE.MeshStandardMaterial({ color: 0xe0262d, emissive: 0x7a0d12, emissiveIntensity: 0.9, roughness: 0.35 }),
    homingRingGeometry: new THREE.TorusGeometry(0.3, 0.05, 8, 20),
    homingRingMaterial: new THREE.MeshStandardMaterial({ color: 0xffb454, emissive: 0xff8a1f, emissiveIntensity: 1.2, roughness: 0.4 }),
    tipMat: new THREE.MeshStandardMaterial({ color: 0x5a3a12, roughness: 0.8 }),
    tipGeo: new THREE.SphereGeometry(0.08, 6, 6),
  };
  return fallbackCache;
}

function buildFallbackModel(type) {
  const a = getFallbackAssets();
  const root = new THREE.Group();
  if (type === 'item_box') {
    const m = new THREE.Mesh(a.boxGeo, a.boxMat);
    root.add(m);
  } else if (type === 'homing_round') {
    // 追踪弹兜底：弹体 + 赤红导引头 + 一圈橙色导引环，和贯穿弹明显区分。
    const body = new THREE.Mesh(a.homingBodyGeometry, a.homingBodyMaterial);
    body.rotation.x = Math.PI / 2; body.position.y = 0.3;
    const tip = new THREE.Mesh(a.homingTipGeometry, a.homingTipMaterial);
    tip.rotation.x = Math.PI / 2; tip.position.set(0, 0.3, 0.67);
    const guideRing = new THREE.Mesh(a.homingRingGeometry, a.homingRingMaterial);
    guideRing.position.set(0, 0.3, -0.18);
    root.add(body, tip, guideRing);
  } else if (type === 'piercing_round') {
    // 贯穿弹兜底：横置圆柱当弹体，前端加锥形弹头。
    const body = new THREE.Mesh(a.piercingBodyGeometry, a.piercingBodyMaterial);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.3;
    const tip = new THREE.Mesh(a.piercingTipGeometry, a.piercingTipMaterial);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0.3, 0.68);
    root.add(body, tip);
  } else if (type === 'bomb_box') {
    // 炸弹盒占位：立方体箱体压地，中间一圈警示带。后续换成带棱线与时序灯的金属箱。
    const body = new THREE.Mesh(a.bombBoxGeometry, a.bombBoxMaterial);
    body.position.y = 0.46;
    const warningBand = new THREE.Mesh(a.bombBoxGeometry, a.bombBoxWarningMaterial);
    warningBand.scale.set(1.03, 0.16, 1.03);
    warningBand.position.y = 0.46;
    root.add(body, warningBand);
  } else {
    const mat = type === 'cruise_missile' ? a.cruiseMissile : a.green;
    const dome = new THREE.Mesh(a.shellGeo, mat);
    dome.position.y = 0.15;
    const rim = new THREE.Mesh(a.rimGeo, a.rimMat);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.15;
    root.add(dome, rim);
    if (type === 'cruise_missile') {
      for (let i = 0; i < 6; i++) {
        const s = new THREE.Mesh(a.spikeGeo, a.rimMat);
        const ang = (i / 6) * Math.PI * 2;
        s.position.set(Math.cos(ang) * 0.3, 0.55, Math.sin(ang) * 0.3);
        s.rotation.set(Math.sin(ang) * 0.5, 0, -Math.cos(ang) * 0.5);
        root.add(s);
      }
      const w1 = new THREE.Mesh(a.wingGeo, a.wingMat); w1.position.set(0.7, 0.4, 0); w1.rotation.z = 0.4;
      const w2 = new THREE.Mesh(a.wingGeo, a.wingMat); w2.position.set(-0.7, 0.4, 0); w2.rotation.z = -0.4;
      root.add(w1, w2);
    }
  }
  root.userData.fallback = true;
  return root;
}

// Wraps a model in a holder whose origin is the model's bottom-centre (or centre for boxes),
// normalized to a sensible size.
function buildItemVisual(type) {
  let model = null;
  if (createItemModelFn) {
    try {
      const m = createItemModelFn(type);
      if (m && m.isObject3D) model = m;
      else if (m && m.root && m.root.isObject3D) model = m.root;
    } catch (err) {
      console.warn('[items] createItemModel failed for', type, err);
    }
  }
  const isFallback = !model;
  if (!model) model = buildFallbackModel(type);
  const holder = new THREE.Group();
  const inner = new THREE.Group();
  inner.add(model);
  holder.add(inner);
  try {
    model.updateMatrixWorld(true);
    _box.setFromObject(model);
    if (!_box.isEmpty()) {
      _box.getSize(_v1);
      const maxDim = Math.max(_v1.x, _v1.y, _v1.z);
      const target = MODEL_SIZE[type] || 1;
      let s = 1;
      if (maxDim > 0 && (maxDim > target * 1.8 || maxDim < target * 0.45)) s = target / maxDim;
      inner.scale.setScalar(s);
      _box.getCenter(_v2);
      if (type === 'item_box') model.position.sub(_v2);
      else model.position.set(model.position.x - _v2.x, model.position.y - _box.min.y, model.position.z - _v2.z);
    }
  } catch (_) { /* ignore */ }
  if (isFallback) holder.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  holder.userData.fallback = isFallback;
  holder.userData.type = type;
  holder.userData.inner = inner;
  return holder;
}

// ---------------------------------------------------------------------------------------------
// ItemSystem
// ---------------------------------------------------------------------------------------------
export class ItemSystem {
  constructor({ scene, track, karts }) {
    this.scene = scene;
    this.track = track;
    this.karts = karts || [];
    this.group = new THREE.Group();
    this.group.name = 'ItemSystem';
    scene?.add(this.group);
    this.time = 0;

    this.boxes = [];
    this.entities = [];   // active projectiles/hazards
    this.pools = new Map(); // type -> holder[]
    this.roulettes = new Map(); // kart -> { timer, duration, display, cycleTimer, final }
    this.kartState = new Map(); // kart -> { prevItem, cooldown }
    this._hazards = [];
    this._rouletteOut = { spinning: false, displayItem: null };

    const positions = track?.itemBoxPositions || [];
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      if (!p) continue;
      const base = new THREE.Vector3(finite(p.x), finite(p.y), finite(p.z));
      try {
        const info = track.getSurfaceInfo?.(base);
        if (info && Number.isFinite(info.height) && base.y < info.height + 1.1) base.y = info.height + 1.3;
      } catch (_) { /* ignore */ }
      const holder = buildItemVisual('item_box');
      holder.position.copy(base);
      this.group.add(holder);
      this.boxes.push({ base, holder, active: true, timer: 0, scaleT: 1, phase: i * 0.7 });
    }
  }

  // ------------------------------------------------------------------ public API
  update(dt, time) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    this.time = Number.isFinite(time) ? time : this.time + dt;
    try { this._updateBoxes(dt); } catch (err) { console.error('[items] boxes', err); }
    try { this._updateRoulettes(dt); } catch (err) { console.error('[items] roulette', err); }
    try { this._updateUse(dt); } catch (err) { console.error('[items] use', err); }
    try { this._updateEntities(dt); } catch (err) { console.error('[items] entities', err); }
  }

  getHazards() {
    const out = this._hazards;
    out.length = 0;
    for (const e of this.entities) {
      if (e.dead || !e.hazard) continue;
      if (e.type === 'cruise_missile') continue;
      if (e.type === 'bomb_box' && e.flying) continue;
      out.push(e.hazard);
    }
    return out;
  }

  rouletteState(kart) {
    const o = this._rouletteOut;
    const r = kart ? this.roulettes.get(kart) : null;
    if (r) { o.spinning = true; o.displayItem = r.display; }
    else { o.spinning = false; o.displayItem = kart?.item ?? null; }
    o.count = kart?.itemCount ?? 0;
    return o;
  }

  dispose() {
    for (const e of this.entities) this._release(e.holder);
    this.entities.length = 0;
    this.roulettes.clear();
    this.kartState.clear();
    this.scene?.remove(this.group);
    const seen = new Set();
    const disposeOnce = (obj) => {
      obj.traverse((o) => {
        if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose?.(); }
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        for (const m of mats) if (!seen.has(m)) { seen.add(m); m.map?.dispose?.(); m.dispose?.(); }
      });
    };
    // models.js caches/shares geometry & materials between instances, so only dispose our own fallbacks
    for (const b of this.boxes) if (b.holder.userData.fallback) disposeOnce(b.holder);
    for (const list of this.pools.values()) for (const h of list) if (h.userData.fallback) disposeOnce(h);
    this.boxes.length = 0;
    this.pools.clear();
    if (fallbackCache) {
      // shared fallback assets: dispose & rebuild lazily next race
      Object.values(fallbackCache).forEach((x) => x?.dispose?.());
      fallbackCache = null;
    }
  }

  // ------------------------------------------------------------------ boxes
  _updateBoxes(dt) {
    const t = this.time;
    for (const b of this.boxes) {
      const h = b.holder;
      if (!b.active) {
        b.timer -= dt;
        if (b.timer <= 0) { b.active = true; b.scaleT = 0; h.visible = true; }
        else continue;
      }
      if (b.scaleT < 1) b.scaleT = Math.min(1, b.scaleT + dt / BOX_SCALE_IN);
      // easeOutBack
      const x = b.scaleT, c1 = 1.9, c3 = c1 + 1;
      const s = x >= 1 ? 1 : Math.max(0.001, 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2));
      h.scale.setScalar(s);
      h.position.set(b.base.x, b.base.y + Math.sin(t * 2.4 + b.phase) * 0.22, b.base.z);
      h.rotation.set(Math.sin(t * 1.3 + b.phase) * 0.35, t * 1.6 + b.phase, Math.cos(t * 1.1 + b.phase) * 0.25);

      if (b.scaleT < 0.5) continue;
      for (const k of this.karts) {
        if (!k || !k.position) continue;
        const r = kartRadius(k) + BOX_PICK_RADIUS;
        const dx = k.position.x - b.base.x, dz = k.position.z - b.base.z;
        const dy = (k.position.y + 0.6) - b.base.y;
        if (dx * dx + dz * dz < r * r && Math.abs(dy) < 2.5) {
          this._pickupBox(b, k);
          break;
        }
      }
    }
  }

  _pickupBox(b, kart) {
    b.active = false;
    b.timer = BOX_RESPAWN;
    b.holder.visible = false;
    bus.emit('item:pickup', { kart, position: b.base });
    if (kart.item == null && !this.roulettes.has(kart) && !kart.finished) {
      const final = (kart && typeof this.track?.openWorldItemFor === 'function' ? this.track.openWorldItemFor(kart, this) : this._rollItem(kart));
      const dur = kart.isPlayer ? ROULETTE_PLAYER : ROULETTE_AI_MIN + Math.random() * (ROULETTE_AI_MAX - ROULETTE_AI_MIN);
      this.roulettes.set(kart, { timer: 0, duration: dur, final, display: ROULETTE_CYCLE[(Math.random() * ROULETTE_CYCLE.length) | 0], cycleTimer: 0 });
      bus.emit('item:roulette', { kart });
    }
  }

  _rollItem(kart) {
    const n = Math.max(1, this.karts.length);
    let place = finite(kart.place, Math.ceil(n / 2));
    place = Math.min(Math.max(place, 1), n);
    // map place onto the 8-row table
    const row = n <= 1 ? 3 : Math.round(((place - 1) / (n - 1)) * 7);
    const weights = WEIGHTS[Math.min(7, Math.max(0, row))];
    const skipMissile = (i) => ITEM_ORDER[i] === 'missile_pod' && place === 1;
    let total = 0;
    for (let i = 0; i < ITEM_ORDER.length; i++) {
      if (skipMissile(i)) continue;
      total += weights[i] ?? 0;
    }
    let r = Math.random() * total;
    for (let i = 0; i < ITEM_ORDER.length; i++) {
      if (skipMissile(i)) continue;
      r -= weights[i] ?? 0;
      if (r <= 0) return ITEM_ORDER[i];
    }
    return ITEM_ORDER[0];
  }

  _updateRoulettes(dt) {
    for (const [kart, r] of this.roulettes) {
      r.timer += dt;
      r.cycleTimer -= dt;
      const remaining = r.duration - r.timer;
      if (r.cycleTimer <= 0) {
        // slow down near the end
        r.cycleTimer = remaining < 0.4 ? 0.14 : 0.07;
        let idx = ROULETTE_CYCLE.indexOf(r.display);
        idx = (idx + 1 + ((Math.random() * 2) | 0)) % ROULETTE_CYCLE.length;
        r.display = ROULETTE_CYCLE[idx];
      }
      if (r.timer >= r.duration) {
        this.roulettes.delete(kart);
        kart.item = r.final;
        kart.itemCount = 1;
        this._getState(kart).cooldown = 0.2; // avoid instant-fire if the button is still being tapped
        bus.emit('item:got', { kart, item: r.final });
      }
    }
  }

  _getState(kart) {
    let s = this.kartState.get(kart);
    if (!s) { s = { prevItem: false, cooldown: 0 }; this.kartState.set(kart, s); }
    return s;
  }

  // ------------------------------------------------------------------ using items
  _updateUse(dt) {
    for (const kart of this.karts) {
      if (!kart) continue;
      const s = this._getState(kart);
      s.cooldown = Math.max(0, s.cooldown - dt);
      kart.itemCooldown = s.cooldown;
      const pressed = !!kart.input?.item;
      const edge = pressed && !s.prevItem;
      s.prevItem = pressed;
      if (!edge || s.cooldown > 0) continue;
      if (finite(kart.empTimer) > 0) continue;
      if (kart.item == null || this.roulettes.has(kart)) continue;
      if (kart.controlsLocked && !kart.finished) continue;
      const used = this._useItem(kart);
      const cf = typeof kart.weaponCooldownFactor === 'function' ? Number(kart.weaponCooldownFactor()) : 1;
      s.cooldown = used === false ? 0.05 : USE_COOLDOWN * (Number.isFinite(cf) ? cf : 1);
      kart.itemCooldown = s.cooldown;
    }
  }

  _useItem(kart) {
    if (finite(kart.empTimer) > 0) {
      // 电磁干扰期间道具被锁住：不消耗、不播放使用音效。
      bus.emit('item:blocked', { kart, item: kart.item, reason: 'emp' });
      return false;
    }
    if (finite(kart.weaponLockTimer) > 0) {
      // 风暴内电控锁武：5s 内不能使用任何 WPN（不消耗道具）。
      bus.emit('item:blocked', { kart, item: kart.item, reason: 'weapon_lock' });
      return false;
    }
    const item = kart.item;
    if (kart.coreCarrier && (item === 'booster_canister' || item === 'booster_trio' || item === 'flamethrower')) {
      // 持核者禁用 WPN-06 加力（推进剂保留，不消耗）。
      bus.emit('item:blocked', { kart, item, reason: 'core' });
      return false;
    }
    let consumed = true;
    try {
      switch (item) {
        case 'booster_canister':
        case 'booster_trio': {
          // 推进剂有热量：短时间连用会过热，过热期间不能再使用（道具保留）。
          if (typeof kart.useBooster === 'function') {
            if (!kart.useBooster(PHYSICS.boosterBoostTime)) { consumed = false; break; }
          } else {
            kart.applyBoost?.(PHYSICS.boosterBoostTime, 1);
          }
          break;
        }
        case 'bomb_box': this._spawnBombBox(kart); break;
        case 'piercing_round': this._spawnShell(kart, 'piercing_round'); break;
        case 'homing_round': this._spawnShell(kart, 'homing_round'); break;
        case 'cruise_missile': this._spawnCruiseMissile(kart); break;
        case 'reactor_shield':
          // 护盾：启动无敌并放出一圈脉冲把邻近对手打转（不再有星星的持续加速）。
          kart.startReactorShield?.(PHYSICS.shieldTime);
          this._shieldPulse(kart);
          break;
        case 'emp_burst': case 'emp': this._empBurst(kart); break;
        case 'mine': this._spawnBombBox(kart); break;
        case 'machinegun': case 'cannon': case 'missile_pod': case 'ram_shield': case 'chainsaw':
        case 'flamethrower': case 'shotgun': case 'tar_barrel': case 'grapple': case 'emergency_armor':
          if (this.weaponSystem && typeof this.weaponSystem.fire === 'function') consumed = this.weaponSystem.fire(kart, item) !== false;
          else consumed = false;
          break;
        default: consumed = true;
      }
    } catch (err) {
      console.error('[items] use failed', item, err);
    }
    if (!consumed) {
      // 过热导致使用失败：告诉 UI 原因，不播放使用音效，也不消耗道具。
      bus.emit('item:blocked', { kart, item, reason: 'overheat' });
    } else {
      bus.emit('item:use', { kart, item: item === 'booster_trio' ? 'booster_canister' : item });
    }
    if (consumed) {
      const count = finite(kart.itemCount, 1) - 1;
      if (item === 'booster_trio' && count > 0) {
        kart.itemCount = count;
      } else {
        kart.item = null;
        kart.itemCount = 0;
      }
    }
    return consumed;
  }

  _empBurst(by) {
    bus.emit('item:lightning', { by });
    for (const k of this.karts) {
      if (!k || k === by) continue;
      if (by?.faction !== undefined && k.faction === by.faction) continue; // core mode: same faction is friendly
      if (finite(k.starTimer) > 0) continue;
      if (finite(k.ghostTimer) > 0 || k.eliminated) continue;
      // 电磁脉冲：不再缩小对手；改为熄火、降速、清空道具并锁住道具使用 4 秒。
      k.boostTimer = 0;
      k.empTimer = Math.max(k.empTimer ?? 0, PHYSICS.empJamTime);
      let empDamage = HIT_DAMAGE.emp_burst;
      if (by && typeof by.weaponDamage === 'function') empDamage = by.weaponDamage(empDamage);
      k.takeCombatDamage?.(empDamage, by, 'emp_burst');
      k.applyHit?.('spin');
      // lose held item (and roulette)
      if (k.item != null || this.roulettes.has(k)) {
        k.item = null; k.itemCount = 0; this.roulettes.delete(k);
      }
      bus.emit('item:hit', { kart: k, item: 'emp_burst', by });
    }
  }

  // ------------------------------------------------------------------ pools
  _acquire(type) {
    const list = this.pools.get(type);
    let h = list && list.length ? list.pop() : null;
    if (!h) h = buildItemVisual(type);
    h.visible = true;
    h.scale.setScalar(1);
    h.rotation.set(0, 0, 0);
    this.group.add(h);
    return h;
  }

  _release(holder) {
    if (!holder) return;
    this.group.remove(holder);
    const type = holder.userData.type;
    if (!this.pools.has(type)) this.pools.set(type, []);
    this.pools.get(type).push(holder);
  }

  _groundHeight(pos, e) {
    const tr = this.track;
    if (!tr?.getSurfaceInfo) return pos.y;
    try {
      const info = tr.getSurfaceInfo(pos, e ? e.t : undefined);
      if (info) {
        if (e && Number.isFinite(info.t)) e.t = info.t;
        if (Number.isFinite(info.height)) return info.height;
      }
    } catch (_) { /* ignore */ }
    return pos.y;
  }

  _makeEntity(type, owner, pos) {
    const rf = Number(owner?.weaponRangeFactor?.());
    const e = {
      type, owner, dead: false, age: 0,
      pos: pos.clone(), vel: new THREE.Vector3(),
      t: finite(owner?.trackT, undefined),
      bounces: 0, life: 0, flying: false,
      holder: this._acquire(type),
      target: null, phase: 'travel', hoverTimer: 0, spin: Math.random() * 6,
      radius: type === 'bomb_box' ? BOMB_BOX_RADIUS : type === 'piercing_round' ? PIERCING_ROUND_RADIUS : SHELL_RADIUS,
      rangeFactor: Number.isFinite(rf) && rf > 0 ? rf : 1,
    };
    e.hazard = { position: e.pos, radius: e.radius, type, velocity: e.vel, owner };
    e.holder.position.copy(e.pos);
    this.entities.push(e);
    this._enforceCaps(type);
    return e;
  }

  _enforceCaps(type) {
    const cap = type === 'bomb_box' ? MAX_BOMB_BOXES : MAX_SHELLS;
    let count = 0;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      if (e.dead) continue;
      const isBombBox = e.type === 'bomb_box';
      if ((type === 'bomb_box') !== isBombBox) continue;
      count++;
      if (count > cap) this._kill(e, true);
    }
  }

  _spawnBombBox(kart) {
    const fwd = kartForward(kart, _v1);
    const throwForward = !!kart.input?.throwForward;
    const r = kartRadius(kart);
    if (throwForward) {
      _v2.copy(kart.position).addScaledVector(fwd, r + 1.2);
      _v2.y += 1.2;
      const e = this._makeEntity('bomb_box', kart, _v2);
      e.fuse = BOMB_BOX_FUSE_SECONDS;
      e.flying = true;
      e.vel.copy(fwd).multiplyScalar(Math.max(0, finite(kart.speed)) + 24);
      e.vel.y = 11;
    } else {
      _v2.copy(kart.position).addScaledVector(fwd, -(r + 1.1));
      const e = this._makeEntity('bomb_box', kart, _v2);
      e.fuse = BOMB_BOX_FUSE_SECONDS;
      e.pos.y = this._groundHeight(e.pos, e);
      e.holder.rotation.y = Math.random() * Math.PI * 2;
    }
  }

  _spawnShell(kart, type) {
    const fwd = kartForward(kart, _v1);
    const back = !!kart.input?.lookBack;
    const dir = back ? -1 : 1;
    const r = kartRadius(kart);
    _v2.copy(kart.position).addScaledVector(fwd, dir * (r + SHELL_RADIUS + 0.6));
    const e = this._makeEntity(type, kart, _v2);
    e.pos.y = this._groundHeight(e.pos, e) + SHELL_HOVER;
    const base = Math.max(0, finite(kart.speed) * (back ? 0 : 1));
    const speed = (type === 'homing_round' ? RED_SPEED : GREEN_SPEED) + base * 0.35;
    e.vel.copy(fwd).multiplyScalar(dir * speed);
    e.speed = speed;
    if (type === 'piercing_round') {
      // 贯穿弹：记录已命中的车手与穿透次数。
      e.pierces = 0;
      e.hitKarts = new Set();
    }
    if (type === 'homing_round') {
      e.target = back ? null : this._kartAhead(kart);
      e.homing = !back;
      // 记下基准速度，供"急转掉速"计算上下限。
      e.baseSpeed = speed;
    }
  }

  _spawnCruiseMissile(kart) {
    _v2.copy(kart.position);
    _v2.y += 2.5;
    const e = this._makeEntity('cruise_missile', kart, _v2);
    e.t = finite(kart.trackT, e.t);
    if (!Number.isFinite(e.t)) {
      try { e.t = this.track.getSurfaceInfo(kart.position)?.t ?? 0; } catch (_) { e.t = 0; }
    }
    e.phase = 'rise';
    e.alt = 2.5;
    e.target = this._cruiseTarget(kart);
  }

  /**
   * 天启巡航弹的锁定目标：发射者名次紧邻前方的对手（而不是全场领跑者）。
   * 自己就是领跑者时（正常转盘抽不到）取名次最靠前的其他车手作为兜底。
   */
  _cruiseTarget(owner) {
    const ahead = this._kartAhead(owner);
    if (ahead && ahead !== owner) return ahead;
    let best = null;
    let bestPlace = Infinity;
    for (const k of this.karts) {
      if (!k || k === owner || !k.position) continue;
      const place = Number.isFinite(k.place) ? k.place : 999;
      if (place < bestPlace) { bestPlace = place; best = k; }
    }
    return best;
  }

  _kartAhead(kart) {
    if (Number.isFinite(kart.place) && kart.place > 1) {
      for (const k of this.karts) if (k && k !== kart && k.place === kart.place - 1) return k;
    }
    if (Number.isFinite(kart.place) && kart.place === 1) return null;
    // fallback: nearest kart in front
    const fwd = kartForward(kart, _v3);
    let best = null, bestD = Infinity;
    for (const k of this.karts) {
      if (!k || k === kart || !k.position) continue;
      _v2.subVectors(k.position, kart.position);
      if (_v2.dot(fwd) <= 0) continue;
      const d = _v2.lengthSq();
      if (d < bestD) { bestD = d; best = k; }
    }
    return best;
  }

  // ------------------------------------------------------------------ simulation
  _updateEntities(dt) {
    const ents = this.entities;
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i];
      if (e.dead) continue;
      e.age += dt;
      switch (e.type) {
        case 'bomb_box': this._simulateBombBox(e, dt); break;
        case 'piercing_round': this._simShell(e, dt, false); break;
        case 'homing_round': this._simShell(e, dt, true); break;
        case 'cruise_missile': this._simulateCruiseMissile(e, dt); break;
        default: break;
      }
    }
    this._collide();
    // compact
    let w = 0;
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i];
      if (e.dead) this._release(e.holder);
      else ents[w++] = e;
    }
    ents.length = w;
  }

  _simulateBombBox(e, dt) {
    if (e.flying) {
      e.vel.y -= PHYSICS.gravity * 0.8 * dt;
      e.pos.addScaledVector(e.vel, dt);
      const wall = this._wall(e.pos, e.radius);
      if (wall) {
        _v1.copy(wall.normal); _v1.y = 0; _v1.normalize();
        e.pos.addScaledVector(_v1, wall.depth);
        const vn = e.vel.dot(_v1);
        if (vn < 0) e.vel.addScaledVector(_v1, -1.6 * vn);
      }
      const g = this._groundHeight(e.pos, e);
      if (e.pos.y <= g && e.vel.y < 0) { e.pos.y = g; e.flying = false; e.vel.set(0, 0, 0); }
      e.holder.rotation.x += dt * 9;
    } else {
      e.holder.rotation.x *= Math.max(0, 1 - dt * 12);
      // settle wobble right after dropping
      if (e.age < 0.6) e.holder.scale.setScalar(1 + Math.sin(e.age * 18) * 0.15 * (1 - e.age / 0.6));
      else e.holder.scale.setScalar(1);
      // 引信倒计时：越接近爆炸闪得越快，给玩家明确的"要炸了"信号。
      if (Number.isFinite(e.fuse)) {
        e.fuse -= dt;
        const urgency = Math.max(0, Math.min(1, 1 - e.fuse / BOMB_BOX_FUSE_SECONDS));
        const blinkRate = 6 + urgency * 26;
        e.holder.scale.setScalar(1 + Math.sin(e.age * blinkRate) * (0.04 + urgency * 0.12));
        if (e.fuse <= 0) { this._detonateBombBox(e); return; }
      }
    }
    e.holder.position.copy(e.pos);
  }

  /** 炸弹起爆：范围内车手全部翻车，并连锁引爆其它炸弹。 */
  _detonateBombBox(e) {
    if (e.dead) return;
    const radius = BOMB_BOX_BLAST_RADIUS * (e.rangeFactor || 1);
    for (const kart of this.karts) {
      if (!kart || kart.finished) continue;
      const dx = kart.position.x - e.pos.x;
      const dz = kart.position.z - e.pos.z;
      const dy = Math.abs(kart.position.y - e.pos.y);
      if (dx * dx + dz * dz > radius * radius || dy > BOMB_BOX_BLAST_HEIGHT) continue;
      this._hitKart(kart, 'tumble', 'bomb_box', e.owner);
    }
    // 连锁：范围内的其它炸弹立刻跟着爆，形成连环雷。
    for (const other of this.entities) {
      if (other === e || other.dead || other.type !== 'bomb_box') continue;
      const dx = other.pos.x - e.pos.x;
      const dz = other.pos.z - e.pos.z;
      if (dx * dx + dz * dz < radius * radius) other.fuse = Math.min(other.fuse ?? 0.15, 0.15);
    }
    bus.emit('item:explode', { position: e.pos.clone(), radius, kind: 'bomb_box' });
    this._kill(e, false);
  }

  _wall(pos, r) {
    const tr = this.track;
    if (!tr?.resolveWall) return null;
    try {
      const w = tr.resolveWall(pos, r);
      if (w && w.normal && Number.isFinite(w.depth)) return w;
    } catch (_) { /* ignore */ }
    return null;
  }

  _simShell(e, dt, isRed) {
    e.life += dt;
    const maxLife = (isRed ? RED_LIFE : GREEN_LIFE) * (e.rangeFactor || 1);
    if (e.life > maxLife) { this._kill(e, true); return; }

    if (isRed && e.homing && e.age > 0.18) this._steerRed(e, dt);

    const steps = Math.max(1, Math.ceil((e.vel.length() * dt) / 1.2));
    const sdt = dt / steps;
    for (let s = 0; s < steps; s++) {
      e.pos.x += e.vel.x * sdt;
      e.pos.z += e.vel.z * sdt;
      const wall = this._wall(e.pos, e.radius);
      if (wall) {
        _v1.copy(wall.normal); _v1.y = 0;
        if (_v1.lengthSq() < 1e-6) continue;
        _v1.normalize();
        e.pos.addScaledVector(_v1, wall.depth + 0.02);
        const vn = e.vel.x * _v1.x + e.vel.z * _v1.z;
        if (vn < 0) {
          e.vel.x -= 2 * vn * _v1.x;
          e.vel.z -= 2 * vn * _v1.z;
          e.bounces++;
          // 贯穿弹跳得更久，且每次跳弹略微加速；其它弹体沿用原上限。
          const bounceLimit = e.type === 'piercing_round' ? PIERCING_MAX_BOUNCES : GREEN_BOUNCES;
          if (e.type === 'piercing_round') e.vel.multiplyScalar(PIERCING_BOUNCE_BOOST);
          if (!isRed && e.bounces > bounceLimit) { this._kill(e, true); return; }
          if (isRed && !e.homing) { this._kill(e, true); return; }
        }
      }
    }
    const g = this._groundHeight(e.pos, e) + SHELL_HOVER;
    // follow the ground but allow short falls off ramps
    if (e.pos.y > g + 0.05) { e.vel.y -= PHYSICS.gravity * dt; e.pos.y += e.vel.y * dt; if (e.pos.y < g) { e.pos.y = g; e.vel.y = 0; } }
    else { e.pos.y = g; e.vel.y = 0; }
    e.spin += dt * 16;
    const h = e.holder;
    h.position.copy(e.pos);
    h.rotation.set(0, e.spin, 0);
  }

  _steerRed(e, dt) {
    const tr = this.track;
    let tgt = e.target;
    if (tgt && (tgt.finished && tgt.place == null)) tgt = null;
    const desired = _v1;
    let direct = false;
    if (tgt && tgt.position) {
      _v2.subVectors(tgt.position, e.pos); _v2.y = 0;
      const d = _v2.length();
      if (d < RED_DIRECT_DIST) { desired.copy(_v2); direct = true; }
    }
    if (!direct) {
      if (tr?.getPointAt && Number.isFinite(e.t) && Number.isFinite(tr.length) && tr.length > 0) {
        const la = 14 / tr.length;
        try {
          const p = tr.getPointAt(wrap01(e.t + la));
          if (p) desired.set(p.x - e.pos.x, 0, p.z - e.pos.z);
          else desired.copy(e.vel);
        } catch (_) { desired.copy(e.vel); }
      } else if (tgt && tgt.position) {
        desired.subVectors(tgt.position, e.pos); desired.y = 0;
      } else desired.copy(e.vel);
    }
    desired.y = 0;
    if (desired.lengthSq() < 1e-6) return;
    const cur = Math.atan2(e.vel.x, e.vel.z);
    const want = Math.atan2(desired.x, desired.z);
    let diff = want - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const turn = (direct ? RED_TURN * 1.6 : RED_TURN) * dt;
    const na = cur + Math.max(-turn, Math.min(turn, diff));
    // 追踪的代价：拐得越急掉速越多，掉到基准的 55% 为止；直线飞行时缓慢回到基准。
    const baseSpeed = Number.isFinite(e.baseSpeed) ? e.baseSpeed : RED_SPEED;
    const correction = Math.min(1, Math.abs(diff) / (Math.PI * 0.5));
    let sp = Number.isFinite(e.speed) ? e.speed : baseSpeed;
    sp -= correction * HOMING_TURN_DRAG * dt * baseSpeed;
    sp += HOMING_SPEED_RECOVERY * dt * baseSpeed;
    sp = Math.max(baseSpeed * HOMING_MINIMUM_SPEED_RATIO, Math.min(baseSpeed * HOMING_MAXIMUM_SPEED_RATIO, sp));
    e.speed = sp;
    e.vel.x = Math.sin(na) * sp;
    e.vel.z = Math.cos(na) * sp;
  }

  _simulateCruiseMissile(e, dt) {
    e.life += dt;
    const tr = this.track;
    // 目标在发射时锁定（发射者前方紧邻的对手），飞行途中不改追领跑者。
    const tgt = e.target;
    e.spin += dt * 10;
    if (e.life > CRUISE_MISSILE_LIFE * (e.rangeFactor || 1) || !tgt || !tgt.position) { this._explodeCruiseMissile(e); return; }

    if (e.phase === 'rise') {
      e.alt = Math.min(CRUISE_MISSILE_ALTITUDE, e.alt + dt * 12);
      if (e.alt >= CRUISE_MISSILE_ALTITUDE - 0.01) e.phase = 'travel';
    }
    if (e.phase === 'rise' || e.phase === 'travel') {
      _v2.subVectors(tgt.position, e.pos); _v2.y = 0;
      const dist = _v2.length();
      if (dist < 22) { e.phase = 'seek'; }
      else if (tr?.getPointAt && Number.isFinite(tr.length) && tr.length > 0) {
        e.t = wrap01(finite(e.t) + (CRUISE_MISSILE_SPEED * dt) / tr.length);
        let p = null;
        try { p = tr.getPointAt(e.t); } catch (_) { p = null; }
        if (p) {
          // blend toward centerline point (smooth)
          const k = Math.min(1, dt * 8);
          e.pos.x += (p.x - e.pos.x) * k;
          e.pos.z += (p.z - e.pos.z) * k;
          e.pos.y += (p.y + e.alt - e.pos.y) * k;
        }
      } else {
        _v2.normalize();
        e.pos.addScaledVector(_v2, CRUISE_MISSILE_SPEED * dt);
      }
    }
    if (e.phase === 'seek') {
      _v2.subVectors(tgt.position, e.pos); _v2.y = 0;
      const dist = _v2.length();
      const step = Math.min(dist, (CRUISE_MISSILE_SPEED * 0.9 + finite(tgt.speed) * 0.5) * dt);
      if (dist > 1e-3) e.pos.addScaledVector(_v2.normalize(), step);
      e.pos.y += (tgt.position.y + CRUISE_MISSILE_ALTITUDE - e.pos.y) * Math.min(1, dt * 5);
      if (dist < 2.0) { e.phase = 'hover'; e.hoverTimer = 0; }
    }
    if (e.phase === 'hover') {
      e.hoverTimer += dt;
      const f = e.hoverTimer / CRUISE_MISSILE_HOVER_TIME;
      const ang = e.hoverTimer * 9;
      const rad = 1.4 * (1 - f);
      e.pos.x = tgt.position.x + Math.cos(ang) * rad;
      e.pos.z = tgt.position.z + Math.sin(ang) * rad;
      const alt = CRUISE_MISSILE_ALTITUDE * (1 - f) + 1.6 * f + Math.sin(e.hoverTimer * 20) * 0.1;
      e.pos.y = tgt.position.y + alt;
      e.spin += dt * 20 * f;
      if (f >= 1) { this._explodeCruiseMissile(e); return; }
    }
    const h = e.holder;
    h.position.copy(e.pos);
    h.rotation.set(Math.sin(e.life * 6) * 0.2, e.spin, Math.cos(e.life * 5) * 0.2);
  }

  _explodeCruiseMissile(e) {
    // on target after hovering; otherwise (timed out / lost target) explode where it is
    const pos = (e.phase === 'hover' && e.target?.position) ? _v3.copy(e.target.position) : _v3.copy(e.pos);
    if (e.phase !== 'hover') pos.y = this._groundHeight(pos, null);
    const radius = CRUISE_MISSILE_RADIUS * (e.rangeFactor || 1);
    bus.emit('item:explode', { position: pos.clone(), radius, kind: 'cruise_missile' });
    for (const k of this.karts) {
      if (!k || !k.position) continue;
      const dx = k.position.x - pos.x, dz = k.position.z - pos.z, dy = k.position.y - pos.y;
      if (dx * dx + dz * dz < radius * radius && Math.abs(dy) < 2.5) this._hitKart(k, 'tumble', 'cruise_missile', e.owner);
    }
    e.dead = true;
  }

  _hitKart(kart, kind, item, by) {
    if (finite(kart.ghostTimer) > 0 || kart.eliminated) return false;
    if (by && by !== kart && by.faction !== undefined && by.faction === kart.faction) return false; // core friendly fire immunity
    if (finite(kart.starTimer) > 0) {
      // 护盾反弹：攻击者若是另一辆车且没有自己的护盾，会被反制打转。
      if (by && by !== kart && finite(by.starTimer) <= 0 && typeof by.applyHit === 'function') {
        by.applyHit('spin');
        bus.emit('item:hit', { kart: by, item, by: kart, reflected: true });
      }
      return false;
    }
    if (finite(kart.invulnTimer) > 0) return false;
    let base = HIT_DAMAGE[item] ?? 0;
    if (base > 0 && by && by !== kart && typeof by.weaponDamage === 'function') base = by.weaponDamage(base);
    if (base > 0) kart.takeCombatDamage?.(base, by, item);
    kart.applyHit?.(kind);
    bus.emit('item:hit', { kart, item, by });
    return true;
  }

  /** 护盾激活脉冲：把范围内容易被卷进来的对手打转；有护盾的免疫。 */
  _shieldPulse(by) {
    const radius = PHYSICS.shieldPulseRadius;
    for (const k of this.karts) {
      if (!k || k === by || k.finished) continue;
      if (by?.faction !== undefined && k.faction === by.faction) continue; // core mode: same faction is friendly
      if (finite(k.starTimer) > 0) continue;
      const dx = k.position.x - by.position.x;
      const dz = k.position.z - by.position.z;
      if (dx * dx + dz * dz > radius * radius) continue;
      this._hitKart(k, 'spin', 'reactor_shield_pulse', by);
    }
    bus.emit('item:explode', { position: by.position.clone(), radius, kind: 'reactor_shield' });
  }

  _kill(e, fx) {
    if (e.dead) return;
    e.dead = true;
    if (fx && e.type !== 'bomb_box') bus.emit('item:explode', { position: e.pos.clone(), radius: 1.6, kind: 'small' });
  }

  _collide() {
    const ents = this.entities;
    const karts = this.karts;
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i];
      if (e.dead || e.type === 'cruise_missile') continue;
      if (e.type === 'bomb_box' && e.flying && e.vel.y > 0) continue;
      // vs karts
      for (const k of karts) {
        if (!k || !k.position) continue;
        if (finite(k.ghostTimer) > 0 || k.eliminated) continue;
        if (k === e.owner && e.age < OWNER_GRACE) continue;
        const r = kartRadius(k) + e.radius;
        const dx = k.position.x - e.pos.x, dz = k.position.z - e.pos.z;
        const dy = (k.position.y + 0.4) - e.pos.y;
        if (dx * dx + dz * dz > r * r || Math.abs(dy) > 1.9) continue;
        if (finite(k.starTimer) > 0) {
          // starred karts smash items
          e.dead = true;
          bus.emit('item:explode', { position: e.pos.clone(), radius: 1.4, kind: 'small' });
          break;
        }
        if (e.type === 'bomb_box') {
            // 碰到炸弹直接起爆，引爆本身就是惩罚；无敌车手不受影响。
            if (finite(k.invulnTimer) > 0) continue;
            this._detonateBombBox(e);
        } else if (e.type === 'piercing_round') {
          // 贯穿弹：命中后继续飞，同一目标只吃一次，穿满次数才耗尽。
          if (e.hitKarts && e.hitKarts.has(k)) break;
          if (!this._hitKart(k, 'tumble', e.type, e.owner)) break;
          e.hitKarts?.add(k);
          e.pierces = finite(e.pierces) + 1;
          e.vel.multiplyScalar(PIERCING_HIT_SLOWDOWN);
          if (e.pierces >= PIERCING_MAX_PIERCES) this._kill(e, true);
        } else {
          this._hitKart(k, 'tumble', e.type, e.owner);
          this._kill(e, true);
        }
        break;
      }
      if (e.dead) continue;
      // shells vs other items
      if (e.type === 'bomb_box') continue;
      for (let j = 0; j < ents.length; j++) {
        if (j === i) continue;
        const o = ents[j];
        if (o.dead || o.type === 'cruise_missile') continue;
        if (o.type === 'bomb_box' && o.flying) continue;
        if (e.age < 0.1 && o.owner === e.owner && o.type !== 'bomb_box') continue;
        const r = e.radius + o.radius;
        const dx = o.pos.x - e.pos.x, dz = o.pos.z - e.pos.z, dy = o.pos.y - e.pos.y;
        if (dx * dx + dz * dz < r * r && Math.abs(dy) < 1.5) {
          this._kill(e, true);
          o.dead = true;
          break;
        }
      }
    }
  }
}