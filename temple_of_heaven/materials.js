/**
 * Temple of Heaven (北京天坛 · 1420) Ultra-High-Definition Procedural PBR Material Bank
 *
 * 100% procedural CanvasTexture & PBR materials (zero external URLs / zero 404s):
 *   - 1024px Imperial Cobalt-Blue Glazed Cylindrical Tiles (天坛霁蓝琉璃瓦) with deep fluted bump & ceramic glaze roughness
 *   - 2048px Concentric Nine-Fold Heavenly Heart Stone Paving (圜丘坛天心石与艾叶青九重扇面石板)
 *   - 1024px Concentric Radial Qigu Altar Stone Deck (祈谷坛三层扇面青石台面)
 *   - 1024px Hexi Golden-Dragon Polychrome Architrave (金龙和玺彩画)
 *   - 1024px Carved Marble Cloud-Dragon & Phoenix Ramp Relief (祈谷坛上龙中凤下流云丹陛石雕)
 *   - 1024px Gilded Coffered Dragon Caisson Ceiling (祈年殿鎏金团龙藻井)
 *   - 512px Clerestory Diamond Lattice Windows (祈年殿明层三交六椀菱花槛窗)
 *   - 512px Green-Glazed Kiln Brickwork (绿琉璃燔柴炉砖砌), 81-Stud Vermilion Gates & Bilingual Plaques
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

function createGlazedTileMaps(THREE, anisotropy, {
  baseHex = '#17448c',
  darkHex = '#0a204a',
  hiHex = '#4b8ee8',
  grooveHex = '#041028',
  size = 1024,
  cols = 28,
  rows = 22,
  repeatX = 4,
  repeatY = 2.2,
  seed = 1420,
} = {}) {
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const rand = seededRandom(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#383838';
  rCtx.fillRect(0, 0, size, size);

  const colW = size / cols;
  const rowH = size / rows;

  for (let c = 0; c < cols; c++) {
    const x0 = c * colW;
    // Semi-cylindrical glazed barrel rib (筒瓦) + deep pan channel (板瓦)
    const grad = ctx.createLinearGradient(x0, 0, x0 + colW, 0);
    grad.addColorStop(0.0, grooveHex);
    grad.addColorStop(0.14, darkHex);
    grad.addColorStop(0.30, baseHex);
    grad.addColorStop(0.50, hiHex);
    grad.addColorStop(0.70, baseHex);
    grad.addColorStop(0.86, darkHex);
    grad.addColorStop(1.0, grooveHex);
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, colW, size);

    const bGrad = bCtx.createLinearGradient(x0, 0, x0 + colW, 0);
    bGrad.addColorStop(0.0, '#040404');
    bGrad.addColorStop(0.18, '#585858');
    bGrad.addColorStop(0.50, '#ffffff');
    bGrad.addColorStop(0.82, '#585858');
    bGrad.addColorStop(1.0, '#040404');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x0, 0, colW, size);

    for (let r = 0; r < rows; r++) {
      const shade = (rand() - 0.5) * 28;
      ctx.fillStyle = shade >= 0
        ? `rgba(160, 212, 255, ${Math.abs(shade) / 255})`
        : `rgba(4, 14, 42, ${Math.abs(shade) / 255})`;
      ctx.fillRect(x0, r * rowH, colW, rowH);

      const rv = Math.round(36 + rand() * 34);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x0 + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.fillStyle = 'rgba(3, 10, 32, 0.58)';
    ctx.fillRect(0, y, size, 4.5);
    ctx.fillStyle = 'rgba(170, 218, 255, 0.34)';
    ctx.fillRect(0, y + 4.5, size, 2.2);

    bCtx.fillStyle = '#060606';
    bCtx.fillRect(0, y, size, 4.5);
    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(0, y, size, 4.5);
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX, repeatY, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX, repeatY, anisotropy }),
    roughnessMap: finalizeTexture(THREE, roughCanvas, { isColor: false, repeatX, repeatY, anisotropy }),
  };
}

/**
 * Generates a crisp 2048px Circular Mound Altar (圜丘坛) concentric 9-multiple Ai-Ye-Qing
 * blue-grey fan-stone paving texture around the central Heavenly Heart Stone (天心石).
 */
