/**
 * Yingxian Wooden Pagoda (山西应县木塔 · 佛宫寺释迦塔 · 辽清宁二年 1056)
 * Museum-Grade Procedural PBR Material Bank (100% procedural CanvasTexture, zero external URLs)
 *
 * Authentic Song/Liao dynasty Northern Shanxi architectural palette:
 *   - 1024px Weathered Grey-Slate Clay Cylindrical Tiles + Bump & Roughness maps (辽代青灰筒瓦与板瓦)
 *   - 1024px Aged Liao Cinnabar Timber & Pillar Grain with weathered patina (千年红松朱漆大木作)
 *   - 1024px Song/Liao Polychrome Architrave Frieze (`七朱八白` + 卷草宝相花彩画额枋)
 *   - 512px Straight-Mullion Liao Lattice Doors (`辽代直棂格扇门`) & White-Lime Plaster Walls (`白灰墙`)
 *   - 512px Shanxi Ashlar Limestone, Carved Sumeru Lotus Relief (`须弥座莲瓣浮雕`), & Danbi Cloud Ramp
 *   - Hammered Forged Cast-Iron Spire & Chains (`十四米铁刹`), Gilded Buddha Brocade, & Dragon-Border Plaques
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

function createGreyClayTileMaps(THREE, anisotropy, {
  size = 1024,
  cols = 30,
  rows = 24,
  repeatX = 3.5,
  repeatY = 2.0,
  seed = 1056,
} = {}) {
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const r = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rCtx = r.getContext('2d');
  const rand = seededRandom(seed);

  ctx.fillStyle = '#4a5157';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#585858';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#a8a8a8';
  rCtx.fillRect(0, 0, size, size);

  const colW = size / cols;
  const rowH = size / rows;

  for (let col = 0; col < cols; col++) {
    const x0 = col * colW;
    // Semi-cylindrical grey clay barrel tile (青灰筒瓦) + deep pan valley (板瓦)
    const grad = ctx.createLinearGradient(x0, 0, x0 + colW, 0);
    grad.addColorStop(0.0, '#1e2327');
    grad.addColorStop(0.14, '#363d43');
    grad.addColorStop(0.32, '#596168');
    grad.addColorStop(0.50, '#7d868e');
    grad.addColorStop(0.68, '#596168');
    grad.addColorStop(0.86, '#363d43');
    grad.addColorStop(1.0, '#1e2327');
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, colW, size);

    const bGrad = bCtx.createLinearGradient(x0, 0, x0 + colW, 0);
    bGrad.addColorStop(0.0, '#040404');
    bGrad.addColorStop(0.18, '#555555');
    bGrad.addColorStop(0.50, '#ffffff');
    bGrad.addColorStop(0.82, '#555555');
    bGrad.addColorStop(1.0, '#040404');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x0, 0, colW, size);

    for (let row = 0; row < rows; row++) {
      const shade = (rand() - 0.5) * 30;
      const loess = rand() > 0.68 ? 10 : 0; // Shanxi plateau dust & lichen patina
      const moss = rand() > 0.90 ? 8 : 0;
      ctx.fillStyle = shade >= 0
        ? `rgba(${192 + loess}, ${195 + loess + moss}, ${188}, ${Math.abs(shade) / 255})`
        : `rgba(18, 22, 26, ${Math.abs(shade) / 255})`;
      ctx.fillRect(x0, row * rowH, colW, rowH);

      const rv = Math.round(138 + rand() * 68);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x0 + 2, row * rowH + 2, colW - 4, rowH - 4);
    }
  }

  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    ctx.fillStyle = 'rgba(14, 18, 22, 0.64)';
    ctx.fillRect(0, y, size, 4.5);
    ctx.fillStyle = 'rgba(196, 204, 208, 0.28)';
    ctx.fillRect(0, y + 4.5, size, 2.2);
    bCtx.fillStyle = '#080808';
    bCtx.fillRect(0, y, size, 4.5);
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX, repeatY, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, repeatX, repeatY, anisotropy }),
    roughnessMap: finalizeTexture(THREE, r, { isColor: false, repeatX, repeatY, anisotropy }),
  };
}

function createAgedLiaoTimberMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = seededRandom(1057);

  ctx.fillStyle = '#73291d';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Fine vertical Shanxi larch/pine wood-grain & weathered lacquer fissures
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const w = 1 + rand() * 3.8;
    ctx.fillStyle = rand() > 0.44
      ? `rgba(154, 66, 44, ${0.06 + rand() * 0.09})`
      : `rgba(42, 14, 10, ${0.08 + rand() * 0.12})`;
    ctx.fillRect(x, 0, w, size);

    const bv = Math.round(104 + (rand() - 0.5) * 74);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, 0, w, size);
  }

  // Aged horizontal checking & sun-faded bands
  for (let i = 0; i < 28; i++) {
    const y = rand() * size;
    ctx.fillStyle = 'rgba(38, 14, 10, 0.09)';
    ctx.fillRect(0, y, size, 1.5 + rand() * 3.2);
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 2, repeatY: 2, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, repeatX: 2, repeatY: 2, anisotropy }),
  };
}

/**
 * Generates authentic Song/Liao architectural architrave polychrome (`营造法式` 五彩遍装 / 碾玉装)
 * featuring `七朱八白`, mineral malachite green, earthy cinnabar, and Tang/Liao lotus medallions.
 */
