/**
 * Chengyang Yongji Wind-and-Rain Bridge & Dong Drum Tower Village
 * (`广西三江 · 程阳永济风雨桥与侗寨鼓楼`)
 * Museum-Grade 100% Procedural Canvas PBR Material & Texture Library (Zero External Assets / Zero 404s)
 *
 * Upgraded High-Craft Procedural Textures:
 *   - 1024x1024 Weathered Old Chinese Fir (`百年老杉木穿斗木纹` — deep grain, mortise checks, tung-oil sheen)
 *   - 1024x1024 Seasoned Golden-Cedar Fir (`金丝香杉圆柱与鹅颈木纹`)
 *   - 1024x1024 Cinnabar-Lacquer Main Pillar (`朱砂大漆金柱`) + Vertical Gilt Couplets (`抱柱金字楹联`)
 *   - 1024x1024 Chiselled Ashlar Bluestone Masonry (`三江青石错缝凿纹分水墩` — chisel tooth marks, mortar joints, river moss)
 *   - 1024x1024 Dong Blue-Grey Clay Pan-and-Roll Tiles (`侗乡青黛小青瓦阴阳合瓦` — deep cylindrical furrows & overlap lips)
 *   - 1024x1024 Polychrome Dong Folk Narrative Frieze (`侗族长廊山水人物芦笙彩绘长卷` — multi-scene mineral pigments &侗锦边饰)
 *   - 512x512  Carved Openwork Timber Lattice & Window Screen (`精雕万字海棠木格扇花窗` — bump & warm interior glow)
 *   - 512x512  Octagonal Coffered Caisson Ceiling (`桥心中亭八角彩绘藻井`)
 *   - 512x512  Cobblestone Sun-and-Coin Lusheng Plaza (`芦笙坪鹅卵石太阳铜钱纹铺地`)
 *   - 512x512  Dong Brocade & Bamboo Palace Lantern (`侗锦八角花纹竹编宫灯`)
 *   - CrispPlaques (`「程阳永济桥」`, `「万代福荫」`, `「程阳大寨鼓楼」`, `「永济桥碑记」`, `「程阳八寨」`)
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
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  }
  tex.needsUpdate = true;
  return tex;
}

function buildFirTimberPair(
  THREE,
  renderer,
  { baseHex = '#563b28', darkHex = '#311e12', highlightHex = '#7f5a3e', repeat = [2, 2], planks = 8 } = {}
) {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = baseHex;
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    const plankW = size / planks;
    for (let p = 0; p < planks; p++) {
      const px = p * plankW;
      const shade = (hash2(p, 3.1) - 0.5) * 24;
      cctx.fillStyle =
        shade > 0
          ? `rgba(255,222,186,${(shade / 255).toFixed(3)})`
          : `rgba(18,9,3,${(-shade / 255).toFixed(3)})`;
      cctx.fillRect(px, 0, plankW, size);

      // Cathedral wood grain rings & fine fibers
      for (let i = 0; i < 88; i++) {
        const gx = px + hash2(p * 71 + i, 1.7) * plankW;
        const w = 0.7 + hash2(i, p + 9.2) * 2.5;
        cctx.strokeStyle = i % 3 === 0 ? highlightHex : darkHex;
        cctx.globalAlpha = 0.14 + hash2(i, p * 3.7) * 0.18;
        cctx.lineWidth = w;
        cctx.beginPath();
        cctx.moveTo(gx, 0);
        for (let y = 0; y <= size; y += 48) {
          const wave =
            Math.sin(y * 0.014 + i * 0.65 + p) * 4.2 +
            Math.cos(y * 0.035 - i * 0.3) * 1.6;
          cctx.lineTo(gx + wave, y);
        }
        cctx.stroke();

        bctx.strokeStyle = i % 2 === 0 ? '#9e9e9e' : '#626262';
        bctx.globalAlpha = 0.22;
        bctx.lineWidth = w;
        bctx.beginPath();
        cctx.moveTo(gx, 0);
        bctx.moveTo(gx, 0);
        bctx.lineTo(gx, size);
        bctx.stroke();
      }
      cctx.globalAlpha = 1.0;
      bctx.globalAlpha = 1.0;

      // Natural seasoned checks & knots
      for (let k = 0; k < 2; k++) {
        const knotY = (0.14 + hash2(p + k * 7, 19.4) * 0.72) * size;
        const knotX = px + (0.24 + hash2(p, 27.8 + k * 13) * 0.52) * plankW;
        const kr = 7 + hash2(p + k, 41.2) * 11;
        const grad = cctx.createRadialGradient(knotX, knotY, 1, knotX, knotY, kr);
        grad.addColorStop(0, '#1e1007');
        grad.addColorStop(0.55, darkHex);
        grad.addColorStop(1, 'rgba(56,36,23,0)');
        cctx.fillStyle = grad;
        cctx.beginPath();
        cctx.ellipse(knotX, knotY, kr * 0.68, kr * 1.45, 0, 0, Math.PI * 2);
        cctx.fill();
      }

      // Plank bevel seam & wooden dowel pegs
      cctx.fillStyle = 'rgba(18,9,4,0.68)';
      cctx.fillRect(px, 0, 2.8, size);
      bctx.fillStyle = '#2e2e2e';
      bctx.fillRect(px, 0, 4, size);

      for (const py of [128, 512, 896]) {
        cctx.fillStyle = '#2d1a0e';
        cctx.beginPath();
        cctx.arc(px + plankW * 0.5, py, 4.2, 0, Math.PI * 2);
        cctx.fill();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildBluestoneAshlarPair(THREE, renderer, { repeat = [2, 2] } = {}) {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#566164';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    const rows = 12;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const cols = 4 + (r % 2);
      const colW = size / cols;
      const xOffset = (r % 2) * (colW * 0.48);

      for (let c = -1; c <= cols; c++) {
        const x = c * colW + xOffset;
        const n = hash2(r * 13 + c, r * 7.3);
        const lum = Math.round(82 + n * 36);
        const greenTint = Math.round(lum + 5 + hash2(c, r + 4.1) * 7);
        const blueTint = Math.round(lum + 8 + hash2(c + 2.2, r) * 9);
        cctx.fillStyle = `rgb(${lum},${greenTint},${blueTint})`;
        cctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

        // Drafted margin border on each chiselled ashlar stone (`打边起肚石工纹`)
        cctx.strokeStyle = 'rgba(215,228,232,0.16)';
        cctx.lineWidth = 2.2;
        cctx.strokeRect(x + 7, y + 7, colW - 14, rowH - 14);

        // Bush-hammered / diagonal chisel marks inside stone belly
        cctx.strokeStyle = 'rgba(25,32,35,0.22)';
        cctx.lineWidth = 1.4;
        for (let k = 0; k < 22; k++) {
          const sx = x + 12 + hash2(k, r * 19 + c) * (colW - 28);
          const sy = y + 10 + hash2(r + k, c * 11) * (rowH - 20);
          cctx.beginPath();
          cctx.moveTo(sx, sy);
          cctx.lineTo(sx + 10, sy + 5);
          cctx.stroke();
        }

        // Subtle emerald river-moss patina
        if (hash2(c * 3.1, r * 5.7) > 0.58) {
          cctx.fillStyle = 'rgba(52,84,50,0.22)';
          cctx.beginPath();
          cctx.ellipse(x + colW * 0.5, y + rowH * 0.74, colW * 0.36, rowH * 0.25, 0, 0, Math.PI * 2);
          cctx.fill();
        }

        // Raised drafted belly in bump map
        bctx.fillStyle = `rgb(${Math.round(126 + n * 35)},${Math.round(126 + n * 35)},${Math.round(126 + n * 35)})`;
        bctx.fillRect(x + 4, y + 4, colW - 8, rowH - 8);
        bctx.fillStyle = `rgb(${Math.round(156 + n * 35)},${Math.round(156 + n * 35)},${Math.round(156 + n * 35)})`;
        bctx.fillRect(x + 10, y + 10, colW - 20, rowH - 20);
      }

      // Recessed lime-mortar joint
      cctx.fillStyle = '#2d3538';
      cctx.fillRect(0, y, size, 4.5);
      bctx.fillStyle = '#242424';
      bctx.fillRect(0, y, size, 5.5);
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildDongClayTilePair(THREE, renderer, { repeat = [6, 4] } = {}) {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#263038';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#585858';
    bctx.fillRect(0, 0, size, size);

    const cols = 20;
    const rows = 16;
    const colW = size / cols;
    const rowH = size / rows;

    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      // Alternating wide concave pan-tile (`仰瓦`) and narrow raised roll-tile (`筒瓦/合瓦脊`)
      const ribGrad = cctx.createLinearGradient(x, 0, x + colW, 0);
      ribGrad.addColorStop(0.0, '#182026');
      ribGrad.addColorStop(0.18, '#2b3640');
      ribGrad.addColorStop(0.36, '#384652');
      ribGrad.addColorStop(0.50, '#586775');
      ribGrad.addColorStop(0.64, '#384652');
      ribGrad.addColorStop(0.82, '#2a353f');
      ribGrad.addColorStop(1.0, '#171f25');
      cctx.fillStyle = ribGrad;
      cctx.fillRect(x, 0, colW, size);

      const bumpGrad = bctx.createLinearGradient(x, 0, x + colW, 0);
      bumpGrad.addColorStop(0.0, '#303030');
      bumpGrad.addColorStop(0.35, '#767676');
      bumpGrad.addColorStop(0.50, '#f0f0f0');
      bumpGrad.addColorStop(0.65, '#767676');
      bumpGrad.addColorStop(1.0, '#303030');
      bctx.fillStyle = bumpGrad;
      bctx.fillRect(x, 0, colW, size);

      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const tint = (hash2(c, r) - 0.5) * 20;
        cctx.fillStyle =
          tint > 0
            ? `rgba(190,212,226,${(tint / 210).toFixed(3)})`
            : `rgba(10,14,18,${(-tint / 165).toFixed(3)})`;
        cctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 2.5);

        // Crisp overlapping crescent tile lip + highlight
        cctx.strokeStyle = 'rgba(10,14,18,0.78)';
        cctx.lineWidth = 3.5;
        cctx.beginPath();
        cctx.arc(x + colW * 0.5, y + rowH * 0.85, colW * 0.46, 0.10 * Math.PI, 0.90 * Math.PI);
        cctx.stroke();

        cctx.strokeStyle = 'rgba(165,188,204,0.22)';
        cctx.lineWidth = 1.4;
        cctx.beginPath();
        cctx.arc(x + colW * 0.5, y + rowH * 0.81, colW * 0.44, 0.15 * Math.PI, 0.85 * Math.PI);
        cctx.stroke();

        bctx.strokeStyle = '#1d1d1d';
        bctx.lineWidth = 4.2;
        bctx.beginPath();
        bctx.arc(x + colW * 0.5, y + rowH * 0.85, colW * 0.46, 0.10 * Math.PI, 0.90 * Math.PI);
        bctx.stroke();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildPaintedGalleryBeamTexture(THREE, renderer) {
  const w = 1024;
  const h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich mineral malachite-indigo Dong beam ground
    ctx.fillStyle = '#1d3438';
    ctx.fillRect(0, 0, w, h);

    // Top & bottom geometric Dong brocade (`侗锦八角太阳花纹`) borders
    const borderH = 52;
    ctx.fillStyle = '#7c271f';
    ctx.fillRect(0, 0, w, borderH);
    ctx.fillRect(0, h - borderH, w, borderH);

    ctx.strokeStyle = '#e0b768';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.strokeRect(12, borderH, w - 24, h - borderH * 2);

    for (let x = 26; x < w - 18; x += 44) {
      for (const by of [borderH * 0.5, h - borderH * 0.5]) {
        ctx.fillStyle = '#ecc97c';
        ctx.beginPath();
        ctx.moveTo(x, by - 14);
        ctx.lineTo(x + 14, by);
        ctx.lineTo(x, by + 14);
        ctx.lineTo(x - 14, by);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#25665d';
        ctx.beginPath();
        ctx.arc(x, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4 Rich Narrative Folk-Painting Cartouches (`侗乡山水、鼓楼对歌、风雨桥、茶园丰收`)
    const panels = 4;
    const pad = 20;
    const pw = (w - pad * (panels + 1)) / panels;
    const py = borderH + 16;
    const ph = h - (borderH + 16) * 2;

    for (let i = 0; i < panels; i++) {
      const px = pad + i * (pw + pad);
      const bg = ctx.createLinearGradient(px, py, px, py + ph);
      bg.addColorStop(0, '#efe3c6');
      bg.addColorStop(0.62, '#dcc9a2');
      bg.addColorStop(1, '#8fb0a2');
      ctx.fillStyle = bg;
      ctx.fillRect(px, py, pw, ph);

      // Lobed classical Chinese scroll frame (`海棠开光金边`)
      ctx.strokeStyle = '#b8893e';
      ctx.lineWidth = 4;
      ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = '#7c271f';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 6, py + 6, pw - 12, ph - 12);

      // Blue-green Guilin/Sanjiang karst peaks
      ctx.fillStyle = '#366b63';
      ctx.beginPath();
      ctx.moveTo(px + 10, py + ph - 28);
      ctx.quadraticCurveTo(px + pw * 0.25, py + 28, px + pw * 0.48, py + ph - 28);
      ctx.quadraticCurveTo(px + pw * 0.74, py + 18, px + pw - 10, py + ph - 28);
      ctx.closePath();
      ctx.fill();

      // Foreground folk architectural vignette (bridge / drum tower / egrets)
      ctx.fillStyle = '#6f261d';
      if (i % 2 === 0) {
        // Painted miniature Wind-and-Rain Bridge
        ctx.fillRect(px + pw * 0.14, py + ph - 48, pw * 0.72, 12);
        for (const tx of [0.24, 0.50, 0.76]) {
          ctx.fillRect(px + pw * tx - 8, py + ph - 78, 16, 30);
          ctx.beginPath();
          ctx.moveTo(px + pw * tx - 18, py + ph - 76);
          ctx.lineTo(px + pw * tx, py + ph - 98);
          ctx.lineTo(px + pw * tx + 18, py + ph - 76);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Painted miniature Drum Tower & dancing figures
        for (let tier = 0; tier < 4; tier++) {
          const tw = 44 - tier * 7;
          const ty = py + ph - 42 - tier * 16;
          ctx.beginPath();
          ctx.moveTo(px + pw * 0.5 - tw * 0.5, ty);
          ctx.lineTo(px + pw * 0.5, ty - 14);
          ctx.lineTo(px + pw * 0.5 + tw * 0.5, ty);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Soaring white egrets
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      for (let b = 0; b < 3; b++) {
        const bx = px + 34 + b * 42;
        const by2 = py + 38 + (b % 2) * 14;
        ctx.beginPath();
        ctx.moveTo(bx - 8, by2 + 3);
        ctx.quadraticCurveTo(bx - 3, by2 - 4, bx, by2);
        ctx.quadraticCurveTo(bx + 3, by2 - 4, bx + 8, by2 + 3);
        ctx.stroke();
      }
    }
  }

  return finalizeTexture(THREE, canvas, renderer, { repeat: [2, 1], isColor: true });
}

function buildCarvedLatticePair(THREE, renderer, { glowing = false } = {}) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    // Backing (warm rice-paper window or dark recessed shadow)
    cctx.fillStyle = glowing ? '#ecc37c' : '#2c1c11';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, 0, size, size);

    // Intricate Dong octagonal & begonia timber lattice mullions (`万字海棠格心`)
    cctx.strokeStyle = '#5e3b24';
    cctx.lineWidth = 14;
    cctx.strokeRect(10, 10, size - 20, size - 20);

    bctx.strokeStyle = '#e0e0e0';
    bctx.lineWidth = 14;
    bctx.strokeRect(10, 10, size - 20, size - 20);

    const step = 64;
    cctx.lineWidth = 8;
    bctx.lineWidth = 8;
    for (let y = step; y < size; y += step) {
      cctx.beginPath();
      cctx.moveTo(0, y);
      cctx.lineTo(size, y);
      cctx.stroke();
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(size, y);
      bctx.stroke();
    }
    for (let x = step; x < size; x += step) {
      cctx.beginPath();
      cctx.moveTo(x, 0);
      cctx.lineTo(x, size);
      cctx.stroke();
      bctx.beginPath();
      bctx.moveTo(x, 0);
      bctx.lineTo(x, size);
      bctx.stroke();
    }

    // Diagonal diamond medallions at lattice intersections
    cctx.lineWidth = 5;
    bctx.lineWidth = 5;
    for (let y = step * 0.5; y < size; y += step) {
      for (let x = step * 0.5; x < size; x += step) {
        cctx.beginPath();
        cctx.arc(x, y, 18, 0, Math.PI * 2);
        cctx.stroke();
        bctx.beginPath();
        bctx.arc(x, y, 18, 0, Math.PI * 2);
        bctx.stroke();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat: [2, 1], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat: [2, 1], isColor: false }),
  };
}

function buildCaissonCeilingTexture(THREE, renderer) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1b2f34';
    ctx.fillRect(0, 0, size, size);
    const cx = size * 0.5;
    const cy = size * 0.5;
    const rings = [
      [220, '#7c281f'],
      [175, '#d8ad5b'],
      [145, '#255c55'],
      [105, '#8a2d23'],
      [68, '#ecc675'],
    ];
    for (const [r, col] of rings) {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    // Central golden lotus/crane medallion
    ctx.fillStyle = '#203b3e';
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5d584';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildBambooWeaveTexture(THREE, renderer, { repeat = [3, 3] } = {}) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#b69458';
    ctx.fillRect(0, 0, size, size);
    const step = 24;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const odd = ((x / step + y / step) | 0) % 2 === 0;
        ctx.fillStyle = odd ? '#cfa968' : '#8f6e38';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.strokeStyle = 'rgba(52,35,12,0.42)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat, isColor: true });
}

function buildLanternSilkTexture(THREE, renderer) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#cf3f22');
    grad.addColorStop(0.5, '#f6a842');
    grad.addColorStop(1, '#c73a1e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(38,20,14,0.48)';
    ctx.fillRect(0, size * 0.38, size, size * 0.24);
    ctx.strokeStyle = '#ffe08d';
    ctx.lineWidth = 3.5;
    for (let x = 32; x < size; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, size * 0.40);
      ctx.lineTo(x + 22, size * 0.50);
      ctx.lineTo(x, size * 0.60);
      ctx.lineTo(x - 22, size * 0.50);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(68,24,10,0.62)';
    ctx.lineWidth = 4;
    for (let x = 0; x <= size; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildCobblePlazaTexture(THREE, renderer) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#6f7572';
    ctx.fillRect(0, 0, size, size);

    const cx = size * 0.5;
    const cy = size * 0.5;
    for (let r = 20; r < size * 0.68; r += 18) {
      ctx.strokeStyle = r % 36 === 0 ? '#4b5150' : '#9ca29d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      const count = Math.max(12, Math.floor((2 * Math.PI * r) / 14));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        const tone = 98 + Math.round(hash2(i, r) * 62);
        ctx.fillStyle = `rgb(${tone},${tone + 2},${tone})`;
        ctx.beginPath();
        ctx.ellipse(px, py, 5.5, 3.8, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = '#dfd0ab';
    ctx.lineWidth = 5.5;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 205, cy + Math.sin(a) * 205);
      ctx.stroke();
    }
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildPlaqueTexture(THREE, renderer, textZh, subZh = '') {
  const w = 1024;
  const h = 384;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#16202b');
    bg.addColorStop(0.5, '#0e151d');
    bg.addColorStop(1, '#18222e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#dfb564';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#9e7532';
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 38, w - 76, h - 76);

    ctx.fillStyle = '#f5d483';
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 8;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 128px "Noto Serif SC", "Songti SC", "SimSun", serif';
    ctx.fillText(textZh, w * 0.5, subZh ? h * 0.45 : h * 0.52);

    if (subZh) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#d7b66e';
      ctx.font = '500 34px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText(subZh, w * 0.5, h * 0.78);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  }
  tex.needsUpdate = true;
  return tex;
}

function buildVerticalCoupletTexture(THREE, renderer, chars) {
  const w = 192;
  const h = 1024;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#751c16';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dfb564';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#f5d483';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 92px "Noto Serif SC", "Songti SC", serif';
    const step = (h - 120) / Math.max(1, chars.length);
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], w * 0.5, 60 + step * (i + 0.5));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildWaterNormalLikeTexture(THREE, renderer) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 12) {
        const wave =
          Math.sin(x * 0.055 + y * 0.025) * 0.5 +
          Math.cos(y * 0.085 - x * 0.035) * 0.5;
        const v = Math.round(128 + wave * 48);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 12, 4);
      }
    }
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [14, 28], isColor: false });
}

function buildFeatheredMistAlphaTexture(THREE, renderer) {
  const w = 512;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Layer soft organic cloud-mist puffs concentrated horizontally across the ribbon interior
    const puffs = [
      [0.24, 0.54, 0.22, 0.34, 0.42],
      [0.36, 0.48, 0.25, 0.38, 0.52],
      [0.50, 0.50, 0.28, 0.40, 0.58],
      [0.64, 0.52, 0.25, 0.37, 0.50],
      [0.76, 0.56, 0.20, 0.32, 0.38],
      [0.42, 0.60, 0.22, 0.26, 0.34],
      [0.58, 0.42, 0.21, 0.28, 0.36],
      [0.30, 0.44, 0.16, 0.24, 0.28],
      [0.70, 0.45, 0.17, 0.24, 0.28],
    ];
    ctx.globalCompositeOperation = 'screen';
    for (const [cxN, cyN, rxN, ryN, peak] of puffs) {
      ctx.save();
      ctx.translate(cxN * w, cyN * h);
      ctx.scale(1, ryN / rxN);
      const r = rxN * w;
      const g = ctx.createRadialGradient(0, 0, r * 0.06, 0, 0, r);
      g.addColorStop(0.0, `rgba(255,255,255,${peak.toFixed(3)})`);
      g.addColorStop(0.42, `rgba(218,218,218,${(peak * 0.62).toFixed(3)})`);
      g.addColorStop(0.76, `rgba(110,110,110,${(peak * 0.22).toFixed(3)})`);
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Strict zero-alpha border feather mask so plane edges dissolve invisibly into the karst sky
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
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 2);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createChengyangBridgeMaterials(THREE, renderer) {
  const textures = [];
  const materials = {};

  const regTex = (t) => {
    if (t) textures.push(t);
    return t;
  };

  // 1. Weathered Old Chinese Fir (`老杉木构件` — cantilevered corbel logs, stilt timbers, trusses)
  const darkFir = buildFirTimberPair(THREE, renderer, {
    baseHex: '#4f3523',
    darkHex: '#2d1b10',
    highlightHex: '#734f36',
    repeat: [2, 2],
  });
  regTex(darkFir.map);
  regTex(darkFir.bumpMap);
  materials.weatheredFir = new THREE.MeshStandardMaterial({
    map: darkFir.map,
    bumpMap: darkFir.bumpMap,
    bumpScale: 0.042,
    roughness: 0.78,
    metalness: 0.04,
  });

  // 2. Warm Seasoned Golden-Cedar Fir (`金丝香杉廊柱与鹅颈美人靠`)
  const warmFir = buildFirTimberPair(THREE, renderer, {
    baseHex: '#7d5435',
    darkHex: '#4e311c',
    highlightHex: '#a4734d',
    repeat: [2, 3],
  });
  regTex(warmFir.map);
  regTex(warmFir.bumpMap);
  materials.seasonedFir = new THREE.MeshStandardMaterial({
    map: warmFir.map,
    bumpMap: warmFir.bumpMap,
    bumpScale: 0.028,
    roughness: 0.52,
    metalness: 0.06,
  });

  // 3. Cinnabar-Lacquer Main Pavilion Pillars (`朱砂大漆金柱`)
  const redFir = buildFirTimberPair(THREE, renderer, {
    baseHex: '#7e2820',
    darkHex: '#501610',
    highlightHex: '#a3382d',
    repeat: [1, 2],
  });
  regTex(redFir.map);
  regTex(redFir.bumpMap);
  materials.cinnabarPillar = new THREE.MeshStandardMaterial({
    map: redFir.map,
    bumpMap: redFir.bumpMap,
    bumpScale: 0.018,
    roughness: 0.40,
    metalness: 0.08,
  });

  // 4. Bridge Plank Deck (`桥面厚杉木铺板`)
  const deckFir = buildFirTimberPair(THREE, renderer, {
    baseHex: '#694a32',
    darkHex: '#3f2919',
    highlightHex: '#8d6647',
    repeat: [16, 4],
    planks: 12,
  });
  regTex(deckFir.map);
  regTex(deckFir.bumpMap);
  materials.bridgeDeckWood = new THREE.MeshStandardMaterial({
    map: deckFir.map,
    bumpMap: deckFir.bumpMap,
    bumpScale: 0.036,
    roughness: 0.72,
    metalness: 0.04,
  });

  // 5. Chiselled Ashlar Bluestone Cutwater Piers (`三江青石错缝凿纹分水墩`)
  const bluestone = buildBluestoneAshlarPair(THREE, renderer, { repeat: [2, 2] });
  regTex(bluestone.map);
  regTex(bluestone.bumpMap);
  materials.bluestonePier = new THREE.MeshStandardMaterial({
    map: bluestone.map,
    bumpMap: bluestone.bumpMap,
    bumpScale: 0.052,
    roughness: 0.82,
    metalness: 0.05,
  });

  materials.bluestoneTrim = new THREE.MeshStandardMaterial({
    color: 0x7e8a8d,
    bumpMap: bluestone.bumpMap,
    bumpScale: 0.028,
    roughness: 0.66,
    metalness: 0.08,
  });

  // 6. Dong Blue-Grey Clay Roof Tiles (`侗乡青黛小青瓦阴阳合瓦`)
  const clayTile = buildDongClayTilePair(THREE, renderer, { repeat: [6, 4] });
  regTex(clayTile.map);
  regTex(clayTile.bumpMap);
  materials.dongRoofTile = new THREE.MeshStandardMaterial({
    map: clayTile.map,
    bumpMap: clayTile.bumpMap,
    bumpScale: 0.058,
    roughness: 0.58,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });

  // 7. Whitewashed Lime Ridge & Sculpted Flying-Horn Trim (`粉白灰塑翼脊与翘角泥塑`)
  materials.whiteLimeRidge = new THREE.MeshStandardMaterial({
    color: 0xe3e0d6,
    roughness: 0.60,
    metalness: 0.05,
  });

  materials.slateRidge = new THREE.MeshStandardMaterial({
    color: 0x353f48,
    roughness: 0.50,
    metalness: 0.16,
  });

  materials.darkIronBand = new THREE.MeshStandardMaterial({
    color: 0x26292c,
    roughness: 0.44,
    metalness: 0.72,
  });

  materials.darkBronze = new THREE.MeshStandardMaterial({
    color: 0x6b5634,
    roughness: 0.36,
    metalness: 0.78,
  });

  // 8. Glazed Auspicious Finials & White Ceramic Egrets (`琉璃宝葫芦、仙鹤白鹭与鳌鱼吻兽`)
  materials.gildedFinial = new THREE.MeshStandardMaterial({
    color: 0xe0ae4e,
    roughness: 0.24,
    metalness: 0.80,
  });

  materials.celadonGlaze = new THREE.MeshStandardMaterial({
    color: 0x458679,
    roughness: 0.26,
    metalness: 0.24,
  });

  materials.whitePorcelain = new THREE.MeshStandardMaterial({
    color: 0xf4f2ec,
    roughness: 0.28,
    metalness: 0.12,
  });

  // 9. Polychrome Dong Folk Narrative Paintings & Coffered Caisson (`侗族彩绘长卷与八角藻井`)
  const paintedBeamTex = regTex(buildPaintedGalleryBeamTexture(THREE, renderer));
  materials.paintedBeam = new THREE.MeshStandardMaterial({
    map: paintedBeamTex,
    roughness: 0.48,
    metalness: 0.08,
  });

  const caissonTex = regTex(buildCaissonCeilingTexture(THREE, renderer));
  materials.caissonCeiling = new THREE.MeshStandardMaterial({
    map: caissonTex,
    roughness: 0.46,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });

  // 10. Carved Timber Lattice Screens (`精雕木格扇槛墙与透光花窗`)
  const darkLattice = buildCarvedLatticePair(THREE, renderer, { glowing: false });
  regTex(darkLattice.map);
  regTex(darkLattice.bumpMap);
  materials.carvedLattice = new THREE.MeshStandardMaterial({
    map: darkLattice.map,
    bumpMap: darkLattice.bumpMap,
    bumpScale: 0.04,
    roughness: 0.64,
    metalness: 0.05,
  });

  const glowLattice = buildCarvedLatticePair(THREE, renderer, { glowing: true });
  regTex(glowLattice.map);
  regTex(glowLattice.bumpMap);
  materials.latticeWindow = new THREE.MeshStandardMaterial({
    map: glowLattice.map,
    bumpMap: glowLattice.bumpMap,
    bumpScale: 0.035,
    emissive: 0xff9d3b,
    emissiveIntensity: 0.22,
    roughness: 0.50,
    metalness: 0.04,
  });

  // 11. Bamboo Weave & Culms (`蔑席竹编纹理与青竹老竹`)
  const bambooTex = regTex(buildBambooWeaveTexture(THREE, renderer, { repeat: [3, 3] }));
  materials.bambooWeave = new THREE.MeshStandardMaterial({
    map: bambooTex,
    roughness: 0.66,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  materials.greenBamboo = new THREE.MeshStandardMaterial({
    color: 0x6a8945,
    roughness: 0.48,
    metalness: 0.06,
  });

  materials.agedBamboo = new THREE.MeshStandardMaterial({
    color: 0xad8c4f,
    roughness: 0.58,
    metalness: 0.05,
  });

  // 12. Cobblestone Lusheng Plaza (`芦笙坪鹅卵石太阳铜钱纹地面`)
  const cobbleTex = regTex(buildCobblePlazaTexture(THREE, renderer));
  materials.cobblePlaza = new THREE.MeshStandardMaterial({
    map: cobbleTex,
    roughness: 0.78,
    metalness: 0.04,
  });

  // 13. Dong Brocade Lanterns & River Foam (`侗锦竹编宫灯与分水浪花`)
  const lanternTex = regTex(buildLanternSilkTexture(THREE, renderer));
  materials.lanternGlow = new THREE.MeshStandardMaterial({
    map: lanternTex,
    emissive: 0xff8a2b,
    emissiveMap: lanternTex,
    emissiveIntensity: 0.45,
    roughness: 0.44,
    metalness: 0.04,
  });

  materials.riverFoam = new THREE.MeshBasicMaterial({
    color: 0xe9f5f2,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 14. Harvest Grain, Corn, Chili & Cowhide Drum (`禾晾金稻、玉米红椒与牛皮堂鼓`)
  materials.harvestCorn = new THREE.MeshStandardMaterial({
    color: 0xe2a836,
    roughness: 0.68,
    metalness: 0.03,
  });
  materials.harvestChili = new THREE.MeshStandardMaterial({
    color: 0xbd281c,
    roughness: 0.52,
    metalness: 0.05,
  });
  materials.drumHide = new THREE.MeshStandardMaterial({
    color: 0xdcc397,
    roughness: 0.58,
    metalness: 0.04,
  });

  // 15. Plaques & Pillar Couplets (`金字匾额与抱柱楹联`)
  const plaqueWestTex = regTex(buildPlaqueTexture(THREE, renderer, '程阳永济桥', '一九一二至一九二四年侗乡合建'));
  const plaqueEastTex = regTex(buildPlaqueTexture(THREE, renderer, '万代福荫', '三江林溪风雨津梁'));
  const plaqueDrumTex = regTex(buildPlaqueTexture(THREE, renderer, '程阳大寨鼓楼', '侗族穿斗重檐杉木宗祠'));
  const plaqueGateTex = regTex(buildPlaqueTexture(THREE, renderer, '程阳八寨', '百里侗乡第一廊桥'));
  const steleTex = regTex(buildPlaqueTexture(THREE, renderer, '永济桥碑记', '不用一钉一铆 · 八寨同心成桥'));
  const coupletATex = regTex(buildVerticalCoupletTexture(THREE, renderer, '一桥飞架林溪水'));
  const coupletBTex = regTex(buildVerticalCoupletTexture(THREE, renderer, '万代福荫侗乡人'));

  materials.plaqueWest = new THREE.MeshStandardMaterial({ map: plaqueWestTex, roughness: 0.34, metalness: 0.24 });
  materials.plaqueEast = new THREE.MeshStandardMaterial({ map: plaqueEastTex, roughness: 0.34, metalness: 0.24 });
  materials.plaqueDrum = new THREE.MeshStandardMaterial({ map: plaqueDrumTex, roughness: 0.34, metalness: 0.24 });
  materials.plaqueGate = new THREE.MeshStandardMaterial({ map: plaqueGateTex, roughness: 0.34, metalness: 0.24 });
  materials.meritStele = new THREE.MeshStandardMaterial({ map: steleTex, roughness: 0.60, metalness: 0.10 });
  materials.coupletLeft = new THREE.MeshStandardMaterial({ map: coupletATex, roughness: 0.42, metalness: 0.18 });
  materials.coupletRight = new THREE.MeshStandardMaterial({ map: coupletBTex, roughness: 0.42, metalness: 0.18 });

  // 16. Vertex-Colored Guangxi Karst Valley & Tea Terraces
  materials.valleyTerrain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.90,
    metalness: 0.02,
  });
  materials.karstCliff = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.04,
  });

  // 17. Emerald Linxi River Water
  const waterRippleTex = regTex(buildWaterNormalLikeTexture(THREE, renderer));
  materials.linxiWater = new THREE.MeshPhysicalMaterial({
    color: 0x22645a,
    bumpMap: waterRippleTex,
    bumpScale: 0.038,
    roughness: 0.13,
    metalness: 0.10,
    clearcoat: 0.86,
    clearcoatRoughness: 0.11,
    transparent: true,
    opacity: 0.89,
  });

  // 18. Subtropical Banyan, Weeping Willow, Osmanthus & Bamboo Foliage
  const sharedBotanical = createSharedBotanicalMaterials(THREE, renderer);
  Object.assign(materials, sharedBotanical.materials);

  materials.foliageCanopy = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.02,
  });
  materials.osmanthusBloom = new THREE.MeshStandardMaterial({
    color: 0xe5a93c,
    roughness: 0.72,
    metalness: 0.04,
  });
  materials.treeTrunk = new THREE.MeshStandardMaterial({
    color: 0x4f3d2d,
    roughness: 0.88,
    metalness: 0.02,
  });
  materials.riverRock = new THREE.MeshStandardMaterial({
    color: 0x6c7576,
    roughness: 0.86,
    metalness: 0.04,
  });

  // 19. Drifting Karst Valley Mist & Incense Wisps (Feathered procedural alphaMap — zero hard plane edges)
  const valleyMistAlpha = regTex(buildFeatheredMistAlphaTexture(THREE, renderer));
  materials.valleyMist = new THREE.MeshBasicMaterial({
    color: 0xe8f2ee,
    alphaMap: valleyMistAlpha,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  return {
    materials,
    textures: {
      waterRipple: waterRippleTex,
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
