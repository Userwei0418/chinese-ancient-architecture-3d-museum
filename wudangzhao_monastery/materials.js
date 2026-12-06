/**
 * Inner Mongolia Baotou Wudangzhao Monastery (`内蒙古包头 · 五当召 / 广觉寺 · 漠南流派`)
 * v2 High-Craft Procedural PBR Canvas Texture & Material Library (`materials.js`)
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

function getMaxAniso(renderer) {
  if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
    return Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  }
  return 4;
}

function makeTex(THREE, canvas, renderer, { repeat = [1, 1], isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getMaxAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Weathered Tibetan lime-washed mineral stucco (`藏式手抹白灰/尊黄收分墙面`)
 * Adds subtle lime-wash trowel arcs, top rain-drip patina, base splash darkening & crisp micro-bump.
 */
function buildPlasterTextures(THREE, renderer, { baseHex, shadeHex, streakHex, baseSoilHex, repeat = [3, 2] }) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bmp = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bmp.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    // Hand-troweled lime-wash mineral patches
    for (let i = 0; i < 560; i++) {
      const rx = hash2(i, 1.3) * w;
      const ry = hash2(i, 2.7) * h;
      const rad = 14 + hash2(i, 3.9) * 52;
      const alpha = 0.032 + hash2(i, 5.1) * 0.058;
      const grad = ctx.createRadialGradient(rx, ry, 2, rx, ry, rad);
      grad.addColorStop(0, i % 2 === 0 ? shadeHex : baseHex);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);

      const bv = i % 2 === 0 ? 110 : 148;
      bctx.globalAlpha = 0.10;
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.beginPath();
      bctx.arc(rx, ry, rad * 0.5, 0, Math.PI * 2);
      bctx.fill();
    }

    // Subtle rain-mineral streaks dripping down from Bianma grass parapet
    ctx.globalAlpha = 1;
    for (let s = 0; s < 64; s++) {
      const sx = hash2(s, 9.1) * w;
      const sw = 3 + hash2(s, 10.4) * 12;
      const sh = 75 + hash2(s, 11.7) * 260;
      const g = ctx.createLinearGradient(0, 0, 0, sh);
      g.addColorStop(0, streakHex);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.06 + hash2(s, 12.8) * 0.065;
      ctx.fillStyle = g;
      ctx.fillRect(sx, 0, sw, sh);
    }

    // Ground-splash subtle warm patina at wall base
    if (baseSoilHex) {
      const baseGrad = ctx.createLinearGradient(0, h * 0.82, 0, h);
      baseGrad.addColorStop(0, 'rgba(0,0,0,0)');
      baseGrad.addColorStop(1, baseSoilHex);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
    }

    // Faint underlying rubble stone masonry courses
    ctx.globalAlpha = 0.05;
    bctx.globalAlpha = 0.14;
    ctx.strokeStyle = shadeHex;
    bctx.strokeStyle = '#5e5e5e';
    ctx.lineWidth = 1.2;
    bctx.lineWidth = 1.6;
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y + (hash2(y, 4.2) - 0.5) * 2.5);
      ctx.lineTo(w, y + (hash2(y, 7.1) - 0.5) * 2.5);
      ctx.stroke();
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(w, y);
      bctx.stroke();
    }
  }

  return {
    map: makeTex(THREE, col, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bmp, renderer, { repeat, isColor: false }),
  };
}

/**
 * Maroon-crimson Tibetan Bianma grass (`赭红边玛草女儿墙`) bundled twig-end frieze texture
 */
