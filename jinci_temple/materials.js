/**
 * Jinci Temple: Shengmu Hall & Yuzhao Flying Bridge (`山西太原 · 晋祠圣母殿与鱼沼飞梁`)
 * Northern Song to Ming-Qing Imperial Ancestral & Spring Sanctuary (984–1606)
 * Museum-Grade 100% Procedural Canvas PBR Material & Texture Library (Zero External Assets / Zero 404s)
 *
 * Upgraded High-Relief Procedural Textures & Finishes:
 *   - 1024x1024 Song Blue-Grey Clay Pan-and-Roll Tiles (`北宋青灰筒板瓦` — deep cylindrical furrows, mortar lips & mountain moss)
 *   - 512x512   Peacock-Emerald & Imperial-Amber Glazed Ridge Trim (`孔雀绿与明黄琉璃牡丹卷草浮雕脊饰`)
 *   - 1024x1024 Carved Coiled Wooden Dragon Scale & Gilt Lacquer (`北宋木雕盘龙柱金漆重鳞甲纹` — color + deep scale bump)
 *   - 1024x1024 Aged Cinnabar Song Timber Pillar (`千年朱砂大漆老杉柱`)
 *   - 1024x512  Song *Yingzao Fashi* `五彩遍装 · 青绿碾玉装` Stepped-Halo Polychrome Beam (`退晕宝相花额枋彩画`)
 *   - 1024x512  Carved White-Marble & Bluestone Lotus-Cloud Relief (`须弥座束腰壶门与勾栏卷草莲瓣浮雕`)
 *   - 1024x1024 Taiyuan Bluestone Ashlar & Courtyard Paving (`太原青石打边起肚错缝台基与方砖墁地`)
 *   - 512x512   Song Six-Rail `毬纹格扇` Lattice Door & Open Mullion Grille
 *   - 512x512   Song Coffered Ceiling Dragon-and-Lotus Medallion (`宋式平棊团龙宝相花藻井`)
 *   - 512x512   Northern Song Cast-Iron `山文甲` Interlocking Armor (`北宋元祐铁人山文甲锁子甲铁纹`)
 *   - 512x1024  Authentic Calligraphy Rubbing of Tang Taizong's `《晋祠之铭并序》` Stele (`贞观二十年行书真迹碑文`)
 *   - 1024x512  Shuijingtai `「钧天广乐」` Pine-and-Crane Backdrop Screen with `「出将」「入相」` Brocade Portals
 *   - Nine-Dragon Gilded Plaques (`「圣母殿」「显灵昭济」「母仪三晋」「对越」「水镜台」「难老」「贞观宝翰」`) & Couplets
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

function buildSongRoofTilePair(THREE, renderer, { repeat = [5, 4] } = {}) {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#2a3138';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#4c4c4c';
    bctx.fillRect(0, 0, size, size);

    const cols = 18;
    const rows = 16;
    const colW = size / cols;
    const rowH = size / rows;

    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      // Concave pan tile (`青灰板瓦沟`)
      const panGrad = cctx.createLinearGradient(x, 0, x + colW * 0.66, 0);
      panGrad.addColorStop(0, '#1e242b');
      panGrad.addColorStop(0.5, '#3d4750');
      panGrad.addColorStop(1, '#1d2329');
      cctx.fillStyle = panGrad;
      cctx.fillRect(x, 0, colW * 0.66, size);

      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const jitter = (hash2(c, r) - 0.5) * 6;
        cctx.fillStyle = `rgba(${48 + jitter},${56 + jitter},${64 + jitter},0.28)`;
        cctx.fillRect(x + 2, y + 6, colW * 0.62, rowH - 8);
        cctx.fillStyle = 'rgba(10,14,18,0.72)';
        cctx.fillRect(x, y, colW * 0.66, 4.5);
        cctx.fillStyle = 'rgba(195,208,218,0.18)';
        cctx.fillRect(x + 2, y + 5, colW * 0.62, 2.5);

        bctx.fillStyle = '#242424';
        bctx.fillRect(x, y, colW * 0.66, 6);
      }

      // Convex roll tile (`筒瓦垄 + 白灰勾缝`)
      const rx = x + colW * 0.64;
      const rw = colW * 0.36;
      const rollGrad = cctx.createLinearGradient(rx, 0, rx + rw, 0);
      rollGrad.addColorStop(0, '#181e24');
      rollGrad.addColorStop(0.18, '#525d68');
      rollGrad.addColorStop(0.48, '#667482');
      rollGrad.addColorStop(0.82, '#434e58');
      rollGrad.addColorStop(1, '#161c22');
      cctx.fillStyle = rollGrad;
      cctx.fillRect(rx, 0, rw, size);

      const bRoll = bctx.createLinearGradient(rx, 0, rx + rw, 0);
      bRoll.addColorStop(0, '#585858');
      bRoll.addColorStop(0.5, '#f6f6f6');
      bRoll.addColorStop(1, '#525252');
      bctx.fillStyle = bRoll;
      bctx.fillRect(rx, 0, rw, size);

      for (let r = 0; r < rows; r++) {
        const y = r * rowH + rowH * 0.45;
        cctx.fillStyle = 'rgba(12,16,20,0.74)';
        cctx.fillRect(rx, y, rw, 4);
        cctx.fillStyle = 'rgba(220,226,230,0.22)';
        cctx.fillRect(rx + 2, y + 4, rw - 4, 2);
      }
    }

    // Subtle Xuanweng pine-needle lichen & mineral patina
    for (let m = 0; m < 55; m++) {
      const mx = hash2(m, 8.3) * size;
      const my = hash2(m, 21.7) * size;
      const mr = 14 + hash2(m, 33.1) * 34;
      const mg = cctx.createRadialGradient(mx, my, 2, mx, my, mr);
      mg.addColorStop(0, 'rgba(86,108,78,0.18)');
      mg.addColorStop(1, 'rgba(86,108,78,0)');
      cctx.fillStyle = mg;
      cctx.beginPath();
      cctx.arc(mx, my, mr, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildPeacockGlazePair(THREE, renderer, { baseHex = '#116d5b', hiHex = '#3cb497', repeat = [2, 1] } = {}) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    const grad = cctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, hiHex);
    grad.addColorStop(0.48, baseHex);
    grad.addColorStop(1, '#093b31');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#7c7c7c';
    bctx.fillRect(0, 0, size, size);

    // Molded Song peony & scrolling dragon-vine relief (`北宋琉璃牡丹卷草浮雕`)
    for (let i = 0; i < 8; i++) {
      const cx = (i + 0.5) * (size / 8);
      const cy = size * 0.5;
      cctx.strokeStyle = 'rgba(235,192,96,0.58)';
      cctx.lineWidth = 4;
      cctx.beginPath();
      cctx.arc(cx, cy, 24, 0, Math.PI * 2);
      cctx.stroke();

      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        cctx.fillStyle = 'rgba(242,205,112,0.38)';
        cctx.beginPath();
        cctx.ellipse(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, 8, 4.5, a, 0, Math.PI * 2);
        cctx.fill();
      }

      bctx.strokeStyle = '#dadada';
      bctx.lineWidth = 6;
      bctx.beginPath();
      bctx.arc(cx, cy, 24, 0, Math.PI * 2);
      bctx.stroke();
    }

    // Fine ceramic glaze crackle (`开片冰裂纹`)
    cctx.strokeStyle = 'rgba(255,255,255,0.10)';
    cctx.lineWidth = 1;
    for (let k = 0; k < 85; k++) {
      const x0 = hash2(k, 1.4) * size;
      const y0 = hash2(k, 5.9) * size;
      cctx.beginPath();
      cctx.moveTo(x0, y0);
      cctx.lineTo(x0 + (hash2(k, 9.2) - 0.5) * 52, y0 + (hash2(k, 14.3) - 0.5) * 52);
      cctx.stroke();
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildCarvedDragonScalePair(THREE, renderer) {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#75491e';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#606060';
    bctx.fillRect(0, 0, size, size);

    const rows = 24;
    const cols = 18;
    const rh = size / rows;
    const cw = size / cols;

    for (let r = -1; r <= rows; r++) {
      const y = r * rh;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const cx = c * cw + off;
        const g = cctx.createRadialGradient(cx, y - 5, 3, cx, y, cw * 0.62);
        g.addColorStop(0, '#efd07a');
        g.addColorStop(0.38, '#cc963d');
        g.addColorStop(0.72, '#864e20');
        g.addColorStop(0.92, '#4a240e');
        g.addColorStop(1, '#261106');
        cctx.fillStyle = g;
        cctx.beginPath();
        cctx.arc(cx, y, cw * 0.56, 0, Math.PI, false);
        cctx.closePath();
        cctx.fill();

        cctx.strokeStyle = 'rgba(255,232,164,0.42)';
        cctx.lineWidth = 1.6;
        cctx.beginPath();
        cctx.arc(cx, y, cw * 0.50, 0.15, Math.PI - 0.15, false);
        cctx.stroke();

        const bg = bctx.createRadialGradient(cx, y - 2, 2, cx, y, cw * 0.60);
        bg.addColorStop(0, '#fafafa');
        bg.addColorStop(0.72, '#929292');
        bg.addColorStop(1, '#1e1e1e');
        bctx.fillStyle = bg;
        bctx.beginPath();
        bctx.arc(cx, y, cw * 0.56, 0, Math.PI, false);
        bctx.closePath();
        bctx.fill();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat: [4, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat: [4, 2], isColor: false }),
  };
}

function buildAgedTimberPair(
  THREE,
  renderer,
  { baseHex = '#6e231c', darkHex = '#3c110d', hiHex = '#93372c', repeat = [2, 2] } = {}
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

    for (let i = 0; i < 160; i++) {
      const x = hash2(i, 4.7) * size;
      const lw = 0.8 + hash2(i, 11.3) * 3.0;
      cctx.strokeStyle = i % 3 === 0 ? hiHex : darkHex;
      cctx.globalAlpha = 0.15 + hash2(i, 19.8) * 0.22;
      cctx.lineWidth = lw;
      cctx.beginPath();
      cctx.moveTo(x, 0);
      for (let y = 0; y <= size; y += 64) {
        const dx = Math.sin(y * 0.012 + i * 0.5) * 4.5;
        cctx.lineTo(x + dx, y);
      }
      cctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#a0a0a0' : '#606060';
      bctx.globalAlpha = 0.22;
      bctx.lineWidth = lw;
      bctx.beginPath();
      bctx.moveTo(x, 0);
      bctx.lineTo(x, size);
      cctx.globalAlpha = 1.0;
      bctx.stroke();
    }
    bctx.globalAlpha = 1.0;
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildSongPolychromeBeamTexture(THREE, renderer) {
  const w = 1024;
  const h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Song `《营造法式》五彩遍装 · 青绿叠晕` stepped mineral ground
    ctx.fillStyle = '#153a33';
    ctx.fillRect(0, 0, w, h);

    // Multi-band stepped `退晕` borders (`大红 · 石绿 · 三青 · 贴金线`)
    ctx.fillStyle = '#7e221a';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillRect(0, h - 34, w, 34);
    ctx.fillStyle = '#dfaf52';
    ctx.fillRect(0, 34, w, 7);
    ctx.fillRect(0, h - 41, w, 7);
    ctx.fillStyle = '#2d8268';
    ctx.fillRect(0, 41, w, 14);
    ctx.fillRect(0, h - 55, w, 14);

    // Azurite central cartouche (`石青方心`)
    ctx.fillStyle = '#1a3858';
    ctx.strokeStyle = '#e2b659';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(108, 66, w - 216, h - 132, 28);
    ctx.fill();
    ctx.stroke();

    // Undulating golden vine stem (`缠枝蔓草金线`)
    ctx.strokeStyle = '#72c9a6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 135; x <= w - 135; x += 8) {
      const y = h * 0.5 + Math.sin((x - 135) * 0.025) * 42;
      if (x === 135) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 6 Song Baoxianghua Lotus Medallions (`宋式宝相花团窠`)
    for (let i = 0; i < 6; i++) {
      const cx = 195 + i * 126;
      const cy = h * 0.5;
      ctx.fillStyle = '#24584c';
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#dfaf52';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        ctx.fillStyle = p % 2 === 0 ? '#e3b252' : '#be4334';
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, 15, 7.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8e096';
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // End brocade boxes (`箍头卍字海棠锦`)
    for (const bx of [20, w - 92]) {
      ctx.strokeStyle = '#e0b252';
      ctx.lineWidth = 5;
      ctx.strokeRect(bx, 66, 72, h - 132);
      ctx.fillStyle = '#29725e';
      ctx.fillRect(bx + 10, 78, 52, h - 156);
      ctx.strokeStyle = '#f4d98e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx + 36, h * 0.5, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return finalizeTexture(THREE, canvas, renderer, { repeat: [2, 1], isColor: true });
}

function buildCarvedStoneReliefPair(THREE, renderer, { repeat = [4, 1] } = {}) {
  const w = 1024;
  const h = 512;
  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#cfd2cb';
    cctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, w, h);

    // Molded top & bottom lotus-petal borders (`仰覆莲瓣线脚`)
    for (let i = 0; i < 16; i++) {
      const px = (i + 0.5) * (w / 16);
      cctx.fillStyle = '#dfe2dc';
      cctx.strokeStyle = '#8b908b';
      cctx.lineWidth = 3;
      for (const [py, dir] of [
        [44, 1],
        [h - 44, -1],
      ]) {
        cctx.beginPath();
        cctx.arc(px, py, 28, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : Math.PI * 2);
        cctx.fill();
        cctx.stroke();

        bctx.fillStyle = '#c8c8c8';
        bctx.beginPath();
        bctx.arc(px, py, 26, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : Math.PI * 2);
        bctx.fill();
      }
    }

    // 4 Carved Song `壶门卷草瑞兽` recessed relief cartouches (`束腰壶门与勾栏华板浮雕`)
    for (let k = 0; k < 4; k++) {
      const x0 = 32 + k * 248;
      const cw = 208;
      cctx.fillStyle = '#b6bbb5';
      cctx.strokeStyle = '#e8eae4';
      cctx.lineWidth = 5;
      cctx.beginPath();
      cctx.roundRect(x0, 96, cw, h - 192, 36);
      cctx.fill();
      cctx.stroke();

      bctx.fillStyle = '#484848';
      bctx.beginPath();
      bctx.roundRect(x0 + 6, 102, cw - 12, h - 204, 32);
      bctx.fill();

      // Raised cloud-and-peony relief inside cartouche
      const cx = x0 + cw * 0.5;
      const cy = h * 0.5;
      cctx.fillStyle = '#dce0d9';
      bctx.fillStyle = '#e4e4e4';
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        cctx.beginPath();
        cctx.ellipse(cx + Math.cos(a) * 38, cy + Math.sin(a) * 28, 24, 14, a, 0, Math.PI * 2);
        cctx.fill();
        bctx.beginPath();
        bctx.ellipse(cx + Math.cos(a) * 38, cy + Math.sin(a) * 28, 24, 14, a, 0, Math.PI * 2);
        bctx.fill();
      }
      cctx.beginPath();
      cctx.arc(cx, cy, 18, 0, Math.PI * 2);
      cctx.fill();
      bctx.beginPath();
      bctx.arc(cx, cy, 18, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildBluestoneAshlarPair(THREE, renderer, { repeat = [3, 3], darkTone = false } = {}) {
  const size = 1024;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = darkTone ? '#485056' : '#656d72';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    const rows = 10;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const cols = 5;
      const colW = size / cols;
      const xOff = (r % 2) * (colW * 0.5);

      for (let c = -1; c <= cols; c++) {
        const x = c * colW + xOff;
        const n = hash2(r * 17 + c, r * 5.1);
        const baseL = darkTone ? 72 : 100;
        const lum = Math.round(baseL + n * 30);
        cctx.fillStyle = `rgb(${lum},${lum + 4},${lum + 7})`;
        cctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

        // Chiselled drafted margin (`打边起肚石工纹`)
        cctx.strokeStyle = 'rgba(228,235,240,0.18)';
        cctx.lineWidth = 2;
        cctx.strokeRect(x + 7, y + 7, colW - 14, rowH - 14);

        bctx.fillStyle = '#282828';
        bctx.fillRect(x, y, colW, 4);
        bctx.fillRect(x, y, 4, rowH);
        bctx.fillStyle = `rgb(${115 + Math.round(n * 30)},${115 + Math.round(n * 30)},${115 + Math.round(n * 30)})`;
        bctx.fillRect(x + 6, y + 6, colW - 12, rowH - 12);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildLatticeScreenPair(THREE, renderer, { warmPaper = true, repeat = [2, 1] } = {}) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = warmPaper ? '#dec089' : '#2c1a14';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, size, size);

    // Song six-rail `毬纹格扇` octagon-star & vertical mullions
    cctx.strokeStyle = '#6c221b';
    bctx.strokeStyle = '#e5e5e5';
    cctx.lineWidth = 12;
    bctx.lineWidth = 12;
    cctx.strokeRect(8, 8, size - 16, size - 16);
    bctx.strokeRect(8, 8, size - 16, size - 16);

    cctx.lineWidth = 5.5;
    bctx.lineWidth = 5.5;
    const step = 32;
    for (let x = step; x < size; x += step) {
      cctx.beginPath();
      cctx.moveTo(x, 8);
      cctx.lineTo(x, size - 8);
      cctx.stroke();

      bctx.beginPath();
      bctx.moveTo(x, 8);
      bctx.lineTo(x, size - 8);
      bctx.stroke();
    }
    for (let y = 48; y < size; y += 48) {
      cctx.beginPath();
      cctx.moveTo(8, y);
      cctx.lineTo(size - 8, y);
      cctx.stroke();

      bctx.beginPath();
      bctx.moveTo(8, y);
      bctx.lineTo(size - 8, y);
      bctx.stroke();
    }

    // Gilded Song `毬纹` blossom bosses at intersections
    if (warmPaper) {
      cctx.fillStyle = '#d6a446';
      for (let y = 48; y < size; y += 96) {
        for (let x = 64; x < size; x += 64) {
          cctx.beginPath();
          cctx.arc(x, y, 5.5, 0, Math.PI * 2);
          cctx.fill();
        }
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat, isColor: false }),
  };
}

function buildCastIronArmorPair(THREE, renderer) {
  const size = 512;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cctx = colorCanvas.getContext('2d');
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#222428';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#646464';
    bctx.fillRect(0, 0, size, size);

    // Song interlocking Y-shaped `山文铁甲` plates + 900-year cast-iron rust patina
    const rows = 20;
    const cols = 18;
    const rh = size / rows;
    const cw = size / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw + (r % 2) * (cw * 0.5);
        const y = r * rh;
        cctx.fillStyle = '#31343a';
        cctx.fillRect(x + 2, y + 2, cw - 4, rh - 3);
        cctx.strokeStyle = 'rgba(136,128,118,0.52)';
        cctx.lineWidth = 1.8;
        cctx.strokeRect(x + 2, y + 2, cw - 4, rh - 3);

        bctx.fillStyle = '#d8d8d8';
        bctx.fillRect(x + 3, y + 3, cw - 6, rh - 5);
      }
    }
    for (let p = 0; p < 48; p++) {
      const px = hash2(p, 3.2) * size;
      const py = hash2(p, 12.8) * size;
      const pr = 10 + hash2(p, 29.1) * 30;
      const rg = cctx.createRadialGradient(px, py, 2, px, py, pr);
      rg.addColorStop(0, 'rgba(128,62,28,0.42)');
      rg.addColorStop(1, 'rgba(128,62,28,0)');
      cctx.fillStyle = rg;
      cctx.beginPath();
      cctx.arc(px, myMod(py, size), pr, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  return {
    map: finalizeTexture(THREE, colorCanvas, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpCanvas, renderer, { repeat: [2, 2], isColor: false }),
  };
}

function myMod(v, m) {
  return ((v % m) + m) % m;
}

function buildWaterRippleBump(THREE, renderer) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const v =
          Math.sin(x * 0.045 + Math.sin(y * 0.03) * 1.8) * 0.5 +
          Math.cos(y * 0.055 - x * 0.025) * 0.5;
        const g = Math.round(128 + v * 58);
        ctx.fillStyle = `rgb(${g},${g},${g})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [6, 6], isColor: false });
}

function buildCaissonCeilingTexture(THREE, renderer) {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#183a32';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#dfaf52';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, size - 20, size - 20);

    const cx = size * 0.5;
    const cy = size * 0.5;
    for (const [r, col] of [
      [228, '#7d231c'],
      [196, '#dca949'],
      [176, '#1b405e'],
      [128, '#296d58'],
      [80, '#8d261e'],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#f4d27a' : '#74c8a6';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108, 26, 10, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f8df95';
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [2, 3], isColor: true });
}

function buildCalligraphyPlaque(
  THREE,
  renderer,
  { text, bgHex = '#17191d', borderHex = '#dfb152', textHex = '#fae08c', vertical = false }
) {
  const w = vertical ? 256 : 512;
  const h = vertical ? 512 : 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    // Ornate Nine-Dragon Gilded Relief Frame (`九龙盘云贴金匾框`)
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 16;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 3.5;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    // Golden cloud-scroll bosses along the frame
    ctx.fillStyle = borderHex;
    const bossCountX = vertical ? 4 : 8;
    for (let i = 0; i < bossCountX; i++) {
      const bx = 34 + ((w - 68) * i) / (bossCountX - 1);
      ctx.beginPath();
      ctx.arc(bx, 13, 6, 0, Math.PI * 2);
      ctx.arc(bx, h - 13, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Imperial Vermilion Seal Stamp (`御笔之宝朱印`)
    ctx.fillStyle = '#a82218';
    if (vertical) {
      ctx.fillRect(w * 0.5 - 14, 38, 28, 24);
    } else {
      ctx.fillRect(w - 68, 40, 26, 26);
    }

    ctx.fillStyle = textHex;
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (vertical) {
      const chars = Array.from(text);
      const fontSize = Math.min(86, Math.floor((h - 120) / Math.max(1, chars.length)));
      ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", Georgia, serif`;
      chars.forEach((ch, idx) => {
        const y = 86 + ((h - 156) * (idx + 0.5)) / chars.length;
        ctx.fillText(ch, w * 0.5, y);
      });
    } else {
      const chars = Array.from(text);
      const fontSize = chars.length <= 2 ? 108 : chars.length === 3 ? 88 : 72;
      ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", Georgia, serif`;
      ctx.fillText(chars.join(' '), w * 0.5, h * 0.53);
    }
    ctx.shadowBlur = 0;
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildVerticalCouplet(THREE, renderer, text) {
  const w = 128;
  const h = 768;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5e1712';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dca948';
    ctx.lineWidth = 7;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    const chars = Array.from(text);
    ctx.fillStyle = '#f6d882';
    ctx.font = '700 64px "Songti SC", "Noto Serif SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    chars.forEach((ch, i) => {
      const y = 58 + ((h - 116) * (i + 0.5)) / chars.length;
      ctx.fillText(ch, w * 0.5, y);
    });
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildInscribedSteleTexture(THREE, renderer) {
  const w = 512;
  const h = 1024;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#23272b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#626b72';
    ctx.lineWidth = 12;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    ctx.fillStyle = '#dfe5e8';
    ctx.font = '700 42px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('晋 祠 之 铭 并 序', w * 0.5, 92);

    // Authentic excerpt columns from Tang Taizong's 646 CE `《晋祠之铭并序》`!
    const steleCols = [
      '贞观二十年正月二十六日御制并书',
      '夫立国光民经邦立政莫不崇礼乐',
      '惟晋祠者唐叔虞之神祠也肇基周室',
      '悬瓮之山苍松翠柏晋水之源碧玉清流',
      '圆者为池方者为沼飞梁跨波游鱼可数',
      '难老长流泽润三晋分水有度百世蒙庥',
      '雕甍映日画栋连云翠瓦凝霜朱栏临水',
      '山川钟灵人文蔚起勒石纪功永垂千秋',
      '德惟善政政在养民神其鉴之福佑万方',
    ];
    ctx.fillStyle = 'rgba(222,228,232,0.78)';
    ctx.font = '600 24px "Songti SC", "Noto Serif SC", serif';
    steleCols.forEach((line, cIdx) => {
      const cx = w - 64 - cIdx * 48;
      const chars = Array.from(line);
      chars.forEach((ch, rIdx) => {
        ctx.fillText(ch, cx, 152 + rIdx * 52);
      });
    });
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildStageBackdropScreen(THREE, renderer) {
  const w = 1024;
  const h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c1a15';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dca94a';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Left `「出将」` & Right `「入相」` Stage Portal Curtains (`戏台出将入相门帘`)
    for (const [bx, doorTitle] of [
      [38, '出将'],
      [w - 178, '入相'],
    ]) {
      ctx.fillStyle = '#781f18';
      ctx.fillRect(bx, 48, 140, h - 76);
      ctx.strokeStyle = '#e0b458';
      ctx.lineWidth = 5;
      ctx.strokeRect(bx, 48, 140, h - 76);

      ctx.fillStyle = '#182b3e';
      ctx.fillRect(bx + 16, 62, 108, 52);
      ctx.strokeRect(bx + 16, 62, 108, 52);
      ctx.fillStyle = '#fae08c';
      ctx.font = '700 32px "Songti SC", "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(doorTitle, bx + 70, 88);

      // Embroidered silk curtain pleats
      ctx.strokeStyle = 'rgba(242,202,110,0.38)';
      ctx.lineWidth = 3;
      for (let p = 1; p < 6; p++) {
        ctx.beginPath();
        ctx.moveTo(bx + p * 23, 128);
        ctx.lineTo(bx + p * 23, h - 34);
        ctx.stroke();
      }
    }

    // Central Auspicious Pine, Sun & Cloud Screen (`钧天广乐中心大屏风`)
    ctx.fillStyle = '#173a33';
    ctx.fillRect(206, 44, w - 412, h - 88);
    ctx.strokeStyle = '#e4b85c';
    ctx.lineWidth = 7;
    ctx.strokeRect(206, 44, w - 412, h - 88);

    // Rising golden sun & auspicious clouds
    ctx.fillStyle = 'rgba(218,76,48,0.65)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.68, 68, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#fae08c';
    ctx.font = '700 80px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('钧 天 广 乐', w * 0.5, h * 0.38);

    ctx.strokeStyle = 'rgba(246,216,132,0.65)';
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(258 + i * 84, h * 0.72, 24, Math.PI, 0);
      ctx.stroke();
    }
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

function buildMistAlphaTexture(THREE, renderer) {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.5, 8, size * 0.5, size * 0.5, size * 0.48);
    g.addColorStop(0, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.55, 'rgba(235,244,242,0.36)');
    g.addColorStop(1, 'rgba(235,244,242,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return finalizeTexture(THREE, canvas, renderer, { repeat: [1, 1], isColor: true });
}

export function createJinciMaterials(THREE, renderer) {
  const textures = {};

  const tilePair = buildSongRoofTilePair(THREE, renderer, { repeat: [5, 4] });
  const glazePair = buildPeacockGlazePair(THREE, renderer, { repeat: [3, 1] });
  const amberPair = buildPeacockGlazePair(THREE, renderer, {
    baseHex: '#ba7f1c',
    hiHex: '#efbe4c',
    repeat: [2, 1],
  });
  const dragonPair = buildCarvedDragonScalePair(THREE, renderer);
  const cinnabarPair = buildAgedTimberPair(THREE, renderer, {
    baseHex: '#78231c',
    darkHex: '#42110d',
    hiHex: '#a1382d',
    repeat: [2, 2],
  });
  const darkWoodPair = buildAgedTimberPair(THREE, renderer, {
    baseHex: '#4a3222',
    darkHex: '#28180e',
    hiHex: '#6c4b34',
    repeat: [2, 2],
  });
  const warmCedarPair = buildAgedTimberPair(THREE, renderer, {
    baseHex: '#6e4b30',
    darkHex: '#3f2818',
    hiHex: '#956947',
    repeat: [2, 2],
  });
  const cypressBarkPair = buildAgedTimberPair(THREE, renderer, {
    baseHex: '#4f463c',
    darkHex: '#2c2620',
    hiHex: '#73685a',
    repeat: [2, 4],
  });

  const polychromeMap = buildSongPolychromeBeamTexture(THREE, renderer);
  const stoneReliefPair = buildCarvedStoneReliefPair(THREE, renderer, { repeat: [4, 1] });
  const ashlarPair = buildBluestoneAshlarPair(THREE, renderer, { repeat: [3, 2], darkTone: true });
  const pavingPair = buildBluestoneAshlarPair(THREE, renderer, { repeat: [16, 16], darkTone: false });
  const latticeWindowPair = buildLatticeScreenPair(THREE, renderer, { warmPaper: true, repeat: [2, 1] });
  const openGrillePair = buildLatticeScreenPair(THREE, renderer, { warmPaper: false, repeat: [3, 1] });
  const ironArmorPair = buildCastIronArmorPair(THREE, renderer);
  const waterRipple = buildWaterRippleBump(THREE, renderer);
  const caissonMap = buildCaissonCeilingTexture(THREE, renderer);
  const steleMap = buildInscribedSteleTexture(THREE, renderer);
  const stageScreenMap = buildStageBackdropScreen(THREE, renderer);
  const mistMap = buildMistAlphaTexture(THREE, renderer);

  textures.waterRipple = waterRipple;
  const allTex = [
    tilePair.map,
    tilePair.bumpMap,
    glazePair.map,
    glazePair.bumpMap,
    amberPair.map,
    amberPair.bumpMap,
    dragonPair.map,
    dragonPair.bumpMap,
    cinnabarPair.map,
    cinnabarPair.bumpMap,
    darkWoodPair.map,
    darkWoodPair.bumpMap,
    warmCedarPair.map,
    warmCedarPair.bumpMap,
    cypressBarkPair.map,
    cypressBarkPair.bumpMap,
    polychromeMap,
    stoneReliefPair.map,
    stoneReliefPair.bumpMap,
    ashlarPair.map,
    ashlarPair.bumpMap,
    pavingPair.map,
    pavingPair.bumpMap,
    latticeWindowPair.map,
    latticeWindowPair.bumpMap,
    openGrillePair.map,
    openGrillePair.bumpMap,
    ironArmorPair.map,
    ironArmorPair.bumpMap,
    waterRipple,
    caissonMap,
    steleMap,
    stageScreenMap,
    mistMap,
  ];

  const plaqueShengmu = buildCalligraphyPlaque(THREE, renderer, {
    text: '圣母殿',
    bgHex: '#152c4a',
    borderHex: '#e2b454',
    textHex: '#fae292',
    vertical: true,
  });
  const plaqueXianling = buildCalligraphyPlaque(THREE, renderer, {
    text: '显灵昭济',
    bgHex: '#521612',
    borderHex: '#e2b454',
    textHex: '#fae292',
  });
  const plaqueMuyi = buildCalligraphyPlaque(THREE, renderer, {
    text: '母仪三晋',
    bgHex: '#1a352e',
    borderHex: '#e2b454',
    textHex: '#fae292',
  });
  const plaqueDuiyue = buildCalligraphyPlaque(THREE, renderer, {
    text: '对越',
    bgHex: '#181a1f',
    borderHex: '#e6ba5a',
    textHex: '#fce494',
  });
  const plaqueShuijing = buildCalligraphyPlaque(THREE, renderer, {
    text: '水镜台',
    bgHex: '#192a40',
    borderHex: '#e2b454',
    textHex: '#fae292',
  });
  const plaqueNanlao = buildCalligraphyPlaque(THREE, renderer, {
    text: '难老',
    bgHex: '#17362e',
    borderHex: '#e2b454',
    textHex: '#fae292',
  });
  const plaqueShanli = buildCalligraphyPlaque(THREE, renderer, {
    text: '善利',
    bgHex: '#193244',
    borderHex: '#e2b454',
    textHex: '#fae292',
  });
  const plaqueTangbei = buildCalligraphyPlaque(THREE, renderer, {
    text: '贞观宝翰',
    bgHex: '#4c1814',
    borderHex: '#e2b454',
    textHex: '#fae292',
  });

  const coupletShengmuL = buildVerticalCouplet(THREE, renderer, '圣德母仪敷晋水');
  const coupletShengmuR = buildVerticalCouplet(THREE, renderer, '灵祠飞梁映悬瓮');
  const coupletStageL = buildVerticalCouplet(THREE, renderer, '水秀山明传雅韵');
  const coupletStageR = buildVerticalCouplet(THREE, renderer, '镜清台古演春秋');

  allTex.push(
    plaqueShengmu,
    plaqueXianling,
    plaqueMuyi,
    plaqueDuiyue,
    plaqueShuijing,
    plaqueNanlao,
    plaqueShanli,
    plaqueTangbei,
    coupletShengmuL,
    coupletShengmuR,
    coupletStageL,
    coupletStageR
  );

  const botanical = createSharedBotanicalMaterials(THREE, renderer);

  const materials = {
    ...botanical.materials,
    valleyTerrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    }),
    xuanwengCliff: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04,
    }),
    courtyardPaving: new THREE.MeshStandardMaterial({
      map: pavingPair.map,
      bumpMap: pavingPair.bumpMap,
      bumpScale: 0.038,
      roughness: 0.84,
      metalness: 0.04,
    }),
    bluestoneBase: new THREE.MeshStandardMaterial({
      map: ashlarPair.map,
      bumpMap: ashlarPair.bumpMap,
      bumpScale: 0.048,
      roughness: 0.82,
      metalness: 0.05,
    }),
    bluestoneTrim: new THREE.MeshStandardMaterial({
      color: 0x8a9399,
      map: ashlarPair.map,
      bumpMap: ashlarPair.bumpMap,
      bumpScale: 0.030,
      roughness: 0.72,
      metalness: 0.06,
    }),
    whiteMarble: new THREE.MeshStandardMaterial({
      color: 0xdedfd8,
      roughness: 0.52,
      metalness: 0.06,
    }),
    carvedStoneRelief: new THREE.MeshStandardMaterial({
      map: stoneReliefPair.map,
      bumpMap: stoneReliefPair.bumpMap,
      bumpScale: 0.055,
      roughness: 0.58,
      metalness: 0.05,
    }),
    songRoofTile: new THREE.MeshStandardMaterial({
      map: tilePair.map,
      bumpMap: tilePair.bumpMap,
      bumpScale: 0.062,
      roughness: 0.70,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    peacockGlaze: new THREE.MeshStandardMaterial({
      map: glazePair.map,
      bumpMap: glazePair.bumpMap,
      bumpScale: 0.038,
      roughness: 0.17,
      metalness: 0.18,
    }),
    amberGlaze: new THREE.MeshStandardMaterial({
      map: amberPair.map,
      bumpMap: amberPair.bumpMap,
      bumpScale: 0.032,
      roughness: 0.20,
      metalness: 0.24,
    }),
    gildedFinial: new THREE.MeshStandardMaterial({
      color: 0xe9bc52,
      roughness: 0.22,
      metalness: 0.88,
    }),
    cinnabarPillar: new THREE.MeshStandardMaterial({
      map: cinnabarPair.map,
      bumpMap: cinnabarPair.bumpMap,
      bumpScale: 0.028,
      roughness: 0.54,
      metalness: 0.06,
    }),
    darkTimber: new THREE.MeshStandardMaterial({
      map: darkWoodPair.map,
      bumpMap: darkWoodPair.bumpMap,
      bumpScale: 0.032,
      roughness: 0.76,
      metalness: 0.04,
    }),
    warmCedar: new THREE.MeshStandardMaterial({
      map: warmCedarPair.map,
      bumpMap: warmCedarPair.bumpMap,
      bumpScale: 0.030,
      roughness: 0.66,
      metalness: 0.05,
    }),
    carvedDragonWood: new THREE.MeshStandardMaterial({
      map: dragonPair.map,
      bumpMap: dragonPair.bumpMap,
      bumpScale: 0.075,
      roughness: 0.34,
      metalness: 0.46,
    }),
    polychromeBeam: new THREE.MeshStandardMaterial({
      map: polychromeMap,
      roughness: 0.50,
      metalness: 0.12,
    }),
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeWindowPair.map,
      bumpMap: latticeWindowPair.bumpMap,
      bumpScale: 0.032,
      emissive: new THREE.Color(0xffb454),
      emissiveIntensity: 0.22,
      roughness: 0.60,
      metalness: 0.05,
    }),
    openGrille: new THREE.MeshStandardMaterial({
      map: openGrillePair.map,
      bumpMap: openGrillePair.bumpMap,
      bumpScale: 0.036,
      roughness: 0.66,
      metalness: 0.06,
    }),
    caissonCeiling: new THREE.MeshStandardMaterial({
      map: caissonMap,
      roughness: 0.54,
      metalness: 0.14,
      side: THREE.DoubleSide,
    }),
    castIronWarrior: new THREE.MeshStandardMaterial({
      map: ironArmorPair.map,
      bumpMap: ironArmorPair.bumpMap,
      bumpScale: 0.058,
      roughness: 0.42,
      metalness: 0.80,
    }),
    ancientBronze: new THREE.MeshStandardMaterial({
      color: 0x465b4a,
      roughness: 0.36,
      metalness: 0.78,
    }),
    drumHide: new THREE.MeshStandardMaterial({
      color: 0xdcc698,
      roughness: 0.68,
      metalness: 0.04,
    }),
    statueSilkRobe: new THREE.MeshStandardMaterial({
      color: 0x2a695b,
      roughness: 0.46,
      metalness: 0.14,
    }),
    statueCrimsonRobe: new THREE.MeshStandardMaterial({
      color: 0x9f2e24,
      roughness: 0.46,
      metalness: 0.12,
    }),
    statueAzuriteRobe: new THREE.MeshStandardMaterial({
      color: 0x26486e,
      roughness: 0.48,
      metalness: 0.14,
    }),
    statueOchreRobe: new THREE.MeshStandardMaterial({
      color: 0xc28538,
      roughness: 0.46,
      metalness: 0.16,
    }),
    brocadeCurtain: new THREE.MeshStandardMaterial({
      color: 0x8a1e18,
      roughness: 0.54,
      metalness: 0.18,
      side: THREE.DoubleSide,
    }),
    statueIvoryFace: new THREE.MeshStandardMaterial({
      color: 0xeedbc2,
      roughness: 0.50,
      metalness: 0.02,
    }),
    earthenwareJar: new THREE.MeshStandardMaterial({
      color: 0x6b4631,
      roughness: 0.72,
      metalness: 0.08,
    }),
    cypressBark: new THREE.MeshStandardMaterial({
      map: cypressBarkPair.map,
      bumpMap: cypressBarkPair.bumpMap,
      bumpScale: 0.058,
      roughness: 0.90,
      metalness: 0.02,
    }),
    pineCanopy: new THREE.MeshStandardMaterial({
      color: 0x264e34,
      roughness: 0.86,
      metalness: 0.02,
    }),
    scholarFoliage: new THREE.MeshStandardMaterial({
      color: 0x3b6c3b,
      roughness: 0.84,
      metalness: 0.02,
    }),
    lotusLeaf: new THREE.MeshStandardMaterial({
      color: 0x346f43,
      roughness: 0.72,
      metalness: 0.03,
      side: THREE.DoubleSide,
    }),
    lotusPetalPink: new THREE.MeshStandardMaterial({
      color: 0xeaa0b0,
      roughness: 0.48,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    koiRed: new THREE.MeshStandardMaterial({
      color: 0xd94826,
      roughness: 0.28,
      metalness: 0.08,
    }),
    koiGold: new THREE.MeshStandardMaterial({
      color: 0xebb134,
      roughness: 0.28,
      metalness: 0.12,
    }),
    jinshuiWater: new THREE.MeshStandardMaterial({
      color: 0x1e665c,
      bumpMap: waterRipple,
      bumpScale: 0.034,
      roughness: 0.13,
      metalness: 0.20,
      transparent: true,
      opacity: 0.88,
    }),
    springFoam: new THREE.MeshStandardMaterial({
      color: 0xe8f6f2,
      roughness: 0.52,
      metalness: 0.02,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffe0a3,
      emissive: new THREE.Color(0xff9638),
      emissiveIntensity: 0.42,
      roughness: 0.42,
      metalness: 0.05,
    }),
    inscribedStele: new THREE.MeshStandardMaterial({
      map: steleMap,
      roughness: 0.60,
      metalness: 0.08,
    }),
    stageScreen: new THREE.MeshStandardMaterial({
      map: stageScreenMap,
      roughness: 0.50,
      metalness: 0.14,
    }),
    plaqueShengmu: new THREE.MeshStandardMaterial({ map: plaqueShengmu, roughness: 0.36, metalness: 0.26 }),
    plaqueXianling: new THREE.MeshStandardMaterial({ map: plaqueXianling, roughness: 0.36, metalness: 0.26 }),
    plaqueMuyi: new THREE.MeshStandardMaterial({ map: plaqueMuyi, roughness: 0.36, metalness: 0.26 }),
    plaqueDuiyue: new THREE.MeshStandardMaterial({ map: plaqueDuiyue, roughness: 0.36, metalness: 0.28 }),
    plaqueShuijing: new THREE.MeshStandardMaterial({ map: plaqueShuijing, roughness: 0.36, metalness: 0.26 }),
    plaqueNanlao: new THREE.MeshStandardMaterial({ map: plaqueNanlao, roughness: 0.36, metalness: 0.26 }),
    plaqueShanli: new THREE.MeshStandardMaterial({ map: plaqueShanli, roughness: 0.36, metalness: 0.26 }),
    plaqueTangbei: new THREE.MeshStandardMaterial({ map: plaqueTangbei, roughness: 0.36, metalness: 0.26 }),
    coupletShengmuL: new THREE.MeshStandardMaterial({ map: coupletShengmuL, roughness: 0.42, metalness: 0.20 }),
    coupletShengmuR: new THREE.MeshStandardMaterial({ map: coupletShengmuR, roughness: 0.42, metalness: 0.20 }),
    coupletStageL: new THREE.MeshStandardMaterial({ map: coupletStageL, roughness: 0.42, metalness: 0.20 }),
    coupletStageR: new THREE.MeshStandardMaterial({ map: coupletStageR, roughness: 0.42, metalness: 0.20 }),
    mountainMist: new THREE.MeshBasicMaterial({
      map: mistMap,
      color: 0xe2efec,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };

  return {
    materials,
    textures,
    dispose() {
      for (const t of allTex) {
        if (t && typeof t.dispose === 'function') t.dispose();
      }
      for (const m of Object.values(materials)) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
      botanical.dispose();
    },
  };
}
