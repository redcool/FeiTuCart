// Decision 115 Wave 7 — zero-copy FTEngine OneSecondFpsMeter bridge + compact 1s FPS HUD (min/avg/max ms).
// Mounted + shared-enabled => dynamic import('/ft-engine/profiler/OneSecondFpsMeter.js'); otherwise a tiny local
// equivalent meter (no FTEngine source copied). Four fallback paths perform zero /ft-engine requests.
import { sharedAssetsEnabled } from '../assets/SharedAssetGate.js';

function createLightweightMeter({ windowMs = 1000, onReport = null } = {}) {
  const interval = Math.max(250, Number(windowMs) || 1000);
  let winStart = 0, prevTs = 0, frames = 0, sum = 0, min = Infinity, max = 0;
  let lastReport = { ready: false, fps: 0, framesInWindow: 0, windowElapsedMs: 0, frameMinMs: 0, frameAvgMs: 0, frameMaxMs: 0 };
  const reset = (ts) => { winStart = ts; prevTs = ts; frames = 0; sum = 0; min = Infinity; max = 0; };
  const tick = (nowTs) => {
    if (winStart === 0) { reset(nowTs); return null; }
    const dt = Math.max(0.01, nowTs - prevTs); prevTs = nowTs; frames += 1; sum += dt; if (dt < min) min = dt; if (dt > max) max = dt;
    const elapsed = nowTs - winStart; if (elapsed < interval) return null;
    lastReport = { ready: true, fps: +((frames * 1000) / Math.max(1, elapsed)).toFixed(1), framesInWindow: frames, windowElapsedMs: +elapsed.toFixed(1), frameMinMs: +(min === Infinity ? 0 : min).toFixed(2), frameAvgMs: +(sum / Math.max(1, frames)).toFixed(2), frameMaxMs: +max.toFixed(2) };
    reset(nowTs); onReport?.(lastReport); return lastReport;
  };
  return { tick, reset, get lastReport() { return lastReport; } };
}

export function createFtFpsMeterBridge({ windowMs = 1000 } = {}) {
  const mounted = typeof window !== 'undefined' && window.__ftEngineMounted === true && sharedAssetsEnabled();
  let meter = createLightweightMeter({ windowMs });
  let mode = mounted ? 'ft-engine-loading' : 'lightweight-fallback';
  let lastReport = meter.lastReport;
  const el = typeof document !== 'undefined' ? document.createElement('div') : null;
  if (el) {
    el.id = 'ft-fps-hud'; el.setAttribute('data-ft-fps', '1');
    el.style.cssText = 'position:fixed;left:50%;bottom:2px;transform:translateX(-50%);padding:1px 7px;border-radius:6px;background:rgba(12,10,9,.58);color:#f4e8d0;font:600 10px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.2px;z-index:4;pointer-events:none;white-space:nowrap;';
    el.textContent = 'FPS -- · --/--/-- ms';
    document.body.appendChild(el);
  }
  if (mounted) {
    import('/ft-engine/profiler/OneSecondFpsMeter.js').then((mod) => {
      if (typeof mod?.createOneSecondFpsMeter !== 'function') return;
      meter = mod.createOneSecondFpsMeter({ windowMs });
      mode = 'ft-engine'; lastReport = meter.lastReport;
    }).catch(() => { if (mode === 'ft-engine-loading') mode = 'lightweight-fallback'; });
  }
  const api = {
    kind: 'ft-fps-meter',
    tick(nowMs) {
      const t = Number.isFinite(nowMs) ? nowMs : performance.now();
      const report = meter.tick(t);
      if (report) lastReport = report;
      if (el && lastReport?.ready) el.textContent = `FPS ${Number(lastReport.fps).toFixed(1)} · ${Number(lastReport.frameAvgMs).toFixed(1)}ms (${Number(lastReport.frameMinMs).toFixed(1)}–${Number(lastReport.frameMaxMs).toFixed(1)})`;
      return lastReport;
    },
    describe() {
      const r = lastReport || {};
      const rect = el?.getBoundingClientRect?.();
      return {
        kind: 'ft-fps-meter', mode, mounted, enabled: sharedAssetsEnabled(), windowMs: 1000, ready: !!r.ready,
        fps: r.fps || 0, framesInWindow: r.framesInWindow || 0, frameMinMs: r.frameMinMs || 0, frameAvgMs: r.frameAvgMs || 0, frameMaxMs: r.frameMaxMs || 0,
        windowElapsedMs: r.windowElapsedMs || 0, report: { ...r },
        hud: { id: 'ft-fps-hud', visible: !!el && el.isConnected !== false && rect ? rect.width > 0 && rect.height > 0 : false, text: el?.textContent || '', rect: rect ? { x: +rect.x.toFixed(1), y: +rect.y.toFixed(1), w: +rect.width.toFixed(1), h: +rect.height.toFixed(1) } : null },
        api: 'FTEngine/profiler/OneSecondFpsMeter createOneSecondFpsMeter',
      };
    },
    dispose() { if (el?.parentNode) el.parentNode.removeChild(el); },
  };
  if (typeof window !== 'undefined') window.__ftFpsMeterBridge = api;
  return api;
}
