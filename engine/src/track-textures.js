// Procedural CanvasTextures for the track (Agent 1 — World). No external assets.
import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function finish(c, { repeat = true, anisotropy = 8, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(c);
  if (repeat) { tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; }
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function speckle(ctx, w, h, count, colors, rand, minS = 1, maxS = 2.5) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[(rand() * colors.length) | 0];
    const s = minS + rand() * (maxS - minS);
    ctx.fillRect(rand() * w, rand() * h, s, s);
  }
}

// Wave 12 magnetic concrete: high-sharpness 1024² cracked slabs, exposed rebar, dirty ion-cyan chevrons.
export function makeAsphaltTexture() {
  const W = 1024, H = 1024;
  const [c, ctx] = canvas(W, H);
  const rand = rng(119);
  const base = ctx.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, '#777469'); base.addColorStop(0.5, '#625f56'); base.addColorStop(1, '#706b60');
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  // Large cast slabs (8m x 8m panels) with crisp dark seams and chipped corners.
  for (let gy = 0; gy < 4; gy += 1) for (let gx = 0; gx < 4; gx += 1) {
    const x = gx * 256, y = gy * 256;
    ctx.fillStyle = rand() < 0.5 ? 'rgba(126,122,112,0.16)' : 'rgba(86,82,75,0.16)';
    ctx.fillRect(x + 2, y + 2, 252, 252);
    ctx.strokeStyle = 'rgba(34,30,26,0.8)'; ctx.lineWidth = 4;
    ctx.strokeRect(x + 1, y + 1, 254, 254);
    // Chipped edges / broken corners.
    for (let k = 0; k < 3; k += 1) {
      const cx = x + (rand() < 0.5 ? 0 : 256), cy = y + rand() * 256, r = 8 + rand() * 22;
      ctx.fillStyle = 'rgba(52,47,41,0.7)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (rand() - 0.5) * 40, cy + r); ctx.lineTo(cx + (rand() - 0.5) * 40, cy - r); ctx.closePath(); ctx.fill();
    }
  }
  // Cracks: sharp dark fracture lines with a thin dusty highlight.
  for (let i = 0; i < 46; i += 1) {
    let x = rand() * W, y = rand() * H; const steps = 4 + (rand() * 8 | 0);
    ctx.strokeStyle = 'rgba(22,20,18,0.85)'; ctx.lineWidth = 1.2 + rand() * 1.8; ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < steps; k += 1) { x += (rand() - 0.5) * 52; y += 12 + rand() * 42; ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168,158,142,0.28)'; ctx.lineWidth = 1; ctx.stroke();
  }
  // Exposed rusty rebar bars poking out of broken seams.
  ctx.lineCap = 'round';
  for (let i = 0; i < 34; i += 1) {
    const x = rand() * W, y = rand() * H, len = 18 + rand() * 54, ang = rand() * Math.PI;
    ctx.strokeStyle = rand() < 0.5 ? '#6f3a22' : '#8a4a2a'; ctx.lineWidth = 2 + rand() * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke();
  }
  speckle(ctx, W, H, 12000, ['#4d4a43', '#8b877c', '#6a665d', '#3d3a35', '#9a9589'], rand, 1, 2.4);
  // Oily tire-wear grooves along the racing lanes.
  for (const cx of [0.29, 0.71]) {
    const g = ctx.createLinearGradient(W * (cx - 0.11), 0, W * (cx + 0.11), 0);
    g.addColorStop(0, 'rgba(26,25,24,0)'); g.addColorStop(0.5, 'rgba(26,25,24,0.24)'); g.addColorStop(1, 'rgba(26,25,24,0)');
    ctx.fillStyle = g; ctx.fillRect(W * (cx - 0.11), 0, W * 0.22, H);
  }
  // Edge shoulders: dusty ochre/off-white strips.
  ctx.fillStyle = '#b8ab90'; ctx.fillRect(W * 0.028, 0, W * 0.024, H); ctx.fillRect(W * (1 - 0.052), 0, W * 0.024, H);
  // Ion-cyan magnetic guidance chevrons down the centre lane.
  for (let y = 64; y < H; y += 128) {
    ctx.strokeStyle = 'rgba(18,70,80,0.85)'; ctx.lineWidth = 18; ctx.lineJoin = 'miter';
    ctx.beginPath(); ctx.moveTo(W * 0.40, y + 52); ctx.lineTo(W * 0.5, y + 12); ctx.lineTo(W * 0.60, y + 52); ctx.stroke();
    ctx.strokeStyle = '#3399A8'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(W * 0.40, y + 52); ctx.lineTo(W * 0.5, y + 12); ctx.lineTo(W * 0.60, y + 52); ctx.stroke();
    ctx.strokeStyle = 'rgba(122,226,236,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(W * 0.43, y + 50); ctx.lineTo(W * 0.5, y + 22); ctx.lineTo(W * 0.57, y + 50); ctx.stroke();
  }
  // Worn lane dashes.
  ctx.fillStyle = 'rgba(196,186,164,0.55)'; for (const lx of [0.245, 0.755]) for (let y = 0; y < H; y += 256) ctx.fillRect(W * lx - 4, y + 170, 8, 70);
  return finish(c, { anisotropy: 16 });
}

