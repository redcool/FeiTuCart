// T-CART-20261231-002 Wave 14: Track #11 4-wheel suspension, ramp airborne launch, landing feedback (P2-26).
// FTEngine FtVehicleSuspensionSystem is attached when the mounted FT engine is present; an equivalent zero-GC
// 4-wheel spring-damper observer runs otherwise (plain/off fallback). Core kart motion stays deterministic.
import * as THREE from 'three';
import { heightAt, sampleHeightAndNormal, zoneAt, OPENWORLD_RAMPS } from './OpenWorldSandCanyonTerrain.js';
import { sharedAssetsEnabled } from '../assets/SharedAssetGate.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const WHEELS = [[-0.95, 1.45], [0.95, 1.45], [-0.95, -1.45], [0.95, -1.45]]; // FL, FR, RL, RR (local right, forward)
export function createOpenWorldSuspension({ world, scene } = {}) {
  const state = { ft: null, ftReady: false, ftPromise: null, ids: new Map(), source: 'equivalent-4wheel', frames: 0, ramps: 0, landings: 0, maxAir: 0, lastAir: 0, ringParticles: 0 };
  const stats = () => ({ source: state.source, ftReady: state.ftReady, frames: state.frames, ramps: state.ramps, landings: state.landings, maxAir: +state.maxAir.toFixed(3), lastAir: +state.lastAir.toFixed(3), vehicleCount: state.ft?.count ?? 0, totalSteps: state.ft?._totalSteps ?? 0 });
  function ensureKart(k) {
    if (!k._owSusp) k._owSusp = { compression: [0, 0, 0, 0], grounded: [1, 1, 1, 1], heave: 0, pitch: 0, roll: 0, groundedCount: 4, airMax: 0, landingShock: 0, dust: 0 };
    return k._owSusp;
  }
  function sampleTerrain(x, z, out) {
    const h = heightAt(x, z), n = sampleHeightAndNormal(x, z), zz = zoneAt(x, z);
    out.height = h; out.nx = n.nx; out.ny = n.ny; out.nz = n.nz; out.surfaceType = zz === 'red_canyon' ? 'canyon_rock' : (zz === 'salt_flat' || zz === 'dry_basin') ? 'gravel' : 'sand'; return out;
  }
  function startFtLoad() {
    if (state.ftPromise || typeof window === 'undefined') return;
    if (!window.__ftEngineMounted || !sharedAssetsEnabled()) return;
    state.ftPromise = import('/ft-engine/physics/FtVehicleSuspensionPhysics.js').then((m) => {
      const Ctor = m.FtVehicleSuspensionSystem || m.FtVehicleSuspensionPhysics;
      if (!Ctor || !world?.karts?.length) return;
      state.ft = new Ctor({ capacity: Math.max(16, world.karts.length + 4), sampleTerrain });
      for (const k of world.karts) {
        if (!k) continue; const id = state.ft.addVehicle({ mass: 1200, halfTrack: 0.95, halfWheelbase: 1.45, mountOffsetY: -0.15, restLength: 0.55, wheelRadius: 0.38, springK: 28000, damperC: 3800, antiRollK: 6500, position: [k.position.x, k.position.y, k.position.z], yaw: k.heading || 0 });
        state.ids.set(k, id); ensureKart(k);
      }
      state.ftReady = true; state.source = 'FtVehicleSuspensionSystem';
    }).catch(() => { state.ft = null; state.ftReady = false; state.source = 'equivalent-4wheel'; });
  }
  startFtLoad();
  function wheelRays(k, out) {
    const fx = Math.sin(k.heading || 0), fz = Math.cos(k.heading || 0), rx = fz, rz = -fx, px = k.position.x, py = k.position.y + 0.9, pz = k.position.z;
    for (let w = 0; w < 4; w += 1) { const ox = RX[w] * 0.95, oz = FZ[w] * 1.45; const wx = px + rx * ox + fx * oz, wz = pz + rz * ox + fz * oz; const gh = heightAt(wx, wz); const rest = 0.55 + 0.38; const comp = clamp(rest - (py - gh), 0, 0.55); const grounded = py - gh <= rest + 0.02; out[w].wx = wx; out[w].wz = wz; out[w].gh = gh; out[w].comp = grounded ? comp : 0; out[w].grounded = grounded; out[w].slip = k.owSlipAngle || 0; }
  }
  const RX = [-1, 1, -1, 1], FZ = [1, 1, -1, -1]; const _rays = Array.from({ length: 4 }, () => ({})); const _ftW = {}; const _ftS = {};
  function update(dt, worldRef, time) {
    if (!(dt > 0) || !worldRef) return; state.frames += 1;
    const wind = worldRef.openWorld?.wind;
    for (const k of worldRef.karts) {
      if (!k || !k.position || k.finished) continue;
      const os = ensureKart(k); const prevAir = !!k._owWasAir; k._owRampCd = Math.max(0, (k._owRampCd || 0) - dt);
      // Natural ramp launch: R1/R2/R3 crests. Only when grounded, fast enough and driving toward the ramp crest.
      if (!k.airborne && k._owRampCd <= 0) {
        const speed = Math.hypot(k.velocity?.x || 0, k.velocity?.z || 0);
        if (speed > 11) for (const r of OPENWORLD_RAMPS) { const dx = r.x - k.position.x, dz = r.z - k.position.z; const d = Math.hypot(dx, dz); if (d < 19 && (dx * k.velocity.x + dz * k.velocity.z) > 0) { k.airborne = true; k.airTime = 0; k._fromRamp = true; k._trick = false; k.velocity.y = clamp(10 + speed * 0.25, 12.0, 18.0); k.position.y += 0.04; k._owRampCd = 2.4; k._owAirMax = 0; os.airMax = 0; state.ramps += 1; try { k.constructor && worldRef.bus?.emit?.('kart:jump', { kart: k, ramp: r.id }); } catch { /* optional */ } break; } }
      }
      if (k.airborne) { k._owAirMax = Math.max(k._owAirMax || 0, k.position.y - heightAt(k.position.x, k.position.z)); os.airMax = k._owAirMax; if (k._owAirMax > state.maxAir) state.maxAir = k._owAirMax; k.owAirborne = true; } else k.owAirborne = (k.position.y > heightAt(k.position.x, k.position.z) + 0.6);
      // 4 wheel suspension observer (FTEngine when available, equivalent spring-damper otherwise)
      let comp = os.compression, grounded = os.grounded, source = 'equivalent-4wheel';
      if (state.ftReady && state.ft?.hasVehicle(state.ids.get(k))) {
        const id = state.ids.get(k);
        try {
          state.ft.setVehiclePose(id, { position: [k.position.x, k.position.y + 0.9, k.position.z], velocity: [k.velocity.x, k.velocity.y || 0, k.velocity.z], yaw: k.heading || 0 });
          state.ft.setVehicleControls(id, { throttle: 0, steer: 0, brake: 0, handbrake: 0 }); state.ft.stepVehicles(dt);
          for (let w = 0; w < 4; w += 1) { const ws = state.ft.getWheelState(id, w, _ftW); comp[w] = ws ? ws.compression : 0; grounded[w] = ws ? (ws.grounded ? 1 : 0) : 0; }
          source = 'FtVehicleSuspensionSystem';
        } catch { state.ftReady = false; }
      }
      if (source === 'equivalent-4wheel') { wheelRays(k, _rays); for (let w = 0; w < 4; w += 1) { comp[w] = _rays[w].comp; grounded[w] = _rays[w].grounded ? 1 : 0; } }
      os.grounded = grounded; os.compression = comp; os.groundedCount = grounded.reduce((a, b) => a + (b ? 1 : 0), 0); os.source = source; k.owSuspSource = source;
      const avg = (comp[0] + comp[1] + comp[2] + comp[3]) * 0.25; const front = (comp[0] + comp[1]) * 0.5, rear = (comp[2] + comp[3]) * 0.5; const left = (comp[0] + comp[2]) * 0.5, right = (comp[1] + comp[3]) * 0.5;
      os.heave = -avg * 0.35; os.pitch = (front - rear) * 0.16; os.roll = (left - right) * 0.14;
      // landing detection: previous airborne -> now grounded; ring dust burst via wind pool; keep max air available for QA.
      if (prevAir && !k.airborne) { const impact = Math.abs(k._owLastVy || 0); state.landings += 1; state.lastAir = k._owAirMax || 0; k._owLastAirMax = k._owAirMax || 0; os.landingShock = clamp(impact / 12 + 0.35, 0.35, 1); k._owLandingShock = os.landingShock; if (wind?.emitLandingRing) { const emitted = wind.emitLandingRing(k, impact); state.ringParticles += emitted || 0; } os.airMax = 0; }
      k._owWasAir = !!k.airborne; k._owLastVy = k.velocity?.y || 0;
      os.landingShock = Math.max(0, (os.landingShock || 0) - dt * 2.2);
      // visual 4-wheel suspension heave/pitch/roll (post-animate add; _animate resets next frame)
      if (k.bodyGroup && k.tiltGroup) { const shake = Math.sin((time || 0) * 38) * os.landingShock * 0.08; k.bodyGroup.position.y += os.heave + shake; k.tiltGroup.rotation.x += os.pitch; k.tiltGroup.rotation.z += os.roll; }
      k.owSuspension = os;
    }
  }
  return {
    update, stats, state, getFt: () => state.ft,
    dispose() { try { state.ft?.dispose?.(); } catch { /* optional */ } state.ft = null; state.ids.clear(); state.ftPromise = null; state.ftReady = false; },
  };
}
