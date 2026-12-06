/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * 100% Procedural Canvas PBR Material, Texture & Custom GLSL Dongting Lake Water Library
 *
 * Signature Hu-Xiang & Qing-Era Imperial Pavilion Finishes:
 *   - 1024px Imperial Golden Glazed Cylindrical Roof Tiles (`黄琉璃筒瓦盔顶`) + Deep Furrow Bump
 *   - 1024px Emerald-Green Glazed Trim & Pavilion Roof Tiles (`翡翠绿琉璃剪边与三亭碧瓦`)
 *   - 1024px Baling Ancient City Grey-Brick & Red-Sandstone Masonry (`巴陵古城青砖城垣与湖湘红砂岩`)
 *   - 1024px Golden Nanmu & Cinnabar-Lacquer Timber (`四柱通天金丝楠木与朱漆柱梁`)
 *   - 1024px Hu-Xiang Polychrome Architrave & Beam Painting (`青绿金龙和玺/旋子梁枋彩画`) + Relief Bump
 *   - 512px  Carved Nanmu Lattice Screens (`万字海棠隔扇门窗`) + Fan Zhongyan's `〈岳阳楼记〉` Carved Screen
 *   - Carved White Marble Balustrade Relief (`汉白玉云纹莲瓣栏板`) & Imperial Cloud-Wave Stair Ramp (`丹陛御路`)
 *   - Brass-Studded Crimson City Gate Doors (`岳州西门铜钉朱漆大门 + 铺首衔环`)
 *   - Engraved Steles: Du Fu's `〈登岳阳楼〉` (`怀甫亭诗碑`), `仙梅枯梅石` (`仙梅亭仙迹`), & `湖湘诗碑`
 *   - Vertical Gilded Couplets (`洞庭天下水` / `岳阳天下楼`) & Stitched Dongting Canvas Sail
 *   - Custom `onBeforeCompile` PBR Dongting Lake Water (`八百里洞庭烟波 · 浮光跃金`)
 *   - Feathered Procedural Lake Mist `alphaMap` (`洞庭云岚`, zero hard rectangle edges)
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

function finalizeTexture(THREE, canvas, renderer, { repeat = [1, 1], isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) {
    tex.repeat.set(repeat[0], repeat[1]);
  }
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (renderer && renderer.capabilities) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  }
  tex.needsUpdate = true;
  return tex;
}

