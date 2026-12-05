/**
 * Dujiangyan Irrigation System, Anlan Suspension Bridge & Erwang Temple (`四川都江堰 · 鱼嘴安澜索桥与二王庙伏龙观 · 前256–清`)
 * High-Resolution Procedural PBR Material, Architectural Joinery & GLSL Flowing-River Shader Library
 */

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(THREE, canvas, renderer, { srgb = true, repeat = [1, 1] } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (srgb && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeAlphaTexture(THREE, canvas, renderer, { repeat = null } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  if (THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  tex.needsUpdate = true;
  return tex;
}

function buildFeatheredMistAlphaTexture(THREE, renderer) {
  const w = 512;
  const h = 256;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    const puffs = [
      [0.24, 0.54, 0.22, 0.34, 0.42],
      [0.37, 0.48, 0.25, 0.38, 0.52],
      [0.50, 0.50, 0.28, 0.40, 0.58],
      [0.63, 0.52, 0.25, 0.37, 0.50],
      [0.76, 0.56, 0.20, 0.32, 0.38],
      [0.44, 0.60, 0.22, 0.26, 0.34],
      [0.58, 0.42, 0.21, 0.28, 0.36],
    ];
    ctx.globalCompositeOperation = 'screen';
    for (const [cxN, cyN, rxN, ryN, peak] of puffs) {
      ctx.save();
      ctx.translate(cxN * w, cyN * h);
      ctx.scale(1, ryN / rxN);
      const r = rxN * w;
      const g = ctx.createRadialGradient(0, 0, r * 0.06, 0, 0, r);
      g.addColorStop(0.0, `rgba(255,255,255,${peak.toFixed(3)})`);
      g.addColorStop(0.45, `rgba(216,216,216,${(peak * 0.60).toFixed(3)})`);
      g.addColorStop(0.78, `rgba(108,108,108,${(peak * 0.20).toFixed(3)})`);
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'multiply';
    const hMask = ctx.createLinearGradient(0, 0, w, 0);
    hMask.addColorStop(0.0, '#000000');
    hMask.addColorStop(0.14, '#ffffff');
    hMask.addColorStop(0.86, '#ffffff');
    hMask.addColorStop(1.0, '#000000');
    ctx.fillStyle = hMask;
    ctx.fillRect(0, 0, w, h);

    const vMask = ctx.createLinearGradient(0, 0, 0, h);
    vMask.addColorStop(0.0, '#000000');
    vMask.addColorStop(0.22, '#ffffff');
    vMask.addColorStop(0.78, '#ffffff');
    vMask.addColorStop(1.0, '#000000');
    ctx.fillStyle = vMask;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 2);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Minjiang River Alluvial Cobble Masonry (`岷江卵石干砌护坡`, 512×512)
 */
function buildRiverCobbleTextures(THREE, renderer) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = createCanvas(512, 512);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#585e59';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#3c3c3c';
  bctx.fillRect(0, 0, 512, 512);

  const palettes = ['#92968e', '#7c837d', '#a2a39a', '#6d746e', '#8b867b', '#757c78'];
  for (let row = 0; row < 14; row++) {
    const cy = row * 36.5 + 18;
    const cols = 12 + (row % 2);
    for (let col = 0; col < cols; col++) {
      const cx = ((col + (row % 2) * 0.5) / cols) * 512;
      const rx = 16 + ((row * 7 + col * 5) % 6);
      const ry = 11 + ((row * 3 + col * 11) % 5);
      const rot = (((row * 13 + col * 7) % 9) - 4) * 0.09;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      const gCol = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, 2, 0, 0, rx);
      gCol.addColorStop(0, '#b4b7af');
      gCol.addColorStop(0.55, palettes[(row * 5 + col * 3) % palettes.length]);
      gCol.addColorStop(1, '#4c524e');
      ctx.fillStyle = gCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(28, 33, 31, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();

      bctx.save();
      bctx.translate(cx, cy);
      bctx.rotate(rot);
      const g = bctx.createRadialGradient(-3, -3, 1, 0, 0, rx);
      g.addColorStop(0, '#efefef');
      g.addColorStop(0.72, '#9e9e9e');
      g.addColorStop(1, '#2c2c2c');
      bctx.fillStyle = g;
      bctx.beginPath();
      bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      bctx.fill();
      bctx.restore();
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [4, 4] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [4, 4] }),
  };
}

/**
 * Sichuan Purple-Red Danxia Sandstone (`川西紫红砂岩层理、火烧水浇人工斧凿痕与青苔裂隙`, 512×512)
 */
function buildRedSandstoneTextures(THREE, renderer) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = createCanvas(512, 512);
  const bctx = b.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#855144');
  grad.addColorStop(0.28, '#724338');
  grad.addColorStop(0.62, '#623a31');
  grad.addColorStop(1, '#49312a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Horizontal sedimentary rock strata (`沉积砂岩层理`)
  for (let y = 10; y < 512; y += 22) {
    const wobble = Math.sin(y * 0.08) * 5;
    ctx.strokeStyle = y % 44 === 0 ? 'rgba(34, 18, 15, 0.48)' : 'rgba(168, 112, 92, 0.24)';
    ctx.lineWidth = y % 44 === 0 ? 4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wobble, 340, y - wobble, 512, y);
    ctx.stroke();

    bctx.strokeStyle = y % 44 === 0 ? '#363636' : '#aeaeae';
    bctx.lineWidth = 3;
    bctx.beginPath();
    ctx.moveTo(0, y);
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(170, y + wobble, 340, y - wobble, 512, y);
    bctx.stroke();
  }

  // Dense vertical hand-chiseled `火烧水浇` quarry marks + damp canyon moss veins
  for (let i = 0; i < 340; i++) {
    const x = (i * 29.7) % 512;
    const y = (i * 61.3) % 512;
    const isMoss = i % 5 === 0;
    ctx.strokeStyle = isMoss ? 'rgba(56, 88, 49, 0.36)' : 'rgba(34, 17, 14, 0.35)';
    ctx.lineWidth = isMoss ? 4.2 : 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 3) - 1) * 4, y + 24 + (i % 12));
    ctx.stroke();

    bctx.strokeStyle = i % 2 === 0 ? '#bcbcbc' : '#464646';
    bctx.lineWidth = 2.0;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + 1, y + 22);
    bctx.stroke();
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [3, 3] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [3, 3] }),
  };
}

