// CanonVehicleUpgradeMounts — mounts the Lv2/Lv3 armor & weapon upgrade parts on the Batch A sockets
// (Socket_H1_Roof / H2_Front / H3_Sides / H4_Rear) for every loaded LOD, instead of floating on the body.
import * as THREE from 'three';

// R1 geometry sharing: canon upgrade mounts across all karts reuse one BufferGeometry per shape instead of cloning
// one geometry per kart (hidden Lv2/Lv3 parts used to upload new GPU buffers every time a kart upgraded).
function sharedGeo(art, key, make) {
  if (!art.geoCache) art.geoCache = new Map();
  if (!art.geoCache.has(key)) { const g = make(); art.geos.push(g); art.geoCache.set(key, g); }
  return art.geoCache.get(key);
}

function box(art, w, h, d, material, x, y, z, rx = 0, ry = 0, rz = 0) {
  const geo = sharedGeo(art, `b:${w}:${h}:${d}`, () => new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.userData.noFlash = true; // shared upgrade art must never be flashed by hit feedback
  return mesh;
}

function cyl(art, r, len, material, x, y, z, rx = Math.PI / 2) {
  const geo = sharedGeo(art, `c:${r}:${len}:${rx}`, () => new THREE.CylinderGeometry(r, r, len, 10).rotateX(rx));
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.userData.noFlash = true;
  return mesh;
}

function makeMountSet(mounts) {
  let visible = false;
  return {
    children: mounts,
    get visible() { return visible; },
    set visible(value) {
      visible = Boolean(value);
      for (const mount of mounts) mount.visible = visible;
    },
    dispose() {
      for (const mount of mounts) mount.parent?.remove(mount);
      mounts.length = 0;
    },
  };
}

/**
 * @param {object} rig - the model's canonRig (needs socketNodes(key)
 * @param {{steel: THREE.Material, weld: THREE.Material, orange: THREE.Material, geos: THREE.BufferGeometry[]}} art
 */
export function createCanonUpgradeVisuals(rig, art) {
  if (!rig || typeof rig.socketNodes !== 'function' || !art) return null;
  const h1 = rig.socketNodes('H1');
  const h2 = rig.socketNodes('H2');
  const h3 = rig.socketNodes('H3');
  const h4 = rig.socketNodes('H4');
  if (!h1.length || !h2.length || !h3.length || !h4.length) return null;
  const sideX = Math.abs(Number(h3[0].position.x) || 1.0);
  const mirrorX = -2 * sideX;
  const armor2 = [];
  const armor3 = [];
  const weapon2 = [];
  const weapon3 = [];
  const add = (list, socket, group) => { group.visible = false; socket.add(group); list.push(group); return group; };

  for (const socket of h3) {
    // Armor Lv2 — bolt-on steel side plates + weld seams (both sides).
    const a2 = new THREE.Group(); a2.name = 'canonArmorLv2';
    for (const x of [0.08, mirrorX - 0.08]) {
      a2.add(box(art, 0.14, 0.78, 2.25, art.steel, x, -0.42, -0.1));
      a2.add(box(art, 0.16, 0.12, 2.32, art.weld, x, -0.05, -0.1));
      a2.add(box(art, 0.16, 0.12, 2.32, art.weld, x, -0.8, -0.1));
    }
    add(armor2, socket, a2);
    // Armor Lv3 — full bolted plates, roll cage rails + warning-orange strips.
    const a3 = new THREE.Group(); a3.name = 'canonArmorLv3';
    for (const x of [0.11, mirrorX - 0.11]) {
      a3.add(box(art, 0.18, 1.0, 2.7, art.steel, x, -0.3, -0.15));
      a3.add(box(art, 0.12, 0.12, 2.85, art.weld, x, 0.28, -0.15));
      a3.add(box(art, 0.14, 0.14, 2.85, art.orange, x, 0.4, -0.15));
      a3.add(box(art, 0.12, 0.12, 2.8, art.steel, x, -0.62, -0.15));
    }
    for (const z of [-1.28, 0.85]) {
      a3.add(box(art, sideX * 2 + 0.22, 0.1, 0.1, art.weld, mirrorX / 2, 0.3, z));
      a3.add(box(art, sideX * 2 + 0.22, 0.08, 0.08, art.orange, mirrorX / 2, 0.4, z));
    }
    add(armor3, socket, a3);
  }

  for (const socket of h1) {
    // Roof: Lv3 armored roof plate + orange bar; weapon rack/pod.
    const a3 = new THREE.Group(); a3.name = 'canonRoofArmorLv3';
    a3.add(box(art, 1.65, 0.1, 1.55, art.steel, 0, 0.04, 0));
    a3.add(box(art, 1.72, 0.07, 0.18, art.orange, 0, 0.1, 0.55));
    add(armor3, socket, a3);
    const w2 = new THREE.Group(); w2.name = 'canonWeaponLv2Rack';
    w2.add(box(art, 0.9, 0.22, 0.7, art.steel, 0, 0.14, 0));
    add(weapon2, socket, w2);
    const w3 = new THREE.Group(); w3.name = 'canonWeaponLv3Pod';
    w3.add(box(art, 1.1, 0.34, 1.0, art.steel, 0, 0.2, 0));
    w3.add(box(art, 1.18, 0.16, 0.35, art.orange, 0, 0.3, 0.35));
    add(weapon3, socket, w3);
  }

  for (const socket of h2) {
    // Front mount: twin reinforced barrels (Lv2) -> heavy orange high-entropy barrels (Lv3).
    const w2 = new THREE.Group(); w2.name = 'canonWeaponLv2Front';
    for (const x of [-0.2, 0.2]) w2.add(cyl(art, 0.075, 1.45, art.weld, x, 0.08, 0.6));
    w2.add(box(art, 0.72, 0.24, 0.38, art.steel, 0, 0.05, 0.02));
    add(weapon2, socket, w2);
    const w3 = new THREE.Group(); w3.name = 'canonWeaponLv3Front';
    for (const x of [-0.27, 0.27]) {
      w3.add(cyl(art, 0.115, 1.85, art.steel, x, 0.1, 0.75));
      w3.add(cyl(art, 0.15, 0.3, art.orange, x, 0.1, 1.68));
    }
    w3.add(box(art, 0.95, 0.3, 0.55, art.orange, 0, 0.08, 0.05));
    add(weapon3, socket, w3);
  }

  for (const socket of h4) {
    // Rear mount: Lv3 shield + twin thrusters.
    const a3 = new THREE.Group(); a3.name = 'canonRearArmorLv3';
    a3.add(box(art, 2.0, 0.75, 0.12, art.steel, 0, -0.28, -0.08));
    a3.add(box(art, 2.08, 0.12, 0.14, art.orange, 0, 0.08, -0.08));
    add(armor3, socket, a3);
    const w3 = new THREE.Group(); w3.name = 'canonWeaponLv3Thrusters';
    for (const x of [-0.38, 0.38]) {
      w3.add(cyl(art, 0.16, 0.8, art.steel, x, 0, -0.42));
      w3.add(cyl(art, 0.2, 0.16, art.orange, x, 0, -0.84));
    }
    add(weapon3, socket, w3);
  }

  const sets = {
    armor2: makeMountSet(armor2), armor3: makeMountSet(armor3),
    weapon2: makeMountSet(weapon2), weapon3: makeMountSet(weapon3),
  };
  const result = { host: null, ...sets };
  // Non-enumerable so probes/object-key audits see the same four visual groups as the procedural path.
  Object.defineProperty(result, 'dispose', {
    enumerable: false,
    value() { for (const set of Object.values(sets)) set.dispose(); },
  });
  return result;
}
