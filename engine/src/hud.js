// In-race HUD: DOM/CSS overlay in #ui-root plus a couple of small canvases (minimap, speedometer, item icons).
import { bus } from './events.js';
import { ITEMS, CHARACTERS } from './config.js';
import { formatTime } from './race.js';
import { weaponForItem, weaponShortName } from './weapons/WeaponsCatalog.js';
import { art2dIconUrl, onArt2dReady } from './ui/Art2dTheme.js';

const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
export const ordinal = () => '名';
export const PLACE_COLORS = ['#f2b84b', '#cfd2d0', '#b97845', '#9a8a7a', '#9a8a7a', '#9a8a7a', '#c46a4a', '#c46a4a'];

function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}

function restartAnim(e, cls) {
  e.classList.remove(cls);
  void e.offsetWidth; // reflow to restart CSS animation
  e.classList.add(cls);
}

// ---------------------------------------------------------------------------------------------
// Item icon art (canvas, no emoji)
// ---------------------------------------------------------------------------------------------
export function itemIcon(type) {
  const art = art2dIconUrl(type);
  if (art) return art;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  try { drawItem(g, type); } catch (e) { /* leave blank */ }
  return c.toDataURL();
}

// 推进剂罐图标：竖立钢瓶 + 两道白色警示带 + 顶部喷嘴，和三维模型保持同一识别特征。
function boosterCanister(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#2a1d16'; g.lineWidth = 5;
  // 罐体
  const bodyGradient = g.createLinearGradient(-26, 0, 26, 0);
  bodyGradient.addColorStop(0, '#e86a5e'); bodyGradient.addColorStop(1, '#c33f36');
  g.fillStyle = bodyGradient;
  g.beginPath(); g.roundRect(-24, -26, 48, 58, 14); g.fill(); g.stroke();
  // 两道白色警示带
  g.fillStyle = '#f5f0e6';
  g.beginPath(); g.rect(-24, -12, 48, 11); g.fill(); g.stroke();
  g.beginPath(); g.rect(-24, 10, 48, 11); g.fill(); g.stroke();
  // 顶部喷嘴
  g.fillStyle = '#4a5158';
  g.beginPath(); g.moveTo(-9, -26); g.lineTo(9, -26); g.lineTo(5, -44); g.lineTo(-5, -44); g.closePath(); g.fill(); g.stroke();
  g.restore();
}

function shell(g, color, dark) {
  g.save(); g.translate(64, 70);
  g.strokeStyle = '#1b1b1b'; g.lineWidth = 5;
  // rim
  g.fillStyle = '#fffbea';
  g.beginPath(); g.ellipse(0, 14, 46, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // dome
  const grd = g.createRadialGradient(-14, -24, 4, 0, -6, 56);
  grd.addColorStop(0, color); grd.addColorStop(1, dark);
  g.fillStyle = grd;
  g.beginPath(); g.moveTo(-42, 10); g.bezierCurveTo(-44, -50, 44, -50, 42, 10); g.closePath(); g.fill(); g.stroke();
  // hex plates
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    const px = Math.cos(a) * 13, py = -14 + Math.sin(a) * 11;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(-13, -14); g.lineTo(-34, -6); g.moveTo(13, -14); g.lineTo(34, -6);
  g.moveTo(-6, -24); g.lineTo(-12, -38); g.moveTo(6, -24); g.lineTo(12, -38); g.stroke();
  // shine
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath(); g.ellipse(-18, -26, 9, 5, -0.6, 0, Math.PI * 2); g.fill();
  g.restore();
}

function starPath(g, cx, cy, r1, r2) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? r1 : r2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}