function createHeavenHeartFloorMaps(THREE, anisotropy) {
  const size = 2048;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = seededRandom(1749);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.492;

  ctx.fillStyle = '#b4b7b2';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  const rings = 9;
  const centerR = maxR * 0.092;
  const ringStep = (maxR - centerR) / rings;

  for (let r = rings; r >= 1; r--) {
    const rOuter = centerR + r * ringStep;
    const rInner = centerR + (r - 1) * ringStep;
    const count = r * 9;
    const dAng = (Math.PI * 2) / count;

    for (let i = 0; i < count; i++) {
      const a0 = i * dAng;
      const a1 = (i + 1) * dAng;
      // Authentic Ai-Ye-Qing (mugwort blue-grey limestone) subtle stone-to-stone color variation
      const base = 170 + (rand() - 0.5) * 24;
      const R = Math.round(base - 4);
      const G = Math.round(base);
      const B = Math.round(base - 2);
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, a0, a1);
      ctx.arc(cx, cy, rInner, a1, a0, true);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(54, 58, 56, 0.56)';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      bCtx.strokeStyle = '#1d1d1d';
      bCtx.lineWidth = 4.2;
      bCtx.stroke();
    }

    // Emphasize the 3rd, 6th, and 9th concentric ceremonial ring joints
    if (r % 3 === 0) {
      ctx.strokeStyle = 'rgba(42, 46, 44, 0.65)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Central Heavenly Heart Stone (天心石 / 太极石)
  const heartGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, centerR);
  heartGrad.addColorStop(0, '#f3efe6');
  heartGrad.addColorStop(0.72, '#dfd9cd');
  heartGrad.addColorStop(1, '#c3beb2');
  ctx.fillStyle = heartGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, centerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c584f';
  ctx.lineWidth = 7;
  ctx.stroke();

  bCtx.fillStyle = '#e0e0e0';
  bCtx.beginPath();
  bCtx.arc(cx, cy, centerR, 0, Math.PI * 2);
  bCtx.fill();

  return {
    map: finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, clamp: true, anisotropy }),
  };
}

/**
 * Generates radial concentric stone paving for the 3-tier Qigu Altar circular terrace decks
 * (祈谷坛三层扇面青砖石台面).
 */
function createQiguAltarDeckMaps(THREE, anisotropy) {
  const size = 1024;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = seededRandom(1428);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.495;

  ctx.fillStyle = '#c5bfb3';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rings = 14;
  const ringStep = maxR / rings;
  for (let r = rings; r >= 1; r--) {
    const rOuter = r * ringStep;
    const rInner = (r - 1) * ringStep;
    const count = Math.max(12, r * 8);
    const dAng = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const a0 = i * dAng;
      const a1 = (i + 1) * dAng;
      const v = Math.round(188 + (rand() - 0.5) * 20);
      ctx.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, a0, a1);
      ctx.arc(cx, cy, rInner, a1, a0, true);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(84, 78, 68, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      bCtx.strokeStyle = '#2e2e2e';
      bCtx.lineWidth = 2.0;
      bCtx.stroke();
    }
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, clamp: true, anisotropy }),
  };
}

/**
 * Generates a rich 1024px Gilded Coffered Dragon Caisson Ceiling (祈年殿鎏金团龙藻井).
 */
function createCaissonCeilingTexture(THREE, anisotropy) {
  const size = 1024;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;

  ctx.fillStyle = '#102c4e';
  ctx.fillRect(0, 0, size, size);

  const rings = [488, 415, 336, 256, 178, 108, 52];
  const fills = ['#15443a', '#133258', '#6f1d17', '#17483d', '#15345c', '#82231b', '#e2b33d'];
  rings.forEach((rad, i) => {
    ctx.fillStyle = fills[i];
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2cc62';
    ctx.lineWidth = 8;
    ctx.stroke();
  });

  // 24 radial gilded ceiling ribs (象征二十四节气) + small lotus studs
  ctx.strokeStyle = '#e8be50';
  ctx.lineWidth = 4.5;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
    ctx.lineTo(cx + Math.cos(a) * 488, cy + Math.sin(a) * 488);
    ctx.stroke();

    ctx.fillStyle = '#f8dc82';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 296, cy + Math.sin(a) * 296, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Coiled gilded imperial dragon motif spiraling around the central jewel
  ctx.strokeStyle = '#f7d670';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let t = 0; t <= 40; t++) {
    const u = t / 40;
    const ang = u * Math.PI * 3.4;
    const rad = 64 + u * 105;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (t === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Central golden suspended pearl (轩辕镜)
  const pearl = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, 34);
  pearl.addColorStop(0, '#fff7c8');
  pearl.addColorStop(0.6, '#e6b742');
  pearl.addColorStop(1, '#8a5d10');
  ctx.fillStyle = pearl;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
}

