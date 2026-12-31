// Title screen, character select (with difficulty / laps options + controls help), pause menu, gamepad navigation.
import { bus } from './events.js';
import { LEVEL_CATALOG } from './generated/LevelCatalog.js';
import { CHARACTERS, GAME_TITLE, RACE_MODES, RACER_COUNTS } from './config.js';
import { CANON_VEHICLES, vehicleShortName } from './vehicles/CanonVehicleCatalog.js';
import { trackUnlocks } from './gameplay/TrackUnlockSystem.js';
import { TrackSelectorPanel } from './ui/TrackSelectorPanel.js';
import { art2dCardUrl, onArt2dReady } from './ui/Art2dTheme.js';

const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
const DIFFS = ['easy', 'normal', 'hard'];
const DIFF_LABEL = { easy: '50cc · 新兵', normal: '100cc · 老兵', hard: '150cc · 狂徒' };
const LAPS = [1, 3, 5];
const PLAYER_COUNTS = [1, 2, 3, 4];
const PLAYER_LABELS = ['1人 · 单人', '2人 · 分屏', '3人 · 分屏', '4人 · 分屏'];
const STAT_KEYS = [['speed', '极速', '速'], ['accel', '加速', '加'], ['handling', '操控', '控'], ['weight', '重量', '重']];
const VEHICLE_KEYS = [['speed', '极速', '速'], ['accel', '加速', '加'], ['armor', '重甲', '甲'], ['ram', '撞击', '撞']];
const VEHICLE_OPT_START = 6;
const VEHICLE_SLOTS = 4;

function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
const statBar = (v) => `<div class="bar">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</div>`;

const CONTROLS_HTML = `
  <div class="ctl"><span class="kc">↑</span><span class="kc">W</span> 加速</div>
  <div class="ctl"><span class="kc">↓</span><span class="kc">S</span> 刹车 / 倒车</div>
  <div class="ctl"><span class="kc">←→</span><span class="kc">A D</span> 转向</div>
  <div class="ctl"><span class="kc wide">空格</span> 跳跃 / 漂移</div>
  <div class="ctl"><span class="kc">E</span><span class="kc">X</span><span class="kc wide">左 Shift</span> 开火</div>
  <div class="ctl"><span class="kc">C</span> 后视</div>
  <div class="ctl"><span class="kc wide">ESC</span><span class="kc">P</span> 暂停</div>
  <div class="ctl"><span class="kc">M</span> 静音</div>`;

export class Menu {
  constructor(uiRoot, handlers = {}) {
    this.uiRoot = uiRoot;
    this.h = handlers; // { onStart({characterIndex, difficulty, laps}), onResume, onRestart, onQuit }
    this.screen = null; // 'title' | 'select' | 'pause' | null
    this.portraitFn = null;
    this.charIndex = 0;
    this.diffIndex = 1;
    this.lapsIndex = 1;
    this.levelIndex = 0;   // 关卡选择：索引对应 LEVEL_CATALOG
    this.owLaps = 2;       // Track #11: 2/3 laps
    this.playersIndex = 0; // 本地玩家人数：1P / 2P / 3P / 4P 分屏
    this.modeIndex = 1;    // 五大模式，默认废土战神杯
    this.racersIndex = 0;  // 8 / 16 / 32 车
    this.vehicleIndices = [0, 1, 2, 3]; // P1..P4 各自选择 Batch A 正典战车
    this.zone = 'grid';
    this.optIndex = 0;
    this.pauseIndex = 0;
    this._pad = { prev: {}, repeatT: 0, dir: null };
    this.gameState = 'title';
    try {
      const s = JSON.parse(localStorage.getItem('tkr-settings') || '{}');
      if (s.charIndex >= 0 && s.charIndex < CHARACTERS.length) this.charIndex = s.charIndex;
      if (s.diffIndex >= 0 && s.diffIndex < DIFFS.length) this.diffIndex = s.diffIndex;
      if (s.lapsIndex >= 0 && s.lapsIndex < LAPS.length) this.lapsIndex = s.lapsIndex;
      if (s.levelIndex >= 0 && s.levelIndex < LEVEL_CATALOG.length) this.levelIndex = s.levelIndex;
      if (s.playersIndex >= 0 && s.playersIndex < PLAYER_COUNTS.length) this.playersIndex = s.playersIndex;
      if (s.modeIndex >= 0 && s.modeIndex < RACE_MODES.length) this.modeIndex = s.modeIndex;
      if (s.racersIndex >= 0 && s.racersIndex < RACER_COUNTS.length) this.racersIndex = s.racersIndex;
      if (Array.isArray(s.vehicleIndices)) {
        for (let i = 0; i < VEHICLE_SLOTS; i += 1) {
          const v = Number(s.vehicleIndices[i]);
          if (Number.isFinite(v) && v >= 0 && v < CANON_VEHICLES.length) this.vehicleIndices[i] = Math.trunc(v);
        }
      }
    } catch (e) { /* storage unavailable */ }

    this._buildTitle();
    this._buildSelect();
    this._buildPause();
    this._buildLoading();

    this._onKey = (e) => this._key(e);
    window.addEventListener('keydown', this._onKey);
  }

