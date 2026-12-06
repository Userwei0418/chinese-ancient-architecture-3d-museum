/**
 * Yellow Crane Tower of Wuhan (武汉黄鹤楼 · 蛇山之巅 · 天下江山第一楼)
 * Museum-Grade Procedural PBR Material & Texture Bank
 *
 * 100% Canvas2D-synthesized textures with Sobel height-to-normal maps, roughness maps,
 * clearcoat glaze, subtle lacquer wood grain, carved marble reliefs, and night emissives:
 *   1. Jiangnan Imperial Golden Glazed Roof Tiles (琉璃黄瓦 — deep ribbed bamboo tiles + kiln patina + clearcoat)
 *   2. Vermilion Lacquer Timber Columns (朱红大漆木柱 — vertical wood grain normal map + satin clearcoat)
 *   3. Suzhou Polychrome Architrave Frieze (苏式彩画额枋 — lapis, malachite & gilded crane-cloud cartouches)
 *   4. Carved Lattice Doors & Windows (镂空雕花隔扇窗 — warm golden lantern emissive glow at dusk/night)
 *   5. Fangshan White Marble & Carved Cloud-Scroll Balustrade Relief (汉白玉须弥座与浮雕栏板)
 *   6. Gilded Bronze & Aged Cast Bronze (鎏金宝顶、黄鹤铜雕与千禧大钟)
 *   7. Warm Ceramic Mural Glow (`白云黄鹤`一层内殿金辉)
 *   8. Shengxiang White Stupa Stucco & Carved Lotus Belt (胜像宝塔)
 *   9. Jiangnan Grey Glazed Corridor Roof Tiles & Whitewashed Walls (白墙黛瓦游廊)
 *  10. Organic Snake Hill Limestone & Jiangnan Moss Terrain (蛇山青石苍翠山体)
 *  11. Yangtze River Shimmering Water Normal Map & Bridge Steel Truss Materials
 *  12. Imperial Gold-on-Lapis Calligraphy Plaques (`黄鹤楼`, `三楚一楼`, `气吞云梦`, `楚天极目`)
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

function heightCanvasToNormalCanvas(heightCanvas, strength = 2.4) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const src = srcCtx.getImageData(0, 0, w, h).data;
  const out = makeCanvas(w, h);
  const dstCtx = out.getContext('2d');
  const dstImg = dstCtx.createImageData(w, h);
  const dst = dstImg.data;

  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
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

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const inv = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  dstCtx.putImageData(dstImg, 0, 0);
  return out;
}

function finalizeTexture(THREE, canvas, { repeat = [1, 1], srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (srgb && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Jiangnan Imperial Golden Glazed Roof Tiles (琉璃黄瓦) with deep bamboo-tube ribs,
 *    drip-tile overlap lips, and per-tile roughness/kiln variation.
 */
