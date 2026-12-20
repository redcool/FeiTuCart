// DeathRaceWeaponSystem — Wave 3: mounts a 3D heavy weapon on Socket_H1~H4 on pickup,
// animates the 0.25s deploy pop, and fires the 12 wasteland deathrace weapons.
import * as THREE from 'three';
import { weaponForItem, WEAPON_BY_ID, weaponCatalog } from './WeaponsCatalog.js';
import { createWeaponVisual } from './WeaponMountVisuals.js';
import { WeaponProjectiles } from './WeaponProjectiles.js';
import { bus } from '../events.js';

const POP_TIME = 0.25;
const _v = new THREE.Vector3(), _f = new THREE.Vector3();

function forwardOf(kart, out) {
  const h = Number(kart?.heading) || 0;
  return out.set(Math.sin(h), 0, Math.cos(h));
}
function easeOutBack(x) { const c1 = 1.9, c3 = c1 + 1; return x >= 1 ? 1 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }

export class DeathRaceWeaponSystem {
  constructor({ scene, karts = [], players = [], track = null, items = null, effects = null, upgrades = null } = {}) {
    this.scene = scene; this.karts = karts; this.players = players; this.track = track; this.items = items; this.effects = effects; this.upgrades = upgrades;
    this.mounts = new Map();
    this.time = 0;
    if (items) items.weaponSystem = this;
    this.projectiles = new WeaponProjectiles({ scene, karts, players, track, effects, items });
    for (const k of karts) {
      if (!k) continue;
      k.deathShieldTimer = 0; k.chainsawTimer = 0; k.flameTimer = 0; k.deathWeaponFire = 0; k.deathWeaponRecoil = 0; k.deathWeaponHold = 0;
      k.deathWeaponId = null;
    }
  }

  activeIdFor(kart) {
    if (!kart) return null;
    if ((kart.deathShieldTimer || 0) > 0) return 'ram_shield';
    if ((kart.chainsawTimer || 0) > 0) return 'chainsaw';
    if ((kart.flameTimer || 0) > 0) return 'flamethrower';
    if ((kart.deathWeaponHold || 0) > 0 && kart.deathWeaponId) return kart.deathWeaponId;
    return weaponForItem(kart.item)?.id || null;
  }

  // Decision 103 Wave 3.1: dense fields (4P split / 32-car) use the commercial weapon LOD1; 1P uses LOD0.
  weaponLod() {
    return (this.players?.length || 0) > 1 || (this.karts?.length || 0) >= 16 ? 1 : 0;
  }

  _makeVisual(kart, weaponId, socketNode, mirrorX) {
    const visual = createWeaponVisual(weaponId, { lod: this.weaponLod() });
    if (!visual) return null;
    let target = null;
    if (socketNode) {
      socketNode.add(visual.root); target = socketNode;
      const def = WEAPON_BY_ID[weaponId];
      // H1 roof weapons sit slightly to the right of the chase-view centre so they never hide the road/target.
      if (!mirrorX && def?.socket === 'H1') {
        if (visual.commercial) visual.root.position.set(0.42, -0.12, 0.02);
        else visual.root.position.set(weaponId === 'emergency_armor' ? 0.34 : 0.54, -0.24, -0.04);
      }
    }
    else if (kart.model?.root) {
      const def = WEAPON_BY_ID[weaponId];
      const pos = def?.fallbackPos || [0, 1.35, 0];
      visual.root.position.set(mirrorX ? -pos[0] : pos[0], pos[1], pos[2]);
      kart.model.root.add(visual.root); target = kart.model.root;
    }
    if (!target) return null;
    if (mirrorX && socketNode) visual.root.position.x = -2 * ((socketNode.position.x || 1) + 0.18);
    return { visual, socketNode: target };
  }