  setPortraitProvider(fn) {
    this.portraitFn = fn;
    this._portraits = new Map();
    this.cards.forEach((c, i) => {
      const url = this.portrait(CHARACTERS[i]);
      if (url) { c.img.src = url; c.img.style.display = ''; c.initial.style.display = 'none'; }
    });
    this._refreshPreview();
  }
  portrait(ch) {
    if (!ch || !this.portraitFn) return '';
    this._portraits = this._portraits || new Map();
    if (this._portraits.has(ch.id)) return this._portraits.get(ch.id);
    let url = '';
    try { url = this.portraitFn(ch) || ''; } catch (e) { url = ''; }
    this._portraits.set(ch.id, url);
    return url;
  }

  // ------------------------------------------------------------------ build
  _buildTitle() {
    const t = this.titleEl = el('div', 'screen title-screen', this.uiRoot);
    t.innerHTML = `
      <div class="title-vignette"></div>
      <div class="logo">
        <div class="logo-line l1" data-text="废土狂飙">废土狂飙</div>
        <div class="logo-line l2" data-text="死亡飞车">死亡飞车</div>
        <div class="logo-swoosh"></div>
      </div>
      <div class="press-start">按 Enter 或点击开始</div>
      <button type="button" class="btn primary ow-direct" data-ow-direct style="position:relative;z-index:2;margin:14px auto 0;display:block;padding:12px 26px;font-size:16px;letter-spacing:.5px;box-shadow:0 0 22px rgba(224,140,70,.42);">大世界：沙海狂风峡谷（直达）</button>
      <div class="title-foot">
        <span>© 废土狂飙 · 死亡飞车</span>
        <span class="kc">M</span> 静音
      </div>`;
    t.addEventListener('click', (ev) => { if (this.screen !== 'title') return; if (ev.target?.closest?.('[data-ow-direct]')) { ev.stopPropagation(); this._startOpenWorld(); return; } this._toSelect(); });
  }

