// WastelandTheme — Decision 101 Wave 3 "残阳废土死亡峡谷".
// Re-skins the existing track/environment at runtime (no green lawns, no red/white curbs, no stands/crowd):
// cracked black asphalt, dry rust terrain, amber sunset sky, warm haze and procedural canyon mesas.
import * as THREE from 'three';
import { applySciFiBiome } from './SciFiBiomePresets.js';

export const WASTELAND_LEVEL_NAMES = Object.freeze([
  '南方荒原', '草原牧场', '森林', '地下铁东区', '北方废弃国道',
  '锈都废墟街区', '东旧兵工厂', '细胞研究所', '制药公司', '沙漠公园',
]);

export function wastelandLevelName(index, fallback = '') {
  const i = Math.max(0, Math.trunc(Number(index) || 0));
  return WASTELAND_LEVEL_NAMES[i] || fallback || '残阳峡谷';
}

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(size, draw, repeat = [1, 1], anisotropy = 8) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  draw(g, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = anisotropy;
  return tex;
}

function makeAsphaltTexture() {
  return canvasTexture(512, (g, s) => {
    const rnd = seeded(101);
    g.fillStyle = '#686157'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1600; i++) {
      const v = 88 + ((rnd() * 40) | 0);
      g.fillStyle = `rgba(${v + 8},${v + 4},${v - 2},${0.18 + rnd() * 0.26})`;
      const r = 2 + rnd() * 9;
      g.fillRect(rnd() * s, rnd() * s, r, r);
    }
    // oil stains / rust patches
    for (let i = 0; i < 16; i++) {
      const x = rnd() * s, y = rnd() * s, r = 24 + rnd() * 60;
      const grad = g.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, 'rgba(78,64,52,0.32)'); grad.addColorStop(1, 'rgba(40,36,32,0)');
      g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // branching cracks
    g.strokeStyle = 'rgba(43,38,33,0.52)'; g.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      let x = rnd() * s, y = rnd() * s;
      g.lineWidth = 0.8 + rnd() * 1.8;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 9; k += 1) {
        x += (rnd() - 0.5) * 46; y += (rnd() - 0.5) * 46;
        g.lineTo(x, y);
        if (rnd() < 0.3) { g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 26, y + (rnd() - 0.5) * 26); g.moveTo(x, y); }
      }
      g.stroke();
    }
    // dusty sand creeping in from seams
    for (let i = 0; i < 12; i++) {
      g.fillStyle = `rgba(150,128,102,${0.10 + rnd() * 0.12})`;
      g.fillRect(rnd() * s, rnd() * s, 30 + rnd() * 90, 4 + rnd() * 14);
    }
    // Wave 5 broken road: wide fracture webs / collapsed slabs (jagged dark seams with pale fracture lips)
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 5; i += 1) {
      let x = rnd() * s, y = rnd() * s; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 11; k += 1) { x += (rnd() - 0.5) * 76; y += (rnd() - 0.5) * 76; g.lineTo(x, y); if (rnd() < 0.35) { g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 44, y + (rnd() - 0.5) * 44); g.moveTo(x, y); } }
      g.strokeStyle = 'rgba(182,166,142,0.22)'; g.lineWidth = 3.2 + rnd() * 2.4; g.stroke();
      g.strokeStyle = 'rgba(58,52,45,0.62)'; g.lineWidth = 1.3 + rnd() * 1.7; g.stroke();
    }
    // potholes: peeled asphalt revealing gravel + rusted rebar
    for (let i = 0; i < 5; i += 1) {
      const x = 30 + rnd() * (s - 60), y = 30 + rnd() * (s - 60), rx = 10 + rnd() * 16, ry = 7 + rnd() * 10;
      g.fillStyle = 'rgba(84,73,61,0.8)'; g.beginPath(); g.ellipse(x, y, rx, ry, rnd() * 1.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(152,136,114,0.5)'; for (let k = 0; k < 14; k += 1) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); g.fillRect(x + Math.cos(a) * rx * 0.8 * r, y + Math.sin(a) * ry * 0.8 * r, 2 + rnd() * 5, 2 + rnd() * 4); }
      g.strokeStyle = 'rgba(126,88,58,0.55)'; g.lineWidth = 1.4; for (let k = 0; k < 2; k += 1) { g.beginPath(); g.moveTo(x - rx * 0.55, y + (rnd() - 0.5) * ry); g.lineTo(x + rx * 0.5, y + (rnd() - 0.5) * ry); g.stroke(); }
    }
    // eroded sand tongues licking in from both road edges (warm muted, low alpha)
    for (let i = 0; i < 17; i += 1) {
      const left = i % 2 === 0; const y = rnd() * s, depth = 26 + rnd() * 64;
      g.fillStyle = `rgba(166,143,112,${0.18 + rnd() * 0.16})`; g.beginPath();
      if (left) { g.moveTo(0, y - 16); g.bezierCurveTo(depth * 0.5, y - 20, depth * 0.8, y - 6, depth, y); g.bezierCurveTo(depth * 0.7, y + 8, depth * 0.4, y + 18, 0, y + 20); }
      else { g.moveTo(s, y - 16); g.bezierCurveTo(s - depth * 0.5, y - 20, s - depth * 0.8, y - 6, s - depth, y); g.bezierCurveTo(s - depth * 0.7, y + 8, s - depth * 0.4, y + 18, s, y + 20); }
      g.closePath(); g.fill();
    }
    // faded broken centre line (worn paint gaps; never high-saturation)
    for (let y = 0; y < s; y += 86) {
      if (rnd() < 0.3) continue; const h = 24 + rnd() * 30; g.fillStyle = `rgba(196,180,150,${0.22 + rnd() * 0.14})`; g.fillRect(s / 2 - 4, y + rnd() * 12, 8, h);
      for (let k = 0; k < 4; k += 1) { g.fillStyle = 'rgba(72,64,54,0.55)'; g.fillRect(s / 2 - 5 + rnd() * 8, y + rnd() * h, 3 + rnd() * 5, 2 + rnd() * 4); }
    }
    // scorched burn / blast marks with ash rim
    for (let i = 0; i < 3; i += 1) {
      const x = rnd() * s, y = rnd() * s, r = 16 + rnd() * 28;
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, 'rgba(70,60,49,0.56)'); gr.addColorStop(0.55, 'rgba(90,76,62,0.31)'); gr.addColorStop(1, 'rgba(116,100,82,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      for (let k = 0; k < 8; k += 1) { g.fillStyle = 'rgba(184,168,142,0.22)'; g.fillRect(x + (rnd() - 0.5) * r * 1.3, y + (rnd() - 0.5) * r * 1.3, 2 + rnd() * 4, 2 + rnd() * 3); }
    }
  }, [1, 1]);
}

