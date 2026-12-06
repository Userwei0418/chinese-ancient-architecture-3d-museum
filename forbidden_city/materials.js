/**
 * Forbidden City (紫禁城 · 1406–1420) High-Definition Procedural PBR Material Bank
 *
 * 100% procedural CanvasTexture & PBR materials (zero external assets / zero 404s):
 *   - 1024px Imperial Yellow Glazed Cylindrical Tiles (黄琉璃瓦) with crisp fluted bump & specular sheen
 *   - 1024px Hexi Polychrome Architrave & Dougong Frieze (和玺彩画: 青绿退晕、金龙藻饰)
 *   - 1024px Carved Fangshan Marble Cloud-Dragon Relief (丹陛云龙海水江崖大石雕)
 *   - 512px Nail-Studded Imperial Vermilion Gate Doors (九路九行八十一颗鎏金门钉朱门)
 *   - 512px Three-Intersection Six-Diamond Lattice Doors (三交六椀菱花隔扇门)
 *   - Authentic Blue-Ground Gold-Calligraphy Imperial Hall Plaques (御笔匾额生成器)
 *   - Battered Palace Fortress Brickwork, White Fangshan Marble, Imperial Flagstones,
 *     Gilded Bronze, Patinated Bronze, Golden Water River & Ancient Cypress Foliage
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
  baseHex = '#d59a20',
  darkHex = '#8c5c08',
  hiHex = '#f5d264',
  grooveHex = '#593704',
  size = 1024,
  cols = 24,
  rows = 20,
} = {}) {
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const rand = seededRandom(1420);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#484848';
  rCtx.fillRect(0, 0, size, size);

  const colW = size / cols;
  const rowH = size / rows;

  for (let c = 0; c < cols; c++) {
    const x0 = c * colW;
    // Semi-cylindrical rib (筒瓦) + concave pan (板瓦)
    const grad = ctx.createLinearGradient(x0, 0, x0 + colW, 0);
    grad.addColorStop(0.0, grooveHex);
    grad.addColorStop(0.12, darkHex);
    grad.addColorStop(0.32, baseHex);
    grad.addColorStop(0.50, hiHex);
    grad.addColorStop(0.68, baseHex);
    grad.addColorStop(0.88, darkHex);
    grad.addColorStop(1.0, grooveHex);
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, colW, size);

    const bGrad = bCtx.createLinearGradient(x0, 0, x0 + colW, 0);
    bGrad.addColorStop(0.0, '#0a0a0a');
    bGrad.addColorStop(0.18, '#666666');
    bGrad.addColorStop(0.50, '#ffffff');
    bGrad.addColorStop(0.82, '#666666');
    bGrad.addColorStop(1.0, '#0a0a0a');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x0, 0, colW, size);

    // Subtle tile-by-tile kiln firing variation
    for (let r = 0; r < rows; r++) {
      const shade = (rand() - 0.5) * 26;
      ctx.fillStyle = shade >= 0
        ? `rgba(255, 246, 204, ${Math.abs(shade) / 255})`
        : `rgba(68, 36, 4, ${Math.abs(shade) / 255})`;
      ctx.fillRect(x0, r * rowH, colW, rowH);

      const rv = Math.round(52 + rand() * 38);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x0 + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }

  // Horizontal overlapping tile joints with cast lip shadow & glazed rim highlight
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.fillStyle = 'rgba(54, 30, 4, 0.45)';
    ctx.fillRect(0, y, size, 4);
    ctx.fillStyle = 'rgba(255, 244, 188, 0.34)';
    ctx.fillRect(0, y + 4, size, 2.2);

    bCtx.fillStyle = '#080808';
    bCtx.fillRect(0, y, size, 4);
    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(0, y, size, 4);
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX: 4, repeatY: 2.5, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX: 4, repeatY: 2.5, anisotropy }),
    roughnessMap: finalizeTexture(THREE, roughCanvas, { isColor: false, repeatX: 4, repeatY: 2.5, anisotropy }),
  };
}

function createVermilionWallMaps(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const ctx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(1406);

  ctx.fillStyle = '#8a2720';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Fine mineral cinnabar plaster grain & subtle aged lime-wash clouds
  for (let i = 0; i < 6000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 6.5;
    const bright = rand() > 0.48;
    ctx.fillStyle = bright
      ? `rgba(182, 64, 48, ${0.03 + rand() * 0.055})`
      : `rgba(74, 16, 13, ${0.04 + rand() * 0.065})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.round(112 + (rand() - 0.5) * 52);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Subtle horizontal brick courses ghosting beneath mineral plaster
  const rows = 16;
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.fillStyle = 'rgba(48, 12, 10, 0.11)';
    ctx.fillRect(0, y, w, 1.5);
    bCtx.fillStyle = 'rgba(38, 38, 38, 0.3)';
    bCtx.fillRect(0, y, w, 1.5);

    const cols = 8;
    const cw = w / cols;
    const off = (r % 2) * (cw * 0.5);
    for (let c = 0; c <= cols; c++) {
      const x = (c * cw + off) % w;
      ctx.fillStyle = 'rgba(48, 12, 10, 0.06)';
      ctx.fillRect(x, y, 1.2, rh);
    }
  }

  // Base damp-earth darkening & subtle eave top shadow
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.0, 'rgba(30, 8, 6, 0.18)');
  g.addColorStop(0.12, 'rgba(0, 0, 0, 0)');
  g.addColorStop(0.84, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1.0, 'rgba(28, 10, 8, 0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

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
  const rand = seededRandom(1417);

  ctx.fillStyle = '#e9e4da';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, w, h);

  // Subtle crystalline Fangshan marble mineral veins
  for (let i = 0; i < 85; i++) {
    const x0 = rand() * w;
    const y0 = rand() * h;
    ctx.strokeStyle = `rgba(176, 168, 154, ${0.10 + rand() * 0.14})`;
    ctx.lineWidth = 0.8 + rand() * 3.0;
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

  // Carved Sumeru ashlar joints with subtle bevel highlight
  const rows = 8;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.fillStyle = 'rgba(112, 104, 92, 0.28)';
    ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(255, 255, 250, 0.35)';
    ctx.fillRect(0, y + 2, w, 1.2);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y, w, 2.5);

    const cols = 4;
    const offset = (r % 2) * (w / cols / 2);
    for (let c = 0; c <= cols; c++) {
      const x = (c * (w / cols) + offset) % w;
      ctx.fillStyle = 'rgba(112, 104, 92, 0.22)';
      ctx.fillRect(x, y, 1.8, rowH);
      bCtx.fillRect(x, y, 2.2, rowH);
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX: 3, repeatY: 2, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX: 3, repeatY: 2, anisotropy }),
  };
}

/**
 * Generates a high-detail carved white marble Cloud-Dragon Bas-Relief (丹陛云龙御路石雕)
 * for the central imperial marble ramps of Taihedian, Baohedian, Taihemen, and Qianqinggong.
 */
