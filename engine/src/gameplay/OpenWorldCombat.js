// T-CART-20261230-002: Track #11 combat extras (airdrop buffs, weighted weapon boxes + first-box missile guarantee, missile lock-on stats).
import * as THREE from 'three';
import { bus } from '../events.js';
import { heightAt } from '../world/OpenWorldSandCanyonTerrain.js';

const ITEM_ORDER = ['machinegun', 'cannon', 'missile_pod', 'flamethrower', 'mine', 'ram_shield', 'chainsaw', 'shotgun', 'emp', 'tar_barrel', 'grapple', 'emergency_armor'];
const WEIGHTS = [0.22, 0.18, 0.22, 0.10, 0.08, 0.05, 0.04, 0.03, 0.02, 0.02, 0.02, 0.02];
const AIR_COLORS = { shield: 0x3399a8, armor: 0xd9d4c7, nitro: 0xe07038, weapon: 0xe8a640 };
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export class OpenWorldCombat {
  constructor({ world, track, level }) {
    this.world = world; this.track = track; this.level = level; this.time = 0; this.seed = Number(level?.seed ?? 15801) >>> 0; this.rng = mulberry32((this.seed ^ 0x51f15e) >>> 0);
    this.firstBox = new Set(); this.stats = { missilesFired: 0, missileHits: 0, lockBeeps: 0, shots: 0, hits: 0, kills: 0, airdropPicks: 0, byType: { shield: 0, armor: 0, nitro: 0, weapon: 0 }, aiAirdrops: 0 };
    this.lock = { hasTarget: false, target: null, progress: 0, locked: false, dist: 0, name: '' };
    this._beepTimer = 0; this._lostTimer = 0; this._shotDirty = false;
    this.group = new THREE.Group(); this.group.name = 'OpenWorldCombat'; world.scene.add(this.group);
    this.airdropGeo = new THREE.BoxGeometry(1.7, 1.1, 1.7); this.beamGeo = new THREE.CylinderGeometry(0.24, 0.24, 18, 6, 1, true); this.beamGeo.translate(0, 9, 0);
    this.airdrops = [];
    for (const a of level.features?.airdrops || []) {
      const mat = new THREE.MeshStandardMaterial({ color: AIR_COLORS[a.type] || 0xe0a050, roughness: 0.55, metalness: 0.35, emissive: AIR_COLORS[a.type] || 0xe0a050, emissiveIntensity: 0.25 });
      const bm = new THREE.MeshBasicMaterial({ color: AIR_COLORS[a.type] || 0xe0a050, transparent: true, opacity: 0.25, depthWrite: false });
      const mesh = new THREE.Mesh(this.airdropGeo, mat); const beam = new THREE.Mesh(this.beamGeo, bm); beam.position.x = a.x; beam.position.z = a.z; beam.position.y = heightAt(a.x, a.z); const gy = heightAt(a.x, a.z); mesh.position.set(a.x, gy + 1.15, a.z); mesh.rotation.y = 0.5; this.group.add(mesh, beam);
      this.airdrops.push({ def: a, mesh, beam, mat, bm, active: true, timer: 0, baseY: gy + 1.15, phase: this.airdrops.length * 0.8 });
    }
    track.openWorldItemFor = (kart) => this.rollItem(kart);
    this._unsubs = [
      bus.on('weapon:fire', (d) => { if (!d || d.kart !== world.player) return; if (d.itemId === 'missile_pod') this.stats.missilesFired += 2; this.stats.shots += 1; this._shotDirty = false; }),
      bus.on('item:hit', (d) => { if (d?.by === world.player && !this._shotDirty) { this.stats.hits += 1; this._shotDirty = true; if (['missile_pod', 'homing_round', 'cruise_missile'].includes(d.item)) this.stats.missileHits += 1; } }),
      bus.on('combat:destroyed', (d) => { if (d?.attacker === world.player && d.kart !== world.player) { this.stats.kills += 1; world.player.owBerserkNitro = 1.5; } }),
    ];
  }
  rollItem(kart) {
    // Guaranteed first weapon box: WPN-03 missile pod (per kart), then deterministic weighted 12-weapon table (sum 1.00).
    if (!this.firstBox.has(kart)) { this.firstBox.add(kart); this.stats.firstMissile = true; return 'missile_pod'; }
    let r = this.rng(); for (let i = 0; i < ITEM_ORDER.length; i += 1) { r -= WEIGHTS[i]; if (r <= 0) return ITEM_ORDER[i]; }
    return ITEM_ORDER[ITEM_ORDER.length - 1];
  }
  _applyBuff(k, type) {
    const w = this.world; k.owBuffs = k.owBuffs || {};
    if (type === 'shield') { k.invulnTimer = Math.max(k.invulnTimer || 0, 3.0); k.deathShieldTimer = Math.max(k.deathShieldTimer || 0, 3.0); k.owBuffs.shield = 3.0; for (const o of w.karts || []) { if (!o || o === k || !o.position) continue; const d = Math.hypot(o.position.x - k.position.x, o.position.z - k.position.z); if (d <= 11) { o.spinTimer = Math.max(o.spinTimer || 0, 0.8); o.velocity?.set?.(0, 0, 0); } } }
    else if (type === 'armor') { const c = k.combat; if (c) { if (c.armorLv < 3) { c.armorLv += 1; c.armorMax = Math.round((c.baseArmor || 100) * [1, 1.3, 1.6][c.armorLv - 1]); } c.armorHp = c.armorMax; k.owBuffs.armorLv = c.armorLv; if (c.armorLv >= 3) k.owBuffs.armorDr = 8.0; w.upgrades?._refreshVisual?.(k); } }
    else if (type === 'nitro') { if ((k.nitroTimer || 0) > 0) k.owNitroReserve = 1; k.nitroTimer = 3.0; k.overheatTimer = 0; k.boostTimer = Math.max(k.boostTimer || 0, 3.0); k.boostStrength = 1.2; k.owBuffs.nitro = 3.0; }
    else if (type === 'weapon') { const c = k.combat; if (c) { if (c.weaponLv < 3) { c.weaponLv += 1; k.owBuffs.weaponLv = c.weaponLv; } else { k.owBuffs.weaponBuff = 8.0; } w.upgrades?._refreshVisual?.(k); } }
    k.owPickupFlash = { type, t: 1.5 };
  }
  update(dt, time) {
    this.time = time; const w = this.world; const player = w.player;
    for (const a of this.airdrops) {
      if (a.active) {
        a.mesh.visible = true; a.beam.visible = true; a.mesh.position.y = a.baseY + Math.sin(time * 2.2 + a.phase) * 0.18; a.mesh.rotation.y = time * 0.5 + a.phase; a.bm.opacity = 0.18 + 0.12 * Math.sin(time * 3 + a.phase);
        for (const k of w.karts || []) { if (!k || !k.position || k.finished || k.eliminated) continue; const dx = k.position.x - a.def.x, dz = k.position.z - a.def.z; if (dx * dx + dz * dz <= 16 && Math.abs(k.position.y - a.baseY) < 5) { this._applyBuff(k, a.def.type); w.upgrades?.addScrap?.(k, 15, 'airdrop'); a.active = false; a.timer = Number(a.def.respawnS) || 30; this.stats.airdropPicks += 1; this.stats.byType[a.def.type] = (this.stats.byType[a.def.type] || 0) + 1; if (!k.isLocalPlayer) this.stats.aiAirdrops += 1; bus.emit('openworld:airdrop', { kart: k, type: a.def.type, x: a.def.x, z: a.def.z }); break; } }
      } else { a.mesh.visible = false; a.beam.visible = false; a.timer -= dt; if (a.timer <= 0) { a.active = true; a.timer = 0; } }
    }
    for (const k of w.karts || []) { if (!k?.position || k.finished) continue; for (const key of ['shield', 'nitro', 'weaponBuff', 'armorDr']) { if (k.owBuffs?.[key] > 0) k.owBuffs[key] = Math.max(0, k.owBuffs[key] - dt); } if (k.owPickupFlash) { k.owPickupFlash.t -= dt; if (k.owPickupFlash.t <= 0) k.owPickupFlash = null; } if (k.owBerserkNitro > 0) k.owBerserkNitro = Math.max(0, k.owBerserkNitro - dt); if (k.nitroTimer > 0) k.nitroTimer = Math.max(0, k.nitroTimer - dt); }
    this._updateLock(dt, player);
  }
  _updateLock(dt, player) {
    if (!player || !player.position || player.finished) { this.lock.hasTarget = false; this.lock.target = null; this.lock.progress = 0; this.lock.locked = false; return; }
    const hasWeapon = player.item === 'missile_pod' || player.deathWeaponId === 'missile_pod' || player.item === 'homing_round';
    let target = null;
    if (hasWeapon) {
      const fx = Math.sin(player.heading || 0), fz = Math.cos(player.heading || 0); let best = Infinity;
      for (const k of this.world.karts || []) { if (!k || k === player || !k.position || k.finished || k.eliminated) continue; const dx = k.position.x - player.position.x, dz = k.position.z - player.position.z, dy = k.position.y - player.position.y; const d = Math.hypot(dx, dz); if (d <= 0.1 || d > 130 || Math.abs(dy) > 25) continue; const dot = (dx * fx + dz * fz) / d; if (dot < Math.cos(25 * Math.PI / 180)) continue; if (d < best) { best = d; target = k; } }
    }
    if (target) {
      if (this.lock.target === target) this.lock.progress = Math.min(1, this.lock.progress + dt / 0.8); else { this.lock.target = target; this.lock.progress = Math.min(1, dt / 0.8); this._beepTimer = 0; }
      this._lostTimer = 0; this.lock.hasTarget = true; this.lock.dist = Math.hypot(target.position.x - player.position.x, target.position.z - player.position.z); this.lock.name = target.character?.name || target.name || '目标';
      const wasLocked = this.lock.locked; this.lock.locked = this.lock.progress >= 1;
      if (this.lock.locked) { this._beepTimer += dt; if (this._beepTimer >= 0.5) { this._beepTimer -= 0.5; this.stats.lockBeeps += 1; bus.emit('openworld:lockBeep', { progress: 1 }); } } else if (this.lock.progress > 0.15) { this._beepTimer += dt; if (this._beepTimer >= 0.25) { this._beepTimer -= 0.25; this.stats.lockBeeps += 1; bus.emit('openworld:lockBeep', { progress: this.lock.progress }); } }
      if (!wasLocked && this.lock.locked) bus.emit('openworld:locked', { target }); return;
    }
    this._lostTimer += dt; if (this._lostTimer > 0.2) { this.lock.hasTarget = false; this.lock.target = null; this.lock.progress = 0; this.lock.locked = false; }
  }
  getLockInfo() { return this.lock; }
  dispose() { for (const u of this._unsubs || []) { try { if (typeof u === 'function') u(); else u?.dispose?.(); } catch (error) { console.warn('[openworld] unsub', error?.message || error); } } this.world.scene.remove(this.group); this.airdropGeo.dispose(); this.beamGeo.dispose(); for (const a of this.airdrops) { a.mat.dispose(); a.bm.dispose(); } }
}