function buildGlazedTilePair(
  THREE,
  renderer,
  {
    darkHex = '#85530b',
    midHex = '#c88c1e',
    hiHex = '#f5d268',
    dripHex = '#593406',
    repeat = [6, 4],
  } = {}
) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = midHex;
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#5a5a5a';
    bctx.fillRect(0, 0, S, S);

    const cols = 20;
    const rows = 16;
    const cw = S / cols;
    const rh = S / rows;

    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const g = cctx.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0.0, darkHex);
      g.addColorStop(0.18, midHex);
      g.addColorStop(0.46, hiHex);
      g.addColorStop(0.62, hiHex);
      g.addColorStop(0.84, midHex);
      g.addColorStop(1.0, darkHex);
      cctx.fillStyle = g;
      cctx.fillRect(x, 0, cw, S);

      const bg = bctx.createLinearGradient(x, 0, x + cw, 0);
      bg.addColorStop(0.0, '#1e1e1e');
      bg.addColorStop(0.24, '#7c7c7c');
      bg.addColorStop(0.50, '#fafafa');
      bg.addColorStop(0.76, '#7c7c7c');
      bg.addColorStop(1.0, '#1e1e1e');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, cw, S);

      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const n = (hash2(c * 3.7, r * 5.3) - 0.5) * 24;
        cctx.fillStyle =
          n > 0
            ? `rgba(255,248,215,${(n / 170).toFixed(3)})`
            : `rgba(18,10,3,${(-n / 160).toFixed(3)})`;
        cctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);

        // Kiln-fired glaze overlap shadow + specular ridge lip
        cctx.strokeStyle = dripHex;
        cctx.lineWidth = 3.4;
        cctx.beginPath();
        cctx.arc(x + cw * 0.5, y + rh * 0.85, cw * 0.44, 0.08 * Math.PI, 0.92 * Math.PI);
        cctx.stroke();

        cctx.strokeStyle = 'rgba(255,250,225,0.22)';
        cctx.lineWidth = 1.6;
        cctx.beginPath();
        cctx.arc(x + cw * 0.5, y + rh * 0.78, cw * 0.40, 0.14 * Math.PI, 0.86 * Math.PI);
        cctx.stroke();

        bctx.strokeStyle = '#141414';
        bctx.lineWidth = 4.2;
        bctx.beginPath();
        bctx.arc(x + cw * 0.5, y + rh * 0.85, cw * 0.44, 0.08 * Math.PI, 0.92 * Math.PI);
        bctx.stroke();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildCityBrickPair(THREE, renderer, { repeat = [6, 2] } = {}) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#535960';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#363636';
    bctx.fillRect(0, 0, S, S);

    const rows = 22;
    const cols = 8;
    const rh = S / rows;
    const cw = S / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const n = hash2(c * 11 + r, r * 5.7);
        const lum = Math.round(70 + n * 42);
        const warm = Math.round(lum + (hash2(r, c * 3.1) - 0.4) * 12);
        const cool = Math.round(lum + 6 + hash2(c, r * 2.3) * 10);
        cctx.fillStyle = `rgb(${warm},${lum + 2},${cool})`;
        cctx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

        // Chiseled stone/brick face grain
        cctx.fillStyle = n > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(14,18,22,0.12)';
        cctx.fillRect(x + 6, y + 6, cw - 12, rh * 0.42);

        // Weathered Dongting lake humidity moss patina
        if (hash2(c * 7.1, r * 2.9) > 0.64) {
          cctx.fillStyle = 'rgba(42,66,46,0.22)';
          cctx.fillRect(x + 4, y + rh * 0.52, cw - 8, rh * 0.45);
        }

        const bv = Math.round(136 + n * 62);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }

      // Lime-sand mortar bed
      cctx.fillStyle = '#929086';
      cctx.globalAlpha = 0.52;
      cctx.fillRect(0, y, S, 3.2);
      cctx.globalAlpha = 1.0;
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildRedSandstonePair(THREE, renderer, { repeat = [3, 2] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#8b6050';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#4e4e4e';
    bctx.fillRect(0, 0, S, S);

    const rows = 8;
    const cols = 4;
    const rh = S / rows;
    const cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const off = (r % 2) * (cw * 0.48);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const n = hash2(c * 9 + r, r * 3.7);
        const cr = Math.round(122 + n * 42);
        const cg = Math.round(84 + n * 30);
        const cb = Math.round(68 + n * 24);
        cctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        cctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        // Fine sedimentary strata lines
        cctx.fillStyle = 'rgba(60,34,26,0.12)';
        cctx.fillRect(x + 4, y + rh * 0.35, cw - 8, 3);
        cctx.fillRect(x + 4, y + rh * 0.68, cw - 8, 2);

        const bv = Math.round(135 + n * 58);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildMarblePair(THREE, renderer, { repeat = [2, 2], carved = false } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = '#eae6dc';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 42; i++) {
      cctx.strokeStyle = i % 2 === 0 ? 'rgba(155,150,142,0.20)' : 'rgba(255,254,250,0.38)';
      cctx.lineWidth = 1.2 + hash2(i, 4.1) * 2.8;
      cctx.beginPath();
      let x = hash2(i, 1.1) * S;
      let y = 0;
      cctx.moveTo(x, y);
      for (let s = 1; s <= 8; s++) {
        x += (hash2(i * 11 + s, 7.3) - 0.5) * 48;
        y = (s / 8) * S;
        cctx.lineTo(x, y);
      }
      cctx.stroke();
    }

    if (carved) {
      // Recessed cloud-scroll & lotus medallion relief (`汉白玉云纹莲瓣浮雕栏板`)
      cctx.strokeStyle = 'rgba(112,106,96,0.52)';
      cctx.lineWidth = 8;
      cctx.strokeRect(20, 20, S - 40, S - 40);
      cctx.strokeStyle = 'rgba(135,128,118,0.46)';
      cctx.lineWidth = 4;
      cctx.strokeRect(48, 48, S - 96, S - 96);

      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 12;
      bctx.strokeRect(20, 20, S - 40, S - 40);
      bctx.strokeStyle = '#d8d8d8';
      bctx.lineWidth = 8;
      bctx.strokeRect(48, 48, S - 96, S - 96);

      // Central Ruyi cloud rosette
      for (const [cx, cy, r] of [
        [S * 0.5, S * 0.5, 96],
        [S * 0.25, S * 0.5, 48],
        [S * 0.75, S * 0.5, 48],
      ]) {
        cctx.strokeStyle = 'rgba(118,112,100,0.48)';
        cctx.lineWidth = 5;
        cctx.beginPath();
        cctx.arc(cx, cy, r, 0, Math.PI * 2);
        cctx.stroke();
        bctx.strokeStyle = '#e8e8e8';
        bctx.lineWidth = 9;
        bctx.beginPath();
        bctx.arc(cx, cy, r, 0, Math.PI * 2);
        bctx.stroke();
      }
    } else {
      cctx.strokeStyle = 'rgba(110,106,98,0.34)';
      cctx.lineWidth = 3;
      cctx.strokeRect(4, 4, S - 8, S - 8);
      bctx.strokeStyle = '#505050';
      bctx.lineWidth = 5;
      bctx.strokeRect(4, 4, S - 8, S - 8);
    }
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildImperialRampPair(THREE, renderer) {
  const w = 512;
  const h = 1024;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    // Cloud-and-wave imperial stone carving (`云龙波涛丹陛御路`)
    cctx.fillStyle = '#e5e0d4';
    cctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, w, h);

    // Outer double border
    cctx.strokeStyle = '#9c9588';
    cctx.lineWidth = 14;
    cctx.strokeRect(20, 20, w - 40, h - 40);
    bctx.strokeStyle = '#dedede';
    bctx.lineWidth = 18;
    bctx.strokeRect(20, 20, w - 40, h - 40);

    // Lower Dongting tidal waves (`海水江崖纹`)
    for (let row = 0; row < 5; row++) {
      const y = h - 90 - row * 42;
      for (let x = 56; x < w - 56; x += 64) {
        cctx.strokeStyle = 'rgba(116,110,98,0.52)';
        cctx.lineWidth = 5;
        cctx.beginPath();
        cctx.arc(x + (row % 2) * 32, y, 30, Math.PI, Math.PI * 2);
        cctx.stroke();
        bctx.strokeStyle = '#e0e0e0';
        bctx.lineWidth = 8;
        bctx.beginPath();
        bctx.arc(x + (row % 2) * 32, y, 30, Math.PI, Math.PI * 2);
        bctx.stroke();
      }
    }

    // Central ascending Ruyi clouds & coiled dragon/crane relief medallions
    for (let k = 0; k < 5; k++) {
      const cy = 170 + k * 138;
      cctx.strokeStyle = 'rgba(104,98,88,0.54)';
      cctx.lineWidth = 6;
      cctx.beginPath();
      cctx.arc(w * 0.5, cy, 58, 0, Math.PI * 2);
      cctx.stroke();
      bctx.strokeStyle = '#f0f0f0';
      bctx.lineWidth = 10;
      bctx.beginPath();
      bctx.arc(w * 0.5, cy, 58, 0, Math.PI * 2);
      bctx.stroke();

      for (const sx of [-1, 1]) {
        cctx.beginPath();
        cctx.arc(w * 0.5 + sx * 94, cy + 16, 30, 0, Math.PI * 1.5);
        cctx.stroke();
        bctx.beginPath();
        bctx.arc(w * 0.5 + sx * 94, cy + 16, 30, 0, Math.PI * 1.5);
        bctx.stroke();
      }
    }
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { isColor: true, clamp: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { isColor: false, clamp: true }),
  };
}