function createLiaoFriezeTexture(THREE, anisotropy) {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Top malachite jade-green band, central cinnabar architrave, lower white-lime `七朱八白` rhythm band
  ctx.fillStyle = '#295747';
  ctx.fillRect(0, 0, w, 86);
  ctx.fillStyle = '#74261b';
  ctx.fillRect(0, 86, w, 126);
  ctx.fillStyle = '#d8cfb9';
  ctx.fillRect(0, 212, w, 44);

  // Fine mineral-gold & pale-jade dividing fillets
  ctx.fillStyle = '#deb96e';
  ctx.fillRect(0, 82, w, 6);
  ctx.fillRect(0, 208, w, 6);
  ctx.fillStyle = '#538973';
  ctx.fillRect(0, 12, w, 10);

  const bays = 4;
  const bw = w / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bw;
    const cx = x0 + bw * 0.5;

    // Upper band: repeating Song/Liao auspicious cloud-scroll wave
    ctx.strokeStyle = '#92bfa6';
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      const ux = x0 + 28 + k * ((bw - 56) / 3);
      ctx.beginPath();
      ctx.arc(ux, 52, 16, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Lower lintel: authentic `七朱八白` vertical alternating cinnabar & lime rhythm bars
    const segs = 15;
    const sw = (bw - 24) / segs;
    for (let k = 0; k < segs; k++) {
      ctx.fillStyle = k % 2 === 1 ? '#7c281c' : '#e1d9c6';
      ctx.fillRect(x0 + 12 + k * sw, 217, sw - 1.5, 34);
    }

    // Framed mineral green-and-gold lotus cartouche (宝相花锦纹) in each bay
    ctx.strokeStyle = '#e4cb8e';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 22, 102, bw - 44, 92);
    ctx.strokeStyle = '#38705c';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x0 + 30, 110, bw - 60, 76);

    // Central 8-petal lotus medallion
    ctx.fillStyle = '#265344';
    ctx.beginPath();
    ctx.arc(cx, 148, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e7cf93';
    ctx.lineWidth = 3;
    ctx.stroke();

    for (let p = 0; p < 8; p++) {
      const pa = (p / 8) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#dfb96a' : '#85b89e';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(pa) * 16, 148 + Math.sin(pa) * 16, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2d98c';
    ctx.beginPath();
    ctx.arc(cx, 148, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Flanking Song/Liao scrolling foliage tendrils
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = '#d9b86c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx + dir * 56, 148, 17, 0, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + dir * 74, 142, 10, Math.PI * 0.5, Math.PI * 1.9);
      ctx.stroke();
    }
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 3, repeatY: 1, anisotropy });
}

