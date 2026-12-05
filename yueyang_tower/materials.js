/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * 100% Procedural Canvas PBR Material, Texture & Custom GLSL Dongting Lake Water Library
 *
 * Signature Hu-Xiang & Qing-Era Imperial Pavilion Finishes:
 *   - 1024px Imperial Golden Glazed Cylindrical Roof Tiles (`黄琉璃筒瓦盔顶`) + Deep Furrow Bump
 *   - 1024px Emerald-Green Glazed Trim & Pavilion Roof Tiles (`翡翠绿琉璃剪边与三亭碧瓦`)
 *   - 1024px Baling Ancient City Grey-Brick & Red-Sandstone Masonry (`巴陵古城青砖城垣与湖湘红砂岩`)
 *   - 1024px Golden Nanmu & Cinnabar-Lacquer Timber (`四柱通天金丝楠木与朱漆柱梁`)
 *   - 1024px Hu-Xiang Polychrome Architrave & Beam Painting (`青绿金龙和玺/旋子梁枋彩画`)
 *   - 512px  Carved Nanmu Lattice Screens (`万字海棠隔扇门窗`) + Fan Zhongyan's `〈岳阳楼记〉` Carved Screen (`紫檀雕屏`)
 *   - Custom `onBeforeCompile` PBR Dongting Lake Water (`八百里洞庭烟波 · 浮光跃金`)
 *   - Feathered Procedural Lake Mist `alphaMap` (`洞庭云岚`, zero hard rectangle edges)
 *   - High-Resolution Calligraphy Plaques: `岳阳楼`, `巴陵胜状`, `三醉亭`, `仙梅亭`, `怀甫亭`, `洞庭天下水`
 */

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
    darkHex = '#8d5d0f',
    midHex = '#c88c1e',
    hiHex = '#f1c756',
    dripHex = '#6c440a',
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
    bctx.fillStyle = '#606060';
    bctx.fillRect(0, 0, S, S);

    const cols = 18;
    const rows = 14;
    const cw = S / cols;
    const rh = S / rows;

    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const g = cctx.createLinearGradient(x, 0, x + cw, 0);
      g.addColorStop(0.0, darkHex);
      g.addColorStop(0.22, midHex);
      g.addColorStop(0.50, hiHex);
      g.addColorStop(0.78, midHex);
      g.addColorStop(1.0, darkHex);
      cctx.fillStyle = g;
      cctx.fillRect(x, 0, cw, S);

      const bg = bctx.createLinearGradient(x, 0, x + cw, 0);
      bg.addColorStop(0.0, '#2c2c2c');
      bg.addColorStop(0.25, '#868686');
      bg.addColorStop(0.50, '#f4f4f4');
      bg.addColorStop(0.75, '#868686');
      bg.addColorStop(1.0, '#2c2c2c');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, cw, S);

      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const n = (hash2(c * 3.7, r * 5.3) - 0.5) * 20;
        cctx.fillStyle =
          n > 0
            ? `rgba(255,244,205,${(n / 190).toFixed(3)})`
            : `rgba(22,12,4,${(-n / 180).toFixed(3)})`;
        cctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);

        // Tile overlap joint shadow & glazed specular lip
        cctx.strokeStyle = dripHex;
        cctx.lineWidth = 3.2;
        cctx.beginPath();
        cctx.arc(x + cw * 0.5, y + rh * 0.84, cw * 0.45, 0.08 * Math.PI, 0.92 * Math.PI);
        cctx.stroke();

        bctx.strokeStyle = '#1e1e1e';
        bctx.lineWidth = 4.0;
        bctx.beginPath();
        bctx.arc(x + cw * 0.5, y + rh * 0.84, cw * 0.45, 0.08 * Math.PI, 0.92 * Math.PI);
        bctx.stroke();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildCityBrickPair(THREE, renderer, { repeat = [4, 2] } = {}) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#53585e';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#3c3c3c';
    bctx.fillRect(0, 0, S, S);

    const rows = 20;
    const cols = 8;
    const rh = S / rows;
    const cw = S / cols;

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const n = hash2(c * 11 + r, r * 5.7);
        const lum = Math.round(74 + n * 38);
        const warm = Math.round(lum + (hash2(r, c * 3.1) - 0.4) * 10);
        const cool = Math.round(lum + 5 + hash2(c, r * 2.3) * 8);
        cctx.fillStyle = `rgb(${warm},${lum + 2},${cool})`;
        cctx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

        // Weathered Hunan lake-humidity moss streak near bottom courses
        if (hash2(c * 7.1, r * 2.9) > 0.68) {
          cctx.fillStyle = 'rgba(48,68,52,0.18)';
          cctx.fillRect(x + 4, y + rh * 0.55, cw - 8, rh * 0.42);
        }

        const bv = Math.round(135 + n * 55);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }

      // Lime-sand mortar bed
      cctx.fillStyle = '#8b8a82';
      cctx.globalAlpha = 0.48;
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
    cctx.fillStyle = '#8b6252';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#585858';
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
        const cr = Math.round(122 + n * 38);
        const cg = Math.round(86 + n * 28);
        const cb = Math.round(70 + n * 22);
        cctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        cctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        const bv = Math.round(130 + n * 55);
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