function buildBianmaTextures(THREE, renderer) {
  const w = 512;
  const h = 256;
  const col = makeCanvas(w, h);
  const bmp = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bmp.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = '#531819';
    ctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#6c6c6c';
    bctx.fillRect(0, 0, w, h);

    for (let row = 0; row < 54; row++) {
      const y = (row / 54) * h;
      const rh = h / 54;
      const v = hash2(row, 3.2);
      ctx.fillStyle = v > 0.55 ? '#691f20' : v > 0.25 ? '#4c1416' : '#380f10';
      ctx.fillRect(0, y, w, rh + 0.8);

      bctx.fillStyle = v > 0.5 ? '#aeaeae' : '#444444';
      bctx.fillRect(0, y, w, rh * 0.72);
    }

    for (let i = 0; i < 3200; i++) {
      const x = hash2(i, 1.1) * w;
      const y = hash2(i, 2.3) * h;
      const r = 1.0 + hash2(i, 4.7) * 2.1;
      const tone = hash2(i, 6.2);
      ctx.fillStyle = tone > 0.72 ? '#7f2c27' : tone > 0.35 ? '#481314' : '#26090a';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const bv = Math.round(45 + tone * 175);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }

    // Crisp upper white-gold Tibetan drip molding + lower dark shadow groove
    ctx.fillStyle = '#eee6d8';
    ctx.fillRect(0, 0, w, 13);
    ctx.fillStyle = '#d49d3b';
    ctx.fillRect(0, 13, w, 6);
    ctx.fillStyle = '#240a0b';
    ctx.fillRect(0, h - 12, w, 12);
  }

  return {
    map: makeTex(THREE, col, renderer, { repeat: [4, 1], isColor: true }),
    bumpMap: makeTex(THREE, bmp, renderer, { repeat: [4, 1], isColor: false }),
  };
}

/**
 * Dry-laid Yinshan granite ashlar & rubble retaining masonry (`阴山花岗岩毛石驳岸`)
 */
function buildGraniteMasonryTextures(THREE, renderer, { repeat = [4, 2], warmTone = false } = {}) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bmp = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bmp.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = warmTone ? '#474139' : '#37383b';
    ctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#282828';
    bctx.fillRect(0, 0, w, h);

    const rows = 13;
    const rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -((r % 2) * 32);
      let idx = 0;
      while (x < w) {
        const bw = 38 + hash2(r * 31 + idx, 1.7) * 56;
        const shade = hash2(r * 13 + idx, 8.3);
        const warmShift = (hash2(r * 23 + idx, 4.1) - 0.5) * 16;
        const baseR = (warmTone ? 122 : 98) + shade * 46 + warmShift;
        const baseG = (warmTone ? 114 : 96) + shade * 44 + warmShift * 0.6;
        const baseB = (warmTone ? 102 : 95) + shade * 42;

        ctx.fillStyle = `rgb(${Math.round(baseR)},${Math.round(baseG)},${Math.round(baseB)})`;
        ctx.fillRect(x + 2, r * rowH + 2, bw - 4, rowH - 4);

        // Chiseled top highlight & bottom mortar shadow per stone block
        ctx.fillStyle = 'rgba(255,250,242,0.14)';
        ctx.fillRect(x + 2, r * rowH + 2, bw - 4, 2.5);
        ctx.fillStyle = 'rgba(15,15,18,0.22)';
        ctx.fillRect(x + 2, (r + 1) * rowH - 4, bw - 4, 2.5);

        // Granite quartz & mica mineral flecking
        for (let sp = 0; sp < 16; sp++) {
          const sx = x + 3 + hash2(r * 97 + idx * 17 + sp, 2.1) * Math.max(2, bw - 6);
          const sy = r * rowH + 3 + hash2(r * 97 + idx * 17 + sp, 4.4) * Math.max(2, rowH - 6);
          ctx.fillStyle = sp % 2 === 0 ? 'rgba(255,250,244,0.18)' : 'rgba(18,18,22,0.24)';
          ctx.fillRect(sx, sy, 2.4, 2.4);
        }

        const bv = Math.round(140 + shade * 90);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x + 2.5, r * rowH + 2.5, bw - 5, rowH - 5);

        x += bw;
        idx++;
      }
    }
  }

  return {
    map: makeTex(THREE, col, renderer, { repeat, isColor: true }),
    bumpMap: makeTex(THREE, bmp, renderer, { repeat, isColor: false }),
  };
}

/**
 * Emperor Qianlong 1756 Quad-Lingual Imperial Plaque (`满、汉、蒙、藏四体文「广觉寺」御赐匾额`)
 */