/**
 * Generates authentic Song/Liao straight-mullion wooden lattice doors (`辽代直棂格扇门`)
 * with rich carved lower wainscot panels (`裙板与绦环板`), brass nail-head studs, and warm paper panes.
 */
function createLiaoLatticeDoorTexture(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#682218';
  ctx.fillRect(0, 0, w, h);

  const panels = 4;
  const pad = 10;
  const pw = (w - pad * (panels + 1)) / panels;
  for (let i = 0; i < panels; i++) {
    const x = pad + i * (pw + pad);
    // Warm mulberry-paper lattice window pane (直棂格心)
    const pGrad = ctx.createLinearGradient(x, 20, x, 300);
    pGrad.addColorStop(0.0, '#d8cba8');
    pGrad.addColorStop(0.5, '#e2d7ba');
    pGrad.addColorStop(1.0, '#c8b896');
    ctx.fillStyle = pGrad;
    ctx.fillRect(x + 4, 20, pw - 8, 276);
    ctx.strokeStyle = '#662118';
    ctx.lineWidth = 5;
    ctx.strokeRect(x + 4, 20, pw - 8, 276);

    // Dense vertical straight mullions (辽宋直棂) + 3 horizontal rails + diamond waist ornament
    ctx.lineWidth = 2.8;
    const vSteps = 7;
    for (let v = 1; v < vSteps; v++) {
      const vx = x + 4 + (v / vSteps) * (pw - 8);
      ctx.beginPath();
      ctx.moveTo(vx, 20);
      ctx.lineTo(vx, 296);
      ctx.stroke();
    }
    for (const hy of [82, 162, 232]) {
      ctx.beginPath();
      ctx.moveTo(x + 4, hy);
      ctx.lineTo(x + pw - 4, hy);
      ctx.stroke();
    }

    // Carved decorative waist tablet (`绦环板`)
    ctx.fillStyle = '#531b13';
    ctx.fillRect(x + 4, 304, pw - 8, 34);
    ctx.strokeStyle = '#c89b4e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10, 310, pw - 20, 22);

    // Lower solid paneled wainscot (`障水板`) with carved recessed border & brass studs
    ctx.fillStyle = '#581c14';
    ctx.fillRect(x + 4, 346, pw - 8, 150);
    ctx.strokeStyle = '#a44832';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, 354, pw - 24, 134);
    ctx.strokeStyle = '#3b110c';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 18, 360, pw - 36, 122);

    // Subtle brass hinge & pull-ring dot on inner leaves
    if (i === 1 || i === 2) {
      ctx.fillStyle = '#d9b15c';
      ctx.beginPath();
      ctx.arc(i === 1 ? x + pw - 16 : x + 16, 322, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(THREE, c, { isColor: true, repeatX: 1, repeatY: 1, anisotropy });
}

function createLimePlasterWallMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = seededRandom(1058);

  // Warm weathered Shanxi lime-and-loess plaster wall (沧桑白灰抹面墙)
  ctx.fillStyle = '#dbd2c0';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle vertical rainwater staining near top and earthy splash near bottom
  const stain = ctx.createLinearGradient(0, 0, 0, size);
  stain.addColorStop(0.0, 'rgba(92, 82, 68, 0.14)');
  stain.addColorStop(0.18, 'rgba(92, 82, 68, 0.0)');
  stain.addColorStop(0.84, 'rgba(110, 92, 70, 0.0)');
  stain.addColorStop(1.0, 'rgba(104, 86, 66, 0.16)');
  ctx.fillStyle = stain;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1 + rand() * 4.8;
    ctx.fillStyle = rand() > 0.5
      ? `rgba(246, 240, 228, ${0.04 + rand() * 0.06})`
      : `rgba(144, 132, 114, ${0.04 + rand() * 0.06})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.round(112 + (rand() - 0.5) * 48);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 2, repeatY: 1, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, repeatX: 2, repeatY: 1, anisotropy }),
  };
}

function createStoneMasonryMaps(THREE, anisotropy, {
  baseRgb = [164, 158, 146],
  cols = 6,
  rows = 12,
  repeatX = 4,
  repeatY = 2,
  seed = 1059,
} = {}) {
  const size = 512;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  const rand = seededRandom(seed);

  ctx.fillStyle = `rgb(${baseRgb[0] - 36},${baseRgb[1] - 36},${baseRgb[2] - 34})`;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);

  const cw = size / cols;
  const rh = size / rows;
  for (let row = 0; row < rows; row++) {
    const off = (row % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = row * rh;
      const d = Math.round((rand() - 0.5) * 28);
      ctx.fillStyle = `rgb(${Math.min(255, Math.max(0, baseRgb[0] + d))},${Math.min(255, Math.max(0, baseRgb[1] + d))},${Math.min(255, Math.max(0, baseRgb[2] + d))})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      const bv = Math.round(168 + (rand() - 0.5) * 46);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX, repeatY, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, repeatX, repeatY, anisotropy }),
  };
}