function createDragonRampReliefMaps(THREE, anisotropy) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  ctx.fillStyle = '#ece7dc';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, w, h);

  // Ornate double scroll border frame (卷草边饰)
  const drawBorder = (context, strokeA, strokeB) => {
    context.strokeStyle = strokeA;
    context.lineWidth = 18;
    context.strokeRect(20, 20, w - 40, h - 40);
    context.strokeStyle = strokeB;
    context.lineWidth = 6;
    context.strokeRect(42, 42, w - 84, h - 84);
  };
  drawBorder(ctx, '#cfc6b5', '#b5ab98');
  drawBorder(bCtx, '#d8d8d8', '#ffffff');

  // Bottom: Sea Waves & Mountain Cliffs (海水江崖)
  const drawWaves = (context, col, hi) => {
    context.strokeStyle = col;
    context.lineWidth = 5;
    for (let row = 0; row < 4; row++) {
      const y = h - 76 - row * 28;
      for (let x = 56; x < w - 56; x += 48) {
        context.beginPath();
        context.arc(x + 24, y, 24, Math.PI, 0);
        context.stroke();
        context.beginPath();
        context.arc(x + 24, y, 14, Math.PI, 0);
        context.stroke();
      }
    }
    // Central sacred mountain peak (寿山)
    context.fillStyle = hi;
    context.beginPath();
    context.moveTo(w * 0.5 - 65, h - 60);
    context.lineTo(w * 0.5, h - 220);
    context.lineTo(w * 0.5 + 65, h - 60);
    context.closePath();
    context.fill();
  };
  drawWaves(ctx, '#b9af9d', '#dfd8c8');
  drawWaves(bCtx, '#d0d0d0', '#ededed');

  // Coiling Imperial Dragons & Auspicious Cloud Scrolls (盘龙祥云浮雕)
  const drawDragonMotif = (context, centerY, strokeCol, fillCol) => {
    // Swirling auspicious cloud scrolls
    context.strokeStyle = strokeCol;
    context.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const cx = w * 0.5 + side * (90 + (i % 3) * 32);
      const cy = centerY + (i - 2.5) * 44;
      context.beginPath();
      context.arc(cx, cy, 24, 0, Math.PI * 1.65);
      context.stroke();
      context.beginPath();
      context.arc(cx - side * 14, cy + 12, 15, 0, Math.PI * 1.45);
      context.stroke();
    }

    // Serpentine dragon body S-curve
    context.strokeStyle = fillCol;
    context.lineWidth = 26;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(w * 0.5 - 70, centerY + 95);
    context.bezierCurveTo(w * 0.5 + 110, centerY + 60, w * 0.5 - 110, centerY - 25, w * 0.5 + 60, centerY - 88);
    context.stroke();

    // Fine carved dragon scales & spine line
    context.strokeStyle = strokeCol;
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(w * 0.5 - 70, centerY + 95);
    context.bezierCurveTo(w * 0.5 + 110, centerY + 60, w * 0.5 - 110, centerY - 25, w * 0.5 + 60, centerY - 88);
    context.stroke();

    // Flaming Pearl (火珠)
    context.fillStyle = fillCol;
    context.beginPath();
    context.arc(w * 0.5, centerY - 122, 18, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = strokeCol;
    context.lineWidth = 3;
    context.stroke();
  };

  drawDragonMotif(ctx, 250, '#afa593', '#f7f3ea');
  drawDragonMotif(ctx, 560, '#afa593', '#f7f3ea');
  drawDragonMotif(bCtx, 250, '#9a9a9a', '#ffffff');
  drawDragonMotif(bCtx, 560, '#9a9a9a', '#ffffff');

  return {
    map: finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, clamp: true, anisotropy }),
  };
}