  _buildSelect() {
    const s = this.selectEl = el('div', 'screen select-screen', this.uiRoot);
    s.innerHTML = `
      <div class="sel-header"><div class="sel-title">选择战车与模式</div><div class="veh-cards" aria-label="主战车卡片"></div><div class="sel-back">Esc · 返回</div></div>
      <div class="sel-body">
        <div class="sel-grid"></div>
        <div class="sel-side">
          <div class="preview">
            <div class="pv-portrait"><img alt=""><span class="pv-initial"></span></div>
            <div class="pv-info">
              <div class="pv-name"></div>
              <div class="pv-kart"><span class="swatch"></span><span class="pv-kart-lbl"></span></div>
              <div class="pv-stats"></div>
            </div>
          </div>
          <div class="opts">
            <div class="opt" data-i="0"><span class="opt-lbl">难度</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="1"><span class="opt-lbl">模式</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="2"><span class="opt-lbl">车数</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="3"><span class="opt-lbl">圈数</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="4"><span class="opt-lbl">赛道</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="5"><span class="opt-lbl">玩家</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="6"><span class="opt-lbl">P1 战车</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="7"><span class="opt-lbl">P2 战车</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="8"><span class="opt-lbl">P3 战车</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <div class="opt" data-i="9"><span class="opt-lbl">P4 战车</span><span class="opt-arrow l">◀</span><span class="opt-val"></span><span class="opt-arrow r">▶</span></div>
            <button class="btn primary race-btn" data-i="10">开始比赛</button>
          </div>
        </div>
      </div>
      <div class="controls-help">${CONTROLS_HTML}<div class="ctl-note">2P 分屏 · P1：WASD + 左Shift 漂移 + 空格/E 开火 · P2：方向键 + 右Shift 漂移 + Enter/Ctrl 开火 · 3P/4P：手柄 · 升级：P1 Q/R · P2 ,/. · 手柄十字键上/下</div></div>`;
    const grid = s.querySelector('.sel-grid');
    this.cards = CHARACTERS.map((ch, i) => {
      const card = el('div', 'card', grid);
      card.style.setProperty('--kc', hex(ch.color));
      card.style.setProperty('--ka', hex(ch.accent));
      card.innerHTML = `
        <div class="card-portrait"><img alt="" style="display:none"><span class="initial">${ch.name[0]}</span></div>
        <div class="card-name">${ch.name}</div>
        <div class="card-stats">${STAT_KEYS.map(([k, , sh]) => `<div class="st"><span>${sh}</span>${statBar(ch.stats[k])}</div>`).join('')}</div>`;
      card.addEventListener('mouseenter', () => { if (this.screen === 'select') { this.zone = 'grid'; this._setChar(i); } });
      card.addEventListener('click', () => { if (this.screen === 'select') { this._setChar(i); this._confirmChar(); } });
      card.addEventListener('dblclick', () => { if (this.screen === 'select') this._start(); });
      return { card, img: card.querySelector('img'), initial: card.querySelector('.initial') };
    });
    this.pv = {
      img: s.querySelector('.pv-portrait img'),
      initial: s.querySelector('.pv-initial'),
      portrait: s.querySelector('.pv-portrait'),
      name: s.querySelector('.pv-name'),
      swatch: s.querySelector('.swatch'),
      kartLbl: s.querySelector('.pv-kart-lbl'),
      stats: s.querySelector('.pv-stats'),
    };
    this.vehCardsEl = s.querySelector('.veh-cards');
    this.vehCardsEl.addEventListener('click', (e) => {
      const card = e.target.closest?.('[data-veh]');
      if (!card || this.screen !== 'select') return;
      this.vehicleIndices[0] = Math.max(0, Math.min(CANON_VEHICLES.length - 1, Number(card.dataset.veh) || 0));
      this._refreshPreview(); this._refreshOpts();
    });
    this._refreshVehicleCards();
    this._offArt2dReady = onArt2dReady(() => this._refreshVehicleCards());
    this.optEls = [...s.querySelectorAll('.opts [data-i]')];
    const optionCount = this.optEls.length - 1; // 最后一项是 RACE! 按钮，其余都是可循环的选项
    this.optEls.forEach((o, i) => {
      o.addEventListener('mouseenter', () => { if (this.screen === 'select') { this.zone = 'opts'; this.optIndex = i; this._refreshFocus(); } });
      if (i < optionCount) {
        o.querySelector('.l').addEventListener('click', (e) => { e.stopPropagation(); this.zone = 'opts'; this.optIndex = i; this._changeOpt(-1); });
        o.querySelector('.r').addEventListener('click', (e) => { e.stopPropagation(); this.zone = 'opts'; this.optIndex = i; this._changeOpt(1); });
        o.querySelector('.opt-val').addEventListener('click', () => { this.zone = 'opts'; this.optIndex = i; this._changeOpt(1); });
      } else {
        o.addEventListener('click', () => this._start());
      }
    });
    s.querySelector('.sel-back').addEventListener('click', () => this._toTitle());
    this._refreshPreview();
    this._refreshOpts();
    this.trackPanel = new TrackSelectorPanel({
      root: s, levels: LEVEL_CATALOG, unlock: trackUnlocks, getIndex: () => this.levelIndex,
      onPick: (i) => { this.levelIndex = i; this._refreshOpts(); this._refreshFocus(); },
      onChange: () => { if (!trackUnlocks.isUnlocked(this.levelIndex)) this.levelIndex = trackUnlocks.firstUnlockedIndex(); this._refreshOpts(); this._refreshFocus(); },
    });
  }

  _buildPause() {
    const p = this.pauseEl = el('div', 'screen pause-screen', this.uiRoot);
    p.innerHTML = `
      <div class="pause-panel">
        <div class="pause-title">暂停</div>
        <button class="btn" data-a="resume">继续比赛</button>
        <button class="btn" data-a="restart">重新开始</button>
        <button class="btn" data-a="quit">返回主菜单</button>
        <div class="controls-help compact">${CONTROLS_HTML}</div>
      </div>`;
    this.pauseBtns = [...p.querySelectorAll('.btn')];
    this.pauseBtns.forEach((b, i) => {
      b.addEventListener('mouseenter', () => { if (this.pauseIndex !== i) { this.pauseIndex = i; this._refreshPause(); bus.emit('ui:move'); } });
      b.addEventListener('click', () => this._pauseAct(b.dataset.a));
    });
  }