function buildGuangjuesiPlaqueTexture(THREE, renderer) {
  const w = 1024;
  const h = 440;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#102442');
    bg.addColorStop(0.5, '#193760');
    bg.addColorStop(1, '#0d1d36');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ornate carved gilt dragon-cloud double border
    ctx.strokeStyle = '#e8bd50';
    ctx.lineWidth = 20;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#8f6118';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = '#f8d87e';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Scrolling gilt cloud filigree along top and bottom border
    ctx.strokeStyle = 'rgba(246, 214, 122, 0.45)';
    ctx.lineWidth = 2.5;
    for (let x = 72; x < w - 72; x += 52) {
      ctx.beginPath();
      ctx.arc(x, 52, 8, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, h - 52, 8, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle vertical dividers for 4 script panels
    ctx.strokeStyle = 'rgba(229, 184, 75, 0.35)';
    ctx.lineWidth = 2;
    for (const x of [248, 512, 776]) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x, h - 64);
      ctx.stroke();
    }

    // Column 1: Stylized vertical Manchu calligraphy
    ctx.strokeStyle = '#f5d272';
    ctx.fillStyle = '#f5d272';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const colX of [118, 174]) {
      ctx.beginPath();
      ctx.moveTo(colX, 88);
      ctx.lineTo(colX, 344);
      ctx.stroke();
      for (let k = 0; k < 9; k++) {
        const yy = 104 + k * 26;
        const dir = k % 2 === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(colX, yy);
        ctx.quadraticCurveTo(colX + dir * 20, yy + 6, colX + dir * 10, yy + 14);
        ctx.stroke();
      }
    }

    // Column 2: Imperial Han Calligraphy 「广觉寺」
    ctx.save();
    ctx.fillStyle = '#fce18c';
    ctx.shadowColor = 'rgba(255, 212, 95, 0.5)';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 84px "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('广', 380, 128);
    ctx.fillText('觉', 380, 224);
    ctx.fillText('寺', 380, 320);
    ctx.restore();

    // Imperial Vermilion Seal (`乾隆御笔之宝`)
    ctx.fillStyle = '#c42b22';
    ctx.fillRect(464, 180, 34, 78);
    ctx.strokeStyle = '#f5d88b';
    ctx.lineWidth = 2;
    ctx.strokeRect(468, 184, 26, 70);

    // Column 3: Stylized Tibetan Uchen script (`རྒྱ་ཆེན་རྟོགས་ལྡན་གླིང`)
    ctx.strokeStyle = '#f5d272';
    ctx.lineWidth = 5;
    for (let r = 0; r < 3; r++) {
      const y = 122 + r * 86;
      ctx.beginPath();
      ctx.moveTo(548, y);
      ctx.lineTo(742, y);
      ctx.stroke();
      for (let g = 0; g < 6; g++) {
        const gx = 562 + g * 30;
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + 32);
        ctx.moveTo(gx, y + 12);
        ctx.quadraticCurveTo(gx + 14, y + 16, gx + 10, y + 34);
        ctx.stroke();
      }
    }

    // Column 4: Stylized traditional vertical Mongolian script (`ᠪᠠᠳᠠᠭᠠᠷ ᠰᠦᠮ᠎ᠡ`)
    for (const colX of [846, 904]) {
      ctx.beginPath();
      ctx.moveTo(colX, 86);
      ctx.lineTo(colX, 344);
      ctx.stroke();
      for (let k = 0; k < 10; k++) {
        const yy = 98 + k * 24;
        ctx.beginPath();
        ctx.moveTo(colX, yy);
        ctx.lineTo(colX - 18, yy + 7);
        ctx.moveTo(colX, yy + 10);
        ctx.quadraticCurveTo(colX + 18, yy + 14, colX + 6, yy + 22);
        ctx.stroke();
      }
    }
  }

  return makeTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * Imperial Stone Stele Inscription Texture (`乾隆御制四体文石碑`)
 */
function buildSteleFaceTexture(THREE, renderer) {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4c4b47';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7b7870';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#9f9b90';
    for (let col = 0; col < 6; col++) {
      const x = 36 + col * 36;
      for (let row = 0; row < 22; row++) {
        if (hash2(col * 31 + row, 2.2) > 0.14) {
          ctx.fillRect(x, 42 + row * 19, 14, 11);
        }
      }
    }
  }
  return makeTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * Tibetan brocade Xiangbu (`香布`) tricolor pleated curtain texture with gold auspicious trim
 */