function createHexiFriezeTexture(THREE, anisotropy) {
  // 1024x256 High-Definition Imperial Golden-Dragon Hexi Polychrome (金龙和玺彩画)
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Upper Architrave Band: Deep Imperial Lapis Blue (青地)
  ctx.fillStyle = '#153658';
  ctx.fillRect(0, 0, w, 114);

  // Lower Architrave Band: Malachite Mineral Green (绿地)
  ctx.fillStyle = '#195443';
  ctx.fillRect(0, 114, w, 108);

  // Vermilion soffit edge & gilded fillet moldings
  ctx.fillStyle = '#7e221b';
  ctx.fillRect(0, 222, w, 34);

  // Crisp gold filigree divider lines (沥粉贴金线)
  ctx.fillStyle = '#e2b64a';
  ctx.fillRect(0, 4, w, 5);
  ctx.fillRect(0, 110, w, 6);
  ctx.fillRect(0, 218, w, 5);

  const bays = 4;
  const bw = w / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bw;
    const cx = x0 + bw * 0.5;

    // Bracket-head decorative medallions (箍头与藻头退晕)
    for (const edgeX of [x0 + 14, x0 + bw - 42]) {
      ctx.fillStyle = '#2d7a64';
      ctx.fillRect(edgeX, 16, 28, 86);
      ctx.fillStyle = '#5eb6a0';
      ctx.fillRect(edgeX + 5, 22, 18, 74);
      ctx.strokeStyle = '#eac25c';
      ctx.lineWidth = 3;
      ctx.strokeRect(edgeX, 16, 28, 86);

      ctx.fillStyle = '#235280';
      ctx.fillRect(edgeX, 124, 28, 84);
      ctx.fillStyle = '#6096c4';
      ctx.fillRect(edgeX + 5, 130, 18, 72);
      ctx.strokeRect(edgeX, 124, 28, 84);
    }

    // Central Fangxin panel (枋心金龙纹框)
    ctx.strokeStyle = '#eec862';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(x0 + 50, 18, bw - 100, 82);
    ctx.strokeRect(x0 + 56, 126, bw - 112, 80);

    // Gilded facing dragon / lotus scrollwork inside upper panel
    ctx.strokeStyle = '#e5b844';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0 + 64, 62);
    ctx.bezierCurveTo(x0 + 96, 26, cx - 24, 88, cx - 10, 56);
    ctx.moveTo(x0 + bw - 64, 62);
    ctx.bezierCurveTo(x0 + bw - 96, 26, cx + 24, 88, cx + 10, 56);
    ctx.stroke();

    // Central golden flaming pearl (金火珠)
    ctx.fillStyle = '#f4d474';
    ctx.beginPath();
    ctx.arc(cx, 58, 10, 0, Math.PI * 2);
    ctx.fill();

    // Lower panel gold cloud-scroll & turquoise gradient highlights
    ctx.fillStyle = '#4ea68e';
    ctx.fillRect(x0 + 64, 134, bw - 128, 8);
    ctx.strokeStyle = '#e5b844';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 + 70, 174);
    ctx.quadraticCurveTo(cx, 146, x0 + bw - 70, 174);
    ctx.quadraticCurveTo(cx, 198, x0 + 70, 174);
    ctx.stroke();
    ctx.fillStyle = '#f2ce68';
    ctx.beginPath();
    ctx.arc(cx, 172, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 5, repeatY: 1, anisotropy });
}