  _buildLoading() {
    this.loadingEl = el('div', 'screen loading-screen', this.uiRoot, '<div class="spinner"></div><div class="loading-text">载入中…</div>');
  }

  // ------------------------------------------------------------------ screens
  _showOnly(elm) {
    if (this.trackPanel && elm !== this.selectEl) this.trackPanel.close();
    for (const s of [this.titleEl, this.selectEl, this.pauseEl, this.loadingEl]) s.classList.toggle('active', s === elm);
  }
  showTitle() { this.screen = 'title'; this._showOnly(this.titleEl); }
  showSelect() {
    this.screen = 'select'; this.zone = 'grid';
    this._showOnly(this.selectEl);
    if (!trackUnlocks.isUnlocked(this.levelIndex)) this.levelIndex = trackUnlocks.firstUnlockedIndex();
    this._setChar(this.charIndex, true);
    this._refreshOpts();
  }
  showPause() { this.screen = 'pause'; this.pauseIndex = 0; this._refreshPause(); this._showOnly(this.pauseEl); }
  showLoading(text = '载入中…') {
    this.screen = 'loading';
    this.loadingEl.querySelector('.loading-text').textContent = text;
    this._showOnly(this.loadingEl);
  }
  hideAll() { this.screen = null; this._showOnly(null); }
  _effectiveRacers() {
    const raw = RACER_COUNTS[this.racersIndex];
    if (this.levelIndex === 10) return Math.min(16, Math.max(8, raw));
    return RACE_MODES[this.modeIndex].id === 'escape' ? Math.min(32, Math.max(16, raw)) : raw;
  }
  get settings() {
    const isOpen = this.levelIndex === 10; const raceMode = isOpen ? 'cup' : RACE_MODES[this.modeIndex].id;
    return { characterIndex: this.charIndex, difficulty: DIFFS[this.diffIndex], laps: isOpen ? (this.owLaps === 3 ? 3 : 2) : LAPS[this.lapsIndex], levelIndex: this.levelIndex, players: isOpen ? 1 : PLAYER_COUNTS[this.playersIndex], raceMode, racers: this._effectiveRacers(), directOpenWorld: isOpen, vehicles: this.vehicleIndices.slice(0, VEHICLE_SLOTS), vehicleIndex: this.vehicleIndices[0] };
  }
  _startOpenWorld() {
    if (this.screen !== 'title') return; this.levelIndex = Math.min(10, LEVEL_CATALOG.length - 1); this.owLaps = 2; this.racersIndex = 0; this.playersIndex = 0; this.modeIndex = Math.max(0, RACE_MODES.findIndex((m) => m.id === 'cup'));
    bus.emit('ui:confirm'); this.h.onStart && this.h.onStart({ ...this.settings, levelIndex: 10, players: 1, racers: 8, laps: 2, raceMode: 'cup', directOpenWorld: true });
  }
  _toSelect() { bus.emit('ui:confirm'); this.showSelect(); this.h.onScreen && this.h.onScreen('select'); }
  _toTitle() { bus.emit('ui:back'); this.showTitle(); this.h.onScreen && this.h.onScreen('title'); }