function drawItem(g, type) {
  switch (type) {
    case 'machinegun': case 'cannon': case 'missile_pod': case 'ram_shield': case 'chainsaw': case 'flamethrower':
    case 'emp': case 'mine': case 'tar_barrel': case 'shotgun': case 'grapple': case 'emergency_armor': {
      // Fallback wasteland weapon glyph (Synty icons are used when /shared-assets is mounted).
      g.save(); g.translate(64, 64); g.strokeStyle = '#ffb454'; g.lineWidth = 6; g.fillStyle = '#3a3530';
      g.beginPath(); g.roundRect(-40, -30, 80, 50, 8); g.fill(); g.stroke();
      g.fillStyle = '#ffb454'; g.beginPath(); g.roundRect(-8, -50, 16, 28, 4); g.fill();
      g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fillStyle = '#1f1c19'; g.fill(); g.strokeStyle = '#ffcf7a'; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.moveTo(-28, 30); g.lineTo(28, 30); g.strokeStyle = '#6c5a48'; g.stroke();
      g.restore(); break;
    }
    case 'booster_canister': boosterCanister(g, 64, 62, 1.05); break;
    case 'booster_trio':
      boosterCanister(g, 64, 42, 0.6); boosterCanister(g, 34, 86, 0.6); boosterCanister(g, 94, 86, 0.6); break;
    case 'bomb_box': {
      // 炸弹盒图标：方形箱体 + 两道警示带 + 顶部引信，和三维占位模型保持一致。
      g.save(); g.translate(64, 64);
      g.strokeStyle = '#232a33'; g.lineWidth = 5;
      const grd = g.createLinearGradient(-40, -40, 40, 40);
      grd.addColorStop(0, '#4a525d'); grd.addColorStop(1, '#2f343c');
      g.fillStyle = grd;
      g.beginPath(); g.roundRect(-40, -40, 80, 80, 8); g.fill(); g.stroke();
      g.fillStyle = '#ffb454';
      g.beginPath(); g.rect(-40, -22, 80, 14); g.fill(); g.stroke();
      g.beginPath(); g.rect(-40, 8, 80, 14); g.fill(); g.stroke();
      g.fillStyle = '#d9534f';
      g.beginPath(); g.roundRect(-9, -56, 18, 18, 4); g.fill(); g.stroke();
      g.restore(); break;
    }
    case 'piercing_round': {
      // 贯穿弹图标：横置弹体 + 橙色锥形弹头 + 两片尾翼，和三维模型保持同一识别特征。
      g.save(); g.translate(64, 64); g.rotate(-0.35);
      g.strokeStyle = '#232a33'; g.lineWidth = 5;
      const bodyGradient = g.createLinearGradient(-40, 0, 40, 0);
      bodyGradient.addColorStop(0, '#8f99a3'); bodyGradient.addColorStop(1, '#5b636c');
      g.fillStyle = bodyGradient;
      g.beginPath(); g.roundRect(-40, -18, 62, 36, 10); g.fill(); g.stroke();
      g.fillStyle = '#ff6b52';
      g.beginPath(); g.moveTo(22, -18); g.lineTo(52, 0); g.lineTo(22, 18); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#3a4048';
      g.beginPath(); g.moveTo(-40, -18); g.lineTo(-60, -32); g.lineTo(-28, -18); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-40, 18); g.lineTo(-60, 32); g.lineTo(-28, 18); g.closePath(); g.fill(); g.stroke();
      g.restore(); break;
    }
    case 'homing_round': {
      // 追踪弹图标：弹体 + 赤红导引头 + 一枚橙色导引环。导引环是它与贯穿弹的主识别差异。
      g.save(); g.translate(64, 64); g.rotate(-0.35);
      g.strokeStyle = '#ffb454'; g.lineWidth = 10;
      g.beginPath(); g.ellipse(-12, 0, 15, 30, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#232a33'; g.lineWidth = 5;
      const bodyGradient = g.createLinearGradient(-34, 0, 24, 0);
      bodyGradient.addColorStop(0, '#9aa4ae'); bodyGradient.addColorStop(1, '#5b636c');
      g.fillStyle = bodyGradient;
      g.beginPath(); g.roundRect(-34, -17, 58, 34, 10); g.fill(); g.stroke();
      g.fillStyle = '#e0262d';
      g.beginPath(); g.moveTo(24, -17); g.lineTo(54, 0); g.lineTo(24, 17); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#4a5158';
      g.beginPath(); g.moveTo(-34, -17); g.lineTo(-52, -31); g.lineTo(-22, -17); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-34, 17); g.lineTo(-52, 31); g.lineTo(-22, 17); g.closePath(); g.fill(); g.stroke();
      g.restore(); break;
    }
      case 'cruise_missile': {
        // 天启巡航弹图标：斜置长弹体 + 蓝色弹头 + 两对尾翼 + 尾部推进光。
        g.save(); g.translate(64, 66); g.rotate(-0.5);
        g.strokeStyle = '#1b2430'; g.lineWidth = 5;
        const missileGradient = g.createLinearGradient(-44, 0, 20, 0);
        missileGradient.addColorStop(0, '#5b636c'); missileGradient.addColorStop(1, '#8a929b');
        g.fillStyle = missileGradient;
        g.beginPath(); g.roundRect(-44, -15, 74, 30, 12); g.fill(); g.stroke();
        g.fillStyle = '#2f6bff';
        g.beginPath(); g.moveTo(30, -15); g.lineTo(62, 0); g.lineTo(30, 15); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#4a5158';
        for (const side of [-1, 1]) {
          g.beginPath(); g.moveTo(-44, side * 15); g.lineTo(-62, side * 34); g.lineTo(-26, side * 15); g.closePath(); g.fill(); g.stroke();
        }
        g.fillStyle = '#6fd8ff';
        g.beginPath(); g.roundRect(-58, -7, 12, 14, 6); g.fill(); g.stroke();
        g.restore(); break;
      }
    case 'reactor_shield': {
      // 反应堆护盾图标：青绿核心 + 三片环状装甲 + 顶部指示灯。
      g.save(); g.translate(64, 66);
      g.strokeStyle = '#1d2a2c'; g.lineWidth = 5;
      // 三片装甲
      g.fillStyle = '#4a5158';
      for (const angle of [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6]) {
        g.save(); g.rotate(angle); g.beginPath(); g.roundRect(-16, -50, 32, 16, 6); g.fill(); g.stroke(); g.restore();
      }
      // 核心
      const coreGradient = g.createRadialGradient(-8, -10, 4, 0, 0, 34);
      coreGradient.addColorStop(0, '#a8f5ea'); coreGradient.addColorStop(1, '#1f6f68');
      g.fillStyle = coreGradient;
      g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill(); g.stroke();
      // 指示灯
      g.fillStyle = '#ffb454';
      g.beginPath(); g.arc(0, -40, 8, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore(); break;
    }
    case 'emp_burst': {
      // 电磁脉冲弹图标：筒身 + 三道铜色绕组 + 蓝色放电尖端。
      g.save(); g.translate(64, 68);
      g.strokeStyle = '#1d2a2c'; g.lineWidth = 5;
      g.fillStyle = '#3a4048';
      g.beginPath(); g.roundRect(-26, -20, 52, 62, 12); g.fill(); g.stroke();
      g.strokeStyle = '#c98a3a'; g.lineWidth = 7;
      for (const offset of [-8, 6, 20]) {
        g.beginPath(); g.moveTo(-26, offset); g.lineTo(26, offset); g.stroke();
      }
      g.strokeStyle = '#1d2a2c'; g.lineWidth = 5;
      g.fillStyle = '#6fd8ff';
      g.beginPath(); g.moveTo(-10, -20); g.lineTo(10, -20); g.lineTo(4, -50); g.lineTo(-4, -50); g.closePath(); g.fill(); g.stroke();
      g.restore(); break;
    }
    default: break;
  }
}

