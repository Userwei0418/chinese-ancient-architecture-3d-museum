/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺 · 唐永徽三年 652 / 长安四年 704`)
 * Museum-Grade 100% Procedural Canvas PBR Material & Texture Library (Zero External Assets / Zero 404s)
 *
 * Upgraded Micro-Surface PBR Fidelity:
 *   - High-resolution Tang Kiln Brick (`磨砖对缝青黄古砖`) with albedo + bump + roughness maps,
 *     individual brick bevels, lime-clay mortar seams, kiln firing variation & 1300-year rain patina
 *   - Dedicated Bluestone Ashlar & Carved Relief Stone (`关中青石`) with chisel texture & roughness variation
 *   - High-Tang Charcoal-Slate Cylinder Tiles (`盛唐青黛筒板瓦`) + Lotus Eave Disc (`莲花瓦当`) texture
 *   - Intricate White-Drawing Engraved Bluestone Lintel (`西门楣阎立本风线刻阿弥陀佛说法图`) + matching bumpMap
 *   - Polished Inkstone Chu Suiliang Imperial Calligraphic Steles (`褚遂良楷书大唐三藏圣教序 / 序记`) + carved bumpMap
 *   - Fine Tang Straight-Mullion Windows (`盛唐朱漆直棂窗`), Timber Door Panels (`朱漆门板`), & Framed Gold Plaques
 *   - Shared Procedural Botanical Materials (`shared_assets/botanical_kit.js`)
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

function finalizeTexture(THREE, canvas, renderer, { repeat = [1, 1], isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  const maxAniso =
    renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function'
      ? Math.min(16, renderer.capabilities.getMaxAnisotropy())
      : 8;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Signature Dayanta Weathered Warm-Ochre / Loess-Grey Tang Kiln Brick (`大雁塔磨砖对缝青黄古砖`)
 * Includes Albedo + High-Relief Bump + Micro-Roughness Maps with subtle mortar recesses,
 * kiln-fired color variation, chiseled brick arrises, and vertical rainwater patina.
 */
function buildDayantaBrickTextures(THREE, renderer) {
  const w = 1024;
  const h = 1024;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  if (ctx && bCtx && rCtx) {
    // Lime-clay recessed mortar base (`磨砖对缝` fine joints)
    ctx.fillStyle = '#736552';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#242424';
    bCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#f2f2f2';
    rCtx.fillRect(0, 0, w, h);

    const rows = 32;
    const cols = 10;
    const rowH = h / rows;
    const colW = w / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      // Authentic Tang alternating stretcher/header-like bond shift
      const offset = (r % 2) * (colW * 0.5);
      const courseBand = Math.sin(r * 0.42) * 7 + (hash2(r, 7.1) - 0.5) * 12;

      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const n = hash2(c * 3.1 + r * 0.7, r * 5.3);
        const n2 = hash2(c * 7.7 + 1.9, r * 11.3);
        const n3 = hash2(c * 13.1, r * 2.9);

        // Authentic Xi'an Dayanta warm loess-buff, pale ochre & kiln-smoked grey-ochre palette
        const smoke = n3 > 0.82 ? -18 : 0;
        const R = Math.max(82, Math.min(194, Math.round(154 + (n - 0.5) * 34 + courseBand + smoke)));
        const G = Math.max(72, Math.min(172, Math.round(132 + (n - 0.5) * 30 + courseBand * 0.85 + smoke)));
        const B = Math.max(58, Math.min(144, Math.round(103 + (n2 - 0.5) * 24 + courseBand * 0.65 + smoke * 0.85)));

        const padX = 1.9;
        const padY = 1.8;
        const bw = colW - padX * 2;
        const bh = rowH - padY * 2;

        const grad = ctx.createLinearGradient(x, y, x, y + bh);
        grad.addColorStop(0, `rgb(${Math.min(218, R + 12)},${Math.min(198, G + 10)},${Math.min(170, B + 8)})`);
        grad.addColorStop(0.22, `rgb(${R},${G},${B})`);
        grad.addColorStop(0.84, `rgb(${Math.max(58, R - 10)},${Math.max(50, G - 9)},${Math.max(40, B - 8)})`);
        grad.addColorStop(1, `rgb(${Math.max(48, R - 22)},${Math.max(42, G - 20)},${Math.max(34, B - 16)})`);

        ctx.fillStyle = grad;
        ctx.fillRect(x + padX, y + padY, bw, bh);

        // Kiln surface micro-pitting & warm dust mottling
        for (let p = 0; p < 3; p++) {
          const pn = hash2(c * 9.3 + p * 4.1, r * 6.7 + p * 2.3);
          const px = x + padX + pn * bw * 0.68;
          const py = y + padY + hash2(p * 3.7 + c, r * 8.1) * bh * 0.6;
          ctx.fillStyle = pn > 0.5 ? 'rgba(54,42,30,0.16)' : 'rgba(222,204,174,0.14)';
          ctx.fillRect(px, py, bw * (0.14 + pn * 0.22), bh * 0.28);
        }

        // Crisp top-edge highlight & bottom shadow for fine `磨砖对缝` masonry
        ctx.fillStyle = 'rgba(235,220,194,0.16)';
        ctx.fillRect(x + padX, y + padY, bw, 1.5);
        ctx.fillStyle = 'rgba(32,24,18,0.22)';
        ctx.fillRect(x + padX, y + padY + bh - 1.5, bw, 1.5);

        // High-relief bump map per brick with beveled edge
        const bv = Math.round(176 + (n - 0.5) * 48);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + padX, y + padY, bw, bh);
        bCtx.strokeStyle = 'rgba(110,110,110,0.65)';
        bCtx.lineWidth = 1.4;
        bCtx.strokeRect(x + padX + 0.5, y + padY + 0.5, bw - 1, bh - 1);

        // Roughness variation (weathered matte vs slightly burnished sun-faced clay)
        const rv = Math.round(196 + (n2 - 0.5) * 44);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + padX, y + padY, bw, bh);
      }
    }

    // Subtle 1300-year vertical rainwater & loess dust streaks
    for (let i = 0; i < 48; i++) {
      const sx = hash2(i, 19.3) * w;
      const sw = 8 + hash2(i, 31.7) * 30;
      const g = ctx.createLinearGradient(sx, 0, sx, h);
      g.addColorStop(0, 'rgba(54,44,34,0.19)');
      g.addColorStop(0.35, 'rgba(78,66,52,0.06)');
      g.addColorStop(0.75, 'rgba(62,52,40,0.09)');
      g.addColorStop(1, 'rgba(46,38,30,0.18)');
      ctx.fillStyle = g;
      ctx.fillRect(sx, 0, sw, h);
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [2, 2], isColor: false }),
    roughnessMap: finalizeTexture(THREE, roughC, renderer, { repeat: [2, 2], isColor: false }),
  };
}

/**
 * 2. Plinth & Base Terrace Guanzhong Ashlar Brick (`砖台基座青灰大条砖`)
 */
function buildPlinthBrickTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  if (ctx && bCtx && rCtx) {
    ctx.fillStyle = '#4e4b45';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#262626';
    bCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#eaeaea';
    rCtx.fillRect(0, 0, w, h);

    const rows = 16;
    const cols = 6;
    const rowH = h / rows;
    const colW = w / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const off = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + off;
        const n = hash2(c * 4.3 + r * 0.3, r * 6.7);
        const R = Math.round(116 + (n - 0.5) * 28);
        const G = Math.round(109 + (n - 0.5) * 25);
        const B = Math.round(97 + (n - 0.5) * 22);
        const grad = ctx.createLinearGradient(x, y, x, y + rowH);
        grad.addColorStop(0, `rgb(${R + 9},${G + 8},${B + 7})`);
        grad.addColorStop(1, `rgb(${R - 10},${G - 9},${B - 8})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

        const bv = Math.round(176 + (n - 0.5) * 46);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

        const rv = Math.round(205 + (n - 0.5) * 36);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      }
    }
    // Lower damp moss/earth weathering band
    const damp = ctx.createLinearGradient(0, h * 0.65, 0, h);
    damp.addColorStop(0, 'rgba(38,44,32,0)');
    damp.addColorStop(1, 'rgba(36,42,30,0.22)');
    ctx.fillStyle = damp;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [4, 1.5], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [4, 1.5], isColor: false }),
    roughnessMap: finalizeTexture(THREE, roughC, renderer, { repeat: [4, 1.5], isColor: false }),
  };
}

