/**
 * Potala Palace of Lhasa (拉萨布达拉宫 · 玛布日红山 · 631 / 1645)
 * High-Fidelity Procedural PBR Material Bank (100% procedural CanvasTexture + Sobel Normal Maps)
 *
 * Authentic Tibetan Highland Fortress-Palace Palette & Surface Physics:
 *   - 1024px White Palace Lime-Washed Stone Masonry with Dark-Framed Trapezoidal Tibetan Windows
 *     (`白宫夯石白墙与黑框梯形藏窗`) + Sobel tangent-space Normal Map + Window Emissive Map
 *   - 1024px Red Palace Sacred Crimson-Ochre Masonry (`红宫赭红宫墙与梯形金顶藏窗`)
 *   - 512px Bianma Willow-Twig Parapet Frieze (`边玛草深褐红女儿墙饰带与鎏金铜镜`)
 *   - 1024px Brushed Gilded Bronze Tibetan Barrel Roof Tiles (`布达拉宫鎏金铜瓦金顶`) — MeshPhysicalMaterial
 *   - 1024px Marpo Ri Granite Cliff & Foothill Rock (`玛布日红山岩体`, `vertexColors: true`)
 *   - 512px Lhasa Flagstone Plaza, Five-Color Prayer Flags (`五彩经幡`), Reflections Pool & Carved Plaques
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
 * Converts a grayscale heightfield Canvas into a tileable tangent-space Normal Map using a 3x3 Sobel filter.
 */
function heightCanvasToNormalCanvas(heightCanvas, strength = 2.2) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = makeCanvas(w, h);
  const outCtx = out.getContext('2d');
  const img = outCtx.createImageData(w, h);
  const dst = img.data;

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

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv;
      ny *= inv;
      nz *= inv;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(img, 0, 0);
  return out;
}

/**
 * Generates authentic Tibetan Potala Palace exterior masonry walls (`白宫白灰夯石墙` or `红宫赭红圣墙`)
 * complete with lime-wash trowel patina, subtle coursed stone bump, rainwater drip streaks,
 * and rows of iconic dark-framed trapezoidal Tibetan windows (`黑框梯形藏窗`) with red/gold valances
 * and warm butter-lamp interior emissive map for dusk & night!
 */