// ---------------------------------------------------------------------------------------------
export class HUD {
  constructor(uiRoot) {
    this.uiRoot = uiRoot;
    this.root = el('div', 'hud hidden', uiRoot);
    this.portraitFn = null;
    this.player = null;
    this.track = null;
    this._offs = [];
    this._last = {};
    this._rouletteTimer = 0;
    this._rouletteIdx = 0;
    this._lastItemKey = '';
    this._standKey = '';
    this.active = false;

    const r = this.root;
    // top-left: lap + timer + splits
    this.tl = el('div', 'hud-tl', r);
    this.lapEl = el('div', 'hud-lap', this.tl, '<span class="lbl">圈</span><span class="val">1</span><span class="of">/3</span>');
    this.lapVal = this.lapEl.querySelector('.val');
    this.lapOf = this.lapEl.querySelector('.of');
    this.timerEl = el('div', 'hud-timer', this.tl, '0:00.00');
    this.splitsEl = el('div', 'hud-splits', this.tl);

    // top-centre item slot
    this.itemWrap = el('div', 'hud-item', r);
    this.itemSlot = el('div', 'item-slot', this.itemWrap);
    this.itemImg = el('img', 'item-img', this.itemSlot);
    this.itemImg.alt = '';
    this.itemRing = el('div', 'item-ring', this.itemSlot);
    this.itemCount = el('div', 'item-count', this.itemSlot);
    this.itemHint = el('div', 'item-hint', this.itemWrap, 'E 开火');
    this.itemName = el('div', 'item-name', this.itemWrap, '');
    this.lockEl = el('div', 'hud-lock', this.itemWrap, '<span class="lock-corner tl"></span><span class="lock-corner tr"></span><span class="lock-corner bl"></span><span class="lock-corner br"></span><span class="lock-text">目标锁定</span>');
    this.lockText = this.lockEl.querySelector('.lock-text');

    // right side standings
    this.standEl = el('div', 'hud-standings', r);
    this.standRows = [];
    for (let i = 0; i < 8; i++) {
      const row = el('div', 'st-row', this.standEl, '<span class="st-pos"></span><span class="st-chip"></span><span class="st-name"></span>');
      this.standRows.push({ row, pos: row.querySelector('.st-pos'), chip: row.querySelector('.st-chip'), name: row.querySelector('.st-name') });
    }

    // bottom-left minimap
    this.mapWrap = el('div', 'hud-minimap', r);
    this.mapCanvas = el('canvas', '', this.mapWrap);
    this.mapCanvas.width = this.mapCanvas.height = 440;
    this.mapCtx = this.mapCanvas.getContext('2d');
    this.mapBg = null;

    // bottom-right: speedo + place
    this.br = el('div', 'hud-br', r);
    this.speedo = el('div', 'hud-speedo', this.br);
    this.speedCanvas = el('canvas', '', this.speedo);
    this.speedCanvas.width = this.speedCanvas.height = 320;
    this.speedCtx = this.speedCanvas.getContext('2d');
    this.speedText = el('div', 'speed-val', this.speedo, '0');
    el('div', 'speed-unit', this.speedo, '公里/时');
    this.driftPill = el('div', 'drift-pill', this.speedo, '漂移');
    this.overheatPill = el('div', 'overheat-pill', this.speedo, '过热');
    this.empPill = el('div', 'emp-pill', this.speedo, '电磁瘫痪');
    this.placeEl = el('div', 'hud-place', this.br, '<span class="num">1</span><span class="suf">名</span>');
    this.placeNum = this.placeEl.querySelector('.num');
    this.placeSuf = this.placeEl.querySelector('.suf');

    // Decision 90 Wave 1: scrap / armor / weapon HUD + race-mode telemetry.
    this.combatEl = el('div', 'hud-combat', r, `
      <div class="hc-row"><img class="hc-ico hc-ico-scrap" alt=""><span class="hc-lab">废料</span><span class="hc-scrap">0<small>点</small></span></div>
      <div class="hc-row"><img class="hc-ico hc-ico-armor" alt=""><span class="hc-lab">装甲</span><span class="hc-lv hc-armor-lv">1级</span><div class="hc-bar"><i class="hc-armor-fill"></i></div></div>
      <div class="hc-row"><img class="hc-ico hc-ico-weapon" alt=""><span class="hc-lab">武装</span><span class="hc-lv hc-weapon-lv">1级</span></div>
      <div class="hc-prompt hc-armor-prompt"></div>
      <div class="hc-prompt hc-weapon-prompt"></div>`);
    this.combatScrap = this.combatEl.querySelector('.hc-scrap');
    this.armorLvEl = this.combatEl.querySelector('.hc-armor-lv');
    this.weaponLvEl = this.combatEl.querySelector('.hc-weapon-lv');
    this.armorFill = this.combatEl.querySelector('.hc-armor-fill');
    this.armorPrompt = this.combatEl.querySelector('.hc-armor-prompt');
    this.weaponPrompt = this.combatEl.querySelector('.hc-weapon-prompt');
    this.hcIcons = { scrap: this.combatEl.querySelector('.hc-ico-scrap'), armor: this.combatEl.querySelector('.hc-ico-armor'), weapon: this.combatEl.querySelector('.hc-ico-weapon') };
    this._refreshArt2dIcons = () => {
      for (const [key, img] of Object.entries(this.hcIcons)) {
        const url = art2dIconUrl(key);
        if (!img) continue;
        if (url) { img.src = url; img.style.display = ''; } else { img.style.display = 'none'; }
      }
    };
    this._refreshArt2dIcons();
    this._offArt2dReady = onArt2dReady(this._refreshArt2dIcons);
    this.modeEl = el('div', 'hud-mode', r);

    // overlays
    this.countEl = el('div', 'hud-countdown', r);
    this.bannerEl = el('div', 'hud-banner', r);
    this.wrongEl = el('div', 'hud-wrongway', r, '<div class="ww-arrow"></div><div class="ww-text">逆行</div>');
    this.flashEl = el('div', 'hud-flash', uiRoot);
    this.finishEl = el('div', 'hud-finish', r);
    this.lapPop = el('div', 'hud-lappop', r);

    // results (outside .hud so it stays visible independently)
    this.resultsEl = el('div', 'results hidden', uiRoot);
    this._resultsKey = null;

    this.toastEl = el('div', 'toast', uiRoot);

    this._subscribe();
  }