/**
 * Dressed Sichuan Bluestone & Granite Ashlar (`青石条石城台与鱼嘴堤面`, 512×512)
 */
function buildAshlarStoneTextures(THREE, renderer) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = createCanvas(512, 512);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#6d7472';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#828282';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const cols = 5;
    const colW = 512 / cols;
    const shift = (r % 2) * (colW * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * colW + shift;
      const shade = 104 + ((r * 13 + k * 7) % 24);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 3})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      // Subtle chisel stipple & weathered moss joint
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 4, y + 4, colW - 8, 4);
      ctx.strokeStyle = '#3b4140';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);

      bctx.fillStyle = '#b4b4b4';
      bctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      bctx.strokeStyle = '#303030';
      bctx.lineWidth = 3;
      bctx.strokeRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [3, 2] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [3, 2] }),
  };
}

/**
 * Chuanxi Dark Grey Semi-Cylindrical Clay Roof Tiles (`川西小青瓦筒板瓦垄`, 512×512)
 */
function buildChuanxiTileTextures(THREE, renderer) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = createCanvas(512, 512);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#252c32';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#555555';
  bctx.fillRect(0, 0, 512, 512);

  const cols = 24;
  const colW = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * colW;
    const g = ctx.createLinearGradient(x, 0, x + colW, 0);
    g.addColorStop(0, '#161b20');
    g.addColorStop(0.22, '#2d353d');
    g.addColorStop(0.5, '#48535e');
    g.addColorStop(0.78, '#2b333b');
    g.addColorStop(1, '#171c21');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, colW, 512);

    const bg = bctx.createLinearGradient(x, 0, x + colW, 0);
    bg.addColorStop(0, '#242424');
    bg.addColorStop(0.5, '#efefef');
    bg.addColorStop(1, '#242424');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, colW, 512);
  }
  // Curved overlapping tile courses (`瓦垄叠涩`)
  for (let y = 0; y < 512; y += 22) {
    ctx.fillStyle = 'rgba(10, 13, 16, 0.55)';
    ctx.fillRect(0, y, 512, 3.0);
    ctx.fillStyle = 'rgba(125, 140, 152, 0.14)';
    ctx.fillRect(0, y + 3, 512, 2.0);
    bctx.fillStyle = '#1c1c1c';
    bctx.fillRect(0, y, 512, 3.2);
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [5, 4] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [5, 4] }),
  };
}

/**
 * Woven Bamboo-Strip Stone Gabion (`李冰治水竹篾编笼装卵石`, 512×512)
 */
function buildBambooGabionTextures(THREE, renderer) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  const b = createCanvas(512, 512);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#545953';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#484848';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 100; i++) {
    const cx = ((i % 10) + 0.5) * 51.2;
    const cy = (Math.floor(i / 10) + 0.5) * 51.2;
    ctx.fillStyle = i % 2 === 0 ? '#848981' : '#6f756f';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 20, 15, (i % 5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#333835';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.lineWidth = 8.5;
  bctx.lineWidth = 8.5;
  for (let k = -512; k < 1024; k += 44) {
    ctx.strokeStyle = '#a48e54';
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k + 512, 512);
    ctx.stroke();

    ctx.strokeStyle = '#8a7642';
    ctx.beginPath();
    ctx.moveTo(k + 512, 0);
    ctx.lineTo(k, 512);
    ctx.stroke();

    bctx.strokeStyle = '#ececec';
    bctx.beginPath();
    bctx.moveTo(k, 0);
    bctx.lineTo(k + 512, 512);
    bctx.moveTo(k + 512, 0);
    bctx.lineTo(k, 512);
    bctx.stroke();
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [3, 1] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [3, 1] }),
  };
}

/**
 * Openwork Bamboo Safety Railing Net (`安澜索桥两侧竹篾编护栏网`, RGBA Alpha-Cutout)
 */