/**
 * Generates golden-crimson imperial clerestory diamond lattice windows
 * for the 2nd & 3rd circular drums of the Hall of Prayer (祈年殿二、三层明层菱花槛窗).
 */
function createClerestoryLatticeTexture(THREE, anisotropy) {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep vermilion structural frame
  ctx.fillStyle = '#7b1e17';
  ctx.fillRect(0, 0, w, h);

  // Upper & lower gilded molding strips
  ctx.fillStyle = '#e2b546';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillRect(0, h - 14, w, 14);

  const panels = 8;
  const pw = w / panels;
  for (let i = 0; i < panels; i++) {
    const x0 = i * pw;
    // Deep recessed warm paper/gold lattice bay
    ctx.fillStyle = '#c8b288';
    ctx.fillRect(x0 + 16, 26, pw - 32, h - 52);
    ctx.strokeStyle = '#8b241c';
    ctx.lineWidth = 6;
    ctx.strokeRect(x0 + 16, 26, pw - 32, h - 52);

    // Fine crimson & gold diamond floral lattice (三交六椀菱花窗棂)
    const step = 22;
    ctx.strokeStyle = '#85221a';
    ctx.lineWidth = 2.5;
    for (let xx = x0 + 16; xx <= x0 + pw - 16; xx += step) {
      ctx.beginPath();
      ctx.moveTo(xx, 26);
      ctx.lineTo(xx, h - 26);
      ctx.stroke();
    }
    for (let yy = 26; yy <= h - 26; yy += step) {
      ctx.beginPath();
      ctx.moveTo(x0 + 16, yy);
      ctx.lineTo(x0 + pw - 16, yy);
      ctx.stroke();
    }

    ctx.strokeStyle = '#dca93a';
    ctx.lineWidth = 1.6;
    for (let yy = 26; yy < h - 26 - step; yy += step) {
      for (let xx = x0 + 16; xx < x0 + pw - 16 - step; xx += step) {
        ctx.beginPath();
        ctx.moveTo(xx + step * 0.5, yy + 2);
        ctx.lineTo(xx + step - 2, yy + step * 0.5);
        ctx.lineTo(xx + step * 0.5, yy + step - 2);
        ctx.lineTo(xx + 2, yy + step * 0.5);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 4, repeatY: 1, anisotropy });
}

function createGreenKilnBrickMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = seededRandom(1530);

  ctx.fillStyle = '#24593d';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  const rows = 16;
  const cols = 8;
  const rh = size / rows;
  const cw = size / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const d = Math.round((rand() - 0.5) * 26);
      ctx.fillStyle = `rgb(${Math.max(12, 36 + d)},${Math.max(30, 96 + d)},${Math.max(20, 62 + d)})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      bCtx.fillStyle = '#d4d4d4';
      bCtx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 3, repeatY: 2, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, repeatX: 3, repeatY: 2, anisotropy }),
  };
}

function createVermilionWallMaps(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const ctx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(1420);

  ctx.fillStyle = '#8b261f';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 6000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 6;
    ctx.fillStyle = rand() > 0.48
      ? `rgba(182, 62, 46, ${0.03 + rand() * 0.05})`
      : `rgba(72, 16, 13, ${0.04 + rand() * 0.06})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.round(115 + (rand() - 0.5) * 48);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const rows = 16;
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.fillStyle = 'rgba(48, 12, 10, 0.11)';
    ctx.fillRect(0, y, w, 1.5);
    bCtx.fillStyle = 'rgba(38, 38, 38, 0.28)';
    bCtx.fillRect(0, y, w, 1.5);
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX: 4, repeatY: 2, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX: 4, repeatY: 2, anisotropy }),
  };
}