function buildXiangbuCurtainTexture(THREE, renderer) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#f2ebdc';
    ctx.fillRect(0, 0, w, 58);
    ctx.fillStyle = '#d9a236';
    ctx.fillRect(0, 58, w, 20);
    ctx.fillStyle = '#1e4b7a';
    ctx.fillRect(0, 78, w, 22);
    ctx.fillStyle = '#8f1d1a';
    ctx.fillRect(0, 100, w, 134);
    ctx.fillStyle = '#e3b44e';
    ctx.fillRect(0, 234, w, 22);

    // Subtle gold cloud motifs along crimson band
    ctx.strokeStyle = 'rgba(244, 208, 110, 0.55)';
    ctx.lineWidth = 3;
    for (let x = 28; x < w; x += 56) {
      ctx.beginPath();
      ctx.arc(x, 166, 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp vertical pleat shading folds
    for (let x = 0; x < w; x += 22) {
      const g = ctx.createLinearGradient(x, 0, x + 22, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.34)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.14)');
      g.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 22, h);
    }
  }

  return makeTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * Painted Tibetan polychrome lintel, rafter dentil & beam head texture (`藏式彩画梁枋`)
 */
function buildTibetanBeamTexture(THREE, renderer) {
  const w = 512;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#7d1b18';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#19544e';
    ctx.fillRect(0, 14, w, 34);
    ctx.fillStyle = '#1b3d70';
    ctx.fillRect(0, 52, w, 38);
    ctx.fillStyle = '#e0ad3e';
    ctx.fillRect(0, 48, w, 4);
    ctx.fillRect(0, 90, w, 5);
    ctx.fillRect(0, 10, w, 4);

    for (let x = 24; x < w; x += 48) {
      ctx.fillStyle = '#f2d682';
      ctx.beginPath();
      ctx.arc(x, 31, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c83b28';
      ctx.beginPath();
      ctx.arc(x, 31, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ecc866';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x - 14, 59, 28, 22);
    }
  }

  return makeTex(THREE, c, renderer, { repeat: [2, 1], isColor: true });
}

/**
 * Warm Tibetan butter-lamp lit wooden window lattice texture
 */
function buildWindowLatticeTexture(THREE, renderer) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (ctx) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.58, 10, w * 0.5, h * 0.5, w * 0.64);
    g.addColorStop(0, '#ffe8ad');
    g.addColorStop(0.46, '#d98f38');
    g.addColorStop(1, '#33170d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#190f0c';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.lineWidth = 8;
    for (let x = 64; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 64; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  return makeTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * Gilded Bronze Ribbed Roof Tile Texture (`鎏金铜筒瓦楞纹`) for Dongkuor & Suburga golden pavilions
 */
function buildGildedTileTextures(THREE, renderer) {
  const w = 256;
  const h = 256;
  const col = makeCanvas(w, h);
  const bmp = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bmp.getContext('2d');
  if (ctx && bctx) {
    ctx.fillStyle = '#d9a838';
    ctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    const ribs = 12;
    const rw = w / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * rw;
      const g = ctx.createLinearGradient(x, 0, x + rw, 0);
      g.addColorStop(0, '#966814');
      g.addColorStop(0.32, '#f5d26c');
      g.addColorStop(0.55, '#ffe896');
      g.addColorStop(1, '#8c5e10');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, rw, h);

      const bg = bctx.createLinearGradient(x, 0, x + rw, 0);
      bg.addColorStop(0, '#282828');
      bg.addColorStop(0.5, '#f0f0f0');
      bg.addColorStop(1, '#282828');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, rw, h);
    }
    // Horizontal tile course shadow lines
    ctx.fillStyle = 'rgba(72, 42, 6, 0.32)';
    bctx.fillStyle = '#383838';
    for (let y = 0; y < h; y += 32) {
      ctx.fillRect(0, y, w, 3);
      bctx.fillRect(0, y, w, 3);
    }
  }
  return {
    map: makeTex(THREE, col, renderer, { repeat: [3, 2], isColor: true }),
    bumpMap: makeTex(THREE, bmp, renderer, { repeat: [3, 2], isColor: false }),
  };
}

/**
 * Flowing Wudang Mountain Creek Water Ripple & Foam Shimmer Texture (`五当沟清溪水纹`)
 */
