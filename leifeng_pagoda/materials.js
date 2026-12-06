/**
 * Hangzhou Leifeng Pagoda & West Lake Sunset (`浙江杭州 · 雷峰塔与西湖夕照 · 吴越流派`)
 * High-Precision Procedural 1024px PBR Material & Texture Library (v2 Craft Upgrade)
 *
 * Improvements in v2:
 *   - Ultra-smooth continuous procedural West Lake normal/bump map (eliminates blocky water artifacts)
 *   - Richer vertex-colored Jiangnan hillside moss & rock PBR texture
 *   - Detailed Song-era carved Sumeru stone relief (`须弥座束腰莲瓣纹`), bronze fretwork lattice (`万字回纹铜栏`),
 *     and refined Jiangnan dark-tile & cast-bronze metallic specular contrast
 *   - Soft atmospheric gradient mountain material for rolling distant Hangzhou ridges
 */

import { createSharedBotanicalMaterials } from '../shared_assets/botanical_kit.js';

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return { width: w, height: h, getContext: () => null };
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getAniso(renderer) {
  if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
    return Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  }
  return 4;
}

function makeTex(THREE, canvas, renderer, { repeat = [1, 1], isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = getAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 1. PROCEDURAL 1024px / 512px PBR TEXTURE GENERATORS
// ============================================================================

/**
 * Cast Bronze Roof Tile Courses (`青铜筒瓦沟槽 · Albedo + Bump + Roughness`)
 */
function buildBronzeTileSet(THREE, renderer, repeat = [6, 4]) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rctx = roughC.getContext('2d');

  if (cctx && bctx && rctx) {
    cctx.fillStyle = '#4e3a28';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#505050';
    bctx.fillRect(0, 0, S, S);
    rctx.fillStyle = '#787878';
    rctx.fillRect(0, 0, S, S);

    const cols = 16;
    const rows = 10;
    const cw = S / cols;
    const rh = S / rows;

    for (let c = 0; c < cols; c++) {
      const x0 = c * cw;
      const g = cctx.createLinearGradient(x0, 0, x0 + cw, 0);
      g.addColorStop(0.0, '#2a1d13');
      g.addColorStop(0.22, '#664a30');
      g.addColorStop(0.46, '#906c45');
      g.addColorStop(0.68, '#62462d');
      g.addColorStop(0.88, '#3d2b1c');
      g.addColorStop(1.0, '#231810');
      cctx.fillStyle = g;
      cctx.fillRect(x0, 0, cw, S);

      const bg = bctx.createLinearGradient(x0, 0, x0 + cw, 0);
      bg.addColorStop(0.0, '#141414');
      bg.addColorStop(0.32, '#bdbdbd');
      bg.addColorStop(0.50, '#f4f4f4');
      bg.addColorStop(0.72, '#a0a0a0');
      bg.addColorStop(1.0, '#141414');
      bctx.fillStyle = bg;
      bctx.fillRect(x0, 0, cw, S);

      const rg = rctx.createLinearGradient(x0, 0, x0 + cw, 0);
      rg.addColorStop(0.0, '#b5b5b5');
      rg.addColorStop(0.45, '#4c4c4c');
      rg.addColorStop(0.55, '#424242');
      rg.addColorStop(1.0, '#b5b5b5');
      rctx.fillStyle = rg;
      rctx.fillRect(x0, 0, cw, S);
    }

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      cctx.fillStyle = 'rgba(22, 14, 8, 0.58)';
      cctx.fillRect(0, y, S, 4);
      cctx.fillStyle = 'rgba(198, 156, 98, 0.26)';
      cctx.fillRect(0, y + 4, S, 3);

      bctx.fillStyle = '#181818';
      bctx.fillRect(0, y, S, 5);
      bctx.fillStyle = '#dedede';
      bctx.fillRect(0, y + 5, S, 3);
    }

    for (let i = 0; i < 650; i++) {
      const px = hash2(i, 1.3) * S;
      const py = hash2(i, 7.9) * S;
      const rad = 2 + hash2(i, 4.1) * 9;
      const isVerdigris = i % 5 === 0;
      cctx.fillStyle = isVerdigris ? 'rgba(84, 128, 108, 0.14)' : 'rgba(202, 158, 90, 0.12)';
      cctx.beginPath();
      cctx.arc(px, py, rad, 0, Math.PI * 2);
      cctx.fill();
      rctx.fillStyle = isVerdigris ? 'rgba(196, 196, 196, 0.22)' : 'rgba(54, 54, 54, 0.18)';
      rctx.beginPath();
      rctx.arc(px, py, rad, 0, Math.PI * 2);
      rctx.fill();
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Brushed Cast Architectural Bronze with Carved Cloud-Fret Relief (`精铸青铜斗栱与壁板`)
 */
function buildCastBronzeSet(THREE, renderer, repeat = [2, 2]) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rctx = roughC.getContext('2d');

  if (cctx && bctx && rctx) {
    const bg = cctx.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#6e4e2e');
    bg.addColorStop(0.5, '#845f39');
    bg.addColorStop(1, '#583d23');
    cctx.fillStyle = bg;
    cctx.fillRect(0, 0, S, S);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, S, S);
    rctx.fillStyle = '#626262';
    rctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 420; i++) {
      const y = hash2(i, 3.1) * S;
      cctx.strokeStyle = i % 2 === 0 ? 'rgba(222, 178, 110, 0.14)' : 'rgba(36, 22, 12, 0.16)';
      cctx.lineWidth = 1 + (i % 2);
      cctx.beginPath();
      cctx.moveTo(0, y);
      cctx.lineTo(S, y + (hash2(i, 9.7) - 0.5) * 6);
      cctx.stroke();
    }

    cctx.strokeStyle = 'rgba(232, 190, 118, 0.30)';
    cctx.lineWidth = 4;
    cctx.strokeRect(18, 18, S - 36, S - 36);
    cctx.lineWidth = 2;
    cctx.strokeRect(30, 30, S - 60, S - 60);
    bctx.strokeStyle = '#dadada';
    bctx.lineWidth = 5;
    bctx.strokeRect(18, 18, S - 36, S - 36);
    bctx.strokeStyle = '#484848';
    bctx.lineWidth = 3;
    bctx.strokeRect(30, 30, S - 60, S - 60);

    for (let i = 0; i < 240; i++) {
      const x = hash2(i, 5.2) * S;
      const y = hash2(i, 8.4) * S;
      const r = 3 + hash2(i, 2.7) * 14;
      cctx.fillStyle = i % 4 === 0 ? 'rgba(88, 132, 112, 0.11)' : 'rgba(208, 162, 96, 0.09)';
      cctx.beginPath();
      cctx.arc(x, y, r, 0, Math.PI * 2);
      cctx.fill();
      rctx.fillStyle = i % 4 === 0 ? 'rgba(165, 165, 165, 0.24)' : 'rgba(60, 60, 60, 0.20)';
      rctx.beginPath();
      rctx.arc(x, y, r, 0, Math.PI * 2);
      rctx.fill();
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Song-Era Weathered Wu-Yue Pagoda Ruin Brick (`吴越宋塔残砖遗址 · Albedo + Bump`)
 */
function buildSongRuinBrickPair(THREE, renderer, repeat = [4, 3]) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#5a4a3f';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#2a2a2a';
    bctx.fillRect(0, 0, S, S);

    const rows = 20;
    const cols = 10;
    const rh = S / rows;
    const cw = S / cols;
    const palette = ['#8f6a54', '#7e5d4b', '#9a765e', '#74594a', '#866756', '#695348', '#a38066'];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * rh;
        const h = hash2(r * 17 + c, c * 11 + r);
        const shade = palette[Math.floor(h * palette.length)];
        const pad = 4;

        cctx.fillStyle = shade;
        cctx.fillRect(x + pad, y + pad, cw - pad * 2, rh - pad * 2);

        cctx.fillStyle = h > 0.65 ? 'rgba(215, 198, 172, 0.18)' : 'rgba(32, 22, 16, 0.16)';
        cctx.fillRect(x + pad, y + pad, (cw - pad * 2) * (0.4 + h * 0.5), rh - pad * 2);

        const bv = Math.floor(150 + h * 75);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x + pad, y + pad, cw - pad * 2, rh - pad * 2);
      }
    }

    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 4.4) * S;
      const y = hash2(i, 8.8) * S;
      const rad = 4 + hash2(i, 2.2) * 14;
      cctx.fillStyle = i % 5 === 0 ? 'rgba(72, 92, 58, 0.14)' : 'rgba(42, 32, 26, 0.13)';
      cctx.beginPath();
      cctx.arc(x, y, rad, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * West Lake Bluestone Ashlar & Courtyard Paving (`杭州青石须弥台基与铺地 · Albedo + Bump`)
 */
function buildBluestoneAshlarPair(THREE, renderer, repeat = [5, 3]) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#5c6062';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#2d2d2d';
    bctx.fillRect(0, 0, S, S);

    const rows = 12;
    const cols = 6;
    const rh = S / rows;
    const cw = S / cols;
    const tones = ['#929797', '#898f90', '#9ca2a0', '#83898a', '#969a94', '#8d9290'];

    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const h = hash2(r * 13 + c, c * 7 + r);
        cctx.fillStyle = tones[Math.floor(h * tones.length)];
        cctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);

        cctx.strokeStyle = 'rgba(255,255,255,0.13)';
        cctx.lineWidth = 2;
        cctx.strokeRect(x + 5, y + 5, cw - 10, rh - 10);

        const bv = Math.floor(165 + h * 55);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }
    }

    for (let i = 0; i < 480; i++) {
      const x = hash2(i, 1.9) * S;
      const y = hash2(i, 6.3) * S;
      const r = 3 + hash2(i, 3.7) * 16;
      cctx.fillStyle = i % 6 === 0 ? 'rgba(70, 90, 64, 0.11)' : 'rgba(42, 46, 48, 0.09)';
      cctx.beginPath();
      cctx.arc(x, y, r, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Carved White Marble Balustrade & Sumeru Lotus Relief (`汉白玉海棠池云纹栏板 · Albedo + Bump`)
 */
function buildCarvedMarblePair(THREE, renderer, repeat = [2, 2]) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#dfd9ce';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 48; i++) {
      const y0 = hash2(i, 2.3) * S;
      cctx.strokeStyle = i % 2 === 0 ? 'rgba(166, 158, 146, 0.22)' : 'rgba(255, 252, 245, 0.28)';
      cctx.lineWidth = 1.5 + (i % 3);
      cctx.beginPath();
      cctx.moveTo(0, y0);
      cctx.bezierCurveTo(S * 0.3, y0 + 28, S * 0.7, y0 - 24, S, y0 + 12);
      cctx.stroke();
    }

    // Carved begonia-frame relief (`海棠池雕花`)
    cctx.strokeStyle = 'rgba(128, 120, 108, 0.36)';
    cctx.lineWidth = 6;
    cctx.strokeRect(24, 24, S - 48, S - 48);
    bctx.strokeStyle = '#383838';
    bctx.lineWidth = 8;
    bctx.strokeRect(24, 24, S - 48, S - 48);
    bctx.strokeStyle = '#eaeaea';
    bctx.lineWidth = 4;
    bctx.strokeRect(36, 36, S - 72, S - 72);

    // Subtle central cloud-lotus medallion relief
    bctx.strokeStyle = '#d8d8d8';
    bctx.lineWidth = 5;
    bctx.beginPath();
    bctx.arc(S * 0.5, S * 0.5, S * 0.16, 0, Math.PI * 2);
    bctx.stroke();
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Jiangnan Dark-Grey Clay Roof Tiles (`江南黛瓦小青瓦 · Albedo + Bump`)
 */
function buildJiangnanTilePair(THREE, renderer, repeat = [6, 4]) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#3a4048';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#505050';
    bctx.fillRect(0, 0, S, S);

    const cols = 16;
    const cw = S / cols;
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const g = cctx.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0.0, '#1e2229');
      g.addColorStop(0.35, '#49515b');
      g.addColorStop(0.55, '#5f6874');
      g.addColorStop(0.85, '#2d323b');
      g.addColorStop(1.0, '#1a1e24');
      cctx.fillStyle = g;
      cctx.fillRect(x, 0, cw, S);

      const bg = bctx.createLinearGradient(x, 0, x + cw, 0);
      bg.addColorStop(0.0, '#181818');
      bg.addColorStop(0.5, '#ededed');
      bg.addColorStop(1.0, '#181818');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, cw, S);
    }

    const rows = 12;
    const rh = S / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      cctx.fillStyle = 'rgba(14, 16, 20, 0.55)';
      cctx.fillRect(0, y, S, 3);
      bctx.fillStyle = '#181818';
      bctx.fillRect(0, y, S, 4);
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Su-Style Jiangnan Polychrome Painted Architrave (`苏式青绿金线彩画额枋`)
 */