function createMarbleMaps(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const ctx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(1421);

  ctx.fillStyle = '#eee9e0';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 85; i++) {
    const x0 = rand() * w;
    const y0 = rand() * h;
    ctx.strokeStyle = `rgba(174, 168, 156, ${0.10 + rand() * 0.13})`;
    ctx.lineWidth = 0.8 + rand() * 2.8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(
      x0 + (rand() - 0.5) * 140,
      y0 + (rand() - 0.5) * 100,
      x0 + (rand() - 0.5) * 180,
      y0 + (rand() - 0.5) * 120,
      x0 + (rand() - 0.5) * 220,
      y0 + (rand() - 0.5) * 140
    );
    ctx.stroke();
  }

  const rows = 8;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.fillStyle = 'rgba(112, 106, 94, 0.26)';
    ctx.fillRect(0, y, w, 2);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y, w, 2.4);
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX: 3, repeatY: 2, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX: 3, repeatY: 2, anisotropy }),
  };
}

function createDragonPhoenixRampMaps(THREE, anisotropy) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  ctx.fillStyle = '#efeae0';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, w, h);

  const drawBorder = (context, s1, s2) => {
    context.strokeStyle = s1;
    context.lineWidth = 18;
    context.strokeRect(20, 20, w - 40, h - 40);
    context.strokeStyle = s2;
    context.lineWidth = 6;
    context.strokeRect(42, 42, w - 84, h - 84);
  };
  drawBorder(ctx, '#cfc6b5', '#b5ab98');
  drawBorder(bCtx, '#d8d8d8', '#ffffff');

  const drawMotif = (context, cy, strokeCol, fillCol) => {
    context.strokeStyle = strokeCol;
    context.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const cx = w * 0.5 + side * (88 + (i % 3) * 30);
      const y = cy + (i - 2.5) * 42;
      context.beginPath();
      context.arc(cx, y, 22, 0, Math.PI * 1.65);
      context.stroke();
    }
    context.strokeStyle = fillCol;
    context.lineWidth = 26;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(w * 0.5 - 68, cy + 92);
    context.bezierCurveTo(w * 0.5 + 108, cy + 56, w * 0.5 - 108, cy - 26, w * 0.5 + 58, cy - 86);
    context.stroke();
    context.strokeStyle = strokeCol;
    context.lineWidth = 4.5;
    context.stroke();
    context.fillStyle = fillCol;
    context.beginPath();
    context.arc(w * 0.5, cy - 118, 17, 0, Math.PI * 2);
    context.fill();
  };

  drawMotif(ctx, 210, '#afa593', '#faf7ef');
  drawMotif(ctx, 515, '#afa593', '#faf7ef');
  drawMotif(ctx, 810, '#afa593', '#faf7ef');
  drawMotif(bCtx, 210, '#969696', '#ffffff');
  drawMotif(bCtx, 515, '#969696', '#ffffff');
  drawMotif(bCtx, 810, '#969696', '#ffffff');

  return {
    map: finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, clamp: true, anisotropy }),
  };
}

function createHexiFriezeTexture(THREE, anisotropy) {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#133560';
  ctx.fillRect(0, 0, w, 114);
  ctx.fillStyle = '#185443';
  ctx.fillRect(0, 114, w, 108);
  ctx.fillStyle = '#7e221b';
  ctx.fillRect(0, 222, w, 34);

  ctx.fillStyle = '#e8bd4c';
  ctx.fillRect(0, 4, w, 5);
  ctx.fillRect(0, 110, w, 6);
  ctx.fillRect(0, 218, w, 5);

  const bays = 4;
  const bw = w / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bw;
    const cx = x0 + bw * 0.5;
    for (const edgeX of [x0 + 14, x0 + bw - 42]) {
      ctx.fillStyle = '#2d7a64';
      ctx.fillRect(edgeX, 16, 28, 86);
      ctx.fillStyle = '#60baa2';
      ctx.fillRect(edgeX + 5, 22, 18, 74);
      ctx.strokeStyle = '#eec862';
      ctx.lineWidth = 3;
      ctx.strokeRect(edgeX, 16, 28, 86);

      ctx.fillStyle = '#225285';
      ctx.fillRect(edgeX, 124, 28, 84);
      ctx.fillStyle = '#6298cc';
      ctx.fillRect(edgeX + 5, 130, 18, 72);
      ctx.strokeRect(edgeX, 124, 28, 84);
    }

    ctx.strokeStyle = '#f0ca66';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(x0 + 50, 18, bw - 100, 82);
    ctx.strokeRect(x0 + 56, 126, bw - 112, 80);

    ctx.strokeStyle = '#e8bc48';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0 + 64, 62);
    ctx.bezierCurveTo(x0 + 96, 26, cx - 24, 88, cx - 10, 56);
    ctx.moveTo(x0 + bw - 64, 62);
    ctx.bezierCurveTo(x0 + bw - 96, 26, cx + 24, 88, cx + 10, 56);
    ctx.stroke();

    ctx.fillStyle = '#f7d878';
    ctx.beginPath();
    ctx.arc(cx, 58, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 6, repeatY: 1, anisotropy });
}