function createTibetanWallMaps(THREE, anisotropy, {
  isRedPalace = false,
  withWindows = true,
  cols = 6,
  rows = 3,
  repeatX = 1,
  repeatY = 1,
  seed = 631,
} = {}) {
  const size = 1024;
  const c = makeCanvas(size, size);
  const h = makeCanvas(size, size);
  const r = makeCanvas(size, size);
  const e = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = h.getContext('2d');
  const rCtx = r.getContext('2d');
  const eCtx = e.getContext('2d');
  const rand = seededRandom(seed);

  // Base lime-white (with warm highland milk-and-ochre tint) or deep Tibetan iron-oxide crimson-ochre
  ctx.fillStyle = isRedPalace ? '#822821' : '#ebe4d6';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#8a8a8a';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d6d6d6';
  rCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Subtle hand-laid Tibetan stone coursing visible beneath thick annual lime/ochre wash
  const stoneRows = 32;
  const srh = size / stoneRows;
  for (let row = 0; row < stoneRows; row++) {
    const y = row * srh;
    const off = (row % 2) * 32;
    for (let x = -32; x < size; x += 64) {
      const shade = (rand() - 0.5) * 14;
      ctx.fillStyle = shade >= 0
        ? `rgba(255, 250, 240, ${Math.abs(shade) / 255})`
        : `rgba(42, 28, 22, ${Math.abs(shade) / 255})`;
      ctx.fillRect(x + off, y, 62, srh - 2);

      const hv = Math.round(126 + (rand() - 0.5) * 36);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + off + 1, y + 1, 61, srh - 2);
    }
  }

  // Hand-poured annual Tibetan whitewash / ochre rainwater drip streaks
  for (let i = 0; i < 120; i++) {
    const x = rand() * size;
    const y = rand() * size * 0.4;
    const w = 6 + rand() * 26;
    const len = 120 + rand() * 440;
    const grad = ctx.createLinearGradient(x, y, x, y + len);
    const tint = isRedPalace ? '52, 14, 12' : '156, 142, 122';
    grad.addColorStop(0, `rgba(${tint}, 0.0)`);
    grad.addColorStop(0.25, `rgba(${tint}, ${0.06 + rand() * 0.09})`);
    grad.addColorStop(1, `rgba(${tint}, 0.0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, len);
  }

  // Subtle horizontal weathering darkening near wall top (below Bianma parapet) & base
  const vGrad = ctx.createLinearGradient(0, 0, 0, size);
  vGrad.addColorStop(0.0, 'rgba(34, 22, 18, 0.24)');
  vGrad.addColorStop(0.10, 'rgba(34, 22, 18, 0.0)');
  vGrad.addColorStop(0.86, 'rgba(42, 32, 24, 0.0)');
  vGrad.addColorStop(1.0, 'rgba(42, 32, 24, 0.28)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, size, size);

  // Iconic Black-Framed Trapezoidal Tibetan Windows (`黑框梯形藏窗`)
  if (withWindows) {
    const cellW = size / cols;
    const cellH = size / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = (col + 0.5) * cellW;
        const cy = (row + 0.52) * cellH;
        const topW = cellW * 0.46;
        const botW = cellW * 0.34;
        const winH = cellH * 0.46;

        // Subtle shadow cast onto masonry beneath the projecting Tibetan lintel hood
        ctx.fillStyle = 'rgba(18, 12, 10, 0.24)';
        ctx.fillRect(cx - topW * 0.72, cy - winH * 0.50, topW * 1.44, winH * 0.14);

        // 1. Charcoal-black trapezoidal mineral-pigment surround (`黑框梯形收分`)
        ctx.fillStyle = '#171618';
        ctx.beginPath();
        ctx.moveTo(cx - topW * 0.60, cy - winH * 0.56);
        ctx.lineTo(cx + topW * 0.60, cy - winH * 0.56);
        ctx.lineTo(cx + botW * 0.54, cy + winH * 0.50);
        ctx.lineTo(cx - botW * 0.54, cy + winH * 0.50);
        ctx.closePath();
        ctx.fill();

        // Stepped Tibetan wooden lintel hood (`窗楣雨搭`) with polychrome crimson/gold/turquoise beams
        ctx.fillStyle = isRedPalace ? '#dfa838' : '#7a221c';
        ctx.fillRect(cx - topW * 0.70, cy - winH * 0.68, topW * 1.40, winH * 0.13);
        ctx.fillStyle = '#1f5a74';
        ctx.fillRect(cx - topW * 0.66, cy - winH * 0.56, topW * 1.32, winH * 0.05);
        ctx.fillStyle = '#efd074';
        ctx.fillRect(cx - topW * 0.64, cy - winH * 0.51, topW * 1.28, winH * 0.05);

        // Tiny rhythmic rafter dots under the window lintel
        ctx.fillStyle = '#f2eadc';
        for (let d = -3; d <= 3; d++) {
          ctx.fillRect(cx + d * (topW * 0.17) - 2, cy - winH * 0.61, 4, 4);
        }

        // Projecting dark-red wooden window sill ledge (`窗台木梁`)
        ctx.fillStyle = '#6c241b';
        ctx.fillRect(cx - botW * 0.58, cy + winH * 0.44, botW * 1.16, winH * 0.09);

        // Raised height for hood & sill, deeply recessed dark height for window opening
        hCtx.fillStyle = '#f4f4f4';
        hCtx.fillRect(cx - topW * 0.70, cy - winH * 0.68, topW * 1.40, winH * 0.18);
        hCtx.fillStyle = '#d8d8d8';
        hCtx.fillRect(cx - botW * 0.58, cy + winH * 0.44, botW * 1.16, winH * 0.09);
        hCtx.fillStyle = '#101010';
        hCtx.fillRect(cx - botW * 0.42, cy - winH * 0.40, botW * 0.84, winH * 0.82);

        // 2. Inner recessed wooden window mullions + tri-color pleated Xiangbu valance (`三色香布窗幔`)
        const iw = botW * 0.78;
        const ih = winH * 0.78;
        ctx.fillStyle = '#201816';
        ctx.fillRect(cx - iw * 0.5, cy - ih * 0.46, iw, ih);

        // Glossy dark glass reflection inside pane
        rCtx.fillStyle = '#323232';
        rCtx.fillRect(cx - iw * 0.46, cy - ih * 0.42, iw * 0.92, ih * 0.92);

        // Warm butter-lamp glow mask for dusk/night (varied per window so palace feels alive!)
        const litChance = isRedPalace ? 0.84 : 0.64;
        if (rand() < litChance) {
          const glowLvl = Math.round(170 + rand() * 85);
          eCtx.fillStyle = `rgb(${glowLvl},${Math.round(glowLvl * 0.64)},${Math.round(glowLvl * 0.24)})`;
          eCtx.fillRect(cx - iw * 0.44, cy - ih * 0.34, iw * 0.88, ih * 0.78);
        }

        // Red/amber wooden cross mullions (6-pane Tibetan lattice)
        ctx.strokeStyle = '#9a2f22';
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - iw * 0.5, cy - ih * 0.46, iw, ih);
        ctx.beginPath();
        ctx.moveTo(cx, cy - ih * 0.46);
        ctx.lineTo(cx, cy + ih * 0.54);
        ctx.moveTo(cx - iw * 0.5, cy - ih * 0.02);
        ctx.lineTo(cx + iw * 0.5, cy - ih * 0.02);
        ctx.moveTo(cx - iw * 0.5, cy + ih * 0.26);
        ctx.lineTo(cx + iw * 0.5, cy + ih * 0.26);
        ctx.stroke();

        // Top pleated striped Xiangbu curtain (`红白蓝黄藏式香布`)
        ctx.fillStyle = '#f4eee2';
        ctx.fillRect(cx - iw * 0.54, cy - ih * 0.46, iw * 1.08, ih * 0.14);
        ctx.fillStyle = '#b82e22';
        ctx.fillRect(cx - iw * 0.54, cy - ih * 0.33, iw * 1.08, ih * 0.07);
        ctx.fillStyle = '#e6b23a';
        ctx.fillRect(cx - iw * 0.54, cy - ih * 0.26, iw * 1.08, ih * 0.05);
        ctx.fillStyle = '#24588a';
        ctx.fillRect(cx - iw * 0.54, cy - ih * 0.21, iw * 1.08, ih * 0.04);

        // Mask mullions out of emissive so glowing windows show crisp wooden bars!
        eCtx.strokeStyle = '#000000';
        eCtx.lineWidth = 5;
        eCtx.beginPath();
        eCtx.moveTo(cx, cy - ih * 0.46);
        eCtx.lineTo(cx, cy + ih * 0.54);
        eCtx.moveTo(cx - iw * 0.5, cy - ih * 0.02);
        eCtx.lineTo(cx + iw * 0.5, cy - ih * 0.02);
        eCtx.moveTo(cx - iw * 0.5, cy + ih * 0.26);
        eCtx.lineTo(cx + iw * 0.5, cy + ih * 0.26);
        eCtx.stroke();
      }
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const hv = rand() > 0.5 ? 162 : 104;
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.25)`;
    hCtx.fillRect(x, y, 2, 2);
  }

  const normalCanvas = heightCanvasToNormalCanvas(h, 2.45);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX, repeatY, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX, repeatY, anisotropy }),
    roughnessMap: finalizeTexture(THREE, r, { isColor: false, repeatX, repeatY, anisotropy }),
    emissiveMap: finalizeTexture(THREE, e, { isColor: true, repeatX, repeatY, anisotropy }),
  };
}