function buildSuStyleArchitraveTex(THREE, renderer, repeat = [2, 1]) {
  const W = 1024;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#18373b');
    g.addColorStop(0.35, '#22514d');
    g.addColorStop(0.7, '#1c4248');
    g.addColorStop(1.0, '#132b32');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#d8ae52';
    ctx.fillRect(0, 12, W, 10);
    ctx.fillRect(0, H - 22, W, 10);
    ctx.fillStyle = '#8f2720';
    ctx.fillRect(0, 26, W, 14);
    ctx.fillRect(0, H - 40, W, 14);

    const panels = 4;
    const pw = W / panels;
    for (let i = 0; i < panels; i++) {
      const cx = (i + 0.5) * pw;
      const cy = H * 0.5;
      ctx.strokeStyle = '#ebc46e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, pw * 0.36, H * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#296059';
      ctx.beginPath();
      ctx.ellipse(cx, cy, pw * 0.32, H * 0.23, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e5ba5f';
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * 24, cy + Math.sin(a) * 18);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#ac3425';
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return makeTex(THREE, c, renderer, { repeat, isColor: true });
}

/**
 * Carved Bronze & Timber Lattice Window (`雷峰塔青铜花窗棂 · Warm Sanctuary Glow`)
 */
function buildLatticeWindowTex(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(S * 0.5, S * 0.5, 24, S * 0.5, S * 0.5, S * 0.68);
    g.addColorStop(0, '#ffe8b4');
    g.addColorStop(0.55, '#ebac55');
    g.addColorStop(1, '#9a5827');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);

    ctx.strokeStyle = '#382114';
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, S - 16, S - 16);

    // Lower solid wooden carved skirt panel (`裙板`) at bottom 22%
    ctx.fillStyle = '#4e281a';
    ctx.fillRect(14, S * 0.78, S - 28, S * 0.22 - 14);
    ctx.strokeStyle = '#b98d4a';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, S * 0.81, S - 56, S * 0.14);

    // Upper pierced ice-crackle / geometric lattice mullions
    ctx.strokeStyle = '#3a2214';
    ctx.lineWidth = 8;
    const step = S / 4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 8);
      ctx.lineTo(i * step, S * 0.78);
      ctx.stroke();
    }
    for (let r = 1; r <= 3; r++) {
      const y = (r / 4) * (S * 0.78);
      ctx.beginPath();
      ctx.moveTo(8, y);
      ctx.lineTo(S - 8, y);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 4; col++) {
        const cx = (col + 0.5) * step;
        const cy = (r + 0.5) * ((S * 0.78) / 3);
        ctx.strokeRect(cx - step * 0.26, cy - 28, step * 0.52, 56);
      }
    }
  }
  return makeTex(THREE, c, renderer, { repeat: [1, 1], isColor: true });
}