function makeDirtTexture() {
  return canvasTexture(512, (g, s) => {
    const rnd = seeded(202);
    g.fillStyle = '#ad9a82'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2400; i++) {
      const pal = ['#b7a287', '#9e8c77', '#c2ab91', '#ccb596', '#8b7a67'];
      g.fillStyle = pal[(rnd() * pal.length) | 0];
      g.globalAlpha = 0.2 + rnd() * 0.4;
      g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 5, 1 + rnd() * 4);
    }
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(42,36,30,0.48)';
    for (let i = 0; i < 40; i++) {
      let x = rnd() * s, y = rnd() * s;
      g.lineWidth = 0.7 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k += 1) { x += (rnd() - 0.5) * 50; y += (rnd() - 0.5) * 50; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 24; i++) {
      g.fillStyle = 'rgba(168,150,122,0.22)';
      g.fillRect(rnd() * s, rnd() * s, 20 + rnd() * 50, 6 + rnd() * 16);
    }
  }, [1, 1]);
}

function makeHazardTexture() {
  return canvasTexture(128, (g, s) => {
    const rnd = seeded(303);
    g.fillStyle = '#3c3731'; g.fillRect(0, 0, s, s);
    g.save(); g.translate(s / 2, s / 2); g.rotate(-Math.PI / 4);
    for (let i = -s * 2; i < s * 2; i += 30) {
      g.fillStyle = '#8a7a64'; g.fillRect(i, -s * 2, 14, s * 4);
    }
    g.restore();
    for (let i = 0; i < 140; i++) {
      g.fillStyle = `rgba(25,18,14,${0.2 + rnd() * 0.5})`;
      g.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 8, 1 + rnd() * 4);
    }
  }, [4, 2]);
}

function setVisible(scene, name, visible) {
  const obj = scene.getObjectByName(name);
  if (obj) obj.visible = visible;
  return Boolean(obj);
}

function recolorTerrain(terrain) {
  const geo = terrain.geometry;
  const pos = geo?.attributes?.position;
  const col = geo?.attributes?.color;
  if (!pos || !col) return false;
  const c = new THREE.Color();
  const rust = new THREE.Color(0xb99b7e), ochre = new THREE.Color(0xc8a986), dark = new THREE.Color(0x9b8571), ash = new THREE.Color(0xa99380);
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 0.5 + 0.5 * Math.sin(x * 0.032 + Math.sin(z * 0.021) * 2.2) * Math.cos(z * 0.027 - y * 0.06);
    c.copy(dark).lerp(rust, Math.min(1, Math.max(0, n)));
    c.lerp(ochre, Math.max(0, Math.min(1, (y + 6) / 28)) * 0.55);
    c.lerp(ash, Math.max(0, Math.min(1, (y - 8) / 30)) * 0.35);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  return true;
}