/**
 * Generates iconic Tibetan Bianma Grass (`边玛草`) deep maroon-crimson bundled willow-twig parapet frieze
 * inlaid with gleaming gilded circular copper mirrors (`鎏金铜镜饰`) and ochre cornice trim!
 */
function createBianmaFriezeMaps(THREE, anisotropy) {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const hc = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(632);

  // Deep burgundy-brown packed tamarisk/willow twig bundle ground
  ctx.fillStyle = '#471819';
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, w, h);

  // Dense fibrous twig-end texture
  for (let i = 0; i < 4200; i++) {
    const x = rand() * w;
    const y = 30 + rand() * (h - 68);
    const rad = 1.5 + rand() * 3.5;
    ctx.fillStyle = rand() > 0.5
      ? `rgba(104, 34, 30, ${0.25 + rand() * 0.35})`
      : `rgba(34, 10, 12, ${0.30 + rand() * 0.35})`;
    ctx.fillRect(x, y, rad, rad);
    const hv = Math.round(60 + rand() * 140);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, rad, rad);
  }

  // Upper white stone coping & lower golden-ochre frieze band (`白顶线与金彩横梁`)
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillStyle = '#d4a23e';
  ctx.fillRect(0, h - 38, w, 14);
  ctx.fillStyle = '#1e1c1e';
  ctx.fillRect(0, h - 24, w, 24);

  hCtx.fillStyle = '#ececec';
  hCtx.fillRect(0, 0, w, 26);
  hCtx.fillRect(0, h - 38, w, 14);

  // Gleaming gilded Tibetan copper mirror medallions (`鎏金铜镜`) spaced rhythmically along the parapet
  const count = 8;
  const step = w / count;
  for (let i = 0; i < count; i++) {
    const cx = (i + 0.5) * step;
    const cy = h * 0.47;
    const rad = 32;
    const g = ctx.createRadialGradient(cx - 8, cy - 8, 3, cx, cy, rad);
    g.addColorStop(0, '#fff2b2');
    g.addColorStop(0.55, '#e2b242');
    g.addColorStop(1, '#8c5e18');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fae084';
    ctx.lineWidth = 4;
    ctx.stroke();

    hCtx.fillStyle = '#ffffff';
    hCtx.beginPath();
    hCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.6);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 2, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 2, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates dazzling brushed gilded bronze Tibetan barrel roof tiles (`布达拉宫鎏金铜瓦`)
 * with sharp ribbed normal maps and satin-gold roughness variation!
 */
function createGildedBronzeTileMaps(THREE, anisotropy) {
  const size = 1024;
  const cols = 30;
  const rows = 20;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const rc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rCtx = rc.getContext('2d');
  const rand = seededRandom(633);

  ctx.fillStyle = '#d49d2a';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#505050';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#484848';
  rCtx.fillRect(0, 0, size, size);

  const colW = size / cols;
  const rowH = size / rows;

  for (let col = 0; col < cols; col++) {
    const x0 = col * colW;
    const grad = ctx.createLinearGradient(x0, 0, x0 + colW, 0);
    grad.addColorStop(0.0, '#7c5310');
    grad.addColorStop(0.18, '#b8821e');
    grad.addColorStop(0.45, '#f8d262');
    grad.addColorStop(0.55, '#ffe588');
    grad.addColorStop(0.82, '#b8821e');
    grad.addColorStop(1.0, '#7c5310');
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, colW, size);

    const hGrad = hCtx.createLinearGradient(x0, 0, x0 + colW, 0);
    hGrad.addColorStop(0.0, '#0a0a0a');
    hGrad.addColorStop(0.22, '#787878');
    hGrad.addColorStop(0.50, '#ffffff');
    hGrad.addColorStop(0.78, '#787878');
    hGrad.addColorStop(1.0, '#0a0a0a');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(x0, 0, colW, size);

    for (let row = 0; row < rows; row++) {
      const rv = Math.round(38 + rand() * 44);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x0 + 2, row * rowH + 2, colW - 4, rowH - 4);
    }
  }

  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    ctx.fillStyle = 'rgba(72, 44, 8, 0.52)';
    ctx.fillRect(0, y, size, 4);
    hCtx.fillStyle = '#121212';
    hCtx.fillRect(0, y, size, 4.5);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.7);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 2.5, repeatY: 1.6, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 2.5, repeatY: 1.6, anisotropy }),
    roughnessMap: finalizeTexture(THREE, rc, { isColor: false, repeatX: 2.5, repeatY: 1.6, anisotropy }),
  };
}

/**
 * Generates Marpo Ri (Red Hill · 玛布日红山) organic layered highland granite & reddish-ochre scree rock maps
 * using multi-octave organic strata & polygonal rock crags (zero artificial brick-grid rectangles).
 */
