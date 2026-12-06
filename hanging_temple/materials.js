/**
 * Hanging Temple of Mount Heng (山西恒山悬空寺 · 北魏太和十五年 491)
 * High-Fidelity Procedural PBR Material Bank (100% procedural CanvasTexture + Sobel Normal Maps)
 *
 * Physically-Based Surface Architecture:
 *   - Real Sobel height-to-tangent-space Normal Maps + Per-Pixel Roughness Maps on all hero surfaces
 *   - `MeshPhysicalMaterial` with ceramic clearcoat on glazed tiles/ridges, tung-oil satin clearcoat on
 *     aged Shanxi cypress timber, anisotropic brushed gilt bronze on Three Teachings statues, and
 *     specular-reflective emerald Jinlong Gorge river water
 *   - Stratified karst limestone cliff rock with undulating bedding planes, cracks, mineral seepage &
 *     vertex-color AO support (`vertexColors: true`)
 *   - Aged lime plaster, weathered vermilion wall stucco, carved stone masonry, flagstone terrace,
 *     and glowing dusk/night lattice window mullions
 */

import { createSharedBotanicalMaterials } from '../shared_assets/botanical_kit.js';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(THREE, canvas, {
  isColor = true,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 8,
  clamp = false,
} = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) tex.repeat.set(repeatX, repeatY);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a grayscale heightfield Canvas into a tileable tangent-space Normal Map (`CanvasTexture`)
 * using a 3x3 Sobel filter for crisp micro-relief shading at all camera angles.
 */