function buildCanyonMesas(track) {
  const group = new THREE.Group();
  group.name = 'wasteland-canyon-mesas';
  if (!track || typeof track.getPointAt !== 'function') return { group, count: 0 };
  const rnd = seeded(909);
  const mesaGeo = new THREE.CylinderGeometry(0.62, 1.0, 1, 7, 2, false);
  mesaGeo.translate(0, 0.5, 0);
  const poseGeo = new THREE.DodecahedronGeometry(1, 0);
  const mesaMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true });
  const mesaCount = 74, spireCount = 44;
  const mesas = new THREE.InstancedMesh(mesaGeo, mesaMat, mesaCount);
  const spires = new THREE.InstancedMesh(poseGeo, mesaMat, spireCount);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const palette = [0x8f775f, 0x9c8368, 0x7d6955, 0xa28b6f, 0x6e5d4b, 0x927c64];
  const placeOne = (mesh, idx, far, small) => {
    const t = (idx + rnd() * 0.65) / (mesh === mesas ? mesaCount : spireCount);
    const pt = track.getPointAt(t); const tan = track.getTangentAt(t);
    const rx = tan.z, rz = -tan.x;
    const side = idx % 2 === 0 ? 1 : -1;
    let wall = 9;
    try { const w = track.getWallOffsets?.(t); wall = Math.max(Math.abs(w?.left ?? 9), Math.abs(w?.right ?? 9), 9); } catch (error) { wall = 9; }
    const lat = side * (wall + far + rnd() * (small ? 38 : 80));
    const h = small ? 5 + rnd() * 13 : 20 + rnd() * 36;
    const rad = small ? 4 + rnd() * 7 : 13 + rnd() * 20;
    p.set(pt.x + rx * lat, (pt.y || 0) - (small ? 2 : 6), pt.z + rz * lat);
    q.setFromEuler(new THREE.Euler(0, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.08));
    s.set(rad, h, rad * (0.75 + rnd() * 0.5));
    m4.compose(p, q, s); mesh.setMatrixAt(idx, m4);
    c.setHex(palette[(rnd() * palette.length) | 0]); mesh.setColorAt(idx, c);
  };
  for (let i = 0; i < mesaCount; i += 1) placeOne(mesas, i, 42, false);
  for (let i = 0; i < spireCount; i += 1) placeOne(spires, i, 20, true);
  mesas.instanceMatrix.needsUpdate = true; spires.instanceMatrix.needsUpdate = true;
  if (mesas.instanceColor) mesas.instanceColor.needsUpdate = true;
  if (spires.instanceColor) spires.instanceColor.needsUpdate = true;
  mesas.castShadow = false; spires.castShadow = false; mesas.receiveShadow = true; spires.receiveShadow = true;
  mesas.frustumCulled = false; spires.frustumCulled = false;
  group.add(mesas, spires);
  return { group, count: mesaCount + spireCount, mesas, spires, mesaGeo, poseGeo, mesaMat };
}

