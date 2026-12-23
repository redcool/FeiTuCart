// Decision 119 Wave 12 - lost megastructure x magnetic wasteland: 5 distinct post-apocalyptic sci-fi biomes.
// Pure color/fog/light presets (zero asset requests); applied after the base wasteland skin so every track reads differently.
import * as THREE from 'three';

export const SCI_FI_BIOMES = Object.freeze({
  canyon_starship: Object.freeze({
    id: 'canyon_starship', nameZh: '坠舰残阳峡谷', trackName: '坠舰残阳峡谷',
    skyTop: '#33474F', skyMid: '#8FA0A0', skyHorizon: '#E8B36A', skyBottom: '#4A3B2C',
    fogColor: '#D6A66E', fogNear: 80, fogFar: 520, sunColor: '#FFC078', sunIntensity: 2.8,
    sunElevation: 12, sunAzimuth: 0.55, hemiSky: '#FFDEB0', hemiGround: '#6B4A33', hemiIntensity: 0.82,
    ground: '#BA8C54', roadTint: '#F6EEDD', wallTint: '#A08A6C', offroadTint: '#BA8C54',
    ambientColor: '#FFDCB4', ambientIntensity: 0.82, exposure: 1.12, cyan: '#3399A8', amber: '#D46828',
  }),
  arsenal_railgun: Object.freeze({
    id: 'arsenal_railgun', nameZh: '轨道电磁兵工厂', trackName: '轨道电磁兵工厂',
    skyTop: '#2C2624', skyMid: '#7A5244', skyHorizon: '#D06A32', skyBottom: '#241E1B',
    fogColor: '#7A4A32', fogNear: 60, fogFar: 420, sunColor: '#FF8A40', sunIntensity: 2.05,
    sunElevation: 18, sunAzimuth: 2.35, hemiSky: '#D89460', hemiGround: '#2E241E', hemiIntensity: 0.56,
    ground: '#3E352E', roadTint: '#B6A89A', wallTint: '#6F5D4F', offroadTint: '#3E352E',
    ambientColor: '#E8B080', ambientIntensity: 0.56, exposure: 0.94, cyan: '#3399A8', amber: '#D46828',
  }),
  subway_megadome: Object.freeze({
    id: 'subway_megadome', nameZh: '冷青磁浮废地铁', trackName: '冷青磁浮废地铁',
    skyTop: '#16242E', skyMid: '#243845', skyHorizon: '#2A4450', skyBottom: '#10181C',
    fogColor: '#1E3440', fogNear: 40, fogFar: 260, sunColor: '#9FB8C8', sunIntensity: 1.2,
    sunElevation: 30, sunAzimuth: 1.25, hemiSky: '#4A7A8C', hemiGround: '#141C20', hemiIntensity: 0.55,
    ground: '#2C3438', roadTint: '#C6D6DA', wallTint: '#50606A', offroadTint: '#2C3438',
    ambientColor: '#9FC6D2', ambientIntensity: 0.58, exposure: 0.95, cyan: '#3399A8', amber: '#D46828',
  }),
  ruin_monolith: Object.freeze({
    id: 'ruin_monolith', nameZh: '苍白钛钢旧都与废研所', trackName: '苍白钛钢旧都',
    skyTop: '#7E97A4', skyMid: '#B6C6CC', skyHorizon: '#D8E2E4', skyBottom: '#6F6A60',
    fogColor: '#C9D6DB', fogNear: 140, fogFar: 900, sunColor: '#FFF2E0', sunIntensity: 2.9,
    sunElevation: 55, sunAzimuth: 3.6, hemiSky: '#DCE8EC', hemiGround: '#7A7468', hemiIntensity: 0.90,
    ground: '#8A867C', roadTint: '#EDE8DE', wallTint: '#A39D91', offroadTint: '#8A867C',
    ambientColor: '#E4EEF0', ambientIntensity: 0.86, exposure: 1.05, cyan: '#3399A8', amber: '#D46828',
  }),
  crimson_black_sand: Object.freeze({
    id: 'crimson_black_sand', nameZh: '赤锈风暴台地与牧场', trackName: '赤锈风暴台地',
    skyTop: '#3E2B2A', skyMid: '#9A5A3E', skyHorizon: '#E0794A', skyBottom: '#3A2018',
    fogColor: '#B5603A', fogNear: 30, fogFar: 280, sunColor: '#FF8A4A', sunIntensity: 2.4,
    sunElevation: 10, sunAzimuth: 0.95, hemiSky: '#E6A070', hemiGround: '#4A2618', hemiIntensity: 0.60,
    ground: '#7A3820', roadTint: '#DCC4B2', wallTint: '#8F6548', offroadTint: '#7A3820',
    ambientColor: '#F0B080', ambientIntensity: 0.64, exposure: 1.0, cyan: '#3399A8', amber: '#D46828',
  }),
});

export const BIOME_BY_ORDER = Object.freeze({
  1: 'canyon_starship', 2: 'crimson_black_sand', 3: 'ruin_monolith', 4: 'subway_megadome', 5: 'canyon_starship',
  6: 'ruin_monolith', 7: 'arsenal_railgun', 8: 'ruin_monolith', 9: 'arsenal_railgun', 10: 'crimson_black_sand',
});