function createGlazedTileMaps(THREE, anisotropy, {
  baseA = '#d29016',
  baseB = '#f2bc38',
  shadow = '#724306',
  highlight = '#ffe896',
  repeat = [2.4, 2.0],
  seed = 223,
} = {}) {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const roughC = makeCanvas(size, size);
  const cCtx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rCtx = roughC.getContext('2d');
  const rand = seededRandom(seed);

  cCtx.fillStyle = shadow;
  cCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#181818';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#555555';
  rCtx.fillRect(0, 0, size, size);

  const cols = 18;
  const rows = 16;
  const colW = size / cols;
  const rowH = size / rows;

  for (let c = 0; c < cols; c++) {
    const x = c * colW;
    const g = cCtx.createLinearGradient(x, 0, x + colW, 0);
    g.addColorStop(0.0, shadow);
    g.addColorStop(0.18, baseA);
    g.addColorStop(0.48, highlight);
    g.addColorStop(0.76, baseB);
    g.addColorStop(1.0, shadow);
    cCtx.fillStyle = g;
    cCtx.fillRect(x, 0, colW, size);

    const hg = hCtx.createLinearGradient(x, 0, x + colW, 0);
    hg.addColorStop(0.0, '#101010');
    hg.addColorStop(0.22, '#888888');
    hg.addColorStop(0.50, '#fcfcfc');
    hg.addColorStop(0.78, '#888888');
    hg.addColorStop(1.0, '#101010');
    hCtx.fillStyle = hg;
    hCtx.fillRect(x, 0, colW, size);

    const rg = rCtx.createLinearGradient(x, 0, x + colW, 0);
    rg.addColorStop(0.0, '#a8a8a8');
    rg.addColorStop(0.48, '#383838');
    rg.addColorStop(1.0, '#a8a8a8');
    rCtx.fillStyle = rg;
    rCtx.fillRect(x, 0, colW, size);

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const v = (rand() - 0.5) * 0.17;
      cCtx.fillStyle = v > 0 ? `rgba(255,246,196,${v})` : `rgba(88,44,4,${-v})`;
      cCtx.fillRect(x + 1, y, colW - 2, rowH);
    }
  }

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    cCtx.fillStyle = 'rgba(48, 25, 2, 0.42)';
    cCtx.fillRect(0, y, size, 3.0);
    cCtx.fillStyle = 'rgba(255, 246, 204, 0.28)';
    cCtx.fillRect(0, y + 3.0, size, 1.8);

    hCtx.fillStyle = 'rgba(0,0,0,0.52)';
    hCtx.fillRect(0, y, size, 3.8);
    hCtx.fillStyle = 'rgba(255,255,255,0.25)';
    hCtx.fillRect(0, y + 3.8, size, 2.0);
  }

  return {
    map: finalizeTexture(THREE, colorC, { repeat, srgb: true, anisotropy }),
    normalMap: finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, 3.1), { repeat, srgb: false, anisotropy }),
    roughnessMap: finalizeTexture(THREE, roughC, { repeat, srgb: false, anisotropy }),
  };
}

/**
 * 2. Satin Vermilion Lacquered Timber Grain (朱红大漆木纹)
 */
function createLacquerWoodMaps(THREE, anisotropy) {
  const size = 256;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = seededRandom(514);

  ctx.fillStyle = '#991d17';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i++) {
    const x = rand() * size;
    const w = 1 + rand() * 3.5;
    const dark = rand() > 0.45;
    ctx.fillStyle = dark ? 'rgba(65, 8, 6, 0.16)' : 'rgba(195, 52, 34, 0.14)';
    ctx.fillRect(x, 0, w, size);
    hCtx.fillStyle = dark ? 'rgba(72,72,72,0.35)' : 'rgba(175,175,175,0.35)';
    hCtx.fillRect(x, 0, w, size);
  }

  // Subtle horizontal aged lacquer joint bands
  for (let y = 32; y < size; y += 64) {
    ctx.fillStyle = 'rgba(54, 8, 6, 0.12)';
    ctx.fillRect(0, y, size, 2);
  }

  return {
    map: finalizeTexture(THREE, colorC, { repeat: [1, 2], srgb: true, anisotropy }),
    normalMap: finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, 1.3), { repeat: [1, 2], srgb: false, anisotropy }),
  };
}

/**
 * 3. Suzhou Polychrome Painted Architrave Frieze (苏式彩画额枋)
 */
