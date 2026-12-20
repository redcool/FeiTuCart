// ScrapUpgradeVisuals — procedural Lv2/Lv3 armor and weapon attachments for the programmatic kart.
// Kept out of ScrapUpgradeSystem.js so the rule module stays within its 350-line budget.
import * as THREE from 'three';
import { createCanonUpgradeVisuals } from '../vehicles/CanonVehicleUpgradeMounts.js';

export function createScrapUpgradeArt() {
  return {
    steel: new THREE.MeshStandardMaterial({ color: 0x4a535c, roughness: 0.55, metalness: 0.6 }),
    weld: new THREE.MeshStandardMaterial({ color: 0x6e7780, roughness: 0.45, metalness: 0.75 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xffb454, roughness: 0.35, metalness: 0.35, emissive: 0xff8a1f, emissiveIntensity: 0.55 }),
    geos: [],
    geoCache: new Map(),
  };
}

// R1 geometry sharing: every kart's Lv2/Lv3 mounts reuse one BufferGeometry per shape (was one per kart per mount).
function cachedGeo(art, key, make) {
  if (!art.geoCache) art.geoCache = new Map();
  if (!art.geoCache.has(key)) { const g = make(); art.geos.push(g); art.geoCache.set(key, g); }
  return art.geoCache.get(key);
}

function box(art, w, h, d) {
  return cachedGeo(art, `b:${w}:${h}:${d}`, () => new THREE.BoxGeometry(w, h, d));
}

function cyl(art, r, len) {
  return cachedGeo(art, `c:${r}:${len}`, () => new THREE.CylinderGeometry(r, r, len, 10).rotateX(Math.PI / 2));
}

function mesh(group, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.userData.noFlash = true; // shared upgrade art is not part of the vehicle hit-flash
  group.add(m);
  return m;
}

export function createScrapUpgradeVisuals(kart, art) {
  // Wave 2: canon 3D vehicles mount Lv2/Lv3 parts on the real Socket_H1~H4 nodes (all LODs).
  const canonRig = kart.model?.canonRig;
  if (canonRig) {
    const mounted = createCanonUpgradeVisuals(canonRig, art);
    if (mounted) return mounted;
  }
  const host = kart.model?.parts?.body || kart.model?.root || kart.bodyGroup || null;
  if (!host) return null;
  const armor2 = new THREE.Group(); armor2.name = 'upgrade-armor-lv2'; armor2.visible = false;
  const armor3 = new THREE.Group(); armor3.name = 'upgrade-armor-lv3'; armor3.visible = false;
  const weapon2 = new THREE.Group(); weapon2.name = 'upgrade-weapon-lv2'; weapon2.visible = false;
  const weapon3 = new THREE.Group(); weapon3.name = 'upgrade-weapon-lv3'; weapon3.visible = false;

  const plate = box(art, 0.12, 0.48, 1.55);
  for (const sx of [-1, 1]) {
    // Armor Lv2: bolt-on side steel plates; Lv3: full roll cage + warning-orange rails.
    mesh(armor2, plate, art.steel, sx * 0.86, 0.5, -0.15);
    mesh(armor2, plate, art.weld, sx * 0.9, 0.64, -0.15);
    mesh(armor3, plate, art.steel, sx * 0.86, 0.72, -0.1);
    const rail = box(art, 0.1, 0.1, 1.9);
    mesh(armor3, rail, art.weld, sx * 0.8, 1.12, -0.15);
    mesh(armor3, rail, art.orange, sx * 0.8, 1.22, -0.15);
  }
  const cross = box(art, 1.66, 0.1, 0.1);
  for (const z of [-0.88, 0.55]) mesh(armor3, cross, art.weld, 0, 1.12, z);
  mesh(armor3, cross, art.orange, 0, 1.22, -0.88);
  mesh(armor3, box(art, 1.4, 0.08, 0.55), art.steel, 0, 1.16, -0.15);

  // Weapon Lv2: twin reinforced barrels; Lv3: larger orange high-entropy barrels.
  const barrel = cyl(art, 0.075, 1.15);
  for (const sx of [-1, 1]) mesh(weapon2, barrel, art.weld, sx * 0.14, 0.86, 0.72);
  mesh(weapon2, box(art, 0.52, 0.16, 0.34), art.steel, 0, 0.86, 0.2);
  const heavy = cyl(art, 0.11, 1.35);
  for (const sx of [-1, 1]) {
    mesh(weapon3, heavy, art.steel, sx * 0.2, 0.9, 0.8);
    mesh(weapon3, cyl(art, 0.14, 0.25), art.orange, sx * 0.2, 0.9, 1.42);
  }
  mesh(weapon3, box(art, 0.72, 0.22, 0.55), art.orange, 0, 0.88, 0.18);

  host.add(armor2, armor3, weapon2, weapon3);
  return { host, armor2, armor3, weapon2, weapon3 };
}

export function disposeScrapUpgradeArt(art) {
  if (!art) return;
  for (const g of art.geos || []) g.dispose?.();
  for (const m of [art.steel, art.weld, art.orange]) m?.dispose?.();
}