  _setChar(i, silent) {
    i = (i + CHARACTERS.length) % CHARACTERS.length;
    if (i !== this.charIndex && !silent) bus.emit('ui:move');
    this.charIndex = i;
    this.cards.forEach((c, j) => c.card.classList.toggle('selected', j === i));
    this._refreshPreview();
    this._refreshFocus();
  }
  _confirmChar() {
    bus.emit('ui:confirm');
    this.zone = 'opts'; this.optIndex = this.optEls.length - 1;
    const c = this.cards[this.charIndex].card;
    c.classList.remove('picked'); void c.offsetWidth; c.classList.add('picked');
    this._refreshFocus();
  }
  _refreshPreview() {
    if (!this.pv) return;
    const ch = CHARACTERS[this.charIndex];
    const url = this.portrait(ch);
    if (url) { this.pv.img.src = url; this.pv.img.style.display = ''; this.pv.initial.style.display = 'none'; }
    else { this.pv.img.style.display = 'none'; this.pv.initial.style.display = ''; this.pv.initial.textContent = ch.name[0]; }
    const vehicle = CANON_VEHICLES[this.vehicleIndices[0]] || CANON_VEHICLES[0];
    this.pv.portrait.style.setProperty('--kc', hex(vehicle.color));
    this.pv.name.textContent = ch.name.toUpperCase();
    this.pv.swatch.style.background = `linear-gradient(135deg, ${hex(vehicle.color)} 60%, ${hex(vehicle.accent)} 60%)`;
    this.pv.kartLbl.textContent = `${vehicle.code} · ${vehicle.nameZh} · ${vehicle.role}`;
    this.pv.stats.innerHTML = VEHICLE_KEYS.map(([k, l]) => `<div class="st big"><span>${l}</span>${statBar(vehicle.bars[k])}</div>`).join('');
    this._refreshVehicleCards();
    this.pv.portrait.classList.remove('pop'); void this.pv.portrait.offsetWidth; this.pv.portrait.classList.add('pop');
  }
  _refreshVehicleCards() {
    if (!this.vehCardsEl) return;
    const active = this.vehicleIndices[0];
    this.vehCardsEl.innerHTML = CANON_VEHICLES.map((vehicle, i) => {
      const url = art2dCardUrl(vehicle.code);
      const media = url ? `<img src="${url}" alt="${vehicle.code} ${vehicle.nameZh}">` : `<span class="veh-card-ph">${vehicle.code}</span>`;
      return `<button type="button" class="veh-card${i === active ? ' sel' : ''}" data-veh="${i}" title="${vehicle.code} ${vehicle.nameZh} · ${vehicle.faction}">${media}<span class="veh-card-cap">${vehicle.shortZh}</span></button>`;
    }).join('');
  }
  _refreshOpts() {
    if (!this.optEls) return;
    this.optEls[0].querySelector('.opt-val').textContent = DIFF_LABEL[DIFFS[this.diffIndex]];
    const isOpen = this.levelIndex === 10; const ov = (i, v) => { this.optEls[i].querySelector('.opt-val').textContent = v; };
    ov(1, isOpen ? '越野巡环' : RACE_MODES[this.modeIndex].nameZh); ov(2, `${this._effectiveRacers()} 车`); ov(3, `${isOpen ? (this.owLaps === 3 ? 3 : 2) : LAPS[this.lapsIndex]} 圈`); ov(4, `${this.levelIndex + 1}. ${LEVEL_CATALOG[this.levelIndex].nameZh}`); ov(5, isOpen ? '1P' : PLAYER_LABELS[this.playersIndex]);
    for (let slot = 0; slot < VEHICLE_SLOTS; slot += 1) {
      const el = this.optEls[VEHICLE_OPT_START + slot];
      if (!el) continue;
      const vehicle = CANON_VEHICLES[this.vehicleIndices[slot]] || CANON_VEHICLES[0];
      const val = el.querySelector('.opt-val');
      val.textContent = vehicleShortName(this.vehicleIndices[slot]);
      val.title = `${vehicle.code} ${vehicle.nameZh} · ${vehicle.role} · ${vehicle.weapon}`;
    }
  }
  _refreshFocus() {
    this.cards.forEach((c, j) => c.card.classList.toggle('focus', this.zone === 'grid' && j === this.charIndex));
    this.optEls.forEach((o, j) => o.classList.toggle('focus', this.zone === 'opts' && j === this.optIndex));
  }
  _changeOpt(d) {
    if (this.levelIndex === 10) {
      if (this.optIndex === 3) this.owLaps = this.owLaps === 3 ? 2 : 3;
      else if (this.optIndex === 2) { const i8 = RACER_COUNTS.indexOf(8), i16 = RACER_COUNTS.indexOf(16); this.racersIndex = this.racersIndex === i8 ? i16 : i8; }
      else if (this.optIndex === 0) this.diffIndex = (this.diffIndex + d + DIFFS.length) % DIFFS.length;
      else if (this.optIndex === 4) this.levelIndex = this.trackPanel ? this.trackPanel.stepLevel(this.levelIndex, d) : (this.levelIndex + d + LEVEL_CATALOG.length) % LEVEL_CATALOG.length;
      else if (this.optIndex >= VEHICLE_OPT_START && this.optIndex < VEHICLE_OPT_START + VEHICLE_SLOTS) { const slot = this.optIndex - VEHICLE_OPT_START; this.vehicleIndices[slot] = (this.vehicleIndices[slot] + d + CANON_VEHICLES.length) % CANON_VEHICLES.length; this._refreshPreview(); }
      bus.emit('ui:move'); this._refreshOpts(); this._refreshFocus(); return;
    }
    if (this.optIndex === 0) this.diffIndex = (this.diffIndex + d + DIFFS.length) % DIFFS.length;
    else if (this.optIndex === 1) this.modeIndex = (this.modeIndex + d + RACE_MODES.length) % RACE_MODES.length;
    else if (this.optIndex === 2) this.racersIndex = (this.racersIndex + d + RACER_COUNTS.length) % RACER_COUNTS.length;
    else if (this.optIndex === 3) this.lapsIndex = (this.lapsIndex + d + LAPS.length) % LAPS.length;
    else if (this.optIndex === 4) this.levelIndex = this.trackPanel ? this.trackPanel.stepLevel(this.levelIndex, d) : (this.levelIndex + d + LEVEL_CATALOG.length) % LEVEL_CATALOG.length;
    else if (this.optIndex === 5) this.playersIndex = (this.playersIndex + d + PLAYER_COUNTS.length) % PLAYER_COUNTS.length;
    else if (this.optIndex >= VEHICLE_OPT_START && this.optIndex < VEHICLE_OPT_START + VEHICLE_SLOTS) {
      const slot = this.optIndex - VEHICLE_OPT_START;
      this.vehicleIndices[slot] = (this.vehicleIndices[slot] + d + CANON_VEHICLES.length) % CANON_VEHICLES.length;
      this._refreshPreview();
    } else return;
    bus.emit('ui:move');
    this._refreshOpts(); this._refreshFocus();
    const v = this.optEls[this.optIndex].querySelector('.opt-val');
    v.classList.remove('bump'); void v.offsetWidth; v.classList.add('bump');
  }
  _start() {
    if (this.screen !== 'select') return;
    if (!trackUnlocks.isUnlocked(this.levelIndex)) { this.trackPanel?.showLocked(this.levelIndex); return; }
    try { localStorage.setItem('tkr-settings', JSON.stringify({ charIndex: this.charIndex, diffIndex: this.diffIndex, lapsIndex: this.lapsIndex, levelIndex: this.levelIndex, playersIndex: this.playersIndex, modeIndex: this.modeIndex, racersIndex: this.racersIndex, vehicleIndices: this.vehicleIndices })); } catch (e) { console.warn('[menu] settings not saved', e); }
    bus.emit('ui:confirm');
    this.h.onStart && this.h.onStart(this.settings);
  }
  _gridCols() {
    try {
      const g = this.selectEl.querySelector('.sel-grid');
      const n = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length;
      return n >= 1 && n <= 8 ? n : 2;
    } catch (e) { return 2; }
  }
  _refreshPause() { this.pauseBtns.forEach((b, i) => b.classList.toggle('focus', i === this.pauseIndex)); }
  _pauseAct(a) {
    if (this.screen !== 'pause') return;
    bus.emit('ui:confirm');
    if (a === 'resume') this.h.onResume && this.h.onResume();
    else if (a === 'restart') this.h.onRestart && this.h.onRestart();
    else if (a === 'quit') this.h.onQuit && this.h.onQuit();
  }