function buildMarblePair(THREE, renderer, { repeat = [2, 2] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = '#e7e3d8';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#929292';
    bctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 36; i++) {
      cctx.strokeStyle = i % 2 === 0 ? 'rgba(155,152,144,0.22)' : 'rgba(255,254,250,0.34)';
      cctx.lineWidth = 1.2 + hash2(i, 4.1) * 3.0;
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
    // Ashlar panel border relief
    cctx.strokeStyle = 'rgba(110,106,98,0.34)';
    cctx.lineWidth = 3;
    cctx.strokeRect(4, 4, S - 8, S - 8);
    bctx.strokeStyle = '#505050';
    bctx.lineWidth = 5;
    bctx.strokeRect(4, 4, S - 8, S - 8);
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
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
    for (let i = 0; i < 120; i++) {
      const gx = hash2(i, 2.3) * S;
      const w = 1.0 + hash2(i, 8.1) * 2.4;
      cctx.strokeStyle = i % 3 === 0 ? hiHex : darkHex;
      cctx.globalAlpha = 0.14 + hash2(i, 5.7) * 0.16;
      cctx.lineWidth = w;
      cctx.beginPath();
      cctx.moveTo(gx, 0);
      for (let y = 0; y <= S; y += 48) {
        cctx.lineTo(gx + Math.sin(y * 0.02 + i) * 3.2, y);
      }
      cctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
      bctx.globalAlpha = 0.20;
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

function buildPolychromeBeamTexture(THREE, renderer) {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Qing-HuXiang Mineral Malachite & Ultramarine Polychrome Architrave (`青绿金线旋子彩画`)
    ctx.fillStyle = '#183d46';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#1e5749';
    ctx.fillRect(0, 32, w, h - 64);

    // Gilded `枋心` central scroll cartouche with auspicious Dongting cloud-scroll motifs
    ctx.fillStyle = '#142c44';
    ctx.fillRect(160, 44, w - 320, h - 88);

    ctx.strokeStyle = '#e7be62';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeRect(160, 44, w - 320, h - 88);

    // Golden lotus medallions & Xuanzi swirl petals (`旋子藻头`)
    for (const cx of [86, 260, 512, 764, 938]) {
      ctx.fillStyle = '#8b241d';
      ctx.beginPath();
      ctx.arc(cx, h * 0.5, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f2cc6c';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#f2cc6c';
      ctx.beginPath();
      ctx.arc(cx, h * 0.5, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [2, 1], isColor: true });
}

function buildLatticeWindowPair(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    // Warm golden-amber rice-paper interior glow backing
    cctx.fillStyle = '#f0cc85';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, S, S);

    // Crimson timber frame & intricate ice-ray/begonia lattice (`万字冰裂纹隔扇`)
    cctx.strokeStyle = '#6d1e17';
    cctx.lineWidth = 18;
    cctx.strokeRect(10, 10, S - 20, S - 20);
    bctx.strokeStyle = '#e4e4e4';
    bctx.lineWidth = 18;
    bctx.strokeRect(10, 10, S - 20, S - 20);

    // Lower solid wainscot kickboard (`裙板`)
    cctx.fillStyle = '#6d1e17';
    cctx.fillRect(10, S * 0.70, S - 20, S * 0.28);
    cctx.strokeStyle = '#dca952';
    cctx.lineWidth = 4;
    cctx.strokeRect(32, S * 0.74, S - 64, S * 0.20);

    // Upper translucent lattice mullions
    cctx.lineWidth = 7;
    bctx.lineWidth = 7;
    const step = 64;
    for (let x = step; x < S; x += step) {
      cctx.beginPath();
      cctx.moveTo(x, 12);
      cctx.lineTo(x, S * 0.70);
      cctx.stroke();
      bctx.beginPath();
      bctx.moveTo(x, 12);
      bctx.lineTo(x, S * 0.70);
      bctx.stroke();
    }
    for (let y = step; y < S * 0.70; y += step) {
      cctx.beginPath();
      cctx.moveTo(12, y);
      cctx.lineTo(S - 12, y);
      cctx.stroke();
      bctx.beginPath();
      bctx.moveTo(12, y);
      bctx.lineTo(S - 12, y);
      bctx.stroke();
    }
    // Decorative begonia circles at lattice centers
    cctx.lineWidth = 4;
    for (let y = step * 0.5; y < S * 0.68; y += step) {
      for (let x = step * 0.5; x < S; x += step) {
        cctx.beginPath();
        cctx.arc(x, y, 16, 0, Math.PI * 2);
        cctx.stroke();
      }
    }
  }
  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat: [2, 1], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [2, 1], isColor: false }),
  };
}