  setPortraitProvider(fn) { this.portraitFn = fn; }
  portrait(character) {
    if (!character) return '';
    const key = character.id;
    this._portraits = this._portraits || new Map();
    if (this._portraits.has(key)) return this._portraits.get(key);
    let url = '';
    try { if (this.portraitFn) url = this.portraitFn(character) || ''; } catch (e) { url = ''; }
    this._portraits.set(key, url);
    return url;
  }

  _subscribe() {
    const on = (n, f) => this._offs.push(bus.on(n, (d) => { if (this.active) f(d || {}); }));
    on('race:countdown', (d) => this.showCount(String(d.n), 'n' + d.n));
    on('race:go', () => { this.showCount('出发', 'go'); clearTimeout(this._cdT); this._cdT = setTimeout(() => this.countEl.classList.remove('show'), 1100); });
    on('race:finalLap', () => this.banner('最后一圈', 'final'));
    on('race:lap', (d) => {
      if (d.kart && d.kart.isPlayer) {
        restartAnim(this.lapEl, 'pulse');
        if (d.lapTime != null) { this.lapPop.textContent = formatTime(d.lapTime); restartAnim(this.lapPop, 'show'); }
      }
    });
    on('race:wrongWay', (d) => this.wrongEl.classList.toggle('show', !!d.active));
    on('item:lightning', (d) => { if (!(d.by && d.by.isPlayer)) restartAnim(this.flashEl, 'flash'); else restartAnim(this.flashEl, 'flash-soft'); });
    on('race:finish', (d) => {
      if (d.kart && d.kart.isPlayer) {
        const p = d.place || 1;
        this.finishEl.innerHTML = `<div class="fin-title">完赛</div><div class="fin-place" style="color:${PLACE_COLORS[p - 1] || '#fff'}">${p}<small>${ordinal(p)}</small></div>`;
        restartAnim(this.finishEl, 'show');
        this.wrongEl.classList.remove('show');
      }
    });
    on('item:got', (d) => { if (d.kart && d.kart.isPlayer) restartAnim(this.itemSlot, 'got'); });
    on('kart:hit', (d) => { if (d.kart && d.kart.isPlayer) restartAnim(this.root, 'shake'); });
    on('combat:ready', (d) => { if (d.kart && d.kart.isPlayer) this.toast(`${d.kind === 'armor' ? '装甲' : '武装'} ${d.level}级 可升级 · ${d.cost} 废料`); });
    on('combat:upgraded', (d) => { if (d.kart && d.kart.isPlayer) this.toast(`${d.kind === 'armor' ? '装甲' : '武装'}已升级 → ${d.level}级`); });
    on('combat:destroyed', (d) => { if (d.kart && d.kart.isPlayer) this.toast('装甲击穿 · 5秒后重生 · 保留等级与废料'); });
    on('mode:cupStation', (d) => { this.banner(`站点 ${d.station}/${d.maxStations}`, 'cup'); });
  }

  // ------------------------------------------------------------------ lifecycle
  show() { this.active = true; this.root.classList.remove('hidden'); }
  hide() { this.active = false; this.root.classList.add('hidden'); }

  reset({ player, track, laps }) {
    this.player = player;
    this.track = track;
    this.laps = laps;
    this._last = {};
    this._standKey = '';
    this._lastItemKey = '';
    this.splitsEl.innerHTML = '';
    this.countEl.className = 'hud-countdown';
    this.bannerEl.className = 'hud-banner';
    this.wrongEl.classList.remove('show');
    this.finishEl.className = 'hud-finish';
    this.lapPop.className = 'hud-lappop';
    this.hideResults();
    this._buildMinimap(track);
  }

  toast(msg) {
    this.toastEl.textContent = msg;
    restartAnim(this.toastEl, 'show');
  }