  // ------------------------------------------------------------------ input
  _key(e) {
    const c = e.code;
    const isEnter = c === 'Enter' || c === 'NumpadEnter' || c === 'Space';
    if (this.screen === 'title') {
      if ((c === 'KeyG' || c === 'KeyY') && !e.repeat) { e.preventDefault(); this._startOpenWorld(); return; }
      if ((isEnter || c === 'KeyE') && !e.repeat) { e.preventDefault(); this._toSelect(); }
      return;
    }
    if (this.screen === 'select') {
      if (this.trackPanel?.isOpen()) { this.trackPanel.handleKey(e); return; }
      if (c === 'KeyU' && !e.repeat) { e.preventDefault(); this.trackPanel?.open(); return; }
      const up = c === 'ArrowUp' || c === 'KeyW', down = c === 'ArrowDown' || c === 'KeyS';
      const left = c === 'ArrowLeft' || c === 'KeyA', right = c === 'ArrowRight' || c === 'KeyD';
      if (up || down || left || right || isEnter) e.preventDefault();
      if (c === 'Escape' || c === 'Backspace') {
        if (this.zone === 'opts') { this.zone = 'grid'; this._refreshFocus(); bus.emit('ui:back'); }
        else this._toTitle();
        return;
      }
      if (this.zone === 'grid') {
        const cols = this._gridCols(), i = this.charIndex, col = i % cols, row = Math.floor(i / cols), rows = Math.ceil(CHARACTERS.length / cols);
        if (left) this._setChar(col === 0 ? i + cols - 1 : i - 1);
        else if (right) {
          if (col === cols - 1) { this.zone = 'opts'; this.optIndex = 0; bus.emit('ui:move'); this._refreshFocus(); }
          else this._setChar(i + 1);
        } else if (up) this._setChar(((row - 1 + rows) % rows) * cols + col);
        else if (down) this._setChar(((row + 1) % rows) * cols + col);
        else if (isEnter && !e.repeat) this._confirmChar();
      } else {
        const lastOpt = this.optEls.length - 1;
        if (up) {
          if (this.optIndex === 0) { this.zone = 'grid'; } else this.optIndex--;
          bus.emit('ui:move'); this._refreshFocus();
        } else if (down) { this.optIndex = Math.min(lastOpt, this.optIndex + 1); bus.emit('ui:move'); this._refreshFocus(); }
        else if (left) {
          if (this.optIndex === 0) { this.zone = 'grid'; bus.emit('ui:move'); this._refreshFocus(); } else this._changeOpt(-1);
        } else if (right) { if (this.optIndex < lastOpt) this._changeOpt(1); }
        else if (isEnter && !e.repeat) { if (this.optIndex === lastOpt) this._start(); else this._changeOpt(1); }
      }
      return;
    }
    if (this.screen === 'pause') {
      if (c === 'ArrowUp' || c === 'KeyW') { this.pauseIndex = (this.pauseIndex + 2) % 3; this._refreshPause(); bus.emit('ui:move'); e.preventDefault(); }
      else if (c === 'ArrowDown' || c === 'KeyS') { this.pauseIndex = (this.pauseIndex + 1) % 3; this._refreshPause(); bus.emit('ui:move'); e.preventDefault(); }
      else if (isEnter && !e.repeat) { e.preventDefault(); this._pauseAct(this.pauseBtns[this.pauseIndex].dataset.a); }
    }
  }

