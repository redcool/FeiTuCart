// Wave 10: zero-copy Cycles Lowpoly 2D icons/cards from /shared-assets/art-2d/FeiTuCart/.
// No shared mount / ?shared=off => no request; manifest/images missing => safe fallback with console.warn.
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const ART_ROOT = 'art-2d/FeiTuCart/';
export const ART2D_ICON_KEYS = Object.freeze([
  'wpn_twin_mg', 'wpn_cannon_75mm', 'wpn_missile_pod', 'wpn_ram_shield', 'wpn_chainsaw_blade', 'wpn_flamethrower',
  'item_scrap_crate', 'item_nitro_can', 'item_repair_kit', 'item_mine_drop', 'item_armor_plate', 'item_emp_core',
]);
export const ART2D_CARD_KEYS = Object.freeze(['veh_01_card', 'veh_04_card', 'veh_07_card', 'veh_10_card']);
export const ART2D_ICON_ALIASES = Object.freeze({
  machinegun: 'wpn_twin_mg', cannon: 'wpn_cannon_75mm', missile_pod: 'wpn_missile_pod', ram_shield: 'wpn_ram_shield',
  chainsaw: 'wpn_chainsaw_blade', flamethrower: 'wpn_flamethrower', emp: 'item_emp_core', mine: 'item_mine_drop',
  tar_barrel: 'item_scrap_crate', shotgun: 'wpn_twin_mg', grapple: 'item_repair_kit', emergency_armor: 'item_armor_plate',
  booster_canister: 'item_nitro_can', booster_trio: 'item_nitro_can', bomb_box: 'item_mine_drop',
  piercing_round: 'wpn_cannon_75mm', homing_round: 'wpn_missile_pod', reactor_shield: 'wpn_ram_shield',
  emp_burst: 'item_emp_core', cruise_missile: 'wpn_missile_pod', scrap: 'item_scrap_crate', armor: 'item_armor_plate',
  weapon: 'item_repair_kit', repair: 'item_repair_kit', boost: 'item_nitro_can', nitro: 'item_nitro_can',
});
export const ART2D_CARD_BY_CODE = Object.freeze({ 'VEH-01': 'veh_01_card', 'VEH-04': 'veh_04_card', 'VEH-07': 'veh_07_card', 'VEH-10': 'veh_10_card' });

let ready = false;
let prepared = null;
let state = { checked: false, ready: false, reason: 'not-prepared', manifestIcons: 0, manifestCards: 0, loaded: [], failed: [] };
const listeners = new Set();

function preloadImage(url) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') { resolve(false); return; }
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

function notify() {
  for (const listener of listeners) {
    try { listener(getArt2dState()); } catch (error) { console.warn('[art-2d] ready listener failed', error?.message || error); }
  }
}

export async function prepareArt2d() {
  if (prepared) return prepared;
  prepared = (async () => {
    if (!sharedAssetsEnabled()) {
      ready = false;
      state = { checked: true, ready: false, reason: 'shared-assets-disabled', manifestIcons: 0, manifestCards: 0, loaded: [], failed: [] };
      notify(); return getArt2dState();
    }
    try {
      const response = await fetch(sharedAssetUrl(`${ART_ROOT}manifest.json`), { cache: 'no-store' });
      if (!response.ok) throw new Error(`manifest HTTP ${response.status}`);
      const manifest = await response.json();
      if (!manifest || !Array.isArray(manifest.icons) || !Array.isArray(manifest.cards) || manifest.icons.length !== 12 || manifest.cards.length !== 4) {
        throw new Error('invalid art-2d manifest (expect 12 icons + 4 cards)');
      }
      const entries = [
        ...manifest.icons.map((item) => ({ key: item.key, rel: item.relPath || `icons/${item.key}.png` })),
        ...manifest.cards.map((item) => ({ key: item.key, rel: item.relPath || `cards/${item.key}.png` })),
      ];
      const known = new Set([...ART2D_ICON_KEYS, ...ART2D_CARD_KEYS]);
      if (entries.length !== 16 || entries.some((entry) => !known.has(entry.key))) throw new Error('art-2d manifest keys mismatch');
      const loaded = [];
      const failed = [];
      await Promise.all(entries.map(async (entry) => {
        const ok = await preloadImage(sharedAssetUrl(`${ART_ROOT}${entry.rel}`));
        if (ok) loaded.push(entry.key); else failed.push(entry.key);
      }));
      ready = loaded.length === 16 && failed.length === 0;
      state = {
        checked: true, ready, reason: ready ? 'ok' : 'images-unavailable',
        manifestIcons: manifest.icons.length, manifestCards: manifest.cards.length, loaded, failed,
      };
    } catch (error) {
      ready = false;
      state = { checked: true, ready: false, reason: String(error?.message || error), manifestIcons: 0, manifestCards: 0, loaded: [], failed: [] };
      console.warn('[art-2d] unavailable, using wasteland fallback:', state.reason);
    }
    notify();
    return getArt2dState();
  })();
  return prepared;
}

export function onArt2dReady(listener) {
  if (typeof listener !== 'function') return () => {};
  listeners.add(listener);
  if (state.checked) {
    try { listener(getArt2dState()); } catch (error) { console.warn('[art-2d] ready listener failed', error?.message || error); }
  }
  return () => listeners.delete(listener);
}

export function art2dReady() { return ready; }
export function getArt2dState() { return { ...state, ready, loaded: [...state.loaded], failed: [...state.failed] }; }

export function art2dUrl(id) {
  if (!ready || !id) return null;
  const raw = String(id).replace(/^feitucart\//, '').replace(/^art-2d\/FeiTuCart\//, '').replace(/^\/+/, '');
  const bare = raw.replace(/^icons\//, '').replace(/^cards\//, '').replace(/\.png$/i, '');
  const iconKey = ART2D_ICON_ALIASES[bare] || ART2D_ICON_ALIASES[raw] || bare;
  if (ART2D_ICON_KEYS.includes(iconKey)) return sharedAssetUrl(`${ART_ROOT}icons/${iconKey}.png`);
  const cardKey = ART2D_CARD_BY_CODE[bare] || ART2D_CARD_BY_CODE[raw] || bare;
  if (ART2D_CARD_KEYS.includes(cardKey)) return sharedAssetUrl(`${ART_ROOT}cards/${cardKey}.png`);
  return null;
}

export function art2dIconUrl(id) { return art2dUrl(id); }
export function art2dCardUrl(codeOrKey) {
  if (!ready || !codeOrKey) return null;
  const key = ART2D_CARD_BY_CODE[codeOrKey] || ART2D_CARD_BY_CODE[String(codeOrKey).toUpperCase()] || codeOrKey;
  return ART2D_CARD_KEYS.includes(key) ? sharedAssetUrl(`${ART_ROOT}cards/${key}.png`) : null;
}

export function resetArt2dForTests() {
  ready = false;
  prepared = null;
  state = { checked: false, ready: false, reason: 'not-prepared', manifestIcons: 0, manifestCards: 0, loaded: [], failed: [] };
}
