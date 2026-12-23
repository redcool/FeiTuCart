// Wave 9: visual selector exposing all 10 tracks with real controlPoints SVG outlines, unlock state and preview/strict toggle.
import { bus } from '../events.js';
import { trackUnlocks } from '../gameplay/TrackUnlockSystem.js';

const COLUMNS = 5;
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function outlineMarkup(level) {
  const pts = Array.isArray(level?.controlPoints) ? level.controlPoints : [];
  if (pts.length < 2) return '';
  const ys = Array.isArray(level?.controlPoints3d) ? level.controlPoints3d : [];
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const pair of pts) { const x = Number(pair?.[0]) || 0, z = Number(pair?.[1]) || 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z; }
  const spanX = Math.max(1, maxX - minX), spanZ = Math.max(1, maxZ - minZ);
  const scale = Math.min(84 / spanX, 40 / spanZ);
  const ox = (100 - spanX * scale) / 2 - minX * scale, oy = (58 - spanZ * scale) / 2 - minZ * scale;
  const mapped = pts.map((pair) => [+(Number(pair?.[0]) || 0) * scale + ox, +(Number(pair?.[1]) || 0) * scale + oy]);
  const toStr = (arr) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const upper = [];
  if (level?.hasOverpass || level?.features?.overpass) mapped.forEach((p, i) => { if ((Number(ys[i]?.[1]) || 0) > 5) upper.push(p); });
  const a = mapped[1] || mapped[0], b = mapped[2] || mapped[mapped.length - 1] || a;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = Math.cos(ang), dy = Math.sin(ang);
  const arrow = `${(mx + dx * 4.6).toFixed(1)},${(my + dy * 4.6).toFixed(1)} ${(mx - dx * 2.8 - dy * 2.4).toFixed(1)},${(my - dy * 2.8 + dx * 2.4).toFixed(1)} ${(mx - dx * 2.8 + dy * 2.4).toFixed(1)},${(my - dy * 2.8 - dx * 2.4).toFixed(1)}`;
  const feat = mapped.filter((_, i) => i % 3 === 0).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const s = mapped[0], e = mapped[Math.max(1, mapped.length - 1)];
  return `<rect class="tc-bg" x="0" y="0" width="100" height="58" rx="3"/><polyline class="tc-feature" points="${toStr(mapped.filter((_, i) => i % 3 === 0))}" fill="none"/><polyline class="tc-road" points="${toStr(mapped)}" fill="none"/><polyline class="tc-road-upper" points="${toStr(upper)}" fill="none"/><circle class="tc-start" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="2.4"/><circle class="tc-end" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="1.7"/><polygon class="tc-arrow" points="${arrow}"/>`;
}