function createRedHillGraniteMaps(THREE, anisotropy) {
  const size = 1024;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const rc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rCtx = rc.getContext('2d');
  const rand = seededRandom(634);

  // Warm Tibetan highland granite-loess base
  ctx.fillStyle = '#927e69';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  // Broad undulating geological bedding bands wrapping seamlessly across X
  const bandPalette = [
    [152, 126, 102],
    [136, 114, 94],
    [160, 118, 92], // Subtle Marpo Ri iron-rich reddish-ochre granite seam
    [122, 108, 96],
    [144, 128, 108],
  ];
  for (let b = 0; b < 34; b++) {
    const baseY = (b / 34) * size;
    const bandH = 18 + rand() * 38;
    const rgb = bandPalette[Math.floor(rand() * bandPalette.length)];
    const phase = rand() * Math.PI * 2;
    const amp = 8 + rand() * 16;
    const freq = 1 + Math.floor(rand() * 3);

    const drawBand = (targetCtx, fillStyle, yShift = 0, hScale = 1) => {
      targetCtx.fillStyle = fillStyle;
      targetCtx.beginPath();
      targetCtx.moveTo(0, baseY + yShift);
      for (let x = 0; x <= size; x += 32) {
        const yOff = Math.sin((x / size) * Math.PI * 2 * freq + phase) * amp;
        targetCtx.lineTo(x, baseY + yOff + yShift);
      }
      for (let x = size; x >= 0; x -= 32) {
        const yOff = Math.sin((x / size) * Math.PI * 2 * freq + phase + 0.4) * amp;
        targetCtx.lineTo(x, baseY + yOff + yShift + bandH * hScale);
      }
      targetCtx.closePath();
      targetCtx.fill();
    };

    drawBand(ctx, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.42)`);
    const hv = Math.round(92 + rand() * 88);
    drawBand(hCtx, `rgba(${hv},${hv},${hv},0.42)`);
  }

  // Organic multi-sided granite rock facets & weathered outcrop polygons (tiled seamlessly across edges)
  for (let i = 0; i < 360; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rx = 14 + rand() * 52;
    const ry = 8 + rand() * 26;
    const rot = (rand() - 0.5) * 0.55;
    const sides = 5 + Math.floor(rand() * 4);
    const rgb = bandPalette[Math.floor(rand() * bandPalette.length)];
    const d = Math.round((rand() - 0.5) * 26);
    const hv = Math.round(68 + rand() * 135);
    const rv = Math.round(196 + rand() * 52);

    const pts = [];
    for (let s = 0; s < sides; s++) {
      const ang = (s / sides) * Math.PI * 2 + rot;
      const jitter = 0.72 + rand() * 0.52;
      pts.push([Math.cos(ang) * rx * jitter, Math.sin(ang) * ry * jitter]);
    }

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = cx + ox;
        const py = cy + oy;
        if (px < -rx * 2 || px > size + rx * 2 || py < -ry * 2 || py > size + ry * 2) continue;

        ctx.beginPath();
        hCtx.beginPath();
        rCtx.beginPath();
        pts.forEach(([dx, dy], idx) => {
          if (idx === 0) {
            ctx.moveTo(px + dx, py + dy);
            hCtx.moveTo(px + dx, py + dy);
            rCtx.moveTo(px + dx, py + dy);
          } else {
            ctx.lineTo(px + dx, py + dy);
            hCtx.lineTo(px + dx, py + dy);
            rCtx.lineTo(px + dx, py + dy);
          }
        });
        ctx.closePath();
        hCtx.closePath();
        rCtx.closePath();

        ctx.fillStyle = `rgba(${rgb[0] + d},${rgb[1] + d},${rgb[2] + d},0.34)`;
        ctx.fill();
        ctx.strokeStyle = `rgba(42, 31, 24, ${0.10 + rand() * 0.14})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.38)`;
        hCtx.fill();
        hCtx.strokeStyle = 'rgba(26,26,26,0.38)';
        hCtx.lineWidth = 1.6;
        hCtx.stroke();

        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fill();
      }
    }
  }

  // Diagonal highland granite fracture lines & scree erosion gullies
  for (let i = 0; i < 95; i++) {
    let x = rand() * size;
    let y = rand() * size;
    const steps = 6 + Math.floor(rand() * 8);
    ctx.strokeStyle = `rgba(38, 28, 22, ${0.12 + rand() * 0.16})`;
    ctx.lineWidth = 1.0 + rand() * 1.8;
    hCtx.strokeStyle = 'rgba(20, 20, 20, 0.48)';
    hCtx.lineWidth = 1.5 + rand() * 1.8;
    ctx.beginPath();
    hCtx.beginPath();
    ctx.moveTo(x, y);
    hCtx.moveTo(x, y);
    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.35) * 34;
      y += (rand() - 0.5) * 18;
      ctx.lineTo(x, y);
      hCtx.lineTo(x, y);
    }
    ctx.stroke();
    hCtx.stroke();
  }

  // Soft dry plateau moss, ochre dust & fine granite mineral grain
  for (let i = 0; i < 6400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.0 + rand() * 3.4;
    const pick = rand();
    if (pick > 0.88) {
      ctx.fillStyle = `rgba(94, 104, 68, ${0.09 + rand() * 0.12})`;
    } else if (pick > 0.64) {
      ctx.fillStyle = `rgba(206, 186, 158, ${0.08 + rand() * 0.10})`;
    } else {
      ctx.fillStyle = `rgba(48, 36, 28, ${0.08 + rand() * 0.11})`;
    }
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.2);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 1, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 1, repeatY: 1, anisotropy }),
    roughnessMap: finalizeTexture(THREE, rc, { isColor: false, repeatX: 1, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates natural Lhasa River Valley highland steppe & gravel earth maps (`拉萨河谷冲积大地`)
 * with soft organic soil variation and zero visible geometric tiling.
 */
function createValleyEarthMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(639);

  ctx.fillStyle = '#9a8b74';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Soft radial patches of highland loess, dry meadow olive & river gravel
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 18 + rand() * 68;
    const pick = rand();
    const tint = pick > 0.72
      ? '112, 118, 86'
      : pick > 0.36
        ? '168, 148, 122'
        : '132, 116, 98';
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -rad || px > size + rad || py < -rad || py > size + rad) continue;
        const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
        g.addColorStop(0, `rgba(${tint}, 0.24)`);
        g.addColorStop(1, `rgba(${tint}, 0.0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();

        const hv = Math.round(96 + rand() * 64);
        hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.16)`;
        hCtx.beginPath();
        hCtx.arc(px, py, rad * 0.7, 0, Math.PI * 2);
        hCtx.fill();
      }
    }
  }

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(210,196,174,0.12)' : 'rgba(64,52,42,0.12)';
    ctx.fillRect(x, y, r, r);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 1.3);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 26, repeatY: 26, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 26, repeatY: 26, anisotropy }),
  };
}

/**
 * Generates Lhasa Potala Square dressed granite flagstones (`拉萨布达拉宫广场青石板`).
 */
function createFlagstoneMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const hc = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(635);

  ctx.fillStyle = '#8d867a';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#242424';
  hCtx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const cw = size / cols;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const d = Math.round((rand() - 0.5) * 24);
      ctx.fillStyle = `rgb(${172 + d},${164 + d},${150 + d})`;
      ctx.fillRect(col * cw + 2, r * rh + 2, cw - 4, rh - 4);
      const hv = Math.round(168 + (rand() - 0.5) * 44);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(col * cw + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const normalCanvas = heightCanvasToNormalCanvas(hc, 1.8);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 28, repeatY: 28, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 28, repeatY: 28, anisotropy }),
  };
}

/**
 * Generates Five-Color Tibetan Prayer Flags (`青白红绿黄五彩经幡` — Sky, Cloud, Fire, Water, Earth).
 */
function createPrayerFlagTexture(THREE, anisotropy) {
  const w = 512;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const colors = ['#1f58a8', '#f2eee4', '#c92e22', '#237846', '#ebb424'];
  const count = 10;
  const fw = w / count;

  ctx.clearRect(0, 0, w, h);
  // Top hemp cord
  ctx.fillStyle = '#d6c6a2';
  ctx.fillRect(0, 4, w, 5);

  for (let i = 0; i < count; i++) {
    const x = i * fw;
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x + 3, 9, fw - 6, h - 18);
    // Subtle woodblock scripture imprint lines
    ctx.fillStyle = 'rgba(20, 18, 18, 0.28)';
    for (let ly = 26; ly < h - 22; ly += 14) {
      ctx.fillRect(x + 9, ly, fw - 18, 3);
    }
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 3, repeatY: 1, anisotropy });
}

function createWaterRippleNormalMap(THREE, anisotropy) {
  const size = 256;
  const hc = makeCanvas(size, size);
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(636);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 240; i++) {
    const hv = Math.round(70 + rand() * 120);
    hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.45)`;
    hCtx.beginPath();
    hCtx.ellipse(rand() * size, rand() * size, 12 + rand() * 28, 2 + rand() * 4, 0, 0, Math.PI * 2);
    hCtx.fill();
  }
  const normalCanvas = heightCanvasToNormalCanvas(hc, 1.4);
  return finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 6, repeatY: 3, anisotropy });
}