function createSuzhouFriezeMaps(THREE, anisotropy) {
  const w = 512;
  const h = 256;
  const colorC = makeCanvas(w, h);
  const heightC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');

  ctx.fillStyle = '#163b54';
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#686868';
  hCtx.fillRect(0, 0, w, h);

  // Upper & lower crimson-gold architrave bands
  ctx.fillStyle = '#861b15';
  ctx.fillRect(0, 0, w, 24);
  ctx.fillRect(0, h - 24, w, 24);
  ctx.fillStyle = '#edc04c';
  ctx.fillRect(0, 24, w, 8);
  ctx.fillRect(0, h - 32, w, 8);

  // Malachite-jade lower band
  ctx.fillStyle = '#1b5b4a';
  ctx.fillRect(0, h * 0.56, w, h * 0.31);

  const bays = 4;
  const bayW = w / bays;
  for (let i = 0; i < bays; i++) {
    const cx = (i + 0.5) * bayW;
    const cy = h * 0.50;

    // Gold geometric fretwork frame (回纹金框)
    ctx.strokeStyle = '#f2c752';
    ctx.lineWidth = 4;
    ctx.strokeRect(i * bayW + 9, 38, bayW - 18, h - 76);

    // Central Suzhou landscape/crane medallion (包袱心)
    ctx.fillStyle = '#204b6a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, bayW * 0.32, h * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd972';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Stylized soaring golden crane & clouds inside medallion
    ctx.fillStyle = '#f9d770';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffefb8';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(cx - 19, cy + 2, 11, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 19, cy + 2, 11, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    // Corner jade-gold scroll accents
    ctx.fillStyle = '#e8b642';
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * (bayW * 0.37), cy + dy * (h * 0.24), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    hCtx.strokeStyle = '#ececec';
    hCtx.lineWidth = 5;
    hCtx.strokeRect(i * bayW + 9, 38, bayW - 18, h - 76);
    hCtx.beginPath();
    hCtx.ellipse(cx, cy, bayW * 0.32, h * 0.24, 0, 0, Math.PI * 2);
    hCtx.stroke();
  }

  return {
    map: finalizeTexture(THREE, colorC, { repeat: [2, 1], srgb: true, anisotropy }),
    normalMap: finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, 2.0), { repeat: [2, 1], srgb: false, anisotropy }),
  };
}

/**
 * 4. Carved Crimson Lattice Doors & Windows (雕花隔扇窗) + Night Lantern Emissive Map
 */
function createLatticeWindowMaps(THREE, anisotropy) {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const emissiveC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const eCtx = emissiveC.getContext('2d');
  const hCtx = heightC.getContext('2d');

  ctx.fillStyle = '#361f14';
  ctx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#282828';
  hCtx.fillRect(0, 0, size, size);

  const bays = 4;
  const bayW = size / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bayW;
    const paneY = 22;
    const paneH = size * 0.60;

    const pGrad = ctx.createLinearGradient(x0, paneY, x0, paneY + paneH);
    pGrad.addColorStop(0, '#5a3a22');
    pGrad.addColorStop(0.5, '#865b32');
    pGrad.addColorStop(1, '#442816');
    ctx.fillStyle = pGrad;
    ctx.fillRect(x0 + 11, paneY, bayW - 22, paneH);

    const eGrad = eCtx.createRadialGradient(
      x0 + bayW * 0.5, paneY + paneH * 0.5, 6,
      x0 + bayW * 0.5, paneY + paneH * 0.5, paneH * 0.65
    );
    eGrad.addColorStop(0, '#ffe292');
    eGrad.addColorStop(0.58, '#f59c36');
    eGrad.addColorStop(1, '#984812');
    eCtx.fillStyle = eGrad;
    eCtx.fillRect(x0 + 13, paneY + 4, bayW - 26, paneH - 8);

    // Traditional Jiangnan lattice mullions + diamond flower lattice center (菱花棂心)
    ctx.strokeStyle = '#9c231b';
    ctx.lineWidth = 3.8;
    eCtx.strokeStyle = '#000000';
    eCtx.lineWidth = 4.2;
    hCtx.strokeStyle = '#e6e6e6';
    hCtx.lineWidth = 4.5;

    for (let k = 1; k <= 3; k++) {
      const lx = x0 + 11 + ((bayW - 22) * k) / 4;
      for (const tc of [ctx, eCtx, hCtx]) {
        tc.beginPath();
        tc.moveTo(lx, paneY);
        tc.lineTo(lx, paneY + paneH);
        tc.stroke();
      }
    }
    for (let r = 1; r <= 7; r++) {
      const ly = paneY + (paneH * r) / 8;
      for (const tc of [ctx, eCtx, hCtx]) {
        tc.beginPath();
        tc.moveTo(x0 + 11, ly);
        tc.lineTo(x0 + bayW - 11, ly);
        tc.stroke();
      }
    }

    // Gold floral medallion ring at window center
    ctx.strokeStyle = '#dca944';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x0 + bayW * 0.5, paneY + paneH * 0.45, bayW * 0.24, 0, Math.PI * 2);
    ctx.stroke();

    // Lower crimson kickboard panel with double gilded carved border
    const kickY = paneY + paneH + 14;
    const kickH = size - kickY - 16;
    ctx.fillStyle = '#8b1e18';
    ctx.fillRect(x0 + 10, kickY, bayW - 20, kickH);
    ctx.strokeStyle = '#ddb048';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 18, kickY + 10, bayW - 36, kickH - 20);
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0 + 25, kickY + 17, bayW - 50, kickH - 34);

    // Outer stile frame
    ctx.strokeStyle = '#761511';
    ctx.lineWidth = 11;
    ctx.strokeRect(x0 + 5.5, 11, bayW - 11, size - 22);
    eCtx.strokeStyle = '#000000';
    eCtx.lineWidth = 13;
    eCtx.strokeRect(x0 + 5.5, 11, bayW - 11, size - 22);
    hCtx.strokeStyle = '#ffffff';
    hCtx.lineWidth = 11;
    hCtx.strokeRect(x0 + 5.5, 11, bayW - 11, size - 22);
  }

  return {
    map: finalizeTexture(THREE, colorC, { repeat: [2, 1], srgb: true, anisotropy }),
    emissiveMap: finalizeTexture(THREE, emissiveC, { repeat: [2, 1], srgb: true, anisotropy }),
    normalMap: finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, 2.0), { repeat: [2, 1], srgb: false, anisotropy }),
  };
}