// Emissive companion: black base + dirty ion-cyan chevrons (matched to the concrete centre band).
export function makeMagneticArrowEmissiveTexture() {
  const W = 512, H = 1024;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
  for (let y = 32; y < H; y += 64) {
    ctx.strokeStyle = 'rgba(51,153,168,0.9)'; ctx.lineWidth = 12; ctx.lineJoin = 'miter';
    ctx.beginPath(); ctx.moveTo(W * 0.36, y + 28); ctx.lineTo(W * 0.5, y + 6); ctx.lineTo(W * 0.64, y + 28); ctx.stroke();
    ctx.strokeStyle = 'rgba(164,238,244,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W * 0.41, y + 27); ctx.lineTo(W * 0.5, y + 11); ctx.lineTo(W * 0.59, y + 27); ctx.stroke();
  }
  return finish(c, { anisotropy: 16 });
}

// Dark rust-red / cream rumble strip: u across (0..1), v along (one dark-red + one cream block per repeat)
export function makeCurbTexture() {
  const [c, ctx] = canvas(64, 128);
  ctx.fillStyle = '#6b3428'; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#d8cba8'; ctx.fillRect(0, 64, 64, 64);
  // bevel shading
  const g = ctx.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.25)');
  g.addColorStop(0.2, 'rgba(0,0,0,0)');
  g.addColorStop(0.8, 'rgba(230,216,184,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 128);
  return finish(c);
}

// Offroad band: dry wasteland scrub / dusty ground (low saturation; no bright lawn green).
export function makeGrassTexture() {
  const W = 256, H = 256;
  const [c, ctx] = canvas(W, H);
  const rand = rng(23);
  ctx.fillStyle = '#6b6244'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(216,203,168,0.06)'; ctx.fillRect(0, 0, W, H / 2);
  speckle(ctx, W, H, 5000, ['#5e573d', '#7a6e4b', '#655d41', '#847452', '#58523a'], rand, 1, 3);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = ['#c2ae7a', '#d8cba8', '#a8845a'][(rand() * 3) | 0];
    ctx.fillRect(rand() * W, rand() * H, 2, 2);
  }
  return finish(c);
}

export function makeSandTexture() {
  const W = 256, H = 256;
  const [c, ctx] = canvas(W, H);
  const rand = rng(31);
  ctx.fillStyle = '#e9cf92'; ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 6000, ['#dcc080', '#f3dca6', '#d2b574', '#efd79c'], rand, 1, 2.5);
  return finish(c);
}

export function makeConcreteTexture() {
  const W = 256, H = 256;
  const [c, ctx] = canvas(W, H);
  const rand = rng(41);
  ctx.fillStyle = '#b9bcc2'; ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 4000, ['#a8abb2', '#c7cad0', '#9fa3aa'], rand, 1, 2);
  ctx.strokeStyle = 'rgba(80,80,90,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(W, 1); ctx.stroke();
  return finish(c);
}

// Wasteland sponsor-style barrier panels (muted rust / ochre / army green / cream). u along wall, v up the wall.
export function makeBarrierTexture() {
  const W = 1024, H = 128;
  const [c, ctx] = canvas(W, H);
  const panels = [
    { bg: '#6b3428', fg: '#d8cba8', text: 'WASTE' },
    { bg: '#8a6a35', fg: '#2a2622', text: 'FEITU' },
    { bg: '#4c564a', fg: '#d8cba8', text: 'CART' },
    { bg: '#8a7a5e', fg: '#2a2622', text: 'GO!' },
  ];
  const pw = W / panels.length;
  panels.forEach((p, i) => {
    ctx.fillStyle = p.bg; ctx.fillRect(i * pw, 0, pw, H);
    ctx.fillStyle = 'rgba(230,216,184,0.16)'; ctx.fillRect(i * pw, 0, pw, 18);
    ctx.fillStyle = 'rgba(26,23,20,0.22)'; ctx.fillRect(i * pw, H - 18, pw, 18);
    ctx.fillStyle = p.fg;
    ctx.font = 'bold 72px "Lilita One", "Arial Black", Impact, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.text, i * pw + pw / 2, H / 2 + 4);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(i * pw, 0, 4, H);
  });
  return finish(c);
}