function heightCanvasToNormalCanvas(heightCanvas, strength = 2.4) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = makeCanvas(w, h);
  const outCtx = outCanvas.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const hy = ((y % h) + h) % h;
    return src[(hy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

/**
 * Generates museum-grade stratified Mount Heng Shanxi limestone cliff maps (`恒山翠屏峰层状峭壁岩石`):
 *   - Undulating sinusoidal sedimentary rock layers (warm ochre, iron-oxide rust, weathered dolomite grey)
 *   - Chiseled angular cliff fracture ledges & deep dark horizontal bedding seams
 *   - Vertical rainwater mineral streaks, pale calcite veins & alpine moss crevices
 *   - Matched Sobel tangent-space Normal Map + Roughness Map
 */
function createCliffLimestoneMaps(THREE, anisotropy) {
  const size = 1024;
  const c = makeCanvas(size, size);
  const h = makeCanvas(size, size);
  const r = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = seededRandom(491);

  ctx.fillStyle = '#978164';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dadada';
  rCtx.fillRect(0, 0, size, size);

  const palette = [
    [162, 134, 98],  // Golden Shanxi ochre dolomite
    [142, 118, 88],  // Weathered warm sandstone
    [174, 141, 96],  // Sun-baked amber limestone
    [122, 110, 96],  // Cool grey karst stratum
    [152, 114, 78],  // Iron-oxide rust stratum
    [106, 98, 88],   // Shaded slate seam
    [134, 122, 102], // Pale weathered buff rock
  ];

  // 1. Undulating wavy sedimentary rock strata (tileable horizontally via 2*PI*k harmonics)
  const bands = 54;
  const bh = size / bands;
  for (let i = 0; i < bands; i++) {
    const baseY = i * bh;
    const rgb = palette[Math.floor(rand() * palette.length)];
    const d = Math.round((rand() - 0.5) * 22);
    const freq1 = (1 + Math.floor(rand() * 3)) * Math.PI * 2;
    const freq2 = (2 + Math.floor(rand() * 5)) * Math.PI * 2;
    const ph1 = rand() * Math.PI * 2;
    const ph2 = rand() * Math.PI * 2;
    const amp1 = 2.5 + rand() * 5.5;
    const amp2 = 1.0 + rand() * 2.5;
    const thickness = bh * (0.95 + rand() * 0.55);

    const drawWaveBand = (targetCtx, fillStyle, yOff = 0, bandH = thickness) => {
      targetCtx.fillStyle = fillStyle;
      targetCtx.beginPath();
      const steps = 64;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = u * size;
        const wy = baseY + yOff + Math.sin(u * freq1 + ph1) * amp1 + Math.cos(u * freq2 + ph2) * amp2;
        if (s === 0) targetCtx.moveTo(x, wy);
        else targetCtx.lineTo(x, wy);
      }
      for (let s = steps; s >= 0; s--) {
        const u = s / steps;
        const x = u * size;
        const wy = baseY + yOff + bandH + Math.sin(u * freq1 + ph1 + 0.3) * amp1 + Math.cos(u * freq2 + ph2) * amp2;
        targetCtx.lineTo(x, wy);
      }
      targetCtx.closePath();
      targetCtx.fill();
    };

    drawWaveBand(ctx, `rgb(${rgb[0] + d},${rgb[1] + d},${rgb[2] + d})`);
    const hv = Math.round(92 + rand() * 124);
    drawWaveBand(hCtx, `rgb(${hv},${hv},${hv})`);
    const rv = Math.round(188 + rand() * 56);
    drawWaveBand(rCtx, `rgb(${rv},${rv},${rv})`);

    // Cracked bedding-plane crevice shadow line
    const crackH = 1.6 + rand() * 3.8;
    drawWaveBand(ctx, `rgba(28, 22, 17, ${0.26 + rand() * 0.36})`, -1, crackH);
    drawWaveBand(hCtx, '#141414', -1, crackH + 1.5);
    drawWaveBand(rCtx, '#f5f5f5', -1, crackH + 1.5);

    // Subtle sunlit upper bevel highlight right below each bedding crevice
    drawWaveBand(ctx, `rgba(222, 198, 158, ${0.08 + rand() * 0.12})`, crackH, 2.2);
    drawWaveBand(hCtx, '#dedede', crackH, 2.6);
  }

  // 2. Angular cleaved limestone fracture blocks & vertical jointing planes
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const bw = 18 + rand() * 72;
    const bhh = 10 + rand() * 34;
    const dark = rand() > 0.48;
    ctx.fillStyle = dark
      ? `rgba(42, 34, 26, ${0.08 + rand() * 0.14})`
      : `rgba(202, 178, 138, ${0.06 + rand() * 0.11})`;
    ctx.fillRect(x, y, bw, bhh);

    // Crisp vertical cleavage crack on block edge
    ctx.fillStyle = `rgba(24, 19, 15, ${0.18 + rand() * 0.28})`;
    ctx.fillRect(x, y, 1.8 + rand() * 2.2, bhh + rand() * 14);

    const hv = dark ? 64 : 196;
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.35)`;
    hCtx.fillRect(x, y, bw, bhh);
    hCtx.fillStyle = '#181818';
    hCtx.fillRect(x, y, 2.2, bhh + 10);

    const rv = dark ? 232 : 178;
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.35)`;
    rCtx.fillRect(x, y, bw, bhh);
  }

  // 3. Vertical rainwater-seepage mineral streaks (darker & slightly glossier wet-mineral feel)
  for (let i = 0; i < 115; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 3 + rand() * 18;
    const len = 70 + rand() * 280;
    const g = ctx.createLinearGradient(x, y, x, y + len);
    g.addColorStop(0, 'rgba(34, 28, 22, 0.0)');
    g.addColorStop(0.2, `rgba(34, 28, 22, ${0.12 + rand() * 0.14})`);
    g.addColorStop(0.8, `rgba(46, 38, 30, ${0.08 + rand() * 0.10})`);
    g.addColorStop(1, 'rgba(34, 28, 22, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, len);

    rCtx.fillStyle = 'rgba(135, 135, 135, 0.25)';
    rCtx.fillRect(x, y, w, len);
  }

  // 4. Fine karst mineral speckles, quartz flecks & olive alpine cliff lichen
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1 + rand() * 3.8;
    const pick = rand();
    if (pick > 0.88) {
      ctx.fillStyle = `rgba(82, 98, 66, ${0.08 + rand() * 0.12})`; // Alpine cliff moss
    } else if (pick > 0.72) {
      ctx.fillStyle = `rgba(220, 200, 166, ${0.07 + rand() * 0.09})`; // Calcite grain
    } else {
      ctx.fillStyle = `rgba(38, 30, 22, ${0.06 + rand() * 0.11})`; // Mineral pit
    }
    ctx.fillRect(x, y, rad, rad);

    if (pick < 0.35) {
      const hv = pick < 0.18 ? 45 : 215;
      hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.35)`;
      hCtx.fillRect(x, y, rad, rad);
    }
  }

  const normalCanvas = heightCanvasToNormalCanvas(h, 3.4);

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 3.5, repeatY: 2.5, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 3.5, repeatY: 2.5, anisotropy }),
    roughnessMap: finalizeTexture(THREE, r, { isColor: false, repeatX: 3.5, repeatY: 2.5, anisotropy }),
  };
}

/**
 * Generates glazed Shanxi slate-blue barrel roof tiles with emerald-turquoise glazed eave border
 * (`灰蓝筒瓦、绿琉璃剪边与瓦当滴水`) + Sobel tangent-space Normal Map + Glaze Roughness Map.
 */
function createCliffTileMaps(THREE, anisotropy, {
  size = 1024,
  cols = 28,
  rows = 22,
  repeatX = 3.0,
  repeatY = 1.8,
  seed = 492,
} = {}) {
  const c = makeCanvas(size, size);
  const h = makeCanvas(size, size);
  const r = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = seededRandom(seed);

  ctx.fillStyle = '#3d4852';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#505050';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#808080';
  rCtx.fillRect(0, 0, size, size);

  const colW = size / cols;
  const rowH = size / rows;

  for (let col = 0; col < cols; col++) {
    const x0 = col * colW;
    // Cylindrical clay barrel tile shading
    const grad = ctx.createLinearGradient(x0, 0, x0 + colW, 0);
    grad.addColorStop(0.0, '#161c22');
    grad.addColorStop(0.14, '#2d3741');
    grad.addColorStop(0.32, '#4d5c69');
    grad.addColorStop(0.48, '#7a8b9a');
    grad.addColorStop(0.64, '#566674');
    grad.addColorStop(0.84, '#2e3842');
    grad.addColorStop(1.0, '#161c22');
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, colW, size);

    // Smooth semicircular barrel profile in heightfield for true curved specular normal map!
    const hGrad = hCtx.createLinearGradient(x0, 0, x0 + colW, 0);
    hGrad.addColorStop(0.0, '#080808');
    hGrad.addColorStop(0.18, '#686868');
    hGrad.addColorStop(0.36, '#cbcbcb');
    hGrad.addColorStop(0.50, '#ffffff');
    hGrad.addColorStop(0.64, '#cbcbcb');
    hGrad.addColorStop(0.82, '#686868');
    hGrad.addColorStop(1.0, '#080808');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(x0, 0, colW, size);

    // Per-tile hand-fired kiln tone & glaze roughness variation
    for (let row = 0; row < rows; row++) {
      const shade = (rand() - 0.5) * 32;
      ctx.fillStyle = shade >= 0
        ? `rgba(195, 208, 218, ${Math.abs(shade) / 255})`
        : `rgba(14, 20, 26, ${Math.abs(shade) / 255})`;
      ctx.fillRect(x0, row * rowH, colW, rowH);

      // Matte weathered dust in valleys vs. glossy glazed crown
      const rv = Math.round(92 + rand() * 64);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x0 + 3, row * rowH + 2, colW - 6, rowH - 4);
      rCtx.fillStyle = '#dcdcdc';
      rCtx.fillRect(x0, row * rowH, 3, rowH);
    }
  }

  // Iconic emerald-turquoise & gold-rimmed glazed eave border (`孔雀绿琉璃剪边与莲花瓦当`)
  const trimH = rowH * 2.4;
  const trimGrad = ctx.createLinearGradient(0, size - trimH, 0, size);
  trimGrad.addColorStop(0, 'rgba(34, 118, 92, 0.0)');
  trimGrad.addColorStop(0.18, 'rgba(38, 128, 98, 0.90)');
  trimGrad.addColorStop(0.76, 'rgba(26, 98, 76, 0.96)');
  trimGrad.addColorStop(1.0, 'rgba(20, 74, 58, 0.98)');
  ctx.fillStyle = trimGrad;
  ctx.fillRect(0, size - trimH, size, trimH);

  // Glossy ceramic glaze on emerald eave border (lower roughness)
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, size - trimH * 0.85, size, trimH * 0.85);

  // Sculpted circular lotus eave-end medallions (`瓦当`) along the eave edge
  for (let col = 0; col < cols; col++) {
    const cx = (col + 0.5) * colW;
    const cy = size - rowH * 0.52;
    const rad = colW * 0.34;
    ctx.fillStyle = '#d6b058';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#256c56';
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.65, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillStyle = '#ffffff';
    hCtx.beginPath();
    hCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Overlapping horizontal tile lap shadow seams
  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    ctx.fillStyle = 'rgba(10, 14, 20, 0.68)';
    ctx.fillRect(0, y, size, 4.5);
    hCtx.fillStyle = '#0a0a0a';
    hCtx.fillRect(0, y, size, 5.0);
    rCtx.fillStyle = '#e8e8e8';
    rCtx.fillRect(0, y, size, 5.0);
  }

  const normalCanvas = heightCanvasToNormalCanvas(h, 2.8);

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX, repeatY, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX, repeatY, anisotropy }),
    roughnessMap: finalizeTexture(THREE, r, { isColor: false, repeatX, repeatY, anisotropy }),
  };
}

/**
 * Generates tung-oil soaked Shanxi red-lacquer cypress timber (`桐油浸渍铁杉红木`)
 * with rich longitudinal wood fibers, subtle age splits, knots, Sobel Normal Map & Satin Roughness Map.
 */
function createCypressTimberMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const h = makeCanvas(size, size);
  const r = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = seededRandom(493);

  ctx.fillStyle = '#842319';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);

  // Subtle vertical lacquered wood grain fibers
  for (let i = 0; i < 340; i++) {
    const x = rand() * size;
    const w = 0.8 + rand() * 3.4;
    const bright = rand() > 0.45;
    ctx.fillStyle = bright
      ? `rgba(178, 66, 44, ${0.06 + rand() * 0.11})`
      : `rgba(42, 10, 8, ${0.08 + rand() * 0.14})`;
    ctx.fillRect(x, 0, w, size);

    const hv = Math.round(112 + (rand() - 0.5) * 78);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, 0, w, size);

    const rv = Math.round(108 + rand() * 68);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, 0, w, size);
  }

  // Aged timber weathering check-lines & subtle wood knots
  for (let i = 0; i < 24; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 40 + rand() * 140;
    ctx.fillStyle = 'rgba(28, 7, 5, 0.42)';
    ctx.fillRect(x, y, 1.4, len);
    hCtx.fillStyle = '#181818';
    hCtx.fillRect(x, y, 1.8, len);
    rCtx.fillStyle = '#e0e0e0';
    rCtx.fillRect(x, y, 2.2, len);
  }
  for (let k = 0; k < 6; k++) {
    const kx = rand() * size;
    const ky = rand() * size;
    const rx = 4 + rand() * 6;
    const ry = 14 + rand() * 20;
    ctx.strokeStyle = 'rgba(46, 12, 8, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(kx, ky, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    hCtx.strokeStyle = '#303030';
    hCtx.lineWidth = 1.8;
    hCtx.beginPath();
    hCtx.ellipse(kx, ky, rx, ry, 0, 0, Math.PI * 2);
    hCtx.stroke();
  }

  const normalCanvas = heightCanvasToNormalCanvas(h, 1.85);

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 2, repeatY: 2, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 2, repeatY: 2, anisotropy }),
    roughnessMap: finalizeTexture(THREE, r, { isColor: false, repeatX: 2, repeatY: 2, anisotropy }),
  };
}

/**
 * Generates weathered lime-plaster stucco maps (`古建白灰抹面与朱砂墙面质感`)
 * with subtle hand-trowel texture, rainwater drip patina & micro-normal relief.
 */
function createWeatheredPlasterMaps(THREE, anisotropy, {
  baseHex = '#ddd3be',
  seed = 498,
  repeatX = 2,
  repeatY = 2,
} = {}) {
  const size = 512;
  const c = makeCanvas(size, size);
  const h = makeCanvas(size, size);
  const r = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = seededRandom(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, size, size);

  // Subtle hand-trowel plaster blotches
  for (let i = 0; i < 360; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 10 + rand() * 36;
    const dark = rand() > 0.5;
    ctx.fillStyle = dark
      ? `rgba(60, 48, 36, ${0.025 + rand() * 0.04})`
      : `rgba(255, 250, 238, ${0.03 + rand() * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const hv = dark ? 112 : 146;
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.22)`;
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();

    const rv = Math.round(192 + rand() * 52);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.25)`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Subtle top/bottom age patina gradient (weathering under eaves and above plinth)
  const vGrad = ctx.createLinearGradient(0, 0, 0, size);
  vGrad.addColorStop(0.0, 'rgba(32, 24, 18, 0.24)');
  vGrad.addColorStop(0.14, 'rgba(32, 24, 18, 0.0)');
  vGrad.addColorStop(0.84, 'rgba(38, 30, 22, 0.0)');
  vGrad.addColorStop(1.0, 'rgba(38, 30, 22, 0.28)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, size, size);

  // Fine mineral grain
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const hv = rand() > 0.5 ? 168 : 96;
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.28)`;
    hCtx.fillRect(x, y, 2, 2);
  }

  const normalCanvas = heightCanvasToNormalCanvas(h, 1.4);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX, repeatY, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX, repeatY, anisotropy }),
    roughnessMap: finalizeTexture(THREE, r, { isColor: false, repeatX, repeatY, anisotropy }),
  };
}

/**
 * Generates Northern Shanxi polychrome painted architrave frieze (`青绿朱金彩画额枋`)
 * with aged mineral pigment depth, gilded lotus medallions, and subtle wood-panel normal relief.
 */
function createCliffTempleFriezeMaps(THREE, anisotropy) {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const hc = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(499);

  ctx.fillStyle = '#1b534a';
  ctx.fillRect(0, 0, w, 92);
  ctx.fillStyle = '#792118';
  ctx.fillRect(0, 92, w, 120);
  ctx.fillStyle = '#1f455c';
  ctx.fillRect(0, 212, w, 44);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, w, h);

  // Raised gilded horizontal moldings
  ctx.fillStyle = '#e6c064';
  ctx.fillRect(0, 88, w, 8);
  ctx.fillRect(0, 208, w, 7);
  hCtx.fillStyle = '#e0e0e0';
  hCtx.fillRect(0, 88, w, 8);
  hCtx.fillRect(0, 208, w, 7);

  const bays = 4;
  const bw = w / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bw;
    const cx = x0 + bw * 0.5;
    ctx.strokeStyle = '#ebc972';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 22, 104, bw - 44, 92);
    hCtx.strokeStyle = '#d4d4d4';
    hCtx.lineWidth = 4;
    hCtx.strokeRect(x0 + 22, 104, bw - 44, 92);

    // Malachite & gold lotus boss
    ctx.fillStyle = '#1d5249';
    ctx.beginPath();
    ctx.arc(cx, 150, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2d682';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#e8bf60';
    ctx.beginPath();
    ctx.arc(cx, 150, 11, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillStyle = '#d8d8d8';
    hCtx.beginPath();
    hCtx.arc(cx, 150, 29, 0, Math.PI * 2);
    hCtx.fill();

    for (const dir of [-1, 1]) {
      ctx.strokeStyle = '#dfb864';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx + dir * 58, 150, 15, 0, Math.PI * 1.5);
      ctx.stroke();
    }
  }

  // Subtle historical weathering & antique patina over pigments
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = `rgba(34, 24, 18, ${0.03 + rand() * 0.06})`;
    ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 14, 2 + rand() * 6);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 1.5);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 3, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 3, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates straight-mullion wooden lattice doors (`菱花直棂木构格扇门`) with matching
 * Normal Map, Roughness Map (glossy red mullions vs. matte rice-paper panes), and warm window Emissive Map!
 */
function createTempleLatticeDoorMaps(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const hc = makeCanvas(w, h);
  const rc = makeCanvas(w, h);
  const ec = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rCtx = rc.getContext('2d');
  const eCtx = ec.getContext('2d');

  ctx.fillStyle = '#6e1e15';
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#d0d0d0';
  hCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#686868';
  rCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  const panels = 4;
  const pad = 10;
  const pw = (w - pad * (panels + 1)) / panels;
  for (let i = 0; i < panels; i++) {
    const x = pad + i * (pw + pad);
    // Recessed translucent mulberry-paper window pane
    const pGrad = ctx.createLinearGradient(x, 20, x, 300);
    pGrad.addColorStop(0, '#cfc09e');
    pGrad.addColorStop(0.5, '#e2d4b4');
    pGrad.addColorStop(1, '#c6b694');
    ctx.fillStyle = pGrad;
    ctx.fillRect(x + 4, 20, pw - 8, 280);

    hCtx.fillStyle = '#343434';
    hCtx.fillRect(x + 4, 20, pw - 8, 280);
    rCtx.fillStyle = '#ececec';
    rCtx.fillRect(x + 4, 20, pw - 8, 280);
    eCtx.fillStyle = '#ffac4c';
    eCtx.fillRect(x + 5, 22, pw - 10, 276);

    // Raised wooden mullion frame & lattice ribs
    ctx.strokeStyle = '#6f1f16';
    ctx.lineWidth = 5;
    ctx.strokeRect(x + 4, 20, pw - 8, 280);
    hCtx.strokeStyle = '#f2f2f2';
    hCtx.lineWidth = 6;
    hCtx.strokeRect(x + 4, 20, pw - 8, 280);
    eCtx.strokeStyle = '#000000';
    eCtx.lineWidth = 6;
    eCtx.strokeRect(x + 4, 20, pw - 8, 280);

    ctx.lineWidth = 2.8;
    hCtx.lineWidth = 3.2;
    eCtx.lineWidth = 3.4;
    for (let v = 1; v < 6; v++) {
      const vx = x + 4 + (v / 6) * (pw - 8);
      for (const tc of [ctx, hCtx, eCtx]) {
        tc.beginPath();
        tc.moveTo(vx, 20);
        tc.lineTo(vx, 300);
        tc.stroke();
      }
    }
    for (const hy of [86, 160, 232]) {
      for (const tc of [ctx, hCtx, eCtx]) {
        tc.beginPath();
        tc.moveTo(x + 4, hy);
        tc.lineTo(x + pw - 4, hy);
        tc.stroke();
      }
    }

    // Lower carved kick-board panel (`裙板`)
    ctx.fillStyle = '#551711';
    ctx.fillRect(x + 4, 314, pw - 8, 178);
    ctx.strokeStyle = '#b45234';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, 322, pw - 24, 162);

    hCtx.fillStyle = '#707070';
    hCtx.fillRect(x + 12, 322, pw - 24, 162);
    hCtx.strokeStyle = '#e4e4e4';
    hCtx.lineWidth = 4;
    hCtx.strokeRect(x + 12, 322, pw - 24, 162);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.2);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 1, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 1, repeatY: 1, anisotropy }),
    roughnessMap: finalizeTexture(THREE, rc, { isColor: false, repeatX: 1, repeatY: 1, anisotropy }),
    emissiveMap: finalizeTexture(THREE, ec, { isColor: true, repeatX: 1, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates dressed Shanxi canyon ashlar stone masonry maps (`青灰石砌墙与石拱桥块石`)
 * with weathered mortar joints, surface chiseling, Sobel Normal Map & Roughness Map.
 */
function createStoneMasonryMaps(THREE, anisotropy, {
  baseRgb = [156, 146, 130],
  cols = 6,
  rows = 10,
  repeatX = 4,
  repeatY = 2,
  seed = 494,
} = {}) {
  const size = 512;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const rc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rCtx = rc.getContext('2d');
  const rand = seededRandom(seed);

  ctx.fillStyle = `rgb(${baseRgb[0] - 44},${baseRgb[1] - 44},${baseRgb[2] - 42})`;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#181818';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);

  const cw = size / cols;
  const rh = size / rows;
  for (let row = 0; row < rows; row++) {
    const off = (row % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = row * rh;
      const d = Math.round((rand() - 0.5) * 32);
      const r0 = Math.min(255, Math.max(0, baseRgb[0] + d));
      const g0 = Math.min(255, Math.max(0, baseRgb[1] + d));
      const b0 = Math.min(255, Math.max(0, baseRgb[2] + d));
      ctx.fillStyle = `rgb(${r0},${g0},${b0})`;
      ctx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

      // Subtle bevel edge highlight on top of each dressed stone block
      ctx.fillStyle = 'rgba(255, 248, 232, 0.14)';
      ctx.fillRect(x + 2.5, y + 2.5, cw - 5, 3);
      ctx.fillStyle = 'rgba(20, 18, 16, 0.16)';
      ctx.fillRect(x + 2.5, y + rh - 5.5, cw - 5, 3);

      const hv = Math.round(158 + (rand() - 0.5) * 56);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

      const rv = Math.round(176 + rand() * 58);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
    }
  }

  // Subtle weathered chisel pitting across the masonry
  for (let i = 0; i < 2200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const d = rand() > 0.5;
    ctx.fillStyle = d ? 'rgba(24, 20, 16, 0.08)' : 'rgba(225, 218, 204, 0.07)';
    ctx.fillRect(x, y, 2.5, 2.5);
    hCtx.fillStyle = d ? 'rgba(40,40,40,0.3)' : 'rgba(220,220,220,0.25)';
    hCtx.fillRect(x, y, 2, 2);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.4);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX, repeatY, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX, repeatY, anisotropy }),
    roughnessMap: finalizeTexture(THREE, rc, { isColor: false, repeatX, repeatY, anisotropy }),
  };
}

/**
 * Generates Shanxi Jinlong Gorge valley scree, river-worn gravel & alpine earth texture
 * (`金龙峡谷地碎石黄土肌理`) so the canyon floor reads with tactile natural detail.
 */
function createCanyonFloorMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(501);

  ctx.fillStyle = '#8b7c66';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 16 + rand() * 54;
    const pick = rand();
    ctx.fillStyle = pick > 0.65
      ? `rgba(116, 108, 86, ${0.12 + rand() * 0.14})`
      : pick > 0.3
        ? `rgba(154, 134, 104, ${0.10 + rand() * 0.14})`
        : `rgba(88, 96, 70, ${0.08 + rand() * 0.10})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.2 + rand() * 4.2;
    const v = Math.round(96 + rand() * 78);
    ctx.fillStyle = `rgba(${v + 12},${v + 4},${v - 8},0.35)`;
    ctx.fillRect(x, y, rad, rad * 0.8);
    const hv = Math.round(55 + rand() * 170);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.55)`;
    hCtx.fillRect(x, y, rad, rad * 0.8);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.2);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 34, repeatY: 34, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 34, repeatY: 34, anisotropy }),
  };
}

/**
 * Generates iconic crimson rock-carved cliff calligraphy inscriptions:
 *   - 「壮观」 (attributed to Tang poet Li Bai)
 *   - 「公输天巧」 (Ming geographer Xu Xiake's famous praise)
 */
function createCliffCarvingMaterial(THREE, textZh, { isVertical = false, anisotropy = 4 } = {}) {
  const w = isVertical ? 256 : 512;
  const h = isVertical ? 512 : 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Subtle chiseled recessed rock panel halo behind the crimson brushstrokes
  ctx.fillStyle = 'rgba(58, 46, 34, 0.38)';
  ctx.fillRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = 'rgba(176, 38, 24, 0.50)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(textZh);
  const drawBrush = (ch, x, y, fontSize) => {
    ctx.font = `900 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif`;
    ctx.fillStyle = 'rgba(32, 14, 10, 0.72)';
    ctx.fillText(ch, x + 4, y + 4);
    ctx.fillStyle = '#c4281c';
    ctx.fillText(ch, x, y);
  };

  if (isVertical) {
    const fs = chars.length <= 2 ? 150 : 92;
    const span = h - 72;
    const step = span / Math.max(1, chars.length);
    chars.forEach((ch, i) => drawBrush(ch, w * 0.5, 36 + (i + 0.5) * step, fs));
  } else {
    const fs = chars.length <= 2 ? 155 : 96;
    const span = w - 68;
    const step = span / Math.max(1, chars.length);
    chars.forEach((ch, i) => drawBrush(ch, 34 + (i + 0.5) * step, h * 0.52, fs));
  }

  const tex = finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
  return new THREE.MeshStandardMaterial({
    name: `xt_cliff_carving_${textZh}`,
    color: 0xffffff,
    map: tex,
    transparent: true,
    roughness: 0.82,
    metalness: 0.04,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
}

function createHallPlaqueMaterial(THREE, titleZh, {
  isVertical = false,
  bgHex = '#111d2e',
  borderHex = '#d8aa44',
  textHex = '#fae084',
  anisotropy = 4,
} = {}) {
  const w = isVertical ? 220 : 480;
  const h = isVertical ? 420 : 196;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = borderHex;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = bgHex;
  ctx.fillRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = '#f3d06f';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(titleZh);
  if (isVertical) {
    const fs = chars.length <= 3 ? 74 : 58;
    ctx.font = `700 ${fs}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif`;
    const step = (h - 90) / Math.max(1, chars.length);
    chars.forEach((ch, idx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(ch, w * 0.5 + 2, 45 + (idx + 0.5) * step + 2);
      ctx.fillStyle = textHex;
      ctx.fillText(ch, w * 0.5, 45 + (idx + 0.5) * step);
    });
  } else {
    const fs = chars.length <= 3 ? 82 : 68;
    ctx.font = `700 ${fs}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif`;
    const step = (w - 86) / Math.max(1, chars.length);
    chars.forEach((ch, idx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(ch, 43 + (idx + 0.5) * step + 2, h * 0.53 + 2);
      ctx.fillStyle = textHex;
      ctx.fillText(ch, 43 + (idx + 0.5) * step, h * 0.53);
    });
  }

  const tex = finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
  return new THREE.MeshPhysicalMaterial({
    name: `xt_plaque_${titleZh}`,
    color: 0xffffff,
    map: tex,
    roughness: 0.28,
    metalness: 0.34,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
}

/**
 * Generates shimmering emerald Jinlong Gorge river water maps (`金龙峡翠碧溪水`)
 * with flowing current ribbons, deep turquoise bathymetry, and tangent-space wave ripple Normal Map!
 */
function createRiverWaterMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(495);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#36686b');
  grad.addColorStop(0.22, '#1f4e56');
  grad.addColorStop(0.50, '#163f48');
  grad.addColorStop(0.78, '#1f4e56');
  grad.addColorStop(1.0, '#36686b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Flowing ripple crests & sunlit caustic streaks
  for (let i = 0; i < 480; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rw = 20 + rand() * 76;
    const rh = 2 + rand() * 6;
    const bright = rand() > 0.45;
    ctx.fillStyle = bright
      ? `rgba(148, 206, 204, ${0.08 + rand() * 0.15})`
      : `rgba(12, 36, 44, ${0.10 + rand() * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rw * 0.5, rh * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const hv = bright ? Math.round(160 + rand() * 88) : Math.round(30 + rand() * 70);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.55)`;
    hCtx.beginPath();
    hCtx.ellipse(x, y, rw * 0.5, rh * 0.7, 0, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Subtle shoreline whitewater foam ribbons along bank edges (y ≈ 0 and y ≈ size)
  for (const edgeY of [10, size - 14]) {
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(225, 244, 246, ${0.16 + rand() * 0.22})`;
      ctx.fillRect(rand() * size, edgeY + (rand() - 0.5) * 14, 18 + rand() * 44, 2 + rand() * 3.5);
    }
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 1.9);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 6, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 6, repeatY: 1, anisotropy }),
  };
}

