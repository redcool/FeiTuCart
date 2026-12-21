// CanonVehicleModelRig — Decision 96 Wave 2.
// Wraps the zero-copy Batch A GLBs (VEH-01/04/07/10, LOD0 + LOD1) as a drop-in kart model:
// real wheel spin, front-wheel steering, suspension lean, LOD switching, and nine named nodes
// (Chassis + Wheel_FL/FR/RL/RR + Socket_H1_Roof/H2_Front/H3_Sides/H4_Rear).
import * as THREE from 'three';
import { createWastelandDriver } from './WastelandDriverBuilder.js';
import { CANON_VEHICLES, CANON_VEHICLE_COUNT, getCanonVehicle, pickCanonVehicle } from './CanonVehicleCatalog.js';
import { preloadCanonVehicles, getCanonAssetState, getCanonVehiclePrototype } from './CanonVehicleAssets.js';

export { CANON_VEHICLES, CANON_VEHICLE_COUNT, preloadCanonVehicles, getCanonAssetState, pickCanonVehicle };

const WHEEL_NAMES = ['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'];
const FRONT = new Set(['Wheel_FL', 'Wheel_FR']);
const SOCKETS = Object.freeze({ H1: 'Socket_H1_Roof', H2: 'Socket_H2_Front', H3: 'Socket_H3_Sides', H4: 'Socket_H4_Rear' });
const ANCHOR_NAMES = Object.freeze({ Wheel_FL: 'wheelFL', Wheel_FR: 'wheelFR', Wheel_RL: 'wheelRL', Wheel_RR: 'wheelRR' });
const LOD_NEAR_SINGLE = 32;
const LOD_NEAR_CROWDED = 16;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));

function cloneMaterials(scene) {
  const map = new Map();
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const cloneOne = (m) => {
      if (!m) return m;
      if (!map.has(m)) map.set(m, m.clone());
      return map.get(m);
    };
    node.material = Array.isArray(node.material) ? node.material.map(cloneOne) : cloneOne(node.material);
    node.castShadow = true;
    node.receiveShadow = false;
  });
  return [...map.values()];
}

function wheelRadius(wheel) {
  const geo = wheel?.geometry;
  if (!geo) return 0.5;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const box = geo.boundingBox;
  const dy = box ? box.max.y - box.min.y : 0;
  const dz = box ? box.max.z - box.min.z : 0;
  return clamp(Math.max(dy, dz) / 2 || 0.5, 0.25, 0.9);
}

// Wave 5: seat calibration (fractions of each vehicle's real Chassis bbox; tuned per VEH id so the driver sits inside
// the cockpit with head below roof and arms toward the wheel). LOD1 uses the compact silhouette.
const DRIVER_SEATS = {
  veh_01_highway_mule: { y: 0.40, z: 0.44, scale: 0.84 },
  veh_04_ironthorn_raider: { y: 0.32, z: 0.52, scale: 0.80 },
  veh_07_pingchuan_recon: { y: 0.64, z: 0.45, scale: 0.72, absY: 2.10, zAbs: -0.22, hatch: true },
  veh_10_unchained_hound: { y: 0.36, z: 0.50, scale: 0.82 },
};

function buildLodRig(source, def = null, lod = 0) {
  const clone = source.clone(true);
  const materials = cloneMaterials(clone);
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  bodyTilt.name = 'canonBodyTilt';
  root.add(bodyTilt);
  const find = (name) => clone.getObjectByName(name) || null;
  const chassis = find('Chassis');
  if (chassis) { chassis.parent?.remove(chassis); bodyTilt.add(chassis); }
  const sockets = {};
  for (const [key, name] of Object.entries(SOCKETS)) {
    const socket = find(name);
    if (!socket) continue;
    socket.parent?.remove(socket);
    bodyTilt.add(socket);
    sockets[key] = socket;
  }
  const wheels = {};
  const anchors = {};
  for (const name of WHEEL_NAMES) {
    const node = find(name);
    if (!node) continue;
    node.parent?.remove(node);
    root.add(node);
    node.rotation.order = 'YXZ';
    const entry = { node, radius: wheelRadius(node), spin: 0, baseX: node.rotation.x, baseY: node.rotation.y };
    wheels[name] = entry;
    anchors[ANCHOR_NAMES[name]] = node;
  }
  const h4 = sockets.H4;
  for (const [name, x] of [['exhaustL', 0.38], ['exhaustR', -0.38]]) {
    const anchor = new THREE.Object3D();
    anchor.name = name;
    anchor.position.set(x, h4 ? Math.max(0.3, h4.position.y - 0.35) : 0.5, h4 ? h4.position.z - 0.25 : -2.4);
    bodyTilt.add(anchor);
    anchors[name] = anchor;
  }
  // Wave 5 wasteland driver: calibrate seat from the real chassis bbox, attach to bodyTilt so it leans/bounces with the car.
  let driver = null;
  try {
    if (chassis && def) {
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(chassis);
      if (!box.isEmpty()) {
        const cal = DRIVER_SEATS[def.id] || { y: 0.38, z: 0.48, scale: 0.82 };
        const z = Number.isFinite(cal.zAbs) ? cal.zAbs : box.min.z + (box.max.z - box.min.z) * cal.z;
        const y = Number.isFinite(cal.absY) ? cal.absY : box.min.y + (box.max.y - box.min.y) * cal.y;
        driver = createWastelandDriver({ lod: lod ? 1 : 0, accent: def.accent, armor: def.color, scale: cal.scale, hatch: !!cal.hatch, seat: { x: 0, y, z } });
        driver.seatBox = { minY: box.min.y, maxY: box.max.y, minZ: box.min.z, maxZ: box.max.z };
        bodyTilt.add(driver.root);
      }
    }
  } catch (error) { console.warn('[canon-rig] driver mount failed', def?.id, error?.message); }
  return { root, bodyTilt, chassis, sockets, wheels, anchors, materials, driver };
}