function createLatticeDoorTexture(THREE, anisotropy) {
  // 512x1024 Three-Intersection Six-Diamond Imperial Lattice Doors (三交六椀菱花隔扇门)
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep vermilion door surround
  ctx.fillStyle = '#791f19';
  ctx.fillRect(0, 0, w, h);

  // Upper Transom Lattice Band (横披窗)
  ctx.fillStyle = '#d1be99';
  ctx.fillRect(16, 16, w - 32, 118);
  ctx.strokeStyle = '#82231b';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, w - 32, 118);
  for (let x = 16; x <= w - 16; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, 134);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(16, 75);
  ctx.lineTo(w - 16, 75);
  ctx.stroke();

  // Four Folding Door Leaves (四扇隔扇门)
  const leaves = 4;
  const margin = 12;
  const leafW = (w - margin * (leaves + 1)) / leaves;
  const doorTop = 154;
  const gridH = 520;

  for (let i = 0; i < leaves; i++) {
    const x = margin + i * (leafW + margin);

    // Warm sunlit translucent mulberry paper behind lattice
    ctx.fillStyle = '#d3c19c';
    ctx.fillRect(x, doorTop, leafW, gridH);

    // Crimson outer leaf stile & rail
    ctx.strokeStyle = '#87241c';
    ctx.lineWidth = 6;
    ctx.strokeRect(x, doorTop, leafW, gridH);

    // Intricate diagonal + orthogonal lattice (菱花棂条)
    const cell = 26;
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#87241c';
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

    // Gold diamond floral nodes (三交六椀菱花)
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

    // Mid-waist carved panel (绦环板) with gilt border
    const waistY = doorTop + gridH + 14;
    ctx.fillStyle = '#651914';
    ctx.fillRect(x, waistY, leafW, 64);
    ctx.strokeStyle = '#d9ab43';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 7, waistY + 7, leafW - 14, 50);

    // Lower lacquered skirt panel (裙板) with gilt double cartouche
    const skirtY = waistY + 78;
    const skirtH = h - skirtY - 22;
    ctx.fillStyle = '#621813';
    ctx.fillRect(x, skirtY, leafW, skirtH);
    ctx.strokeStyle = '#d9ab43';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 8, skirtY + 8, leafW - 16, skirtH - 16);
    ctx.strokeStyle = '#b98b2c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 15, skirtY + 15, leafW - 30, skirtH - 30);
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 4, repeatY: 1, anisotropy });
}

/**
 * Generates an authentic Imperial Vermilion Fortress Gate Door with 9x9 = 81 Gilded Door Studs
 * (宫门九路九行八十一颗鎏金门钉与兽首铺首衔环) for Meridian Gate & Shenwumen.
 */
