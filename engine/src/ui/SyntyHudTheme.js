// SyntyHudTheme — Wave 3 zero-copy Synty Apocalypse HUD probe + metal UI activation.
// Explicit switch (?shared=off / window.__ftSharedAssetsDisabled) skips every /shared-assets request.
import { sharedAssetsEnabled, sharedAssetUrl } from '../assets/SharedAssetGate.js';

const HUD_ROOT = 'ui/synty-apocalypse-hud/';
let available = false;
let prepared = null;
let state = { checked: false, available: false, reason: 'not-prepared', loaded: [], failed: [] };

const PRELOAD = [
  'frames/SPR_Apocalypse_Box_Metal01.png',
  'frames/SPR_Apocalypse_Box_Rusty01.png',
  'frames/SPR_Apocalypse_Box_MetalWiresLrg01.png',
  'bars/SPR_Apocalypse_Bar_MetalRusty01.png',
  'bars/SPR_Apocalypse_Bar_Metal01.png',
  'bars/SPR_HUD_LoadingRing.png',
  'buttons/SPR_Apocalypse_Box_RustyMed01.png',
  'buttons/SPR_Apocalypse_Box_RustyMed02.png',
  'slots/SPR_Apocalypse_Box_RustyNode02.png',
  'slots/SPR_Apocalypse_Box_RustyNode03.png',
  'slots/SPR_HUD_InactiveItem.png',
  'icons/ICON_SM_Wep_AssaultRifle_01.png',
];

function preloadImage(url) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') { resolve(false); return; }
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

export async function prepareSyntyHud() {
  if (prepared) return prepared;
  prepared = (async () => {
    if (!sharedAssetsEnabled()) {
      state = { checked: true, available: false, reason: 'shared-assets-disabled', loaded: [], failed: [] };
      return getSyntyHudState();
    }
    try {
      const response = await fetch(sharedAssetUrl(`${HUD_ROOT}manifest.json`), { cache: 'no-store' });
      if (!response.ok) throw new Error(`manifest HTTP ${response.status}`);
      const manifest = await response.json();
      if (!manifest || !Array.isArray(manifest.items)) throw new Error('invalid manifest');
      const loaded = [];
      const failed = [];
      await Promise.all(PRELOAD.map(async (rel) => {
        const ok = await preloadImage(sharedAssetUrl(`${HUD_ROOT}${rel}`));
        if (ok) loaded.push(rel); else failed.push(rel);
      }));
      available = loaded.length >= 4;
      state = { checked: true, available, reason: available ? 'ok' : 'images-unavailable', manifestItems: manifest.items.length, loaded, failed };
    } catch (error) {
      available = false;
      state = { checked: true, available: false, reason: String(error?.message || error), loaded: [], failed: [] };
      console.warn('[synty-hud] unavailable, using wasteland CSS fallback:', state.reason);
    }
    applyHudClass();
    return getSyntyHudState();
  })();
  return prepared;
}

function applyHudClass() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root) root.classList.toggle('synty-ui', available);
  if (document.body) document.body.classList.toggle('synty-ui', available);
}

export function syntyHudAvailable() { return available; }
export function getSyntyHudState() { return { ...state, available, loaded: [...state.loaded], failed: [...state.failed] }; }
export function syntyHudIconUrl(file) { return file && available ? sharedAssetUrl(`${HUD_ROOT}icons/${file}`) : null; }
export function syntyHudRelUrl(rel) { return available ? sharedAssetUrl(`${HUD_ROOT}${String(rel || '').replace(/^\/+/, '')}`) : null; }
export function resetSyntyHudForTests() { available = false; prepared = null; state = { checked: false, available: false, reason: 'not-prepared', loaded: [], failed: [] }; }