// Bridge parapet: cream & faded army-green/rust chevron bands. u along, v up
export function makeRailTexture() {
  const W = 256, H = 64;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#d8cba8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4c564a';
  for (let x = -H; x < W + H; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, H); ctx.lineTo(x + 32, H); ctx.lineTo(x + 32 + H, 0); ctx.lineTo(x + H, 0);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#9a8a6a'; ctx.fillRect(0, 0, W, 6); ctx.fillRect(0, H - 6, W, 6);
  return finish(c);
}

// Boost pad: low-saturation rust-ochre base with cream chevrons + dark-iron outline (still scrolls in update()).
export function makeBoostTexture() {
  const W = 128, H = 256;
  const [c, ctx] = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#7e6b48'); g.addColorStop(0.5, '#9b8458'); g.addColorStop(1, '#7e6b48');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 2; k++) {
    const y0 = k * 128;
    ctx.beginPath();
    ctx.moveTo(14, y0 + 96); ctx.lineTo(64, y0 + 30); ctx.lineTo(114, y0 + 96);
    ctx.lineTo(114, y0 + 124); ctx.lineTo(64, y0 + 58); ctx.lineTo(14, y0 + 124);
    ctx.closePath();
    ctx.fillStyle = '#e6d8b8'; ctx.fill();
    ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, y0 + 104); ctx.lineTo(64, y0 + 70); ctx.lineTo(98, y0 + 104);
    ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 8; ctx.strokeRect(4, -10, W - 8, H + 20);
  return finish(c);
}

// Jump ramp top: dark-iron base, low-saturation ochre hazard bands, cream arrow + dark rust edge; v along ramp.
export function makeRampTexture() {
  const W = 256, H = 256;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#2a2622'; ctx.fillRect(0, 0, W, H);
  // worn diagonal hazard bands (muted ochre / dark ochre; no blue, no fluorescent yellow)
  for (let x = -H; x < W + H; x += 48) {
    ctx.fillStyle = ((x / 48) & 1) ? '#8c764e' : '#6e5d3f';
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 22, 0); ctx.lineTo(x + 22 - H, H); ctx.lineTo(x - H, H);
    ctx.closePath(); ctx.fill();
  }
  // dark rust-red warning frame with cream inner line
  ctx.strokeStyle = '#6b3428'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, W - 18, H - 18);
  ctx.strokeStyle = '#b89f6e'; ctx.lineWidth = 3; ctx.strokeRect(21, 21, W - 42, H - 42);
  // forward arrow: muted ochre fill, dark-iron outline, cream inner stripe
  ctx.beginPath();
  ctx.moveTo(128, 28); ctx.lineTo(204, 120); ctx.lineTo(158, 120); ctx.lineTo(158, 230);
  ctx.lineTo(98, 230); ctx.lineTo(98, 120); ctx.lineTo(52, 120); ctx.closePath();
  ctx.fillStyle = '#b89f6e'; ctx.fill();
  ctx.strokeStyle = '#1a1714'; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 52); ctx.lineTo(180, 110); ctx.lineTo(144, 110);
  ctx.strokeStyle = '#e6d8b8'; ctx.lineWidth = 5; ctx.stroke();
  return finish(c, { repeat: false });
}

export function makeCheckerTexture(cols = 8, rows = 2) {
  const S = 32;
  const [c, ctx] = canvas(cols * S, rows * S);
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
    ctx.fillStyle = (x + y) % 2 ? '#1a1714' : '#d8cba8';
    ctx.fillRect(x * S, y * S, S, S);
  }
  const t = finish(c);
  t.magFilter = THREE.NearestFilter;
  return t;
}

export function makeBannerTexture(title) {
  const W = 1024, H = 128;
  const [c, ctx] = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7a3a1e'); g.addColorStop(1, '#2b150c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // checkered ends (wasteland amber/soot, not Mario red/white)
  const S = 16;
  for (const x0 of [0, W - 96]) for (let x = 0; x < 6; x++) for (let y = 0; y < 8; y++) {
    ctx.fillStyle = (x + y) % 2 ? '#17100b' : '#b77a3a';
    ctx.fillRect(x0 + x * S, y * S, S, S);
  }
  ctx.fillStyle = '#c58a45';
  ctx.fillRect(96, 0, W - 192, 8); ctx.fillRect(96, H - 8, W - 192, 8);
  ctx.font = 'bold 78px "Microsoft YaHei", "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 10; ctx.strokeStyle = '#1a0c06';
  ctx.strokeText(title, W / 2, H / 2 + 5);
  ctx.fillStyle = '#ffe2b0';
  ctx.fillText(title, W / 2, H / 2 + 5);
  return finish(c, { repeat: false });
}

// Stand canopy stripes (muted cream / dark rust-red defaults)
export function makeStripeTexture(a = '#d8cba8', b = '#6b3428', n = 8) {
  const [c, ctx] = canvas(256, 16);
  for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? b : a; ctx.fillRect(i * 256 / n, 0, 256 / n, 16); }
  return finish(c);
}