/**
 * Crimson Lacquered Column Timber (`朱红大漆木柱 · Albedo + Bump`)
 */
function buildLacquerWoodPair(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = '#7e241d';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 240; i++) {
      const x = hash2(i, 2.7) * S;
      cctx.strokeStyle = i % 2 === 0 ? 'rgba(170, 56, 44, 0.22)' : 'rgba(48, 12, 10, 0.24)';
      cctx.lineWidth = 1.4 + (i % 3);
      cctx.beginPath();
      cctx.moveTo(x, 0);
      cctx.lineTo(x + Math.sin(i) * 4, S);
      cctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
      bctx.lineWidth = 1.6;
      bctx.beginPath();
      bctx.moveTo(x, 0);
      bctx.lineTo(x, S);
      bctx.stroke();
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat: [1, 2], isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [1, 2], isColor: false }),
  };
}

/**
 * Fine-Grain Organic Mossy Jiangnan Hillside Texture (`夕照山细密苔草与山岩肌理 · neutral-tinted for vertexColors`)
 */
function buildHillTerrainPair(THREE, renderer, repeat = [18, 18]) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    // Neutral light moss-olive base so vertex colors paint smooth rich height & slope gradients
    cctx.fillStyle = '#c8cfb8';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 2400; i++) {
      const x = hash2(i, 1.7) * S;
      const y = hash2(i, 5.9) * S;
      const len = 3 + hash2(i, 9.1) * 10;
      const ang = hash2(i, 3.3) * Math.PI * 2;
      cctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 110, 74, 0.22)' : 'rgba(232, 236, 212, 0.18)';
      cctx.lineWidth = 1.5 + (i % 2);
      cctx.beginPath();
      cctx.moveTo(x, y);
      cctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      cctx.stroke();

      bctx.fillStyle = i % 2 === 0 ? 'rgba(175,175,175,0.22)' : 'rgba(82,82,82,0.22)';
      bctx.fillRect(x, y, 3, 3);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Ultra-Smooth Seamless Periodic West Lake Ripple Bump Map (`西湖烟波柔滑细澜`)
 * Pure harmonic sine superposition guarantees seamless tiling and zero blocky flicker!
 */