/**
 * Generates the iconic Red Palace south-facade Ceremonial Yak-Hair Brocade Tapestry (`红宫巨幅织锦经幢`)
 * with dark maroon yak-hair weave, gold-silk borders, Tibetan Endless Knot (`吉祥结`) medallions & fringed hem.
 */
function createTibetanTapestryMaps(THREE, anisotropy) {
  const w = 256;
  const h = 1024;
  const c = makeCanvas(w, h);
  const hc = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');
  const rand = seededRandom(637);

  ctx.fillStyle = '#2d1113';
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#7a7a7a';
  hCtx.fillRect(0, 0, w, h);

  // Subtle vertical pleated yak-hair textile texture
  for (let x = 0; x < w; x += 6) {
    const shade = Math.sin(x * 0.25) * 18;
    ctx.fillStyle = shade >= 0
      ? `rgba(110, 32, 32, ${shade / 120})`
      : `rgba(12, 5, 6, ${Math.abs(shade) / 90})`;
    ctx.fillRect(x, 0, 5, h);
    const hv = Math.round(126 + shade * 2.2);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, 0, 5, h);
  }

  // Ornate gilded brocade outer border
  ctx.strokeStyle = '#e5b84b';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 16, w - 24, h - 42);
  ctx.strokeStyle = '#9c261e';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 28, w - 48, h - 66);

  // Top pleated tri-color silk valance header
  const headerStripes = ['#f2ece0', '#c22e22', '#e4b23c', '#1f5a8e'];
  headerStripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(18, 22 + i * 24, w - 36, 22);
  });

  // Rhythmic golden Tibetan lotus & endless-knot medallions running down the banner
  for (let i = 0; i < 6; i++) {
    const cy = 195 + i * 130;
    const cx = w * 0.5;
    const rad = 38;
    const grad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, rad);
    grad.addColorStop(0, '#ffe896');
    grad.addColorStop(0.65, '#cfa032');
    grad.addColorStop(1, '#7a4e10');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();

    // Inner dark-crimson endless-knot lattice motif
    ctx.strokeStyle = '#4c1414';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 18, cy - 18, 36, 36);
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy);
    ctx.lineTo(cx, cy - 24);
    ctx.lineTo(cx + 24, cy);
    ctx.lineTo(cx, cy + 24);
    ctx.closePath();
    ctx.stroke();

    hCtx.fillStyle = '#ececec';
    hCtx.beginPath();
    hCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  // Golden silk fringe tassels at bottom hem
  for (let x = 14; x < w - 14; x += 8) {
    ctx.fillStyle = (x % 16 === 0) ? '#f0c452' : '#c68a24';
    ctx.fillRect(x, h - 38, 4, 34 - rand() * 4);
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.0);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, clamp: true, anisotropy }),
  };
}

/**
 * Generates authentic polychrome Tibetan painted timber beams & rafter-end frieze (`藏式彩绘梁枋`).
 */