// Wave 5: pooled visual-only roadside wreckage (cracked asphalt chunks, broken kerb slabs, leaning rust guard posts,
// half-buried sand slabs). InstancedMesh, fixed counts, no collision / no physics, shared geometries per world.
function buildRoadShoulderDebris(track) {
  const group = new THREE.Group();
  group.name = 'wasteland-road-shoulder';
  if (!track || typeof track.getPointAt !== 'function') return { group, count: 0, meshes: [], geos: [], mats: [] };
  const rnd = seeded(515);
  const geos = [], mats = [], meshes = [];
  const make = (name, geo, mat, count, palette, place) => {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.name = name; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler(), c = new THREE.Color();
    for (let i = 0; i < count; i += 1) {
      const t = (i + rnd() * 0.8) / count;
      const pt = track.getPointAt(t), tan = track.getTangentAt(t);
      const side = i % 2 === 0 ? 1 : -1;
      let wall = 9; try { const w = track.getWallOffsets?.(t); wall = Math.max(Math.abs(w?.left ?? 9), Math.abs(w?.right ?? 9), 9); } catch (error) { wall = 9; }
      const lat = side * (wall - 0.15 - rnd() * (i % 4 === 0 ? 3.4 : 2.1));
      const rx = tan.z, rz = -tan.x;
      p.set(pt.x + rx * lat, (pt.y || 0) + place.y + rnd() * place.jy, pt.z + rz * lat);
      e.set(place.tilt * (rnd() - 0.5), rnd() * Math.PI * 2, place.tilt * (rnd() - 0.5)); q.setFromEuler(e);
      const sc = place.scale * (0.72 + rnd() * 0.55); s.set(sc, sc * place.sy, sc);
      m4.compose(p, q, s); mesh.setMatrixAt(i, m4);
      c.setHex(palette[(rnd() * palette.length) | 0]); mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    geos.push(geo); mats.push(mat); meshes.push(mesh); group.add(mesh);
  };
  make('shoulder-asphalt-chunks', new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true }), 48, [0x6a6156, 0x777063, 0x5b544b, 0x827666], { y: 0.18, jy: 0.1, tilt: 0.6, scale: 0.5, sy: 0.55 });
  make('shoulder-kerb-slabs', new THREE.BoxGeometry(1.9, 0.28, 0.55), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, flatShading: true }), 30, [0x8c8376, 0x978d7d, 0x7c7468], { y: 0.18, jy: 0.05, tilt: 0.5, scale: 0.85, sy: 1 });
  make('shoulder-rust-posts', new THREE.CylinderGeometry(0.09, 0.12, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0.35 }), 24, [0x6c4a35, 0x795840, 0x5a3e2d], { y: 0.92, jy: 0.25, tilt: 0.85, scale: 1, sy: 1 });
  make('shoulder-sand-slabs', new THREE.BoxGeometry(2.6, 0.12, 1.3), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true }), 26, [0x86745e, 0x7a6955, 0x8f7d66], { y: 0.1, jy: 0.05, tilt: 0.28, scale: 0.9, sy: 1 });
  return { group, count: 48 + 30 + 24 + 26, meshes, geos, mats };
}