function createPalaceGateDoorTexture(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep imperial crimson lacquered double gate leaves
  ctx.fillStyle = '#731a15';
  ctx.fillRect(0, 0, w, h);

  // Center vertical door seam
  ctx.fillStyle = '#240806';
  ctx.fillRect(w * 0.5 - 3, 0, 6, h);

  // Draw 9x9 gilded brass door studs (81 studs per leaf — strictly exclusive to the Emperor)
  for (const leaf of [0, 1]) {
    const lx0 = leaf === 0 ? 22 : w * 0.5 + 22;
    const leafW = w * 0.5 - 44;
    const cols = 9;
    const rows = 9;
    const dx = leafW / (cols - 1);
    const dy = (h - 140) / (rows - 1);

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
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

    // Ornate Gilded Beast-Head Door Knocker Ring (铺首衔环)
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
  const rand = seededRandom(1419);

  ctx.fillStyle = '#a8a194';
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
      const delta = Math.round((rand() - 0.5) * 20);
      const R = Math.min(255, Math.max(0, 165 + delta));
      const G = Math.min(255, Math.max(0, 158 + delta));
      const B = Math.min(255, Math.max(0, 146 + delta));
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);

      const bv = Math.round(142 + (rand() - 0.5) * 22);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
    }
  }

  ctx.strokeStyle = 'rgba(66, 62, 54, 0.42)';
  ctx.lineWidth = 1.6;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(w, r * rh);
    ctx.stroke();
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, { isColor: true, repeatX: 30, repeatY: 44, anisotropy }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, { isColor: false, repeatX: 30, repeatY: 44, anisotropy }),
  };
}

function createWaterNormalTexture(THREE, anisotropy) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x / w) * Math.PI * 2;
      const v = (y / h) * Math.PI * 2;
      const dx = Math.cos(u * 4 + Math.sin(v * 2)) * 0.35 + Math.cos(u * 9 - v * 5) * 0.16;
      const dy = Math.sin(v * 6 + Math.cos(u * 3)) * 0.35 + Math.sin(v * 11 + u * 4) * 0.16;
      const o = (y * w + x) * 4;
      img.data[o] = Math.round((dx * 0.5 + 0.5) * 255);
      img.data[o + 1] = Math.round((dy * 0.5 + 0.5) * 255);
      img.data[o + 2] = 240;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return finalizeTexture(THREE, c, { isColor: false, repeatX: 12, repeatY: 12, anisotropy });
}

/**
 * Procedurally paints an authentic Forbidden City Imperial Name Plaque
 * (蓝地金字铜框御笔匾额 — e.g., 「太和殿」「中和殿」「保和殿」「乾清宫」「午门」「太和门」).
 */
export function createImperialPlaqueMaterial(THREE, titleZh, anisotropy = 4) {
  const w = 256;
  const h = 320;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Carved gilded dragon-border frame
  ctx.fillStyle = '#cf9e32';
  ctx.fillRect(0, 0, w, h);

  // Inner deep imperial lapis-blue lacquer field
  ctx.fillStyle = '#102846';
  ctx.fillRect(16, 16, w - 32, h - 32);

  // Fine inner gold hairline border
  ctx.strokeStyle = '#f0ca62';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Vertical Chinese Imperial Calligraphy on Right + Stylized Manchu Script strokes on Left
  ctx.fillStyle = '#f5d26a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(titleZh || '太和殿');
  const fontSize = chars.length <= 2 ? 64 : 52;
  ctx.font = `600 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif`;

  const startY = chars.length <= 2 ? 115 : 88;
  const stepY = chars.length <= 2 ? 92 : 72;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, w * 0.62, startY + idx * stepY);
  });

  // Left side: stylized vertical Manchu script calligraphic strokes (满汉合璧匾额)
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
    name: `fc_plaque_${titleZh}`,
    color: 0xffffff,
    map: tex,
    roughness: 0.34,
    metalness: 0.32,
  });
}

