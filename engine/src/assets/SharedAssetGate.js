// SharedAssetGate — Wave 3 zero-copy /shared-assets consumption gate.
// The bundled tools/dev-server.mjs injects `window.__ftSharedAssetsMounted = true` ONLY when
// ../SharedAssets is actually mounted. A plain static server (or Studio) has no marker, so the
// game skips every /shared-assets request before boot (0 requests / 0 404 / 0 console error).
// Explicit switches ?shared=off and window.__ftSharedAssetsDisabled=true always win.
export const SHARED_ASSET_ROOT = '/shared-assets';

export function sharedAssetsEnabled() {
  try {
    if (typeof window !== 'undefined') {
      if (window.__ftSharedAssetsDisabled === true) return false;
      // Legacy Wave 2 fallback switch: disabling canon assets also disables the other /shared-assets probes.
      if (window.__ftCanonVehiclesDisabled === true) return false;
      const search = new URLSearchParams(window.location.search || '');
      if (search.get('shared') === 'off' || search.get('sharedAssets') === '0') return false;
      return window.__ftSharedAssetsMounted === true;
    }
  } catch (error) {
    console.warn('[shared-assets] switch check failed', error instanceof Error ? error.message : String(error));
  }
  return false;
}

export function sharedAssetUrl(relPath) {
  const clean = String(relPath || '').replace(/^\/+/, '');
  return `${SHARED_ASSET_ROOT}/${clean}`;
}

export function isSharedPath(url) {
  try { return new URL(String(url), typeof location !== 'undefined' ? location.href : 'http://localhost/').pathname.startsWith(`${SHARED_ASSET_ROOT}/`); }
  catch (error) { return false; }
}
