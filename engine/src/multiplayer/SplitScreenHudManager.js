// 本地分屏轻量 HUD：每个本地玩家一格独立 HUD（名次 / 圈数 / 速度 / 道具图标 / 漂移充能条），
// 3P 时第 4 格画实时小地图与排名榜。DOM 坐标用百分比，始终与分屏视口格对齐（不依赖画布像素缩放）。
// 仅使用 DOM / 2D Canvas，不依赖 Three.js；由 main.js 在 2P+ 时创建、更新、销毁。

import { itemIcon, ordinal } from '../hud.js';
import { PHYSICS } from '../config.js';
import { bus } from '../events.js';
import { weaponShortName, weaponDisplayName } from '../weapons/WeaponsCatalog.js';

const hex = (color) => '#' + (color >>> 0).toString(16).padStart(6, '0').slice(-6);
const clamp = (value, min, max) => (value < min ? min : value > max ? max : value);

function setCellRect(element, cell, layout) {
  const width = Math.max(1, layout.width);
  const height = Math.max(1, layout.height);
  element.style.left = `${(cell.x / width) * 100}%`;
  element.style.top = `${(cell.y / height) * 100}%`;
  element.style.width = `${(cell.width / width) * 100}%`;
  element.style.height = `${(cell.height / height) * 100}%`;
}

function appendElement(parent, tag, className, text = null) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  parent.appendChild(element);
  return element;
}

export class SplitScreenHudManager {
  constructor({ uiRoot, layout, track, laps = 3, players = [] } = {}) {
    this.uiRoot = uiRoot;
    this.layout = layout;
    this.track = track;
    this.laps = laps;
    this.slots = [];
    this._standRows = [];
    this._standKey = '';
    this._mapBackground = null;
    this._mapTransform = null;
    this.root = document.createElement('div');
    this.root.className = `split-hud-root split-p${players.length}`;
    // 放在 uiRoot 最前：菜单 / 暂停 / 结算等后续兄弟节点天然盖在它上面。
    uiRoot.insertBefore(this.root, uiRoot.firstChild);

    for (let slot = 0; slot < players.length; slot += 1) {
      const player = players[slot];
      const cell = layout.playerCells[slot];
      const element = appendElement(this.root, 'div', 'split-hud');
      element.dataset.slot = String(slot);
      const top = appendElement(element, 'div', 'sp-top');
      const number = appendElement(top, 'span', 'sp-pnum', `P${slot + 1}`);
      const name = appendElement(top, 'span', 'sp-name', player?.character?.name ?? '');
      const meta = appendElement(element, 'div', 'sp-meta');
      const place = appendElement(meta, 'span', 'sp-place', '1名');
      const lap = appendElement(meta, 'span', 'sp-lap', `圈 1/${laps}`);
      const item = appendElement(element, 'div', 'sp-item');
      const itemImage = appendElement(item, 'img', 'sp-item-img');
      const itemCount = appendElement(item, 'span', 'sp-item-count', '');
      const itemName = appendElement(item, 'span', 'sp-item-name', '');
      const speed = appendElement(element, 'div', 'sp-speed');
      const speedValue = appendElement(speed, 'span', 'sp-speed-val', '0');
      appendElement(speed, 'small', '', '公里/时');
      const drift = appendElement(element, 'div', 'sp-drift');
      const driftBar = appendElement(drift, 'i', 'sp-drift-bar');
      const combat = appendElement(element, 'div', 'sp-combat');
      const combatText = appendElement(combat, 'span', 'sp-combat-text', '废料 0 · 装甲 1 · 武装 1');
      const armor = appendElement(combat, 'span', 'sp-armor');
      const armorFill = appendElement(armor, 'i', 'sp-armor-fill');
      const prompt = appendElement(combat, 'span', 'sp-prompt', '');
      this.slots.push({
        element, number, name, place, lap, item, itemImage, itemCount, itemName, speed, speedValue,
        drift, driftBar, combat, combatText, armor, armorFill, prompt, cell,
        last: { place: '', lap: '', speed: -1, item: null, itemCount: -1, driftPercent: -1, driftLevel: -1, combatKey: '', promptKey: '', armorPct: -1 },
      });
    }
    this.modeEl = appendElement(this.root, 'div', 'sp-mode', '');

    if (layout.infoCell) {
      this.infoEl = appendElement(this.root, 'div', 'split-info');
      setCellRect(this.infoEl, layout.infoCell, layout);
      appendElement(this.infoEl, 'div', 'sp-info-title', '实时地图 · 排名');
      const body = appendElement(this.infoEl, 'div', 'sp-info-body');
      const mapWrap = appendElement(body, 'div', 'sp-map-wrap');
      this.mapCanvas = appendElement(mapWrap, 'canvas', 'sp-map');
      this.mapCanvas.width = 256;
      this.mapCanvas.height = 256;
      this.mapCtx = this.mapCanvas.getContext('2d');
      this.standingsEl = appendElement(body, 'div', 'sp-standings');
      this._buildMapBackground();
    }
    // 分屏时主 HUD 隐藏（其倒计时 / GO! / FINAL LAP 都挂在主 HUD 根节点上），这里补一个全屏共享横幅。
    this.bannerEl = appendElement(this.root, 'div', 'sp-banner');
    this._bannerTimer = null;
    this._unsubs = [];
    const on = (name, handler) => this._unsubs.push(bus.on(name, (payload) => { if (this.root) handler(payload || {}); }));
    on('race:countdown', (d) => this._banner(String(d.n ?? ''), `n${d.n ?? ''}`));
    on('race:go', () => this._banner('出发', 'go', 1100));
    on('race:finalLap', () => this._banner('最后一圈', 'final', 1600));
    on('race:finish', (d) => {
      if (!d.kart?.isLocalPlayer) return;
      const place = d.place || 1;
      this._banner(`${place}${ordinal(place).toUpperCase()} · P${(d.kart.playerSlot ?? 0) + 1}`, 'finish', 1500);
    });
    this.resize(layout);
  }