function buildBambooRailingNetTexture(THREE, renderer) {
  const c = createCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.lineWidth = 6.5;
  for (let k = -256; k < 512; k += 36) {
    ctx.strokeStyle = '#9c864e';
    ctx.beginPath();
    ctx.moveTo(k, 0);
    ctx.lineTo(k + 256, 256);
    ctx.stroke();

    ctx.strokeStyle = '#826e3d';
    ctx.beginPath();
    ctx.moveTo(k + 256, 0);
    ctx.lineTo(k, 256);
    ctx.stroke();
  }
  return finalizeAlphaTexture(THREE, c, renderer, { repeat: [14, 1] });
}

/**
 * Openwork Gilded Chuanxi `撑弓 / 雀替` Woodcarving (`川西镂空金雕卷草夔龙撑弓`, RGBA Alpha-Cutout)
 */
function buildGildedBraceTexture(THREE, renderer) {
  const c = createCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Right-triangle openwork bracket frame + scrollwork
  ctx.fillStyle = '#cca043';
  ctx.strokeStyle = '#e8c468';
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(236, 16);
  ctx.quadraticCurveTo(128, 128, 16, 236);
  ctx.closePath();
  ctx.stroke();

  // Intricate gilded cloud-and-dragon scroll spirals inside triangle
  ctx.lineWidth = 10;
  for (const [cx, cy, r] of [
    [68, 68, 36],
    [136, 56, 26],
    [56, 138, 26],
    [98, 102, 20],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 1.65);
    ctx.stroke();
    ctx.fillStyle = '#f2d279';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeAlphaTexture(THREE, c, renderer);
}

/**
 * Polychrome Painted Architrave Beam (`川西彩绘青绿金龙额枋`, 512×128)
 */
function buildPolychromeBeamTexture(THREE, renderer) {
  const c = createCanvas(512, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#19463c';
  ctx.fillRect(0, 0, 512, 128);

  // Lapis blue central cartouche + vermilion & gold borders (`旋子/和玺青绿彩画`)
  ctx.fillStyle = '#1c3a5e';
  ctx.fillRect(54, 18, 404, 92);

  ctx.strokeStyle = '#dfaef5';
  ctx.strokeStyle = '#deb150';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.strokeRect(54, 18, 404, 92);

  // Gold cloud scrolls
  ctx.strokeStyle = '#f0ca6d';
  ctx.lineWidth = 4;
  for (let x = 84; x <= 428; x += 68) {
    ctx.beginPath();
    ctx.arc(x, 64, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#a83226';
    ctx.beginPath();
    ctx.arc(x, 64, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [2, 1] });
}

function buildTwistedCableTexture(THREE, renderer) {
  const c = createCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7d663a';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = -128; i < 256; i += 12) {
    ctx.strokeStyle = i % 24 === 0 ? '#ae9256' : '#524021';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 96, 128);
    ctx.stroke();
  }
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [22, 1] });
}

/**
 * Minjiang Jade-Turquoise Flowing Water Bump & Rapid Whitewater Foam (`岷江浪花与水波`)
 */
function buildMinjiangWaterTextures(THREE, renderer) {
  const w = createCanvas(512, 512);
  const wctx = w.getContext('2d');
  wctx.fillStyle = '#808080';
  wctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 280; i++) {
    const x = (i * 57) % 512;
    const y = (i * 83) % 512;
    const g = wctx.createRadialGradient(x, y, 2, x, y, 36);
    g.addColorStop(0, 'rgba(242, 242, 242, 0.38)');
    g.addColorStop(1, 'rgba(128, 128, 128, 0)');
    wctx.fillStyle = g;
    wctx.beginPath();
    wctx.ellipse(x, y, 20, 42, 0.12, 0, Math.PI * 2);
    wctx.fill();
  }

  const f = createCanvas(512, 512);
  const fctx = f.getContext('2d');
  fctx.clearRect(0, 0, 512, 512);
  for (let s = 0; s < 95; s++) {
    const sx = 24 + ((s * 67) % 464);
    const sy = (s * 43) % 512;
    const len = 55 + (s % 6) * 28;
    const grad = fctx.createLinearGradient(sx, sy, sx, sy + len);
    grad.addColorStop(0, 'rgba(242, 253, 251, 0)');
    grad.addColorStop(0.35, 'rgba(240, 252, 250, 0.72)');
    grad.addColorStop(0.7, 'rgba(225, 248, 245, 0.48)');
    grad.addColorStop(1, 'rgba(242, 253, 251, 0)');
    fctx.strokeStyle = grad;
    fctx.lineWidth = 3.0 + (s % 5) * 2.2;
    fctx.lineCap = 'round';
    fctx.beginPath();
    fctx.moveTo(sx, sy);
    fctx.quadraticCurveTo(sx + ((s % 3) - 1) * 16, sy + len * 0.5, sx, sy + len);
    fctx.stroke();
  }

  return {
    waterBump: finalizeTexture(THREE, w, renderer, { srgb: false, repeat: [14, 18] }),
    foamMap: finalizeTexture(THREE, f, renderer, { srgb: true, repeat: [2, 5] }),
  };
}