  _createMount(kart, weaponId) {
    const def = WEAPON_BY_ID[weaponId];
    const rig = kart.model?.canonRig;
    const visuals = [];
    if (rig && typeof rig.socketNodes === 'function') {
      const nodes = rig.socketNodes(def?.socket || 'H1');
      for (const node of nodes) {
        const v = this._makeVisual(kart, weaponId, node, false); if (v) visuals.push(v);
        if (weaponId === 'chainsaw') { const vl = this._makeVisual(kart, weaponId, node, true); if (vl) visuals.push(vl); }
      }
    }
    if (!visuals.length) {
      const v = this._makeVisual(kart, weaponId, null, false); if (v) visuals.push(v);
      if (weaponId === 'chainsaw') { const vl = this._makeVisual(kart, weaponId, null, true); if (vl) visuals.push(vl); }
    }
    if (!visuals.length) return null;
    const commercial = visuals.find((v) => v.visual.commercial);
    return { id: weaponId, visuals, pop: 0, shown: true, created: this.time, model: commercial ? 'glb' : 'procedural', modelName: commercial?.visual.modelName || null, lod: commercial?.visual.lod ?? null };
  }

  _removeMount(kart) {
    const mount = this.mounts.get(kart);
    if (!mount) return;
    for (const entry of mount.visuals) entry.visual.root.parent?.remove(entry.visual.root);
    this.mounts.delete(kart);
  }

  _muzzleBurst(kart, kind = 'sparks', intensity = 0.8) {
    if (!this.effects?.burst) return;
    forwardOf(kart, _f);
    _v.copy(kart.position).addScaledVector(_f, 2.2); _v.y += 1.35;
    this.effects.burst(kind === 'cannon' ? 'smoke' : 'sparks', _v, { intensity });
  }

  fire(kart, itemId) {
    if (!kart) return false;
    const id = weaponForItem(itemId)?.id; if (!id) return false;
    kart.deathWeaponFire = 0.26; kart.deathWeaponRecoil = 1; kart.deathWeaponId = id;
    // Keep the mounted model visible briefly after firing so recoil/spin/muzzle animation reads clearly.
    const hold = id === 'missile_pod' ? 1.25 : id === 'cannon' ? 0.95 : id === 'emergency_armor' ? 0.85 : id === 'emp' || id === 'tar_barrel' ? 0.7 : id === 'machinegun' ? 0.62 : 0.55;
    kart.deathWeaponHold = Math.max(kart.deathWeaponHold || 0, hold);
    const def = WEAPON_BY_ID[id];
    if (kart.item == null) kart.item = itemId;
    let used = true;
    switch (id) {
      case 'machinegun': used = this.projectiles.fireMachinegun(kart); this._muzzleBurst(kart, 'sparks', 0.6); break;
      case 'cannon': used = this.projectiles.fireCannon(kart); this._muzzleBurst(kart, 'cannon', 1.0); break;
      case 'missile_pod': used = this.projectiles.fireMissiles(kart, 2); this._muzzleBurst(kart, 'smoke', 0.9); break;
      case 'ram_shield':
        kart.deathShieldTimer = 3.0; kart.applyBoost?.(2.2, 1.15, 'ramShield');
        forwardOf(kart, _f); _v.copy(kart.position).addScaledVector(_f, 2.4); _v.y += 0.8;
        this.effects?.burst?.('sparks', _v, { intensity: 1.2 }); break;
      case 'chainsaw': kart.chainsawTimer = 3.2; kart.chainsawTick = 0; this.effects?.burst?.('sparks', kart.position, { intensity: 0.8 }); break;
      case 'flamethrower': kart.flameTimer = 2.4; kart.flameTick = 0; kart.applyBoost?.(2.4, 1.12, 'flameJet'); break;
      case 'shotgun': used = this.projectiles.fireShotgun(kart); this._muzzleBurst(kart, 'sparks', 0.9); break;
      case 'tar_barrel': used = this.projectiles.fireTarBarrel(kart); break;
      case 'grapple': used = true; this.projectiles.fireGrapple(kart); this._muzzleBurst(kart, 'sparks', 0.7); break;
      case 'emergency_armor':
        if (kart.combat) kart.combat.armorHp = kart.combat.armorMax;
        kart.startReactorShield?.(2.0);
        this.effects?.burst?.('sparks', kart.position, { intensity: 1.0 }); break;
      case 'emp': used = true; this.items?._empBurst?.(kart); break;
      case 'mine': used = true; this.items?._spawnBombBox?.(kart); break;
      default: used = true;
    }
    bus.emit('weapon:fire', { kart, itemId, weaponId: id, used: !!used });
    return used;
  }