/**
 * Generates carved Liao/Song Sumeru Stone Lotus & Cloud-Scroll Relief maps (`须弥座束腰莲瓣浮雕`)
 * for balustrades, platform moldings, and carved stone terrace panels.
 */
function createSumeruReliefMaps(THREE, anisotropy) {
  const size = 512;
  const c = makeCanvas(size, size);
  const b = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  ctx.fillStyle = '#dcd4c4';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Carved horizontal lotus-petal molding bands top & bottom + recessed waist niche frames
  const panels = 2;
  const pw = size / panels;
  for (let i = 0; i < panels; i++) {
    const x0 = i * pw;
    // Outer raised border
    ctx.strokeStyle = '#efe9dc';
    ctx.lineWidth = 10;
    ctx.strokeRect(x0 + 18, 22, pw - 36, size - 44);
    bCtx.strokeStyle = '#e8e8e8';
    bCtx.lineWidth = 10;
    bCtx.strokeRect(x0 + 18, 22, pw - 36, size - 44);

    // Recessed inner carved niche (`壶门`)
    ctx.fillStyle = '#c5bcab';
    ctx.fillRect(x0 + 36, 48, pw - 72, size - 96);
    bCtx.fillStyle = '#3c3c3c';
    bCtx.fillRect(x0 + 36, 48, pw - 72, size - 96);

    // Carved central lotus relief medallion
    const cx = x0 + pw * 0.5;
    const cy = size * 0.5;
    ctx.strokeStyle = '#ebe4d6';
    ctx.lineWidth = 7;
    bCtx.strokeStyle = '#ffffff';
    bCtx.lineWidth = 7;
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      const px = cx + Math.cos(a) * 52;
      const py = cy + Math.sin(a) * 62;
      ctx.beginPath();
      ctx.arc(px, py, 20, 0, Math.PI * 2);
      ctx.stroke();
      bCtx.beginPath();
      bCtx.arc(px, py, 20, 0, Math.PI * 2);
      bCtx.stroke();
    }
    ctx.fillStyle = '#e9e2d2';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    bCtx.fillStyle = '#ffffff';
    bCtx.beginPath();
    bCtx.arc(cx, cy, 28, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, repeatX: 2, repeatY: 1, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, repeatX: 2, repeatY: 1, anisotropy }),
  };
}

/**
 * Generates carved Shanxi stone Danbi Cloud-Lotus Relief ramp texture (`石雕祥云莲花御路`).
 */
function createDanbiReliefMaps(THREE, anisotropy) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  ctx.fillStyle = '#d4cbb8';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, w, h);

  // Double carved border frame
  ctx.strokeStyle = '#ece6d8';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  bCtx.strokeStyle = '#e5e5e5';
  bCtx.lineWidth = 14;
  bCtx.strokeRect(20, 20, w - 40, h - 40);

  // Ascending swirling auspicious clouds + central sacred lotus emblem
  for (let row = 0; row < 4; row++) {
    const cy = 92 + row * 108;
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = '#eee8da';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(w * 0.5 + dir * 88, cy, 34, 0, Math.PI * 1.5);
      ctx.stroke();

      bCtx.strokeStyle = '#ffffff';
      bCtx.lineWidth = 9;
      bCtx.beginPath();
      bCtx.arc(w * 0.5 + dir * 88, cy, 34, 0, Math.PI * 1.5);
      bCtx.stroke();
    }
    ctx.fillStyle = '#ebe4d6';
    ctx.beginPath();
    ctx.arc(w * 0.5, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    bCtx.fillStyle = '#ffffff';
    bCtx.beginPath();
    bCtx.arc(w * 0.5, cy, 24, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy }),
    bumpMap: finalizeTexture(THREE, b, { isColor: false, clamp: true, anisotropy }),
  };
}