export class TrackSelectorPanel {
  constructor({ root, levels = [], unlock = trackUnlocks, getIndex = () => 0, onPick = () => {}, onChange = () => {} } = {}) {
    this.root = root;
    this.levels = Array.isArray(levels) ? levels : [];
    this.unlock = unlock;
    this.getIndex = getIndex;
    this.onPick = onPick;
    this.onChange = onChange;
    this.focusIndex = 0;
    this._open = false;
    this._denied = -1;
    this._onChange = () => { if (this._open) this.refresh(); };

    const header = root?.querySelector?.('.sel-header') || root;
    this.openBtn = document.createElement('button');
    this.openBtn.type = 'button';
    this.openBtn.className = 'btn track-open-btn';
    this.openBtn.setAttribute('data-open-tracks', '1');
    this.openBtn.textContent = `全部 ${this.levels.length} 条赛道`;
    const back = header?.querySelector?.('.sel-back');
    if (back && back.parentNode === header) header.insertBefore(this.openBtn, back); else header?.appendChild(this.openBtn);
    this.openBtn.addEventListener('click', () => this.open());

    this.el = document.createElement('div');
    this.el.className = 'track-panel hidden';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-modal', 'true');
    this.el.setAttribute('aria-label', `全部 ${this.levels.length} 条赛道`);
    this.el.innerHTML = `
      <div class="tp-inner">
        <div class="tp-head">
          <div class="tp-title">全部 ${this.levels.length} 条赛道</div>
          <div class="tp-actions">
            <button type="button" class="btn primary tp-mode" data-unlock-mode></button>
            <button type="button" class="btn tp-close" data-close-tracks>关闭 · Esc</button>
          </div>
        </div>
        <div class="tp-sub">方向键选择 · Enter 确认 · U 切换解锁模式 · Esc 关闭 · 手柄 A 确认 / B 关闭 / Y 展开</div>
        <div class="tp-grid" role="grid"></div>
        <div class="tp-hint" role="status" aria-live="polite"></div>
      </div>`;
    root?.appendChild(this.el);
    this.grid = this.el.querySelector('.tp-grid');
    this.hint = this.el.querySelector('.tp-hint');
    this.modeBtn = this.el.querySelector('[data-unlock-mode]');
    this.closeBtn = this.el.querySelector('[data-close-tracks]');
    this.modeBtn.addEventListener('click', () => { this.unlock.toggleMode(); this._afterModeChange(); });
    this.closeBtn.addEventListener('click', () => this.close());
    this.grid.addEventListener('click', (e) => {
      const card = e.target.closest?.('[data-level]');
      if (card) this._activate(Number(card.dataset.level));
    });
    this.grid.addEventListener('mouseover', (e) => {
      const card = e.target.closest?.('[data-level]');
      if (card) this._setFocus(Number(card.dataset.level), false);
    });
    window.addEventListener('trackunlock:change', this._onChange);
  }

  isOpen() { return this._open; }

  showLocked(index) {
    this.open(index);
    this._activate(index);
  }

  open(index = this.getIndex()) {
    this._open = true;
    this._denied = -1;
    this.focusIndex = Math.max(0, Math.min(this.levels.length - 1, Number(index) || 0));
    this.el.classList.remove('hidden');
    this.el.classList.add('show');
    this.refresh();
    bus.emit('ui:confirm');
  }

  close() {
    if (!this._open) return;
    this._open = false;
    this.el.classList.remove('show');
    this.el.classList.add('hidden');
    bus.emit('ui:back');
  }

  refresh() {
    if (!this.modeBtn) return;
    this.modeBtn.textContent = this.unlock.modeLabel();
    this.modeBtn.title = this.unlock.mode === 'strict' ? '点击切换为试玩全开放' : '点击切换为正式条件解锁';
    const current = Math.max(0, Math.min(this.levels.length - 1, Number(this.getIndex()) || 0));
    this.el.dataset.mode = this.unlock.mode;
    const cards = [];
    for (let i = 0; i < this.levels.length; i += 1) {
      const level = this.levels[i];
      const rule = level.unlock || { type: 'always', target: 0, descZh: '初始开放' };
      const progress = this.unlock.progressFor(i);
      const unlocked = this.unlock.isUnlocked(i);
      const num = String(level.order || i + 1).padStart(2, '0');
      const state = this.unlock.mode === 'preview'
        ? `试玩开放 · 正式条件: ${rule.descZh}${rule.type === 'always' ? '' : ` · 进度 ${progress.text}`}`
        : unlocked ? `已解锁 · ${rule.descZh}` : `未解锁 · ${rule.descZh} · 进度 ${progress.text}`;
      const cls = `track-card${i === current ? ' selected' : ''}${i === this.focusIndex ? ' focus' : ''}${unlocked ? '' : ' locked'}${i === this._denied ? ' denied' : ''}`;
      const meta = `路宽 ${Number(level.roadWidth) || 0}m · ${Number(level.laps) || 1} 圈 · ${level.surfaceZh || '荒地'}`;
      cards.push(`<button type="button" class="${cls}" data-level="${i}" data-id="${esc(level.id)}" data-archetype="${esc(level.archetype || '')}" data-unlocked="${unlocked ? '1' : '0'}" aria-label="${esc(num)} ${esc(level.nameZh)} ${esc(level.archetypeLabel || '')} ${esc(state)}">
        <span class="tc-top"><span class="tc-num">${num}</span><span class="tc-name">${esc(level.nameZh)}</span></span>
        <span class="tc-arch">${esc(level.archetypeLabel || level.archetype || '')}</span>
        <svg class="tc-outline" data-has-overpass="${(level.hasOverpass || level.features?.overpass) ? '1' : '0'}" viewBox="0 0 100 58" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${outlineMarkup(level)}</svg>
        <span class="tc-meta" title="${esc(meta)}">${esc(meta)}</span>
        <span class="tc-state">${esc(state)}</span>
      </button>`);
    }
    this.grid.innerHTML = cards.join('');
    this._cards = [...this.grid.querySelectorAll('.track-card')];
    const unlockedCount = this.levels.filter((level, i) => this.unlock.isUnlocked(i)).length;
    const deniedLevel = this._denied >= 0 ? this.levels[this._denied] : null;
    this.hint.textContent = deniedLevel
      ? this.unlock.lockedMessage(this._denied)
      : this.unlock.mode === 'strict'
        ? `正式条件解锁：已解锁 ${unlockedCount}/${this.levels.length} 条赛道 · 完成条件后自动解锁`
        : `试玩全开放：全部 ${this.levels.length} 条赛道可直接选择试玩 · 正式条件与进度见各卡`;
    this.hint.classList.toggle('deny', !!deniedLevel);
  }

