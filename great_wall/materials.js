/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Museum-Grade Procedural PBR Material & Canvas Texture Library
 *
 * Upgraded Northern Frontier Fortification Materiality:
 *   - Ming Fired Grey Fortification Brick (`明代青灰城砖`) with lime mortar, kiln-stamp variations & moss patina
 *   - Chiseled Yanshan Granite Ashlar (`燕山花岗岩条石`) for battered foundation courses & obstacle walls
 *   - Weathered Blue-Grey Flagstone Rampart Deck (`城顶青石马道与好汉坡石阶`)
 *   - Carved Yuan-Dynasty White Marble Relief (`居庸关云台汉白玉浮雕`) for Cloud Platform & Guardian Lions
 *   - Ming Barrel-Tile Grey Glazed Roofs (`筒瓦灰顶`) with drip-tile (`瓦当`) eaves & satin ridge highlights
 *   - Weathered Crimson Lacquer Timber (`雄关朱红柱木`), Exposed Rafter Wood (`檐椽木`), & Ming Xuanzi Frieze (`青绿旋子彩画`)
 *   - Iron-Studded Fortress Gate Leaves (`包铁铜钉朱红城门`), Cast-Iron Ming Cannons (`红夷铁炮`) & Bronze Cauldrons
 *   - Crisp Stone-Carved & Gold-on-Lapis Plaques (`天下第一雄关` / `居庸关` / `北门锁钥` / `居庸叠翠`)
 */

import { createSharedBotanicalMaterials } from '../shared_assets/botanical_kit.js';

function makeCanvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function finalizeTexture(THREE, canvas, {
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  anisotropy = 4,
} = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Ming Fired Grey Fortification Brick (`明代城砖`) — staggered bond with lime-glutinous-rice mortar & patina
 */
function buildMingBrickMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  // Pale weathered糯米灰浆 (sticky-rice lime mortar) base
  ctx.fillStyle = '#aba496';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#3c3c3c';
  bctx.fillRect(0, 0, w, h);

  const rows = 16;
  const cols = 8;
  const rh = h / rows;
  const cw = w / cols;
  const mortar = 3;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * cw + offset;
      const by = r * rh;
      const rnd = hash2(c + 13, r + 7);
      const tone = 108 + Math.floor(rnd * 42);
      const warm = Math.floor((hash2(r * 3, c * 5) - 0.45) * 16);
      const cr = Math.min(204, Math.max(66, tone + warm + 3));
      const cg = Math.min(200, Math.max(66, tone + Math.floor(warm * 0.65)));
      const cb = Math.min(196, Math.max(66, tone - Math.floor(warm * 0.45) - 2));

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, cw - mortar, rh - mortar);

      // Subtle upper highlight & lower shadow bevel on each Ming brick
      ctx.fillStyle = 'rgba(255,250,242,0.11)';
      ctx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, cw - mortar, 2.5);
      ctx.fillStyle = 'rgba(26,24,22,0.19)';
      ctx.fillRect(bx + mortar * 0.5, by + rh - mortar * 0.5 - 3, cw - mortar, 3);

      // Occasional alpine lichen / rain-wash patina
      if (rnd > 0.76) {
        ctx.fillStyle = 'rgba(82,92,68,0.15)';
        ctx.fillRect(bx + mortar, by + mortar, cw - mortar * 2, rh - mortar * 2);
      } else if (rnd < 0.14) {
        ctx.fillStyle = 'rgba(155,142,122,0.13)';
        ctx.fillRect(bx + mortar, by + mortar, cw - mortar * 2, rh - mortar * 2);
      }

      const bVal = 172 + Math.floor(rnd * 58);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(bx + mortar, by + mortar, cw - mortar * 2, rh - mortar * 2);
    }
  }

  for (let i = 0; i < 2800; i++) {
    const x = hash2(i, 1.3) * w;
    const y = hash2(i, 4.7) * h;
    const a = 0.04 + hash2(i, 8.9) * 0.08;
    ctx.fillStyle = hash2(i, 2.2) > 0.5 ? `rgba(255,250,240,${a})` : `rgba(34,32,30,${a})`;
    ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Chiseled Yanshan Granite Ashlar (`花岗岩条石`) — heavy dressed foundation blocks
 */
function buildGraniteAshlarMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#787369';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#343434';
  bctx.fillRect(0, 0, w, h);

  const rows = 8;
  const cols = 4;
  const rh = h / rows;
  const cw = w / cols;
  const seam = 4;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.48);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off;
      const y = r * rh;
      const rnd = hash2(c * 7 + 5, r * 11 + 3);
      const base = 136 + Math.floor(rnd * 42);
      const warm = Math.floor((hash2(r, c * 9) - 0.35) * 18);
      ctx.fillStyle = `rgb(${base + warm + 5},${base + Math.floor(warm * 0.7)},${base - 4})`;
      ctx.fillRect(x + seam * 0.5, y + seam * 0.5, cw - seam, rh - seam);

      ctx.strokeStyle = 'rgba(38,34,30,0.11)';
      ctx.lineWidth = 1.2;
      for (let k = 6; k < rh - 6; k += 7) {
        ctx.beginPath();
        ctx.moveTo(x + seam, y + k);
        ctx.lineTo(x + cw - seam, y + k + (hash2(c + k, r) - 0.5) * 3);
        ctx.stroke();
      }

      const bVal = 182 + Math.floor(rnd * 54);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x + seam, y + seam, cw - seam * 2, rh - seam * 2);
    }
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 1, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 1, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Rampart Flagstone Deck (`城顶青石马道`)
 */
function buildFlagstoneMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#878278';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#3d3d3d';
  bctx.fillRect(0, 0, w, h);

  const rows = 10;
  const cols = 6;
  const rh = h / rows;
  const cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const rnd = hash2(c + 21, r + 33);
      const v = 130 + Math.floor(rnd * 36);
      ctx.fillStyle = `rgb(${v + 4},${v + 2},${v - 2})`;
      ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      const bv = 188 + Math.floor(rnd * 48);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 8, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 8, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Carved White Marble Lotus & Cloud Relief (`居庸关云台汉白玉浮雕`)
 */
function buildMarbleReliefMaps(THREE, maxAniso) {
  const w = 512;
  const h = 256;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#e5e0d4';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, w, h);

  // Upper & lower carved lotus-petal borders
  ctx.fillStyle = '#cbc3b3';
  ctx.fillRect(0, 0, w, 24);
  ctx.fillRect(0, h - 24, w, 24);
  bctx.fillStyle = '#d0d0d0';
  bctx.fillRect(0, 4, w, 16);
  bctx.fillRect(0, h - 20, w, 16);

  const panels = 4;
  const pw = w / panels;
  for (let i = 0; i < panels; i++) {
    const x0 = i * pw;
    ctx.strokeStyle = '#b4ab99';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 10, 32, pw - 20, h - 64);

    bctx.strokeStyle = '#e6e6e6';
    bctx.lineWidth = 5;
    bctx.strokeRect(x0 + 10, 32, pw - 20, h - 64);

    // Auspicious cloud-scroll & lotus relief medallion
    const cx = x0 + pw * 0.5;
    const cy = h * 0.5;
    for (const r of [38, 24, 11]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#beb5a3';
      ctx.lineWidth = 3;
      ctx.stroke();

      bctx.beginPath();
      bctx.arc(cx, cy, r, 0, Math.PI * 2);
      bctx.strokeStyle = '#f2f2f2';
      bctx.lineWidth = 4;
      bctx.stroke();
    }
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 1, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 1, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Northern Imperial Barrel Roof Tiles (`明代灰青筒瓦`)
 */
function buildGreyTileMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  const cols = 16;
  const cw = w / cols;
  for (let c = 0; c < cols; c++) {
    const x = c * cw;
    const g = ctx.createLinearGradient(x, 0, x + cw, 0);
    g.addColorStop(0, '#383e46');
    g.addColorStop(0.28, '#636b75');
    g.addColorStop(0.54, '#7d8792');
    g.addColorStop(0.82, '#4e555e');
    g.addColorStop(1, '#31373f');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, cw, h);

    const bg = bctx.createLinearGradient(x, 0, x + cw, 0);
    bg.addColorStop(0, '#404040');
    bg.addColorStop(0.48, '#ededed');
    bg.addColorStop(1, '#343434');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, cw, h);
  }

  const courses = 14;
  const ch = h / courses;
  for (let r = 0; r < courses; r++) {
    const y = r * ch;
    ctx.fillStyle = 'rgba(18,22,26,0.36)';
    ctx.fillRect(0, y, w, 3.2);
    ctx.fillStyle = 'rgba(218,226,235,0.16)';
    ctx.fillRect(0, y + 3.2, w, 2.0);
    bctx.fillStyle = '#202020';
    bctx.fillRect(0, y, w, 3.5);
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 3, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 3, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Ming Xuanzi Military Polychrome Eave Frieze (`明代青绿旋子彩画`)
 */
function buildXuanziFriezeMap(THREE, maxAniso) {
  const w = 512;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1b3b52';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#215747';
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  ctx.fillStyle = '#8b2b22';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillRect(0, h - 14, w, 14);
  ctx.fillStyle = '#d8b354';
  ctx.fillRect(0, 14, w, 6);
  ctx.fillRect(0, h - 20, w, 6);
  ctx.fillRect(0, h * 0.54, w, 4);

  const cells = 4;
  const cellW = w / cells;
  for (let i = 0; i < cells; i++) {
    const cx = (i + 0.5) * cellW;
    const cy = h * 0.36;

    ctx.strokeStyle = '#dcb75a';
    ctx.lineWidth = 3;
    ctx.strokeRect(i * cellW + 8, 24, cellW - 16, h - 48);

    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#195a4c';
    ctx.fill();
    ctx.strokeStyle = '#e8c86c';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#224a6c';
    ctx.fill();
    ctx.strokeStyle = '#f2da8a';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e7c05e';
    ctx.fill();

    ctx.fillStyle = '#e0bd62';
    ctx.fillRect(cx - 26, h * 0.68, 52, 6);
    ctx.fillRect(cx - 14, h * 0.77, 28, 4);
  }

  return finalizeTexture(THREE, c, { repeatX: 3, repeatY: 1, isColor: true, anisotropy: maxAniso });
}

/**
 * Weathered Crimson Fortress Timber (`雄关朱红柱木`)
 */
function buildCrimsonTimberMaps(THREE, maxAniso) {
  const w = 256;
  const h = 256;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#82251e';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  for (let x = 0; x < w; x += 2) {
    const n = hash2(x, 3.1);
    ctx.fillStyle = n > 0.5 ? `rgba(166,54,40,${0.06 + n * 0.08})` : `rgba(52,12,10,${0.08 + n * 0.08})`;
    ctx.fillRect(x, 0, 2, h);
    const bv = 110 + Math.floor(n * 42);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, 0, 2, h);
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 1, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 1, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Heavy Iron-Studded Fortress Gate Wood (`包铁铜钉朱红城门`)
 */
function buildFortressGateMap(THREE, maxAniso) {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#6f1f19';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(28,8,6,0.45)';
  ctx.lineWidth = 3;
  for (let x = 32; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  ctx.fillStyle = '#2b2928';
  for (const y of [44, 190, 340, 468]) {
    ctx.fillRect(0, y, w, 16);
  }

  // 7x5 Gilded Brass Gate Studs (`门钉`) + Brass Ring Knocker (`铺首衔环`)
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      const gx = 28 + col * 50;
      const gy = 86 + r * 54;
      const grad = ctx.createRadialGradient(gx - 3, gy - 3, 2, gx, gy, 10);
      grad.addColorStop(0, '#f5dd8c');
      grad.addColorStop(0.6, '#bc913a');
      grad.addColorStop(1, '#584116');
      ctx.beginPath();
      ctx.arc(gx, gy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.54, 22, 0, Math.PI * 2);
  ctx.strokeStyle = '#e5be58';
  ctx.lineWidth = 6;
  ctx.stroke();

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, isColor: true, anisotropy: maxAniso });
}