function buildAncientBarkTextures(THREE, renderer) {
  const c = createCanvas(256, 512);
  const ctx = c.getContext('2d');
  const b = createCanvas(256, 512);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#473a2f';
  ctx.fillRect(0, 0, 256, 512);
  bctx.fillStyle = '#787878';
  bctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 160; i++) {
    const x = (i * 17.3) % 256;
    const y0 = (i * 39) % 512;
    const len = 70 + (i % 5) * 32;
    ctx.strokeStyle = i % 3 === 0 ? '#281f18' : i % 3 === 1 ? '#5b4b3d' : '#3a2f26';
    ctx.lineWidth = 1.6 + (i % 4) * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.bezierCurveTo(x + 5, y0 + len * 0.35, x - 5, y0 + len * 0.7, x + 2, y0 + len);
    ctx.stroke();

    bctx.strokeStyle = i % 2 === 0 ? '#2b2b2b' : '#cccccc';
    bctx.lineWidth = 1.8;
    bctx.beginPath();
    bctx.moveTo(x, y0);
    bctx.lineTo(x + 2, y0 + len);
    bctx.stroke();
  }

  for (let m = 0; m < 28; m++) {
    const mx = (m * 59) % 256;
    const my = 200 + ((m * 83) % 300);
    const g = ctx.createRadialGradient(mx, my, 2, mx, my, 24);
    g.addColorStop(0, 'rgba(72, 102, 58, 0.48)');
    g.addColorStop(1, 'rgba(72, 102, 58, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [2, 2] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [2, 2] }),
  };
}