/**
 * 5. Fangshan White Marble & Carved Cloud-Scroll Balustrade Relief (汉白玉与浮雕栏板)
 */
function createWhiteMarbleMaps(THREE, anisotropy, {
  tint = '#eeeadf',
  vein = '#c8bfb0',
  repeat = [2, 2],
  carvedRelief = false,
} = {}) {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = seededRandom(carvedRelief ? 992 : 884);

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#c8c8c8';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 46; i++) {
    ctx.strokeStyle = `rgba(155, 146, 132, ${0.06 + rand() * 0.11})`;
    ctx.lineWidth = 1 + rand() * 2.4;
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rand() - 0.3) * 75;
      y += (rand() - 0.5) * 45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (carvedRelief) {
    // Carved Sumeru lotus & cloud cartouche relief panels
    const cols = 4;
    const rows = 4;
    const cw = size / cols;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x0 = c * cw;
        const y0 = r * rh;
        ctx.strokeStyle = 'rgba(136, 126, 110, 0.45)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x0 + 8, y0 + 8, cw - 16, rh - 16);
        ctx.strokeRect(x0 + 18, y0 + 18, cw - 36, rh - 36);

        hCtx.strokeStyle = '#ffffff';
        hCtx.lineWidth = 5;
        hCtx.strokeRect(x0 + 12, y0 + 12, cw - 24, rh - 24);
        hCtx.strokeStyle = '#4c4c4c';
        hCtx.lineWidth = 3;
        hCtx.strokeRect(x0 + 19, y0 + 19, cw - 38, rh - 38);

        // Central carved cloud medallion
        hCtx.strokeStyle = '#f4f4f4';
        hCtx.lineWidth = 4;
        hCtx.beginPath();
        hCtx.arc(x0 + cw * 0.5, y0 + rh * 0.5, cw * 0.20, 0, Math.PI * 2);
        hCtx.stroke();
      }
    }
  } else {
    const rows = 8;
    const rowH = size / rows;
    ctx.strokeStyle = vein;
    ctx.lineWidth = 2;
    hCtx.strokeStyle = '#505050';
    hCtx.lineWidth = 3;

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
      hCtx.beginPath();
      hCtx.moveTo(0, y);
      hCtx.lineTo(size, y);
      hCtx.stroke();

      const cols = 4;
      const colW = size / cols;
      const offset = (r % 2) * colW * 0.5;
      for (let c = 0; c <= cols; c++) {
        const x = (c * colW + offset) % size;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
        hCtx.beginPath();
        hCtx.moveTo(x, y);
        hCtx.lineTo(x, y + rowH);
        hCtx.stroke();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, { repeat, srgb: true, anisotropy }),
    normalMap: finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, carvedRelief ? 2.1 : 1.5), {
      repeat,
      srgb: false,
      anisotropy,
    }),
  };
}