function createLatticeDoorTexture(THREE, anisotropy) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#7a1f19';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#d3c09a';
  ctx.fillRect(16, 16, w - 32, 118);
  ctx.strokeStyle = '#82231b';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, w - 32, 118);

  const leaves = 4;
  const margin = 12;
  const leafW = (w - margin * (leaves + 1)) / leaves;
  const doorTop = 154;
  const gridH = 520;

  for (let i = 0; i < leaves; i++) {
    const x = margin + i * (leafW + margin);
    ctx.fillStyle = '#d5c39e';
    ctx.fillRect(x, doorTop, leafW, gridH);
    ctx.strokeStyle = '#87241c';
    ctx.lineWidth = 6;
    ctx.strokeRect(x, doorTop, leafW, gridH);

    const cell = 26;
    ctx.lineWidth = 2.4;
    for (let yy = doorTop; yy <= doorTop + gridH; yy += cell) {
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + leafW, yy);
      ctx.stroke();
    }
    for (let xx = x; xx <= x + leafW; xx += cell) {
      ctx.beginPath();
      ctx.moveTo(xx, doorTop);
      ctx.lineTo(xx, doorTop + gridH);
      ctx.stroke();
    }

    ctx.strokeStyle = '#cfa13d';
    ctx.lineWidth = 1.6;
    for (let yy = doorTop; yy < doorTop + gridH - cell; yy += cell) {
      for (let xx = x; xx < x + leafW - cell; xx += cell) {
        ctx.beginPath();
        ctx.moveTo(xx + cell * 0.5, yy + 2);
        ctx.lineTo(xx + cell - 2, yy + cell * 0.5);
        ctx.lineTo(xx + cell * 0.5, yy + cell - 2);
        ctx.lineTo(xx + 2, yy + cell * 0.5);
        ctx.closePath();
        ctx.stroke();
      }
    }

    const skirtY = doorTop + gridH + 18;
    const skirtH = h - skirtY - 22;
    ctx.fillStyle = '#621813';
    ctx.fillRect(x, skirtY, leafW, skirtH);
    ctx.strokeStyle = '#d9ab43';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 8, skirtY + 8, leafW - 16, skirtH - 16);
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 4, repeatY: 1, anisotropy });
}

function createPalaceGateDoorTexture(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#731a15';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#240806';
  ctx.fillRect(w * 0.5 - 3, 0, 6, h);

  for (const leaf of [0, 1]) {
    const lx0 = leaf === 0 ? 22 : w * 0.5 + 22;
    const leafW = w * 0.5 - 44;
    const dx = leafW / 8;
    const dy = (h - 140) / 8;

    for (let r = 0; r < 9; r++) {
      for (let col = 0; col < 9; col++) {
        const cx = lx0 + col * dx;
        const cy = 44 + r * dy;
        const grad = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 8);
        grad.addColorStop(0, '#fff0a8');
        grad.addColorStop(0.55, '#d6a234');
        grad.addColorStop(1, '#6f4c0c');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 7.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const kx = leaf === 0 ? w * 0.5 - 44 : w * 0.5 + 44;
    const ky = h - 72;
    ctx.fillStyle = '#d4a135';
    ctx.beginPath();
    ctx.arc(kx, ky - 14, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2cc6c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(kx, ky + 10, 18, 0, Math.PI * 2);
    ctx.stroke();
  }

  return finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
}

function createCourtyardPavingMaps(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const ctx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(1422);

  ctx.fillStyle = '#a8a296';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 16;
  const cw = w / cols;
  const rh = h / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      const y = r * rh;
      const delta = Math.round((rand() - 0.5) * 18);
      const R = Math.min(255, Math.max(0, 166 + delta));
      const G = Math.min(255, Math.max(0, 160 + delta));
      const B = Math.min(255, Math.max(0, 148 + delta));
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
      const bv = Math.round(142 + (rand() - 0.5) * 20);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX: 28, repeatY: 36, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX: 28, repeatY: 36, anisotropy }),
  };
}

