// T-CART-20261231-002 Wave 14: 4-channel Houdini Splat terrain material + procedural micro-detail fallbacks + warm sunset sky.
// R=flowing sand, G=red canyon cliff, B=cracked alkali riverbed, A=tire-rut gravel. World-space UV, steep-slope triplanar.
import * as THREE from 'three';

const SIZE = 1600;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function canvasTex(size, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t;
}
export function makeLayerTextures() {
  const R = canvasTex(256, (g, s) => { const r = rng(1401); g.fillStyle = '#C8A36A'; g.fillRect(0, 0, s, s); for (let i = 0; i < 160; i += 1) { const y = (i / 160) * s; g.strokeStyle = `rgba(${90 + (r() * 50 | 0)},${62 + (r() * 36 | 0)},${34 + (r() * 20 | 0)},${0.22 + r() * 0.3})`; g.lineWidth = 1 + r() * 2.2; g.beginPath(); for (let x = 0; x <= s; x += 8) { const yy = y + Math.sin(x / 22 + i) * 3.5 + Math.sin(x / 6 + i * 2) * 1.4; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); } for (let i = 0; i < 2600; i += 1) { g.fillStyle = r() > 0.5 ? 'rgba(227,200,143,.32)' : 'rgba(122,86,52,.25)'; g.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 1.5); } });
  const G = canvasTex(256, (g, s) => { const r = rng(1402); g.fillStyle = '#8A4226'; g.fillRect(0, 0, s, s); for (let band = 0; band < 28; band += 1) { const y = band * (s / 28); g.fillStyle = band % 3 === 0 ? '#B0623A' : band % 3 === 1 ? '#7A3820' : '#5A2A18'; g.globalAlpha = 0.55 + r() * 0.3; g.fillRect(0, y, s, s / 28 * (0.7 + r() * 0.7)); } g.globalAlpha = 1; for (let i = 0; i < 30; i += 1) { g.strokeStyle = `rgba(48,28,18,${0.35 + r() * 0.35})`; g.lineWidth = 1 + r() * 2.5; g.beginPath(); const x = r() * s; g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 40, s); g.stroke(); } for (let i = 0; i < 800; i += 1) { g.fillStyle = r() > 0.5 ? 'rgba(176,98,58,.3)' : 'rgba(74,36,22,.35)'; g.fillRect(r() * s, r() * s, 1 + r() * 4, 1 + r() * 2); } });
  const B = canvasTex(256, (g, s) => { const r = rng(1403); g.fillStyle = '#B8B3A5'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(74,78,74,.55)'; g.lineWidth = 1.5; const cell = 32; for (let y = 0; y < s; y += cell) for (let x = 0; x < s; x += cell) { const ox = (r() - 0.5) * 10, oy = (r() - 0.5) * 10; g.beginPath(); g.moveTo(x + ox, y + cell / 2); g.lineTo(x + cell / 2, y + oy); g.lineTo(x + cell + ox * 0.4, y + cell / 2); g.lineTo(x + cell / 2, y + cell + oy * 0.4); g.closePath(); g.stroke(); } for (let i = 0; i < 900; i += 1) { g.fillStyle = r() > 0.55 ? 'rgba(216,212,198,.5)' : 'rgba(111,118,118,.3)'; g.fillRect(r() * s, r() * s, 1 + r() * 3, 1 + r() * 2); } });
  const A = canvasTex(256, (g, s) => { const r = rng(1404); g.fillStyle = '#6B665C'; g.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i += 1) { g.fillStyle = r() > 0.5 ? 'rgba(167,154,132,.5)' : 'rgba(58,53,48,.5)'; const q = 1 + r() * 4; g.fillRect(r() * s, r() * s, q, q); } for (const y of [s * 0.3, s * 0.7]) { g.fillStyle = 'rgba(90,74,58,.7)'; g.fillRect(0, y - 5, s, 10); for (let x = 0; x < s; x += 12) { g.fillStyle = 'rgba(90,74,58,.35)'; g.fillRect(x + (r() - 0.5) * 6, y + 5, 6, 5); } } });
  return { R, G, B, A };
}
// fallback 4-channel splat when SharedAssets is not mounted: R sand, G canyon/steep, B basin/salt, A route gravel band.
export function makeFallbackSplatTex({ zoneAt, canyonDistance, nearRoute }) {
  const size = 384; const data = new Uint8Array(size * size * 4);
  for (let iz = 0; iz < size; iz += 1) for (let ix = 0; ix < size; ix += 1) {
    const x = -800 + (ix + 0.5) / size * 1600, z = -800 + (iz + 0.5) / size * 1600; const zone = zoneAt(x, z); const d = canyonDistance(x, z);
    let r = 1, gg = 0, b = 0, a = 0;
    if (zone === 'red_canyon' || d < 38) { const w = zone === 'red_canyon' ? 1 : 0.7; r = 1 - w; gg = w; }
    if (zone === 'dry_basin' || zone === 'salt_flat') { r = 0.12; gg = 0; b = 0.88; }
    const nr = nearRoute(x, z); if (nr < 5.5) { const q = Math.min(1, Math.max(0, 1 - (nr - 3.2) / 2.3)); r *= 1 - q * 0.8; b *= 1 - q * 0.6; a = q * 0.85; }
    const i = (iz * size + ix) * 4; data[i] = Math.round(r * 255); data[i + 1] = Math.round(gg * 255); data[i + 2] = Math.round(b * 255); data[i + 3] = Math.round(a * 255);
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function createSkyTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#33474F'); gr.addColorStop(0.38, '#8FA0A0'); gr.addColorStop(0.62, '#E8B36A'); gr.addColorStop(0.76, '#C99A66'); gr.addColorStop(1, '#8A6A4E'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; t.needsUpdate = true; return t;
}
export function createSplatMaterial({ splatTex, layers, roughness = 0.88 } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness, metalness: 0, vertexColors: false });
  const u = { uSplat: { value: splatTex }, uR: { value: layers.R }, uG: { value: layers.G }, uB: { value: layers.B }, uA: { value: layers.A } };
  mat.userData.owSplat = { uniforms: u, channels: ['flowing_fine_sand', 'weathered_red_canyon_cliff', 'cracked_alkali_riverbed', 'implicit_track_tire_rut_gravel'], triplanar: true, smoothstep: [0.08, 0.92], blend: 'top2-normalized+minor-slope-mask', thirdLayerMaskOnly: true };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNormal = normalize(mat3(modelMatrix) * normal);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSplat;\nuniform sampler2D uR;\nuniform sampler2D uG;\nuniform sampler2D uB;\nuniform sampler2D uA;\nvarying vec3 vWPos;\nvarying vec3 vWNormal;\nvec4 owW;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 owUv = clamp((vWPos.xz + 800.0) / 1600.0, 0.0, 1.0);
        vec4 owRaw = texture2D(uSplat, owUv);
        vec4 w = vec4(smoothstep(0.08, 0.92, owRaw.r), smoothstep(0.08, 0.92, owRaw.g), smoothstep(0.08, 0.92, owRaw.b), smoothstep(0.08, 0.92, owRaw.a));
        float owSum = max(0.0001, w.r + w.g + w.b + w.a); w /= owSum;
        // top-2 normalized blend: keep exactly the two largest channels; 3rd/4th (minor) only feed the height/slope mask below.
        int owI1 = 0; float owW1 = w.r;
        if (w.g > owW1) { owW1 = w.g; owI1 = 1; } if (w.b > owW1) { owW1 = w.b; owI1 = 2; } if (w.a > owW1) { owW1 = w.a; owI1 = 3; }
        vec4 owTmp = w; if (owI1 == 0) owTmp.r = 0.0; else if (owI1 == 1) owTmp.g = 0.0; else if (owI1 == 2) owTmp.b = 0.0; else owTmp.a = 0.0;
        int owI2 = -1; float owW2 = 0.0;
        if (owTmp.r > owW2) { owW2 = owTmp.r; owI2 = 0; } if (owTmp.g > owW2) { owW2 = owTmp.g; owI2 = 1; } if (owTmp.b > owW2) { owW2 = owTmp.b; owI2 = 2; } if (owTmp.a > owW2) { owW2 = owTmp.a; owI2 = 3; }
        vec4 owTop = vec4(0.0);
        if (owI1 == 0) owTop.r = owW1; else if (owI1 == 1) owTop.g = owW1; else if (owI1 == 2) owTop.b = owW1; else owTop.a = owW1;
        if (owW2 > 0.0001) { if (owI2 == 0) owTop.r = owW2; else if (owI2 == 1) owTop.g = owW2; else if (owI2 == 2) owTop.b = owW2; else owTop.a = owW2; }
        owSum = max(0.0001, owW1 + owW2); w = owTop / owSum;
        float owThird = clamp(1.0 - owW1 - owW2, 0.0, 1.0);
        owW = w;
        vec2 owP = vWPos.xz;
        vec3 owR = texture2D(uR, owP / 5.0).rgb;
        vec3 owB = texture2D(uB, owP / 4.0).rgb;
        vec3 owA = texture2D(uA, owP / 2.5).rgb;
        float owSteep = clamp((1.0 - smoothstep(0.55, 0.86, abs(vWNormal.y))) + owThird * smoothstep(0.08, 0.92, owRaw.g) * 0.35, 0.0, 1.0);
        vec3 owG = mix(texture2D(uG, owP / 7.5).rgb, texture2D(uG, vWPos.zy / 8.5).rgb, owSteep);
        vec3 owAlbedo = w.r * owR + w.g * owG + w.b * owB + w.a * owA;
        diffuseColor.rgb *= owAlbedo;
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor *= mix(0.84, 0.94, owW.b) * mix(0.88, 0.96, owW.a);
      `);
  };
  mat.customProgramCacheKey = () => 'ow-splat-top2-triplanar-v2';
  return mat;
}
export { SIZE };
