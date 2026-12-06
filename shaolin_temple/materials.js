/**
 * Dengfeng Shaolin Temple & Pagoda Forest (`河南登封 · 嵩山少林寺常住院与少林塔林 · 中原流派`)
 * High-Craft 1024px Museum-Realism Procedural Canvas PBR Materials Library
 *
 * Tactile Zhongyuan Craftsmanship:
 *   - `MeshPhysicalMaterial` ceramic clearcoat on `中原青灰琉璃瓦绿剪边` & `黄绿琉璃剪边` roofs
 *   - 1024px weathered Songshan grey-clay `青灰布瓦` for Bell/Drum Towers & meditation cloisters
 *   - 1024px Songshan layered quartzite cliff rock & mountain earth terrain (zero flat plastic green!)
 *   - 1024px weathered Zhongyuan blue-grey kiln brick (Pagoda Forest stupas & monastery plinths)
 *   - 1024px weathered cinnabar monastery walls, carved Tang-Qing stone steles & Shaolin gold-leaf plaques
 *   - Autumn Golden Ginkgo foliage material + Shared Zero-Sphere Botanical Library (`../shared_assets/botanical_kit.js`)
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

function makeTex(THREE, canvas, renderer, { repeat = [1, 1], srgb = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) tex.repeat.set(repeat[0], repeat[1]);
  if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 1. ZHONGYUAN GLAZED GREY-GREEN & IMPERIAL GREEN-GOLD ROOF TILES (1024px)
// ============================================================================
function buildZhongyuanRoofSet(THREE, renderer, { trimMode = 'green', borderRatio = 0.22 } = {}) {
  const S = trimMode === 'imperial' ? 1024 : 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');

  if (c && b && r) {
    const cols = trimMode === 'imperial' ? 24 : 18;
    const rows = trimMode === 'imperial' ? 14 : 11;
    const colW = S / cols;
    const rowH = S / rows;
    const borderStartY = trimMode === 'plain' ? S : S * (1 - borderRatio);

    c.fillStyle = '#3f454a';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#787878';
    b.fillRect(0, 0, S, S);
    r.fillStyle = trimMode === 'plain' ? '#b8b8b8' : '#8a8a8a';
    r.fillRect(0, 0, S, borderStartY);
    if (borderStartY < S) {
      r.fillStyle = '#484848';
      r.fillRect(0, borderStartY, S, S - borderStartY);
    }

    for (let i = 0; i < cols; i++) {
      const x = i * colW;
      // Main slope: deep historic Zhongyuan charcoal-blue cylindrical tiles (`青灰筒瓦`)
      const gMain = c.createLinearGradient(x, 0, x + colW, 0);
      gMain.addColorStop(0.0, '#1f2428');
      gMain.addColorStop(0.18, '#3f464c');
      gMain.addColorStop(0.48, '#5f686f');
      gMain.addColorStop(0.78, '#3d4349');
      gMain.addColorStop(1.0, '#1b1f23');
      c.fillStyle = gMain;
      c.fillRect(x, 0, colW, borderStartY);

      // Glazed emerald-green or imperial yellow-and-green border (`绿剪边 / 黄绿琉璃剪边`)
      if (borderStartY < S) {
        const gTrim = c.createLinearGradient(x, 0, x + colW, 0);
        if (trimMode === 'imperial') {
          // Royal Song-Ming green glaze with warm ochre inner band
          gTrim.addColorStop(0.0, '#0c301f');
          gTrim.addColorStop(0.20, '#195a3b');
          gTrim.addColorStop(0.50, '#2e8459');
          gTrim.addColorStop(0.80, '#185437');
          gTrim.addColorStop(1.0, '#0a291a');
        } else {
          gTrim.addColorStop(0.0, '#123626');
          gTrim.addColorStop(0.22, '#20583e');
          gTrim.addColorStop(0.50, '#327856');
          gTrim.addColorStop(0.80, '#1d5038');
          gTrim.addColorStop(1.0, '#102e20');
        }
        c.fillStyle = gTrim;
        c.fillRect(x, borderStartY, colW, S - borderStartY);
      }

      const bg = b.createLinearGradient(x, 0, x + colW, 0);
      bg.addColorStop(0.0, '#101010');
      bg.addColorStop(0.22, '#8c8c8c');
      bg.addColorStop(0.50, '#ffffff');
      bg.addColorStop(0.78, '#8c8c8c');
      bg.addColorStop(1.0, '#101010');
      b.fillStyle = bg;
      b.fillRect(x, 0, colW, S);

      const rg = r.createLinearGradient(x, 0, x + colW, 0);
      const hi = trimMode === 'plain' ? '#929292' : '#646464';
      const lo = trimMode === 'plain' ? '#d4d4d4' : '#aeaeae';
      rg.addColorStop(0.0, lo);
      rg.addColorStop(0.48, hi);
      rg.addColorStop(1.0, lo);
      r.fillStyle = rg;
      r.fillRect(x, 0, colW, borderStartY);
    }

    // Imperial gold-yellow glazed accent band right above the emerald trim on Daxiong Hall!
    if (trimMode === 'imperial') {
      const bandH = S * 0.085;
      const bandY = borderStartY - bandH;
      for (let i = 0; i < cols; i++) {
        const x = i * colW;
        const gy = c.createLinearGradient(x, 0, x + colW, 0);
        gy.addColorStop(0.0, '#5a3b0c');
        gy.addColorStop(0.20, '#b37a1b');
        gy.addColorStop(0.50, '#e8b642');
        gy.addColorStop(0.80, '#ab7318');
        gy.addColorStop(1.0, '#52340a');
        c.fillStyle = gy;
        c.fillRect(x, bandY, colW, bandH);
      }
      r.fillStyle = '#404040';
      r.fillRect(0, bandY, S, bandH);
    }

    // Horizontal overlapping tile courses + weathered lichen/moss patina
    for (let j = 0; j < rows; j++) {
      const y = j * rowH;
      for (let i = 0; i < cols; i++) {
        const v = hash2(i * 4.7, j * 6.3);
        if (v > 0.72) {
          c.fillStyle = 'rgba(20, 24, 22, 0.16)';
          c.fillRect(i * colW + 2, y + 3, colW - 4, rowH - 5);
        } else if (v < 0.18 && y < borderStartY) {
          c.fillStyle = 'rgba(124, 134, 118, 0.10)';
          c.fillRect(i * colW + 2, y + 3, colW - 4, rowH - 5);
        }
      }
      c.fillStyle = 'rgba(12, 16, 18, 0.44)';
      c.fillRect(0, y, S, 3.5);
      b.fillStyle = '#141414';
      b.fillRect(0, y, S, 3.5);
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { clamp: true, srgb: false }),
  };
}

// ============================================================================
// 2. WEATHERED SONGSHAN QUARTZITE CLIFF ROCK & MOUNTAIN EARTH TERRAIN (1024px)
// ============================================================================
function buildSongshanCliffSet(THREE, renderer) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    // Authentic Mount Songshan layered grey-ochre quartzite rock with pine-moss crevices
    c.fillStyle = '#626358';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#7c7c7c';
    b.fillRect(0, 0, S, S);

    // Steep diagonal geological strata of Shaoshi Peak (`少室山石英砂岩层理`)
    for (let k = 0; k < 56; k++) {
      const y0 = (k / 56) * S;
      const v = hash2(k, 3.7);
      const tone = Math.round(78 + v * 46);
      const warm = Math.round((hash2(k, 8.2) - 0.45) * 24);
      c.strokeStyle = `rgba(${tone + warm}, ${tone + Math.round(warm * 0.5)}, ${tone - 8}, 0.52)`;
      c.lineWidth = 10 + v * 22;
      c.beginPath();
      c.moveTo(0, y0);
      for (let x = 0; x <= S; x += 64) {
        c.lineTo(x, y0 + Math.sin(x * 0.012 + k * 0.6) * 26 - x * 0.14);
      }
      c.stroke();

      b.strokeStyle = v > 0.5 ? '#c4c4c4' : '#3a3a3a';
      b.lineWidth = 8 + v * 16;
      b.stroke();
    }

    // Alpine moss, pine needle patches & fractured granite shadows
    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 2.9) * S;
      const y = hash2(i, 6.4) * S;
      const rad = 14 + hash2(i, 4.1) * 44;
      const g = c.createRadialGradient(x, y, 2, x, y, rad);
      if (i % 3 === 0) {
        g.addColorStop(0.0, 'rgba(64, 82, 52, 0.34)');
        g.addColorStop(1.0, 'rgba(64, 82, 52, 0.0)');
      } else if (i % 3 === 1) {
        g.addColorStop(0.0, 'rgba(136, 124, 102, 0.24)');
        g.addColorStop(1.0, 'rgba(136, 124, 102, 0.0)');
      } else {
        g.addColorStop(0.0, 'rgba(38, 40, 36, 0.28)');
        g.addColorStop(1.0, 'rgba(38, 40, 36, 0.0)');
      }
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat: [6, 3], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [6, 3], srgb: false }),
  };
}

function buildSongshanMeadowSet(THREE, renderer) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    // Organic Zhongyuan mountain meadow: warm soil, olive grass, fallen ginkgo leaves & stone dust
    c.fillStyle = '#5f654a';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#7e7e7e';
    b.fillRect(0, 0, S, S);

    for (let i = 0; i < 850; i++) {
      const x = hash2(i, 1.9) * S;
      const y = hash2(i, 7.3) * S;
      const rad = 16 + hash2(i, 4.7) * 52;
      const kind = i % 4;
      const g = c.createRadialGradient(x, y, 2, x, y, rad);
      if (kind === 0) {
        g.addColorStop(0.0, 'rgba(72, 86, 52, 0.28)');
        g.addColorStop(1.0, 'rgba(72, 86, 52, 0.0)');
      } else if (kind === 1) {
        g.addColorStop(0.0, 'rgba(128, 114, 86, 0.24)');
        g.addColorStop(1.0, 'rgba(128, 114, 86, 0.0)');
      } else if (kind === 2) {
        g.addColorStop(0.0, 'rgba(92, 92, 68, 0.22)');
        g.addColorStop(1.0, 'rgba(92, 92, 68, 0.0)');
      } else {
        g.addColorStop(0.0, 'rgba(166, 134, 58, 0.14)');
        g.addColorStop(1.0, 'rgba(166, 134, 58, 0.0)');
      }
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();

      b.fillStyle = kind % 2 === 0 ? 'rgba(166,166,166,0.16)' : 'rgba(90,90,90,0.16)';
      b.beginPath();
      b.arc(x, y, rad * 0.6, 0, Math.PI * 2);
      b.fill();
    }
    for (let i = 0; i < 2000; i++) {
      const x = hash2(i, 11.3) * S;
      const y = hash2(i, 16.9) * S;
      c.fillStyle = i % 3 === 0 ? 'rgba(156, 142, 108, 0.16)' : 'rgba(48, 56, 38, 0.18)';
      c.fillRect(x, y, 3, 5);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat: [18, 18], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [18, 18], srgb: false }),
  };
}

// ============================================================================
// 3. ZHONGYUAN ANCIENT KILN BRICK (PAGODA FOREST), FLAGSTONES, MARBLE & PLASTER
// ============================================================================
function buildAncientBrickSet(THREE, renderer, { warm = false, repeat = [3, 3] } = {}) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');
  if (c && b && r) {
    c.fillStyle = warm ? '#786250' : '#565a5e';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#303030';
    b.fillRect(0, 0, S, S);
    r.fillStyle = '#d4d4d4';
    r.fillRect(0, 0, S, S);

    const rows = 26;
    const cols = 12;
    const rh = S / rows;
    const cw = S / cols;
    for (let row = 0; row < rows; row++) {
      const off = (row % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + off;
        const y = row * rh;
        const v = hash2(row * 5.7, col * 7.3);
        const v2 = hash2(row * 13.1, col * 4.3);
        if (warm) {
          // Tang-Song ochre-terracotta weathered stupa brick (`唐宋古塔褐青砖`)
          const rv = Math.round(108 + v * 38);
          const gv = Math.round(88 + v * 30);
          const bv = Math.round(72 + v * 24);
          c.fillStyle = `rgb(${rv}, ${gv}, ${bv})`;
        } else {
          // Ming-Qing Zhongyuan weathered blue-grey kiln brick (`中原水磨青砖`)
          const base = Math.round(74 + v * 34);
          const wShift = Math.round((v2 - 0.5) * 14);
          c.fillStyle = `rgb(${base + wShift}, ${base + 2}, ${base + 5})`;
        }
        c.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

        const bh = 124 + Math.round(v * 58);
        b.fillStyle = `rgb(${bh}, ${bh}, ${bh})`;
        b.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

        const rg = 196 + Math.round(v2 * 44);
        r.fillStyle = `rgb(${rg}, ${rg}, ${rg})`;
        r.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
      }
      c.fillStyle = 'rgba(176, 170, 158, 0.24)';
      c.fillRect(0, row * rh, S, 2.5);
      b.fillStyle = '#1a1a1a';
      b.fillRect(0, row * rh, S, 3.0);
    }

    // Rainwater & lichen age patina
    const topGrad = c.createLinearGradient(0, 0, 0, S * 0.28);
    topGrad.addColorStop(0.0, 'rgba(26, 28, 26, 0.36)');
    topGrad.addColorStop(1.0, 'rgba(26, 28, 26, 0.0)');
    c.fillStyle = topGrad;
    c.fillRect(0, 0, S, S * 0.28);
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, srgb: false }),
  };
}

function buildFlagstoneSet(THREE, renderer, { repeat = [12, 22], warm = false } = {}) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');
  if (c && b && r) {
    c.fillStyle = warm ? '#a29886' : '#7a7b75';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#3c3c3c';
    b.fillRect(0, 0, S, S);
    r.fillStyle = '#c8c8c8';
    r.fillRect(0, 0, S, S);

    const rows = 10;
    const cols = 8;
    const rh = S / rows;
    const cw = S / cols;
    for (let i = 0; i < rows; i++) {
      const off = (i % 2) * cw * 0.5;
      for (let j = -1; j <= cols; j++) {
        const x = j * cw + off;
        const y = i * rh;
        const v = hash2(i * 4.1, j * 7.9);
        const v2 = hash2(i * 11.7, j * 5.3);
        const base = warm ? 152 : 112;
        const s = Math.round(base + v * 28);
        const wOff = Math.round((v2 - 0.5) * 14);
        c.fillStyle = `rgb(${s + wOff}, ${s - 1 + Math.round(wOff * 0.5)}, ${s - 6})`;
        c.fillRect(x + 3.5, y + 3.5, cw - 7, rh - 7);

        const bh = 136 + Math.round(v * 34);
        b.fillStyle = `rgb(${bh}, ${bh}, ${bh})`;
        b.fillRect(x + 3.5, y + 3.5, cw - 7, rh - 7);

        const rg = 182 + Math.round(v2 * 48);
        r.fillStyle = `rgb(${rg}, ${rg}, ${rg})`;
        r.fillRect(x + 3.5, y + 3.5, cw - 7, rh - 7);
      }
      c.fillStyle = 'rgba(54, 58, 48, 0.54)';
      c.fillRect(0, i * rh, S, 3.5);
      b.fillStyle = '#202020';
      b.fillRect(0, i * rh, S, 4);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, srgb: false }),
  };
}

function buildCrimsonPlasterSet(THREE, renderer, { repeat = [6, 1] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    const g = c.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0.0, '#6a2018');
    g.addColorStop(0.16, '#842b21');
    g.addColorStop(0.76, '#75241b');
    g.addColorStop(1.0, '#4e1913');
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, S, S);

    for (let i = 0; i < 580; i++) {
      const x = hash2(i, 3.3) * S;
      const y = hash2(i, 8.9) * S;
      const w = 14 + hash2(i, 5.1) * 32;
      const h = 8 + hash2(i, 2.7) * 18;
      c.fillStyle = i % 3 === 0 ? 'rgba(162, 68, 50, 0.08)' : 'rgba(42, 12, 8, 0.09)';
      c.fillRect(x, y, w, h);
      b.fillStyle = i % 2 === 0 ? '#929292' : '#6e6e6e';
      b.fillRect(x, y, w * 0.7, h * 0.7);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
  };
}

function buildCarvedStoneSet(THREE, renderer, { repeat = [4, 2] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    c.fillStyle = '#d8d2c5';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, S, S);
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = i % 2 === 0 ? 'rgba(132, 124, 112, 0.24)' : 'rgba(246, 242, 232, 0.22)';
      c.lineWidth = 1.5 + hash2(i, 3.1) * 3.5;
      c.beginPath();
      const y0 = hash2(i, 1.9) * S;
      c.moveTo(0, y0);
      for (let x = 0; x <= S; x += 36) {
        c.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 16);
      }
      c.stroke();
    }
    for (let row = 0; row < 6; row++) {
      const y = (row * S) / 6;
      c.fillStyle = 'rgba(92, 86, 78, 0.28)';
      c.fillRect(0, y, S, 2.5);
      b.fillStyle = '#424242';
      b.fillRect(0, y, S, 3);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
  };
}

function buildSteleInscriptionSet(THREE, renderer) {
  const W = 256;
  const H = 512;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    c.fillStyle = '#5d5f5c';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#828282';
    b.fillRect(0, 0, W, H);

    // Carved border frame (`石碑线刻花边`)
    c.strokeStyle = '#8f918a';
    c.lineWidth = 10;
    c.strokeRect(14, 14, W - 28, H - 28);
    b.strokeStyle = '#d4d4d4';
    b.lineWidth = 10;
    b.strokeRect(14, 14, W - 28, H - 28);

    // Engraved vertical Chinese calligraphy columns (`古碑楷书竖刻`)
    for (let col = 0; col < 9; col++) {
      const x = 36 + col * 23;
      for (let row = 0; row < 24; row++) {
        const y = 44 + row * 17.5;
        if (hash2(col, row) > 0.14) {
          c.fillStyle = 'rgba(202, 198, 186, 0.42)';
          c.fillRect(x, y, 11, 11);
          b.fillStyle = '#363636';
          b.fillRect(x, y, 11, 11);
        }
      }
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

function buildZhongyuanFriezeTex(THREE, renderer) {
  const W = 1024;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#133a54';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#195442';
    ctx.fillRect(0, 42, W, H - 84);
    ctx.fillStyle = '#d4a63a';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, 36, W, 8);
    ctx.fillRect(0, H - 44, W, 8);
    ctx.fillRect(0, H - 14, W, 14);

    // Song-Ming `旋子彩画` lotus-whorl floral medallions
    for (let i = 0; i < 4; i++) {
      const bx = i * 256;
      ctx.fillStyle = '#102e48';
      ctx.fillRect(bx + 18, 54, 220, H - 108);
      ctx.strokeStyle = '#dfb548';
      ctx.lineWidth = 6;
      ctx.strokeRect(bx + 20, 56, 216, H - 112);

      for (const cx of [bx + 74, bx + 128, bx + 182]) {
        ctx.strokeStyle = '#f2cc64';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, H * 0.5, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#d4462c';
        ctx.beginPath();
        ctx.arc(cx, H * 0.5, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return makeTex(THREE, c, renderer, { repeat: [2, 1], srgb: true });
}

function buildLatticeDoorSet(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const ctx = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (ctx && b) {
    const pg = ctx.createLinearGradient(0, 0, 0, S * 0.68);
    pg.addColorStop(0.0, '#cbb78e');
    pg.addColorStop(0.5, '#ddcda6');
    pg.addColorStop(1.0, '#c2aa7e');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 0, S, S * 0.68);
    b.fillStyle = '#404040';
    b.fillRect(0, 0, S, S * 0.68);

    ctx.fillStyle = '#5c1814';
    ctx.fillRect(0, S * 0.68, S, S * 0.32);
    b.fillStyle = '#787878';
    b.fillRect(0, S * 0.68, S, S * 0.32);

    const step = 64;
    for (const [dr, col, lw] of [
      [ctx, '#631a15', 6],
      [b, '#dcdcdc', 6],
    ]) {
      dr.strokeStyle = col;
      dr.lineWidth = lw;
      dr.strokeRect(8, 8, S - 16, S - 16);
      for (let x = 0; x <= S; x += step) {
        dr.beginPath();
        dr.moveTo(x, 0);
        dr.lineTo(x, S * 0.68);
        dr.stroke();
      }
      for (let y = 0; y <= S * 0.68; y += step) {
        dr.beginPath();
        dr.moveTo(0, y);
        dr.lineTo(S, y);
        dr.stroke();
      }
    }
    ctx.strokeStyle = '#caa03d';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, S * 0.73, S - 64, S * 0.21);
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

function buildPlaqueTex(
  THREE,
  renderer,
  text,
  { bgHex = '#0c1622', borderHex = '#e0b644', textHex = '#fce27c', w = 512, h = 220 } = {}
) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#8b6416';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Imperial crimson seal stamp (`康熙御笔之宝` red chop) at center-top
    ctx.fillStyle = '#b4221a';
    ctx.fillRect(w * 0.5 - 16, 26, 32, 32);

    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = Array.from(text);
    const fontSize = Math.floor(Math.min(h * 0.50, ((w - 84) / Math.max(1, chars.length)) * 0.88));
    ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
    const stepX = (w - 84) / Math.max(1, chars.length);
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 42 + stepX * (idx + 0.5), h * 0.56);
    });
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

/**
 * 512px Autumn Golden Ginkgo Fan-Leaf Cluster Texture (`千年古银杏金叶`, alphaCutout!)
 * Paired with `shared_assets/botanical_kit.js` zero-sphere branching skeletons!
 */