const skyTextures = new Map();

export function getSciFiBiome(levelOrId) {
  if (typeof levelOrId === 'string' && SCI_FI_BIOMES[levelOrId]) return SCI_FI_BIOMES[levelOrId];
  const order = levelOrId && typeof levelOrId === 'object' ? Number(levelOrId.order) || 1 : 1;
  return SCI_FI_BIOMES[BIOME_BY_ORDER[order] || BIOME_BY_ORDER[1]];
}

export function listSciFiBiomes() {
  return Object.values(SCI_FI_BIOMES).map((b) => ({ id: b.id, nameZh: b.nameZh, skyTop: b.skyTop, skyHorizon: b.skyHorizon, fogColor: b.fogColor, ground: b.ground }));
}

function skyTextureFor(biome) {
  if (typeof document === 'undefined') return null;
  if (skyTextures.has(biome.id)) return skyTextures.get(biome.id);
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, biome.skyTop); grad.addColorStop(0.42, biome.skyMid);
  grad.addColorStop(0.78, biome.skyHorizon); grad.addColorStop(1, biome.skyBottom);
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  // Dust / wind-streak haze so the sky never reads as a clean candy gradient.
  let a = 0x9e3779b1;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < 44; i++) {
    const y = 120 + rnd() * 330, h = 4 + rnd() * 22, x = rnd() * 420;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,238,214,0.075)' : 'rgba(44,32,24,0.08)';
    g.beginPath(); g.ellipse(x, y, 100 + rnd() * 190, h, 0, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
  skyTextures.set(biome.id, tex);
  return tex;
}

/** Apply a biome after WastelandTheme; deterministic, zero network requests. */
export function applySciFiBiome({ scene, track = null, renderer = null, level = null } = {}) {
  if (!scene) return null;
  const biome = getSciFiBiome(level);
  scene.background = new THREE.Color(biome.skyMid);
  scene.fog = new THREE.Fog(new THREE.Color(biome.fogColor), biome.fogNear, biome.fogFar);
  if (renderer) renderer.toneMappingExposure = biome.exposure;
  const el = THREE.MathUtils.degToRad(biome.sunElevation || 20), az = biome.sunAzimuth || 0.6;
  const sunDir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
  const skyTop = new THREE.Color(biome.skyTop), horizon = new THREE.Color(biome.skyHorizon), bottom = new THREE.Color(biome.skyBottom);
  let sun = null, hemi = null, ambient = null;
  scene.traverse((obj) => {
    const name = obj.name || '';
    if (obj.isDirectionalLight && !sun) {
      sun = obj; obj.color.set(biome.sunColor); obj.intensity = biome.sunIntensity; obj.position.copy(sunDir).multiplyScalar(140);
    } else if (obj.isHemisphereLight && !hemi) {
      hemi = obj; obj.color.set(biome.hemiSky); obj.groundColor.set(biome.hemiGround); obj.intensity = biome.hemiIntensity;
    } else if (obj.isAmbientLight && name === 'wasteland-ambient') {
      ambient = obj; obj.color.set(biome.ambientColor); obj.intensity = biome.ambientIntensity;
    }
    if (obj.isMesh && name === 'sky' && obj.material?.uniforms) {
      const u = obj.material.uniforms;
      if (u.uTop) u.uTop.value.copy(skyTop);
      if (u.uHorizon) u.uHorizon.value.copy(horizon);
      if (u.uBottom) u.uBottom.value.copy(bottom);
      if (u.uSunColor) u.uSunColor.value.set(biome.sunColor);
      if (u.uSunDir) u.uSunDir.value.copy(sunDir);
    }
    if (obj.isMesh && obj.material?.color) {
      if (name === 'terrain') obj.material.color.set(biome.ground);
      else if (name === 'offroad') obj.material.color.set(biome.offroadTint);
      else if (name === 'road') obj.material.color.set(biome.roadTint);
      else if (name === 'walls' || name === 'rails' || name === 'wallTops' || name === 'deck') obj.material.color.set(biome.wallTint);
      else if (name === 'boostPads') obj.material.color.set(biome.cyan);
    }
  });
  scene.userData.scifiBiome = biome.id;
  if (track) {
    track.biomeId = biome.id; track.biome = biome; track.scifiBiome = biome.id; track.scifiName = biome.trackName;
  }
  return {
    id: biome.id, nameZh: biome.nameZh, skyTop: biome.skyTop, skyHorizon: biome.skyHorizon, fogColor: biome.fogColor,
    fogNear: biome.fogNear, fogFar: biome.fogFar, sunColor: biome.sunColor, sunIntensity: biome.sunIntensity,
    hemiSky: biome.hemiSky, hemiGround: biome.hemiGround, hemiIntensity: biome.hemiIntensity,
    ground: biome.ground, sunDir: sunDir.toArray().map((v) => +v.toFixed(3)), fog: true,
  };
}