/**
 * Carved Wooden Lattice Window (`格栅箭窗`)
 */
function buildLatticeWindowMap(THREE, maxAniso) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#2b2019';
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createLinearGradient(0, 0, 0, h);
  glow.addColorStop(0, '#8d6e4a');
  glow.addColorStop(0.65, '#5b432d');
  glow.addColorStop(1, '#362318');
  ctx.fillStyle = glow;
  ctx.fillRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = '#7e251d';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  ctx.strokeStyle = '#6e2018';
  ctx.lineWidth = 5;
  for (let x = 42; x < w - 20; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x, h - 14);
    ctx.stroke();
  }
  for (let y = 42; y < h - 20; y += 34) {
    ctx.beginPath();
    ctx.moveTo(14, y);
    ctx.lineTo(w - 14, y);
    ctx.stroke();
  }

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, isColor: true, anisotropy: maxAniso });
}

/**
 * Yanshan Mountain Rock Strata & Moss Texture (`燕山峻岭岩纹`)
 */
function buildMountainRockMap(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * h;
    const tone = 162 + Math.floor(hash2(i, 9.2) * 60);
    ctx.fillStyle = `rgba(${tone},${tone - 3},${tone - 8},0.36)`;
    ctx.fillRect(0, y, w, 4 + hash2(i, 2.7) * 10);
  }
  for (let i = 0; i < 3600; i++) {
    const x = hash2(i, 5.1) * w;
    const y = hash2(i, 7.3) * h;
    const s = 2 + hash2(i, 1.9) * 5;
    ctx.fillStyle = hash2(i, 3.8) > 0.5 ? 'rgba(255,252,245,0.13)' : 'rgba(38,34,30,0.15)';
    ctx.fillRect(x, y, s, s * 0.6);
  }

  return finalizeTexture(THREE, c, { repeatX: 14, repeatY: 14, isColor: true, anisotropy: maxAniso });
}