function buildTimberPair(
  THREE,
  renderer,
  { baseHex = '#7c211b', darkHex = '#48100c', hiHex = '#a6342a', repeat = [2, 2] } = {}
) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = baseHex;
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 140; i++) {
      const gx = hash2(i, 2.3) * S;
      const w = 1.0 + hash2(i, 8.1) * 2.4;
      cctx.strokeStyle = i % 3 === 0 ? hiHex : darkHex;
      cctx.globalAlpha = 0.14 + hash2(i, 5.7) * 0.18;
      cctx.lineWidth = w;
      cctx.beginPath();
      cctx.moveTo(gx, 0);
      for (let y = 0; y <= S; y += 44) {
        cctx.lineTo(gx + Math.sin(y * 0.022 + i) * 3.5, y);
      }
      cctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#a4a4a4' : '#5e5e5e';
      bctx.globalAlpha = 0.24;
      bctx.lineWidth = w;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      bctx.lineTo(gx, S);
      bctx.stroke();
    }
    cctx.globalAlpha = 1.0;
    bctx.globalAlpha = 1.0;
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildPolychromeBeamPair(THREE, renderer) {
  const w = 1024;
  const h = 256;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (ctx && bctx) {
    // Authentic Qing-HuXiang Mineral Malachite, Ultramarine & Gold-Leaf Xuanzi Polychrome (`青绿金龙旋子彩画`)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0.0, '#102c3d');
    bgGrad.addColorStop(0.20, '#194a4c');
    bgGrad.addColorStop(0.50, '#1f6454');
    bgGrad.addColorStop(0.80, '#194a4c');
    bgGrad.addColorStop(1.0, '#102c3d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    bctx.fillStyle = '#727272';
    bctx.fillRect(0, 0, w, h);

    // Outer gilt-gold molding bands (`金线楞线`)
    ctx.fillStyle = '#e7be5d';
    ctx.fillRect(0, 8, w, 10);
    ctx.fillRect(0, h - 18, w, 10);
    ctx.fillStyle = '#92261e';
    ctx.fillRect(0, 22, w, 14);
    ctx.fillRect(0, h - 36, w, 14);

    bctx.fillStyle = '#dedede';
    bctx.fillRect(0, 8, w, 10);
    bctx.fillRect(0, h - 18, w, 10);

    // Central `枋心` indigo-ultramarine cloud-dragon cartouche (`箍头 + 藻头 + 枋心`)
    ctx.fillStyle = '#122946';
    ctx.fillRect(190, 44, w - 380, h - 88);
    ctx.strokeStyle = '#f2cc6c';
    ctx.lineWidth = 5;
    ctx.strokeRect(190, 44, w - 380, h - 88);
    ctx.strokeStyle = '#6ad1a6';
    ctx.lineWidth = 3;
    ctx.strokeRect(202, 54, w - 404, h - 108);

    // Gold-leaf wavy cloud-dragon scrolls inside `枋心`
    ctx.strokeStyle = '#f3ce70';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 230; x <= w - 230; x += 12) {
      const y = h * 0.5 + Math.sin((x - 230) * 0.032) * 32;
      if (x === 230) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Layered Xuanzi spiral lotus medallions (`旋子锦纹藻头`)
    const drawRosette = (cx, cy, rOuter) => {
      // Green & blue stepped petals (`退晕瓣`)
      ctx.fillStyle = '#257a62';
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f5d477';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Radiating petal spokes
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.strokeStyle = a % 2 === 0 ? '#f6d67a' : '#85dfc0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (rOuter * 0.42), cy + Math.sin(ang) * (rOuter * 0.42));
        ctx.lineTo(cx + Math.cos(ang) * (rOuter * 0.94), cy + Math.sin(ang) * (rOuter * 0.94));
        ctx.stroke();
      }

      // Vermilion inner disc + gilded jewel
      ctx.fillStyle = '#99241b';
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f6d67a';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#fae08a';
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter * 0.24, 0, Math.PI * 2);
      ctx.fill();

      bctx.strokeStyle = '#ececec';
      bctx.lineWidth = 6;
      bctx.beginPath();
      bctx.arc(cx, cy, rOuter * 0.85, 0, Math.PI * 2);
      bctx.stroke();
    };

    drawRosette(96, h * 0.5, 52);
    drawRosette(w - 96, h * 0.5, 52);
    drawRosette(320, h * 0.5, 36);
    drawRosette(512, h * 0.5, 46);
    drawRosette(704, h * 0.5, 36);
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat: [2, 1], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [2, 1], isColor: false }),
  };
}

function buildLatticeWindowPair(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    // Warm amber handmade rice-paper glow with subtle fibrous vignette
    const pGrad = cctx.createRadialGradient(S * 0.5, S * 0.4, 30, S * 0.5, S * 0.4, S * 0.6);
    pGrad.addColorStop(0.0, '#f8dd9d');
    pGrad.addColorStop(0.7, '#e5bc70');
    pGrad.addColorStop(1.0, '#c89852');
    cctx.fillStyle = pGrad;
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, 0, S, S);

    // Crimson timber frame & upper `格心` (`六角龟背锦 / 海棠纹`)
    cctx.strokeStyle = '#6b1b15';
    cctx.lineWidth = 18;
    cctx.strokeRect(10, 10, S - 20, S - 20);
    bctx.strokeStyle = '#e8e8e8';
    bctx.lineWidth = 18;
    bctx.strokeRect(10, 10, S - 20, S - 20);

    // Lower solid wainscot kickboard (`裙板`) & waist (`绦环板`)
    cctx.fillStyle = '#6b1b15';
    cctx.fillRect(10, S * 0.68, S - 20, S * 0.30);
    cctx.strokeStyle = '#e2b254';
    cctx.lineWidth = 4;
    cctx.strokeRect(30, S * 0.72, S - 60, S * 0.08);
    cctx.strokeRect(30, S * 0.83, S - 60, S * 0.12);

    bctx.fillStyle = '#b4b4b4';
    bctx.fillRect(10, S * 0.68, S - 20, S * 0.30);

    // Delicate 3D-looking mullions & hexagonal tortoise-shell / begonia flower fretwork
    cctx.strokeStyle = '#5e1712';
    cctx.lineWidth = 6;
    bctx.strokeStyle = '#f0f0f0';
    bctx.lineWidth = 7;

    const step = 64;
    for (let x = step; x < S; x += step) {
      cctx.beginPath();
      cctx.moveTo(x, 12);
      cctx.lineTo(x, S * 0.68);
      cctx.stroke();
      bctx.beginPath();
      bctx.moveTo(x, 12);
      bctx.lineTo(x, S * 0.68);
      bctx.stroke();
    }
    for (let y = step; y < S * 0.68; y += step) {
      cctx.beginPath();
      cctx.moveTo(12, y);
      cctx.lineTo(S - 12, y);
      cctx.stroke();
      bctx.beginPath();
      bctx.moveTo(12, y);
      bctx.lineTo(S - 12, y);
      bctx.stroke();
    }
    // Diamond & begonia blossom intersections
    cctx.lineWidth = 4;
    bctx.lineWidth = 5;
    for (let y = step * 0.5; y < S * 0.66; y += step) {
      for (let x = step * 0.5; x < S; x += step) {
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
    map: finalizeTexture(THREE, colC, renderer, { repeat: [1, 1], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [1, 1], isColor: false }),
  };
}

