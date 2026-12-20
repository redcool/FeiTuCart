// Decision 101 Wave 3 probes: wasteland theme, Synty HUD, industrial decor, weapon mounts/projectiles.
import { getSyntyHudState } from '../ui/SyntyHudTheme.js';
import { getCanyonDecorState } from '../world/CanyonDecor.js';
import { weaponCatalog, WEAPONS } from '../weapons/WeaponsCatalog.js';
import { getCanonAssetState } from '../vehicles/CanonVehicleAssets.js';
import { getWeaponAssetState } from '../weapons/WeaponAssetLibrary.js';
import { getHoudiniLandmarkState } from '../world/HoudiniLandmarks.js';

export function createWave3Probes({ getWorld, getMenu, getRenderer } = {}) {
  const worldOf = () => (typeof getWorld === 'function' ? getWorld() : null);
  const canvasText = () => {
    try { return (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2200); }
    catch (error) { return ''; }
  };
  return {
    wave3State: () => {
      const world = worldOf();
      const weapons = world?.weapons;
      const mountList = weapons && typeof weapons.describe === 'function' ? weapons.describe() : null;
      const mounts = mountList?.mounts || [];
      return {
        theme: world?.track ? { name: world.track.name, themeName: world.track.themeName || null, state: world.track.themeState || null } : null,
        decor: world?.decor?.describe?.() || null,
        decorAssets: getCanyonDecorState(),
        houdini: world?.houdini?.describe?.() || null,
        houdiniAssets: getHoudiniLandmarkState(),
        weaponAssets: getWeaponAssetState(),
        weaponModelSummary: { glb: mounts.filter((m) => m.model === 'glb').length, procedural: mounts.filter((m) => m.model === 'procedural').length, lod: typeof weapons?.weaponLod === 'function' ? weapons.weaponLod() : null },
        hud: getSyntyHudState(),
        htmlClass: typeof document !== 'undefined' ? document.documentElement.className : '',
        bodyClass: typeof document !== 'undefined' ? document.body.className : '',
        weapons: mountList,
        catalog: weaponCatalog(),
        canonAssets: getCanonAssetState(),
        menu: typeof getMenu === 'function' ? getMenu()?.settings ?? null : null,
        renderer: getRenderer?.() ? { toneMapping: getRenderer().toneMapping, exposure: getRenderer().toneMappingExposure } : null,
        uiText: canvasText(),
      };
    },
    weaponState: () => {
      const world = worldOf();
      const weapons = world?.weapons;
      if (!weapons) return null;
      const cards = (world.players || []).map((k) => ({ slot: k.playerSlot, ...weapons.describeKart(k), carried: k.coreCarrier || false, itemCount: k.itemCount ?? 0, armorHp: k.combat?.armorHp ?? null, armorMax: k.combat?.armorMax ?? null }));
      return { mounts: cards, projectiles: weapons.projectiles?.describe?.() || null, activeKarts: [...weapons.mounts.keys()].length, lod: typeof weapons.weaponLod === 'function' ? weapons.weaponLod() : null, assetState: getWeaponAssetState() };
    },
    weaponCatalogProbe: () => ({ weapons: WEAPONS.map((w) => ({ id: w.id, code: w.code, nameZh: w.nameZh, socket: w.socket, icon: w.icon })), count: WEAPONS.length }),
    wave4State: () => {
      const world = worldOf();
      const w4 = world?.wave4;
      return w4 && typeof w4.describe === 'function' ? w4.describe() : null;
    },
    hudThemeProbe: () => {
      const w = worldOf();
      const itemWrap = typeof document !== 'undefined' ? document.querySelector('.hud-item') : null;
      const itemName = typeof document !== 'undefined' ? document.querySelector('.item-name') : null;
      return {
        synty: getSyntyHudState(), htmlClass: typeof document !== 'undefined' ? document.documentElement.className : '',
        itemName: itemName?.textContent || '', itemVisible: itemWrap ? itemWrap.style.display !== 'none' : null,
        itemIcon: typeof document !== 'undefined' ? document.querySelector('.item-img')?.getAttribute('src')?.slice(0, 100) || '' : '',
        combatText: typeof document !== 'undefined' ? document.querySelector('.hud-combat')?.innerText?.replace(/\s+/g, ' ') || '' : '',
        modeText: typeof document !== 'undefined' ? document.querySelector('.hud-mode')?.innerText?.replace(/\s+/g, ' ') || '' : '',
        decor: w?.decor?.describe?.() || null,
      };
    },
  };
}