function buildGoldenGinkgoLeafTex(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < 62; i++) {
      const a = hash2(i, 1.3) * Math.PI * 2;
      const dist = Math.sqrt(hash2(i, 2.7)) * (S * 0.36);
      const x = S * 0.5 + Math.cos(a) * dist;
      const y = S * 0.5 + Math.sin(a) * dist;
      const rot = a + (hash2(i, 4.9) - 0.5) * 1.4;
      const sz = 24 + hash2(i, 6.1) * 24;
      const tone = hash2(i, 8.7);
      const col =
        tone > 0.66 ? '#f0be38' : tone > 0.33 ? '#dca122' : '#c68818';

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      // Iconic fan-shaped ginkgo biloba leaf silhouette!
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, sz * 0.4);
      ctx.quadraticCurveTo(-sz * 0.85, -sz * 0.15, -sz * 0.45, -sz * 0.72);
      ctx.lineTo(0, -sz * 0.42);
      ctx.lineTo(sz * 0.45, -sz * 0.72);
      ctx.quadraticCurveTo(sz * 0.85, -sz * 0.15, 0, sz * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 82, 12, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

/**
 * Carved Song-Ming Stone Danbi Ramp Relief (`云龙莲纹丹陛御路石 · 512px Relief + Bump`)
 */
function buildDanbiReliefSet(THREE, renderer) {
  const W = 512;
  const H = 768;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    c.fillStyle = '#cfc8ba';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#585858';
    b.fillRect(0, 0, W, H);

    // Ornate carved frame border (`卷草花边`)
    for (const [ctx, col, w] of [
      [c, '#b3ab9c', 26],
      [c, '#ebe5d8', 10],
      [b, '#d6d6d6', 22],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.strokeRect(24, 24, W - 48, H - 48);
    }

    // Layered surging mountain-wave & auspicious cloud scrolls (`海水江崖与祥云`)
    for (let row = 0; row < 5; row++) {
      const cy = 120 + row * 128;
      for (let k = 0; k < 5; k++) {
        const cx = 86 + k * 85;
        for (const [ctx, col, lw] of [
          [c, '#9a9284', 8],
          [c, '#efeae0', 4],
          [b, '#e6e6e6', 8],
        ]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, Math.PI * 0.15, Math.PI * 1.35);
          ctx.stroke();
        }
      }
    }

    // Central carved Buddha-lotus & sinuous dragon medallion (`中轴祥龙宝莲浮雕`)
    for (const [ctx, fill, stroke] of [
      [c, '#dfd8ca', '#8f8778'],
      [b, '#f0f0f0', '#2b2b2b'],
    ]) {
      ctx.save();
      ctx.translate(W * 0.5, H * 0.46);
      for (let p = 0; p < 12; p++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, -110, 32, 86, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

/**
 * Carved Stone Balustrade Spandrel Relief (`白石海棠池雕花栏板`)
 */
function buildBalustradePanelSet(THREE, renderer) {
  const W = 512;
  const H = 256;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    c.fillStyle = '#dad4c8';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#888888';
    b.fillRect(0, 0, W, H);

    // Outer recessed panel frames (`海棠池线刻`)
    for (let i = 0; i < 2; i++) {
      const bx = 18 + i * 246;
      c.fillStyle = '#c5beb0';
      c.fillRect(bx, 22, 228, H - 44);
      c.strokeStyle = '#efeae0';
      c.lineWidth = 8;
      c.strokeRect(bx + 10, 32, 208, H - 64);

      b.fillStyle = '#484848';
      b.fillRect(bx, 22, 228, H - 44);
      b.strokeStyle = '#e4e4e4';
      b.lineWidth = 8;
      b.strokeRect(bx + 10, 32, 208, H - 64);

      // Central lotus-cloud carved boss
      c.strokeStyle = '#999184';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(bx + 114, H * 0.5, 42, 0, Math.PI * 2);
      c.stroke();
      b.strokeStyle = '#f2f2f2';
      b.lineWidth = 8;
      b.beginPath();
      b.arc(bx + 114, H * 0.5, 42, 0, Math.PI * 2);
      b.stroke();
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat: [2, 1], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [2, 1], srgb: false }),
  };
}

/**
 * Golden Fallen Ginkgo Leaf Ground Carpet (`树下满地金杏落叶 · Alpha-Cutout`)
 */
function buildFallenGinkgoCarpetTex(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < 340; i++) {
      const a = hash2(i, 2.3) * Math.PI * 2;
      const dist = Math.pow(hash2(i, 7.1), 0.72) * (S * 0.45);
      const x = S * 0.5 + Math.cos(a) * dist;
      const y = S * 0.5 + Math.sin(a) * dist;
      const rot = hash2(i, 4.7) * Math.PI * 2;
      const sz = 7 + hash2(i, 9.1) * 9;
      const tone = hash2(i, 5.9);
      const col = tone > 0.65 ? '#f0be38' : tone > 0.30 ? '#d89b20' : '#b87a16';

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, sz * 0.4);
      ctx.quadraticCurveTo(-sz * 0.85, -sz * 0.15, -sz * 0.42, -sz * 0.72);
      ctx.lineTo(0, -sz * 0.38);
      ctx.lineTo(sz * 0.42, -sz * 0.72);
      ctx.quadraticCurveTo(sz * 0.85, -sz * 0.15, 0, sz * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

/**
 * Carved Brick False Lattice Window for Pagoda Forest Stupas (`唐宋砖雕直棂假窗`)
 */
function buildStupaFalseWindowSet(THREE, renderer) {
  const W = 256;
  const H = 384;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    c.fillStyle = '#5c4c40';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#404040';
    b.fillRect(0, 0, W, H);

    // Carved outer window frame
    c.strokeStyle = '#9c8a78';
    c.lineWidth = 22;
    c.strokeRect(18, 18, W - 36, H - 36);
    b.strokeStyle = '#e0e0e0';
    b.lineWidth = 22;
    b.strokeRect(18, 18, W - 36, H - 36);

    // Recessed vertical Mullions (`直棂格条`)
    for (let x = 52; x <= W - 52; x += 30) {
      c.fillStyle = '#8b7968';
      c.fillRect(x - 5, 32, 10, H - 64);
      b.fillStyle = '#c8c8c8';
      b.fillRect(x - 5, 32, 10, H - 64);
    }
    c.fillStyle = '#8b7968';
    c.fillRect(30, H * 0.5 - 8, W - 60, 16);
    b.fillStyle = '#d4d4d4';
    b.fillRect(30, H * 0.5 - 8, W - 60, 16);
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

// ============================================================================
// MAIN MATERIAL BANK EXPORT
// ============================================================================
export function createShaolinMaterials(THREE, renderer) {
  const bot = createSharedBotanicalMaterials(THREE, renderer);

  const imperialRoof = buildZhongyuanRoofSet(THREE, renderer, { trimMode: 'imperial', borderRatio: 0.20 });
  const greenTrimRoof = buildZhongyuanRoofSet(THREE, renderer, { trimMode: 'green', borderRatio: 0.22 });
  const plainGreyRoof = buildZhongyuanRoofSet(THREE, renderer, { trimMode: 'plain', borderRatio: 0.0 });
  const cliffSet = buildSongshanCliffSet(THREE, renderer);
  const meadowSet = buildSongshanMeadowSet(THREE, renderer);
  const greyBrick = buildAncientBrickSet(THREE, renderer, { warm: false, repeat: [3, 3] });
  const stupaWarmBrick = buildAncientBrickSet(THREE, renderer, { warm: true, repeat: [2, 3] });
  const courtyardStone = buildFlagstoneSet(THREE, renderer, { repeat: [14, 22], warm: false });
  const axialStone = buildFlagstoneSet(THREE, renderer, { repeat: [3, 18], warm: true });
  const crimsonPlaster = buildCrimsonPlasterSet(THREE, renderer, { repeat: [6, 1] });
  const carvedStone = buildCarvedStoneSet(THREE, renderer, { repeat: [4, 2] });
  const steleSet = buildSteleInscriptionSet(THREE, renderer);
  const friezeTex = buildZhongyuanFriezeTex(THREE, renderer);
  const latticeSet = buildLatticeDoorSet(THREE, renderer);
  const ginkgoLeafTex = buildGoldenGinkgoLeafTex(THREE, renderer);
  const danbiSet = buildDanbiReliefSet(THREE, renderer);
  const balPanelSet = buildBalustradePanelSet(THREE, renderer);
  const ginkgoCarpetTex = buildFallenGinkgoCarpetTex(THREE, renderer);
  const stupaWinSet = buildStupaFalseWindowSet(THREE, renderer);

  // Historic Shaolin Plaques (`康熙御笔「少林寺」`, `大雄宝殿`, `天王殿`, `藏经阁`, `祖源谛本`, `嵩少禅林`)
  const plaqueShaolin = buildPlaqueTex(THREE, renderer, '少林寺', { w: 460, h: 210 });
  const plaqueDaxiong = buildPlaqueTex(THREE, renderer, '大雄宝殿', { w: 540, h: 210 });
  const plaqueTianwang = buildPlaqueTex(THREE, renderer, '天王殿', { w: 460, h: 200 });
  const plaqueSutra = buildPlaqueTex(THREE, renderer, '藏经阁', { w: 460, h: 200 });
  const plaqueZuyuan = buildPlaqueTex(THREE, renderer, '祖源谛本', { bgHex: '#23282e', w: 480, h: 190 });
  const plaqueSongshao = buildPlaqueTex(THREE, renderer, '嵩少禅林', { bgHex: '#23282e', w: 480, h: 190 });
  const plaqueTalin = buildPlaqueTex(THREE, renderer, '少林塔林', { bgHex: '#1f2326', w: 460, h: 190 });

  const extraTextures = [
    imperialRoof.map,
    imperialRoof.bumpMap,
    imperialRoof.roughnessMap,
    greenTrimRoof.map,
    greenTrimRoof.bumpMap,
    greenTrimRoof.roughnessMap,
    plainGreyRoof.map,
    plainGreyRoof.bumpMap,
    plainGreyRoof.roughnessMap,
    cliffSet.map,
    cliffSet.bumpMap,
    meadowSet.map,
    meadowSet.bumpMap,
    greyBrick.map,
    greyBrick.bumpMap,
    greyBrick.roughnessMap,
    stupaWarmBrick.map,
    stupaWarmBrick.bumpMap,
    stupaWarmBrick.roughnessMap,
    courtyardStone.map,
    courtyardStone.bumpMap,
    courtyardStone.roughnessMap,
    axialStone.map,
    axialStone.bumpMap,
    axialStone.roughnessMap,
    crimsonPlaster.map,
    crimsonPlaster.bumpMap,
    carvedStone.map,
    carvedStone.bumpMap,
    steleSet.map,
    steleSet.bumpMap,
    friezeTex,
    latticeSet.map,
    latticeSet.bumpMap,
    ginkgoLeafTex,
    danbiSet.map,
    danbiSet.bumpMap,
    balPanelSet.map,
    balPanelSet.bumpMap,
    ginkgoCarpetTex,
    stupaWinSet.map,
    stupaWinSet.bumpMap,
    plaqueShaolin,
    plaqueDaxiong,
    plaqueTianwang,
    plaqueSutra,
    plaqueZuyuan,
    plaqueSongshao,
    plaqueTalin,
  ];

  const PhysicalOrStd = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;

  const materials = {
    ...bot.materials,

    // Zhongyuan Roof Materials (Physical clearcoat on glazed roofs!)
    imperialRoof: new PhysicalOrStd({
      map: imperialRoof.map,
      bumpMap: imperialRoof.bumpMap,
      bumpScale: 0.095,
      roughnessMap: imperialRoof.roughnessMap,
      roughness: 0.44,
      metalness: 0.10,
      clearcoat: 0.48,
      clearcoatRoughness: 0.26,
      side: THREE.DoubleSide,
    }),
    greenTrimRoof: new PhysicalOrStd({
      map: greenTrimRoof.map,
      bumpMap: greenTrimRoof.bumpMap,
      bumpScale: 0.088,
      roughnessMap: greenTrimRoof.roughnessMap,
      roughness: 0.56,
      metalness: 0.08,
      clearcoat: 0.32,
      clearcoatRoughness: 0.34,
      side: THREE.DoubleSide,
    }),
    plainGreyRoof: new THREE.MeshStandardMaterial({
      map: plainGreyRoof.map,
      bumpMap: plainGreyRoof.bumpMap,
      bumpScale: 0.082,
      roughnessMap: plainGreyRoof.roughnessMap,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    emeraldGlaze: new PhysicalOrStd({
      color: 0x1a5c3d,
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.58,
      clearcoatRoughness: 0.22,
    }),
    imperialYellowGlaze: new PhysicalOrStd({
      color: 0xd89d26,
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    }),
    greyTileRidge: new THREE.MeshStandardMaterial({
      color: 0x454a4f,
      roughness: 0.78,
      metalness: 0.05,
    }),

    // Metals & Stone
    gildedGold: new THREE.MeshStandardMaterial({
      color: 0xe2b644,
      roughness: 0.28,
      metalness: 0.84,
    }),
    ancientBronze: new THREE.MeshStandardMaterial({
      color: 0x4a4235,
      roughness: 0.42,
      metalness: 0.76,
    }),
    whiteMarble: new THREE.MeshStandardMaterial({
      map: carvedStone.map,
      bumpMap: carvedStone.bumpMap,
      bumpScale: 0.052,
      roughness: 0.72,
      metalness: 0.03,
    }),
    songshanLimestone: new THREE.MeshStandardMaterial({
      color: 0x949187,
      map: carvedStone.map,
      bumpMap: carvedStone.bumpMap,
      bumpScale: 0.064,
      roughness: 0.84,
      metalness: 0.02,
    }),
    steleStone: new THREE.MeshStandardMaterial({
      map: steleSet.map,
      bumpMap: steleSet.bumpMap,
      bumpScale: 0.072,
      roughness: 0.78,
      metalness: 0.03,
    }),
    greyBrick: new THREE.MeshStandardMaterial({
      map: greyBrick.map,
      bumpMap: greyBrick.bumpMap,
      bumpScale: 0.088,
      roughnessMap: greyBrick.roughnessMap,
      roughness: 0.90,
      metalness: 0.02,
    }),
    stupaWarmBrick: new THREE.MeshStandardMaterial({
      map: stupaWarmBrick.map,
      bumpMap: stupaWarmBrick.bumpMap,
      bumpScale: 0.092,
      roughnessMap: stupaWarmBrick.roughnessMap,
      roughness: 0.90,
      metalness: 0.02,
    }),
    stupaLimePlaster: new THREE.MeshStandardMaterial({
      color: 0xd4ccbc,
      bumpMap: carvedStone.bumpMap,
      bumpScale: 0.048,
      roughness: 0.86,
      metalness: 0.02,
    }),

    // Monastery Walls, Timber & Polychrome Brackets
    crimsonWall: new THREE.MeshStandardMaterial({
      map: crimsonPlaster.map,
      bumpMap: crimsonPlaster.bumpMap,
      bumpScale: 0.054,
      roughness: 0.88,
      metalness: 0.02,
    }),
    crimsonTimber: new THREE.MeshStandardMaterial({
      color: 0x6e1d17,
      bumpMap: crimsonPlaster.bumpMap,
      bumpScale: 0.022,
      roughness: 0.52,
      metalness: 0.06,
    }),
    darkWoodTimber: new THREE.MeshStandardMaterial({
      color: 0x452b1d,
      roughness: 0.72,
      metalness: 0.04,
    }),
    zhongyuanFrieze: new THREE.MeshStandardMaterial({
      map: friezeTex,
      roughness: 0.56,
      metalness: 0.14,
    }),
    dougongBlue: new THREE.MeshStandardMaterial({
      color: 0x133556,
      roughness: 0.58,
      metalness: 0.12,
    }),
    dougongGreen: new THREE.MeshStandardMaterial({
      color: 0x164e3e,
      roughness: 0.58,
      metalness: 0.10,
    }),
    dougongGold: new THREE.MeshStandardMaterial({
      color: 0xc99c36,
      roughness: 0.38,
      metalness: 0.44,
    }),
    latticeDoor: new THREE.MeshStandardMaterial({
      map: latticeSet.map,
      bumpMap: latticeSet.bumpMap,
      bumpScale: 0.062,
      emissive: new THREE.Color(0xefa84d),
      emissiveIntensity: 0.16,
      roughness: 0.56,
      metalness: 0.04,
    }),
    sanctuaryDark: new THREE.MeshStandardMaterial({
      color: 0x24140e,
      emissive: new THREE.Color(0x98501c),
      emissiveIntensity: 0.30,
      roughness: 0.88,
      metalness: 0.04,
    }),

    // Landscape, Courtyard Paving & Shaoxi Mountain Stream
    courtyardPaving: new THREE.MeshStandardMaterial({
      map: courtyardStone.map,
      bumpMap: courtyardStone.bumpMap,
      bumpScale: 0.062,
      roughnessMap: courtyardStone.roughnessMap,
      roughness: 0.86,
      metalness: 0.02,
    }),
    axialPaving: new THREE.MeshStandardMaterial({
      map: axialStone.map,
      bumpMap: axialStone.bumpMap,
      bumpScale: 0.056,
      roughnessMap: axialStone.roughnessMap,
      roughness: 0.80,
      metalness: 0.03,
    }),
    songshanCliff: new THREE.MeshStandardMaterial({
      map: cliffSet.map,
      bumpMap: cliffSet.bumpMap,
      bumpScale: 0.16,
      roughness: 0.94,
      metalness: 0.01,
    }),
    songshanMeadow: new THREE.MeshStandardMaterial({
      map: meadowSet.map,
      bumpMap: meadowSet.bumpMap,
      bumpScale: 0.09,
      roughness: 0.96,
      metalness: 0.0,
    }),
    shaoxiWater: new PhysicalOrStd({
      color: 0x3b696c,
      roughness: 0.16,
      metalness: 0.12,
      clearcoat: 0.82,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.88,
    }),

    // Golden Autumn Ginkgo Leaves (`千年古银杏金叶`) + Fallen Floating Ginkgo Leaves
    ginkgoFoliage: new THREE.MeshStandardMaterial({
      map: ginkgoLeafTex,
      alphaTest: 0.34,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    ginkgoLeafParticle: new THREE.MeshStandardMaterial({
      color: 0xf0be38,
      roughness: 0.55,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    fallenGinkgoCarpet: new THREE.MeshStandardMaterial({
      map: ginkgoCarpetTex,
      alphaTest: 0.16,
      transparent: true,
      roughness: 0.78,
      metalness: 0.02,
      depthWrite: false,
    }),
    danbiRelief: new THREE.MeshStandardMaterial({
      map: danbiSet.map,
      bumpMap: danbiSet.bumpMap,
      bumpScale: 0.11,
      roughness: 0.72,
      metalness: 0.03,
    }),
    balustradePanel: new THREE.MeshStandardMaterial({
      map: balPanelSet.map,
      bumpMap: balPanelSet.bumpMap,
      bumpScale: 0.082,
      roughness: 0.72,
      metalness: 0.03,
    }),
    stupaFalseWindow: new THREE.MeshStandardMaterial({
      map: stupaWinSet.map,
      bumpMap: stupaWinSet.bumpMap,
      bumpScale: 0.088,
      roughness: 0.88,
      metalness: 0.02,
    }),

    // Plaques & Lighting
    plaqueShaolin: new THREE.MeshStandardMaterial({ map: plaqueShaolin, roughness: 0.36, metalness: 0.24 }),
    plaqueDaxiong: new THREE.MeshStandardMaterial({ map: plaqueDaxiong, roughness: 0.36, metalness: 0.24 }),
    plaqueTianwang: new THREE.MeshStandardMaterial({ map: plaqueTianwang, roughness: 0.36, metalness: 0.24 }),
    plaqueSutra: new THREE.MeshStandardMaterial({ map: plaqueSutra, roughness: 0.36, metalness: 0.24 }),
    plaqueZuyuan: new THREE.MeshStandardMaterial({ map: plaqueZuyuan, roughness: 0.44, metalness: 0.16 }),
    plaqueSongshao: new THREE.MeshStandardMaterial({ map: plaqueSongshao, roughness: 0.44, metalness: 0.16 }),
    plaqueTalin: new THREE.MeshStandardMaterial({ map: plaqueTalin, roughness: 0.42, metalness: 0.18 }),

    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffd07e,
      emissive: new THREE.Color(0xff7c28),
      emissiveIntensity: 0.42,
      roughness: 0.36,
      metalness: 0.04,
    }),
    incenseMist: new THREE.MeshBasicMaterial({
      color: 0xece7dc,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  };

  return {
    materials,
    textures: [...bot.textures, ...extraTextures],
    dispose() {
      bot.dispose();
      for (const t of extraTextures) if (t && typeof t.dispose === 'function') t.dispose();
      for (const [k, m] of Object.entries(materials)) {
        if (!bot.materials[k] && m && typeof m.dispose === 'function') {
          m.dispose();
        }
      }
    },
  };
}