function buildCreekWaterTextures(THREE, renderer) {
  const w = 512;
  const h = 256;
  const col = makeCanvas(w, h);
  const bmp = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bmp.getContext('2d');
  if (ctx && bctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#6a8e94');
    grad.addColorStop(0.18, '#2d6876');
    grad.addColorStop(0.5, '#205664');
    grad.addColorStop(0.82, '#2d6876');
    grad.addColorStop(1, '#6a8e94');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);

    // Directional alpine stream current streaks & foam lines
    for (let i = 0; i < 160; i++) {
      const rx = hash2(i, 1.5) * w;
      const ry = hash2(i, 3.1) * h;
      const len = 24 + hash2(i, 4.9) * 86;
      const edgeFoam = ry < 44 || ry > h - 44;
      ctx.strokeStyle = edgeFoam ? 'rgba(235, 246, 248, 0.34)' : 'rgba(175, 224, 232, 0.22)';
      ctx.lineWidth = edgeFoam ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + len * 0.5, ry + (hash2(i, 7.2) - 0.5) * 9, rx + len, ry);
      ctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#bcbcbc' : '#4c4c4c';
      bctx.lineWidth = 2.2;
      bctx.beginPath();
      bctx.moveTo(rx, ry);
      bctx.lineTo(rx + len, ry);
      bctx.stroke();
    }
  }
  return {
    map: makeTex(THREE, col, renderer, { repeat: [1, 1], isColor: true }),
    bumpMap: makeTex(THREE, bmp, renderer, { repeat: [1, 1], isColor: false }),
  };
}

/**
 * Stone courtyard flagging & terrace pavement texture (`青石庭院条石铺装`)
 */
function buildCourtyardPavingTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bmp = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bmp.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = '#4c4943';
    ctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, w, h);

    const grid = 8;
    const step = w / grid;
    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const s = hash2(gx * 17 + gy, 3.3);
        const r = Math.round(136 + s * 36);
        const g = Math.round(131 + s * 34);
        const b = Math.round(122 + s * 30);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);

        const bv = Math.round(150 + s * 68);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(gx * step + 2.5, gy * step + 2.5, step - 5, step - 5);
      }
    }
  }

  return {
    map: makeTex(THREE, col, renderer, { repeat: [6, 6], isColor: true }),
    bumpMap: makeTex(THREE, bmp, renderer, { repeat: [6, 6], isColor: false }),
  };
}

/**
 * Six-syllable mantra embossed gilded bronze cylinder for prayer wheels (`六字真言转经筒`)
 */
function buildPrayerWheelTexture(THREE, renderer) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c8922d');
    g.addColorStop(0.5, '#f6d470');
    g.addColorStop(1, '#b67d22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#7e2219';
    ctx.fillRect(0, 18, w, 16);
    ctx.fillRect(0, h - 34, w, 16);

    ctx.strokeStyle = '#6c420e';
    ctx.lineWidth = 4;
    for (let x = 22; x < w; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 66);
      ctx.lineTo(x + 26, 66);
      ctx.moveTo(x + 6, 66);
      ctx.quadraticCurveTo(x + 22, 118, x + 8, 178);
      ctx.moveTo(x + 20, 92);
      ctx.arc(x + 14, 126, 9, 0, Math.PI * 1.5);
      ctx.stroke();
    }
  }

  return makeTex(THREE, c, renderer, { repeat: [1, 1], isColor: true });
}

/**
 * Soft radial puff texture for Weisang incense smoke & valley mountain mist (`煨桑青烟 / 山谷轻岚`)
 */