/**
 * 6. Organic Snake Hill Limestone & Lush Jiangnan Moss/Forest Terrain
 */
function createSnakeHillTerrainMaps(THREE, anisotropy) {
  const size = 512;
  const colorC = makeCanvas(size, size);
  const heightC = makeCanvas(size, size);
  const ctx = colorC.getContext('2d');
  const hCtx = heightC.getContext('2d');
  const rand = seededRandom(1985);

  ctx.fillStyle = '#4a6040';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 22 + rand() * 88;
    const palette = [
      'rgba(58, 86, 48, 0.34)',
      'rgba(86, 108, 64, 0.30)',
      'rgba(110, 106, 90, 0.28)',
      'rgba(46, 66, 40, 0.32)',
      'rgba(130, 120, 96, 0.22)',
    ];
    const col = palette[Math.floor(rand() * palette.length)];
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const gx = x + ox;
        const gy = y + oy;
        if (gx + r < 0 || gx - r > size || gy + r < 0 || gy - r > size) continue;
        const grad = ctx.createRadialGradient(gx, gy, r * 0.1, gx, gy, r);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(58, 86, 48, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.fill();

        const hVal = Math.round(88 + rand() * 118);
        const hGrad = hCtx.createRadialGradient(gx, gy, r * 0.1, gx, gy, r);
        hGrad.addColorStop(0, `rgba(${hVal},${hVal},${hVal},0.36)`);
        hGrad.addColorStop(1, 'rgba(128,128,128,0)');
        hCtx.fillStyle = hGrad;
        hCtx.beginPath();
        hCtx.arc(gx, gy, r, 0, Math.PI * 2);
        hCtx.fill();
      }
    }
  }

  for (let i = 0; i < 54; i++) {
    const y0 = rand() * size;
    ctx.strokeStyle = `rgba(148, 140, 124, ${0.08 + rand() * 0.14})`;
    ctx.lineWidth = 2 + rand() * 5;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= size; x += 32) {
      ctx.lineTo(x, y0 + Math.sin(x * 0.025 + i) * (5 + rand() * 9));
    }
    ctx.stroke();
  }

  return {
    map: finalizeTexture(THREE, colorC, { repeat: [1, 1], srgb: true, anisotropy }),
    normalMap: finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, 2.1), { repeat: [1, 1], srgb: false, anisotropy }),
  };
}

/**
 * 7. Yangtze River Water Ripple Normal Map
 */
function createRiverRippleNormalMap(THREE, anisotropy) {
  const size = 512;
  const heightC = makeCanvas(size, size);
  const ctx = heightC.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const h =
        0.5 +
        0.15 * Math.sin(u * 4 + v * 2) +
        0.12 * Math.sin(u * 7 - v * 5) +
        0.10 * Math.cos(u * 11 + v * 9) +
        0.07 * Math.sin(u * 17 - v * 13) +
        0.05 * Math.cos(u * 23 + v * 19);
      const val = Math.max(0, Math.min(255, Math.round(h * 255)));
      const idx = (y * size + x) * 4;
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(THREE, heightCanvasToNormalCanvas(heightC, 2.3), {
    repeat: [26, 20],
    srgb: false,
    anisotropy,
  });
}