function buildBronzeGateDoorPair(THREE, renderer) {
  const w = 512;
  const h = 1024;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    // Crimson iron-bound ancient city gate door leaf (`岳州西门九行铜钉朱漆大门`)
    cctx.fillStyle = '#651914';
    cctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#646464';
    bctx.fillRect(0, 0, w, h);

    // Vertical timber plank seams
    for (let x = 64; x < w; x += 64) {
      cctx.fillStyle = '#3a0d0a';
      cctx.fillRect(x - 2, 0, 4, h);
      bctx.fillStyle = '#202020';
      bctx.fillRect(x - 2, 0, 4, h);
    }

    // Iron-strap hinges & outer bronze edge trim
    cctx.fillStyle = '#332b24';
    cctx.fillRect(0, 0, w, 28);
    cctx.fillRect(0, h - 56, w, 56);
    cctx.fillRect(0, h * 0.48, w, 26);

    // 7 x 7 Gilded Brass Door Studs (`门钉`)
    for (let r = 0; r < 7; r++) {
      const cy = 120 + r * 116;
      for (let c = 0; c < 5; c++) {
        const cx = 66 + c * 95;
        const g = cctx.createRadialGradient(cx - 5, cy - 5, 3, cx, cy, 20);
        g.addColorStop(0.0, '#fae086');
        g.addColorStop(0.6, '#c8922f');
        g.addColorStop(1.0, '#624311');
        cctx.fillStyle = g;
        cctx.beginPath();
        cctx.arc(cx, cy, 19, 0, Math.PI * 2);
        cctx.fill();

        bctx.fillStyle = '#f5f5f5';
        bctx.beginPath();
        bctx.arc(cx, cy, 20, 0, Math.PI * 2);
        bctx.fill();
      }
    }

    // Bronze `铺首衔环` beast-mask ring knocker
    const kx = w * 0.72;
    const ky = h * 0.58;
    cctx.fillStyle = '#b4822e';
    cctx.beginPath();
    cctx.arc(kx, ky, 46, 0, Math.PI * 2);
    cctx.fill();
    cctx.strokeStyle = '#f5d272';
    cctx.lineWidth = 10;
    cctx.beginPath();
    cctx.arc(kx, ky + 48, 38, 0, Math.PI * 2);
    cctx.stroke();

    bctx.strokeStyle = '#ffffff';
    bctx.lineWidth = 14;
    bctx.beginPath();
    bctx.arc(kx, ky + 48, 38, 0, Math.PI * 2);
    bctx.stroke();
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { isColor: true, clamp: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { isColor: false, clamp: true }),
  };
}

function buildPlaqueTexture(
  THREE,
  renderer,
  titleZh,
  { subZh = '', bgHex = '#0d1624', borderHex = '#e6bd5d', textHex = '#fae088' } = {}
) {
  const w = 1024;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    // Outer & inner gilt frames with corner cloud brackets
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 16;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#9c732a';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    // Subtle gilt corner Ruyi accents
    ctx.fillStyle = borderHex;
    for (const [cx, cy] of [
      [54, 54],
      [w - 54, 54],
      [54, h - 54],
      [w - 54, h - 54],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = textHex;
    ctx.shadowColor = 'rgba(0,0,0,0.78)';
    ctx.shadowBlur = 12;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = titleZh.length <= 3 ? 172 : titleZh.length <= 4 ? 142 : 114;
    ctx.font = `bold ${fontSize}px "Noto Serif SC", "Songti SC", "STSong", serif`;
    ctx.fillText(titleZh, w * 0.5, subZh ? h * 0.44 : h * 0.52);

    if (subZh) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#dfc074';
      ctx.font = '500 34px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText(subZh, w * 0.5, h * 0.80);
    }
  }
  return finalizeTexture(THREE, c, renderer, { isColor: true, clamp: true });
}

function buildCoupletTexture(THREE, renderer, textZh) {
  const w = 160;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141c26';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e4bc5a';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#936e28';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    ctx.fillStyle = '#fae086';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 88px "Noto Serif SC", "Songti SC", serif';
    const stepY = (h - 120) / Math.max(1, textZh.length);
    for (let i = 0; i < textZh.length; i++) {
      ctx.fillText(textZh[i], w * 0.5, 84 + i * stepY + stepY * 0.32);
    }
  }
  return finalizeTexture(THREE, c, renderer, { isColor: true, clamp: true });
}

function buildSteleCalligraphyTexture(THREE, renderer, titleZh, linesZh, { bgHex = '#23272b', textHex = '#dcd6c4' } = {}) {
  const w = 512;
  const h = 1024;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    // Stone grain specks
    for (let i = 0; i < 420; i++) {
      const gx = hash2(i, 1.7) * w;
      const gy = hash2(i, 4.3) * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(gx, gy, 4, 4);
    }
    ctx.strokeStyle = '#8b8373';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 54px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText(titleZh, w * 0.5, 108);

    ctx.font = 'bold 42px "Noto Serif SC", "Songti SC", serif';
    const colCount = linesZh.length;
    const colW = (w - 96) / Math.max(1, colCount);
    for (let ci = 0; ci < colCount; ci++) {
      const px = w - 48 - (ci + 0.5) * colW;
      const chars = linesZh[ci];
      for (let ri = 0; ri < chars.length; ri++) {
        ctx.fillText(chars[ri], px, 210 + ri * 88);
      }
    }
  }
  return finalizeTexture(THREE, c, renderer, { isColor: true, clamp: true });
}