export function createCanonVehicleModel(vehicleIndex = 0) {
  const def = getCanonVehicle(vehicleIndex);
  const source0 = getCanonVehiclePrototype(def.id, 'lod0') || getCanonVehiclePrototype(def.id, 'lod1');
  const source1 = getCanonVehiclePrototype(def.id, 'lod1');
  if (!source0) return null;
  const root = new THREE.Group();
  root.name = `canon-${def.id}`;
  const lodRigs = [buildLodRig(source0, def, 0)];
  if (source1) {
    const lod1Rig = buildLodRig(source1, def, 1);
    lod1Rig.root.visible = false;
    lodRigs[1] = lod1Rig;
    root.add(lod1Rig.root);
  }
  root.add(lodRigs[0].root);
  const state = { vehicleIndex: def.index, vehicle: def, lod: 0, steerAngle: 0, bodyRoll: 0, bodyPitch: 0, lastSpeed: 0, accel: 0, time: 0, mountedSocketCount: 0 };
  const model = {
    root,
    name: def.id,
    isCanonVehicle: true,
    vehicleDef: def,
    vehicleIndex: def.index,
    anchors: lodRigs[0].anchors,
    parts: { body: lodRigs[0].bodyTilt },
    canonRig: null,
    activeLod: () => (state.lod === 1 && lodRigs[1] ? 1 : 0),
    setLod(level) {
      const next = level >= 1 && lodRigs[1] ? 1 : 0;
      if (state.lod === next) { lodRigs.forEach((rig, i) => { if (rig) rig.root.visible = i === next; }); return next; }
      state.lod = next;
      lodRigs.forEach((rig, i) => { if (rig) rig.root.visible = i === next; });
      model.anchors = lodRigs[next].anchors;
      model.parts.body = lodRigs[next].bodyTilt;
      return next;
    },
    syncLod() { lodRigs.forEach((rig, i) => { if (rig) rig.root.visible = i === state.lod; }); return state.lod; },
    getLod() { return state.lod; },
    getSocket(key) {
      const rig = lodRigs[state.lod] || lodRigs[0];
      return rig.sockets[key] || null;
    },
    socketNodes(key) {
      const arr = [];
      for (const rig of lodRigs) if (rig?.sockets[key]) arr.push(rig.sockets[key]);
      return arr;
    },
    animate(o = {}) {
      const dt = clamp(Number(o.dt) || 0, 0, 0.1);
      if (!(dt > 0)) return;
      state.time += dt;
      const speed = Number(o.speed) || 0;
      const steer = clamp(Number(o.steer) || 0, -1, 1);
      const accel = clamp((speed - state.lastSpeed) / dt, -80, 80);
      state.lastSpeed = speed;
      state.accel = damp(state.accel, accel, 6, dt);
      const targetSteer = -steer * 0.42;
      state.steerAngle = damp(state.steerAngle, targetSteer, 12, dt);
      const rig = lodRigs[state.lod] || lodRigs[0];
      for (const name of WHEEL_NAMES) {
        const w = rig.wheels[name];
        if (!w) continue;
        w.spin += (speed / w.radius) * dt;
        w.node.rotation.y = FRONT.has(name) ? state.steerAngle : 0;
        w.node.rotation.x = w.baseX + w.spin;
      }
      const sf = clamp(Math.abs(speed) / 38, 0, 1.4);
      const driftDir = (Number(o.driftDir) || 1) >= 0 ? 1 : -1;
      const targetRoll = -steer * 0.06 * sf - (o.drifting ? driftDir * 0.055 : 0);
      const targetPitch = clamp(-state.accel * 0.0016, -0.06, 0.06) + (o.boosting ? -0.035 : 0) + (Number(o.throttle) > 0.2 ? -0.012 : 0);
      state.bodyRoll = damp(state.bodyRoll, targetRoll, 8, dt);
      state.bodyPitch = damp(state.bodyPitch, targetPitch, 8, dt);
      rig.bodyTilt.rotation.z = state.bodyRoll;
      rig.bodyTilt.rotation.x = state.bodyPitch;
      rig.bodyTilt.position.y = Math.sin(state.time * 18) * 0.006 * sf;
      rig.driver?.update?.({ dt, time: state.time, steer, speed, boosting: !!o.boosting, drifting: !!o.drifting, driftDir, airborne: !!o.airborne });
    },
    updateLod(cameraPositions = [], options = {}) {
      const pos = root.getWorldPosition(_v);
      let nearest = Infinity;
      for (const camera of cameraPositions || []) {
        if (!camera) continue;
        const dx = camera.x - pos.x, dy = (camera.y || 0) - 1.2, dz = camera.z - pos.z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < nearest) nearest = d;
      }
      const splitscreen = Boolean(options.splitscreen);
      const crowded = Number(options.racers) > 16;
      const threshold = splitscreen ? 0 : crowded ? LOD_NEAR_CROWDED : LOD_NEAR_SINGLE;
      this.setLod(nearest <= threshold ? 0 : 1);
      return { lod: state.lod, distance: Number.isFinite(nearest) ? Number(nearest.toFixed(1)) : null };
    },
    setShrunk(scale) {
      const s = Number.isFinite(Number(scale)) && Number(scale) > 0 ? Number(scale) : 1;
      root.scale.setScalar(s);
    },
    setVisible(visible) { root.visible = Boolean(visible); },
    describe() {
      const rig = lodRigs[state.lod] || lodRigs[0];
      const wheels = {};
      for (const name of WHEEL_NAMES) {
        const w = rig.wheels[name];
        if (w) wheels[name] = { spin: +w.spin.toFixed(3), rotationX: +w.node.rotation.x.toFixed(3), rotationY: +w.node.rotation.y.toFixed(3), radius: +w.radius.toFixed(3) };
      }
      const sockets = {};
      for (const key of Object.keys(SOCKETS)) sockets[key] = rig.sockets[key] ? rig.sockets[key].children.length : -1;
      let mounted = 0;
      for (const key of Object.keys(sockets)) if (sockets[key] > 0) mounted += sockets[key];
      return {
        vehicleCode: def.code, vehicleId: def.id, vehicleIndex: def.index,
        loadedLods: lodRigs.map((r) => Boolean(r)), lod: state.lod, lods: lodRigs.length,
        wheelSpin: wheels, steerAngle: +state.steerAngle.toFixed(3), bodyRoll: +state.bodyRoll.toFixed(4), bodyPitch: +state.bodyPitch.toFixed(4),
        driver: rig.driver ? { attached: true, lod: rig.driver.lod, visible: rig.driver.root.visible, meshes: rig.driver.meshCount, hatch: !!rig.driver.hatch, seat: rig.driver.seat, bounds: rig.driver.seatBox, scale: rig.driver.scale, sharedGeometry: true } : { attached: false },
        sockets, anchoredMounts: mounted, visible: root.visible,
        nodes: { chassis: Boolean(rig.chassis), wheels: Object.keys(rig.wheels).length, sockets: Object.keys(rig.sockets).length },
      };
    },
    dispose() {
      try { root.parent?.remove(root); } catch (error) { console.warn('[canon-rig] remove failed', error?.message); }
      for (const rig of lodRigs) for (const material of rig.materials || []) material.dispose?.();
      lodRigs.length = 0;
    },
  };
  model.canonRig = model;
  root.userData.canonRig = model;
  return model;
}

const _v = new THREE.Vector3();

/** Called from the main loop: nearest local camera picks LOD0; multiplayer / far karts fall back to LOD1. */
export function updateCanonVehicleLods(karts, cameraPositions = [], options = {}) {
  const counts = [0, 0];
  for (const kart of karts || []) {
    const rig = kart?.model?.canonRig;
    if (!rig || typeof rig.updateLod !== 'function') continue;
    const result = rig.updateLod(cameraPositions, options);
    if (result?.lod === 0 || result?.lod === 1) counts[result.lod] += 1;
  }
  return counts;
}

export function createCanonVehicleModelDebug(vehicleIndex = 0) {
  const model = createCanonVehicleModel(vehicleIndex);
  return model ? { model, describe: () => model.describe() } : null;
}
