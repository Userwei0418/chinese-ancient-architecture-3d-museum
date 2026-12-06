/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺 · 唐永徽三年 652 / 长安四年 704`)
 * Museum-Grade 100% Procedural Canvas PBR Material & Texture Library (Zero External Assets / Zero 404s)
 *
 * Authentic High-Tang Chang'an Palette & Micro-Surface Craft:
 *   - Warm Loess-Yellow & Weathered Buff-Ochre Tang Kiln Brick (`唐代黄土青灰磨砖对缝` — genuine Xi'an Dayanta warm earth-ochre & weathered grey-buff brick masonry with lime mortar joints & subtle age patina)
 *   - Recessed Brick Pilaster & Corbelled Dentil Stone Trim (`砖砌倚柱与菱角牙子叠涩砖`)
 *   - Tang Imperial Crimson Lacquer Pillars & Dougong (`盛唐朱砂大柱与铺作斗栱`)
 *   - High-Tang White Lime Plaster Hall Walls (`唐构白灰粉墙`)
 *   - Deep Charcoal-Slate Tang Cylinder Roof Tiles (`唐式青黛筒板瓦`)
 *   - Carved Bluestone Lintel Bas-Relief (`西门楣阎立本风线刻佛陀说法图`)
 *   - Tang Taizong & Gaozong Imperial Calligraphic Steles (`褚遂良楷书大唐三藏圣教序 / 序记碑`)
 *   - Authentic Monastery Plaques (`「大慈恩寺」`, `「大雄宝殿」`, `「大遍觉堂」`, `「雁塔题名」`, `「晨钟」`, `「暮鼓」`)
 *   - Shared Procedural Botanical Materials (`shared_assets/botanical_kit.js`: ancient Tang scholar trees, Qujiang willows & bamboo)
 *   - Feathered Procedural Incense & Guanzhong Valley Mist (`羽化香烟与曲江云岚`)
 */

import { createSharedBotanicalMaterials } from '../shared_assets/botanical_kit.js';

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return {
    width: w,
    height: h,
    getContext: () => null,
  };
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function finalizeTexture(THREE, canvas, renderer, { repeat = [1, 1], isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  const maxAniso =
    renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function'
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
      : 4;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Signature Dayanta Weathered Warm-Ochre / Loess-Grey Tang Pagoda Brick (`大雁塔磨砖对缝青黄古砖`)
 * Authentic Xi'an Dayanta bricks have a distinctive warm buff-ochre / weathered loess-sandstone tone
 * fired from Guanzhong clay, mellowed by 1,300 years of wind, sun, and subtle vertical rain streaks.
 */
function buildDayantaBrickTextures(THREE, renderer) {
  const w = 1024;
  const h = 1024;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    // Base lime-clay mortar tone
    ctx.fillStyle = '#8b7d69';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#3c3c3c';
    bCtx.fillRect(0, 0, w, h);

    const rows = 32;
    const cols = 12;
    const rowH = h / rows;
    const colW = w / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * (colW * 0.5);
      // Slight horizontal course tonal banding typical of centuries of restoration
      const bandShift = (Math.sin(r * 0.45) * 6 + (hash2(r, 7.1) - 0.5) * 10);

      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const n = hash2(c * 3.1 + r * 0.7, r * 5.3);
        const n2 = hash2(c * 7.7, r * 11.3);

        // Warm weathered Tang buff-ochre-grey kiln brick palette
        const R = Math.max(92, Math.min(188, Math.round(148 + (n - 0.5) * 32 + bandShift)));
        const G = Math.max(82, Math.min(168, Math.round(128 + (n - 0.5) * 28 + bandShift * 0.85)));
        const B = Math.max(66, Math.min(140, Math.round(101 + (n2 - 0.5) * 22 + bandShift * 0.65)));

        const padX = 2.2;
        const padY = 2.0;
        const bw = colW - padX * 2;
        const bh = rowH - padY * 2;

        const grad = ctx.createLinearGradient(x, y, x, y + bh);
        grad.addColorStop(0, `rgb(${Math.min(210, R + 8)},${Math.min(190, G + 7)},${Math.min(165, B + 6)})`);
        grad.addColorStop(0.55, `rgb(${R},${G},${B})`);
        grad.addColorStop(1, `rgb(${Math.max(65, R - 14)},${Math.max(58, G - 13)},${Math.max(46, B - 11)})`);

        ctx.fillStyle = grad;
        ctx.fillRect(x + padX, y + padY, bw, bh);

        // Subtle kiln speckle & pitting
        if (n2 > 0.45) {
          ctx.fillStyle = n2 > 0.75 ? 'rgba(62,48,34,0.18)' : 'rgba(215,198,168,0.14)';
          ctx.fillRect(x + padX + bw * 0.12, y + padY + bh * 0.25, bw * 0.72, bh * 0.45);
        }

        // Bump height variation per brick
        const bv = Math.round(168 + (n - 0.5) * 52);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + padX, y + padY, bw, bh);
        bCtx.strokeStyle = 'rgba(225,225,225,0.28)';
        bCtx.lineWidth = 1;
        bCtx.strokeRect(x + padX + 0.5, y + padY + 0.5, bw - 1, bh - 1);
      }
    }

    // Subtle 1300-year vertical rainwater & loess dust weathering streaks
    for (let i = 0; i < 42; i++) {
      const sx = hash2(i, 19.3) * w;
      const sw = 10 + hash2(i, 31.7) * 34;
      const g = ctx.createLinearGradient(sx, 0, sx, h);
      g.addColorStop(0, 'rgba(64,54,42,0.16)');
      g.addColorStop(0.45, 'rgba(84,72,56,0.06)');
      g.addColorStop(1, 'rgba(54,46,36,0.14)');
      ctx.fillStyle = g;
      ctx.fillRect(sx, 0, sw, h);
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [2, 2], isColor: false }),
  };
}

/**
 * 2. Plinth & Base Terrace Dark-Grey Guanzhong Ashlar Brick (`砖台基座青灰大条砖`)
 */
function buildPlinthBrickTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#5c5851';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, 0, w, h);

    const rows = 16;
    const cols = 6;
    const rowH = h / rows;
    const colW = w / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const off = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + off;
        const n = hash2(c * 4.3, r * 6.7);
        const R = Math.round(112 + (n - 0.5) * 26);
        const G = Math.round(105 + (n - 0.5) * 24);
        const B = Math.round(94 + (n - 0.5) * 22);
        ctx.fillStyle = `rgb(${R},${G},${B})`;
        ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

        const bv = Math.round(170 + (n - 0.5) * 44);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [4, 1.5], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [4, 1.5], isColor: false }),
  };
}

/**
 * 3. Tang Monastery Bluestone Courtyard Paving (`大慈恩寺青石条石广场铺地`)
 */
function buildCourtyardStoneTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#5c5a55';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, 0, w, h);

    const rows = 8;
    const cols = 8;
    const rw = w / cols;
    const rh = h / rows;

    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (rw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * rw + shift;
        const y = r * rh;
        const n = hash2(c * 2.7 + r, r * 4.1);
        const v = Math.round(126 + (n - 0.5) * 24);
        ctx.fillStyle = `rgb(${v + 4},${v + 1},${v - 5})`;
        ctx.fillRect(x + 2.5, y + 2.5, rw - 5, rh - 5);

        // Chisel wear highlight
        ctx.fillStyle = 'rgba(230,224,210,0.08)';
        ctx.fillRect(x + 6, y + 6, rw - 12, rh * 0.32);

        const bv = Math.round(180 + (n - 0.5) * 35);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + 2.5, y + 2.5, rw - 5, rh - 5);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [16, 16], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [16, 16], isColor: false }),
  };
}

/**
 * 4. High-Tang Deep Charcoal-Grey Cylinder Roof Tiles (`唐式青黛筒板瓦`)
 */
function buildTangTileTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#343b42';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, 0, w, h);

    const cols = 16;
    const cw = w / cols;
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const g = ctx.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0, '#252b31');
      g.addColorStop(0.28, '#4a535c');
      g.addColorStop(0.5, '#5b646e');
      g.addColorStop(0.75, '#3b434b');
      g.addColorStop(1, '#22272c');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, cw, h);

      const bg = bCtx.createLinearGradient(x, 0, x + cw, 0);
      bg.addColorStop(0, '#2a2a2a');
      bg.addColorStop(0.5, '#ebebeb');
      bg.addColorStop(1, '#2a2a2a');
      bCtx.fillStyle = bg;
      bCtx.fillRect(x, 0, cw, h);
    }

    // Horizontal overlapping tile-course shadow lips
    const courses = 14;
    const ch = h / courses;
    for (let r = 0; r < courses; r++) {
      const y = r * ch;
      ctx.fillStyle = 'rgba(14,18,22,0.42)';
      ctx.fillRect(0, y, w, 3.2);
      ctx.fillStyle = 'rgba(195,205,215,0.12)';
      ctx.fillRect(0, y + 3.2, w, 2.0);
      bCtx.fillStyle = 'rgba(20,20,20,0.65)';
      bCtx.fillRect(0, y, w, 3.5);
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [6, 3], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [6, 3], isColor: false }),
  };
}

/**
 * 5. High-Tang Crimson Lacquer Timber (`盛唐丹朱大柱与殿宇斗栱`)
 */
function buildTangCrimsonTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#7b281f';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 180; i++) {
      const x = hash2(i, 3.1) * w;
      const bw = 2 + hash2(i, 8.4) * 9;
      const dark = hash2(i, 12.2) > 0.5;
      ctx.fillStyle = dark ? 'rgba(54,14,10,0.16)' : 'rgba(155,58,42,0.14)';
      ctx.fillRect(x, 0, bw, h);
      bCtx.fillStyle = dark ? 'rgba(55,55,55,0.28)' : 'rgba(185,185,185,0.22)';
      bCtx.fillRect(x, 0, bw * 0.6, h);
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [1, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [1, 2], isColor: false }),
  };
}

/**
 * 6. High-Tang White Lime Plaster Wall (`唐代寺观白灰粉墙`)
 */
function buildLimePlasterTexture(THREE, renderer) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e7dfd1';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const x = hash2(i, 1.3) * w;
      const y = hash2(i, 9.7) * h;
      const r = 4 + hash2(i, 5.5) * 18;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(182,168,148,0.06)' : 'rgba(255,252,244,0.08)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [2, 2], isColor: true });
}

/**
 * 7. Tang Carved Bluestone Lintel (`大雁塔西门楣线刻阿弥陀佛说法图`)
 * Fine silver-grey line-engraved Tang Buddhist lotus halo, seated Buddha & flanking bodhisattvas
 */
function buildCarvedLintelTexture(THREE, renderer) {
  const w = 1024;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Weathered dark bluestone base
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#50565c');
    grad.addColorStop(0.5, '#41474d');
    grad.addColorStop(1, '#32373c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle stone grain
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(220,225,228,0.04)' : 'rgba(15,18,22,0.07)';
      ctx.fillRect(hash2(i, 2.2) * w, hash2(i, 6.4) * h, 18, 4);
    }

    // Engraved Tang scroll border (`卷草忍冬纹边饰`)
    ctx.strokeStyle = 'rgba(216,214,202,0.52)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    // Central Tang architectural canopy (`庑殿宝盖`) & seated Buddha halo (`背光莲座`)
    const cx = w * 0.5;
    const cy = h * 0.54;

    // Mandala double aureole
    ctx.strokeStyle = 'rgba(232,228,214,0.68)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 16, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - 42, 46, 0, Math.PI * 2);
    ctx.stroke();

    // Lotus throne petals (`须弥莲花宝座`)
    for (let p = -4; p <= 4; p++) {
      ctx.beginPath();
      ctx.ellipse(cx + p * 22, cy + 84, 14, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Central Buddha silhouette lines
    ctx.fillStyle = 'rgba(210,206,192,0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy - 44, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy + 72);
    ctx.quadraticCurveTo(cx - 34, cy - 8, cx, cy - 16);
    ctx.quadraticCurveTo(cx + 34, cy - 8, cx + 56, cy + 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flanking Bodhisattvas & Flying Apsaras (`胁侍菩萨与飞天`)
    for (const side of [-1, 1]) {
      for (let k = 1; k <= 2; k++) {
        const bx = cx + side * (145 * k);
        ctx.beginPath();
        ctx.arc(bx, cy - 26, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(bx, cy + 28, 22, 54, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Flowing apsara ribbons in upper corners
      ctx.beginPath();
      ctx.moveTo(cx + side * 120, 74);
      ctx.bezierCurveTo(cx + side * 220, 40, cx + side * 320, 112, cx + side * 430, 68);
      ctx.stroke();
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true });
}

/**
 * 8. Tang Imperial Calligraphic Stele (`大唐三藏圣教序 / 序记` 褚遂良楷书碑)
 */
function buildImperialSteleTexture(THREE, renderer, titleText, subtitleText) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Polished dark inkstone bluestone face
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#2a2e33');
    grad.addColorStop(0.5, '#1e2226');
    grad.addColorStop(1, '#26292d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Ornate dragon-vine border
    ctx.strokeStyle = 'rgba(218,200,158,0.65)';
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, w - 80, h - 80);

    // Top seal-script header (`篆额`)
    ctx.fillStyle = '#e5cf9b';
    ctx.font = 'bold 42px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titleText, w * 0.5, 118);

    ctx.fillStyle = 'rgba(222,208,176,0.82)';
    ctx.font = '24px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText(subtitleText, w * 0.5, 174);

    // Vertical incised Chu Suiliang calligraphy columns (`纵行楷书碑文`)
    const sampleGlyphs = '盖闻二仪有象显覆载以含生四时无形潜寒暑以化物是以窥天鉴地庸愚皆识其端明阴洞阳贤哲罕穷其数大唐三藏法师玄奘西行求法十有七载翻译真经弘宣佛道慈恩宝塔巍然长安';
    ctx.fillStyle = 'rgba(224,218,202,0.72)';
    ctx.font = '22px "Songti SC", "Noto Serif SC", serif';
    const cols = 11;
    const rows = 23;
    for (let col = 0; col < cols; col++) {
      const gx = w - 74 - col * 36;
      for (let row = 0; row < rows; row++) {
        const gy = 230 + row * 31;
        const ch = sampleGlyphs[(col * rows + row) % sampleGlyphs.length];
        ctx.fillText(ch, gx, gy);
      }
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true });
}

/**
 * 9. Tang Straight-Mullion Window Lattice (`盛唐朱漆直棂窗与暖纸灯影`)
 */
function buildTangLatticeTexture(THREE, renderer) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Warm mulberry-paper glow
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 30, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, '#ffe4a8');
    grad.addColorStop(0.65, '#dfa864');
    grad.addColorStop(1, '#9c6334');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Authentic Tang vertical `直棂` mullions (dense crisp crimson bars)
    ctx.fillStyle = '#5e1d15';
    const bars = 12;
    const step = w / bars;
    for (let i = 0; i <= bars; i++) {
      ctx.fillRect(i * step - 6, 0, 12, h);
    }
    // Three horizontal cross-rails (`横栿`)
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h * 0.5 - 10, w, 20);
    ctx.fillRect(0, h - 24, w, 24);
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true });
}

/**
 * 10. Crisp Calligraphic Monastery Plaque (`匾额`)
 */
function buildPlaqueTexture(THREE, renderer, text, { bg = '#1b2638', border = '#d8b45c', fg = '#f6dc8d' } = {}) {
  const w = 512;
  const h = 216;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = fg;
    ctx.font = 'bold 92px "Songti SC", "Noto Serif SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, h * 0.53);
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true });
}

/**
 * 11. Feathered Incense Smoke & Guanzhong Valley Mist AlphaMap (Zero Hard Plane Edges!)
 */
function buildFeatheredMistAlphaTexture(THREE, renderer) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 24; i++) {
      const px = w * (0.20 + hash2(i, 4.1) * 0.60);
      const py = h * (0.24 + hash2(i, 8.9) * 0.52);
      const rx = w * (0.14 + hash2(i, 12.3) * 0.16);
      const ry = h * (0.16 + hash2(i, 16.7) * 0.16);
      const g = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
      g.addColorStop(0, 'rgba(255,255,255,0.28)');
      g.addColorStop(0.55, 'rgba(220,220,220,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Strict oval border mask so edges fade strictly to 0 alpha
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.12, w * 0.5, h * 0.5, w * 0.49);
    mask.addColorStop(0, 'rgba(255,255,255,1)');
    mask.addColorStop(0.68, 'rgba(255,255,255,0.75)');
    mask.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: false });
}

export function createDayanMaterials(THREE, renderer) {
  const textures = [];
  const regTex = (t) => {
    if (t) textures.push(t);
    return t;
  };

  // Shared museum botanical kit (ancient Tang scholar trees, Qujiang willows, monastery bamboo)
  const sharedBotanical = createSharedBotanicalMaterials(THREE, renderer, {
    broadleafPalette: { dark: '#244728', mid: '#3a6636', light: '#5c8a47', tip: '#82ab5a' },
  });

  const brickPair = buildDayantaBrickTextures(THREE, renderer);
  regTex(brickPair.map);
  regTex(brickPair.bumpMap);

  const plinthPair = buildPlinthBrickTextures(THREE, renderer);
  regTex(plinthPair.map);
  regTex(plinthPair.bumpMap);

  const pavingPair = buildCourtyardStoneTextures(THREE, renderer);
  regTex(pavingPair.map);
  regTex(pavingPair.bumpMap);

  const tilePair = buildTangTileTextures(THREE, renderer);
  regTex(tilePair.map);
  regTex(tilePair.bumpMap);

  const crimsonPair = buildTangCrimsonTextures(THREE, renderer);
  regTex(crimsonPair.map);
  regTex(crimsonPair.bumpMap);

  const plasterTex = regTex(buildLimePlasterTexture(THREE, renderer));
  const lintelTex = regTex(buildCarvedLintelTexture(THREE, renderer));
  const steleEastTex = regTex(
    buildImperialSteleTexture(THREE, renderer, '大唐三藏圣教序', '太宗文皇帝制 · 褚遂良书')
  );
  const steleWestTex = regTex(
    buildImperialSteleTexture(THREE, renderer, '大唐三藏圣教序记', '皇太子治述 · 褚遂良书')
  );
  const latticeTex = regTex(buildTangLatticeTexture(THREE, renderer));
  const mistAlphaTex = regTex(buildFeatheredMistAlphaTexture(THREE, renderer));

  const materials = {
    ...sharedBotanical.materials,

    // 1. Pagoda Warm Buff-Ochre / Loess-Grey Tang Kiln Brick (`大雁塔磨砖对缝`)
    pagodaBrick: new THREE.MeshStandardMaterial({
      map: brickPair.map,
      bumpMap: brickPair.bumpMap,
      bumpScale: 0.048,
      roughness: 0.86,
      metalness: 0.02,
    }),

    // Slightly warmer/lighter trim brick for pilasters (`倚柱`), architraves (`阑额`) & `菱角牙子`
    pagodaBrickTrim: new THREE.MeshStandardMaterial({
      map: brickPair.map,
      bumpMap: brickPair.bumpMap,
      bumpScale: 0.036,
      color: 0xf4e4c8,
      roughness: 0.82,
      metalness: 0.03,
    }),

    // Slightly darker shaded brick for recessed wall panels & arched vaults
    pagodaBrickShadow: new THREE.MeshStandardMaterial({
      map: brickPair.map,
      bumpMap: brickPair.bumpMap,
      bumpScale: 0.042,
      color: 0xc2b197,
      roughness: 0.90,
      metalness: 0.02,
    }),

    // 2. Monumental 4.2m Plinth & Monastery Walls
    plinthBrick: new THREE.MeshStandardMaterial({
      map: plinthPair.map,
      bumpMap: plinthPair.bumpMap,
      bumpScale: 0.052,
      roughness: 0.88,
      metalness: 0.03,
    }),

    bluestone: new THREE.MeshStandardMaterial({
      color: 0x8d8b84,
      bumpMap: plinthPair.bumpMap,
      bumpScale: 0.026,
      roughness: 0.78,
      metalness: 0.04,
    }),

    bluestoneDark: new THREE.MeshStandardMaterial({
      color: 0x5c5e60,
      roughness: 0.80,
      metalness: 0.05,
    }),

    courtyardPaving: new THREE.MeshStandardMaterial({
      map: pavingPair.map,
      bumpMap: pavingPair.bumpMap,
      bumpScale: 0.028,
      roughness: 0.84,
      metalness: 0.02,
    }),

    // 3. High-Tang Monastery Timber, Crimson Pillars, White Lime Plaster & Deep Grey Tiles
    tangCrimson: new THREE.MeshStandardMaterial({
      map: crimsonPair.map,
      bumpMap: crimsonPair.bumpMap,
      bumpScale: 0.024,
      roughness: 0.56,
      metalness: 0.04,
    }),

    tangTimberDark: new THREE.MeshStandardMaterial({
      color: 0x45241b,
      roughness: 0.72,
      metalness: 0.04,
    }),

    tangPlasterWall: new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.92,
      metalness: 0.01,
    }),

    monasteryWallOchre: new THREE.MeshStandardMaterial({
      map: plasterTex,
      color: 0xb0533c,
      roughness: 0.86,
      metalness: 0.02,
    }),

    tangTile: new THREE.MeshStandardMaterial({
      map: tilePair.map,
      bumpMap: tilePair.bumpMap,
      bumpScale: 0.056,
      roughness: 0.62,
      metalness: 0.08,
    }),

    tangTileRib: new THREE.MeshStandardMaterial({
      color: 0x49515a,
      roughness: 0.56,
      metalness: 0.12,
    }),

    tangRidgeGrey: new THREE.MeshStandardMaterial({
      color: 0x6c7278,
      roughness: 0.64,
      metalness: 0.08,
    }),

    // 4. Gilded Bronze Finial (`鎏金宝刹`), Xuanzang Bronze Statue, Bell & Incense Burner
    gildedBronze: new THREE.MeshStandardMaterial({
      color: 0xdca84a,
      roughness: 0.26,
      metalness: 0.88,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      color: 0x524b3d,
      roughness: 0.44,
      metalness: 0.78,
    }),

    patinaBronze: new THREE.MeshStandardMaterial({
      color: 0x4a6358,
      roughness: 0.50,
      metalness: 0.72,
    }),

    // 5. Carved Bluestone Lintel & Chu Suiliang Imperial Steles
    carvedLintel: new THREE.MeshStandardMaterial({
      map: lintelTex,
      roughness: 0.76,
      metalness: 0.05,
    }),

    steleOrderEast: new THREE.MeshStandardMaterial({
      map: steleEastTex,
      roughness: 0.46,
      metalness: 0.12,
    }),

    steleOrderWest: new THREE.MeshStandardMaterial({
      map: steleWestTex,
      roughness: 0.46,
      metalness: 0.12,
    }),

    // 6. Warm Glowing Interior Lattice, Tang Palace Lanterns & Incense Embers
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeTex,
      emissive: 0xffa642,
      emissiveMap: latticeTex,
      emissiveIntensity: 0.22,
      roughness: 0.60,
      metalness: 0.02,
    }),

    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xc93524,
      emissive: 0xff6e2b,
      emissiveIntensity: 0.45,
      roughness: 0.48,
      metalness: 0.02,
    }),

    incenseGlow: new THREE.MeshStandardMaterial({
      color: 0xff6a24,
      emissive: 0xff5a18,
      emissiveIntensity: 1.6,
      roughness: 0.4,
    }),

    // 7. Calligraphic Plaques
    plaqueCien: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '大慈恩寺', { bg: '#1c2b40', border: '#dfb85d', fg: '#fae193' })),
      roughness: 0.42,
      metalness: 0.18,
    }),
    plaqueDaxiong: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '大雄宝殿', { bg: '#261816', border: '#dfb85d', fg: '#fae193' })),
      roughness: 0.42,
      metalness: 0.18,
    }),
    plaqueSanzang: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '大遍觉堂', { bg: '#1d2d28', border: '#dfb85d', fg: '#fae193' })),
      roughness: 0.42,
      metalness: 0.18,
    }),
    plaqueBell: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '雁塔晨钟', { bg: '#241a18', border: '#d4ad58', fg: '#f4dc94' })),
      roughness: 0.46,
      metalness: 0.14,
    }),
    plaqueDrum: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '慈恩暮鼓', { bg: '#241a18', border: '#d4ad58', fg: '#f4dc94' })),
      roughness: 0.46,
      metalness: 0.14,
    }),

    // 8. Terrain, Distant Qinling Mountains, Qujiang Lotus Pond Water & Wild Geese
    guanzhongTerrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    }),

    qinlingMountain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.90,
      metalness: 0.01,
    }),

    qujiangWater: new THREE.MeshPhysicalMaterial({
      color: 0x2a5c5e,
      roughness: 0.12,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.90,
    }),

    wildGoose: new THREE.MeshStandardMaterial({
      color: 0xd9d2c5,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),

    incenseMist: new THREE.MeshBasicMaterial({
      color: 0xefe7da,
      alphaMap: mistAlphaTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };

  return {
    materials,
    textures: {
      brick: brickPair.map,
    },
    dispose() {
      sharedBotanical.dispose();
      for (const t of textures) {
        if (t && typeof t.dispose === 'function') t.dispose();
      }
      for (const m of Object.values(materials)) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
    },
  };
}