  showCount(text, cls) {
    this.countEl.textContent = text;
    this.countEl.className = 'hud-countdown';
    void this.countEl.offsetWidth;
    this.countEl.className = `hud-countdown show ${cls}`;
  }

  banner(text, cls = '') {
    this.bannerEl.textContent = text;
    this.bannerEl.className = 'hud-banner';
    void this.bannerEl.offsetWidth;
    this.bannerEl.className = `hud-banner show ${cls}`;
  }

  // ------------------------------------------------------------------ minimap
  _buildMinimap(track) {
    this.mapBg = null;
    const mm = track && track.minimap;
    if (!mm || !mm.points || mm.points.length < 2) { this.mapWrap.style.display = 'none'; return; }
    this.mapWrap.style.display = '';
    const W = this.mapCanvas.width, pad = 34;
    const b = mm.bounds || this._bounds(mm.points);
    const spanX = Math.max(1, b.maxX - b.minX), spanZ = Math.max(1, b.maxZ - b.minZ);
    const scale = (W - pad * 2) / Math.max(spanX, spanZ);
    const ox = (W - spanX * scale) / 2, oz = (W - spanZ * scale) / 2;
    this._map = { minX: b.minX, minZ: b.minZ, scale, ox, oz };
    const c = document.createElement('canvas'); c.width = c.height = W;
    const g = c.getContext('2d');
    const path = (points = mm.points) => {
      g.beginPath();
      points.forEach((p, i) => { const [x, y] = this._mp(p.x, p.z); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
      g.closePath();
    };
    g.lineJoin = 'round'; g.lineCap = 'round';
    const rw = Math.max(10, (track.roadWidth || 24) * scale);
    path(); g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = rw + 16; g.stroke();
    path(); g.strokeStyle = '#e0b070'; g.lineWidth = rw + 6; g.stroke();
    path(); g.strokeStyle = '#4a3324'; g.lineWidth = rw; g.stroke();
    // Overpass layering: lower layer first, elevated (y>5) segments re-stroked in bright edge so the figure-8 crossing stays legible.
    if (mm.hasOverpass) {
      const segs = []; let seg = [];
      for (const p of [...mm.points, mm.points[0]]) { if ((Number(p.y) || 0) > 5) seg.push(p); else if (seg.length) { if (seg.length > 1) segs.push(seg); seg = []; } }
      for (const s of segs) {
        g.beginPath(); s.forEach((p, i) => { const [x, y] = this._mp(p.x, p.z); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
        g.strokeStyle = '#ffe6b8'; g.lineWidth = rw + 3; g.stroke(); g.strokeStyle = '#5a3a26'; g.lineWidth = rw - 1; g.stroke();
      }
      const up = mm.points.find((p) => (Number(p.y) || 0) > 5);
      if (up) { const [ux, uy] = this._mp(up.x, up.z); g.fillStyle = '#8fe8ef'; g.fillRect(ux - 3, uy - 3, 6, 6); }
    }
    // start line
    const p0 = mm.points[0], p1 = mm.points[1];
    const [x0, y0] = this._mp(p0.x, p0.z), [x1, y1] = this._mp(p1.x, p1.z);
    const ang = Math.atan2(y1 - y0, x1 - x0);
    g.save(); g.translate(x0, y0); g.rotate(ang);
    for (let i = -3; i < 3; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 === 0 ? '#fff' : '#111';
      g.fillRect(j * 5 - 5, i * (rw / 6), 5, rw / 6);
    }
    g.restore();
    this.mapBg = c;
  }
  _bounds(pts) {
    const b = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
    for (const p of pts) { b.minX = Math.min(b.minX, p.x); b.maxX = Math.max(b.maxX, p.x); b.minZ = Math.min(b.minZ, p.z); b.maxZ = Math.max(b.maxZ, p.z); }
    return b;
  }
  _mp(x, z) {
    const m = this._map;
    return [m.ox + (x - m.minX) * m.scale, m.oz + (z - m.minZ) * m.scale];
  }

  _drawMinimap(karts, player, time, itemSystem) {
    if (!this.mapBg) return;
    const g = this.mapCtx, W = this.mapCanvas.width;
    g.clearRect(0, 0, W, W);
    g.drawImage(this.mapBg, 0, 0);
    if (this.track && this.track.itemBoxPositions) {
      g.fillStyle = 'rgba(255,215,64,0.85)';
      for (const p of this.track.itemBoxPositions) { const [x, y] = this._mp(p.x, p.z); g.fillRect(x - 3, y - 3, 6, 6); }
    }
    if (itemSystem && typeof itemSystem.getHazards === 'function') {
      let hz = null;
      try { hz = itemSystem.getHazards(); } catch (e) { hz = null; }
      if (hz) {
        for (const h of hz) {
          if (!h || !h.position) continue;
          const [x, y] = this._mp(h.position.x, h.position.z);
          g.fillStyle = h.type === 'bomb_box' ? '#ffb454' : h.type === 'piercing_round' ? '#cfe0ea' : h.type === 'homing_round' ? '#ff6b52' : h.type && h.type.includes('blue') ? '#448aff' : '#69f06e';
          g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
        }
      }
    }
    // opponents first (back to front by place), then player on top
    for (let i = karts.length - 1; i >= 0; i--) {
      const k = karts[i];
      if (k === player || !k.position) continue;
      const [x, y] = this._mp(k.position.x, k.position.z);
      g.fillStyle = k.character ? hex(k.character.color) : '#ccc';
      g.strokeStyle = '#111'; g.lineWidth = 4;
      g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    if (player && player.position) {
      const [x, y] = this._mp(player.position.x, player.position.z);
      const pulse = 1 + Math.sin(time * 6) * 0.15;
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.beginPath(); g.arc(x, y, 24 * pulse, 0, Math.PI * 2); g.fill();
      // heading arrow
      const h = player.heading || 0;
      const dx = Math.sin(h), dz = Math.cos(h);
      g.save(); g.translate(x, y); g.rotate(Math.atan2(dz, dx));
      g.fillStyle = player.character ? hex(player.character.color) : '#f33';
      g.strokeStyle = '#fff'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(20, 0); g.lineTo(-12, 13); g.lineTo(-6, 0); g.lineTo(-12, -13); g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
  }

  // ------------------------------------------------------------------ speedometer
  _drawSpeedo(speed, boosting, maxShown = 60) {
    const g = this.speedCtx, W = this.speedCanvas.width, cx = W / 2, cy = W / 2, r = W * 0.4;
    g.clearRect(0, 0, W, W);
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    g.lineCap = 'round';
    g.lineWidth = 26; g.strokeStyle = 'rgba(0,0,0,0.45)';
    g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    const f = Math.min(1, Math.abs(speed) / maxShown);
    const grd = g.createLinearGradient(0, W, W, 0);
    if (boosting) { grd.addColorStop(0, '#ff7a22'); grd.addColorStop(1, '#ffd27a'); }
    else { grd.addColorStop(0, '#8a5a34'); grd.addColorStop(0.7, '#d99a4e'); grd.addColorStop(1, '#ffcf7a'); }
    g.strokeStyle = grd; g.lineWidth = 18;
    if (f > 0.005) { g.beginPath(); g.arc(cx, cy, r, a0, a0 + (a1 - a0) * f); g.stroke(); }
    // ticks
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 4;
    for (let i = 0; i <= 10; i++) {
      const a = a0 + (a1 - a0) * i / 10;
      const r1 = r - 26, r2 = r - (i % 5 === 0 ? 44 : 36);
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke();
    }
  }

  // ------------------------------------------------------------------ per-frame
  update(dt, { player, karts, race, itemSystem, time = 0, modeController = null, weaponSystem = null } = {}) {
    if (!this.active || !player) return;
    const L = this._last;

    // Decision 90 Wave 1: scrap / dual upgrades + race mode telemetry.
    const c = player.combat;
    if (this.combatEl) {
      this.combatEl.style.display = c ? '' : 'none';
      if (c) {
        const scrap = Math.floor(c.scrapS || 0);
        if (L.scrap !== scrap) { L.scrap = scrap; this.combatScrap.firstChild.textContent = String(scrap); }
        if (L.armorLv !== c.armorLv) { L.armorLv = c.armorLv; this.armorLvEl.textContent = `${c.armorLv}级`; }
        if (L.weaponLv !== c.weaponLv) { L.weaponLv = c.weaponLv; this.weaponLvEl.textContent = `${c.weaponLv}级`; }
        const hpPct = Math.round(Math.max(0, Math.min(1, c.armorHp / Math.max(1, c.armorMax))) * 100);
        if (L.hpPct !== hpPct) { L.hpPct = hpPct; this.armorFill.style.width = `${hpPct}%`; }
        const armorCost = c.armorLv < 3 ? [180, 500][c.armorLv - 1] : null;
        const weaponCost = c.weaponLv < 3 ? [200, 520][c.weaponLv - 1] : null;
        const armorKey = c.pending?.kind === 'armor' ? `pending:${c.pending.timer.toFixed(1)}` : c.readyArmor ? `ready:${armorCost}` : '';
        const weaponKey = c.pending?.kind === 'weapon' ? `pending:${c.pending.timer.toFixed(1)}` : c.readyWeapon ? `ready:${weaponCost}` : '';
        if (L.armorKey !== armorKey) {
          L.armorKey = armorKey;
          this.armorPrompt.textContent = c.pending?.kind === 'armor' ? '正在加装装甲…' : c.readyArmor ? `[Q/1] 装甲 ${c.armorLv + 1}级 就绪 · ${armorCost} 废料` : '';
          this.armorPrompt.classList.toggle('show', !!armorKey);
        }
        if (L.weaponKey !== weaponKey) {
          L.weaponKey = weaponKey;
          this.weaponPrompt.textContent = c.pending?.kind === 'weapon' ? '正在改装武装…' : c.readyWeapon ? `[R/2] 武装 ${c.weaponLv + 1}级 就绪 · ${weaponCost} 废料` : '';
          this.weaponPrompt.classList.toggle('show', !!weaponKey);
        }
      }
    }
    if (this.modeEl) {
      if (modeController && typeof modeController.getHudInfo === 'function') {
        const info = modeController.getHudInfo(player);
        const key = `${info.id}|${info.time}|${info.lines.join('|')}`;
        if (L.modeKey !== key) {
          L.modeKey = key;
          this.modeEl.innerHTML = `<div class="hm-title">${info.label}<span class="hm-time">${info.time}</span></div>`
            + info.lines.map((line) => `<div class="hm-line">${line}</div>`).join('');
        }
        this.modeEl.style.display = '';
      } else {
        this.modeEl.style.display = 'none';
      }
    }

    // lap
    const laps = race ? race.laps : this.laps || 3;
    const lap = Math.max(1, Math.min(laps, player.lap || 1));
    if (L.lap !== lap || L.laps !== laps) {
      if (L.lap != null && lap > L.lap) restartAnim(this.lapEl, 'pulse');
      L.lap = lap; L.laps = laps;
      this.lapVal.textContent = lap; this.lapOf.textContent = '/' + laps;
      this.lapEl.classList.toggle('final', lap === laps && laps > 1);
    }

    // timer
    const rt = race ? (race.phase === 'racing' || race.phase === 'done' ? (player.finished && !player.eliminated ? player.finishTime : race.raceTime) : 0) : 0;
    const ts = formatTime(rt);
    if (L.ts !== ts) { L.ts = ts; this.timerEl.textContent = ts; }

    // splits
    const lt = player.lapTimes || [];
    if (L.splits !== lt.length) {
      L.splits = lt.length;
      const best = lt.length ? Math.min(...lt) : 0;
      this.splitsEl.innerHTML = lt.map((t, i) => `<div class="split${t === best && lt.length > 1 ? ' best' : ''}"><span>${i + 1}圈</span>${formatTime(t)}</div>`).join('');
    }

    // place
    const place = player.place || 1;
    if (L.place !== place) {
      L.place = place;
      this.placeNum.textContent = place;
      this.placeSuf.textContent = ordinal(place);

      this.placeEl.style.setProperty('--pc', PLACE_COLORS[place - 1] || '#fff');
      restartAnim(this.placeEl, 'bump');
    }

    // item slot (Wave 3: heavy weapon icon + Chinese weapon name; active timed weapons stay visible)
    let spinning = false, display = null;
    if (itemSystem && typeof itemSystem.rouletteState === 'function') {
      try { const rs = itemSystem.rouletteState(player); if (rs) { spinning = !!rs.spinning; display = rs.displayItem || null; } } catch (e) { /* ignore */ }
    }
    const activeWeaponItem = player.item || ((player.deathShieldTimer || 0) > 0 ? 'ram_shield' : (player.chainsawTimer || 0) > 0 ? 'chainsaw' : (player.flameTimer || 0) > 0 ? 'flamethrower' : (player.deathWeaponHold || 0) > 0 ? player.deathWeaponId : null);
    let key;
    if (spinning) {
      this._rouletteTimer -= dt;
      if (this._rouletteTimer <= 0) { this._rouletteTimer = 0.07; this._rouletteIdx = (this._rouletteIdx + 1) % ITEMS.length; }
      const shown = display && ITEMS.includes(display) ? display : ITEMS[this._rouletteIdx];
      key = 'spin:' + shown;
      if (key !== this._lastItemKey) { this.itemImg.src = itemIcon(shown); this.itemName.textContent = weaponShortName(shown); }
    } else if (activeWeaponItem) {
      const count = player.itemCount || 1;
      key = 'item:' + activeWeaponItem + ':' + count;
      if (key !== this._lastItemKey) {
        this.itemImg.src = itemIcon(activeWeaponItem);
        this.itemCount.textContent = count > 1 ? '×' + count : '';
        const w = weaponForItem(activeWeaponItem);
        this.itemName.textContent = w ? `${w.code} ${w.nameZh}` : weaponShortName(activeWeaponItem);
      }
    } else {
      key = 'none';
    }
    if (key !== this._lastItemKey) {
      this._lastItemKey = key;
      const has = key !== 'none';
      this.itemImg.style.visibility = has ? 'visible' : 'hidden';
      this.itemSlot.classList.toggle('spinning', spinning);
      this.itemSlot.classList.toggle('filled', has && !spinning);
      this.itemSlot.classList.toggle('idle', !has && !spinning);
      if (!activeWeaponItem || spinning) this.itemCount.textContent = '';
      this.itemHint.style.opacity = has && !spinning ? 1 : 0;
      this.itemName.style.opacity = has && !spinning ? 1 : 0;
      if (!has) this.itemName.textContent = '';
    }
    const cooldown = Number(player.itemCooldown) || 0;
    const cooling = cooldown > 0.02;
    if (L.cooling !== cooling) {
      L.cooling = cooling;
      this.itemRing.classList.toggle('show', cooling);
    }
    const lockTarget = weaponSystem?.projectiles?.locks?.[player.playerSlot ?? 0]?.target || null;
    const lockName = lockTarget ? `锁定 · ${lockTarget.character?.name || '前方敌车'}` : '';
    if (L.lockName !== lockName) {
      L.lockName = lockName;
      this.lockEl.classList.toggle('show', !!lockTarget);
      if (lockTarget) this.lockText.textContent = lockName;
    }

    // speedometer (km/h-ish: units/s * 3.6)
    const sp = Math.abs(player.speed || 0);
    const boosting = player.boostTimer > 0 || player.starTimer > 0;
    this._drawSpeedo(sp, boosting);
    const kmh = Math.round(sp * 3.6);
    if (L.kmh !== kmh) { L.kmh = kmh; this.speedText.textContent = kmh; }
    if (L.boost !== boosting) { L.boost = boosting; this.speedo.classList.toggle('boost', boosting); }
    // 推进剂过热：显示剩余秒数，越接近结束越不明显（由 CSS 控制过渡）。
    const overheatSeconds = Number(player.overheatTimer) || 0;
    const overheat = overheatSeconds > 0;
    const overheatSecondsShown = Math.ceil(overheatSeconds);
    if (L.overheat !== overheat || L.overheatSeconds !== overheatSecondsShown) {
      L.overheat = overheat;
      L.overheatSeconds = overheatSecondsShown;
      this.overheatPill.classList.toggle('show', overheat);
      if (overheat) this.overheatPill.textContent = `过热 ${overheatSecondsShown}秒`;
    }
    // 电磁干扰：显示剩余秒数（与过热分开显示）。
    const empSeconds = Number(player.empTimer) || 0;
    const emp = empSeconds > 0;
    const empSecondsShown = Math.ceil(empSeconds);
    if (L.emp !== emp || L.empSeconds !== empSecondsShown) {
      L.emp = emp;
      L.empSeconds = empSecondsShown;
      this.empPill.classList.toggle('show', emp);
      if (emp) this.empPill.textContent = `电磁瘫痪 ${empSecondsShown}秒`;
    }
    const dl = player.drifting ? (player.driftLevel || 0) : -1;
    if (L.dl !== dl) {
      L.dl = dl;
      this.driftPill.className = 'drift-pill' + (dl >= 0 ? ' show lvl' + dl : '');
      this.driftPill.textContent = dl >= 3 ? '紫漂' : dl === 2 ? '橙漂' : dl === 1 ? '蓝漂' : '漂移';
    }

    // standings
    const standings = (race && race.standings) || karts || [];
    const sk = standings.map((k) => k.index).join(',');
    if (sk !== this._standKey) {
      this._standKey = sk;
      for (let i = 0; i < this.standRows.length; i++) {
        const row = this.standRows[i], k = standings[i];
        if (!k) { row.row.style.display = 'none'; continue; }
        row.row.style.display = '';
        row.pos.textContent = i + 1;
        row.chip.style.background = k.character ? hex(k.character.color) : '#888';
        row.name.textContent = k.character ? k.character.name : '?';
        row.row.classList.toggle('me', k === player);
      }
    }

    this._drawMinimap(standings, player, time, itemSystem);
  }

  // ------------------------------------------------------------------ results
  showResults(results, { onRestart, onMenu, laps } = {}) {
    const R = this.resultsEl;
    const rows = results.map((r, i) => {
      const img = this.portrait(r.character);
      const col = r.character ? hex(r.character.color) : '#888';
      const pc = PLACE_COLORS[r.place - 1] || '#fff';
      return `<div class="res-row${r.isPlayer ? ' me' : ''}" style="--d:${0.25 + i * 0.07}s">
        <div class="res-place" style="color:${pc}">${r.place}<small>${ordinal(r.place)}</small></div>
        <div class="res-portrait" style="--kc:${col}">${img ? `<img src="${img}" alt="">` : `<span>${(r.name || '?')[0]}</span>`}</div>
        <div class="res-name">${r.name}${r.isPlayer ? ' <em>你</em>' : ''}</div>
        <div class="res-best">${r.bestLap ? '最快 ' + formatTime(r.bestLap) : ''}</div>
        <div class="res-time">${r.estimated ? '~' : ''}${formatTime(r.time)}</div>
      </div>`;
    }).join('');
    const me = results.find((r) => r.isPlayer);
    const title = me ? (me.place === 1 ? '冠军' : me.place <= 3 ? '登台完赛' : '完赛') : '最终排名';
    R.innerHTML = `
      <div class="res-panel">
        <div class="res-title">${title}</div>
        <div class="res-sub">${laps || ''} 圈死亡飞车 · 最终排名</div>
        <div class="res-table">${rows}</div>
        <div class="res-buttons">
          <button class="btn primary" data-act="restart">再战一场</button>
          <button class="btn" data-act="menu">返回主菜单</button>
        </div>
      </div>`;
    R.classList.remove('hidden');
    requestAnimationFrame(() => R.classList.add('show'));
    const btns = [...R.querySelectorAll('.btn')];
    let sel = 0;
    const focus = () => btns.forEach((b, i) => b.classList.toggle('focus', i === sel));
    focus();
    const act = (a) => {
      this.hideResults();
      bus.emit('ui:confirm');
      if (a === 'restart') onRestart && onRestart(); else onMenu && onMenu();
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => act(b.dataset.act));
      b.addEventListener('mouseenter', () => { if (sel !== i) { sel = i; focus(); bus.emit('ui:move'); } });
    });
    this._resKey = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD'].includes(e.code)) {
        sel = (sel + 1) % btns.length; focus(); bus.emit('ui:move'); e.preventDefault();
      } else if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') && !e.repeat) {
        e.preventDefault(); act(btns[sel].dataset.act);
      }
    };
    // defer so the keypress that ended the race doesn't trigger a button
    setTimeout(() => { if (this._resKey) window.addEventListener('keydown', this._resKey); }, 400);
  }

  hideResults() {
    if (this._resKey) { window.removeEventListener('keydown', this._resKey); this._resKey = null; }
    this.resultsEl.classList.remove('show');
    this.resultsEl.classList.add('hidden');
    this.resultsEl.innerHTML = '';
  }

  get resultsVisible() { return !!this._resKey || this.resultsEl.classList.contains('show'); }

  dispose() {
    this._offArt2dReady?.();
    for (const off of this._offs) off();
    this._offs = [];
    this.hideResults();
    this.root.remove(); this.flashEl.remove(); this.resultsEl.remove(); this.toastEl.remove();
  }
}

export { CHARACTERS };