export function createForbiddenCityMaterials(THREE, renderer) {
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
    : 4;

  const goldRoofMaps = createGlazedTileMaps(THREE, maxAniso, {
    baseHex: '#d59a20',
    darkHex: '#8c5c08',
    hiHex: '#f6d468',
    grooveHex: '#593704',
    size: 1024,
    cols: 24,
    rows: 20,
  });
  const greenRoofMaps = createGlazedTileMaps(THREE, maxAniso, {
    baseHex: '#35694e',
    darkHex: '#1c3e2c',
    hiHex: '#5b9676',
    grooveHex: '#11291c',
    size: 512,
    cols: 16,
    rows: 16,
  });
  const greyRoofMaps = createGlazedTileMaps(THREE, maxAniso, {
    baseHex: '#5c6064',
    darkHex: '#3a3d41',
    hiHex: '#7d8288',
    grooveHex: '#25272a',
    size: 512,
    cols: 16,
    rows: 16,
  });
  const vermilionMaps = createVermilionWallMaps(THREE, maxAniso);
  const marbleMaps = createMarbleMaps(THREE, maxAniso);
  const dragonRampMaps = createDragonRampReliefMaps(THREE, maxAniso);
  const hexiMap = createHexiFriezeTexture(THREE, maxAniso);
  const doorMap = createLatticeDoorTexture(THREE, maxAniso);
  const gateDoorMap = createPalaceGateDoorTexture(THREE, maxAniso);
  const pavingMaps = createCourtyardPavingMaps(THREE, maxAniso);
  const waterNormal = createWaterNormalTexture(THREE, maxAniso);
  const botBank = createSharedBotanicalMaterials(THREE, renderer);

  const plaqueCache = new Map();

  const materials = {
    ...botBank.materials,
    goldTile: new THREE.MeshStandardMaterial({
      name: 'fc_gold_glazed_tile',
      color: 0xffffff,
      map: goldRoofMaps.map,
      bumpMap: goldRoofMaps.bumpMap,
      bumpScale: 0.36,
      roughnessMap: goldRoofMaps.roughnessMap,
      roughness: 0.32,
      metalness: 0.16,
      envMapIntensity: 1.25,
    }),

    goldRidge: new THREE.MeshStandardMaterial({
      name: 'fc_gold_ridge',
      color: 0xe8b73e,
      roughness: 0.22,
      metalness: 0.32,
      envMapIntensity: 1.35,
    }),

    greenTile: new THREE.MeshStandardMaterial({
      name: 'fc_green_glazed_tile',
      color: 0xffffff,
      map: greenRoofMaps.map,
      bumpMap: greenRoofMaps.bumpMap,
      bumpScale: 0.28,
      roughness: 0.28,
      metalness: 0.14,
      envMapIntensity: 1.15,
    }),

    greyTile: new THREE.MeshStandardMaterial({
      name: 'fc_grey_tile',
      color: 0xffffff,
      map: greyRoofMaps.map,
      bumpMap: greyRoofMaps.bumpMap,
      bumpScale: 0.18,
      roughness: 0.80,
      metalness: 0.04,
    }),

    vermilionWall: new THREE.MeshStandardMaterial({
      name: 'fc_vermilion_wall',
      color: 0xffffff,
      map: vermilionMaps.map,
      bumpMap: vermilionMaps.bumpMap,
      bumpScale: 0.14,
      roughness: 0.76,
      metalness: 0.04,
    }),

    lacquerColumn: new THREE.MeshStandardMaterial({
      name: 'fc_lacquer_column',
      color: 0x8f2219,
      roughness: 0.30,
      metalness: 0.10,
      envMapIntensity: 0.95,
    }),

    hexiFrieze: new THREE.MeshStandardMaterial({
      name: 'fc_hexi_frieze',
      color: 0xffffff,
      map: hexiMap,
      roughness: 0.48,
      metalness: 0.16,
    }),

    // Blue-green painted bracket wood (斗拱青绿彩绘)
    dougongBlueGreen: new THREE.MeshStandardMaterial({
      name: 'fc_dougong_blue_green',
      color: 0x1d5250,
      roughness: 0.56,
      metalness: 0.10,
    }),

    // Exposed eave rafter tails (飞椽暖朱/绿头)
    rafterWood: new THREE.MeshStandardMaterial({
      name: 'fc_rafter_wood',
      color: 0x6f281c,
      roughness: 0.62,
      metalness: 0.06,
    }),

    latticeDoor: new THREE.MeshStandardMaterial({
      name: 'fc_lattice_door',
      color: 0xffffff,
      map: doorMap,
      roughness: 0.52,
      metalness: 0.08,
    }),

    palaceGateDoor: new THREE.MeshStandardMaterial({
      name: 'fc_palace_gate_door',
      color: 0xffffff,
      map: gateDoorMap,
      roughness: 0.38,
      metalness: 0.22,
    }),

    whiteMarble: new THREE.MeshStandardMaterial({
      name: 'fc_white_marble',
      color: 0xffffff,
      map: marbleMaps.map,
      bumpMap: marbleMaps.bumpMap,
      bumpScale: 0.11,
      roughness: 0.52,
      metalness: 0.03,
    }),

    marbleRelief: new THREE.MeshStandardMaterial({
      name: 'fc_marble_relief',
      color: 0xf3eee5,
      map: marbleMaps.map,
      bumpMap: marbleMaps.bumpMap,
      bumpScale: 0.18,
      roughness: 0.46,
      metalness: 0.04,
    }),

    dragonRampRelief: new THREE.MeshStandardMaterial({
      name: 'fc_dragon_ramp_relief',
      color: 0xffffff,
      map: dragonRampMaps.map,
      bumpMap: dragonRampMaps.bumpMap,
      bumpScale: 0.28,
      roughness: 0.44,
      metalness: 0.04,
    }),

    courtyardPaving: new THREE.MeshStandardMaterial({
      name: 'fc_courtyard_paving',
      color: 0xffffff,
      map: pavingMaps.map,
      bumpMap: pavingMaps.bumpMap,
      bumpScale: 0.09,
      roughness: 0.86,
      metalness: 0.02,
    }),

    imperialWalkway: new THREE.MeshStandardMaterial({
      name: 'fc_imperial_walkway',
      color: 0xd9d2c5,
      map: marbleMaps.map,
      roughness: 0.60,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),

    gildedBronze: new THREE.MeshStandardMaterial({
      name: 'fc_gilded_bronze',
      color: 0xdca93c,
      roughness: 0.24,
      metalness: 0.90,
      envMapIntensity: 1.45,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      name: 'fc_aged_bronze',
      color: 0x4b4335,
      roughness: 0.38,
      metalness: 0.80,
      envMapIntensity: 1.15,
    }),

    darkTimber: new THREE.MeshStandardMaterial({
      name: 'fc_dark_timber',
      color: 0x261c16,
      roughness: 0.82,
      metalness: 0.04,
    }),

    stoneBase: new THREE.MeshStandardMaterial({
      name: 'fc_stone_base',
      color: 0x8f8a80,
      roughness: 0.82,
      metalness: 0.03,
    }),

    water: new THREE.MeshStandardMaterial({
      name: 'fc_imperial_water',
      color: 0x355352,
      normalMap: waterNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughness: 0.14,
      metalness: 0.36,
      envMapIntensity: 1.38,
    }),

    cypressFoliage: new THREE.MeshStandardMaterial({
      name: 'fc_cypress_foliage',
      color: 0x354d34,
      roughness: 0.88,
      metalness: 0.0,
    }),

    jingshanTerrain: new THREE.MeshStandardMaterial({
      name: 'fc_jingshan_terrain',
      color: 0x2c422a,
      roughness: 0.93,
      metalness: 0.01,
    }),

    bark: new THREE.MeshStandardMaterial({
      name: 'fc_bark',
      color: 0x57483c,
      roughness: 0.92,
      metalness: 0.0,
    }),

    scholarRock: new THREE.MeshStandardMaterial({
      name: 'fc_scholar_rock',
      color: 0x88847b,
      roughness: 0.86,
      metalness: 0.04,
    }),

    earthGround: new THREE.MeshStandardMaterial({
      name: 'fc_earth_ground',
      color: 0xbcb5a6,
      roughness: 0.94,
      metalness: 0.0,
    }),

    hutongWall: new THREE.MeshStandardMaterial({
      name: 'fc_hutong_wall',
      color: 0x9b968d,
      roughness: 0.90,
      metalness: 0.0,
    }),

    lanternPaper: new THREE.MeshStandardMaterial({
      name: 'fc_lantern_paper',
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
    waterNormal,
    dispose() {
      Object.values(materials).forEach((m) => {
        if (!m || typeof m === 'function') return;
        m.map?.dispose?.();
        m.bumpMap?.dispose?.();
        m.roughnessMap?.dispose?.();
        m.normalMap?.dispose?.();
        m.dispose?.();
      });
      plaqueCache.forEach((m) => {
        m.map?.dispose?.();
        m.dispose?.();
      });
      plaqueCache.clear();
      botBank.dispose();
    },
  };
}