function createPaintedTibetanTimberMaps(THREE, anisotropy) {
  const w = 512;
  const h = 128;
  const c = makeCanvas(w, h);
  const hc = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');

  ctx.fillStyle = '#6c1f1a';
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#606060';
  hCtx.fillRect(0, 0, w, h);

  // Horizontal Tibetan polychrome beam bands: crimson, cobalt-turquoise, emerald, saffron-gold
  ctx.fillStyle = '#1b5d7a';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillStyle = '#e5b642';
  ctx.fillRect(0, 26, w, 12);
  ctx.fillStyle = '#92261e';
  ctx.fillRect(0, 38, w, 52);
  ctx.fillStyle = '#246b4c';
  ctx.fillRect(0, 90, w, 20);
  ctx.fillStyle = '#f0cc66';
  ctx.fillRect(0, 110, w, 18);

  // Rhythmic carved Tibetan lotus / rafter-end medallions
  const step = 32;
  for (let x = 16; x < w; x += step) {
    ctx.fillStyle = '#f6df8c';
    ctx.beginPath();
    ctx.arc(x, 64, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c83424';
    ctx.beginPath();
    ctx.arc(x, 64, 6, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillStyle = '#ffffff';
    hCtx.beginPath();
    hCtx.arc(x, 64, 12, 0, Math.PI * 2);
    hCtx.fill();
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.2);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 4, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 4, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates embossed gilded copper Tibetan Mani Prayer Wheel cylinder texture (`鎏金转经筒六字真言纹`).
 */
function createPrayerWheelMaps(THREE, anisotropy) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const hc = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const hCtx = hc.getContext('2d');

  ctx.fillStyle = '#daa630';
  ctx.fillRect(0, 0, w, h);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, w, h);

  // Crimson & turquoise decorative rim bands
  ctx.fillStyle = '#8e221a';
  ctx.fillRect(0, 14, w, 26);
  ctx.fillRect(0, h - 40, w, 26);
  ctx.fillStyle = '#f6d872';
  ctx.fillRect(0, 42, w, 10);
  ctx.fillRect(0, h - 52, w, 10);

  // Embossed decorative script motifs around the prayer barrel
  ctx.fillStyle = '#fff0a4';
  hCtx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const cx = (i + 0.5) * (w / 6);
    ctx.fillRect(cx - 10, 74, 20, 8);
    ctx.fillRect(cx - 8, 92, 16, 48);
    ctx.beginPath();
    ctx.arc(cx, 158, 10, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillRect(cx - 10, 74, 20, 8);
    hCtx.fillRect(cx - 8, 92, 16, 48);
    hCtx.beginPath();
    hCtx.arc(cx, 158, 10, 0, Math.PI * 2);
    hCtx.fill();
  }

  const normalCanvas = heightCanvasToNormalCanvas(hc, 2.5);
  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 1, repeatY: 1, anisotropy }),
    normalMap: finalizeTexture(THREE, normalCanvas, { isColor: false, repeatX: 1, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates an imperial gilded Tibetan/Chinese plaque (`布达拉宫雪城金字匾额`).
 */
function createGatePlaqueTexture(THREE, anisotropy) {
  const w = 512;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#182b52';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#f2c856';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#9a2820';
  ctx.lineWidth = 5;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.fillStyle = '#fae07e';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 62px "Noto Serif SC", "Songti SC", Georgia, serif';
  ctx.fillText('布 达 拉 宫', w * 0.5, h * 0.52);

  return finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
}

/**
 * Generates soft radial translucent juniper smoke puff (`煨桑炉袅袅桑烟`).
 */
function createIncenseSmokeTexture(THREE, anisotropy) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, size * 0.5);
  g.addColorStop(0.0, 'rgba(246, 242, 232, 0.55)');
  g.addColorStop(0.45, 'rgba(232, 228, 218, 0.25)');
  g.addColorStop(1.0, 'rgba(220, 218, 212, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
}

/**
 * Generates pleated tri-color Tibetan Xiangbu valance canopy texture (`立体藏式香布窗幔`).
 */
function createXiangbuCanopyTexture(THREE, anisotropy) {
  const w = 256;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bands = [
    ['#f4efe4', 0, 38],
    ['#be2c20', 38, 28],
    ['#eab63a', 66, 20],
    ['#20588c', 86, 20],
    ['#f4efe4', 106, 22],
  ];
  for (const [col, y, bh] of bands) {
    ctx.fillStyle = col;
    ctx.fillRect(0, y, w, bh);
  }
  for (let x = 0; x < w; x += 12) {
    ctx.fillStyle = 'rgba(20, 14, 14, 0.16)';
    ctx.fillRect(x, 0, 4, h);
  }
  return finalizeTexture(THREE, c, { isColor: true, repeatX: 2, repeatY: 1, anisotropy });
}

export function createPotalaPalaceMaterials(THREE, renderer) {
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(16, renderer.capabilities.getMaxAnisotropy())
    : 4;

  const whiteWallWin = createTibetanWallMaps(THREE, maxAniso, { isRedPalace: false, withWindows: true, cols: 6, rows: 3, seed: 631 });
  const whiteWallPlain = createTibetanWallMaps(THREE, maxAniso, { isRedPalace: false, withWindows: false, repeatX: 2, repeatY: 1, seed: 641 });
  const redWallWin = createTibetanWallMaps(THREE, maxAniso, { isRedPalace: true, withWindows: true, cols: 5, rows: 3, seed: 651 });
  const redWallPlain = createTibetanWallMaps(THREE, maxAniso, { isRedPalace: true, withWindows: false, repeatX: 2, repeatY: 1, seed: 661 });
  const bianmaMaps = createBianmaFriezeMaps(THREE, maxAniso);
  const goldTileMaps = createGildedBronzeTileMaps(THREE, maxAniso);
  const hillMaps = createRedHillGraniteMaps(THREE, maxAniso);
  const valleyMaps = createValleyEarthMaps(THREE, maxAniso);
  const flagstoneMaps = createFlagstoneMaps(THREE, maxAniso);
  const prayerFlagMap = createPrayerFlagTexture(THREE, maxAniso);
  const waterNormalMap = createWaterRippleNormalMap(THREE, maxAniso);
  const tapestryMaps = createTibetanTapestryMaps(THREE, maxAniso);
  const paintedTimberMaps = createPaintedTibetanTimberMaps(THREE, maxAniso);
  const prayerWheelMaps = createPrayerWheelMaps(THREE, maxAniso);
  const gatePlaqueMap = createGatePlaqueTexture(THREE, maxAniso);
  const incenseSmokeMap = createIncenseSmokeTexture(THREE, maxAniso);
  const xiangbuCanopyMap = createXiangbuCanopyTexture(THREE, maxAniso);

  const botanical = createSharedBotanicalMaterials(THREE, renderer);

  const materials = {
    ...botanical.materials,
    // White Palace Lime-Washed Masonry with Trapezoidal Tibetan Windows (`白宫外墙与藏窗`)
    whitePalaceWall: new THREE.MeshStandardMaterial({
      name: 'pt_white_palace_window_wall',
      color: 0xffffff,
      map: whiteWallWin.map,
      normalMap: whiteWallWin.normalMap,
      normalScale: new THREE.Vector2(1.12, 1.12),
      roughnessMap: whiteWallWin.roughnessMap,
      roughness: 0.88,
      metalness: 0.02,
      emissive: new THREE.Color(0x000000),
      emissiveMap: whiteWallWin.emissiveMap,
      emissiveIntensity: 0.0,
    }),

    // Plain White Palace Bastion, Stair Walls & Fortified Terraces (`白宫夯石墙面与石阶`)
    whiteWallPlain: new THREE.MeshStandardMaterial({
      name: 'pt_white_palace_plain_wall',
      color: 0xffffff,
      map: whiteWallPlain.map,
      normalMap: whiteWallPlain.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: whiteWallPlain.roughnessMap,
      roughness: 0.90,
      metalness: 0.02,
    }),

    // Red Palace Sacred Crimson-Ochre Masonry with Windows (`红宫赭红宫墙与藏窗`)
    redPalaceWall: new THREE.MeshStandardMaterial({
      name: 'pt_red_palace_window_wall',
      color: 0xffffff,
      map: redWallWin.map,
      normalMap: redWallWin.normalMap,
      normalScale: new THREE.Vector2(1.16, 1.16),
      roughnessMap: redWallWin.roughnessMap,
      roughness: 0.84,
      metalness: 0.03,
      emissive: new THREE.Color(0x000000),
      emissiveMap: redWallWin.emissiveMap,
      emissiveIntensity: 0.0,
    }),

    redWallPlain: new THREE.MeshStandardMaterial({
      name: 'pt_red_palace_plain_wall',
      color: 0xffffff,
      map: redWallPlain.map,
      normalMap: redWallPlain.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: redWallPlain.roughnessMap,
      roughness: 0.86,
      metalness: 0.03,
    }),

    // Iconic Tibetan Bianma Grass Parapet Frieze with Gilded Copper Mirrors (`边玛草女儿墙与铜镜`)
    bianmaFrieze: new THREE.MeshStandardMaterial({
      name: 'pt_bianma_parapet_frieze',
      color: 0xffffff,
      map: bianmaMaps.map,
      normalMap: bianmaMaps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.68,
      metalness: 0.18,
    }),

    // Brushed Gilded Bronze Tibetan Barrel Roof Tiles (`布达拉宫鎏金铜瓦金顶`)
    goldTile: new THREE.MeshPhysicalMaterial({
      name: 'pt_gilded_bronze_roof_tile',
      color: 0xffffff,
      map: goldTileMaps.map,
      normalMap: goldTileMaps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: goldTileMaps.roughnessMap,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.48,
      clearcoatRoughness: 0.16,
      anisotropy: 0.45,
      envMapIntensity: 1.85,
      side: THREE.DoubleSide,
    }),

    // Solid Brushed Gilt Bronze for Dharma Wheels, Victory Banners, Ridges & Finials (`鎏金宝顶与金鹿法轮`)
    gildedBronze: new THREE.MeshPhysicalMaterial({
      name: 'pt_gilded_bronze_finial',
      color: 0xf4c64e,
      roughness: 0.18,
      metalness: 0.96,
      clearcoat: 0.42,
      clearcoatRoughness: 0.14,
      anisotropy: 0.5,
      envMapIntensity: 2.0,
    }),

    // Embossed Gilded Mani Prayer Wheels (`鎏金转经筒`)
    prayerWheelGold: new THREE.MeshPhysicalMaterial({
      name: 'pt_mani_prayer_wheel',
      color: 0xffffff,
      map: prayerWheelMaps.map,
      normalMap: prayerWheelMaps.normalMap,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.26,
      metalness: 0.90,
      clearcoat: 0.35,
      envMapIntensity: 1.8,
    }),

    // Red Palace Yak-Hair Ceremonial Brocade Tapestry (`红宫巨幅织锦经幢`)
    tibetanTapestry: new THREE.MeshStandardMaterial({
      name: 'pt_red_palace_tapestry',
      color: 0xffffff,
      map: tapestryMaps.map,
      normalMap: tapestryMaps.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.84,
      metalness: 0.12,
      side: THREE.DoubleSide,
    }),

    // Polychrome Painted Tibetan Timber Architraves & Rafter Frieze (`藏式彩绘梁枋`)
    paintedTimber: new THREE.MeshStandardMaterial({
      name: 'pt_tibetan_painted_timber',
      color: 0xffffff,
      map: paintedTimberMaps.map,
      normalMap: paintedTimberMaps.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.62,
      metalness: 0.08,
    }),

    // Pleated Tri-Color Tibetan Xiangbu Canopy (`立体香布窗幔`)
    xiangbuCanopy: new THREE.MeshStandardMaterial({
      name: 'pt_xiangbu_canopy',
      color: 0xffffff,
      map: xiangbuCanopyMap,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    // Imperial Gate Plaque (`布达拉宫雪城匾额`)
    gatePlaque: new THREE.MeshStandardMaterial({
      name: 'pt_imperial_gate_plaque',
      color: 0xffffff,
      map: gatePlaqueMap,
      roughness: 0.42,
      metalness: 0.28,
    }),

    // Warm Ochre-Yellow Tibetan Terrace Walls (Yellow Temple `措钦夏` accent)
    ochreWall: new THREE.MeshStandardMaterial({
      name: 'pt_tibetan_ochre_wall',
      color: 0xdca43c,
      map: whiteWallPlain.map,
      normalMap: whiteWallPlain.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.84,
      metalness: 0.02,
    }),

    // Flat Tibetan Arga Earth Roof Terrace Deck (`阿嘎土平顶`)
    argaRoofDeck: new THREE.MeshStandardMaterial({
      name: 'pt_arga_earth_roof',
      color: 0xc8b89b,
      map: flagstoneMaps.map,
      normalMap: flagstoneMaps.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.88,
      metalness: 0.02,
    }),

    // Dark Tibetan Timber Eaves, Brackets & Courtyard Pillars
    darkTimber: new THREE.MeshPhysicalMaterial({
      name: 'pt_tibetan_dark_timber',
      color: 0x5c2018,
      roughness: 0.58,
      metalness: 0.04,
      clearcoat: 0.24,
      clearcoatRoughness: 0.46,
    }),

    // Charcoal Mineral-Pigment Window Frame Trim (`立体黑框窗套`)
    charcoalTrim: new THREE.MeshStandardMaterial({
      name: 'pt_charcoal_window_trim',
      color: 0x1a181a,
      roughness: 0.90,
      metalness: 0.02,
    }),

    // Warm Butter-Lamp Glass for Plaza Stone Lanterns & Sang-Burner Embers (`藏式石灯与煨桑炉火`)
    lanternGlow: new THREE.MeshStandardMaterial({
      name: 'pt_tibetan_lantern_glow',
      color: 0xffd284,
      emissive: new THREE.Color(0xff9c38),
      emissiveIntensity: 0.25,
      roughness: 0.32,
      metalness: 0.05,
    }),

    // Rising Juniper Sang-Incense Smoke Wisps (`煨桑炉桑烟`)
    incenseSmoke: new THREE.MeshBasicMaterial({
      name: 'pt_juniper_sang_smoke',
      map: incenseSmokeMap,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    // Marpo Ri Red Hill Sculpted Granite with Vertex-Color AO (`玛布日红山`)
    redHillRock: new THREE.MeshStandardMaterial({
      name: 'pt_marpo_ri_red_hill',
      color: 0xffffff,
      vertexColors: true,
      map: hillMaps.map,
      normalMap: hillMaps.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughnessMap: hillMaps.roughnessMap,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.68,
    }),

    // Distant Snow-Capped Himalayan / Nyenchen Tanglha Mountain Ring (`雪山远景`, vertexColors for snowline!)
    snowMountain: new THREE.MeshStandardMaterial({
      name: 'pt_lhasa_snow_peaks',
      color: 0xffffff,
      vertexColors: true,
      normalMap: hillMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.72,
    }),

    // Boulders & Stone Retaining Foundations
    hillBoulder: new THREE.MeshStandardMaterial({
      name: 'pt_granite_boulder',
      color: 0xa4927e,
      map: hillMaps.map,
      normalMap: hillMaps.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.92,
      metalness: 0.02,
    }),

    // Lhasa Potala Square Flagstone Paving (`布达拉宫广场青石板`)
    plazaStone: new THREE.MeshStandardMaterial({
      name: 'pt_lhasa_plaza_flagstone',
      color: 0xffffff,
      map: flagstoneMaps.map,
      normalMap: flagstoneMaps.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.82,
      metalness: 0.03,
    }),

    // Lhasa Valley Floor Earth (`拉萨河谷冲积大地`)
    valleyFloor: new THREE.MeshStandardMaterial({
      name: 'pt_lhasa_valley_floor',
      color: 0xffffff,
      map: valleyMaps.map,
      normalMap: valleyMaps.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.96,
      metalness: 0.0,
    }),

    // Mirror Reflecting Pool in Potala Square (`布达拉宫倒影水池`)
    reflectingPool: new THREE.MeshPhysicalMaterial({
      name: 'pt_square_reflecting_pool',
      color: 0x1e4c62,
      normalMap: waterNormalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.06,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.333,
      reflectivity: 0.98,
      envMapIntensity: 2.2,
    }),

    // Five-Color Tibetan Prayer Flags (`五彩经幡`)
    prayerFlags: new THREE.MeshStandardMaterial({
      name: 'pt_five_color_prayer_flags',
      color: 0xffffff,
      map: prayerFlagMap,
      transparent: true,
      alphaTest: 0.25,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),

    // Sacred White Stupa Plaster (`拉萨白塔`)
    stupaWhite: new THREE.MeshStandardMaterial({
      name: 'pt_tibetan_stupa_white',
      color: 0xf4efe4,
      roughness: 0.76,
      metalness: 0.02,
    }),

    // Highland Cypress / Tibetan Willow Foliage & Bark (`拉萨高原古柏`)
    foliage: new THREE.MeshStandardMaterial({
      name: 'pt_highland_tree_foliage',
      color: 0x3b5c34,
      roughness: 0.88,
      metalness: 0.0,
    }),

    bark: new THREE.MeshStandardMaterial({
      name: 'pt_highland_tree_bark',
      color: 0x5c4736,
      roughness: 0.92,
      metalness: 0.0,
    }),
  };

  return {
    materials,
    dispose() {
      Object.values(materials).forEach((m) => {
        if (!m || typeof m === 'function') return;
        m.map?.dispose?.();
        m.normalMap?.dispose?.();
        m.roughnessMap?.dispose?.();
        m.emissiveMap?.dispose?.();
        m.dispose?.();
      });
      botanical.dispose();
    },
  };
}
