// T-CART-20261230-002: Track #11 HUD bridge — compass, wind gauge, red lock frame, status strip, world minimap overlay, extended results.
import * as THREE from 'three';

const _p = new THREE.Vector3();
const fmt = (v) => (Number(v) || 0).toFixed(1);
export class OpenWorldHudBridge {
  constructor({ world, track, level }) {
    this.world = world; this.track = track; this.level = level; this.root = document.getElementById('ui-root') || document.body;
    this.el = document.createElement('div'); this.el.className = 'ow-hud'; this.el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:24;font-family:system-ui,sans-serif;color:#ffe6c4;';
    this.el.innerHTML = `
      <div class="ow-compass" style="position:absolute;left:50%;top:232px;transform:translateX(-50%);padding:4px 14px;background:rgba(18,12,8,.78);border:1px solid rgba(217,169,106,.55);border-radius:14px;font-size:13px;display:flex;gap:10px;align-items:center;white-space:nowrap;">
        <span class="ow-wind-arrow" style="display:inline-block;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:12px solid #8fe8ef;transform-origin:50% 55%;"></span><span class="ow-compass-text">下一信标 G02 · 0m</span></div>
      <div class="ow-wind" style="position:absolute;right:22px;bottom:172px;min-width:150px;padding:5px 10px;background:rgba(18,12,8,.78);border:1px solid rgba(217,169,106,.55);border-radius:10px;font-size:12px;text-align:right;white-space:nowrap;">
        <div class="ow-wind-main">下一阵风 12s</div><div class="ow-wind-sub" style="opacity:.8;font-size:11px;">轻风</div></div>
      <div class="ow-status" style="position:absolute;left:18px;top:255px;padding:4px 10px;background:rgba(18,12,8,.65);border:1px solid rgba(217,169,106,.35);border-radius:8px;font-size:11px;white-space:nowrap;">装备：无</div>
      <div class="ow-warn" style="position:absolute;left:50%;top:272px;transform:translateX(-50%);padding:3px 12px;background:rgba(150,48,20,.85);border:1px solid #ff8a5a;border-radius:10px;font-size:12px;display:none;">偏离赛道 · 跟随信标门</div>
      <div class="ow-lock" style="position:absolute;left:0;top:0;width:48px;height:48px;display:none;pointer-events:none;">
        <div style="position:absolute;inset:0;border:2px solid transparent;box-shadow:inset 0 0 0 0 transparent;"></div>
        <div class="ow-corner tl" style="position:absolute;left:0;top:0;width:14px;height:14px;border-left:4px solid #d46828;border-top:4px solid #d46828;"></div>
        <div class="ow-corner tr" style="position:absolute;right:0;top:0;width:14px;height:14px;border-right:4px solid #d46828;border-top:4px solid #d46828;"></div>
        <div class="ow-corner bl" style="position:absolute;left:0;bottom:0;width:14px;height:14px;border-left:4px solid #d46828;border-bottom:4px solid #d46828;"></div>
        <div class="ow-corner br" style="position:absolute;right:0;bottom:0;width:14px;height:14px;border-right:4px solid #d46828;border-bottom:4px solid #d46828;"></div>
        <div class="ow-lock-label" style="position:absolute;left:50%;top:-20px;transform:translateX(-50%);font-size:11px;color:#ffd28a;white-space:nowrap;text-shadow:0 1px 2px #000;"></div></div>
      <div class="ow-results" style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);padding:18px 22px;background:linear-gradient(180deg,rgba(42,31,22,.98),rgba(18,14,10,.98));border:2px solid #b78b55;border-radius:14px;display:none;pointer-events:auto;z-index:60;">
        <div style="font-size:22px;font-weight:800;color:#ffd28a;margin-bottom:8px;">沙海狂风峡谷 · 结算</div>
        <div class="ow-results-stats" style="font-size:13px;line-height:1.75;color:#f2dfc4;"></div>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
          <button type="button" class="btn primary ow-btn" data-ow-act="restart" style="pointer-events:auto;">再战一场</button>
          <button type="button" class="btn ow-btn" data-ow-act="vehicle" style="pointer-events:auto;">换车</button>
          <button type="button" class="btn ow-btn" data-ow-act="menu" style="pointer-events:auto;">返回主菜单</button>
        </div></div>`;
    this.root.appendChild(this.el);
    this.compass = this.el.querySelector('.ow-compass'); this.compassText = this.el.querySelector('.ow-compass-text'); this.compassArrow = this.el.querySelector('.ow-wind-arrow');
    this.windEl = this.el.querySelector('.ow-wind'); this.windMain = this.el.querySelector('.ow-wind-main'); this.windSub = this.el.querySelector('.ow-wind-sub');
    this.statusEl = this.el.querySelector('.ow-status'); this.warnEl = this.el.querySelector('.ow-warn'); this.lockEl = this.el.querySelector('.ow-lock'); this.lockLabel = this.el.querySelector('.ow-lock-label');
    this.resultsEl = this.el.querySelector('.ow-results'); this.resultsStats = this.el.querySelector('.ow-results-stats');
    this.el.querySelector('[data-ow-act="restart"]').addEventListener('click', () => this._act('restart'));
    this.el.querySelector('[data-ow-act="vehicle"]').addEventListener('click', () => this._act('vehicle'));
    this.el.querySelector('[data-ow-act="menu"]').addEventListener('click', () => this._act('menu'));
    // overlay for world minimap: gate dots + karts + target pulse
    this.mapCanvas = document.createElement('canvas'); this.mapCanvas.className = 'ow-map-overlay'; this.mapCanvas.width = this.mapCanvas.height = 440; this.mapCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;';
    this.mapWrap = null; this._resultsKey = '';
  }
  _act(act) {
    const g = window.__game; if (!g) return;
    if (act === 'restart') g.startRace?.({ players: 1, racers: 8, laps: 2, levelIndex: 10, raceMode: 'cup', directOpenWorld: true });
    else if (act === 'menu') g.goToTitle?.();
    else if (act === 'vehicle') { g.goToTitle?.(); setTimeout(() => { try { g.menu?._toSelect?.(); } catch (error) { console.warn('[openworld] select', error?.message || error); } }, 500); }
  }
  _ensureMap() { if (this.mapWrap) return; const mm = document.querySelector('.hud-minimap'); if (mm && mm !== this.mapCanvas.parentElement) { mm.appendChild(this.mapCanvas); this.mapWrap = mm; } }
  update(dt, time, info) {
    const { race, player, nextGate, wind, lock, combat, gatesPassed, totalGates } = info; const now = race?.raceTime || 0;
    if (player && nextGate) {
      const dx = nextGate.x - player.position.x, dz = nextGate.z - player.position.z; const dist = Math.hypot(dx, dz); const ang = Math.atan2(dx, dz) - (player.heading || 0);
      this.compassText.textContent = `下一信标 ${nextGate.name || 'G01'} · ${Math.round(dist)}m`; this.compassArrow.style.transform = `rotate(${(-ang * 180 / Math.PI).toFixed(1)}deg)`;
    }
    const wst = wind || {}; const speed = Number(wst.speed) || 0;
    if (wst.phase === 'gust') { this.windMain.textContent = `狂暴风沙 剩 ${Math.ceil(wst.remaining || 0)}s`; this.windSub.textContent = `风速 ${fmt(speed)} m/s · 侧推`; this.windEl.style.borderColor = '#ff9a5c'; }
    else if (wst.phase === 'warn') { this.windMain.textContent = `阵风预警 ${Math.ceil(wst.nextGustIn || 0)}s`; this.windSub.textContent = `风向 ${Math.round(wst.dirDeg || 0)}°`; this.windEl.style.borderColor = '#ffd28a'; }
    else { this.windMain.textContent = `下一阵风 ${String(Math.ceil(wst.nextGustIn || 0)).padStart(2, '0')}s`; this.windSub.textContent = '轻风'; this.windEl.style.borderColor = 'rgba(217,169,106,.55)'; }
    const b = player?.owBuffs || {}; const parts = []; if (b.shield > 0) parts.push(`护盾 ${fmt(b.shield)}s`); if (b.nitro > 0) parts.push(`氮气 ${fmt(b.nitro)}s`); if (b.weaponBuff > 0) parts.push(`武器强化 ${fmt(b.weaponBuff)}s`); if (b.armorDr > 0) parts.push(`重甲减伤 ${fmt(b.armorDr)}s`); if ((player?.owNitroReserve || 0) > 0) parts.push(`氮气 ×${player.owNitroReserve}`);
    this.statusEl.textContent = parts.length ? `装备：${parts.join(' · ')}` : '装备：无';
    this.warnEl.style.display = (player && (Math.abs(player.position.x) > 720 || Math.abs(player.position.z) > 720)) ? 'block' : 'none';
    // red lock-on frame
    const lk = lock || {}; const target = lk.target; let showLock = !!(target && target.position && player);
    if (showLock) {
      const cam = this.world.cameras?.[0] || this.world.chase?.camera || null; if (!cam) showLock = false; else {
        _p.set(target.position.x, target.position.y + 1.0, target.position.z); cam.updateMatrixWorld?.(); _p.project(cam);
        if (_p.z < -1 || _p.z > 1 || Math.abs(_p.x) > 1.08 || Math.abs(_p.y) > 1.08) showLock = false; else {
          const W = window.innerWidth, H = window.innerHeight; const sx = (_p.x * 0.5 + 0.5) * W, sy = (-_p.y * 0.5 + 0.5) * H; const dist = lk.dist || 0; const sz = Math.max(28, Math.min(96, 96 - dist * 0.45)); const shrink = lk.locked ? 1 : 1.25 - 0.25 * (lk.progress || 0);
          this.lockEl.style.display = 'block'; this.lockEl.style.width = `${sz}px`; this.lockEl.style.height = `${sz}px`; this.lockEl.style.left = `${sx - sz / 2}px`; this.lockEl.style.top = `${sy - sz / 2}px`; this.lockEl.style.opacity = `${Math.min(1, 0.55 + (lk.progress || 0) * 0.45)}`; this.lockEl.style.transform = `scale(${shrink})`; this.lockLabel.textContent = lk.locked ? `已锁定 · ${Math.round(dist)}m` : `锁定中 ${Math.round((lk.progress || 0) * 100)}%`;
        }
      }
    }
    if (!showLock) this.lockEl.style.display = 'none';
    this._updateMapOverlay(info, time);
    // results overlay
    const ended = !!(race && (race.ended || race.phase === 'done')) || window.__game?.state === 'finished';
    this.resultsEl.style.display = ended ? 'block' : 'none';
    if (ended) {
      const s = combat?.stats || {}; const rp = player?.place || 1; const timeUsed = player?.finishTime ?? race?.raceTime ?? 0; const best = player?.lapTimes?.length ? Math.min(...player.lapTimes) : null; const acc = s.shots ? Math.round(100 * s.hits / s.shots) : 0; const key = `${rp}:${Math.round(timeUsed)}:${s.kills}:${s.airdropPicks}:${s.missilesFired}:${s.missileHits}:${gatesPassed}`;
      if (key !== this._resultsKey) { this._resultsKey = key; this.resultsStats.innerHTML = `名次：<b>#${rp}</b> · 总用时：<b>${fmt(timeUsed)}s</b> · 最快圈：${best == null ? '—' : `${fmt(best)}s`}<br>击毁数：<b>${s.kills || 0}</b> · 命中率：<b>${acc}%</b>（命中 ${s.hits || 0}/开火 ${s.shots || 0}）<br>空投拾取：<b>${s.airdropPicks || 0}</b>（盾 ${s.byType?.shield || 0}/甲 ${s.byType?.armor || 0}/氮 ${s.byType?.nitro || 0}/武器 ${s.byType?.weapon || 0}）<br>信标门通过：<b>${gatesPassed || 0}/${totalGates || 12}</b> · 追踪导弹：发射 ${s.missilesFired || 0} / 命中 ${s.missileHits || 0} · 锁定蜂鸣 ${s.lockBeeps || 0}`; }
    }
  }
  _updateMapOverlay(info, time) {
    this._ensureMap(); if (!this.mapWrap) return; const g = this.mapCanvas.getContext('2d'); const W = this.mapCanvas.width; g.clearRect(0, 0, W, W); const mm = this.track?.minimap; if (!mm) return;
    const b = mm.bounds || { minX: -800, maxX: 800, minZ: -800, maxZ: 800 }; const pad = 30; const sx = (W - pad * 2) / Math.max(1, b.maxX - b.minX), sz = (W - pad * 2) / Math.max(1, b.maxZ - b.minZ); const sc = Math.min(sx, sz); const ox = (W - (b.maxX - b.minX) * sc) / 2, oz = (W - (b.maxZ - b.minZ) * sc) / 2; const map = (x, z) => [ox + (x - b.minX) * sc, oz + (z - b.minZ) * sc];
    const gateIdx = info.nextGate?.order || 1; for (const gate of mm.gates || []) { const [x, y] = map(gate.x, gate.z); const target = gate.order === gateIdx; g.beginPath(); g.arc(x, y, target ? 6 + Math.sin(time * 5) * 1.5 : 4, 0, Math.PI * 2); g.fillStyle = target ? '#b9f6ff' : gate.order < gateIdx ? '#555' : '#c38a45'; g.fill(); if (target) { g.strokeStyle = '#e8fbff'; g.lineWidth = 2; g.stroke(); } }
    for (const k of this.world.karts || []) { if (!k?.position) continue; const [x, y] = map(k.position.x, k.position.z); g.beginPath(); g.arc(x, y, k.isLocalPlayer ? 4.5 : 3, 0, Math.PI * 2); g.fillStyle = k.isLocalPlayer ? '#ffe6a8' : '#d26a4a'; g.fill(); }
    for (const a of info.combat?.airdrops || []) { if (!a.active) continue; const [x, y] = map(a.def.x, a.def.z); g.fillStyle = '#55d6e8'; g.fillRect(x - 3, y - 3, 6, 6); }
  }
  dispose() { this.el.remove(); this.mapCanvas.remove(); }
}