  /** Poll gamepads; translate to synthetic key presses for menus (and Start -> Escape for pause). */
  update(dt, gameState) {
    this.gameState = gameState;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = null;
    for (const p of pads || []) if (p && p.connected) { gp = p; break; }
    if (!gp) return;
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const now = {
      up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, left: b(14) || ax < -0.6, right: b(15) || ax > 0.6,
      a: b(0), b: b(1), start: b(9), y: b(3),
    };
    const prev = this._pad.prev;
    const inMenu = this.screen === 'title' || this.screen === 'select' || this.screen === 'pause' || gameState === 'results';
    const fire = (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
    if (inMenu) {
      const dirs = [['up', 'ArrowUp'], ['down', 'ArrowDown'], ['left', 'ArrowLeft'], ['right', 'ArrowRight']];
      let held = null;
      for (const [k, code] of dirs) {
        if (now[k] && !prev[k]) { fire(code); this._pad.repeatT = 0.4; }
        if (now[k]) held = code;
      }
      if (held) { this._pad.repeatT -= dt; if (this._pad.repeatT <= 0) { fire(held); this._pad.repeatT = 0.14; } }
      if (now.a && !prev.a) fire('Enter');
      if (now.b && !prev.b) fire(this.screen === 'pause' ? 'Escape' : 'Backspace');
    }
    if (now.start && !prev.start) fire(this.screen === 'title' ? 'Enter' : 'Escape');
    if (now.y && !prev.y) { if (this.screen === 'title') this._startOpenWorld(); else if (this.screen === 'select' && this.trackPanel) { if (this.trackPanel.isOpen()) this.trackPanel.handleKey({ code: 'KeyU', preventDefault() {} }); else this.trackPanel.open(); } }
    if (gameState === 'intro' && now.a && !prev.a) fire('Enter');
    this._pad.prev = now;
  }

  dispose() {
    this._offArt2dReady?.();
    this.trackPanel?.dispose?.();
    window.removeEventListener('keydown', this._onKey);
    for (const s of [this.titleEl, this.selectEl, this.pauseEl, this.loadingEl]) s.remove();
  }
}