/**
 * 3. Tang Chiseled Bluestone (`关中青石凿纹石材`) for stairs, balustrades, pedestals & plinth caps
 */
function buildBluestoneTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#8b8a84';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    // Fine stone chisel lines & mineral speckle
    for (let i = 0; i < 1600; i++) {
      const x = hash2(i, 1.7) * w;
      const y = hash2(i, 9.3) * h;
      const len = 6 + hash2(i, 4.4) * 18;
      const light = hash2(i, 7.2) > 0.5;
      ctx.fillStyle = light ? 'rgba(218,216,208,0.11)' : 'rgba(42,44,48,0.13)';
      ctx.fillRect(x, y, len, 2);
      bCtx.fillStyle = light ? 'rgba(210,210,210,0.24)' : 'rgba(55,55,55,0.26)';
      bCtx.fillRect(x, y, len, 2);
    }

    // Subtle ashlar stone block joints
    ctx.strokeStyle = 'rgba(46,48,50,0.34)';
    ctx.lineWidth = 2;
    bCtx.strokeStyle = 'rgba(28,28,28,0.65)';
    bCtx.lineWidth = 2.5;
    for (let r = 0; r < 4; r++) {
      const y = r * (h / 4);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(w, y); bCtx.stroke();
      const shift = (r % 2) * (w * 0.25);
      for (let c = 0; c < 2; c++) {
        const x = (c * (w * 0.5) + shift) % w;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h / 4); ctx.stroke();
        bCtx.beginPath(); bCtx.moveTo(x, y); bCtx.lineTo(x, y + h / 4); bCtx.stroke();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [2, 2], isColor: false }),
  };
}

/**
 * 4. Tang Monastery Bluestone Courtyard Paving (`大慈恩寺青石条石广场铺地`)
 */
function buildCourtyardStoneTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  if (ctx && bCtx && rCtx) {
    ctx.fillStyle = '#504e48';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#242424';
    bCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#f0f0f0';
    rCtx.fillRect(0, 0, w, h);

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
        const n2 = hash2(c * 8.1, r * 3.7);
        const v = Math.round(126 + (n - 0.5) * 28);
        const warm = Math.round((n2 - 0.5) * 10);
        ctx.fillStyle = `rgb(${v + 4 + warm},${v + 2 + warm * 0.5},${v - 5})`;
        ctx.fillRect(x + 2.4, y + 2.4, rw - 4.8, rh - 4.8);

        // Worn footstep polish in stone center + subtle moss tint along seams
        ctx.fillStyle = 'rgba(232,226,214,0.09)';
        ctx.fillRect(x + 7, y + 7, rw - 14, rh * 0.42);
        if (n2 > 0.72) {
          ctx.fillStyle = 'rgba(66,82,54,0.16)';
          ctx.fillRect(x + 1.5, y + 1.5, rw - 3, 2.2);
        }

        const bv = Math.round(182 + (n - 0.5) * 34);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x + 2.4, y + 2.4, rw - 4.8, rh - 4.8);

        const rv = Math.round(184 + (n2 - 0.5) * 44);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x + 2.4, y + 2.4, rw - 4.8, rh - 4.8);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [18, 22], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [18, 22], isColor: false }),
    roughnessMap: finalizeTexture(THREE, roughC, renderer, { repeat: [18, 22], isColor: false }),
  };
}