function buildWaterRippleBump(THREE, renderer) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(S, S);
    const data = img.data;
    const TAU = Math.PI * 2;
    for (let y = 0; y < S; y++) {
      const v = (y / S) * TAU;
      for (let x = 0; x < S; x++) {
        const u = (x / S) * TAU;
        // Multi-directional periodic gentle lake ripples (all integer wave frequencies = 100% seamless)
        const h =
          Math.sin(u * 2 + v * 5) * 0.34 +
          Math.sin(-u * 3 + v * 7 + 1.1) * 0.26 +
          Math.cos(u * 5 + v * 4 - 0.6) * 0.18 +
          Math.sin(u * 8 - v * 9 + 2.3) * 0.12 +
          Math.cos(v * 11 + u * 1) * 0.10;
        const val = Math.max(0, Math.min(255, Math.round(128 + h * 92)));
        const idx = (y * S + x) * 4;
        data[idx] = val;
        data[idx + 1] = val;
        data[idx + 2] = val;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  return makeTex(THREE, c, renderer, { repeat: [22, 22], isColor: false });
}

/**
 * Feathered Radial Cloud/Lake Mist AlphaMap (`西湖晨雾羽化贴图`, ZERO hard rectangular edges!)
 */
function buildFeatheredMistAlpha(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, S, S);
    const puffs = [
      [0.50, 0.50, 0.36, 0.72],
      [0.34, 0.52, 0.26, 0.54],
      [0.66, 0.52, 0.26, 0.54],
      [0.44, 0.44, 0.22, 0.45],
      [0.58, 0.56, 0.22, 0.45],
    ];
    for (const [cx, cy, r, a] of puffs) {
      const g = ctx.createRadialGradient(cx * S, cy * S, 0, cx * S, cy * S, r * S);
      g.addColorStop(0.0, `rgba(255,255,255,${a})`);
      g.addColorStop(0.55, `rgba(210,210,210,${a * 0.45})`);
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
    }
  }
  return makeTex(THREE, c, renderer, { repeat: [1, 1], isColor: false, clamp: true });
}