export function createImperialPlaqueMaterial(THREE, titleZh, anisotropy = 4) {
  const w = 256;
  const h = 320;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d4a334';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0f284a';
  ctx.fillRect(16, 16, w - 32, h - 32);
  ctx.strokeStyle = '#f0ca62';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = '#f5d26a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(titleZh || '祈年殿');
  const fontSize = chars.length <= 2 ? 64 : 52;
  ctx.font = `600 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif`;

  const startY = chars.length <= 2 ? 115 : 88;
  const stepY = chars.length <= 2 ? 92 : 72;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, w * 0.62, startY + idx * stepY);
  });

  ctx.strokeStyle = '#e5be54';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.30, 66);
  ctx.lineTo(w * 0.30, h - 66);
  ctx.stroke();
  for (let y = 78; y < h - 78; y += 22) {
    ctx.beginPath();
    ctx.moveTo(w * 0.30, y);
    ctx.lineTo(w * 0.22 - ((y % 44) ? 6 : 0), y + 8);
    ctx.moveTo(w * 0.30, y + 6);
    ctx.lineTo(w * 0.38, y + 12);
    ctx.stroke();
  }

  const tex = finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
  return new THREE.MeshStandardMaterial({
    name: `tt_plaque_${titleZh}`,
    color: 0xffffff,
    map: tex,
    roughness: 0.30,
    metalness: 0.34,
  });
}