  _banner(text, cls, holdMs = 900) {
    if (!this.bannerEl) return;
    this.bannerEl.textContent = text;
    this.bannerEl.className = `sp-banner show ${cls || ''}`;
    if (this._bannerTimer) clearTimeout(this._bannerTimer);
    this._bannerTimer = setTimeout(() => {
      if (this.bannerEl) this.bannerEl.className = 'sp-banner';
    }, holdMs);
  }

  resize(layout) {
    if (!layout) return;
    this.layout = layout;
    for (const slot of this.slots) {
      slot.cell = layout.playerCells[Number(slot.element.dataset.slot)];
      if (slot.cell) setCellRect(slot.element, slot.cell, layout);
    }
    if (this.infoEl && layout.infoCell) setCellRect(this.infoEl, layout.infoCell, layout);
  }

  show() { this.root.style.display = ''; }
  hide() { this.root.style.display = 'none'; }

  /** 2D 小地图底图：赛道轮廓（与主 HUD 的 minimap 数据同源）。 */
  _buildMapBackground() {
    this._mapBackground = null;
    const minimap = this.track?.minimap;
    if (!this.mapCanvas || !minimap || !Array.isArray(minimap.points) || minimap.points.length < 2) return;
    const size = this.mapCanvas.width;
    const bounds = minimap.bounds || minimap.points.reduce((acc, point) => ({
      minX: Math.min(acc.minX, point.x), maxX: Math.max(acc.maxX, point.x),
      minZ: Math.min(acc.minZ, point.z), maxZ: Math.max(acc.maxZ, point.z),
    }), { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity });
    const spanX = Math.max(1, bounds.maxX - bounds.minX);
    const spanZ = Math.max(1, bounds.maxZ - bounds.minZ);
    const padding = 30;
    const scale = (size - padding * 2) / Math.max(spanX, spanZ);
    const transform = {
      minX: bounds.minX, minZ: bounds.minZ, scale,
      ox: (size - spanX * scale) / 2, oz: (size - spanZ * scale) / 2,
    };
    this._mapTransform = transform;
    const toMap = (point) => [
      transform.ox + (point.x - transform.minX) * transform.scale,
      transform.oz + (point.z - transform.minZ) * transform.scale,
    ];
    const background = document.createElement('canvas');
    background.width = size;
    background.height = size;
    const ctx = background.getContext('2d');
    const tracePath = () => {
      ctx.beginPath();
      minimap.points.forEach((point, index) => {
        const [x, y] = toMap(point);
        if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const roadWidth = Math.max(8, ((this.track.roadWidth || 16) * transform.scale) * 0.9);
    tracePath(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = roadWidth + 10; ctx.stroke();
    tracePath(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = roadWidth + 4; ctx.stroke();
    tracePath(); ctx.strokeStyle = '#5b6b86'; ctx.lineWidth = roadWidth; ctx.stroke();
    if (minimap.hasOverpass) {
      const segs = []; let seg = [];
      for (const point of [...minimap.points, minimap.points[0]]) { if ((Number(point.y) || 0) > 5) seg.push(point); else if (seg.length) { if (seg.length > 1) segs.push(seg); seg = []; } }
      for (const s of segs) {
        ctx.beginPath(); s.forEach((point, index) => { const [x, y] = toMap(point); if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
        ctx.strokeStyle = '#ffe6b8'; ctx.lineWidth = roadWidth + 3; ctx.stroke(); ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = roadWidth - 1; ctx.stroke();
      }
      const up = minimap.points.find((point) => (Number(point.y) || 0) > 5);
      if (up) { const [x, y] = toMap(up); ctx.fillStyle = '#8fe8ef'; ctx.fillRect(x - 3, y - 3, 6, 6); }
    }
    this._mapBackground = background;
  }

  _toMap(point) {
    const transform = this._mapTransform;
    return [
      transform.ox + (point.x - transform.minX) * transform.scale,
      transform.oz + (point.z - transform.minZ) * transform.scale,
    ];
  }

  _drawMap(karts, time, itemSystem) {
    if (!this.mapCtx || !this._mapBackground) return;
    const ctx = this.mapCtx;
    const size = this.mapCanvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(this._mapBackground, 0, 0);
    if (Array.isArray(this.track?.itemBoxPositions)) {
      ctx.fillStyle = 'rgba(255,215,64,0.9)';
      for (const position of this.track.itemBoxPositions) {
        const [x, y] = this._toMap(position);
        ctx.fillRect(x - 3, y - 3, 6, 6);
      }
    }
    if (itemSystem && typeof itemSystem.getHazards === 'function') {
      for (const hazard of itemSystem.getHazards()) {
        if (!hazard?.position) continue;
        const [x, y] = this._toMap(hazard.position);
        ctx.fillStyle = hazard.type === 'bomb_box' ? '#ffb454' : hazard.type === 'piercing_round' ? '#cfe0ea' : hazard.type === 'homing_round' ? '#ff6b52' : '#69f06e';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const kart of karts || []) {
      if (!kart?.position) continue;
      const [x, y] = this._toMap(kart.position);
      const radius = kart.isLocalPlayer ? 10 : 7;
      if (kart.isLocalPlayer) {
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 4;
        const pulse = 1 + Math.sin(time * 6 + (kart.playerSlot || 0)) * 0.12;
        ctx.beginPath();
        ctx.arc(x, y, radius * 1.7 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = kart.character ? hex(kart.character.color) : '#f33';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  _updateStandings(race, karts) {
    const standings = race?.standings?.length ? race.standings : karts || [];
    if (!this.standingsEl) return;
    const key = standings.map((kart) => `${kart?.index ?? ''}:${kart?.isLocalPlayer ? kart.playerSlot : 'a'}`).join('|');
    if (key !== this._standKey) {
      this._standKey = key;
      this.standingsEl.textContent = '';
      this._standRows = [];
      for (let position = 0; position < standings.length; position += 1) {
        const row = appendElement(this.standingsEl, 'div', 'sp-st-row');
        const place = appendElement(row, 'span', 'sp-st-pos', String(position + 1));
        const dot = appendElement(row, 'span', 'sp-st-dot');
        const name = appendElement(row, 'span', 'sp-st-name');
        const tag = appendElement(row, 'span', 'sp-st-tag');
        this._standRows.push({ row, place, dot, name, tag });
      }
    }
    for (let position = 0; position < standings.length; position += 1) {
      const kart = standings[position];
      const row = this._standRows[position];
      if (!row || !kart) continue;
      row.place.textContent = String(position + 1);
      row.dot.style.background = kart.character ? hex(kart.character.color) : '#888';
      row.name.textContent = kart.character?.name ?? '?';
      row.tag.textContent = kart.isLocalPlayer ? `P${(kart.playerSlot ?? 0) + 1}` : '';
      row.row.classList.toggle('local', Boolean(kart.isLocalPlayer));
    }
  }

  update(dt, { players = [], karts = [], race = null, itemSystem = null, time = 0, modeController = null } = {}) {
    for (let slot = 0; slot < this.slots.length; slot += 1) {
      const entry = this.slots[slot];
      const player = players[slot];
      if (!player) continue;
      const last = entry.last;
      const place = Math.max(1, player.place || 1);
      const placeText = `${place}${ordinal(place)}`;
      if (last.place !== placeText) {
        last.place = placeText;
        entry.place.textContent = placeText;
        entry.place.style.color = `#${(([0xffd23f, 0xe3ecf5, 0xf0a162][place - 1] || 0x8fdcff) >>> 0).toString(16).padStart(6, '0')}`;
      }
      const lapText = `圈 ${Math.max(1, Math.min(this.laps, player.lap || 1))}/${this.laps}`;
      if (last.lap !== lapText) {
        last.lap = lapText;
        entry.lap.textContent = lapText;
      }
      const speedValue = Math.round(Math.abs(player.speed || 0) * 3.6);
      if (last.speed !== speedValue) {
        last.speed = speedValue;
        entry.speedValue.textContent = String(speedValue);
      }
      const activeItem = player.item || ((player.deathShieldTimer || 0) > 0 ? 'ram_shield' : (player.chainsawTimer || 0) > 0 ? 'chainsaw' : (player.flameTimer || 0) > 0 ? 'flamethrower' : (player.deathWeaponHold || 0) > 0 ? player.deathWeaponId : null);
      if (last.item !== activeItem || last.itemCount !== (player.itemCount || 0)) {
        last.item = activeItem;
        last.itemCount = player.itemCount || 0;
        const hasItem = Boolean(activeItem);
        entry.item.style.display = hasItem ? '' : 'none';
        if (hasItem) {
          entry.itemImage.src = itemIcon(activeItem);
          entry.itemCount.textContent = (player.itemCount || 0) > 1 ? `×${player.itemCount}` : '';
          if (entry.itemName) entry.itemName.textContent = weaponShortName(activeItem);
          entry.item.title = weaponDisplayName(activeItem);
        }
      }
      const thresholds = PHYSICS.driftChargeThresholds || [0.9, 1.9, 3.0];
      const maximumCharge = thresholds[thresholds.length - 1] || 3;
      const driftCharge = player.drifting ? Number(player.driftCharge) || 0 : 0;
      const driftPercent = Math.round(clamp(driftCharge / maximumCharge, 0, 1) * 100);
      const driftLevel = player.drifting ? Number(player.driftLevel) || 0 : 0;
      if (last.driftPercent !== driftPercent || last.driftLevel !== driftLevel) {
        last.driftPercent = driftPercent;
        last.driftLevel = driftLevel;
        entry.driftBar.style.width = `${driftPercent}%`;
        entry.drift.className = `sp-drift${driftLevel ? ` lvl${driftLevel}` : ''}`;
      }
      const c = player.combat;
      if (c && entry.combatText) {
        const combatKey = `${Math.floor(c.scrapS || 0)}|${c.armorLv}|${c.weaponLv}`;
        if (last.combatKey !== combatKey) {
          last.combatKey = combatKey;
          entry.combatText.textContent = `废料 ${Math.floor(c.scrapS || 0)} · 装甲 ${c.armorLv} · 武装 ${c.weaponLv}`;
        }
        const armorPct = Math.round(Math.max(0, Math.min(1, (c.armorHp || 0) / Math.max(1, c.armorMax || 1))) * 100);
        if (last.armorPct !== armorPct) {
          last.armorPct = armorPct;
          entry.armorFill.style.width = `${armorPct}%`;
        }
        const promptKey = c.pending ? `up:${c.pending.kind}` : c.readyArmor ? 'armor' : c.readyWeapon ? 'weapon' : '';
        if (last.promptKey !== promptKey) {
          last.promptKey = promptKey;
          entry.prompt.textContent = c.pending ? (c.pending.kind === 'armor' ? '正在加装装甲…' : '正在改装武装…') : c.readyArmor ? 'Q/1 装甲就绪' : c.readyWeapon ? 'R/2 武装就绪' : '';
        }
        entry.combat.style.display = '';
      } else if (entry.combat) {
        entry.combat.style.display = 'none';
      }
    }
    if (this.modeEl && modeController && typeof modeController.getHudInfo === 'function') {
      const info = modeController.getHudInfo(players[0] || null);
      const key = `${info.label}|${info.time}|${info.lines.join('|')}`;
      if (this._modeKey !== key) {
        this._modeKey = key;
        this.modeEl.textContent = `${info.label} · ${info.time} · ${info.lines.join(' · ')}`;
      }
    }
    if (this.infoEl) {
      this._drawMap(karts, time, itemSystem);
      this._updateStandings(race, karts);
    }
  }

  dispose() {
    if (this._bannerTimer) clearTimeout(this._bannerTimer);
    this._bannerTimer = null;
    for (const off of this._unsubs || []) {
      try {
        if (typeof off === 'function') off();
      } catch (error) {
        console.warn('[splitHud] unsubscribe failed', error);
      }
    }
    this._unsubs = [];
    if (this.root?.parentNode) this.root.parentNode.removeChild(this.root);
    this.slots = [];
    this._standRows = [];
    this.root = null;
    this.infoEl = null;
    this.mapCanvas = null;
    this.mapCtx = null;
    this._mapBackground = null;
    this.standingsEl = null;
  }
}