function buildWillowCurtainTexture(THREE, renderer) {
  const c = createCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  const leafShades = ['#3d682e', '#4d7d39', '#619346', '#75a852', '#89ba5f', '#9bc66b'];
  const strands = 22;

  for (let s = 0; s < strands; s++) {
    const x0 = 18 + (s / (strands - 1)) * 476 + (((s * 13) % 7) - 3) * 2.4;
    const sway = (((s * 17) % 11) - 5) * 5.2;
    const xMid = x0 + sway * 0.55;
    const xEnd = x0 + sway;
    const yEnd = 365 + ((s * 37) % 138);

    ctx.strokeStyle = s % 2 === 0 ? '#798544' : '#657339';
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(xMid, yEnd * 0.52, xEnd, yEnd);
    ctx.stroke();

    const leafPairs = Math.floor(yEnd / 12.5);
    for (let k = 1; k <= leafPairs; k++) {
      const t = k / leafPairs;
      const omt = 1 - t;
      const lx = omt * omt * x0 + 2 * omt * t * xMid + t * t * xEnd;
      const ly = t * yEnd;
      const len = (14.5 + ((s + k) % 4) * 3.0) * (1 - t * 0.20);
      const wid = 2.45 + ((s + k) % 2) * 0.5;

      for (const side of [-1, 1]) {
        if ((k + s) % 5 === 0 && side === 1) continue;
        const ang = Math.PI * 0.5 + side * (0.28 + ((k * 7 + s) % 5) * 0.06);
        ctx.save();
        ctx.translate(lx, ly + (side > 0 ? 3.2 : 0));
        ctx.rotate(ang);
        ctx.fillStyle = leafShades[(s * 3 + k + (side > 0 ? 1 : 0)) % leafShades.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
        ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer);
}

function buildWillowCrownSprayTexture(THREE, renderer) {
  const c = createCanvas(384, 384);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192;
  const cy = 206;
  const shades = ['#3f6a30', '#51803b', '#669849', '#7caf56', '#92c165'];

  for (let b = 0; b < 16; b++) {
    const a = (b / 16) * Math.PI * 2 + (b % 3) * 0.14;
    const rEnd = 132 + (b % 4) * 14;
    const ex = cx + Math.cos(a) * rEnd;
    const ey = cy + Math.sin(a) * rEnd * 0.85 + 18;
    ctx.strokeStyle = '#6c7a3d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.quadraticCurveTo(cx + Math.cos(a) * rEnd * 0.55, cy + Math.sin(a) * rEnd * 0.35 - 12, ex, ey);
    ctx.stroke();

    for (let k = 2; k <= 10; k++) {
      const t = k / 10;
      const px = cx + Math.cos(a) * rEnd * t;
      const py = cy - 18 * (1 - t) + Math.sin(a) * rEnd * 0.85 * t + t * t * 20;
      for (const side of [-1, 1]) {
        const la = a + side * 0.48;
        const len = 18 + (k % 3) * 4;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(la);
        ctx.fillStyle = shades[(b + k + (side > 0 ? 1 : 0)) % shades.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -3.0, len, 0);
        ctx.quadraticCurveTo(len * 0.45, 3.0, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer);
}

function buildBambooCulmTexture(THREE, renderer) {
  const c = createCanvas(128, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#36582e');
  g.addColorStop(0.45, '#598349');
  g.addColorStop(1, '#33532b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  for (const ny of [64, 128, 192]) {
    ctx.fillStyle = '#253e1f';
    ctx.fillRect(0, ny - 2, 128, 3);
    ctx.fillStyle = 'rgba(218, 228, 205, 0.55)';
    ctx.fillRect(0, ny + 1, 128, 2.5);
  }
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 3] });
}

function buildBambooSprayTexture(THREE, renderer) {
  const c = createCanvas(384, 384);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 384, 384);
  const greens = ['#2c5128', '#3a6833', '#4b7e3f', '#5d934d', '#71a65b'];

  ctx.strokeStyle = '#55733b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(192, 368);
  ctx.quadraticCurveTo(188, 200, 196, 38);
  ctx.stroke();

  for (let cIdx = 0; cIdx < 15; cIdx++) {
    const t = cIdx / 14;
    const bx = 192 + Math.sin(t * 4.2) * 20 + (((cIdx * 11) % 7) - 3) * 14;
    const by = 338 - t * 276;
    const baseAng = -Math.PI * 0.5 + (((cIdx * 7) % 5) - 2) * 0.42;
    for (let l = -2; l <= 2; l++) {
      const la = baseAng + l * 0.30;
      const len = 42 + ((cIdx + l + 4) % 3) * 10;
      const wid = 5.0;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(la);
      ctx.fillStyle = greens[(cIdx + l + 4) % greens.length];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.36, -wid, len, 0);
      ctx.quadraticCurveTo(len * 0.36, wid, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer);
}

function buildBotanicalSprayTexture(THREE, renderer, palette, { isGinkgo = false, isPine = false } = {}) {
  const c = createCanvas(384, 384);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 384, 384);

  for (let b = 0; b < 9; b++) {
    const a = -Math.PI * 0.88 + (b / 8) * Math.PI * 0.76;
    const len = 135 + (b % 3) * 20;
    const ex = 192 + Math.cos(a) * len;
    const ey = 340 + Math.sin(a) * len;
    ctx.strokeStyle = '#4a3a2a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(192, 352);
    ctx.quadraticCurveTo(192 + Math.cos(a) * len * 0.5, 346 + Math.sin(a) * len * 0.55, ex, ey);
    ctx.stroke();

    if (isPine) {
      for (let f = 0; f < 6; f++) {
        const ft = 0.42 + (f / 5) * 0.58;
        const fx = 192 + Math.cos(a) * len * ft;
        const fy = 346 + Math.sin(a) * len * ft;
        for (let n = -8; n <= 8; n++) {
          const na = a + n * 0.14;
          const nLen = 28 + ((b + n + 8) % 3) * 7;
          ctx.strokeStyle = palette[(b + Math.abs(n)) % palette.length];
          ctx.lineWidth = 1.65;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + Math.cos(na) * nLen, fy + Math.sin(na) * nLen);
          ctx.stroke();
        }
      }
    } else {
      for (let k = 0; k < 14; k++) {
        const kt = 0.25 + (k / 13) * 0.82;
        const lx = 192 + Math.cos(a) * len * kt + (((b * 7 + k * 13) % 9) - 4) * 7;
        const ly = 346 + Math.sin(a) * len * kt + (((b * 11 + k * 5) % 9) - 4) * 7;
        const la = a + (((k * 5 + b) % 7) - 3) * 0.36;
        const r = 13 + ((b + k) % 3) * 3.5;

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(la);
        ctx.fillStyle = palette[(b * 3 + k) % palette.length];
        ctx.beginPath();
        if (isGinkgo) {
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, r * 1.22, -0.56, -0.05);
          ctx.lineTo(r * 0.82, 0);
          ctx.arc(0, 0, r * 1.22, 0.05, 0.56);
          ctx.closePath();
        } else {
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(r * 0.8, -r * 0.45, r * 1.75, 0);
          ctx.quadraticCurveTo(r * 0.8, r * 0.45, 0, 0);
        }
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer);
}

/**
 * Traditional Chuanxi Multi-Leaf `隔扇门窗` (`格心万字纹与雕花裙板`, 256×384)
 */
function buildLatticeWindowTexture(THREE, renderer) {
  const c = createCanvas(256, 384);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#331c15';
  ctx.fillRect(0, 0, 256, 384);

  for (let leaf = 0; leaf < 2; leaf++) {
    const lx = leaf * 128 + 8;
    // Warm xuan-paper upper lattice (`格心宣纸`)
    ctx.fillStyle = '#e5d4ab';
    ctx.fillRect(lx + 6, 14, 100, 224);

    ctx.strokeStyle = '#68281c';
    ctx.lineWidth = 4;
    ctx.strokeRect(lx + 4, 12, 104, 228);

    // Traditional Chuanxi geometric lattice bars
    ctx.lineWidth = 2.6;
    for (let y = 40; y < 235; y += 28) {
      ctx.beginPath();
      ctx.moveTo(lx + 6, y);
      ctx.lineTo(lx + 106, y);
      ctx.stroke();
    }
    for (let x = lx + 30; x < lx + 105; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x, 238);
      ctx.stroke();
    }

    // Carved lower waist & apron panels (`绦环板与裙板描金雕花`)
    ctx.fillStyle = '#5c2319';
    ctx.fillRect(lx + 4, 248, 104, 34);
    ctx.fillRect(lx + 4, 290, 104, 80);
    ctx.strokeStyle = '#d6a648';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(lx + 10, 254, 92, 22);
    ctx.strokeRect(lx + 10, 298, 92, 64);
    ctx.beginPath();
    ctx.arc(lx + 56, 330, 18, 0, Math.PI * 2);
    ctx.stroke();
  }

  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [3, 1] });
}