export function createTempleOfHeavenMaterials(THREE, renderer) {
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
    : 4;

  const blueRoofMaps = createGlazedTileMaps(THREE, maxAniso, {
    baseHex: '#184792',
    darkHex: '#0b2250',
    hiHex: '#4b8ee8',
    grooveHex: '#05122b',
    size: 1024,
    cols: 28,
    rows: 22,
    repeatX: 4,
    repeatY: 2.2,
    seed: 1420,
  });

  const blueCircularMaps = createGlazedTileMaps(THREE, maxAniso, {
    baseHex: '#184792',
    darkHex: '#0b2250',
    hiHex: '#4f92ec',
    grooveHex: '#05122b',
    size: 1024,
    cols: 32,
    rows: 22,
    repeatX: 6,
    repeatY: 1.8,
    seed: 1425,
  });

  const greenRoofMaps = createGlazedTileMaps(THREE, maxAniso, {
    baseHex: '#2e694b',
    darkHex: '#183d2a',
    hiHex: '#549672',
    grooveHex: '#0e261a',
    size: 512,
    cols: 16,
    rows: 16,
    repeatX: 4,
    repeatY: 2,
    seed: 1430,
  });

  const vermilionMaps = createVermilionWallMaps(THREE, maxAniso);
  const marbleMaps = createMarbleMaps(THREE, maxAniso);
  const heavenHeartMaps = createHeavenHeartFloorMaps(THREE, maxAniso);
  const qiguDeckMaps = createQiguAltarDeckMaps(THREE, maxAniso);
  const dragonRampMaps = createDragonPhoenixRampMaps(THREE, maxAniso);
  const caissonMap = createCaissonCeilingTexture(THREE, maxAniso);
  const clerestoryMap = createClerestoryLatticeTexture(THREE, maxAniso);
  const greenBrickMaps = createGreenKilnBrickMaps(THREE, maxAniso);
  const hexiMap = createHexiFriezeTexture(THREE, maxAniso);
  const doorMap = createLatticeDoorTexture(THREE, maxAniso);
  const gateDoorMap = createPalaceGateDoorTexture(THREE, maxAniso);
  const pavingMaps = createCourtyardPavingMaps(THREE, maxAniso);

  const botanical = createSharedBotanicalMaterials(THREE, renderer);
  const plaqueCache = new Map();

  const materials = {
    ...botanical.materials,
    blueTile: new THREE.MeshStandardMaterial({
      name: 'tt_cobalt_blue_tile',
      color: 0xffffff,
      map: blueRoofMaps.map,
      bumpMap: blueRoofMaps.bumpMap,
      bumpScale: 0.38,
      roughnessMap: blueRoofMaps.roughnessMap,
      roughness: 0.24,
      metalness: 0.20,
      envMapIntensity: 1.4,
    }),

    blueCircularTile: new THREE.MeshStandardMaterial({
      name: 'tt_cobalt_circular_tile',
      color: 0xffffff,
      map: blueCircularMaps.map,
      bumpMap: blueCircularMaps.bumpMap,
      bumpScale: 0.42,
      roughnessMap: blueCircularMaps.roughnessMap,
      roughness: 0.22,
      metalness: 0.22,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
    }),

    blueRidge: new THREE.MeshStandardMaterial({
      name: 'tt_cobalt_blue_ridge',
      color: 0x255eb5,
      roughness: 0.18,
      metalness: 0.28,
      envMapIntensity: 1.42,
    }),

    greenTile: new THREE.MeshStandardMaterial({
      name: 'tt_green_glazed_tile',
      color: 0xffffff,
      map: greenRoofMaps.map,
      bumpMap: greenRoofMaps.bumpMap,
      bumpScale: 0.28,
      roughness: 0.28,
      metalness: 0.14,
      envMapIntensity: 1.15,
    }),

    greenKilnBrick: new THREE.MeshStandardMaterial({
      name: 'tt_green_kiln_brick',
      color: 0xffffff,
      map: greenBrickMaps.map,
      bumpMap: greenBrickMaps.bumpMap,
      bumpScale: 0.24,
      roughness: 0.30,
      metalness: 0.14,
      envMapIntensity: 1.2,
    }),

    goldTile: new THREE.MeshStandardMaterial({
      name: 'tt_gold_tile_accent',
      color: 0xdca732,
      roughness: 0.26,
      metalness: 0.26,
      envMapIntensity: 1.3,
    }),

    goldRidge: new THREE.MeshStandardMaterial({
      name: 'tt_gold_ridge',
      color: 0xe8b842,
      roughness: 0.22,
      metalness: 0.38,
      envMapIntensity: 1.42,
    }),

    vermilionWall: new THREE.MeshStandardMaterial({
      name: 'tt_vermilion_wall',
      color: 0xffffff,
      map: vermilionMaps.map,
      bumpMap: vermilionMaps.bumpMap,
      bumpScale: 0.14,
      roughness: 0.76,
      metalness: 0.04,
    }),

    lacquerColumn: new THREE.MeshStandardMaterial({
      name: 'tt_lacquer_column',
      color: 0x912219,
      roughness: 0.28,
      metalness: 0.10,
      envMapIntensity: 0.95,
    }),

    gildedColumn: new THREE.MeshStandardMaterial({
      name: 'tt_dragon_well_gilded_column',
      color: 0xe2b444,
      roughness: 0.24,
      metalness: 0.82,
      envMapIntensity: 1.4,
    }),

    hexiFrieze: new THREE.MeshStandardMaterial({
      name: 'tt_hexi_frieze',
      color: 0xffffff,
      map: hexiMap,
      roughness: 0.44,
      metalness: 0.18,
    }),

    clerestoryLattice: new THREE.MeshStandardMaterial({
      name: 'tt_clerestory_lattice',
      color: 0xffffff,
      map: clerestoryMap,
      roughness: 0.46,
      metalness: 0.12,
    }),

    caissonCeiling: new THREE.MeshStandardMaterial({
      name: 'tt_caisson_ceiling',
      color: 0xffffff,
      map: caissonMap,
      roughness: 0.38,
      metalness: 0.32,
      side: THREE.DoubleSide,
    }),

    dougongBlueGreen: new THREE.MeshStandardMaterial({
      name: 'tt_dougong_blue_green',
      color: 0x1b545a,
      roughness: 0.52,
      metalness: 0.10,
    }),

    rafterWood: new THREE.MeshStandardMaterial({
      name: 'tt_rafter_wood',
      color: 0x6f281c,
      roughness: 0.58,
      metalness: 0.06,
    }),

    latticeDoor: new THREE.MeshStandardMaterial({
      name: 'tt_lattice_door',
      color: 0xffffff,
      map: doorMap,
      roughness: 0.50,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),

    palaceGateDoor: new THREE.MeshStandardMaterial({
      name: 'tt_palace_gate_door',
      color: 0xffffff,
      map: gateDoorMap,
      roughness: 0.38,
      metalness: 0.22,
    }),

    whiteMarble: new THREE.MeshStandardMaterial({
      name: 'tt_white_marble',
      color: 0xffffff,
      map: marbleMaps.map,
      bumpMap: marbleMaps.bumpMap,
      bumpScale: 0.12,
      roughness: 0.50,
      metalness: 0.03,
    }),

    marbleRelief: new THREE.MeshStandardMaterial({
      name: 'tt_marble_relief',
      color: 0xf4efe6,
      map: marbleMaps.map,
      bumpMap: marbleMaps.bumpMap,
      bumpScale: 0.20,
      roughness: 0.44,
      metalness: 0.04,
    }),

    heavenHeartFloor: new THREE.MeshStandardMaterial({
      name: 'tt_heaven_heart_floor',
      color: 0xffffff,
      map: heavenHeartMaps.map,
      bumpMap: heavenHeartMaps.bumpMap,
      bumpScale: 0.16,
      roughness: 0.54,
      metalness: 0.03,
    }),

    qiguAltarDeck: new THREE.MeshStandardMaterial({
      name: 'tt_qigu_altar_deck',
      color: 0xffffff,
      map: qiguDeckMaps.map,
      bumpMap: qiguDeckMaps.bumpMap,
      bumpScale: 0.12,
      roughness: 0.62,
      metalness: 0.02,
    }),

    dragonRampRelief: new THREE.MeshStandardMaterial({
      name: 'tt_dragon_phoenix_ramp',
      color: 0xffffff,
      map: dragonRampMaps.map,
      bumpMap: dragonRampMaps.bumpMap,
      bumpScale: 0.30,
      roughness: 0.42,
      metalness: 0.04,
    }),

    courtyardPaving: new THREE.MeshStandardMaterial({
      name: 'tt_courtyard_paving',
      color: 0xffffff,
      map: pavingMaps.map,
      bumpMap: pavingMaps.bumpMap,
      bumpScale: 0.09,
      roughness: 0.85,
      metalness: 0.02,
    }),

    imperialWalkway: new THREE.MeshStandardMaterial({
      name: 'tt_imperial_walkway',
      color: 0xe0dad0,
      map: marbleMaps.map,
      roughness: 0.58,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),

    danbiBrick: new THREE.MeshStandardMaterial({
      name: 'tt_danbi_brick',
      color: 0x9b968c,
      map: pavingMaps.map,
      roughness: 0.84,
      metalness: 0.02,
    }),

    gildedBronze: new THREE.MeshStandardMaterial({
      name: 'tt_gilded_bronze',
      color: 0xe4b442,
      roughness: 0.20,
      metalness: 0.92,
      envMapIntensity: 1.5,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      name: 'tt_aged_bronze',
      color: 0x4b4335,
      roughness: 0.36,
      metalness: 0.80,
      envMapIntensity: 1.15,
    }),

    darkTimber: new THREE.MeshStandardMaterial({
      name: 'tt_dark_timber',
      color: 0x261c16,
      roughness: 0.82,
      metalness: 0.04,
    }),

    stoneBase: new THREE.MeshStandardMaterial({
      name: 'tt_stone_base',
      color: 0x8f8a80,
      roughness: 0.82,
      metalness: 0.03,
    }),

    cypressFoliage: new THREE.MeshStandardMaterial({
      name: 'tt_cypress_foliage',
      color: 0x334e35,
      roughness: 0.88,
      metalness: 0.0,
    }),

    bark: new THREE.MeshStandardMaterial({
      name: 'tt_bark',
      color: 0x56473a,
      roughness: 0.92,
      metalness: 0.0,
    }),

    parkGrass: new THREE.MeshStandardMaterial({
      name: 'tt_park_grass',
      color: 0x707b5d,
      roughness: 0.94,
      metalness: 0.0,
    }),

    earthGround: new THREE.MeshStandardMaterial({
      name: 'tt_earth_ground',
      color: 0xb6b0a2,
      roughness: 0.94,
      metalness: 0.0,
    }),

    lanternPaper: new THREE.MeshStandardMaterial({
      name: 'tt_lantern_paper',
      color: 0xf7da9e,
      roughness: 0.42,
      metalness: 0.0,
    }),

    getPlaque(titleZh) {
      if (!plaqueCache.has(titleZh)) {
        plaqueCache.set(titleZh, createImperialPlaqueMaterial(THREE, titleZh, maxAniso));
      }
      return plaqueCache.get(titleZh);
    },
  };

  return {
    materials,
    dispose() {
      Object.values(materials).forEach((m) => {
        if (!m || typeof m === 'function') return;
        m.map?.dispose?.();
        m.bumpMap?.dispose?.();
        m.roughnessMap?.dispose?.();
        m.dispose?.();
      });
      plaqueCache.forEach((m) => {
        m.map?.dispose?.();
        m.dispose?.();
      });
      plaqueCache.clear();
      botanical.dispose();
    },
  };
}