/**
 * Crisp Calligraphy Stone / Imperial Plaque (`天下第一雄关` / `居庸关` / `北门锁钥` / `居庸叠翠`)
 */
function buildPlaqueTexture(THREE, text, { style = 'stone', vertical = false, maxAniso = 4 } = {}) {
  const w = vertical ? 256 : 768;
  const h = vertical ? 640 : 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (style === 'imperial') {
    ctx.fillStyle = '#14223a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dfb852';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.fillStyle = '#f2d478';
  } else {
    ctx.fillStyle = '#dbd6ca';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#968f82';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = '#6c665b';
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    ctx.fillStyle = '#2b2722';
  }

  const chars = Array.from(text);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (vertical) {
    const fontSize = chars.length <= 4 ? 98 : 78;
    ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif`;
    const span = h - 150;
    chars.forEach((ch, idx) => {
      const cy = chars.length === 1 ? h * 0.5 : 75 + (idx / (chars.length - 1)) * span;
      ctx.fillText(ch, w * 0.5, cy);
    });
  } else {
    const fontSize = chars.length <= 3 ? 124 : chars.length <= 4 ? 104 : 84;
    ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif`;
    const span = w - 130;
    chars.forEach((ch, idx) => {
      const cx = chars.length === 1 ? w * 0.5 : 65 + (idx / (chars.length - 1)) * span;
      if (style === 'imperial') {
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
      }
      ctx.fillText(ch, cx, h * 0.52);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Ming Military Banner Texture (`明` / `戚`)
 */
function buildMilitaryBannerTexture(THREE, char = '明', maxAniso = 4) {
  const w = 256;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = char === '戚' ? '#1f3958' : '#9e261c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e0b74f';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#dcb44a';
  ctx.fill();
  ctx.fillStyle = '#241812';
  ctx.font = '700 112px "Songti SC", "Noto Serif SC", "SimSun", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, w * 0.5, h * 0.50);

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Organic Dappled Leaf-Cluster Canopy Maps (`苍松与八达岭红叶树冠肌理`)
 */
function buildFoliageCanopyMaps(THREE, maxAniso) {
  const size = 256;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#c8c8c4';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#787878';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = hash2(i, 4.7) * size;
    const y = hash2(i, 11.3) * size;
    const r = 6 + hash2(i, 19.1) * 14;
    const shade = 155 + Math.floor(hash2(i, 27.9) * 90);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${shade},${shade},${Math.max(140, shade - 8)})`;
    ctx.fill();

    const bv = 90 + Math.floor(hash2(i, 33.5) * 135);
    bctx.beginPath();
    bctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fill();
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

export function createGreatWallMaterials(THREE, renderer) {
  const maxAniso = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  const textures = [];
  const track = (t) => {
    if (t) textures.push(t);
    return t;
  };

  const brick = buildMingBrickMaps(THREE, maxAniso);
  track(brick.map);
  track(brick.bumpMap);

  const granite = buildGraniteAshlarMaps(THREE, maxAniso);
  track(granite.map);
  track(granite.bumpMap);

  const flagstone = buildFlagstoneMaps(THREE, maxAniso);
  track(flagstone.map);
  track(flagstone.bumpMap);

  const marbleRelief = buildMarbleReliefMaps(THREE, maxAniso);
  track(marbleRelief.map);
  track(marbleRelief.bumpMap);

  const greyTile = buildGreyTileMaps(THREE, maxAniso);
  track(greyTile.map);
  track(greyTile.bumpMap);

  const xuanziMap = track(buildXuanziFriezeMap(THREE, maxAniso));

  const timber = buildCrimsonTimberMaps(THREE, maxAniso);
  track(timber.map);
  track(timber.bumpMap);

  const gateMap = track(buildFortressGateMap(THREE, maxAniso));
  const latticeMap = track(buildLatticeWindowMap(THREE, maxAniso));
  const mountainMap = track(buildMountainRockMap(THREE, maxAniso));
  const foliage = buildFoliageCanopyMaps(THREE, maxAniso);
  track(foliage.map);
  track(foliage.bumpMap);
  const bannerMing = track(buildMilitaryBannerTexture(THREE, '明', maxAniso));
  const bannerQi = track(buildMilitaryBannerTexture(THREE, '戚', maxAniso));

  const botanical = createSharedBotanicalMaterials(THREE, renderer);
  const plaqueCache = new Map();

  const materials = {
    ...botanical.materials,
    mingBrick: new THREE.MeshStandardMaterial({
      map: brick.map,
      bumpMap: brick.bumpMap,
      bumpScale: 0.15,
      roughness: 0.86,
      metalness: 0.02,
    }),
    copingBrick: new THREE.MeshStandardMaterial({
      color: 0x73706a,
      bumpMap: flagstone.bumpMap,
      bumpScale: 0.08,
      roughness: 0.80,
      metalness: 0.03,
    }),
    graniteAshlar: new THREE.MeshStandardMaterial({
      map: granite.map,
      bumpMap: granite.bumpMap,
      bumpScale: 0.18,
      roughness: 0.90,
      metalness: 0.02,
    }),
    stoneSpout: new THREE.MeshStandardMaterial({
      color: 0x868279,
      map: granite.map,
      bumpMap: granite.bumpMap,
      bumpScale: 0.14,
      roughness: 0.88,
      metalness: 0.02,
    }),
    flagstoneDeck: new THREE.MeshStandardMaterial({
      map: flagstone.map,
      bumpMap: flagstone.bumpMap,
      bumpScale: 0.12,
      roughness: 0.88,
      metalness: 0.02,
    }),
    carvedMarble: new THREE.MeshStandardMaterial({
      color: 0xe6e1d5,
      bumpMap: granite.bumpMap,
      bumpScale: 0.05,
      roughness: 0.64,
      metalness: 0.03,
    }),
    marbleRelief: new THREE.MeshStandardMaterial({
      map: marbleRelief.map,
      bumpMap: marbleRelief.bumpMap,
      bumpScale: 0.14,
      roughness: 0.62,
      metalness: 0.03,
    }),
    darkArchInterior: new THREE.MeshStandardMaterial({
      color: 0x22201e,
      roughness: 0.96,
      metalness: 0.0,
    }),
    greyRoofTile: new THREE.MeshPhysicalMaterial({
      map: greyTile.map,
      bumpMap: greyTile.bumpMap,
      bumpScale: 0.16,
      roughness: 0.35,
      metalness: 0.06,
      clearcoat: 0.38,
      clearcoatRoughness: 0.26,
      side: THREE.DoubleSide,
    }),
    greyRidge: new THREE.MeshStandardMaterial({
      color: 0x5c646e,
      roughness: 0.42,
      metalness: 0.08,
    }),
    crimsonLacquer: new THREE.MeshPhysicalMaterial({
      map: timber.map,
      bumpMap: timber.bumpMap,
      bumpScale: 0.05,
      roughness: 0.40,
      metalness: 0.04,
      clearcoat: 0.30,
      clearcoatRoughness: 0.30,
    }),
    rafterWood: new THREE.MeshStandardMaterial({
      color: 0x6b281e,
      roughness: 0.66,
      metalness: 0.02,
    }),
    darkTimber: new THREE.MeshStandardMaterial({
      color: 0x3b261c,
      roughness: 0.78,
      metalness: 0.02,
    }),
    xuanziFrieze: new THREE.MeshStandardMaterial({
      map: xuanziMap,
      roughness: 0.54,
      metalness: 0.06,
    }),
    dougongJade: new THREE.MeshStandardMaterial({
      color: 0x2b6254,
      roughness: 0.52,
      metalness: 0.06,
    }),
    gildedBronze: new THREE.MeshStandardMaterial({
      color: 0xdcb44e,
      roughness: 0.25,
      metalness: 0.88,
    }),
    agedBronze: new THREE.MeshStandardMaterial({
      color: 0x5c6858,
      roughness: 0.46,
      metalness: 0.72,
    }),
    castIronCannon: new THREE.MeshStandardMaterial({
      color: 0x35393e,
      roughness: 0.40,
      metalness: 0.78,
    }),
    fortressGate: new THREE.MeshStandardMaterial({
      map: gateMap,
      roughness: 0.50,
      metalness: 0.18,
    }),
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeMap,
      roughness: 0.58,
      metalness: 0.04,
      emissive: new THREE.Color(0x4a2a10),
      emissiveIntensity: 0.12,
    }),
    bannerMing: new THREE.MeshStandardMaterial({
      map: bannerMing,
      roughness: 0.84,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    bannerQi: new THREE.MeshStandardMaterial({
      map: bannerQi,
      roughness: 0.84,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    mountainTerrain: new THREE.MeshStandardMaterial({
      map: mountainMap,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.0,
    }),
    cliffRock: new THREE.MeshStandardMaterial({
      color: 0x7c786e,
      bumpMap: granite.bumpMap,
      bumpScale: 0.24,
      roughness: 0.92,
      metalness: 0.02,
    }),
    cobbleRoad: new THREE.MeshStandardMaterial({
      map: flagstone.map,
      color: 0xb6ad9d,
      roughness: 0.92,
      metalness: 0.0,
    }),
    pineFoliage: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: foliage.map,
      bumpMap: foliage.bumpMap,
      bumpScale: 0.12,
      roughness: 0.90,
      metalness: 0.0,
      flatShading: true,
    }),
    autumnFoliage: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: foliage.map,
      bumpMap: foliage.bumpMap,
      bumpScale: 0.12,
      roughness: 0.88,
      metalness: 0.0,
      flatShading: true,
    }),
    bark: new THREE.MeshStandardMaterial({
      color: 0x4b382a,
      roughness: 0.92,
      metalness: 0.0,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffd584,
      emissive: new THREE.Color(0xff9a2e),
      emissiveIntensity: 0.85,
      roughness: 0.30,
      metalness: 0.0,
    }),
    beaconFire: new THREE.MeshStandardMaterial({
      color: 0xff9438,
      emissive: new THREE.Color(0xff5212),
      emissiveIntensity: 2.35,
      roughness: 0.25,
      metalness: 0.0,
    }),
    wolfSmoke: new THREE.MeshStandardMaterial({
      color: 0x8c8780,
      transparent: true,
      opacity: 0.42,
      roughness: 1.0,
      depthWrite: false,
    }),
    cloudMist: new THREE.MeshBasicMaterial({
      color: 0xf0eee8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
    getPlaque(text, { style = 'stone', vertical = false } = {}) {
      const key = `${text}_${style}_${vertical ? 'v' : 'h'}`;
      if (!plaqueCache.has(key)) {
        const tex = track(buildPlaqueTexture(THREE, text, { style, vertical, maxAniso }));
        plaqueCache.set(
          key,
          new THREE.MeshStandardMaterial({
            map: tex,
            roughness: style === 'imperial' ? 0.36 : 0.72,
            metalness: style === 'imperial' ? 0.22 : 0.02,
          })
        );
      }
      return plaqueCache.get(key);
    },
  };

  return {
    materials,
    dispose() {
      Object.values(materials).forEach((m) => {
        if (m && typeof m.dispose === 'function') m.dispose();
      });
      plaqueCache.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      botanical.dispose();
    },
  };
}