export function applyWastelandTheme({ scene, track, renderer, level = null } = {}) {
  if (!scene) return null;
  if (renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
  }
  const texAsphalt = makeAsphaltTexture();
  const texDirt = makeDirtTexture();
  const texHazard = makeHazardTexture();
  const clonedTextures = [];
  const cloneTex = (tex) => { const c = tex.clone(); c.needsUpdate = true; clonedTextures.push(c); return c; };
  const stats = { hidden: 0, skinned: 0, mesas: 0, shoulder: 0 };
  const skyColor = new THREE.Color(0x7f6f5f);
  scene.fog = new THREE.Fog(skyColor, 130, 680);
  // hide old cartoon environment pieces; re-skin terrain and sky
  scene.traverse((obj) => {
    const name = obj.name || '';
    if (name === 'grandstands' || name === 'lighthouse' || name === 'mountains' || name === 'scenery') {
      obj.visible = false; stats.hidden += 1; return;
    }
    if (name === 'terrain' && obj.isMesh) {
      recolorTerrain(obj);
      if (texDirt) {
        obj.material.map = cloneTex(texDirt);
        obj.material.map.needsUpdate = true;
        obj.material.map.wrapS = obj.material.map.wrapT = THREE.RepeatWrapping;
        obj.material.map.repeat.set(16, 16);
        obj.material.map.colorSpace = THREE.SRGBColorSpace;
        obj.material.color?.setHex(0xffffff);
        obj.material.needsUpdate = true;
      }
      stats.skinned += 1; return;
    }
    if (name === 'road' && obj.isMesh && texAsphalt) {
      obj.material.map = texAsphalt; obj.material.color?.setHex(0xf4eee5); obj.material.roughness = 0.88; obj.material.needsUpdate = true; stats.skinned += 1; return;
    }
    if (name === 'curbs' && obj.isMesh && texHazard) {
      obj.material.map = texHazard; obj.material.color?.setHex(0xc8bdaf); obj.material.roughness = 0.8; obj.material.needsUpdate = true; stats.skinned += 1; return;
    }
    if (name === 'offroad' && obj.isMesh && texDirt) {
      obj.material.map = cloneTex(texDirt); obj.material.map.wrapS = obj.material.map.wrapT = THREE.RepeatWrapping; obj.material.map.repeat.set(8, 8); obj.material.map.needsUpdate = true;
      obj.material.color?.setHex(0xd6c5af); obj.material.roughness = 1; obj.material.needsUpdate = true; stats.skinned += 1; return;
    }
    if (name === 'startLine' && obj.isMesh && texHazard) {
      obj.material.map = cloneTex(texHazard); obj.material.map.needsUpdate = true; obj.material.color?.setHex(0xcabfae); obj.material.needsUpdate = true; stats.skinned += 1; return;
    }
    if (name === 'walls' && obj.isMesh) { obj.material.color?.setHex(0xb0a494); obj.material.roughness = 0.82; obj.material.needsUpdate = true; stats.skinned += 1; return; }
    if (name === 'rails' && obj.isMesh) { obj.material.color?.setHex(0xa59a8c); obj.material.roughness = 0.7; obj.material.needsUpdate = true; stats.skinned += 1; return; }
    if (name === 'wallTops' && obj.isMesh) { obj.material.color?.setHex(0xaaa090); obj.material.needsUpdate = true; stats.skinned += 1; return; }
    if (name === 'deck' && obj.isMesh) { obj.material.color?.setHex(0x8a7e72); obj.material.needsUpdate = true; stats.skinned += 1; return; }
    if (name === 'boostPads' && obj.isMesh) { obj.material.color?.setHex(0xf0a558); obj.material.needsUpdate = true; return; }
    if (name === 'rampSides' && obj.isMesh) { obj.material.color?.setHex(0xad9c87); obj.material.needsUpdate = true; return; }
    if (name === 'sky' && obj.isMesh && obj.material?.uniforms) {
      const u = obj.material.uniforms;
      if (u.uTop) u.uTop.value.setHex(0x1b1816);
      if (u.uHorizon) u.uHorizon.value.setHex(0x6f5c4c);
      if (u.uBottom) u.uBottom.value.setHex(0x292420);
      if (u.uSunColor) u.uSunColor.value.setHex(0xd9a873);
      if (u.uSunDir) u.uSunDir.value.set(0.18, 0.2, -0.85).normalize();
      stats.skinned += 1; return;
    }
    if (obj.isMesh && obj.material?.uniforms?.uDeep) {
      obj.material.uniforms.uDeep.value?.setHex(0x36322d);
      obj.material.uniforms.uShallow.value?.setHex(0x5c554c);
      obj.material.uniforms.uSky.value?.setHex(0xb1a08c);
      return;
    }
    if (obj.isMesh && obj.material?.isMeshLambertMaterial) {
      obj.visible = false; stats.hidden += 1;
    }
  });
  // warm sunset lighting / keep shadows & dark parts readable
  scene.traverse((obj) => {
    if (obj.isDirectionalLight) { obj.color.setHex(0xf2d6b0); obj.intensity = 2.25; }
    else if (obj.isHemisphereLight) { obj.color.setHex(0xe3d6c5); obj.groundColor.setHex(0x93877a); obj.intensity = 1.52; }
  });
  const ambient = new THREE.AmbientLight(0xc4b9ab, 0.86);
  ambient.name = 'wasteland-ambient';
  scene.add(ambient);
  // canyon mesas & rock spires
  const canyon = buildCanyonMesas(track);
  if (canyon.group) { scene.add(canyon.group); stats.mesas = canyon.count; }
  const shoulder = buildRoadShoulderDebris(track);
  if (shoulder.group) { scene.add(shoulder.group); stats.shoulder = shoulder.count; }
  track.themeRoad = { surface: 'broken-asphalt', cracks: true, potholes: true, sandTongues: true, brokenCentreLine: true, burnMarks: true };
  if (track) {
    track.name = '残阳废土峡谷';
    track.displayName = '残阳废土峡谷';
    track.themeName = 'sunset-wasteland-canyon';
    track.themeState = stats;
  }
  const biome = applySciFiBiome({ scene, track, renderer, level });
  return {
    name: 'sunset-wasteland-canyon',
    trackName: '残阳废土峡谷',
    biome: biome?.id || 'canyon_starship',
    biomeState: biome,
    biomePresets: biome ? [biome.id] : [],
    levelName: wastelandLevelName(level?.order ? level.order - 1 : 0, level?.nameZh),
    stats,
    canyonGroup: canyon.group,
    shoulderGroup: shoulder.group,
    shoulder: { count: shoulder.count, instanced: true, visualOnly: true },
    textures: { asphalt: texAsphalt, dirt: texDirt, hazard: texHazard },
    clonedTextures,
    dispose() {
      for (const t of clonedTextures) t?.dispose?.();
      scene.remove(canyon.group);
      canyon.mesaGeo?.dispose?.(); canyon.poseGeo?.dispose?.(); canyon.mesaMat?.dispose?.();
      scene.remove(shoulder.group);
      for (const g of shoulder.geos || []) g?.dispose?.();
      for (const m of shoulder.mats || []) m?.dispose?.();
      texAsphalt?.dispose?.(); texDirt?.dispose?.(); texHazard?.dispose?.();
      scene.remove(ambient);
    },
  };
}