function buildSmokeTexture(THREE, renderer) {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(s * 0.5, s * 0.5, 4, s * 0.5, s * 0.5, s * 0.48);
    g.addColorStop(0, 'rgba(236, 241, 246, 0.74)');
    g.addColorStop(0.45, 'rgba(218, 226, 234, 0.34)');
    g.addColorStop(1, 'rgba(210, 218, 226, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  return makeTex(THREE, c, renderer, { clamp: true, isColor: true });
}

export function createWudangMaterials(THREE, renderer) {
  const disposables = [];
  const trackTex = (t) => {
    if (t) disposables.push(t);
    return t;
  };
  const trackMat = (m) => {
    if (m) disposables.push(m);
    return m;
  };

  const whiteTex = buildPlasterTextures(THREE, renderer, {
    baseHex: '#eeeae0',
    shadeHex: '#cec5b4',
    streakHex: 'rgba(130, 120, 105, 0.55)',
    baseSoilHex: 'rgba(128, 118, 102, 0.7)',
    repeat: [3, 2],
  });
  trackTex(whiteTex.map);
  trackTex(whiteTex.bumpMap);

  const yellowTex = buildPlasterTextures(THREE, renderer, {
    baseHex: '#dfa93d',
    shadeHex: '#b87c1e',
    streakHex: 'rgba(120, 72, 16, 0.52)',
    baseSoilHex: 'rgba(122, 82, 24, 0.6)',
    repeat: [3, 2],
  });
  trackTex(yellowTex.map);
  trackTex(yellowTex.bumpMap);

  const bianmaTex = buildBianmaTextures(THREE, renderer);
  trackTex(bianmaTex.map);
  trackTex(bianmaTex.bumpMap);

  const graniteTex = buildGraniteMasonryTextures(THREE, renderer, { repeat: [5, 2] });
  trackTex(graniteTex.map);
  trackTex(graniteTex.bumpMap);

  const warmStoneTex = buildGraniteMasonryTextures(THREE, renderer, { repeat: [3, 2], warmTone: true });
  trackTex(warmStoneTex.map);
  trackTex(warmStoneTex.bumpMap);

  const pavingTex = buildCourtyardPavingTextures(THREE, renderer);
  trackTex(pavingTex.map);
  trackTex(pavingTex.bumpMap);

  const gildedTileTex = buildGildedTileTextures(THREE, renderer);
  trackTex(gildedTileTex.map);
  trackTex(gildedTileTex.bumpMap);

  const creekTex = buildCreekWaterTextures(THREE, renderer);
  trackTex(creekTex.map);
  trackTex(creekTex.bumpMap);

  const plaqueTex = trackTex(buildGuangjuesiPlaqueTexture(THREE, renderer));
  const steleTex = trackTex(buildSteleFaceTexture(THREE, renderer));
  const curtainTex = trackTex(buildXiangbuCurtainTexture(THREE, renderer));
  const beamTex = trackTex(buildTibetanBeamTexture(THREE, renderer));
  const windowTex = trackTex(buildWindowLatticeTexture(THREE, renderer));
  const wheelTex = trackTex(buildPrayerWheelTexture(THREE, renderer));
  const smokeTex = trackTex(buildSmokeTexture(THREE, renderer));

  // Shared zero-sphere botanical kit for Yinshan pines, cypresses & mountain birches
  const botanical = createSharedBotanicalMaterials(THREE, renderer);

  const materials = {
    whiteWall: trackMat(
      new THREE.MeshStandardMaterial({
        map: whiteTex.map,
        bumpMap: whiteTex.bumpMap,
        bumpScale: 0.10,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    stupaWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf5f1e8,
        bumpMap: whiteTex.bumpMap,
        bumpScale: 0.05,
        roughness: 0.70,
        metalness: 0.03,
      })
    ),
    yellowWall: trackMat(
      new THREE.MeshStandardMaterial({
        map: yellowTex.map,
        bumpMap: yellowTex.bumpMap,
        bumpScale: 0.09,
        roughness: 0.78,
        metalness: 0.03,
      })
    ),
    bianmaWall: trackMat(
      new THREE.MeshStandardMaterial({
        map: bianmaTex.map,
        bumpMap: bianmaTex.bumpMap,
        bumpScale: 0.16,
        roughness: 0.90,
        metalness: 0.02,
      })
    ),
    blackFrame: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1a1819,
        roughness: 0.88,
        metalness: 0.04,
      })
    ),
    // Black yak-hair Tibetan rooftop victory banner (`黑牦牛毛胜利幢`)
    yakHairBanner: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1f1c1d,
        roughness: 0.94,
        metalness: 0.02,
      })
    ),
    windowGlow: trackMat(
      new THREE.MeshStandardMaterial({
        map: windowTex,
        emissive: new THREE.Color(0xffa942),
        emissiveMap: windowTex,
        emissiveIntensity: 0.28,
        roughness: 0.34,
        metalness: 0.05,
      })
    ),
    // Warm glowing courtyard Tibetan bronze lantern glass (`藏式宫灯`)
    lanternGlass: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe4aa,
        emissive: new THREE.Color(0xff9d32),
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.04,
      })
    ),
    xiangbuCurtain: trackMat(
      new THREE.MeshStandardMaterial({
        map: curtainTex,
        roughness: 0.80,
        metalness: 0.03,
        side: THREE.DoubleSide,
      })
    ),
    crimsonWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7a1c17,
        roughness: 0.46,
        metalness: 0.06,
      })
    ),
    paintedBeam: trackMat(
      new THREE.MeshStandardMaterial({
        map: beamTex,
        roughness: 0.54,
        metalness: 0.06,
      })
    ),
    darkTimber: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b2a1e,
        roughness: 0.82,
        metalness: 0.03,
      })
    ),
    // Gilded bronze (`鎏金铜`) for Dharma Wheels, deer, roundels & stupa spires
    gildedBronze: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xecbe4a,
        metalness: 0.93,
        roughness: 0.20,
        clearcoat: 0.38,
        clearcoatRoughness: 0.20,
      })
    ),
    // Ribbed gilded bronze roof tiles (`鎏金铜筒瓦`) for Dongkuor & Suburga golden pavilions
    gildedRoofTile: trackMat(
      new THREE.MeshPhysicalMaterial({
        map: gildedTileTex.map,
        bumpMap: gildedTileTex.bumpMap,
        bumpScale: 0.12,
        metalness: 0.88,
        roughness: 0.24,
        clearcoat: 0.32,
      })
    ),
    agedBronze: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x625036,
        metalness: 0.74,
        roughness: 0.42,
      })
    ),
    prayerWheel: trackMat(
      new THREE.MeshStandardMaterial({
        map: wheelTex,
        metalness: 0.84,
        roughness: 0.26,
      })
    ),
    guangjuesiPlaque: trackMat(
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        emissive: new THREE.Color(0x523c14),
        emissiveIntensity: 0.14,
        roughness: 0.34,
        metalness: 0.22,
      })
    ),
    steleFace: trackMat(
      new THREE.MeshStandardMaterial({
        map: steleTex,
        roughness: 0.78,
        metalness: 0.05,
      })
    ),
    agatuRoof: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8f8372,
        bumpMap: pavingTex.bumpMap,
        bumpScale: 0.05,
        roughness: 0.92,
        metalness: 0.02,
      })
    ),
    graniteWall: trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex.map,
        bumpMap: graniteTex.bumpMap,
        bumpScale: 0.18,
        roughness: 0.90,
        metalness: 0.04,
      })
    ),
    dressedStone: trackMat(
      new THREE.MeshStandardMaterial({
        map: warmStoneTex.map,
        bumpMap: warmStoneTex.bumpMap,
        bumpScale: 0.11,
        roughness: 0.80,
        metalness: 0.04,
      })
    ),
    courtyardPaving: trackMat(
      new THREE.MeshStandardMaterial({
        map: pavingTex.map,
        bumpMap: pavingTex.bumpMap,
        bumpScale: 0.08,
        roughness: 0.86,
        metalness: 0.03,
      })
    ),
    valleyTerrain: trackMat(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.02,
      })
    ),
    graniteBoulder: trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex.map,
        color: 0x8d8983,
        roughness: 0.90,
        metalness: 0.05,
      })
    ),
    // Animated flowing Wudang Creek mountain stream water
    creekWater: trackMat(
      new THREE.MeshPhysicalMaterial({
        map: creekTex.map,
        bumpMap: creekTex.bumpMap,
        bumpScale: 0.08,
        color: 0xffffff,
        roughness: 0.14,
        metalness: 0.16,
        clearcoat: 0.88,
        clearcoatRoughness: 0.10,
        transparent: true,
        opacity: 0.88,
      })
    ),
    emberGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9561a,
        emissive: new THREE.Color(0xff6b1c),
        emissiveIntensity: 1.4,
        roughness: 0.5,
      })
    ),
    incenseSmoke: trackMat(
      new THREE.MeshBasicMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ),
    // Translucent Yinshan canyon morning/twilight mist veils (`山谷轻岚`)
    valleyMist: trackMat(
      new THREE.MeshBasicMaterial({
        map: smokeTex,
        color: 0xe6edf4,
        transparent: true,
        opacity: 0.08,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ),
    // Red-gold monastic debate cushion felt (`辩经石垫`)
    debateCushion: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9c281e,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    prayerFlags: [0x245aa3, 0xf2eee4, 0xb82b24, 0x2c7848, 0xe2ae34].map((hex) =>
      trackMat(
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.78,
          metalness: 0.02,
          side: THREE.DoubleSide,
        })
      )
    ),
    birchBark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6e1d8,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    birchFoliage: trackMat(
      new THREE.MeshStandardMaterial({
        map: botanical.materials.broadleafSpray.map,
        color: 0xd8a846,
        alphaTest: 0.34,
        roughness: 0.74,
        side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide,
      })
    ),
    botanical: botanical.materials,
  };

  return {
    materials,
    textures: {
      creekMap: creekTex.map,
      creekBump: creekTex.bumpMap,
    },
    dispose() {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') item.dispose();
      }
      if (botanical && typeof botanical.dispose === 'function') botanical.dispose();
    },
  };
}