  _sideHit(kart, kind) {
    const h = Number(kart.heading) || 0, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
    const range = typeof kart.weaponRangeFactor === 'function' ? Number(kart.weaponRangeFactor()) || 1 : 1;
    for (const target of this.karts) {
      if (!target || target === kart || target.eliminated || target.finished || !target.position) continue;
      const dx = target.position.x - kart.position.x, dz = target.position.z - kart.position.z;
      const sf = dx * fx + dz * fz, sl = dx * rx + dz * rz;
      if (kind === 'chainsaw') {
        if (Math.abs(sl) > 2.75 * range || Math.abs(sf) > 2.5) continue;
        this.projectiles._hit(target, kart, 24, 'chainsaw', false);
        target.hitFreezeTimer = Math.max(target.hitFreezeTimer || 0, 0.09);
        this.effects?.burst?.('sparks', target.position, { intensity: 1.0 });
      } else if (kind === 'flame') {
        if (sf > -1.0 || sf < -6.5 * range || Math.abs(sl) > 2.1 + Math.abs(sf) * 0.16) continue;
        this.projectiles._hit(target, kart, 9, 'flamethrower', false);
        target.slowTimer = Math.max(target.slowTimer || 0, 0.35);
        this.effects?.burst?.('smoke', target.position, { intensity: 0.35 });
      } else if (kind === 'shield') {
        if (sf < 0.2 || sf > 3.2 * range || Math.abs(sl) > 1.7) continue;
        this.projectiles._hit(target, kart, 18, 'ram', true);
        this.effects?.burst?.('sparks', target.position, { intensity: 1.1 });
      }
    }
  }

  update(dt, world = null) {
    const d = Math.min(0.1, Math.max(0, Number(dt) || 0));
    this.time += d;
    for (const kart of this.karts) {
      if (!kart) continue;
      if ((kart.deathShieldTimer || 0) > 0) kart.deathShieldTimer = Math.max(0, kart.deathShieldTimer - d);
      if ((kart.chainsawTimer || 0) > 0) kart.chainsawTimer = Math.max(0, kart.chainsawTimer - d);
      if ((kart.flameTimer || 0) > 0) kart.flameTimer = Math.max(0, kart.flameTimer - d);
      if ((kart.deathWeaponFire || 0) > 0) kart.deathWeaponFire = Math.max(0, kart.deathWeaponFire - d);
      if ((kart.deathWeaponHold || 0) > 0) kart.deathWeaponHold = Math.max(0, kart.deathWeaponHold - d);
      if ((kart.deathWeaponRecoil || 0) > 0) kart.deathWeaponRecoil = Math.max(0, kart.deathWeaponRecoil - d * 5);
      // periodic area weapon ticks
      if ((kart.chainsawTimer || 0) > 0) {
        kart.chainsawTick = (kart.chainsawTick || 0) - d;
        if (kart.chainsawTick <= 0) { kart.chainsawTick = 0.32; this._sideHit(kart, 'chainsaw'); }
      }
      if ((kart.flameTimer || 0) > 0) {
        kart.flameTick = (kart.flameTick || 0) - d;
        if (kart.flameTick <= 0) { kart.flameTick = 0.2; this._sideHit(kart, 'flame'); }
      }
      if ((kart.deathShieldTimer || 0) > 0) {
        kart.shieldRamTick = (kart.shieldRamTick || 0) - d;
        if (kart.shieldRamTick <= 0) { kart.shieldRamTick = 0.45; this._sideHit(kart, 'shield'); }
      }
      const wantId = this.activeIdFor(kart);
      const mount = this.mounts.get(kart);
      if (mount && mount.id !== wantId) this._removeMount(kart);
      if (wantId) {
        const existing = this.mounts.get(kart);
        if (!existing) {
          const created = this._createMount(kart, wantId);
          if (created) { this.mounts.set(kart, created); kart.deathWeaponId = wantId; }
        } else {
          existing.pop = Math.min(1, existing.pop + d / POP_TIME);
          existing.model = existing.visuals.some((v) => v.visual.commercial) ? 'glb' : 'procedural';
          existing.modelName = existing.visuals.find((v) => v.visual.commercial)?.visual.modelName || null;
          existing.lod = existing.visuals.find((v) => v.visual.commercial)?.visual.lod ?? null;
          const pop = easeOutBack(existing.pop);
          const firing = (kart.deathWeaponFire || 0) > 0;
          const active = (kart.deathShieldTimer || 0) > 0 || (kart.chainsawTimer || 0) > 0 || (kart.flameTimer || 0) > 0 || kart.item != null || (kart.deathWeaponHold || 0) > 0;
          const spin = (wantId === 'chainsaw' || wantId === 'machinegun' || wantId === 'emp' || wantId === 'grapple')
            ? (wantId === 'chainsaw' ? 1 : firing ? 1 : 0.12) : 0;
          const flameAmt = wantId === 'flamethrower' && (kart.flameTimer || 0) > 0 ? 1 : 0;
          const glowAmt = firing ? 1 : (active ? 0.55 : 0);
          const commercialH1 = existing.visuals.some((v) => v.visual.commercial) && (wantId === 'machinegun' || wantId === 'cannon' || wantId === 'missile_pod');
          const sizeBoost = commercialH1 ? 1.3 : wantId === 'ram_shield' ? 1.0 : wantId === 'chainsaw' ? 1.18 : wantId === 'flamethrower' ? 1.16 : 1.08;
          for (const entry of existing.visuals) {
            entry.visual.root.scale.setScalar(Math.max(0.001, pop * sizeBoost));
            entry.visual.update(d, {
              spin, recoil: Math.min(1, kart.deathWeaponRecoil || 0), flame: flameAmt, glow: glowAmt,
              time: this.time,
            });
          }
        }
      }
      if (!wantId) kart.deathWeaponId = null;
    }
    this.projectiles.update(d, this.time);
    this.projectiles.updateLocks(this.players);
    if (world?.hp) { /* reserved for future world hooks */ }
  }