/**
 * 8. Ground-Floor Ceramic Mural Glow (`白云黄鹤大型陶瓷壁画`) visible through open central 1F doors
 */
function createMuralMaterial(THREE, anisotropy) {
  const canvas = makeCanvas(512, 256);
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#c89038');
  grad.addColorStop(0.55, '#e8be66');
  grad.addColorStop(1, '#7c4c1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Stylized swirling white clouds & golden cranes mural
  ctx.fillStyle = 'rgba(255, 250, 232, 0.72)';
  for (const [cx, cy, rx, ry] of [
    [110, 150, 88, 26],
    [260, 130, 112, 30],
    [410, 156, 85, 24],
    [256, 85, 78, 20],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8e2816';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 236);

  const tex = finalizeTexture(THREE, canvas, { repeat: [1, 1], srgb: true, anisotropy });
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color(0xffca72),
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.15,
  });
}

/**
 * 9. Imperial Gold-on-Lapis Calligraphy Plaque Generator
 */
function createPlaqueMaterial(THREE, text, anisotropy, { horizontal = false } = {}) {
  const w = horizontal ? 512 : 256;
  const h = horizontal ? 200 : 440;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0c1d38');
  bg.addColorStop(0.5, '#132f58');
  bg.addColorStop(1, '#081428');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#f4c852';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.strokeStyle = '#ffea98';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = '#f6cc5c';
  for (const [cx, cy] of [[32, 32], [w - 32, 32], [32, h - 32], [w - 32, h - 32]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffe27c';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 7;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = [...text];
  if (horizontal) {
    const fontSize = Math.min(86, Math.floor((w - 86) / Math.max(1, chars.length)));
    ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
    const span = w - 124;
    chars.forEach((ch, idx) => {
      const x = chars.length === 1 ? w * 0.5 : 62 + (idx / (chars.length - 1)) * span;
      ctx.fillText(ch, x, h * 0.52);
    });
  } else {
    const fontSize = Math.min(92, Math.floor((h - 92) / Math.max(1, chars.length)));
    ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
    const span = h - 134;
    chars.forEach((ch, idx) => {
      const y = chars.length === 1 ? h * 0.5 : 67 + (idx / (chars.length - 1)) * span;
      ctx.fillText(ch, w * 0.5, y);
    });
  }

  const tex = finalizeTexture(THREE, canvas, { repeat: [1, 1], srgb: true, anisotropy });
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.30,
    metalness: 0.48,
    emissive: new THREE.Color(0x3a2808),
    emissiveIntensity: 0.30,
  });
}

export function createYellowCraneMaterials(THREE, renderer) {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
  const ownedTextures = [];
  const ownedMaterials = [];

  const trackTex = (t) => {
    if (t) ownedTextures.push(t);
    return t;
  };
  const trackMat = (m) => {
    ownedMaterials.push(m);
    return m;
  };

  const goldTileMaps = createGlazedTileMaps(THREE, anisotropy, {
    baseA: '#d29016',
    baseB: '#f4c23c',
    shadow: '#704206',
    highlight: '#ffe998',
    repeat: [2.4, 2.0],
    seed: 223,
  });
  trackTex(goldTileMaps.map);
  trackTex(goldTileMaps.normalMap);
  trackTex(goldTileMaps.roughnessMap);

  const greyTileMaps = createGlazedTileMaps(THREE, anisotropy, {
    baseA: '#3d4650',
    baseB: '#55606c',
    shadow: '#20262e',
    highlight: '#778594',
    repeat: [2.4, 1.6],
    seed: 752,
  });
  trackTex(greyTileMaps.map);
  trackTex(greyTileMaps.normalMap);
  trackTex(greyTileMaps.roughnessMap);

  const lacquerMaps = createLacquerWoodMaps(THREE, anisotropy);
  trackTex(lacquerMaps.map);
  trackTex(lacquerMaps.normalMap);

  const suzhouMaps = createSuzhouFriezeMaps(THREE, anisotropy);
  trackTex(suzhouMaps.map);
  trackTex(suzhouMaps.normalMap);

  const latticeMaps = createLatticeWindowMaps(THREE, anisotropy);
  trackTex(latticeMaps.map);
  trackTex(latticeMaps.emissiveMap);
  trackTex(latticeMaps.normalMap);

  const marbleMaps = createWhiteMarbleMaps(THREE, anisotropy, {
    tint: '#eeeadf',
    vein: '#c8bfb0',
    repeat: [2, 2],
    carvedRelief: false,
  });
  trackTex(marbleMaps.map);
  trackTex(marbleMaps.normalMap);

  const marbleReliefMaps = createWhiteMarbleMaps(THREE, anisotropy, {
    tint: '#e6dfd2',
    vein: '#bfb5a4',
    repeat: [2, 1],
    carvedRelief: true,
  });
  trackTex(marbleReliefMaps.map);
  trackTex(marbleReliefMaps.normalMap);

  const graniteMaps = createWhiteMarbleMaps(THREE, anisotropy, {
    tint: '#9c9b94',
    vein: '#6f6e68',
    repeat: [3, 3],
    carvedRelief: false,
  });
  trackTex(graniteMaps.map);
  trackTex(graniteMaps.normalMap);

  const hillMaps = createSnakeHillTerrainMaps(THREE, anisotropy);
  trackTex(hillMaps.map);
  trackTex(hillMaps.normalMap);

  const riverNormal = trackTex(createRiverRippleNormalMap(THREE, anisotropy));
  const muralMat = trackMat(createMuralMaterial(THREE, anisotropy));
  if (muralMat.map) trackTex(muralMat.map);

  const plaqueCache = new Map();

  const materials = {
    goldTile: trackMat(
      new THREE.MeshPhysicalMaterial({
        map: goldTileMaps.map,
        normalMap: goldTileMaps.normalMap,
        roughnessMap: goldTileMaps.roughnessMap,
        normalScale: new THREE.Vector2(1.25, 1.25),
        roughness: 0.42,
        metalness: 0.16,
        clearcoat: 0.86,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.32,
        side: THREE.DoubleSide,
      })
    ),
    goldRidge: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe8b02e,
        roughness: 0.22,
        metalness: 0.30,
        clearcoat: 0.76,
        clearcoatRoughness: 0.15,
      })
    ),
    gildedBronze: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf2c24c,
        roughness: 0.20,
        metalness: 0.90,
        envMapIntensity: 1.5,
      })
    ),
    agedBronze: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c4a32,
        roughness: 0.40,
        metalness: 0.80,
        envMapIntensity: 1.08,
      })
    ),
    crimsonLacquer: trackMat(
      new THREE.MeshPhysicalMaterial({
        map: lacquerMaps.map,
        normalMap: lacquerMaps.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.30,
        metalness: 0.04,
        clearcoat: 0.48,
        clearcoatRoughness: 0.22,
      })
    ),
    vermilionWall: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8e241d,
        roughness: 0.62,
        metalness: 0.02,
      })
    ),
    darkTimber: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b1f14,
        roughness: 0.72,
        metalness: 0.04,
      })
    ),
    rafterWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6e2b18,
        roughness: 0.64,
        metalness: 0.04,
      })
    ),
    suzhouFrieze: trackMat(
      new THREE.MeshStandardMaterial({
        map: suzhouMaps.map,
        normalMap: suzhouMaps.normalMap,
        normalScale: new THREE.Vector2(0.95, 0.95),
        roughness: 0.44,
        metalness: 0.16,
      })
    ),
    dougongJade: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e5c52,
        roughness: 0.50,
        metalness: 0.08,
      })
    ),
    latticeWindow: trackMat(
      new THREE.MeshStandardMaterial({
        map: latticeMaps.map,
        normalMap: latticeMaps.normalMap,
        normalScale: new THREE.Vector2(0.95, 0.95),
        emissiveMap: latticeMaps.emissiveMap,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0.0,
        roughness: 0.42,
        metalness: 0.06,
      })
    ),
    ceramicMural: muralMat,
    whiteMarble: trackMat(
      new THREE.MeshStandardMaterial({
        map: marbleMaps.map,
        normalMap: marbleMaps.normalMap,
        normalScale: new THREE.Vector2(0.7, 0.7),
        roughness: 0.54,
        metalness: 0.02,
      })
    ),
    marbleRelief: trackMat(
      new THREE.MeshStandardMaterial({
        map: marbleReliefMaps.map,
        normalMap: marbleReliefMaps.normalMap,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughness: 0.48,
        metalness: 0.04,
      })
    ),
    graniteStone: trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteMaps.map,
        normalMap: graniteMaps.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    stupaWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf2eee4,
        roughness: 0.70,
        metalness: 0.02,
      })
    ),
    jiangnanWhiteWall: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xece8de,
        roughness: 0.82,
        metalness: 0.01,
      })
    ),
    jiangnanGreyTile: trackMat(
      new THREE.MeshPhysicalMaterial({
        map: greyTileMaps.map,
        normalMap: greyTileMaps.normalMap,
        roughnessMap: greyTileMaps.roughnessMap,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughness: 0.50,
        metalness: 0.08,
        clearcoat: 0.38,
        clearcoatRoughness: 0.26,
        side: THREE.DoubleSide,
      })
    ),
    snakeHillTerrain: trackMat(
      new THREE.MeshStandardMaterial({
        map: hillMaps.map,
        normalMap: hillMaps.normalMap,
        normalScale: new THREE.Vector2(1.25, 1.25),
        roughness: 0.92,
        metalness: 0.0,
        vertexColors: true,
      })
    ),
    limestoneRock: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x76756d,
        normalMap: hillMaps.normalMap,
        normalScale: new THREE.Vector2(1.1, 1.1),
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    yangtzeWater: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x26596e,
        normalMap: riverNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 0.92,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.48,
      })
    ),
    bridgeSteel: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4f5a64,
        roughness: 0.55,
        metalness: 0.65,
      })
    ),
    bridgeStone: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbdb6a6,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    lanternGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd47e,
        emissive: new THREE.Color(0xff9c34),
        emissiveIntensity: 0.45,
        roughness: 0.30,
        metalness: 0.02,
      })
    ),
    pineFoliage: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2a5030,
        roughness: 0.86,
        metalness: 0.0,
      })
    ),
    willowFoliage: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x568046,
        roughness: 0.84,
        metalness: 0.0,
      })
    ),
    osmanthusFoliage: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3e6836,
        roughness: 0.84,
        metalness: 0.0,
      })
    ),
    plumBlossom: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc95a6e,
        roughness: 0.78,
        metalness: 0.0,
      })
    ),
    barkWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4f3a29,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    distantHills: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5a7682,
        roughness: 0.96,
        metalness: 0.0,
      })
    ),
    boatWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5e3c24,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    boatSail: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xefe6d2,
        roughness: 0.85,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    ),
    riverNormalTex: riverNormal,
    getPlaque(text, { horizontal = false } = {}) {
      const key = `${horizontal ? 'H' : 'V'}:${text}`;
      if (!plaqueCache.has(key)) {
        const m = createPlaqueMaterial(THREE, text, anisotropy, { horizontal });
        plaqueCache.set(key, trackMat(m));
        if (m.map) trackTex(m.map);
      }
      return plaqueCache.get(key);
    },
  };

  const botanical = createSharedBotanicalMaterials(THREE, renderer);
  Object.assign(materials, botanical.materials);

  return {
    materials,
    dispose() {
      ownedTextures.forEach((t) => t.dispose());
      ownedMaterials.forEach((m) => m.dispose());
      botanical.dispose();
    },
  };
}
