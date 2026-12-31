// T-CART-20261231-002 Wave 14: procedural low-poly guide props fallback (used when SharedAssets is off / unavailable).
// Deliberately never uses plain box beacon columns: truss legs, lamps, arrow plates, torus arches and monolith pillars keep V2/V1 readable.
import * as THREE from 'three';

const rust = new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: 0.86, metalness: 0.32 });
const steel = new THREE.MeshStandardMaterial({ color: 0x6b5c4e, roughness: 0.78, metalness: 0.42 });
const amber = new THREE.MeshStandardMaterial({ color: 0xd46828, roughness: 0.65, metalness: 0.1, emissive: 0xd46828, emissiveIntensity: 0.85 });
const teal = new THREE.MeshStandardMaterial({ color: 0x3399a8, roughness: 0.6, metalness: 0.15, emissive: 0x3399a8, emissiveIntensity: 0.55 });
const rock = new THREE.MeshStandardMaterial({ color: 0x7a3820, roughness: 0.92, metalness: 0.02, flatShading: true });

function trussTower() {
  const g = new THREE.Group(); const legGeo = new THREE.CylinderGeometry(0.11, 0.16, 12.5, 6);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = new THREE.Mesh(legGeo, rust); leg.position.set(sx * 1.05, 6.25, sz * 1.05); g.add(leg); }
  for (let i = 0; i < 5; i += 1) { const y = 1.4 + i * 2.4; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.055, 4, 8), steel); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.1, 1.3, 8), rust); cap.position.y = 12.9; g.add(cap);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.52, 8, 6), teal); lamp.position.y = 14.1; g.add(lamp);
  const side = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.6, 3), amber); side.rotation.z = -0.35; side.position.set(1.25, 10.6, 0); g.add(side);
  return g;
}
function arrowSign() {
  const g = new THREE.Group(); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 6), rust); post.position.y = 1.1; g.add(post);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.6, 5), steel); rail.rotation.z = Math.PI / 2; rail.position.y = 2.55; g.add(rail);
  for (let i = 0; i < 2; i += 1) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 5), amber); bar.rotation.z = -0.85; bar.position.set(-0.38 + i * 0.6, 2.55, 0.06); g.add(bar); const bar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.95, 5), amber); bar2.rotation.z = 0.85; bar2.position.set(-0.38 + i * 0.6, 2.55, 0.06); bar2.position.y = 2.55; g.add(bar2); }
  return g;
}
function flarePylon() {
  const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, 7.2, 6), rust); pole.position.y = 3.6; g.add(pole);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 6), amber); head.position.y = 7.6; g.add(head);
  for (const a of [0.6, 2.5, 4.4]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 5), steel); leg.position.set(Math.cos(a) * 0.55, 1.3, Math.sin(a) * 0.55); leg.rotation.z = Math.cos(a) * 0.3; leg.rotation.x = -Math.sin(a) * 0.3; g.add(leg); }
  return g;
}
function chevronRail() {
  const g = new THREE.Group(); for (const sx of [-2.4, 0, 2.4]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 1.25, 5), rust); post.position.set(sx, 0.62, 0); g.add(post); }
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.2, 6), steel); rail.rotation.z = Math.PI / 2; rail.position.y = 1.15; g.add(rail);
  for (const sx of [-1.7, 0, 1.7]) { for (const s of [-1, 1]) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.62, 5), amber); bar.rotation.z = s * 0.8; bar.position.set(sx, 1.16, 0.13); g.add(bar); } }
  return g;
}
function archRock() {
  const g = new THREE.Group(); const arch = new THREE.Mesh(new THREE.TorusGeometry(18, 3.4, 7, 18, Math.PI), rock); arch.position.y = 1.5; g.add(arch);
  for (const sx of [-18, 18]) { const foot = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 7, 7), rock); foot.position.set(sx, 2.4, 0); g.add(foot); }
  for (const sx of [-12, -4, 5, 12]) { const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + ((sx + 12) % 3)), rock); chunk.position.set(sx, 17 + Math.cos(sx * 0.22) * 3, (sx % 3) * 1.4); g.add(chunk); }
  return g;
}
function monolith() {
  const g = new THREE.Group(); for (let i = 0; i < 4; i += 1) { const r = 4.6 - i * 0.65; const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, 6.4 + i * 0.2, 6), rock); seg.position.set((i % 2 ? 0.45 : -0.35), 3.2 + i * 6.1, (i % 3 - 1) * 0.5); seg.rotation.y = i * 0.4; g.add(seg); } return g;
}
export function makeFallbackGuideTemplate(name) {
  switch (name) {
    case 'guide_arrow_signboard': return arrowSign();
    case 'guide_beacon_tower': return trussTower();
    case 'guide_flare_pylon': return flarePylon();
    case 'guide_cliff_chevron_rail': return chevronRail();
    case 'canyon_arch_rock': return archRock();
    case 'canyon_monolith_pillar': return monolith();
    default: return new THREE.Group();
  }
}
export const FALLBACK_GUIDE_MATERIALS = [rust, steel, amber, teal, rock];