  _afterModeChange() {
    this._denied = -1;
    this.onChange?.(this.unlock.mode);
    this.focusIndex = Math.max(0, Math.min(this.levels.length - 1, Number(this.getIndex()) || 0));
    if (this._open) this.refresh(); else this.modeBtn.textContent = this.unlock.modeLabel();
    bus.emit('ui:move');
  }

  _setFocus(index, announce = true) {
    const n = this.levels.length;
    if (!n) return;
    const next = ((Math.trunc(index) % n) + n) % n;
    if (next === this.focusIndex) return;
    this.focusIndex = next;
    this._denied = -1;
    this._cards?.forEach((card, i) => card.classList.toggle('focus', i === next));
    if (announce) bus.emit('ui:move');
  }

  _activate(index) {
    const level = this.levels[index];
    if (!level) return false;
    if (!this.unlock.isUnlocked(index)) {
      this._denied = index;
      this._cards?.forEach((card, i) => card.classList.toggle('denied', i === index));
      this.hint.textContent = this.unlock.lockedMessage(index);
      this.hint.classList.add('deny');
      bus.emit('ui:back');
      return false;
    }
    this.onPick?.(index);
    bus.emit('ui:confirm');
    this.close();
    return true;
  }

  stepLevel(index, delta) {
    const n = this.levels.length;
    if (!n) return 0;
    let next = ((Math.trunc(index) + delta) % n + n) % n;
    for (let tries = 0; tries < n; tries += 1) {
      if (this.unlock.isUnlocked(next)) return next;
      next = ((next + delta) % n + n) % n;
    }
    return this.unlock.firstUnlockedIndex();
  }

  handleKey(e) {
    if (!this._open || !e) return false;
    const code = e.code;
    if (code === 'Escape' || code === 'Backspace') { e.preventDefault?.(); this.close(); return true; }
    if (code === 'KeyU') { e.preventDefault?.(); this.unlock.toggleMode(); this._afterModeChange(); return true; }
    if (code === 'ArrowLeft' || code === 'KeyA') { e.preventDefault?.(); this._setFocus(this.focusIndex - 1); return true; }
    if (code === 'ArrowRight' || code === 'KeyD') { e.preventDefault?.(); this._setFocus(this.focusIndex + 1); return true; }
    if (code === 'ArrowUp' || code === 'KeyW') { e.preventDefault?.(); this._setFocus(this.focusIndex - COLUMNS); return true; }
    if (code === 'ArrowDown' || code === 'KeyS') { e.preventDefault?.(); this._setFocus(this.focusIndex + COLUMNS); return true; }
    if (code === 'Enter' || code === 'Space' || code === 'NumpadEnter') { e.preventDefault?.(); this._activate(this.focusIndex); return true; }
    e.preventDefault?.();
    return true;
  }

  dispose() {
    window.removeEventListener('trackunlock:change', this._onChange);
    this.openBtn?.remove();
    this.el?.remove();
  }
}