/**
 * Calligraphic Plaque Texture (`御题黑漆金字匾额`)
 */
export function buildCalligraphyPlaqueTexture(
  THREE,
  renderer,
  text,
  {
    bgColor = '#1c1815',
    borderColor = '#d4a64a',
    textColor = '#f4d378',
    vertical = false,
  } = {}
) {
  const W = vertical ? 256 : 768;
  const H = vertical ? 640 : 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    const sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, 'rgba(255, 232, 175, 0.08)');
    sheen.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    sheen.addColorStop(1, 'rgba(255, 215, 140, 0.06)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (vertical) {
      const chars = Array.from(text);
      const fontSize = Math.floor(Math.min(112, (H - 120) / Math.max(1, chars.length)));
      ctx.font = `600 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", serif`;
      const startY = H * 0.48 - ((chars.length - 1) * fontSize * 1.12) * 0.5;
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, W * 0.5, startY + idx * fontSize * 1.12);
      });
    } else {
      const fontSize = text.length <= 3 ? 124 : text.length === 4 ? 104 : 84;
      ctx.font = `600 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", serif`;
      ctx.fillText(text, W * 0.5, H * 0.52);
    }

    // Imperial crimson vermilion seal stamp (`朱文御印`)
    ctx.fillStyle = '#b42d24';
    const sx = vertical ? W * 0.5 - 16 : W - 78;
    const sy = vertical ? H - 72 : H * 0.5 - 18;
    ctx.fillRect(sx, sy, 32, 32);
    ctx.strokeStyle = '#f5d2c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 4, sy + 4, 24, 24);
  }
  return makeTex(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true });
}