function buildPlaqueTexture(
  THREE,
  renderer,
  titleZh,
  { subZh = '', bgHex = '#101824', borderHex = '#e6bd5d', textHex = '#f7d87c' } = {}
) {
  const w = 1024;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 16;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#9c732a';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    ctx.fillStyle = textHex;
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 10;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = titleZh.length <= 3 ? 164 : titleZh.length <= 4 ? 138 : 112;
    ctx.font = `bold ${fontSize}px "Noto Serif SC", "Songti SC", "STSong", serif`;
    ctx.fillText(titleZh, w * 0.5, subZh ? h * 0.44 : h * 0.52);

    if (subZh) {
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#d9b96f';
      ctx.font = '500 34px "Noto Serif SC", "Songti SC", serif';
      ctx.fillText(subZh, w * 0.5, h * 0.80);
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
    ctx.strokeStyle = '#d8ae56';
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
      ctx.strokeStyle = 'rgba(216,174,86,0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w - 24 - (i + 1) * cw + 4, 30, cw - 8, h - 60);

      ctx.fillStyle = '#f2ce74';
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

  // 1. Imperial Golden Glazed Cylindrical Roof Tiles (`黄琉璃筒瓦将军盔顶`)
  const goldTile = buildGlazedTilePair(THREE, renderer, {
    darkHex: '#87570d',
    midHex: '#c98e1f',
    hiHex: '#f4ce5f',
    dripHex: '#633c08',
    repeat: [6, 4],
  });
  regT(goldTile.map);
  regT(goldTile.bumpMap);

  // 2. Emerald-Green Glazed Trim & Flanking Pavilion Roof Tiles (`翠绿琉璃瓦`)
  const greenTile = buildGlazedTilePair(THREE, renderer, {
    darkHex: '#124234',
    midHex: '#1f6c56',
    hiHex: '#3fa384',
    dripHex: '#0b2b22',
    repeat: [5, 4],
  });
  regT(greenTile.map);
  regT(greenTile.bumpMap);

  // 3. Hu-Xiang Slate-Grey Clay Tiles (`湖湘碑廊小青瓦`)
  const greyTile = buildGlazedTilePair(THREE, renderer, {
    darkHex: '#222a32',
    midHex: '#38434e',
    hiHex: '#5a6875',
    dripHex: '#161c22',
    repeat: [5, 4],
  });
  regT(greyTile.map);
  regT(greyTile.bumpMap);

  // 4. Baling Ancient City Grey-Brick Wall & Red Sandstone Base
  const cityBrick = buildCityBrickPair(THREE, renderer, { repeat: [6, 2] });
  regT(cityBrick.map);
  regT(cityBrick.bumpMap);

  const redSand = buildRedSandstonePair(THREE, renderer, { repeat: [3, 2] });
  regT(redSand.map);
  regT(redSand.bumpMap);

  const marble = buildMarblePair(THREE, renderer, { repeat: [2, 2] });
  regT(marble.map);
  regT(marble.bumpMap);

  // 5. Timber & Lacquer (`朱漆柱廊 / 金丝楠木通天柱 / 如意斗拱老木`)
  const crimsonWood = buildTimberPair(THREE, renderer, {
    baseHex: '#7d201a',
    darkHex: '#4a100c',
    hiHex: '#a53328',
    repeat: [1, 3],
  });
  regT(crimsonWood.map);
  regT(crimsonWood.bumpMap);

  const nanmuWood = buildTimberPair(THREE, renderer, {
    baseHex: '#734a28',
    darkHex: '#462a14',
    hiHex: '#9d6a3e',
    repeat: [1, 3],
  });
  regT(nanmuWood.map);
  regT(nanmuWood.bumpMap);

  const beamPolyTex = regT(buildPolychromeBeamTexture(THREE, renderer));
  const latticePair = buildLatticeWindowPair(THREE, renderer);
  regT(latticePair.map);
  regT(latticePair.bumpMap);

  const screenJiTex = regT(buildYueyangLouJiScreenTexture(THREE, renderer));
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
        // Golden sunset / full-moon "浮光跃金" wave sparkle path toward sun/moon azimuth
        vec3 reflDir = reflect(-viewDir, normalize(vec3(ripple * 0.085, 1.0, ripple * 0.065)));
        float sunSpec = pow(max(dot(reflDir, normalize(uWaterSunDir)), 0.0), 38.0);
        float broadGlow = pow(max(dot(reflDir, normalize(uWaterSunDir)), 0.0), 7.0) * 0.22;
        diffuseColor.rgb += uWaterGlowColor * (sunSpec * 0.95 + broadGlow) * (0.35 + uWaterSunsetMix * 0.85);
        // Gentle shoreline whitewave glint near x ≈ -18..-14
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
        bumpScale: 0.062,
        roughness: 0.24,
        metalness: 0.16,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
        side: THREE.DoubleSide,
      })
    ),
    greenGlazedTile: regM(
      new THREE.MeshPhysicalMaterial({
        map: greenTile.map,
        bumpMap: greenTile.bumpMap,
        bumpScale: 0.056,
        roughness: 0.26,
        metalness: 0.14,
        clearcoat: 0.80,
        clearcoatRoughness: 0.18,
        side: THREE.DoubleSide,
      })
    ),
    greyClayTile: regM(
      new THREE.MeshStandardMaterial({
        map: greyTile.map,
        bumpMap: greyTile.bumpMap,
        bumpScale: 0.048,
        roughness: 0.62,
        metalness: 0.10,
        side: THREE.DoubleSide,
      })
    ),
    goldRidgeGlaze: regM(
      new THREE.MeshPhysicalMaterial({
        color: 0xdca128,
        roughness: 0.22,
        metalness: 0.28,
        clearcoat: 0.88,
      })
    ),
    greenRidgeGlaze: regM(
      new THREE.MeshPhysicalMaterial({
        color: 0x1d7058,
        roughness: 0.24,
        metalness: 0.20,
        clearcoat: 0.82,
      })
    ),
    gildedBronze: regM(
      new THREE.MeshStandardMaterial({
        color: 0xe9bc4e,
        roughness: 0.22,
        metalness: 0.86,
      })
    ),
    agedBronze: regM(
      new THREE.MeshStandardMaterial({
        color: 0x625134,
        roughness: 0.38,
        metalness: 0.78,
      })
    ),
    balingCityBrick: regM(
      new THREE.MeshStandardMaterial({
        map: cityBrick.map,
        bumpMap: cityBrick.bumpMap,
        bumpScale: 0.055,
        roughness: 0.84,
        metalness: 0.04,
      })
    ),
    redSandstone: regM(
      new THREE.MeshStandardMaterial({
        map: redSand.map,
        bumpMap: redSand.bumpMap,
        bumpScale: 0.048,
        roughness: 0.80,
        metalness: 0.04,
      })
    ),
    whiteMarble: regM(
      new THREE.MeshStandardMaterial({
        map: marble.map,
        bumpMap: marble.bumpMap,
        bumpScale: 0.028,
        roughness: 0.56,
        metalness: 0.05,
      })
    ),
    bluestonePaving: regM(
      new THREE.MeshStandardMaterial({
        color: 0x737b7e,
        bumpMap: redSand.bumpMap,
        bumpScale: 0.024,
        roughness: 0.78,
        metalness: 0.05,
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
        bumpScale: 0.022,
        roughness: 0.38,
        metalness: 0.08,
      })
    ),
    nanmuPillar: regM(
      new THREE.MeshStandardMaterial({
        map: nanmuWood.map,
        bumpMap: nanmuWood.bumpMap,
        bumpScale: 0.028,
        roughness: 0.46,
        metalness: 0.06,
      })
    ),
    ruyiDougongTeal: regM(
      new THREE.MeshStandardMaterial({
        color: 0x225a58,
        roughness: 0.48,
        metalness: 0.12,
      })
    ),
    ruyiDougongGold: regM(
      new THREE.MeshStandardMaterial({
        color: 0xc9963c,
        roughness: 0.36,
        metalness: 0.42,
      })
    ),
    polychromeBeam: regM(
      new THREE.MeshStandardMaterial({
        map: beamPolyTex,
        roughness: 0.44,
        metalness: 0.12,
      })
    ),
    latticeWindow: regM(
      new THREE.MeshStandardMaterial({
        map: latticePair.map,
        bumpMap: latticePair.bumpMap,
        bumpScale: 0.036,
        emissive: 0xffa642,
        emissiveIntensity: 0.14,
        roughness: 0.50,
        metalness: 0.05,
      })
    ),
    yueyangLouJiScreen: regM(
      new THREE.MeshStandardMaterial({
        map: screenJiTex,
        roughness: 0.36,
        metalness: 0.24,
      })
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
      new THREE.MeshStandardMaterial({ map: plaqueYueyangTex, roughness: 0.32, metalness: 0.30 })
    ),
    plaqueBaling: regM(
      new THREE.MeshStandardMaterial({ map: plaqueBalingTex, roughness: 0.34, metalness: 0.26 })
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
        color: 0x4d3a2a,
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
        roughness: 0.48,
        metalness: 0.05,
      })
    ),
    boatHull: regM(
      new THREE.MeshStandardMaterial({
        color: 0x5c3c24,
        roughness: 0.72,
        metalness: 0.05,
      })
    ),
    boatSail: regM(
      new THREE.MeshStandardMaterial({
        color: 0xece3ce,
        roughness: 0.78,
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
  };

  return {
    materials,
    textures: {
      waterBump: waterBumpTex,
    },
    dispose() {
      for (const t of trackedTex) {
        if (t && typeof t.dispose === 'function') t.dispose();
      }
      for (const m of trackedMat) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
    },
  };
}