function buildTemplePlaqueTexture(THREE, renderer, textZh, { bg = '#181210', border = '#dfb252', ink = '#fae08c' } = {}) {
  const c = createCanvas(384, 144);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 384, 144);
  ctx.strokeStyle = border;
  ctx.lineWidth = 7;
  ctx.strokeRect(7, 7, 370, 130);
  ctx.lineWidth = 2.2;
  ctx.strokeRect(16, 16, 352, 112);

  ctx.fillStyle = ink;
  ctx.font = 'bold 60px "Songti SC", "Noto Serif SC", "STSong", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textZh, 192, 75);
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 1] });
}

function buildCliffInscriptionTexture(THREE, renderer, textZh) {
  const c = createCanvas(384, 192);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#683f35';
  ctx.fillRect(0, 0, 384, 192);
  ctx.strokeStyle = '#3f231c';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 368, 176);
  ctx.fillStyle = '#cf3729';
  ctx.font = 'bold 52px "Songti SC", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textZh, 192, 98);
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 1] });
}

export function createDujiangyanMaterials(THREE, renderer) {
  const disposables = [];
  const trackTex = (t) => {
    if (t) disposables.push(t);
    return t;
  };
  const trackMat = (m) => {
    if (m) disposables.push(m);
    return m;
  };

  const cobble = buildRiverCobbleTextures(THREE, renderer);
  const sandstone = buildRedSandstoneTextures(THREE, renderer);
  const ashlar = buildAshlarStoneTextures(THREE, renderer);
  const tile = buildChuanxiTileTextures(THREE, renderer);
  const gabion = buildBambooGabionTextures(THREE, renderer);
  const cableMap = trackTex(buildTwistedCableTexture(THREE, renderer));
  const bambooNetMap = trackTex(buildBambooRailingNetTexture(THREE, renderer));
  const gildedBraceMap = trackTex(buildGildedBraceTexture(THREE, renderer));
  const polyBeamMap = trackTex(buildPolychromeBeamTexture(THREE, renderer));
  const river = buildMinjiangWaterTextures(THREE, renderer);
  const bark = buildAncientBarkTextures(THREE, renderer);

  trackTex(cobble.map);
  trackTex(cobble.bump);
  trackTex(sandstone.map);
  trackTex(sandstone.bump);
  trackTex(ashlar.map);
  trackTex(ashlar.bump);
  trackTex(tile.map);
  trackTex(tile.bump);
  trackTex(gabion.map);
  trackTex(gabion.bump);
  trackTex(river.waterBump);
  trackTex(river.foamMap);
  trackTex(bark.map);
  trackTex(bark.bump);

  const willowCurtainTex = trackTex(buildWillowCurtainTexture(THREE, renderer));
  const willowCrownTex = trackTex(buildWillowCrownSprayTexture(THREE, renderer));
  const bambooCulmTex = trackTex(buildBambooCulmTexture(THREE, renderer));
  const bambooSprayTex = trackTex(buildBambooSprayTexture(THREE, renderer));
  const nanmuSprayTex = trackTex(
    buildBotanicalSprayTexture(THREE, renderer, ['#244a27', '#326234', '#447942', '#589052'])
  );
  const ginkgoSprayTex = trackTex(
    buildBotanicalSprayTexture(THREE, renderer, ['#b88318', '#d29e24', '#e5b734', '#f2cc50'], {
      isGinkgo: true,
    })
  );
  const pineSprayTex = trackTex(
    buildBotanicalSprayTexture(THREE, renderer, ['#1d3e26', '#285032', '#35643e', '#44784c'], {
      isPine: true,
    })
  );
  const latticeTex = trackTex(buildLatticeWindowTexture(THREE, renderer));

  const plaqueFulong = trackTex(buildTemplePlaqueTexture(THREE, renderer, '伏 龙 观'));
  const plaqueErwang = trackTex(buildTemplePlaqueTexture(THREE, renderer, '二 王 庙'));
  const plaqueQinyan = trackTex(buildTemplePlaqueTexture(THREE, renderer, '秦 堰 楼'));
  const plaqueAnlan = trackTex(buildTemplePlaqueTexture(THREE, renderer, '安 澜 桥'));
  const plaqueYulei = trackTex(buildTemplePlaqueTexture(THREE, renderer, '玉 垒 关'));
  const plaqueNanqiao = trackTex(buildTemplePlaqueTexture(THREE, renderer, '天 府 源'));
  const plaqueTea = trackTex(buildTemplePlaqueTexture(THREE, renderer, '江 畔 茗 轩', { bg: '#261a14' }));
  const cliffMaximTex = trackTex(buildCliffInscriptionTexture(THREE, renderer, '深淘滩 低作堰'));
  const cliffBaopingTex = trackTex(buildCliffInscriptionTexture(THREE, renderer, '宝 瓶 口'));
  const mountainMistAlpha = trackTex(buildFeatheredMistAlphaTexture(THREE, renderer));

  // Custom GLSL Flowing MinjiangJade-Turquoise River Shader (`onBeforeCompile` preserving full PBR env reflections & shadows!)
  const waterTimeUniform = { value: 0.0 };
  const minjiangWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b746d,
      bumpMap: river.waterBump,
      bumpScale: 0.035,
      roughness: 0.14,
      metalness: 0.28,
    })
  );
  minjiangWaterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterTimeUniform;
    shader.vertexShader =
      `uniform float uWaterTime;\nvarying vec3 vRiverWorldPos;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 rwPos = modelMatrix * vec4(transformed, 1.0);
        vRiverWorldPos = rwPos.xyz;
        float wave1 = sin(rwPos.x * 0.85 + rwPos.z * 0.55 - uWaterTime * 3.2) * 0.032;
        float wave2 = cos(rwPos.x * 1.45 - rwPos.z * 0.95 - uWaterTime * 2.5) * 0.020;
        transformed.y += wave1 + wave2;`
      );
    shader.fragmentShader =
      `uniform float uWaterTime;\nvarying vec3 vRiverWorldPos;\n` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Bifurcating Minjiang current streaks & frothy rapid highlights near Yuzui, Feishayan & Baopingkou
        float flowS = sin(vRiverWorldPos.x * 1.7 + sin(vRiverWorldPos.z * 0.18) * 2.2 - uWaterTime * 1.2)
                    * sin(vRiverWorldPos.z * 0.55 - uWaterTime * 4.4);
        float streak = smoothstep(0.56, 0.96, flowS);
        // Stronger whitewater turbulence at Yuzui prow (z:-20..-8), Feishayan (z:25..42), and Baopingkou throat (x:7..15, z:38..58)
        float rapidZone = smoothstep(14.0, 2.0, length(vRiverWorldPos.xz - vec2(-4.2, -16.5))) * 0.55
                        + smoothstep(11.0, 2.0, length(vRiverWorldPos.xz - vec2(-4.5, 33.0))) * 0.65
                        + smoothstep(9.5, 2.0, length(vRiverWorldPos.xz - vec2(11.4, 47.0))) * 0.72;
        float foamAmt = clamp(streak * (0.20 + rapidZone * 0.75), 0.0, 0.78);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.96, 0.95), foamAmt);`
      );
  };

  const materials = {
    terrain: trackMat(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.02,
      })
    ),
    distantMountain: trackMat(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.0,
      })
    ),
    riverCobble: trackMat(
      new THREE.MeshStandardMaterial({
        map: cobble.map,
        bumpMap: cobble.bump,
        bumpScale: 0.055,
        roughness: 0.80,
        metalness: 0.05,
      })
    ),
    wetRiverBoulder: trackMat(
      new THREE.MeshStandardMaterial({
        map: cobble.map,
        color: 0x878e88,
        roughness: 0.52,
        metalness: 0.08,
      })
    ),
    redSandstone: trackMat(
      new THREE.MeshStandardMaterial({
        map: sandstone.map,
        bumpMap: sandstone.bump,
        bumpScale: 0.065,
        roughness: 0.86,
        metalness: 0.03,
      })
    ),
    ashlarStone: trackMat(
      new THREE.MeshStandardMaterial({
        map: ashlar.map,
        bumpMap: ashlar.bump,
        bumpScale: 0.045,
        roughness: 0.80,
        metalness: 0.04,
      })
    ),
    carvedGranite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb2b6b0,
        roughness: 0.68,
        metalness: 0.06,
      })
    ),
    whitePlasterWall: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xeae6dc,
        roughness: 0.86,
        metalness: 0.01,
      })
    ),
    crimsonTempleWall: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8c2b22,
        roughness: 0.76,
        metalness: 0.04,
      })
    ),
    vermilionColumn: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9e2920,
        roughness: 0.42,
        metalness: 0.08,
      })
    ),
    darkTimber: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x34241b,
        roughness: 0.66,
        metalness: 0.05,
      })
    ),
    warmCedar: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7e5838,
        roughness: 0.70,
        metalness: 0.04,
      })
    ),
    polychromeBeam: trackMat(
      new THREE.MeshStandardMaterial({
        map: polyBeamMap,
        roughness: 0.48,
        metalness: 0.16,
      })
    ),
    gildedCarving: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdba844,
        roughness: 0.30,
        metalness: 0.76,
      })
    ),
    gildedBraceCutout: trackMat(
      new THREE.MeshStandardMaterial({
        map: gildedBraceMap,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.32,
        metalness: 0.68,
      })
    ),
    chuanxiTile: trackMat(
      new THREE.MeshStandardMaterial({
        map: tile.map,
        bumpMap: tile.bump,
        bumpScale: 0.048,
        roughness: 0.64,
        metalness: 0.09,
      })
    ),
    darkTileRidge: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22282e,
        roughness: 0.58,
        metalness: 0.12,
      })
    ),
    glazedEmerald: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1b7f61,
        roughness: 0.22,
        metalness: 0.20,
      })
    ),
    glazedAmber: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdf9526,
        roughness: 0.24,
        metalness: 0.25,
      })
    ),
    castIronStatue: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2b3033,
        roughness: 0.40,
        metalness: 0.80,
      })
    ),
    bambooGabion: trackMat(
      new THREE.MeshStandardMaterial({
        map: gabion.map,
        bumpMap: gabion.bump,
        bumpScale: 0.06,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    bambooNetCutout: trackMat(
      new THREE.MeshStandardMaterial({
        map: bambooNetMap,
        alphaTest: 0.32,
        side: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.04,
      })
    ),
    suspensionCable: trackMat(
      new THREE.MeshStandardMaterial({
        map: cableMap,
        roughness: 0.76,
        metalness: 0.06,
      })
    ),
    bambooRaft: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x928749,
        roughness: 0.64,
        metalness: 0.04,
      })
    ),
    latticeWindow: trackMat(
      new THREE.MeshStandardMaterial({
        map: latticeTex,
        emissive: 0xffaa4c,
        emissiveIntensity: 0.18,
        roughness: 0.58,
        metalness: 0.06,
      })
    ),
    minjiangWater: minjiangWaterMat,
    rapidFoam: trackMat(
      new THREE.MeshBasicMaterial({
        map: river.foamMap,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    ),
    waterfallSheet: trackMat(
      new THREE.MeshBasicMaterial({
        map: river.foamMap,
        color: 0xebf9f7,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    ),
    treeBark: trackMat(
      new THREE.MeshStandardMaterial({
        map: bark.map,
        bumpMap: bark.bump,
        bumpScale: 0.05,
        roughness: 0.92,
        metalness: 0.01,
      })
    ),
    nanmuCanopy: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2a562d,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    nanmuSpray: trackMat(
      new THREE.MeshStandardMaterial({
        map: nanmuSprayTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.82,
        metalness: 0.02,
      })
    ),
    goldenGinkgo: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdba224,
        roughness: 0.78,
        metalness: 0.03,
      })
    ),
    goldenGinkgoSpray: trackMat(
      new THREE.MeshStandardMaterial({
        map: ginkgoSprayTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.74,
        metalness: 0.03,
      })
    ),
    pineCanopy: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x264b30,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    pineNeedleSpray: trackMat(
      new THREE.MeshStandardMaterial({
        map: pineSprayTex,
        alphaTest: 0.30,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    willowCurtain: trackMat(
      new THREE.MeshStandardMaterial({
        map: willowCurtainTex,
        alphaTest: 0.30,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    willowCrownSpray: trackMat(
      new THREE.MeshStandardMaterial({
        map: willowCrownTex,
        alphaTest: 0.30,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.80,
        metalness: 0.02,
      })
    ),
    bambooCulm: trackMat(
      new THREE.MeshStandardMaterial({
        map: bambooCulmTex,
        roughness: 0.56,
        metalness: 0.05,
      })
    ),
    bambooSpray: trackMat(
      new THREE.MeshStandardMaterial({
        map: bambooSprayTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
        roughness: 0.76,
        metalness: 0.03,
      })
    ),
    egretWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8f9f6,
        roughness: 0.56,
        metalness: 0.02,
      })
    ),
    egretBeakGold: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe69c24,
        roughness: 0.45,
        metalness: 0.06,
      })
    ),
    koiRed: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd44628,
        roughness: 0.35,
        metalness: 0.08,
      })
    ),
    koiGold: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe4a52e,
        roughness: 0.35,
        metalness: 0.12,
      })
    ),
    lanternGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdc3226,
        emissive: 0xff5e28,
        emissiveIntensity: 0.55,
        roughness: 0.46,
        metalness: 0.05,
      })
    ),
    mountainMist: trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xeaf4f2,
        alphaMap: mountainMistAlpha,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ),
    plaqueFulong: trackMat(new THREE.MeshStandardMaterial({ map: plaqueFulong, roughness: 0.38, metalness: 0.28 })),
    plaqueErwang: trackMat(new THREE.MeshStandardMaterial({ map: plaqueErwang, roughness: 0.38, metalness: 0.28 })),
    plaqueQinyan: trackMat(new THREE.MeshStandardMaterial({ map: plaqueQinyan, roughness: 0.38, metalness: 0.28 })),
    plaqueAnlan: trackMat(new THREE.MeshStandardMaterial({ map: plaqueAnlan, roughness: 0.38, metalness: 0.28 })),
    plaqueYulei: trackMat(new THREE.MeshStandardMaterial({ map: plaqueYulei, roughness: 0.38, metalness: 0.28 })),
    plaqueNanqiao: trackMat(new THREE.MeshStandardMaterial({ map: plaqueNanqiao, roughness: 0.38, metalness: 0.28 })),
    plaqueTea: trackMat(new THREE.MeshStandardMaterial({ map: plaqueTea, roughness: 0.42, metalness: 0.24 })),
    cliffMaxim: trackMat(new THREE.MeshStandardMaterial({ map: cliffMaximTex, roughness: 0.78, metalness: 0.04 })),
    cliffBaoping: trackMat(new THREE.MeshStandardMaterial({ map: cliffBaopingTex, roughness: 0.78, metalness: 0.04 })),
  };

  return {
    materials,
    textures: {
      waterBump: river.waterBump,
      foamMap: river.foamMap,
      waterTimeUniform,
    },
    dispose() {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') item.dispose();
      }
    },
  };
}