/**
 * 5. High-Tang Deep Charcoal-Grey Cylinder Roof Tiles (`唐式青黛筒板瓦`)
 */
function buildTangTileTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  if (ctx && bCtx && rCtx) {
    ctx.fillStyle = '#2f363d';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#b8b8b8';
    rCtx.fillRect(0, 0, w, h);

    const cols = 16;
    const cw = w / cols;
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const n = hash2(c, 5.1);
      const tone = Math.round((n - 0.5) * 14);
      const g = ctx.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0, `rgb(${31 + tone},${37 + tone},${43 + tone})`);
      g.addColorStop(0.26, `rgb(${68 + tone},${76 + tone},${85 + tone})`);
      g.addColorStop(0.48, `rgb(${94 + tone},${102 + tone},${112 + tone})`);
      g.addColorStop(0.76, `rgb(${54 + tone},${62 + tone},${70 + tone})`);
      g.addColorStop(1, `rgb(${28 + tone},${33 + tone},${39 + tone})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, cw, h);

      const bg = bCtx.createLinearGradient(x, 0, x + cw, 0);
      bg.addColorStop(0, '#1e1e1e');
      bg.addColorStop(0.5, '#f2f2f2');
      bg.addColorStop(1, '#1e1e1e');
      bCtx.fillStyle = bg;
      bCtx.fillRect(x, 0, cw, h);

      const rg = rCtx.createLinearGradient(x, 0, x + cw, 0);
      rg.addColorStop(0, '#dcdcdc');
      rg.addColorStop(0.48, '#8a8a8a');
      rg.addColorStop(1, '#dcdcdc');
      rCtx.fillStyle = rg;
      rCtx.fillRect(x, 0, cw, h);
    }

    // Overlapping horizontal tile-course shadow lips & subtle dust
    const courses = 16;
    const ch = h / courses;
    for (let r = 0; r < courses; r++) {
      const y = r * ch;
      ctx.fillStyle = 'rgba(12,16,20,0.48)';
      ctx.fillRect(0, y, w, 3.0);
      ctx.fillStyle = 'rgba(205,214,224,0.14)';
      ctx.fillRect(0, y + 3.0, w, 1.8);
      bCtx.fillStyle = 'rgba(14,14,14,0.72)';
      bCtx.fillRect(0, y, w, 3.2);
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [6, 3], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [6, 3], isColor: false }),
    roughnessMap: finalizeTexture(THREE, roughC, renderer, { repeat: [6, 3], isColor: false }),
  };
}

/**
 * 6. High-Tang Lotus Eave-End Disc (`盛唐莲花瓦当`)
 */
function buildTangWadangTexture(THREE, renderer) {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4c545d';
    ctx.fillRect(0, 0, s, s);
    const cx = s * 0.5;
    const cy = s * 0.5;

    ctx.strokeStyle = '#7e8791';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    // 8 Tang lotus petals
    ctx.fillStyle = '#8b939c';
    ctx.strokeStyle = '#2d3339';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.24, s * 0.085, s * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#9aa3ac';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true });
}

/**
 * 7. High-Tang Crimson Lacquer Timber (`盛唐丹朱大柱与殿宇斗栱`)
 */
function buildTangCrimsonTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const colorC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colorC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#7c271d';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 240; i++) {
      const x = hash2(i, 3.1) * w;
      const bw = 1.5 + hash2(i, 8.4) * 7.5;
      const dark = hash2(i, 12.2) > 0.48;
      ctx.fillStyle = dark ? 'rgba(52,13,9,0.18)' : 'rgba(162,58,42,0.15)';
      ctx.fillRect(x, 0, bw, h);
      bCtx.fillStyle = dark ? 'rgba(52,52,52,0.30)' : 'rgba(188,188,188,0.24)';
      bCtx.fillRect(x, 0, bw * 0.65, h);
    }
    // Subtle aged lacquer crackle horizontally
    for (let j = 0; j < 28; j++) {
      const y = hash2(j, 21.7) * h;
      ctx.fillStyle = 'rgba(42,10,8,0.12)';
      ctx.fillRect(0, y, w, 1.5);
    }
  }

  return {
    map: finalizeTexture(THREE, colorC, renderer, { repeat: [1, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [1, 2], isColor: false }),
  };
}

/**
 * 8. High-Tang White Lime Plaster Wall (`唐代寺观白灰粉墙`) with subtle trowel bump
 */
function buildLimePlasterTextures(THREE, renderer) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  if (ctx && bCtx) {
    ctx.fillStyle = '#e8e0d2';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 750; i++) {
      const x = hash2(i, 1.3) * w;
      const y = hash2(i, 9.7) * h;
      const r = 4 + hash2(i, 5.5) * 20;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(176,162,140,0.065)' : 'rgba(255,252,245,0.085)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = i % 2 === 0 ? 'rgba(105,105,105,0.08)' : 'rgba(155,155,155,0.08)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
  return {
    map: finalizeTexture(THREE, c, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, b, renderer, { repeat: [2, 2], isColor: false }),
  };
}

/**
 * 9. Tang Carved Semicircular Bluestone Lintel (`大雁塔西门楣线刻阿弥陀佛说法图`)
 * Intricate High-Tang line-engraving (`白描线刻`) with Tang palace hall (`庑殿大殿`),
 * seated Amitabha Buddha on lotus throne, flaming mandorla, flanking Bodhisattvas,
 * flying Apsaras, cloud scrolls & honeysuckle arch border, plus matched carved bumpMap!
 */
function buildCarvedLintelTextures(THREE, renderer) {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  if (ctx && bCtx) {
    // Weathered dark bluestone tympanum base
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#555b62');
    grad.addColorStop(0.5, '#434950');
    grad.addColorStop(1, '#33383e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#a0a0a0';
    bCtx.fillRect(0, 0, w, h);

    // Chiseled stone grain
    for (let i = 0; i < 650; i++) {
      const gx = hash2(i, 2.2) * w;
      const gy = hash2(i, 6.4) * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(225,228,232,0.05)' : 'rgba(14,18,22,0.08)';
      ctx.fillRect(gx, gy, 16, 3);
    }

    const drawBoth = (fn) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(232,226,208,0.78)';
      ctx.fillStyle = 'rgba(220,214,196,0.18)';
      fn(ctx);
      ctx.restore();

      bCtx.save();
      bCtx.strokeStyle = '#303030';
      bCtx.fillStyle = '#c4c4c4';
      fn(bCtx);
      bCtx.restore();
    };

    const cx = w * 0.5;
    const baseY = h - 22;

    drawBoth((g) => {
      // Semicircular outer & inner Tang vine-scroll arch border (`卷草忍冬券边`)
      g.lineWidth = 5;
      g.beginPath();
      g.arc(cx, baseY, w * 0.47, Math.PI, 0);
      g.lineTo(cx - w * 0.47, baseY);
      g.stroke();

      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(cx, baseY, w * 0.435, Math.PI, 0);
      g.stroke();

      // Engraved scroll curls along the arch rim
      for (let i = 1; i < 24; i++) {
        const a = Math.PI + (i / 24) * Math.PI;
        const rx = cx + Math.cos(a) * (w * 0.452);
        const ry = baseY + Math.sin(a) * (w * 0.452);
        g.beginPath();
        g.arc(rx, ry, 7, 0, Math.PI * 2);
        g.stroke();
      }

      // Tang Imperial Hipped Hall (`盛唐庑殿大殿线刻` — iconic architectural engraving of Dayanta West Lintel!)
      g.lineWidth = 3.2;
      // Swept Tang roof silhouette with Chiwei finials
      g.beginPath();
      g.moveTo(cx - 210, 172);
      g.quadraticCurveTo(cx - 110, 148, cx - 84, 108);
      g.lineTo(cx + 84, 108);
      g.quadraticCurveTo(cx + 110, 148, cx + 210, 172);
      g.closePath();
      g.stroke();
      // Roof tile lines
      g.lineWidth = 1.6;
      for (let t = -8; t <= 8; t++) {
        g.beginPath();
        g.moveTo(cx + t * 10, 110);
        g.lineTo(cx + t * 22, 170);
        g.stroke();
      }
      // Hall columns & Dougong bracket frieze
      g.lineWidth = 2.4;
      g.strokeRect(cx - 178, 174, 356, 20);
      for (const px of [-166, -110, 110, 166]) {
        g.beginPath();
        g.moveTo(cx + px, 194);
        g.lineTo(cx + px, baseY - 26);
        g.stroke();
      }

      // Central Amitabha Buddha (`阿弥陀佛说法像`) inside double flaming mandorla
      const by = 335;
      g.lineWidth = 3.0;
      g.beginPath();
      g.ellipse(cx, by - 16, 86, 104, 0, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 2.0;
      g.beginPath();
      g.arc(cx, by - 58, 36, 0, Math.PI * 2);
      g.stroke();

      // Head + Ushnisha (`肉髻`) + draped Tang shoulders & seated knees
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(cx, by - 60, 20, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(cx, by - 82, 8, 0, Math.PI * 2);
      g.stroke();

      g.beginPath();
      g.moveTo(cx - 64, by + 56);
      g.quadraticCurveTo(cx - 42, by - 18, cx - 18, by - 36);
      g.lineTo(cx + 18, by - 36);
      g.quadraticCurveTo(cx + 42, by - 18, cx + 64, by + 56);
      g.closePath();
      g.fill();
      g.stroke();

      // Drapery fold arcs (`曹衣出水 / 吴带当风` folds)
      g.lineWidth = 1.6;
      for (let f = 0; f < 4; f++) {
        g.beginPath();
        g.arc(cx, by - 26 + f * 18, 22 + f * 9, 0.2, Math.PI - 0.2);
        g.stroke();
      }

      // Layered Lotus Throne (`须弥莲花宝座`)
      g.lineWidth = 2.2;
      for (let p = -4; p <= 4; p++) {
        g.beginPath();
        g.ellipse(cx + p * 19, by + 76, 12, 22, 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.strokeRect(cx - 88, by + 98, 176, 26);

      // Flanking Bodhisattvas & Arhats (`胁侍菩萨与罗汉`)
      for (const side of [-1, 1]) {
        for (let k = 1; k <= 3; k++) {
          const bx = cx + side * (120 + k * 76);
          const scale = k === 3 ? 0.78 : 1.0 - (k - 1) * 0.08;
          const bcy = baseY - 110 * scale;
          g.lineWidth = 2.2;
          g.beginPath();
          g.arc(bx, bcy - 44 * scale, 22 * scale, 0, Math.PI * 2);
          g.stroke();
          g.beginPath();
          g.arc(bx, bcy - 44 * scale, 13 * scale, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.beginPath();
          g.ellipse(bx, bcy + 14 * scale, 20 * scale, 48 * scale, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          // Lotus stand
          g.beginPath();
          g.ellipse(bx, bcy + 68 * scale, 24 * scale, 9 * scale, 0, 0, Math.PI * 2);
          g.stroke();
        }

        // Flowing Flying Apsaras & Cloud Ribbons (`飞天飘带与祥云`)
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(cx + side * 120, 96);
        g.bezierCurveTo(cx + side * 210, 62, cx + side * 290, 146, cx + side * 370, 198);
        g.stroke();
        g.beginPath();
        g.moveTo(cx + side * 136, 114);
        g.bezierCurveTo(cx + side * 224, 92, cx + side * 282, 168, cx + side * 350, 220);
        g.stroke();
      }
    });
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true }),
    bumpMap: finalizeTexture(THREE, b, renderer, { repeat: [1, 1], isColor: false, clamp: true }),
  };
}

/**
 * 10. Tang Imperial Calligraphic Stele (`大唐三藏圣教序 / 序记` 褚遂良楷书碑) + BumpMap
 */
function buildImperialSteleTextures(THREE, renderer, titleText, subtitleText, bodyGlyphs) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#2a2f35');
    grad.addColorStop(0.5, '#1d2126');
    grad.addColorStop(1, '#25292e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, w, h);

    // Subtle polished bluestone grain
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(hash2(i, 4.1) * w, hash2(i, 8.9) * h, 24, 3);
    }

    const drawFrameAndText = (g, isBump) => {
      g.strokeStyle = isBump ? '#505050' : 'rgba(222,202,158,0.74)';
      g.lineWidth = 7;
      g.strokeRect(24, 24, w - 48, h - 48);
      g.lineWidth = 2.4;
      g.strokeRect(38, 38, w - 76, h - 76);

      // Seal-script title header (`篆额`)
      g.fillStyle = isBump ? '#454545' : '#ead49d';
      g.font = 'bold 42px "Songti SC", "Noto Serif SC", serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(titleText, w * 0.5, 112);

      g.fillStyle = isBump ? '#555555' : 'rgba(226,212,178,0.85)';
      g.font = '23px "Songti SC", "Noto Serif SC", serif';
      g.fillText(subtitleText, w * 0.5, 166);

      // Subtle ruled vertical grid lines (`乌丝栏`)
      g.strokeStyle = isBump ? '#989898' : 'rgba(216,198,162,0.16)';
      g.lineWidth = 1;
      const cols = 11;
      const rows = 23;
      for (let col = 0; col <= cols; col++) {
        const lx = w - 56 - col * 36;
        g.beginPath();
        g.moveTo(lx, 210);
        g.lineTo(lx, h - 56);
        g.stroke();
      }

      // Vertical incised Chu Suiliang calligraphy columns (`褚遂良雁塔圣教序`)
      g.fillStyle = isBump ? '#3a3a3a' : 'rgba(228,221,204,0.78)';
      g.font = '21px "Songti SC", "Noto Serif SC", serif';
      for (let col = 0; col < cols; col++) {
        const gx = w - 74 - col * 36;
        for (let row = 0; row < rows; row++) {
          const gy = 230 + row * 31;
          const ch = bodyGlyphs[(col * rows + row) % bodyGlyphs.length];
          g.fillText(ch, gx, gy);
        }
      }
    };

    drawFrameAndText(ctx, false);
    drawFrameAndText(bCtx, true);
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true }),
    bumpMap: finalizeTexture(THREE, b, renderer, { repeat: [1, 1], isColor: false, clamp: true }),
  };
}

/**
 * 11. Tang Straight-Mullion Window Lattice (`盛唐朱漆直棂窗与暖纸灯影`)
 */
function buildTangLatticeTexture(THREE, renderer) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Warm translucent mulberry paper with soft interior lantern falloff
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.52, 24, w * 0.5, h * 0.5, w * 0.68);
    grad.addColorStop(0, '#ffebb8');
    grad.addColorStop(0.55, '#e2ab62');
    grad.addColorStop(0.85, '#aa6c36');
    grad.addColorStop(1, '#75411f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle paper fiber lines
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,214,0.08)' : 'rgba(110,58,20,0.07)';
      ctx.fillRect(hash2(i, 2.3) * w, hash2(i, 7.1) * h, 36, 2);
    }

    // Authentic Tang dense `破子直棂` vertical crimson mullions with bevel shading
    const bars = 14;
    const step = w / bars;
    for (let i = 0; i <= bars; i++) {
      const bx = i * step;
      ctx.fillStyle = '#47140e';
      ctx.fillRect(bx - 6.5, 0, 13, h);
      ctx.fillStyle = '#7c281e';
      ctx.fillRect(bx - 4.5, 0, 7, h);
    }
    // Horizontal cross-rails (`横栿`) & outer window stiles
    ctx.fillStyle = '#531811';
    ctx.fillRect(0, 0, w, 26);
    ctx.fillRect(0, h * 0.34 - 7, w, 14);
    ctx.fillRect(0, h * 0.68 - 7, w, 14);
    ctx.fillRect(0, h - 26, w, 26);
    ctx.fillRect(0, 0, 22, h);
    ctx.fillRect(w - 22, 0, 22, h);
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true });
}

/**
 * 12. Carved Tang Temple Timber Door Panel (`盛唐朱漆板门与鎏金乳钉`)
 */
function buildTangDoorTexture(THREE, renderer) {
  const w = 512;
  const h = 768;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#5c1d16';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, w, h);

    // Double door leaves with recessed panels & center seam
    for (const lx of [16, w * 0.5 + 8]) {
      const lw = w * 0.5 - 24;
      ctx.fillStyle = '#6f231a';
      ctx.fillRect(lx, 18, lw, h - 36);
      ctx.strokeStyle = '#3a100b';
      ctx.lineWidth = 6;
      ctx.strokeRect(lx + 16, 36, lw - 32, h - 72);

      // Horizontal stiles
      ctx.fillStyle = '#4e1610';
      ctx.fillRect(lx, h * 0.46, lw, 28);
      ctx.fillRect(lx, h * 0.82, lw, 32);

      // Tang 5x5 gilded bronze door studs (`门钉`)
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 5; col++) {
          const sx = lx + 34 + col * ((lw - 68) / 4);
          const sy = 76 + r * 54;
          const sg = ctx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, 9);
          sg.addColorStop(0, '#ffe394');
          sg.addColorStop(0.6, '#c8943a');
          sg.addColorStop(1, '#5c3c12');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, 8.5, 0, Math.PI * 2);
          ctx.fill();

          bCtx.fillStyle = '#f5f5f5';
          bCtx.beginPath();
          bCtx.arc(sx, sy, 8.5, 0, Math.PI * 2);
          bCtx.fill();
        }
      }

      // Gilded bronze ring knocker (`铺首衔环`)
      const kx = lx + (lx < w * 0.5 ? lw - 46 : 46);
      const ky = h * 0.58;
      ctx.strokeStyle = '#d9a74c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(kx, ky + 16, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c9943c';
      ctx.beginPath();
      ctx.arc(kx, ky - 4, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center meeting seam
    ctx.fillStyle = '#240906';
    ctx.fillRect(w * 0.5 - 5, 0, 10, h);
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true }),
    bumpMap: finalizeTexture(THREE, b, renderer, { repeat: [1, 1], isColor: false, clamp: true }),
  };
}

/**
 * 13. Crisp Calligraphic Monastery Plaque (`华带鎏金匾额`)
 */
function buildPlaqueTexture(THREE, renderer, text, { bg = '#1b2638', border = '#dfb85d', fg = '#fae193' } = {}) {
  const w = 512;
  const h = 216;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, '#10141c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    // Tang corner fretwork accents (`回纹角花`)
    ctx.lineWidth = 3;
    for (const [cx, cy] of [
      [36, 36],
      [w - 36, 36],
      [36, h - 36],
      [w - 36, h - 36],
    ]) {
      ctx.strokeRect(cx - 8, cy - 8, 16, 16);
    }

    // Subtle embossed shadow + gilded calligraphy
    ctx.font = 'bold 90px "Songti SC", "Noto Serif SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillText(text, w * 0.5 + 3, h * 0.54 + 3);
    ctx.fillStyle = fg;
    ctx.fillText(text, w * 0.5, h * 0.53);
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true });
}

/**
 * 14. Carved Tang Cloud-Lotus Imperial Ramp Relief (`青石丹陛云龙莲瓣浮雕`)
 */
function buildDanbiReliefTextures(THREE, renderer) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bCtx = b.getContext('2d');
  if (ctx && bCtx) {
    ctx.fillStyle = '#8b8a83';
    ctx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, w, h);

    const drawRelief = (g, isBump) => {
      g.strokeStyle = isBump ? '#e6e6e6' : '#b7b5aa';
      g.lineWidth = 10;
      g.strokeRect(24, 24, w - 48, h - 48);
      g.lineWidth = 4;
      g.strokeRect(44, 44, w - 88, h - 88);

      // Tang宝相花 (Baoxianghua lotus medallions) & flowing cloud scrolls
      for (let row = 0; row < 3; row++) {
        const cy = 200 + row * 312;
        const cx = w * 0.5;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(cx, cy, 96, 0, Math.PI * 2);
        g.stroke();
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          g.save();
          g.translate(cx, cy);
          g.rotate(a);
          g.beginPath();
          g.ellipse(0, -56, 20, 34, 0, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
        g.beginPath();
        g.arc(cx, cy, 24, 0, Math.PI * 2);
        g.stroke();
      }
    };
    drawRelief(ctx, false);
    drawRelief(bCtx, true);
  }
  return {
    map: finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: true, clamp: true }),
    bumpMap: finalizeTexture(THREE, b, renderer, { repeat: [1, 1], isColor: false, clamp: true }),
  };
}

/**
 * 15. Feathered Incense Smoke & Guanzhong Valley Mist AlphaMap (Zero Hard Plane Edges!)
 */
function buildFeatheredMistAlphaTexture(THREE, renderer) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 28; i++) {
      const px = w * (0.20 + hash2(i, 4.1) * 0.60);
      const py = h * (0.22 + hash2(i, 8.9) * 0.56);
      const rx = w * (0.13 + hash2(i, 12.3) * 0.16);
      const ry = h * (0.15 + hash2(i, 16.7) * 0.16);
      const g = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
      g.addColorStop(0, 'rgba(255,255,255,0.28)');
      g.addColorStop(0.55, 'rgba(220,220,220,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.12, w * 0.5, h * 0.5, w * 0.49);
    mask.addColorStop(0, 'rgba(255,255,255,1)');
    mask.addColorStop(0.68, 'rgba(255,255,255,0.75)');
    mask.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [1, 1], isColor: false, clamp: true });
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
  regTex(brickPair.roughnessMap);

  const plinthPair = buildPlinthBrickTextures(THREE, renderer);
  regTex(plinthPair.map);
  regTex(plinthPair.bumpMap);
  regTex(plinthPair.roughnessMap);

  const stonePair = buildBluestoneTextures(THREE, renderer);
  regTex(stonePair.map);
  regTex(stonePair.bumpMap);

  const pavingPair = buildCourtyardStoneTextures(THREE, renderer);
  regTex(pavingPair.map);
  regTex(pavingPair.bumpMap);
  regTex(pavingPair.roughnessMap);

  const tilePair = buildTangTileTextures(THREE, renderer);
  regTex(tilePair.map);
  regTex(tilePair.bumpMap);
  regTex(tilePair.roughnessMap);

  const wadangTex = regTex(buildTangWadangTexture(THREE, renderer));

  const crimsonPair = buildTangCrimsonTextures(THREE, renderer);
  regTex(crimsonPair.map);
  regTex(crimsonPair.bumpMap);

  const plasterPair = buildLimePlasterTextures(THREE, renderer);
  regTex(plasterPair.map);
  regTex(plasterPair.bumpMap);

  const lintelPair = buildCarvedLintelTextures(THREE, renderer);
  regTex(lintelPair.map);
  regTex(lintelPair.bumpMap);

  const doorPair = buildTangDoorTexture(THREE, renderer);
  regTex(doorPair.map);
  regTex(doorPair.bumpMap);

  const danbiPair = buildDanbiReliefTextures(THREE, renderer);
  regTex(danbiPair.map);
  regTex(danbiPair.bumpMap);

  const steleEastPair = buildImperialSteleTextures(
    THREE,
    renderer,
    '大唐三藏圣教序',
    '太宗文皇帝制 · 褚遂良书',
    '盖闻二仪有象显覆载以含生四时无形潜寒暑以化物是以窥天鉴地庸愚皆识其端明阴洞阳贤哲罕穷其数大唐三藏法师玄奘西行求法十有七载翻译真经弘宣佛道慈恩宝塔巍然长安'
  );
  regTex(steleEastPair.map);
  regTex(steleEastPair.bumpMap);

  const steleWestPair = buildImperialSteleTextures(
    THREE,
    renderer,
    '大唐三藏圣教序记',
    '皇太子治述 · 褚遂良书',
    '夫显扬正教非智无以广其文崇阐微言非贤莫能定其旨盖真如圣教者诸法之玄宗众经之轨躅也玄奘法师者法门之领袖也幼怀贞敏早悟三空长契神心先苞四忍慈恩宝塔永镇长安'
  );
  regTex(steleWestPair.map);
  regTex(steleWestPair.bumpMap);

  const latticeTex = regTex(buildTangLatticeTexture(THREE, renderer));
  const mistAlphaTex = regTex(buildFeatheredMistAlphaTexture(THREE, renderer));

  const materials = {
    ...sharedBotanical.materials,

    // 1. Pagoda Warm Buff-Ochre / Loess-Grey Tang Kiln Brick (`大雁塔磨砖对缝`)
    pagodaBrick: new THREE.MeshStandardMaterial({
      map: brickPair.map,
      bumpMap: brickPair.bumpMap,
      bumpScale: 0.062,
      roughnessMap: brickPair.roughnessMap,
      roughness: 0.90,
      metalness: 0.02,
    }),

    // Slightly warmer/lighter trim brick for pilasters (`倚柱`), architraves (`阑额`) & `菱角牙子`
    pagodaBrickTrim: new THREE.MeshStandardMaterial({
      map: brickPair.map,
      bumpMap: brickPair.bumpMap,
      bumpScale: 0.044,
      roughnessMap: brickPair.roughnessMap,
      color: 0xf7e7cc,
      roughness: 0.84,
      metalness: 0.03,
    }),

    // Slightly darker shaded brick for recessed wall panels, arch voussoirs & vaults
    pagodaBrickShadow: new THREE.MeshStandardMaterial({
      map: brickPair.map,
      bumpMap: brickPair.bumpMap,
      bumpScale: 0.052,
      color: 0xb7a58a,
      roughness: 0.92,
      metalness: 0.02,
    }),

    // Deep interior shadow backing for recessed arched vaults
    vaultDark: new THREE.MeshStandardMaterial({
      color: 0x261f1a,
      roughness: 0.95,
      metalness: 0.01,
    }),

    // 2. Monumental 4.2m Plinth & Guanzhong Bluestone
    plinthBrick: new THREE.MeshStandardMaterial({
      map: plinthPair.map,
      bumpMap: plinthPair.bumpMap,
      bumpScale: 0.062,
      roughnessMap: plinthPair.roughnessMap,
      roughness: 0.90,
      metalness: 0.03,
    }),

    bluestone: new THREE.MeshStandardMaterial({
      map: stonePair.map,
      bumpMap: stonePair.bumpMap,
      bumpScale: 0.036,
      color: 0xbcbab2,
      roughness: 0.78,
      metalness: 0.04,
    }),

    bluestoneDark: new THREE.MeshStandardMaterial({
      map: stonePair.map,
      bumpMap: stonePair.bumpMap,
      bumpScale: 0.038,
      color: 0x76787a,
      roughness: 0.82,
      metalness: 0.05,
    }),

    danbiRelief: new THREE.MeshStandardMaterial({
      map: danbiPair.map,
      bumpMap: danbiPair.bumpMap,
      bumpScale: 0.058,
      roughness: 0.72,
      metalness: 0.05,
    }),

    courtyardPaving: new THREE.MeshStandardMaterial({
      map: pavingPair.map,
      bumpMap: pavingPair.bumpMap,
      bumpScale: 0.036,
      roughnessMap: pavingPair.roughnessMap,
      roughness: 0.86,
      metalness: 0.02,
    }),

    // 3. High-Tang Monastery Timber, Crimson Pillars, White Lime Plaster & Deep Grey Tiles
    tangCrimson: new THREE.MeshStandardMaterial({
      map: crimsonPair.map,
      bumpMap: crimsonPair.bumpMap,
      bumpScale: 0.030,
      roughness: 0.50,
      metalness: 0.06,
    }),

    tangDoorPanel: new THREE.MeshStandardMaterial({
      map: doorPair.map,
      bumpMap: doorPair.bumpMap,
      bumpScale: 0.042,
      roughness: 0.52,
      metalness: 0.14,
    }),

    tangTimberDark: new THREE.MeshStandardMaterial({
      color: 0x432319,
      bumpMap: crimsonPair.bumpMap,
      bumpScale: 0.020,
      roughness: 0.68,
      metalness: 0.05,
    }),

    tangPlasterWall: new THREE.MeshStandardMaterial({
      map: plasterPair.map,
      bumpMap: plasterPair.bumpMap,
      bumpScale: 0.022,
      roughness: 0.92,
      metalness: 0.01,
    }),

    monasteryWallOchre: new THREE.MeshStandardMaterial({
      map: plasterPair.map,
      bumpMap: plasterPair.bumpMap,
      bumpScale: 0.026,
      color: 0xb3543d,
      roughness: 0.86,
      metalness: 0.02,
    }),

    tangTile: new THREE.MeshStandardMaterial({
      map: tilePair.map,
      bumpMap: tilePair.bumpMap,
      bumpScale: 0.064,
      roughnessMap: tilePair.roughnessMap,
      roughness: 0.62,
      metalness: 0.10,
      side: THREE.DoubleSide,
    }),

    tangWadang: new THREE.MeshStandardMaterial({
      map: wadangTex,
      roughness: 0.58,
      metalness: 0.12,
    }),

    tangTileRib: new THREE.MeshStandardMaterial({
      color: 0x4b535c,
      roughness: 0.54,
      metalness: 0.14,
    }),

    tangRidgeGrey: new THREE.MeshStandardMaterial({
      color: 0x6f767d,
      roughness: 0.60,
      metalness: 0.10,
    }),

    // 4. Gilded Bronze Finial (`鎏金宝刹`), Xuanzang Bronze Statue, Bell & Incense Burner
    gildedBronze: new THREE.MeshPhysicalMaterial({
      color: 0xe3b152,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      color: 0x574e3f,
      roughness: 0.38,
      metalness: 0.84,
    }),

    patinaBronze: new THREE.MeshStandardMaterial({
      color: 0x49665a,
      roughness: 0.46,
      metalness: 0.76,
    }),

    ironChain: new THREE.MeshStandardMaterial({
      color: 0x303338,
      roughness: 0.52,
      metalness: 0.82,
    }),

    // 5. Carved Bluestone Lintel & Chu Suiliang Imperial Steles
    carvedLintel: new THREE.MeshStandardMaterial({
      map: lintelPair.map,
      bumpMap: lintelPair.bumpMap,
      bumpScale: 0.048,
      roughness: 0.72,
      metalness: 0.06,
    }),

    steleOrderEast: new THREE.MeshStandardMaterial({
      map: steleEastPair.map,
      bumpMap: steleEastPair.bumpMap,
      bumpScale: 0.032,
      roughness: 0.40,
      metalness: 0.14,
    }),

    steleOrderWest: new THREE.MeshStandardMaterial({
      map: steleWestPair.map,
      bumpMap: steleWestPair.bumpMap,
      bumpScale: 0.032,
      roughness: 0.40,
      metalness: 0.14,
    }),

    // 6. Warm Glowing Interior Lattice, Tang Palace Lanterns & Incense Embers
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeTex,
      emissive: 0xffa642,
      emissiveMap: latticeTex,
      emissiveIntensity: 0.22,
      roughness: 0.58,
      metalness: 0.02,
    }),

    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xd03824,
      emissive: 0xff6e2b,
      emissiveIntensity: 0.48,
      roughness: 0.44,
      metalness: 0.02,
    }),

    incenseGlow: new THREE.MeshStandardMaterial({
      color: 0xff6a24,
      emissive: 0xff5a18,
      emissiveIntensity: 1.65,
      roughness: 0.40,
    }),

    // 7. Calligraphic Plaques
    plaqueCien: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '大慈恩寺', { bg: '#1c2b40', border: '#dfb85d', fg: '#fae193' })),
      roughness: 0.40,
      metalness: 0.20,
    }),
    plaqueDaxiong: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '大雄宝殿', { bg: '#261816', border: '#dfb85d', fg: '#fae193' })),
      roughness: 0.40,
      metalness: 0.20,
    }),
    plaqueSanzang: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '大遍觉堂', { bg: '#1d2d28', border: '#dfb85d', fg: '#fae193' })),
      roughness: 0.40,
      metalness: 0.20,
    }),
    plaqueBell: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '雁塔晨钟', { bg: '#241a18', border: '#d4ad58', fg: '#f4dc94' })),
      roughness: 0.44,
      metalness: 0.16,
    }),
    plaqueDrum: new THREE.MeshStandardMaterial({
      map: regTex(buildPlaqueTexture(THREE, renderer, '慈恩暮鼓', { bg: '#241a18', border: '#d4ad58', fg: '#f4dc94' })),
      roughness: 0.44,
      metalness: 0.16,
    }),

    // 8. Terrain, Distant Qinling Mountains, Qujiang Lotus Pond Water, Lotus & Wild Geese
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
      color: 0x26585b,
      roughness: 0.10,
      metalness: 0.14,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10,
      transparent: true,
      opacity: 0.88,
    }),

    lotusLeaf: new THREE.MeshStandardMaterial({
      color: 0x3b6e3e,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    lotusFlower: new THREE.MeshStandardMaterial({
      color: 0xf0a6b4,
      roughness: 0.56,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    wildGoose: new THREE.MeshStandardMaterial({
      color: 0xdcd5c8,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),

    wildGooseWingTip: new THREE.MeshStandardMaterial({
      color: 0x5c574f,
      roughness: 0.76,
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