  describe() {
    const mounts = [];
    for (const kart of this.karts) {
      if (!kart) continue;
      const mount = this.mounts.get(kart);
      mounts.push({
        index: kart.index, slot: kart.isLocalPlayer ? kart.playerSlot : null, isLocalPlayer: !!kart.isLocalPlayer,
        item: kart.item ?? null, weaponId: mount?.id || null, weaponCode: mount ? WEAPON_BY_ID[mount.id]?.code : null,
        weaponName: mount ? WEAPON_BY_ID[mount.id]?.nameZh : null,
        sockets: mount ? [...new Set(mount.visuals.map((v) => v.socketNode?.name || 'fallback'))] : [],
        visualCount: mount ? mount.visuals.length : 0, pop: mount ? Number(mount.pop.toFixed(2)) : 0,
        model: mount?.model || 'procedural', modelName: mount?.modelName || null, lod: mount?.lod ?? null,
        timers: { shield: +(kart.deathShieldTimer || 0).toFixed(2), chainsaw: +(kart.chainsawTimer || 0).toFixed(2), flame: +(kart.flameTimer || 0).toFixed(2) },
      });
    }
    return { time: +this.time.toFixed(2), mounted: mounts.filter((m) => m.weaponId).length, mounts, catalog: weaponCatalog(), projectiles: this.projectiles.describe() };
  }

  describeKart(kart) {
    if (!kart) return null;
    const mount = this.mounts.get(kart);
    return { item: kart.item ?? null, weaponId: mount?.id || null, weaponName: mount ? WEAPON_BY_ID[mount.id]?.nameZh : null, pop: mount?.pop ?? 0, visualCount: mount?.visuals.length ?? 0, model: mount?.model || 'procedural', modelName: mount?.modelName || null, lod: mount?.lod ?? null, timers: { shield: kart.deathShieldTimer || 0, chainsaw: kart.chainsawTimer || 0, flame: kart.flameTimer || 0 } };
  }

  dispose() {
    for (const kart of this.karts) this._removeMount(kart);
    this.mounts.clear();
    this.projectiles?.dispose?.();
    if (this.items && this.items.weaponSystem === this) this.items.weaponSystem = null;
  }
}