function buildXianmeiStoneTexture(THREE, renderer) {
  // Natural dark Hunan slate slab showing white fossilized plum-blossom branch (`仙梅枯梅石`)
  const w = 512;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#25292d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#736c60';
    ctx.lineWidth = 12;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Fossilized white-quartz plum branch & 24 blossom petals
    ctx.strokeStyle = '#d6cfc0';
    ctx.lineCap = 'round';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(120, h - 90);
    ctx.quadraticCurveTo(220, h * 0.62, 340, h * 0.36);
    ctx.quadraticCurveTo(385, h * 0.24, 410, 140);
    ctx.stroke();

    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(240, h * 0.54);
    ctx.quadraticCurveTo(150, h * 0.42, 110, 270);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(315, h * 0.39);
    ctx.quadraticCurveTo(395, h * 0.44, 430, 340);
    ctx.stroke();

    const blossoms = [
      [150, 310], [116, 265], [190, 395], [278, 440], [340, 320],
      [388, 225], [412, 148], [392, 370], [428, 338], [220, 480],
    ];
    ctx.fillStyle = '#ede5d2';
    for (const [bx, by] of blossoms) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * 11, by + Math.sin(a) * 11, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return finalizeTexture(THREE, c, renderer, { isColor: true, clamp: true });
}

function buildStitchedSailTexture(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#eae0c8';
    ctx.fillRect(0, 0, S, S);
    // Horizontal cloth panels & subtle weathered dye variation
    const panels = 7;
    const ph = S / panels;
    for (let i = 0; i < panels; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(176,142,96,0.12)' : 'rgba(255,248,232,0.14)';
      ctx.fillRect(0, i * ph, S, ph);
      ctx.strokeStyle = 'rgba(116,86,52,0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, i * ph);
      ctx.lineTo(S, i * ph);
      ctx.stroke();
    }
    // Vertical stitching seams
    ctx.strokeStyle = 'rgba(128,98,64,0.22)';
    ctx.lineWidth = 2;
    for (let x = 64; x < S; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S);
      ctx.stroke();
    }
  }
  return finalizeTexture(THREE, c, renderer, { isColor: true, clamp: true });
}

function buildYueyangLouJiScreenTexture(THREE, renderer) {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Deep rosewood lacquer screen (`紫檀金字〈岳阳楼记〉十二扇雕屏`)
    ctx.fillStyle = '#2d1410';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e5be60';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    const cols = 12;
    const cw = (w - 48) / cols;
    const excerpts = [
      '岳阳楼记',
      '庆历四年春',
      '滕子京谪守',
      '巴陵胜状在',
      '洞庭一湖也',
      '衔远山吞江',
      '浩浩汤汤横',
      '朝晖夕阴气',
      '先天下之忧',
      '而忧后天下',
      '之乐而乐矣',
      '范仲淹撰记',
    ];
    ctx.font = 'bold 34px "Noto Serif SC", "Songti SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < cols; i++) {
      const px = w - 24 - (i + 0.5) * cw;
      ctx.strokeStyle = 'rgba(229,190,96,0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w - 24 - (i + 1) * cw + 4, 30, cw - 8, h - 60);

      ctx.fillStyle = '#f8d87e';
      const chars = excerpts[i];
      for (let j = 0; j < chars.length; j++) {
        ctx.fillText(chars[j], px, 84 + j * 66);
      }
    }
  }
  return finalizeTexture(THREE, c, renderer, { isColor: true, clamp: true });
}

function buildWaterBumpTexture(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 4) {
      for (let x = 0; x < S; x += 8) {
        const wv =
          Math.sin(x * 0.048 + y * 0.024) * 0.5 +
          Math.cos(y * 0.072 - x * 0.032) * 0.5;
        const v = Math.round(128 + wv * 46);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 8, 4);
      }
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [18, 24], isColor: false });
}

function buildFeatheredLakeMistAlpha(THREE, renderer) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    const puffs = [
      [0.24, 0.54, 0.22, 0.34, 0.44],
      [0.37, 0.48, 0.26, 0.38, 0.54],
      [0.50, 0.50, 0.28, 0.40, 0.60],
      [0.64, 0.52, 0.25, 0.36, 0.50],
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
      g.addColorStop(0.45, `rgba(218,218,218,${(peak * 0.60).toFixed(3)})`);
      g.addColorStop(0.78, `rgba(110,110,110,${(peak * 0.20).toFixed(3)})`);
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
  return finalizeTexture(THREE, c, renderer, { isColor: false, clamp: true });
}