/**
 * Generates subtle hammered wrought-iron bump texture for the 14m cast-iron spire & chains.
 */
function createHammeredIronBumpMap(THREE, anisotropy) {
  const size = 256;
  const b = makeCanvas(size, size);
  const bCtx = b.getContext('2d');
  const rand = seededRandom(1062);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.5 + rand() * 5.5;
    const v = Math.round(92 + rand() * 78);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    bCtx.beginPath();
    bCtx.arc(x, y, rad, 0, Math.PI * 2);
    bCtx.fill();
  }
  return finalizeTexture(THREE, b, { isColor: false, repeatX: 3, repeatY: 6, anisotropy });
}

/**
 * Generates authentic historical imperial plaques of Yingxian Wooden Pagoda:
 * 「释迦塔」「峻极神工」「天下奇观」「万古观瞻」「佛宫寺」「大雄宝殿」
 * with carved gilded cloud-corner ornaments, shadow-carved calligraphy, and red imperial seal.
 */
export function createPagodaPlaqueMaterial(THREE, titleZh, {
  isVertical = false,
  bgHex = '#142034',
  borderHex = '#d8aa44',
  textHex = '#f7d876',
  anisotropy = 4,
} = {}) {
  const w = isVertical ? 240 : 512;
  const h = isVertical ? 460 : 212;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Carved outer golden dragon border & deep indigo/lacquer ground
  const frameGrad = ctx.createLinearGradient(0, 0, w, h);
  frameGrad.addColorStop(0.0, '#ecc664');
  frameGrad.addColorStop(0.5, borderHex);
  frameGrad.addColorStop(1.0, '#a87d28');
  ctx.fillStyle = frameGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = bgHex;
  ctx.fillRect(15, 15, w - 30, h - 30);

  ctx.strokeStyle = '#f4d170';
  ctx.lineWidth = 4;
  ctx.strokeRect(23, 23, w - 46, h - 46);
  ctx.strokeStyle = 'rgba(244, 209, 112, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Corner gilded cloud frets (`云纹拐角`)
  const corners = [
    [32, 32],
    [w - 32, 32],
    [32, h - 32],
    [w - 32, h - 32],
  ];
  ctx.fillStyle = '#e7c162';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Red Imperial Seal Stamp (`御印`)
  ctx.fillStyle = '#a8261c';
  if (isVertical) {
    ctx.fillRect(w * 0.5 - 12, 38, 24, 24);
    ctx.strokeStyle = '#f2c96c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w * 0.5 - 10, 40, 20, 20);
  } else {
    ctx.fillRect(w * 0.5 - 13, 35, 26, 22);
    ctx.strokeStyle = '#f2c96c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w * 0.5 - 11, 37, 22, 18);
  }

  // Carved-relief gilded calligraphy
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(titleZh || '释迦塔');

  const drawChar = (ch, x, y, fontSize) => {
    ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif`;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fillText(ch, x + 2.5, y + 3);
    ctx.fillStyle = textHex;
    ctx.fillText(ch, x, y);
  };

  if (isVertical) {
    const fontSize = chars.length <= 3 ? 78 : 60;
    const span = h - 138;
    const step = span / Math.max(1, chars.length);
    const startY = 82 + step * 0.5;
    chars.forEach((ch, idx) => drawChar(ch, w * 0.5, startY + idx * step, fontSize));
  } else {
    const fontSize = chars.length <= 3 ? 86 : 74;
    const span = w - 96;
    const step = span / Math.max(1, chars.length);
    const startX = 48 + step * 0.5;
    chars.forEach((ch, idx) => drawChar(ch, startX + idx * step, h * 0.56, fontSize));
  }

  const tex = finalizeTexture(THREE, c, { isColor: true, clamp: true, anisotropy });
  return new THREE.MeshStandardMaterial({
    name: `yx_plaque_${titleZh}`,
    color: 0xffffff,
    map: tex,
    roughness: 0.30,
    metalness: 0.32,
  });
}

export function createYingxianMaterials(THREE, renderer) {
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
    : 4;

  const greyTileMaps = createGreyClayTileMaps(THREE, maxAniso, { repeatX: 3.4, repeatY: 2.0 });
  const timberMaps = createAgedLiaoTimberMaps(THREE, maxAniso);
  const friezeMap = createLiaoFriezeTexture(THREE, maxAniso);
  const latticeMap = createLiaoLatticeDoorTexture(THREE, maxAniso);
  const limeMaps = createLimePlasterWallMaps(THREE, maxAniso);
  const stoneMaps = createStoneMasonryMaps(THREE, maxAniso, {
    baseRgb: [176, 170, 158],
    cols: 6,
    rows: 10,
    repeatX: 4,
    repeatY: 1.8,
    seed: 1059,
  });
  const sumeruMaps = createSumeruReliefMaps(THREE, maxAniso);
  const danbiMaps = createDanbiReliefMaps(THREE, maxAniso);
  const ironBump = createHammeredIronBumpMap(THREE, maxAniso);
  const brickMaps = createStoneMasonryMaps(THREE, maxAniso, {
    baseRgb: [120, 124, 128],
    cols: 8,
    rows: 16,
    repeatX: 6,
    repeatY: 3,
    seed: 1060,
  });
  const courtMaps = createStoneMasonryMaps(THREE, maxAniso, {
    baseRgb: [168, 160, 146],
    cols: 8,
    rows: 12,
    repeatX: 26,
    repeatY: 34,
    seed: 1061,
  });

  const botanical = createSharedBotanicalMaterials(THREE, renderer);
  const plaqueCache = new Map();

  const materials = {
    ...botanical.materials,
    // Architectural tiles & ridges (辽代青灰陶瓦与绿琉璃脊饰)
    greyTile: new THREE.MeshStandardMaterial({
      name: 'yx_grey_clay_tile',
      color: 0xffffff,
      map: greyTileMaps.map,
      bumpMap: greyTileMaps.bumpMap,
      bumpScale: 0.42,
      roughnessMap: greyTileMaps.roughnessMap,
      roughness: 0.58,
      metalness: 0.09,
      side: THREE.DoubleSide,
    }),

    // Alias for Fogong Temple rectangular halls (佛宫寺山门/钟鼓楼/大雄宝殿)
    goldTile: new THREE.MeshStandardMaterial({
      name: 'yx_hall_grey_tile',
      color: 0xffffff,
      map: greyTileMaps.map,
      bumpMap: greyTileMaps.bumpMap,
      bumpScale: 0.36,
      roughness: 0.56,
      metalness: 0.10,
    }),

    greyRidge: new THREE.MeshStandardMaterial({
      name: 'yx_grey_ridge',
      color: 0x3b4249,
      roughness: 0.44,
      metalness: 0.18,
    }),

    // Liao celadon-green glazed ridge ornaments, corner beasts & tile drip-caps (辽代绿琉璃脊饰与瓦当)
    goldRidge: new THREE.MeshStandardMaterial({
      name: 'yx_celadon_ridge_accent',
      color: 0x3d6d58,
      roughness: 0.28,
      metalness: 0.22,
      envMapIntensity: 1.35,
    }),

    // Warm ochre-amber glazed Liao roof-beast glaze accent (黄绿三彩脊兽)
    glazeAmber: new THREE.MeshStandardMaterial({
      name: 'yx_liao_amber_glaze',
      color: 0xc88d36,
      roughness: 0.26,
      metalness: 0.24,
      envMapIntensity: 1.35,
    }),

    // Aged Liao cinnabar timber & structural columns (千年红松大木作)
    liaoTimber: new THREE.MeshStandardMaterial({
      name: 'yx_liao_timber',
      color: 0xffffff,
      map: timberMaps.map,
      bumpMap: timberMaps.bumpMap,
      bumpScale: 0.18,
      roughness: 0.60,
      metalness: 0.05,
    }),

    lacquerColumn: new THREE.MeshStandardMaterial({
      name: 'yx_lacquer_column',
      color: 0x7c291e,
      map: timberMaps.map,
      bumpMap: timberMaps.bumpMap,
      bumpScale: 0.14,
      roughness: 0.44,
      metalness: 0.06,
    }),

    darkTimber: new THREE.MeshStandardMaterial({
      name: 'yx_dark_structural_timber',
      color: 0x482218,
      map: timberMaps.map,
      roughness: 0.72,
      metalness: 0.04,
    }),

    rafterWood: new THREE.MeshStandardMaterial({
      name: 'yx_rafter_wood',
      color: 0x62261c,
      roughness: 0.64,
      metalness: 0.05,
    }),

    // Song/Liao polychrome dougong & frieze (辽宋斗拱与彩画额枋)
    dougongBlueGreen: new THREE.MeshStandardMaterial({
      name: 'yx_liao_dougong_green',
      color: 0x2c5e50,
      roughness: 0.56,
      metalness: 0.06,
    }),

    dougongOchre: new THREE.MeshStandardMaterial({
      name: 'yx_liao_dougong_ochre',
      color: 0xcda764,
      roughness: 0.50,
      metalness: 0.12,
    }),

    hexiFrieze: new THREE.MeshStandardMaterial({
      name: 'yx_liao_frieze',
      color: 0xffffff,
      map: friezeMap,
      roughness: 0.52,
      metalness: 0.08,
    }),

    // Lime-plaster walls & straight-mullion Liao lattice doors
    limePlaster: new THREE.MeshStandardMaterial({
      name: 'yx_lime_plaster',
      color: 0xffffff,
      map: limeMaps.map,
      bumpMap: limeMaps.bumpMap,
      bumpScale: 0.14,
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    vermilionWall: new THREE.MeshStandardMaterial({
      name: 'yx_temple_vermilion_wall',
      color: 0x842f23,
      map: limeMaps.map,
      bumpMap: limeMaps.bumpMap,
      bumpScale: 0.10,
      roughness: 0.78,
      metalness: 0.03,
    }),

    latticeDoor: new THREE.MeshStandardMaterial({
      name: 'yx_liao_lattice_door',
      color: 0xffffff,
      map: latticeMap,
      roughness: 0.54,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),

    // Shanxi stone masonry, carved Sumeru relief, Danbi ramp, brick, and courtyard paving
    whiteMarble: new THREE.MeshStandardMaterial({
      name: 'yx_shanxi_stone',
      color: 0xffffff,
      map: stoneMaps.map,
      bumpMap: stoneMaps.bumpMap,
      bumpScale: 0.20,
      roughness: 0.72,
      metalness: 0.02,
    }),

    marbleRelief: new THREE.MeshStandardMaterial({
      name: 'yx_carved_sumeru_relief',
      color: 0xffffff,
      map: sumeruMaps.map,
      bumpMap: sumeruMaps.bumpMap,
      bumpScale: 0.34,
      roughness: 0.64,
      metalness: 0.03,
    }),

    danbiRelief: new THREE.MeshStandardMaterial({
      name: 'yx_carved_danbi_relief',
      color: 0xffffff,
      map: danbiMaps.map,
      bumpMap: danbiMaps.bumpMap,
      bumpScale: 0.38,
      roughness: 0.60,
      metalness: 0.04,
    }),

    greyBrick: new THREE.MeshStandardMaterial({
      name: 'yx_liao_grey_brick',
      color: 0xffffff,
      map: brickMaps.map,
      bumpMap: brickMaps.bumpMap,
      bumpScale: 0.22,
      roughness: 0.82,
      metalness: 0.02,
    }),

    stoneBase: new THREE.MeshStandardMaterial({
      name: 'yx_stone_base',
      color: 0x89847b,
      roughness: 0.84,
      metalness: 0.02,
    }),

    courtyardPaving: new THREE.MeshStandardMaterial({
      name: 'yx_courtyard_paving',
      color: 0xffffff,
      map: courtMaps.map,
      bumpMap: courtMaps.bumpMap,
      bumpScale: 0.12,
      roughness: 0.86,
      metalness: 0.02,
    }),

    imperialWalkway: new THREE.MeshStandardMaterial({
      name: 'yx_axial_stoneway',
      color: 0xd8d1c2,
      map: stoneMaps.map,
      bumpMap: stoneMaps.bumpMap,
      bumpScale: 0.10,
      roughness: 0.68,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),

    // Forged cast-iron spire (14m 铁刹), chains, gilded Sakyamuni Buddha, crimson robe & wind-bells
    castIron: new THREE.MeshStandardMaterial({
      name: 'yx_cast_iron_spire',
      color: 0x2c3138,
      bumpMap: ironBump,
      bumpScale: 0.14,
      roughness: 0.36,
      metalness: 0.88,
      envMapIntensity: 1.45,
    }),

    gildedBronze: new THREE.MeshStandardMaterial({
      name: 'yx_gilded_buddha_gold',
      color: 0xe6b548,
      roughness: 0.22,
      metalness: 0.90,
      envMapIntensity: 1.55,
    }),

    buddhaCrimsonRobe: new THREE.MeshStandardMaterial({
      name: 'yx_buddha_crimson_lacquer',
      color: 0x8c2318,
      roughness: 0.36,
      metalness: 0.25,
      envMapIntensity: 1.1,
    }),

    buddhaBlueHair: new THREE.MeshStandardMaterial({
      name: 'yx_buddha_lapis_hair',
      color: 0x1a2844,
      roughness: 0.48,
      metalness: 0.18,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      name: 'yx_aged_bronze',
      color: 0x564b3a,
      bumpMap: ironBump,
      bumpScale: 0.08,
      roughness: 0.36,
      metalness: 0.80,
      envMapIntensity: 1.15,
    }),

    lanternPaper: new THREE.MeshStandardMaterial({
      name: 'yx_lantern_paper',
      color: 0xf7d89c,
      roughness: 0.44,
      metalness: 0.0,
    }),

    // Northern Shanxi Loess Earth, Pines & Distant Hengshan Mountain Range
    earthGround: new THREE.MeshStandardMaterial({
      name: 'yx_shanxi_loess_earth',
      color: 0xbba98d,
      roughness: 0.94,
      metalness: 0.0,
    }),

    parkGrass: new THREE.MeshStandardMaterial({
      name: 'yx_temple_ground',
      color: 0x878368,
      roughness: 0.92,
      metalness: 0.0,
    }),

    mountainStone: new THREE.MeshStandardMaterial({
      name: 'yx_hengshan_mountain',
      color: 0x7a7871,
      roughness: 0.95,
      metalness: 0.0,
    }),

    mountainFoothill: new THREE.MeshStandardMaterial({
      name: 'yx_hengshan_foothill',
      color: 0x8e8677,
      roughness: 0.96,
      metalness: 0.0,
    }),

    pineFoliage: new THREE.MeshStandardMaterial({
      name: 'yx_shanxi_pine_foliage',
      color: 0x354d34,
      roughness: 0.88,
      metalness: 0.0,
    }),

    bark: new THREE.MeshStandardMaterial({
      name: 'yx_pine_bark',
      color: 0x594637,
      roughness: 0.92,
      metalness: 0.0,
    }),

    getPlaque(titleZh, opts = {}) {
      const key = `${titleZh}_${opts.isVertical ? 'v' : 'h'}_${opts.bgHex || 'def'}`;
      if (!plaqueCache.has(key)) {
        plaqueCache.set(key, createPagodaPlaqueMaterial(THREE, titleZh, { ...opts, anisotropy: maxAniso }));
      }
      return plaqueCache.get(key);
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