function createWaterfallTexture(THREE, anisotropy, seed = 496) {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = seededRandom(seed);

  ctx.clearRect(0, 0, w, h);
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, 'rgba(218, 238, 246, 0.0)');
  grad.addColorStop(0.20, 'rgba(224, 242, 248, 0.42)');
  grad.addColorStop(0.50, 'rgba(248, 252, 255, 0.88)');
  grad.addColorStop(0.80, 'rgba(224, 242, 248, 0.42)');
  grad.addColorStop(1.0, 'rgba(218, 238, 246, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 190; i++) {
    const x = 18 + rand() * (w - 36);
    const y = rand() * h;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + rand() * 0.52})`;
    ctx.fillRect(x, y, 1.5 + rand() * 5.5, 30 + rand() * 120);
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 1, repeatY: 3, anisotropy });
}

function createSplashRingTexture(THREE, anisotropy) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size * 0.5;
  const grad = ctx.createRadialGradient(cx, cx, 8, cx, cx, cx);
  grad.addColorStop(0.0, 'rgba(246, 252, 255, 0.85)');
  grad.addColorStop(0.35, 'rgba(224, 242, 248, 0.55)');
  grad.addColorStop(0.65, 'rgba(196, 228, 236, 0.22)');
  grad.addColorStop(1.0, 'rgba(180, 220, 232, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
}

export function createHangingTempleMaterials(THREE, renderer) {
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(16, renderer.capabilities.getMaxAnisotropy())
    : 4;

  const cliffMaps = createCliffLimestoneMaps(THREE, maxAniso);
  const tileMaps = createCliffTileMaps(THREE, maxAniso);
  const timberMaps = createCypressTimberMaps(THREE, maxAniso);
  const friezeMaps = createCliffTempleFriezeMaps(THREE, maxAniso);
  const latticeMaps = createTempleLatticeDoorMaps(THREE, maxAniso);
  const plasterMaps = createWeatheredPlasterMaps(THREE, maxAniso, { baseHex: '#ddd2bc', seed: 498 });
  const vermilionMaps = createWeatheredPlasterMaps(THREE, maxAniso, { baseHex: '#86261b', seed: 503 });
  const stoneMaps = createStoneMasonryMaps(THREE, maxAniso, {
    baseRgb: [164, 152, 134],
    cols: 6,
    rows: 10,
    repeatX: 4,
    repeatY: 2,
    seed: 494,
  });
  const floorMaps = createCanyonFloorMaps(THREE, maxAniso);
  const waterMaps = createRiverWaterMaps(THREE, maxAniso);
  const waterfallMap = createWaterfallTexture(THREE, maxAniso, 496);
  const waterfallMistMap = createWaterfallTexture(THREE, maxAniso, 512);
  const splashRingMap = createSplashRingTexture(THREE, maxAniso);

  const plaqueCache = new Map();
  const carvingCache = new Map();
  const botanical = createSharedBotanicalMaterials(THREE, renderer);

  const materials = {
    ...botanical.materials,
    // Stratified Golden-Ochre Shanxi Cliff Limestone with Vertex-Color AO (`恒山翠屏峰绝壁`)
    cliffRock: new THREE.MeshStandardMaterial({
      name: 'xt_cuiping_cliff_rock',
      color: 0xffffff,
      vertexColors: true,
      map: cliffMaps.map,
      normalMap: cliffMaps.normalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: cliffMaps.roughnessMap,
      roughness: 0.96,
      metalness: 0.03,
      envMapIntensity: 0.72,
    }),

    // Secondary cliff ledges, opposite peaks & boulders (no vertexColors dependency)
    cliffRockDark: new THREE.MeshStandardMaterial({
      name: 'xt_cuiping_cliff_shadow',
      color: 0xc2b098,
      map: cliffMaps.map,
      normalMap: cliffMaps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: cliffMaps.roughnessMap,
      roughness: 0.94,
      metalness: 0.03,
      envMapIntensity: 0.65,
    }),

    // Glazed Slate-Blue Barrel Tiles with Emerald Eave Border & Ceramic Clearcoat (`灰蓝筒瓦与绿琉璃剪边`)
    goldTile: new THREE.MeshPhysicalMaterial({
      name: 'xt_cliff_glazed_tile',
      color: 0xffffff,
      map: tileMaps.map,
      normalMap: tileMaps.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: tileMaps.roughnessMap,
      roughness: 0.44,
      metalness: 0.12,
      clearcoat: 0.78,
      clearcoatRoughness: 0.22,
      reflectivity: 0.85,
      envMapIntensity: 1.35,
      side: THREE.DoubleSide,
    }),

    greyRidge: new THREE.MeshPhysicalMaterial({
      name: 'xt_grey_ridge',
      color: 0x353f48,
      roughness: 0.36,
      metalness: 0.16,
      clearcoat: 0.65,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.25,
    }),

    // Emerald-Turquoise Glazed Ceramic Roof Ridges & Chiwen (`孔雀绿琉璃脊饰`)
    goldRidge: new THREE.MeshPhysicalMaterial({
      name: 'xt_emerald_ridge',
      color: 0x26745d,
      roughness: 0.22,
      metalness: 0.14,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.65,
    }),

    // Glazed Amber-Gold Ridge Beasts (`琥珀琉璃吻兽`)
    glazeAmber: new THREE.MeshPhysicalMaterial({
      name: 'xt_amber_glaze',
      color: 0xdba038,
      roughness: 0.20,
      metalness: 0.18,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.65,
    }),

    // Tung-Oil Soaked Red-Lacquer Cypress Timber with Satin Clearcoat (`悬空寺桐油红漆铁杉`)
    lacquerColumn: new THREE.MeshPhysicalMaterial({
      name: 'xt_cypress_red_column',
      color: 0xffffff,
      map: timberMaps.map,
      normalMap: timberMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: timberMaps.roughnessMap,
      roughness: 0.48,
      metalness: 0.04,
      clearcoat: 0.48,
      clearcoatRoughness: 0.34,
      envMapIntensity: 1.05,
    }),

    beamTimber: new THREE.MeshPhysicalMaterial({
      name: 'xt_cantilever_beam_timber',
      color: 0x903624,
      map: timberMaps.map,
      normalMap: timberMaps.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: timberMaps.roughnessMap,
      roughness: 0.62,
      metalness: 0.03,
      clearcoat: 0.22,
      clearcoatRoughness: 0.52,
      envMapIntensity: 0.85,
    }),

    darkTimber: new THREE.MeshStandardMaterial({
      name: 'xt_dark_floor_timber',
      color: 0x52281a,
      map: timberMaps.map,
      normalMap: timberMaps.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: timberMaps.roughnessMap,
      roughness: 0.76,
      metalness: 0.03,
    }),

    rafterWood: new THREE.MeshStandardMaterial({
      name: 'xt_rafter_wood',
      color: 0x622014,
      map: timberMaps.map,
      normalMap: timberMaps.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.68,
      metalness: 0.03,
    }),

    // Polychrome Dougong & Architrave Frieze (`青绿朱金彩画`)
    dougongBlueGreen: new THREE.MeshStandardMaterial({
      name: 'xt_dougong_malachite',
      color: 0x206052,
      normalMap: timberMaps.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.50,
      metalness: 0.06,
    }),

    dougongOchre: new THREE.MeshStandardMaterial({
      name: 'xt_dougong_gold_ochre',
      color: 0xdcb25a,
      roughness: 0.38,
      metalness: 0.22,
      envMapIntensity: 1.2,
    }),

    hexiFrieze: new THREE.MeshStandardMaterial({
      name: 'xt_temple_frieze',
      color: 0xffffff,
      map: friezeMaps.map,
      normalMap: friezeMaps.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.46,
      metalness: 0.12,
    }),

    vermilionWall: new THREE.MeshStandardMaterial({
      name: 'xt_temple_vermilion_wall',
      color: 0xffffff,
      map: vermilionMaps.map,
      normalMap: vermilionMaps.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: vermilionMaps.roughnessMap,
      roughness: 0.82,
      metalness: 0.02,
    }),

    limePlaster: new THREE.MeshStandardMaterial({
      name: 'xt_temple_lime_plaster',
      color: 0xffffff,
      map: plasterMaps.map,
      normalMap: plasterMaps.normalMap,
      normalScale: new THREE.Vector2(0.70, 0.70),
      roughnessMap: plasterMaps.roughnessMap,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    latticeDoor: new THREE.MeshPhysicalMaterial({
      name: 'xt_lattice_door',
      color: 0xffffff,
      map: latticeMaps.map,
      normalMap: latticeMaps.normalMap,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: latticeMaps.roughnessMap,
      roughness: 0.56,
      metalness: 0.04,
      clearcoat: 0.18,
      clearcoatRoughness: 0.45,
      emissive: new THREE.Color(0x000000),
      emissiveMap: latticeMaps.emissiveMap,
      emissiveIntensity: 0.0,
      side: THREE.DoubleSide,
    }),

    // Canyon Ashlar Stone Masonry, Bridge & Carved Steps
    whiteMarble: new THREE.MeshStandardMaterial({
      name: 'xt_canyon_ashlar_stone',
      color: 0xffffff,
      map: stoneMaps.map,
      normalMap: stoneMaps.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: stoneMaps.roughnessMap,
      roughness: 0.80,
      metalness: 0.02,
    }),

    marbleRelief: new THREE.MeshStandardMaterial({
      name: 'xt_canyon_carved_stone',
      color: 0xe6dcc8,
      map: stoneMaps.map,
      normalMap: stoneMaps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: stoneMaps.roughnessMap,
      roughness: 0.74,
      metalness: 0.03,
    }),

    stoneBase: new THREE.MeshStandardMaterial({
      name: 'xt_canyon_dark_stone',
      color: 0x746c60,
      map: stoneMaps.map,
      normalMap: stoneMaps.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.88,
      metalness: 0.03,
    }),

    // Museum-Grade Brushed Gilded Bronze (`三教殿鎏金铜佛像与香炉`)
    gildedBronze: new THREE.MeshPhysicalMaterial({
      name: 'xt_gilded_shrine_gold',
      color: 0xeec04e,
      roughness: 0.20,
      metalness: 0.94,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
      anisotropy: 0.45,
      envMapIntensity: 1.75,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      name: 'xt_aged_bronze',
      color: 0x4d4132,
      roughness: 0.36,
      metalness: 0.82,
      envMapIntensity: 1.3,
    }),

    castIron: new THREE.MeshStandardMaterial({
      name: 'xt_iron_chain',
      color: 0x2a2f36,
      roughness: 0.38,
      metalness: 0.88,
      envMapIntensity: 1.2,
    }),

    lanternPaper: new THREE.MeshPhysicalMaterial({
      name: 'xt_red_lantern_glow',
      color: 0xffb464,
      roughness: 0.38,
      metalness: 0.0,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xffd496),
      sheenRoughness: 0.55,
    }),

    lanternRedSilk: new THREE.MeshPhysicalMaterial({
      name: 'xt_red_silk_lantern',
      color: 0xd43520,
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.6,
      sheenColor: new THREE.Color(0xff6b4c),
      sheenRoughness: 0.48,
    }),

    // Specular Clearcoat Emerald Jinlong Gorge River Water & Dual-Layer Waterfall Mist
    riverWater: new THREE.MeshPhysicalMaterial({
      name: 'xt_jinlong_river_water',
      color: 0xffffff,
      map: waterMaps.map,
      normalMap: waterMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.10,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.333,
      reflectivity: 0.95,
      envMapIntensity: 2.0,
    }),

    waterfallFoam: new THREE.MeshStandardMaterial({
      name: 'xt_cliff_waterfall',
      color: 0xffffff,
      map: waterfallMap,
      transparent: true,
      opacity: 0.82,
      roughness: 0.32,
      metalness: 0.04,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),

    waterfallMist: new THREE.MeshStandardMaterial({
      name: 'xt_cliff_waterfall_mist',
      color: 0xeaf6fb,
      map: waterfallMistMap,
      transparent: true,
      opacity: 0.44,
      roughness: 0.55,
      metalness: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),

    splashFoam: new THREE.MeshStandardMaterial({
      name: 'xt_waterfall_splash_ring',
      color: 0xffffff,
      map: splashRingMap,
      transparent: true,
      opacity: 0.72,
      roughness: 0.45,
      metalness: 0.0,
      depthWrite: false,
    }),

    // Textured Canyon Gravel/Loess Floor & Cliffside Ancient Pines (`绝壁古松`)
    canyonFloor: new THREE.MeshStandardMaterial({
      name: 'xt_canyon_gravel_floor',
      color: 0xffffff,
      map: floorMaps.map,
      normalMap: floorMaps.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.94,
      metalness: 0.0,
    }),

    pineFoliage: new THREE.MeshStandardMaterial({
      name: 'xt_cliff_pine_foliage',
      color: 0x325236,
      normalMap: floorMaps.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.86,
      metalness: 0.0,
    }),

    bark: new THREE.MeshStandardMaterial({
      name: 'xt_cliff_pine_bark',
      color: 0x5c4635,
      map: timberMaps.map,
      normalMap: timberMaps.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.92,
      metalness: 0.0,
    }),

    getPlaque(titleZh, opts = {}) {
      const key = `${titleZh}_${opts.isVertical ? 'v' : 'h'}`;
      if (!plaqueCache.has(key)) {
        plaqueCache.set(key, createHallPlaqueMaterial(THREE, titleZh, { ...opts, anisotropy: maxAniso }));
      }
      return plaqueCache.get(key);
    },

    getCliffCarving(textZh, opts = {}) {
      const key = `${textZh}_${opts.isVertical ? 'v' : 'h'}`;
      if (!carvingCache.has(key)) {
        carvingCache.set(key, createCliffCarvingMaterial(THREE, textZh, { ...opts, anisotropy: maxAniso }));
      }
      return carvingCache.get(key);
    },
  };

  return {
    materials,
    dispose() {
      Object.values(materials).forEach((m) => {
        if (!m || typeof m === 'function') return;
        m.map?.dispose?.();
        m.normalMap?.dispose?.();
        m.bumpMap?.dispose?.();
        m.roughnessMap?.dispose?.();
        m.emissiveMap?.dispose?.();
        m.dispose?.();
      });
      plaqueCache.forEach((m) => { m.map?.dispose?.(); m.dispose?.(); });
      carvingCache.forEach((m) => { m.map?.dispose?.(); m.dispose?.(); });
      plaqueCache.clear();
      carvingCache.clear();
      botanical.dispose();
    },
  };
}