export function createYueyangMaterials(THREE, renderer) {
  const trackedTex = [];
  const trackedMat = [];
  const regT = (t) => {
    if (t) trackedTex.push(t);
    return t;
  };
  const regM = (m) => {
    if (m) trackedMat.push(m);
    return m;
  };
  const sharedBotanical = createSharedBotanicalMaterials(THREE, renderer);

  // 1. Imperial Golden Glazed Cylindrical Roof Tiles (`黄琉璃筒瓦将军盔顶`)
  const goldTile = buildGlazedTilePair(THREE, renderer, {
    darkHex: '#87550a',
    midHex: '#c98e1e',
    hiHex: '#f6d365',
    dripHex: '#5c3606',
    repeat: [6, 4],
  });
  regT(goldTile.map);
  regT(goldTile.bumpMap);

  // 2. Emerald-Green Glazed Trim & Flanking Pavilion Roof Tiles (`翡翠绿琉璃瓦`)
  const greenTile = buildGlazedTilePair(THREE, renderer, {
    darkHex: '#103e30',
    midHex: '#1d6c55',
    hiHex: '#42aa8b',
    dripHex: '#0a2920',
    repeat: [5, 4],
  });
  regT(greenTile.map);
  regT(greenTile.bumpMap);

  // 3. Hu-Xiang Slate-Grey Clay Tiles (`湖湘碑廊小青瓦`)
  const greyTile = buildGlazedTilePair(THREE, renderer, {
    darkHex: '#222a32',
    midHex: '#38434e',
    hiHex: '#5c6b78',
    dripHex: '#141a20',
    repeat: [5, 4],
  });
  regT(greyTile.map);
  regT(greyTile.bumpMap);

  // 4. Baling Ancient City Grey-Brick Wall, Red Sandstone & Carved White Marble
  const cityBrick = buildCityBrickPair(THREE, renderer, { repeat: [6, 2] });
  regT(cityBrick.map);
  regT(cityBrick.bumpMap);

  const redSand = buildRedSandstonePair(THREE, renderer, { repeat: [3, 2] });
  regT(redSand.map);
  regT(redSand.bumpMap);

  const marble = buildMarblePair(THREE, renderer, { repeat: [2, 2], carved: false });
  regT(marble.map);
  regT(marble.bumpMap);

  const carvedMarble = buildMarblePair(THREE, renderer, { repeat: [1, 1], carved: true });
  regT(carvedMarble.map);
  regT(carvedMarble.bumpMap);

  const imperialRampPair = buildImperialRampPair(THREE, renderer);
  regT(imperialRampPair.map);
  regT(imperialRampPair.bumpMap);

  // 5. Timber, Lacquer, Bark & Brass-Studded Gate
  const crimsonWood = buildTimberPair(THREE, renderer, {
    baseHex: '#7d201a',
    darkHex: '#480f0b',
    hiHex: '#a83428',
    repeat: [1, 3],
  });
  regT(crimsonWood.map);
  regT(crimsonWood.bumpMap);

  const nanmuWood = buildTimberPair(THREE, renderer, {
    baseHex: '#754b28',
    darkHex: '#472a13',
    hiHex: '#a16d40',
    repeat: [1, 3],
  });
  regT(nanmuWood.map);
  regT(nanmuWood.bumpMap);

  const barkPair = buildTimberPair(THREE, renderer, {
    baseHex: '#4c3a2b',
    darkHex: '#2b2016',
    hiHex: '#6c5642',
    repeat: [2, 3],
  });
  regT(barkPair.map);
  regT(barkPair.bumpMap);

  const beamPolyPair = buildPolychromeBeamPair(THREE, renderer);
  regT(beamPolyPair.map);
  regT(beamPolyPair.bumpMap);

  const latticePair = buildLatticeWindowPair(THREE, renderer);
  regT(latticePair.map);
  regT(latticePair.bumpMap);

  const gateDoorPair = buildBronzeGateDoorPair(THREE, renderer);
  regT(gateDoorPair.map);
  regT(gateDoorPair.bumpMap);

  const screenJiTex = regT(buildYueyangLouJiScreenTexture(THREE, renderer));
  const dufuSteleTex = regT(
    buildSteleCalligraphyTexture(THREE, renderer, '登岳阳楼', [
      '昔闻洞庭水',
      '今上岳阳楼',
      '吴楚东南坼',
      '乾坤日夜浮',
      '杜甫诗碑',
    ])
  );
  const corridorSteleTex = regT(
    buildSteleCalligraphyTexture(THREE, renderer, '巴陵诗刻', [
      '气蒸云梦泽',
      '波撼岳阳城',
      '水落鱼梁浅',
      '天寒梦泽深',
      '孟浩然题',
    ])
  );
  const xianmeiStoneTex = regT(buildXianmeiStoneTexture(THREE, renderer));
  const stitchedSailTex = regT(buildStitchedSailTexture(THREE, renderer));
  const coupletLeftTex = regT(buildCoupletTexture(THREE, renderer, '洞庭天下水'));
  const coupletRightTex = regT(buildCoupletTexture(THREE, renderer, '岳阳天下楼'));

  const waterBumpTex = regT(buildWaterBumpTexture(THREE, renderer));
  const lakeMistAlpha = regT(buildFeatheredLakeMistAlpha(THREE, renderer));

  // 6. Custom `onBeforeCompile` PBR Dongting Lake Water (`洞庭湖烟波 · 浮光跃金`)
  const waterTimeUniform = { value: 0.0 };
  const waterSkyColorUniform = { value: new THREE.Color(0x7ab4cf) };
  const waterGlowColorUniform = { value: new THREE.Color(0xfff8e4) };
  const waterSunDirUniform = { value: new THREE.Vector3(-0.6, 0.7, 0.5).normalize() };
  const waterSunsetMixUniform = { value: 0.24 };

  const dongtingWater = regM(
    new THREE.MeshPhysicalMaterial({
      color: 0x195c60,
      bumpMap: waterBumpTex,
      bumpScale: 0.036,
      roughness: 0.14,
      metalness: 0.16,
      clearcoat: 0.90,
      clearcoatRoughness: 0.10,
      transparent: true,
      opacity: 0.94,
    })
  );

  dongtingWater.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterTimeUniform;
    shader.uniforms.uWaterSkyColor = waterSkyColorUniform;
    shader.uniforms.uWaterGlowColor = waterGlowColorUniform;
    shader.uniforms.uWaterSunDir = waterSunDirUniform;
    shader.uniforms.uWaterSunsetMix = waterSunsetMixUniform;

    shader.vertexShader =
      `uniform float uWaterTime;\nvarying vec3 vLakeWorldPos;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 lwPos = modelMatrix * vec4(transformed, 1.0);
        vLakeWorldPos = lwPos.xyz;
        float w1 = sin(lwPos.x * 0.18 + lwPos.z * 0.12 + uWaterTime * 1.35) * 0.045;
        float w2 = cos(lwPos.x * 0.34 - lwPos.z * 0.26 + uWaterTime * 1.85) * 0.024;
        transformed.y += w1 + w2;`
      );

    shader.fragmentShader =
      `uniform float uWaterTime;
       uniform vec3 uWaterSkyColor;
       uniform vec3 uWaterGlowColor;
       uniform vec3 uWaterSunDir;
       uniform float uWaterSunsetMix;
       varying vec3 vLakeWorldPos;\n` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 viewDir = normalize(cameraPosition - vLakeWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, vec3(0.0, 1.0, 0.0)), 0.0), 3.0);
        float ripple = sin(vLakeWorldPos.x * 0.62 + uWaterTime * 1.65) * cos(vLakeWorldPos.z * 0.54 - uWaterTime * 1.25);
        diffuseColor.rgb = mix(diffuseColor.rgb, uWaterSkyColor, clamp(fresnel * 0.58 + 0.08, 0.0, 0.68));
        vec3 reflDir = reflect(-viewDir, normalize(vec3(ripple * 0.085, 1.0, ripple * 0.065)));
        float sunSpec = pow(max(dot(reflDir, normalize(uWaterSunDir)), 0.0), 38.0);
        float broadGlow = pow(max(dot(reflDir, normalize(uWaterSunDir)), 0.0), 7.0) * 0.22;
        diffuseColor.rgb += uWaterGlowColor * (sunSpec * 0.95 + broadGlow) * (0.35 + uWaterSunsetMix * 0.85);
        float shoreLine = smoothstep(-22.0, -14.2, vLakeWorldPos.x) * (1.0 - smoothstep(-14.2, -10.0, vLakeWorldPos.x));
        float shoreFoam = shoreLine * smoothstep(0.35, 0.92, sin(vLakeWorldPos.z * 0.45 + uWaterTime * 2.1));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.93, 0.92), shoreFoam * 0.34);`
      );
  };

  // 7. Calligraphy Plaques
  const plaqueYueyangTex = regT(
    buildPlaqueTexture(THREE, renderer, '岳 阳 楼', {
      bgHex: '#0d1522',
      borderHex: '#eab949',
      textHex: '#fde184',
    })
  );
  const plaqueBalingTex = regT(
    buildPlaqueTexture(THREE, renderer, '巴陵胜状', {
      subZh: '洞庭天下水 · 岳阳天下楼',
      bgHex: '#14202b',
    })
  );
  const plaqueSanzuiTex = regT(buildPlaqueTexture(THREE, renderer, '三 醉 亭', { bgHex: '#15231e' }));
  const plaqueXianmeiTex = regT(buildPlaqueTexture(THREE, renderer, '仙 梅 亭', { bgHex: '#192228' }));
  const plaqueHuaifuTex = regT(buildPlaqueTexture(THREE, renderer, '怀 甫 亭', { bgHex: '#182420' }));
  const plaqueWestGateTex = regT(
    buildPlaqueTexture(THREE, renderer, '岳 州 西 门', {
      bgHex: '#332924',
      borderHex: '#c8b698',
      textHex: '#ede3ce',
    })
  );

  const materials = {
    goldenGlazedTile: regM(
      new THREE.MeshPhysicalMaterial({
        map: goldTile.map,
        bumpMap: goldTile.bumpMap,
        bumpScale: 0.068,
        roughness: 0.22,
        metalness: 0.16,
        clearcoat: 0.88,
        clearcoatRoughness: 0.15,
        side: THREE.DoubleSide,
      })
    ),
    greenGlazedTile: regM(
      new THREE.MeshPhysicalMaterial({
        map: greenTile.map,
        bumpMap: greenTile.bumpMap,
        bumpScale: 0.060,
        roughness: 0.24,
        metalness: 0.14,
        clearcoat: 0.84,
        clearcoatRoughness: 0.16,
        side: THREE.DoubleSide,
      })
    ),
    greyClayTile: regM(
      new THREE.MeshStandardMaterial({
        map: greyTile.map,
        bumpMap: greyTile.bumpMap,
        bumpScale: 0.052,
        roughness: 0.62,
        metalness: 0.08,
        side: THREE.DoubleSide,
      })
    ),
    goldRidgeGlaze: regM(
      new THREE.MeshPhysicalMaterial({
        color: 0xdfa329,
        roughness: 0.20,
        metalness: 0.28,
        clearcoat: 0.90,
      })
    ),
    greenRidgeGlaze: regM(
      new THREE.MeshPhysicalMaterial({
        color: 0x1b7157,
        roughness: 0.22,
        metalness: 0.20,
        clearcoat: 0.84,
      })
    ),
    gildedBronze: regM(
      new THREE.MeshStandardMaterial({
        color: 0xecbe4f,
        roughness: 0.22,
        metalness: 0.86,
      })
    ),
    agedBronze: regM(
      new THREE.MeshStandardMaterial({
        color: 0x5c4c32,
        roughness: 0.36,
        metalness: 0.78,
      })
    ),
    balingCityBrick: regM(
      new THREE.MeshStandardMaterial({
        map: cityBrick.map,
        bumpMap: cityBrick.bumpMap,
        bumpScale: 0.060,
        roughness: 0.85,
        metalness: 0.04,
      })
    ),
    redSandstone: regM(
      new THREE.MeshStandardMaterial({
        map: redSand.map,
        bumpMap: redSand.bumpMap,
        bumpScale: 0.052,
        roughness: 0.80,
        metalness: 0.04,
      })
    ),
    whiteMarble: regM(
      new THREE.MeshStandardMaterial({
        map: marble.map,
        bumpMap: marble.bumpMap,
        bumpScale: 0.030,
        roughness: 0.56,
        metalness: 0.05,
      })
    ),
    carvedMarbleRelief: regM(
      new THREE.MeshStandardMaterial({
        map: carvedMarble.map,
        bumpMap: carvedMarble.bumpMap,
        bumpScale: 0.052,
        roughness: 0.54,
        metalness: 0.05,
      })
    ),
    imperialRamp: regM(
      new THREE.MeshStandardMaterial({
        map: imperialRampPair.map,
        bumpMap: imperialRampPair.bumpMap,
        bumpScale: 0.064,
        roughness: 0.52,
        metalness: 0.06,
      })
    ),
    bluestonePaving: regM(
      new THREE.MeshStandardMaterial({
        color: 0x71797c,
        bumpMap: redSand.bumpMap,
        bumpScale: 0.026,
        roughness: 0.78,
        metalness: 0.05,
      })
    ),
    lakeRock: regM(
      new THREE.MeshStandardMaterial({
        color: 0x626764,
        bumpMap: cityBrick.bumpMap,
        bumpScale: 0.062,
        roughness: 0.88,
        metalness: 0.03,
      })
    ),
    whitePlasterWall: regM(
      new THREE.MeshStandardMaterial({
        color: 0xeeece4,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    crimsonPillar: regM(
      new THREE.MeshStandardMaterial({
        map: crimsonWood.map,
        bumpMap: crimsonWood.bumpMap,
        bumpScale: 0.024,
        roughness: 0.36,
        metalness: 0.08,
      })
    ),
    darkEaveWood: regM(
      new THREE.MeshStandardMaterial({
        color: 0x451a14,
        bumpMap: crimsonWood.bumpMap,
        bumpScale: 0.018,
        roughness: 0.56,
        metalness: 0.05,
      })
    ),
    nanmuPillar: regM(
      new THREE.MeshStandardMaterial({
        map: nanmuWood.map,
        bumpMap: nanmuWood.bumpMap,
        bumpScale: 0.030,
        roughness: 0.44,
        metalness: 0.08,
      })
    ),
    bronzeGateDoor: regM(
      new THREE.MeshStandardMaterial({
        map: gateDoorPair.map,
        bumpMap: gateDoorPair.bumpMap,
        bumpScale: 0.055,
        roughness: 0.44,
        metalness: 0.26,
      })
    ),
    ruyiDougongTeal: regM(
      new THREE.MeshStandardMaterial({
        color: 0x1e5c57,
        roughness: 0.46,
        metalness: 0.14,
      })
    ),
    ruyiDougongBlue: regM(
      new THREE.MeshStandardMaterial({
        color: 0x1a3b64,
        roughness: 0.48,
        metalness: 0.12,
      })
    ),
    ruyiDougongGold: regM(
      new THREE.MeshStandardMaterial({
        color: 0xd09b3e,
        roughness: 0.34,
        metalness: 0.44,
      })
    ),
    polychromeBeam: regM(
      new THREE.MeshStandardMaterial({
        map: beamPolyPair.map,
        bumpMap: beamPolyPair.bumpMap,
        bumpScale: 0.024,
        roughness: 0.42,
        metalness: 0.14,
      })
    ),
    latticeWindow: regM(
      new THREE.MeshStandardMaterial({
        map: latticePair.map,
        bumpMap: latticePair.bumpMap,
        bumpScale: 0.042,
        emissive: 0xffa642,
        emissiveIntensity: 0.14,
        roughness: 0.48,
        metalness: 0.05,
      })
    ),
    yueyangLouJiScreen: regM(
      new THREE.MeshStandardMaterial({
        map: screenJiTex,
        emissive: 0x3b1f0c,
        emissiveIntensity: 0.25,
        roughness: 0.34,
        metalness: 0.28,
      })
    ),
    dufuStele: regM(
      new THREE.MeshStandardMaterial({
        map: dufuSteleTex,
        roughness: 0.62,
        metalness: 0.06,
      })
    ),
    corridorStele: regM(
      new THREE.MeshStandardMaterial({
        map: corridorSteleTex,
        roughness: 0.60,
        metalness: 0.06,
      })
    ),
    xianmeiStone: regM(
      new THREE.MeshStandardMaterial({
        map: xianmeiStoneTex,
        roughness: 0.56,
        metalness: 0.08,
      })
    ),
    coupletLeft: regM(
      new THREE.MeshStandardMaterial({ map: coupletLeftTex, roughness: 0.34, metalness: 0.28 })
    ),
    coupletRight: regM(
      new THREE.MeshStandardMaterial({ map: coupletRightTex, roughness: 0.34, metalness: 0.28 })
    ),
    lanternGlow: regM(
      new THREE.MeshStandardMaterial({
        color: 0xde3b24,
        emissive: 0xff7728,
        emissiveIntensity: 0.48,
        roughness: 0.42,
        metalness: 0.04,
      })
    ),
    plaqueYueyang: regM(
      new THREE.MeshStandardMaterial({ map: plaqueYueyangTex, roughness: 0.30, metalness: 0.32 })
    ),
    plaqueBaling: regM(
      new THREE.MeshStandardMaterial({ map: plaqueBalingTex, roughness: 0.32, metalness: 0.28 })
    ),
    plaqueSanzui: regM(
      new THREE.MeshStandardMaterial({ map: plaqueSanzuiTex, roughness: 0.34, metalness: 0.26 })
    ),
    plaqueXianmei: regM(
      new THREE.MeshStandardMaterial({ map: plaqueXianmeiTex, roughness: 0.34, metalness: 0.26 })
    ),
    plaqueHuaifu: regM(
      new THREE.MeshStandardMaterial({ map: plaqueHuaifuTex, roughness: 0.34, metalness: 0.26 })
    ),
    plaqueWestGate: regM(
      new THREE.MeshStandardMaterial({ map: plaqueWestGateTex, roughness: 0.62, metalness: 0.08 })
    ),
    terrain: regM(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.90,
        metalness: 0.02,
      })
    ),
    junshanHill: regM(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    dongtingWater,
    waterTimeUniform,
    waterSkyColorUniform,
    waterGlowColorUniform,
    waterSunDirUniform,
    waterSunsetMixUniform,
    lakeMist: regM(
      new THREE.MeshBasicMaterial({
        color: 0xe6f0ee,
        alphaMap: lakeMistAlpha,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ),
    treeTrunk: regM(
      new THREE.MeshStandardMaterial({
        map: barkPair.map,
        bumpMap: barkPair.bumpMap,
        bumpScale: 0.045,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    foliageCanopy: regM(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.80,
        metalness: 0.02,
      })
    ),
    bambooCulm: regM(
      new THREE.MeshStandardMaterial({
        color: 0x678742,
        roughness: 0.46,
        metalness: 0.05,
      })
    ),
    boatHull: regM(
      new THREE.MeshStandardMaterial({
        map: nanmuWood.map,
        bumpMap: nanmuWood.bumpMap,
        bumpScale: 0.028,
        color: 0x926e50,
        roughness: 0.72,
        metalness: 0.05,
      })
    ),
    boatSail: regM(
      new THREE.MeshStandardMaterial({
        map: stitchedSailTex,
        roughness: 0.82,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    gullWhite: regM(
      new THREE.MeshStandardMaterial({
        color: 0xf7f8fa,
        roughness: 0.52,
        metalness: 0.02,
      })
    ),
    gullTip: regM(
      new THREE.MeshStandardMaterial({
        color: 0x2c343c,
        roughness: 0.62,
        metalness: 0.02,
      })
    ),
    carpOrange: regM(
      new THREE.MeshStandardMaterial({
        color: 0xe66524,
        roughness: 0.36,
        metalness: 0.10,
      })
    ),
    carpGold: regM(
      new THREE.MeshStandardMaterial({
        color: 0xf0be3e,
        roughness: 0.32,
        metalness: 0.16,
      })
    ),
    ...sharedBotanical.materials,
  };

  return {
    materials,
    textures: {
      waterBump: waterBumpTex,
    },
    dispose() {
      sharedBotanical.dispose();
      for (const t of trackedTex) {
        if (t && typeof t.dispose === 'function') t.dispose();
      }
      for (const m of trackedMat) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
    },
  };
}