// ============================================================================
// 2. COMPLETE EXHIBITION MATERIAL BANK
// ============================================================================

export function createLeifengMaterials(THREE, renderer) {
  const bronzeTiles = buildBronzeTileSet(THREE, renderer, [6, 3.5]);
  const castBronze = buildCastBronzeSet(THREE, renderer, [2, 2]);
  const songBrick = buildSongRuinBrickPair(THREE, renderer, [4, 2.5]);
  const bluestone = buildBluestoneAshlarPair(THREE, renderer, [5, 2.5]);
  const marble = buildCarvedMarblePair(THREE, renderer, [2, 2]);
  const jiangnanTile = buildJiangnanTilePair(THREE, renderer, [5, 3]);
  const architraveTex = buildSuStyleArchitraveTex(THREE, renderer, [2, 1]);
  const latticeTex = buildLatticeWindowTex(THREE, renderer);
  const lacquerWood = buildLacquerWoodPair(THREE, renderer);
  const hillTerrain = buildHillTerrainPair(THREE, renderer, [18, 18]);
  const waterBump = buildWaterRippleBump(THREE, renderer);
  const mistAlpha = buildFeatheredMistAlpha(THREE, renderer);

  const plaqueMainTex = buildCalligraphyPlaqueTexture(THREE, renderer, '雷 峰 塔');
  const plaqueSunsetTex = buildCalligraphyPlaqueTexture(THREE, renderer, '雷峰夕照');
  const plaqueSteleTex = buildCalligraphyPlaqueTexture(THREE, renderer, '雷峰夕照', {
    bgColor: '#d9d2c4',
    borderColor: '#918777',
    textColor: '#25211c',
    vertical: true,
  });
  const plaqueBellTex = buildCalligraphyPlaqueTexture(THREE, renderer, '南屏晚钟');
  const plaqueGateTex = buildCalligraphyPlaqueTexture(THREE, renderer, '夕照胜境');

  const botanicalBundle = createSharedBotanicalMaterials(THREE, renderer, {
    leafColors: ['#447330', '#55873b', '#6b9d47', '#80b153', '#96c261', '#aad072'],
  });

  const extraTextures = [
    bronzeTiles.map,
    bronzeTiles.bumpMap,
    bronzeTiles.roughnessMap,
    castBronze.map,
    castBronze.bumpMap,
    castBronze.roughnessMap,
    songBrick.map,
    songBrick.bumpMap,
    bluestone.map,
    bluestone.bumpMap,
    marble.map,
    marble.bumpMap,
    jiangnanTile.map,
    jiangnanTile.bumpMap,
    architraveTex,
    latticeTex,
    lacquerWood.map,
    lacquerWood.bumpMap,
    hillTerrain.map,
    hillTerrain.bumpMap,
    waterBump,
    mistAlpha,
    plaqueMainTex,
    plaqueSunsetTex,
    plaqueSteleTex,
    plaqueBellTex,
    plaqueGateTex,
  ];

  const materials = {
    ...botanicalBundle.materials,

    bronzeRoofTile: new THREE.MeshStandardMaterial({
      map: bronzeTiles.map,
      bumpMap: bronzeTiles.bumpMap,
      bumpScale: 0.09,
      roughnessMap: bronzeTiles.roughnessMap,
      roughness: 0.42,
      metalness: 0.74,
      side: THREE.DoubleSide,
    }),
    castBronze: new THREE.MeshStandardMaterial({
      map: castBronze.map,
      bumpMap: castBronze.bumpMap,
      bumpScale: 0.048,
      roughnessMap: castBronze.roughnessMap,
      roughness: 0.38,
      metalness: 0.78,
    }),
    darkBronzeTrim: new THREE.MeshStandardMaterial({
      color: 0x3a291b,
      roughness: 0.34,
      metalness: 0.84,
    }),
    verdigrisBronze: new THREE.MeshStandardMaterial({
      color: 0x506e5d,
      roughness: 0.52,
      metalness: 0.64,
    }),
    gildedGold: new THREE.MeshStandardMaterial({
      color: 0xe8be5e,
      roughness: 0.22,
      metalness: 0.92,
      emissive: 0x352208,
      emissiveIntensity: 0.24,
    }),

    songRuinBrick: new THREE.MeshStandardMaterial({
      map: songBrick.map,
      bumpMap: songBrick.bumpMap,
      bumpScale: 0.075,
      roughness: 0.88,
      metalness: 0.04,
    }),
    bluestone: new THREE.MeshStandardMaterial({
      map: bluestone.map,
      bumpMap: bluestone.bumpMap,
      bumpScale: 0.055,
      roughness: 0.82,
      metalness: 0.05,
    }),
    bluestoneDark: new THREE.MeshStandardMaterial({
      map: bluestone.map,
      bumpMap: bluestone.bumpMap,
      bumpScale: 0.06,
      color: 0x747a7c,
      roughness: 0.85,
      metalness: 0.04,
    }),
    whiteMarble: new THREE.MeshStandardMaterial({
      map: marble.map,
      bumpMap: marble.bumpMap,
      bumpScale: 0.048,
      roughness: 0.62,
      metalness: 0.04,
    }),
    taihuRock: new THREE.MeshStandardMaterial({
      map: bluestone.map,
      bumpMap: bluestone.bumpMap,
      bumpScale: 0.095,
      color: 0x9aa09c,
      roughness: 0.84,
      metalness: 0.05,
    }),

    crimsonLacquer: new THREE.MeshStandardMaterial({
      map: lacquerWood.map,
      bumpMap: lacquerWood.bumpMap,
      bumpScale: 0.032,
      roughness: 0.44,
      metalness: 0.08,
    }),
    darkTimber: new THREE.MeshStandardMaterial({
      color: 0x3d271a,
      roughness: 0.70,
      metalness: 0.04,
    }),
    suStyleArchitrave: new THREE.MeshStandardMaterial({
      map: architraveTex,
      roughness: 0.54,
      metalness: 0.12,
    }),
    jiangnanWallWhite: new THREE.MeshStandardMaterial({
      color: 0xe9e4d7,
      roughness: 0.88,
      metalness: 0.02,
    }),
    jiangnanTile: new THREE.MeshStandardMaterial({
      map: jiangnanTile.map,
      bumpMap: jiangnanTile.bumpMap,
      bumpScale: 0.068,
      roughness: 0.62,
      metalness: 0.12,
      side: THREE.DoubleSide,
    }),
    boatWood: new THREE.MeshStandardMaterial({
      color: 0x6b472b,
      roughness: 0.64,
      metalness: 0.06,
    }),

    ruinGlass: new THREE.MeshPhysicalMaterial({
      color: 0xd6e8ee,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),

    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeTex,
      emissive: 0xffb355,
      emissiveMap: latticeTex,
      emissiveIntensity: 0.42,
      roughness: 0.48,
      metalness: 0.12,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xe64628,
      emissive: 0xff7832,
      emissiveIntensity: 1.0,
      roughness: 0.42,
      metalness: 0.04,
    }),
    relicGlow: new THREE.MeshStandardMaterial({
      color: 0xf7d678,
      emissive: 0xffbe4a,
      emissiveIntensity: 1.35,
      roughness: 0.20,
      metalness: 0.90,
    }),

    // Vertex-colored Sunset Hill terrain for smooth, painterly Jiangnan height/slope variation
    sunsetHillTerrain: new THREE.MeshStandardMaterial({
      map: hillTerrain.map,
      bumpMap: hillTerrain.bumpMap,
      bumpScale: 0.065,
      vertexColors: true,
      roughness: 0.90,
      metalness: 0.02,
    }),
    distantMountain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.01,
    }),
    // Flicker-free, smooth mirror-like West Lake water with subtle animated ripples
    westLakeWater: new THREE.MeshPhysicalMaterial({
      color: 0x2c5662,
      bumpMap: waterBump,
      bumpScale: 0.022,
      roughness: 0.11,
      metalness: 0.24,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10,
      reflectivity: 0.95,
      transparent: false,
    }),
    lotusPad: new THREE.MeshStandardMaterial({
      color: 0x3b6e3c,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    lotusPetal: new THREE.MeshStandardMaterial({
      color: 0xf6b8c6,
      emissive: 0x3b121b,
      emissiveIntensity: 0.15,
      roughness: 0.55,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    birdSilhouette: new THREE.MeshStandardMaterial({
      color: 0x262422,
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),

    lakeMist: new THREE.MeshBasicMaterial({
      color: 0xe6e4dc,
      alphaMap: mistAlpha,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    incenseMist: new THREE.MeshBasicMaterial({
      color: 0xefe9de,
      alphaMap: mistAlpha,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    plaqueMain: new THREE.MeshStandardMaterial({ map: plaqueMainTex, roughness: 0.40, metalness: 0.18 }),
    plaqueSunset: new THREE.MeshStandardMaterial({ map: plaqueSunsetTex, roughness: 0.40, metalness: 0.18 }),
    plaqueStele: new THREE.MeshStandardMaterial({ map: plaqueSteleTex, roughness: 0.65, metalness: 0.04 }),
    plaqueBell: new THREE.MeshStandardMaterial({ map: plaqueBellTex, roughness: 0.40, metalness: 0.18 }),
    plaqueGate: new THREE.MeshStandardMaterial({ map: plaqueGateTex, roughness: 0.42, metalness: 0.16 }),
  };

  return {
    materials,
    waterBump,
    dispose() {
      botanicalBundle.dispose();
      for (const t of extraTextures) if (t && typeof t.dispose === 'function') t.dispose();
      for (const [k, m] of Object.entries(materials)) {
        if (!botanicalBundle.materials[k] && m && typeof m.dispose === 'function') {
          m.dispose();
        }
      }
    },
  };
}
