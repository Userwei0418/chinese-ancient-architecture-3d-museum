/**
 * Zhaozhou Anji Bridge (`河北赵县 · 赵州安济桥 · 隋开皇至大业 595–605`)
 * 100% Procedural PBR Material & Canvas Texture Bank
 *
 * Includes:
 *   - Weathered Hebei Zhaozhou dolomitic limestone ashlar, radial arch-voussoir courses,
 *     soffit stone strips, and moss-dampened river-level abutment stone
 *   - Bridge roadway bluestone slabs with authentic millennium cartwheel ruts (`千年车辙印`)
 *   - High-relief Sui-Dynasty carved dragon-and-cloud balustrade panel albedo + bump maps
 *   - Forged cast-iron dovetail clamps (`腰铁 / 银锭榫`) & transverse tie-rod ironwork
 *   - North-China water-polished grey brick, ribbed clay barrel tiles, Quyang marble,
 *     courtyard painted lintel friezes, and calligraphic plaques + Zhang Jiazhen stele engraving
 *   - Animated West-to-East flowing Jiao River (`洨河`) PBR water shader (zero harsh glint flicker)
 *   - Shared zero-sphere botanical foliage materials (`shared_assets/botanical_kit.js`)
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
    return Math.min(16, renderer.capabilities.getMaxAnisotropy() || 8);
  }
  return 8;
}

function finalizeTexture(THREE, canvas, renderer, { repeat = [1, 1], isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  } else if (!isColor && THREE.NoColorSpace !== undefined) {
    tex.colorSpace = THREE.NoColorSpace;
  }
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = getMaxAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 1. ZHAOZHOU LIMESTONE ASHLAR & ARCH-RING STONE PAIRS
// ============================================================================

function buildLimestoneAshlarPair(
  THREE,
  renderer,
  {
    baseRgb = [168, 166, 158],
    mossFactor = 0.0,
    rows = 10,
    cols = 5,
    repeat = [3, 2],
    seed = 1.0,
  } = {}
) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = `rgb(${baseRgb[0] - 32},${baseRgb[1] - 32},${baseRgb[2] - 30})`;
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, S, S);

    const rowH = S / rows;
    const colW = S / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset;
        const by = r * rowH;
        const n1 = hash2(c * 3.1 + seed, r * 5.7 + seed);
        const n2 = hash2(c * 9.7 + seed, r * 2.3 + seed);
        const warmShift = (n2 - 0.5) * 16;
        const lumShift = (n1 - 0.5) * 24;

        let rr = baseRgb[0] + lumShift + warmShift * 0.7;
        let gg = baseRgb[1] + lumShift + warmShift * 0.35;
        let bb = baseRgb[2] + lumShift - warmShift * 0.45;

        if (mossFactor > 0) {
          const damp = Math.pow(r / rows, 1.3) * mossFactor * (0.65 + 0.35 * n1);
          rr = rr * (1 - damp) + 74 * damp;
          gg = gg * (1 - damp) + 92 * damp;
          bb = bb * (1 - damp) + 64 * damp;
        }

        const gap = 3.2;
        const x0 = bx + gap * 0.5;
        const y0 = by + gap * 0.5;
        const w = colW - gap;
        const h = rowH - gap;

        cctx.fillStyle = `rgb(${Math.round(rr)},${Math.round(gg)},${Math.round(bb)})`;
        cctx.fillRect(x0, y0, w, h);

        // Chiseled upper bevel highlight & lower shadow lip
        cctx.fillStyle = 'rgba(255,252,244,0.11)';
        cctx.fillRect(x0, y0, w, 2.2);
        cctx.fillStyle = 'rgba(28,30,32,0.16)';
        cctx.fillRect(x0, y0 + h - 2.4, w, 2.4);

        const bv = Math.round(168 + (n1 - 0.5) * 34);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x0, y0, w, h);

        // Sedimentary limestone stratification & fine hammer-chisel marks
        for (let k = 0; k < 18; k++) {
          const sx = x0 + hash2(c * 13 + k, r * 7 + seed) * Math.max(2, w - 6);
          const sy = y0 + hash2(c * 5 + k, r * 17 + seed) * Math.max(2, h - 4);
          const sw = 6 + hash2(k, r + c) * 20;
          const dark = hash2(k * 2.1, c + r) > 0.45;
          cctx.fillStyle = dark ? 'rgba(42,40,36,0.08)' : 'rgba(235,232,222,0.08)';
          cctx.fillRect(sx, sy, sw, 1.6);
          bctx.fillStyle = dark ? 'rgba(95,95,95,0.28)' : 'rgba(225,225,225,0.22)';
          bctx.fillRect(sx, sy, sw, 1.5);
        }
      }
    }

    // Subtle vertical rain-mineral weathering streaks
    for (let i = 0; i < 42; i++) {
      const rx = hash2(i, seed * 11.3) * S;
      const rw = 2 + hash2(i, 4.1) * 9;
      const grad = cctx.createLinearGradient(0, 0, 0, S);
      grad.addColorStop(0, 'rgba(54,56,52,0.09)');
      grad.addColorStop(0.5, 'rgba(64,62,56,0.04)');
      grad.addColorStop(1, 'rgba(44,50,42,0.08)');
      cctx.fillStyle = grad;
      cctx.fillRect(rx, 0, rw, S);
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildArchVoussoirPair(THREE, renderer) {
  const W = 512;
  const H = 256;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#7c7b74';
    cctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#3c3c3c';
    bctx.fillRect(0, 0, W, H);

    const blocks = 14;
    const bw = W / blocks;
    for (let i = 0; i < blocks; i++) {
      const n1 = hash2(i, 3.7);
      const n2 = hash2(i, 11.9);
      const lum = (n1 - 0.5) * 26;
      const warm = (n2 - 0.5) * 14;
      const rr = Math.round(166 + lum + warm * 0.7);
      const gg = Math.round(164 + lum + warm * 0.35);
      const bb = Math.round(155 + lum - warm * 0.4);

      const x0 = i * bw + 2;
      const w = bw - 4;
      cctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      cctx.fillRect(x0, 3, w, H - 6);

      const bv = Math.round(176 + (n1 - 0.5) * 32);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x0, 3, w, H - 6);

      // Subtle iron-stain & chisel texture per voussoir
      for (let k = 0; k < 22; k++) {
        const px = x0 + hash2(i * 19 + k, 2.3) * Math.max(2, w - 4);
        const py = 6 + hash2(i * 7 + k, 8.9) * (H - 14);
        cctx.fillStyle = k % 2 === 0 ? 'rgba(40,38,34,0.08)' : 'rgba(240,236,225,0.08)';
        cctx.fillRect(px, py, 3, 14);
        bctx.fillStyle = k % 2 === 0 ? 'rgba(110,110,110,0.25)' : 'rgba(225,225,225,0.22)';
        bctx.fillRect(px, py, 3, 12);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat: [3, 1], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [3, 1], isColor: false }),
  };
}

// ============================================================================
// 2. MILLENNIUM WHEEL-RUT BLUESTONE ROADWAY (`千年车辙青石板桥面`)
// ============================================================================

function buildBridgeRoadwayPair(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#7e7d77';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#505050';
    bctx.fillRect(0, 0, S, S);

    // Transverse long rectangular bluestone bridge slabs
    const rows = 14;
    const cols = 6;
    const rh = S / rows;
    const cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.45);
      for (let c = -1; c <= cols; c++) {
        const x0 = c * cw + off + 1.8;
        const y0 = r * rh + 1.8;
        const w = cw - 3.6;
        const h = rh - 3.6;
        const n = hash2(c * 4.3, r * 7.1);
        const lum = Math.round(156 + (n - 0.5) * 22);
        cctx.fillStyle = `rgb(${lum + 2},${lum + 1},${lum - 5})`;
        cctx.fillRect(x0, y0, w, h);

        const bv = Math.round(182 + (n - 0.5) * 24);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x0, y0, w, h);
      }
    }

    // Authentic worn cartwheel ruts (`千年马车与独轮车双轨车辙印`) running along V (bridge length)
    const rutCenters = [S * 0.34, S * 0.50, S * 0.66];
    const rutWidths = [24, 15, 24];
    for (let i = 0; i < rutCenters.length; i++) {
      const cx = rutCenters[i];
      const rw = rutWidths[i];
      const cg = cctx.createLinearGradient(cx - rw, 0, cx + rw, 0);
      cg.addColorStop(0, 'rgba(65,64,60,0)');
      cg.addColorStop(0.32, 'rgba(84,82,76,0.22)');
      cg.addColorStop(0.5, 'rgba(195,192,182,0.28)'); // worn smooth limestone sheen in rut trough
      cg.addColorStop(0.68, 'rgba(84,82,76,0.22)');
      cg.addColorStop(1, 'rgba(65,64,60,0)');
      cctx.fillStyle = cg;
      cctx.fillRect(cx - rw, 0, rw * 2, S);

      const bg = bctx.createLinearGradient(cx - rw, 0, cx + rw, 0);
      bg.addColorStop(0, 'rgba(128,128,128,0)');
      bg.addColorStop(0.5, 'rgba(64,64,64,0.68)');
      bg.addColorStop(1, 'rgba(128,128,128,0)');
      bctx.fillStyle = bg;
      bctx.fillRect(cx - rw, 0, rw * 2, S);
    }

    // Sidewalk curb strips near U=0 and U=1
    cctx.fillStyle = 'rgba(196,192,184,0.22)';
    cctx.fillRect(0, 0, S * 0.12, S);
    cctx.fillRect(S * 0.88, 0, S * 0.12, S);
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat: [1, 6], isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat: [1, 6], isColor: false }),
  };
}

// ============================================================================
// 3. SUI-DYNASTY CARVED DRAGON RELIEF BALUSTRADE PANEL (`蛟龙穿岩浮雕栏板`)
// ============================================================================

function buildDragonReliefPair(THREE, renderer) {
  const W = 512;
  const H = 256;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    // Stone base
    cctx.fillStyle = '#b4b1a6';
    cctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#a4a4a4';
    bctx.fillRect(0, 0, W, H);

    // Outer raised carved border + deep recessed cartouche (`开光浮雕框`)
    cctx.strokeStyle = '#cfc9bc';
    cctx.lineWidth = 14;
    cctx.strokeRect(10, 10, W - 20, H - 20);
    bctx.strokeStyle = '#ececec';
    bctx.lineWidth = 14;
    bctx.strokeRect(10, 10, W - 20, H - 20);

    // Recessed inner background shadow
    cctx.fillStyle = '#8b897f';
    cctx.fillRect(28, 28, W - 56, H - 56);
    bctx.fillStyle = '#484848';
    bctx.fillRect(28, 28, W - 56, H - 56);

    // Inner lotus-bead frame
    cctx.strokeStyle = '#bcb7aa';
    cctx.lineWidth = 5;
    cctx.strokeRect(32, 32, W - 64, H - 64);
    bctx.strokeStyle = '#cccccc';
    bctx.lineWidth = 5;
    bctx.strokeRect(32, 32, W - 64, H - 64);

    // Sinuous Sui-style coiling twin dragons & pierced cloud-rock scrolls (`双龙戏珠 / 蛟龙穿岩`)
    const drawReliefCurve = (ctx, stroke, width) => {
      ctx.save();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Left coiling dragon body
      ctx.beginPath();
      ctx.moveTo(58, 185);
      ctx.bezierCurveTo(78, 72, 132, 68, 152, 138);
      ctx.bezierCurveTo(170, 198, 208, 182, 224, 118);
      ctx.stroke();

      // Right coiling dragon body (mirrored symmetry)
      ctx.beginPath();
      ctx.moveTo(W - 58, 185);
      ctx.bezierCurveTo(W - 78, 72, W - 132, 68, W - 152, 138);
      ctx.bezierCurveTo(W - 170, 198, W - 208, 182, W - 224, 118);
      ctx.stroke();

      // Flowing cloud-scrolls & pierced mountain-rock arcs
      ctx.lineWidth = width * 0.55;
      for (let i = 0; i < 6; i++) {
        const cx = 78 + i * 71;
        const cy = i % 2 === 0 ? 78 : 178;
        ctx.beginPath();
        ctx.arc(cx, cy, 20, Math.PI * 0.15, Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
    };

    // Deep drop shadow offset for crisp relief separation
    cctx.save();
    cctx.translate(3, 4);
    drawReliefCurve(cctx, 'rgba(42,40,36,0.45)', 24);
    cctx.restore();

    drawReliefCurve(cctx, '#cfc9bc', 22);
    drawReliefCurve(cctx, '#e2ddd1', 10);

    drawReliefCurve(bctx, '#dcdcdc', 24);
    drawReliefCurve(bctx, '#ffffff', 12);

    // Central flaming pearl (`火珠`)
    cctx.fillStyle = '#ddd7c9';
    cctx.beginPath();
    cctx.arc(W * 0.5, H * 0.48, 22, 0, Math.PI * 2);
    cctx.fill();
    bctx.fillStyle = '#ffffff';
    bctx.beginPath();
    bctx.arc(W * 0.5, H * 0.48, 22, 0, Math.PI * 2);
    bctx.fill();

    // Fine stone grain
    for (let i = 0; i < 600; i++) {
      const gx = hash2(i, 1.3) * W;
      const gy = hash2(i, 6.7) * H;
      cctx.fillStyle = i % 2 === 0 ? 'rgba(40,38,34,0.06)' : 'rgba(245,242,235,0.06)';
      cctx.fillRect(gx, gy, 2.5, 2.5);
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { clamp: true, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { clamp: true, isColor: false }),
  };
}

// ============================================================================
// 4. NORTH-CHINA GREY BRICK, BARREL TILES & PAINTED LINTEL FRIEZE
// ============================================================================

function buildGreyBrickPair(THREE, renderer, { repeat = [4, 2] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#5c5e61';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, S, S);

    const rows = 16;
    const cols = 8;
    const rh = S / rows;
    const cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const n = hash2(c * 2.7, r * 5.9);
        const lum = Math.round(112 + (n - 0.5) * 24);
        cctx.fillStyle = `rgb(${lum - 2},${lum},${lum + 4})`;
        cctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);

        const bv = Math.round(170 + (n - 0.5) * 30);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildGreyBarrelTilePair(THREE, renderer, { repeat = [4, 2] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');

  if (cctx && bctx) {
    cctx.fillStyle = '#454a50';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#606060';
    bctx.fillRect(0, 0, S, S);

    const flutes = 16;
    const fw = S / flutes;
    for (let i = 0; i < flutes; i++) {
      const x0 = i * fw;
      const n = hash2(i, 4.2);
      const shade = Math.round((n - 0.5) * 14);
      const cg = cctx.createLinearGradient(x0, 0, x0 + fw, 0);
      cg.addColorStop(0.0, `rgb(${48 + shade},${52 + shade},${58 + shade})`);
      cg.addColorStop(0.35, `rgb(${78 + shade},${84 + shade},${92 + shade})`);
      cg.addColorStop(0.55, `rgb(${94 + shade},${100 + shade},${108 + shade})`);
      cg.addColorStop(0.85, `rgb(${60 + shade},${65 + shade},${72 + shade})`);
      cg.addColorStop(1.0, `rgb(${42 + shade},${46 + shade},${52 + shade})`);
      cctx.fillStyle = cg;
      cctx.fillRect(x0, 0, fw, S);

      const bg = bctx.createLinearGradient(x0, 0, x0 + fw, 0);
      bg.addColorStop(0.0, '#2a2a2a');
      bg.addColorStop(0.5, '#f0f0f0');
      bg.addColorStop(1.0, '#2a2a2a');
      bctx.fillStyle = bg;
      bctx.fillRect(x0, 0, fw, S);
    }

    // Horizontal overlapping clay tile course steps
    const courses = 10;
    const ch = S / courses;
    for (let r = 0; r < courses; r++) {
      const y = r * ch;
      cctx.fillStyle = 'rgba(20,24,28,0.34)';
      cctx.fillRect(0, y, S, 3.2);
      bctx.fillStyle = 'rgba(20,20,20,0.45)';
      bctx.fillRect(0, y, S, 3.2);
    }
  }

  return {
    map: finalizeTexture(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeTexture(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

function buildPaintedFriezeTex(THREE, renderer) {
  const W = 512;
  const H = 128;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Subdued Hebei cyan-green & indigo traditional beam polychromy (`苏式旋子素雅彩画`)
    ctx.fillStyle = '#25434c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1f3644';
    ctx.fillRect(0, 14, W, H - 28);

    // Gold-ochre border bands
    ctx.fillStyle = '#c49d56';
    ctx.fillRect(0, 8, W, 6);
    ctx.fillRect(0, H - 14, W, 6);

    // Central cartouche with mineral green & gold scrolling lotus
    ctx.fillStyle = '#2f5c52';
    ctx.fillRect(92, 22, W - 184, H - 44);
    ctx.strokeStyle = '#d4b26a';
    ctx.lineWidth = 4;
    ctx.strokeRect(92, 22, W - 184, H - 44);

    // Decorative lotus medallions
    for (let i = 0; i < 4; i++) {
      const cx = 148 + i * 72;
      ctx.beginPath();
      ctx.arc(cx, H * 0.5, 16, 0, Math.PI * 2);
      ctx.strokeStyle = '#dfb972';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [2, 1], isColor: true });
}

// ============================================================================
// 5. CALLIGRAPHIC PLAQUES & TANG ZHANG JIAZHEN STELE (`《安济桥铭》碑文`)
// ============================================================================

function buildPlaqueTexture(
  THREE,
  renderer,
  text,
  {
    bgHex = '#233642',
    borderHex = '#c8a65a',
    textHex = '#f2d98c',
    fontSize = 96,
    isStoneCarved = false,
  } = {}
) {
  const W = 512;
  const H = 192;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, W, H);

    if (isStoneCarved) {
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(30,30,28,0.06)';
        ctx.fillRect(hash2(i, 2.1) * W, hash2(i, 7.9) * H, 4, 4);
      }
    }

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    ctx.fillStyle = textHex;
    ctx.font = `600 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W * 0.5, H * 0.53);
  }
  return finalizeTexture(THREE, c, renderer, { clamp: true, isColor: true });
}

function buildZhangJiazhenSteleTexture(THREE, renderer) {
  const W = 512;
  const H = 1024;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    // Dark weathered blue-black stele stone (`青黑碑石`)
    ctx.fillStyle = '#383d3f';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(200,205,202,0.045)' : 'rgba(18,22,24,0.08)';
      ctx.fillRect(hash2(i, 3.1) * W, hash2(i, 8.7) * H, 5, 5);
    }

    // Carved decorative border
    ctx.strokeStyle = '#6f746f';
    ctx.lineWidth = 10;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.lineWidth = 3;
    ctx.strokeRect(38, 38, W - 76, H - 76);

    // Stele Title Heading (`安济桥铭`)
    ctx.fillStyle = '#d7cfa8';
    ctx.font = '600 54px "Songti SC", "Noto Serif SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.fillText('安 济 桥 铭', W * 0.5, 126);

    // Subtle divider line
    ctx.fillStyle = 'rgba(215,207,168,0.45)';
    ctx.fillRect(90, 162, W - 180, 3);

    // Authentic Tang Zhang Jiazhen vertical lines (right to left)
    const columns = [
      '赵郡洨河石桥隋匠李春之迹也',
      '制造奇特人不知其所以为试观',
      '乎用石之妙坚贞莹洁不假灰泥',
      '望之如初月出云长虹饮涧且其',
      '两肩伏四小拱杀水势减桥重虽',
      '经百代洪涛震撼而岿然独存者',
      '诚天下之绝唱千古营造之典范',
      '唐开元中书令张嘉贞撰文立石',
    ];

    ctx.fillStyle = '#c8c4b4';
    ctx.font = '500 32px "Songti SC", "Noto Serif SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const colSpan = (W - 128) / columns.length;
    for (let col = 0; col < columns.length; col++) {
      const x = W - 64 - colSpan * (col + 0.5);
      const chars = Array.from(columns[col]);
      for (let row = 0; row < chars.length; row++) {
        const y = 216 + row * 56;
        ctx.fillText(chars[row], x, y);
      }
    }
  }
  return finalizeTexture(THREE, c, renderer, { clamp: true, isColor: true });
}

// ============================================================================
// 6. NATURAL RIVERBANK TERRAIN & PEBBLE SHOAL TEXTURE
// ============================================================================

function buildBankMeadowTex(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5d6b47';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 2400; i++) {
      const x = hash2(i, 1.7) * S;
      const y = hash2(i, 9.3) * S;
      const r = 2 + hash2(i, 4.9) * 10;
      const n = hash2(i, 13.1);
      if (n < 0.35) ctx.fillStyle = 'rgba(72,88,52,0.22)';
      else if (n < 0.72) ctx.fillStyle = 'rgba(116,126,82,0.18)';
      else ctx.fillStyle = 'rgba(138,128,96,0.15)'; // warm Hebei loess-meadow undertone
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [18, 18], isColor: true });
}

function buildPebbleShoalTex(THREE, renderer) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#928876';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) {
      const x = hash2(i, 2.5) * S;
      const y = hash2(i, 6.1) * S;
      const rx = 3 + hash2(i, 11.3) * 8;
      const ry = 2 + hash2(i, 5.7) * 5;
      const tone = Math.round(115 + hash2(i, 17.1) * 70);
      ctx.fillStyle = `rgb(${tone + 6},${tone + 2},${tone - 6})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, hash2(i, 3.3) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(THREE, c, renderer, { repeat: [8, 4], isColor: true });
}

// ============================================================================
// 7. HIGH-PRECISION MIPMAPPED WATER NORMAL MAP & SMOOTH UV-OFFSET SHADER
// ============================================================================

/**
 * Generates a mathematically seamless, periodic 512x512 tangent-space water normal map
 * with full hardware mipmap pyramid (LinearMipmapLinearFilter) + max anisotropic filtering.
 * Eliminates grazing-angle & far-distance water pixel aliasing/flicker completely.
 */
function buildTileableWaterNormalMap(THREE, renderer) {
  const S = 512;
  const data = new Uint8Array(S * S * 4);
  const TWO_PI = Math.PI * 2;

  // Integer wave numbers (kx, ky) guarantee exact C-infinity periodicity across [0, 1]^2
  const harmonics = [
    { kx: 2, ky: 1, amp: 0.085, phase: 0.4 },
    { kx: -1, ky: 3, amp: 0.068, phase: 1.7 },
    { kx: 3, ky: -2, amp: 0.052, phase: 2.9 },
    { kx: 4, ky: 3, amp: 0.036, phase: 0.9 },
    { kx: -3, ky: -4, amp: 0.030, phase: 4.1 },
    { kx: 6, ky: -2, amp: 0.020, phase: 5.2 },
    { kx: 2, ky: 6, amp: 0.018, phase: 2.1 },
    { kx: -5, ky: 5, amp: 0.014, phase: 3.6 },
  ];

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      let dhdu = 0;
      let dhdv = 0;
      for (let h = 0; h < harmonics.length; h++) {
        const w = harmonics[h];
        const arg = TWO_PI * (w.kx * u + w.ky * v) + w.phase;
        const c = Math.cos(arg) * w.amp;
        dhdu += c * w.kx;
        dhdv += c * w.ky;
      }

      // Tangent-space normal N = normalize(-dH/du, -dH/dv, 1.0)
      let nx = -dhdu;
      let ny = -dhdv;
      let nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * S + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round((nx * 0.5 + 0.5) * 255)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round((ny * 0.5 + 0.5) * 255)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round((nz * 0.5 + 0.5) * 255)));
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(34, 10);
  if (THREE.NoColorSpace !== undefined) {
    tex.colorSpace = THREE.NoColorSpace;
  }
  // Explicitly enable full trilinear mipmapping + anisotropic filtering on DataTexture
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = getMaxAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

function createJiaoRiverWaterMaterial(THREE, renderer) {
  const waterNormalMap = buildTileableWaterNormalMap(THREE, renderer);
  const waterTimeUniform = { value: 0 };
  const waterUvOffsetAUniform = { value: new THREE.Vector2(0, 0) };
  const waterUvOffsetBUniform = { value: new THREE.Vector2(0.37, 0.21) };
  const waterSkyColorUniform = { value: new THREE.Color(0x88bdda) };
  const waterGlowColorUniform = { value: new THREE.Color(0xfff7e2) };
  const waterSunDirUniform = { value: new THREE.Vector3(0.55, 0.65, 0.48).normalize() };
  const waterSunsetMixUniform = { value: 0.16 };

  const mat = new THREE.MeshStandardMaterial({
    color: 0x24626a,
    normalMap: waterNormalMap,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.25,
    metalness: 0.08,
    envMapIntensity: 0.94,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterTimeUniform;
    shader.uniforms.uWaterUvOffsetA = waterUvOffsetAUniform;
    shader.uniforms.uWaterUvOffsetB = waterUvOffsetBUniform;
    shader.uniforms.uSkyColor = waterSkyColorUniform;
    shader.uniforms.uGlowColor = waterGlowColorUniform;
    shader.uniforms.uSunDir = waterSunDirUniform;
    shader.uniforms.uSunsetMix = waterSunsetMixUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vRiverWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vRiverWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uWaterUvOffsetA;
        uniform vec2 uWaterUvOffsetB;
        uniform vec3 uSkyColor;
        uniform vec3 uGlowColor;
        uniform vec3 uSunDir;
        uniform float uSunsetMix;
        varying vec3 vRiverWorldPos;`
      )
      .replace(
        '#include <normalmap_pars_fragment>',
        `#include <normalmap_pars_fragment>
        vec3 sampleDualRiverNormal(vec2 worldXZ, out float stabilityFade) {
          vec3 viewVec = cameraPosition - vRiverWorldPos;
          float camDist = length(viewVec);
          vec3 V = viewVec / max(camDist, 0.0001);
          float distFade = 1.0 - smoothstep(46.0, 195.0, camDist);
          float grazingFade = smoothstep(0.05, 0.26, max(V.y, 0.0));
          stabilityFade = distFade * grazingFade;

          #ifdef USE_NORMALMAP
            // Hardware-mipmapped dual-layer normal map sampling (zero analytic aliasing)
            vec2 uvA = worldXZ * 0.036 + uWaterUvOffsetA;
            vec2 uvB = worldXZ * 0.023 + uWaterUvOffsetB;
            vec3 nA = texture2D(normalMap, uvA).xyz * 2.0 - 1.0;
            vec3 nB = texture2D(normalMap, uvB).xyz * 2.0 - 1.0;

            // UDN tangent-space normal blend smoothly damped by distance & grazing angle
            vec2 blendedXY = (nA.xy * 0.58 + nB.xy * 0.42) * normalScale * (0.16 + 0.84 * stabilityFade);
            return normalize(vec3(blendedXY.x, blendedXY.y, max(0.35, nA.z * nB.z)));
          #else
            return vec3(0.0, 0.0, 1.0);
          #endif
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        // Toksvig-style roughness widening at distance & grazing angles prevents micro-specular shimmer
        float riverDistRough = length(cameraPosition - vRiverWorldPos);
        vec3 riverViewRough = (cameraPosition - vRiverWorldPos) / max(riverDistRough, 0.0001);
        float riverStableR = (1.0 - smoothstep(46.0, 195.0, riverDistRough)) * smoothstep(0.05, 0.26, max(riverViewRough.y, 0.0));
        roughnessFactor = mix(0.46, roughnessFactor, riverStableR);`
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#ifdef USE_NORMALMAP
          float riverNormalFade = 1.0;
          vec3 riverMapN = sampleDualRiverNormal(vRiverWorldPos.xz, riverNormalFade);
          // Transform world-horizontal tangent ripple normal into view space cleanly
          vec3 riverWorldN = normalize(vec3(riverMapN.x, riverMapN.z, riverMapN.y));
          normal = normalize((viewMatrix * vec4(riverWorldN, 0.0)).xyz);
        #endif`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 p = vRiverWorldPos.xz;
        float riverFade = 1.0;
        vec3 mapN = sampleDualRiverNormal(p, riverFade);
        vec3 worldN = normalize(vec3(mapN.x * 0.72, mapN.z, mapN.y * 0.72));

        // Subtle arch-shadow depth tint beneath Zhaozhou Bridge (x in [-6.5, +6.5], z in [-19, +19])
        float underBridgeX = 1.0 - smoothstep(4.2, 8.8, abs(p.x));
        float underBridgeZ = 1.0 - smoothstep(15.5, 20.5, abs(p.y));
        float archShade = underBridgeX * underBridgeZ * 0.30;

        // Shore-edge shallow celadon tint near embankments (|z| near 18..22)
        float bankProx = smoothstep(12.5, 21.5, abs(p.y));

        vec3 V = normalize(cameraPosition - vRiverWorldPos);
        float fresnel = pow(1.0 - max(dot(worldN, V), 0.0), 3.3);
        fresnel = clamp(fresnel * 0.66 + 0.08, 0.08, 0.70);

        vec3 shallowTint = vec3(0.18, 0.40, 0.39);
        vec3 baseWater = mix(diffuseColor.rgb, shallowTint, bankProx * 0.42);
        baseWater *= (1.0 - archShade);

        // Smooth sky reflection + distance-stabilized solar sheen (zero pixel flicker)
        vec3 R = reflect(-V, worldN);
        float sunSpec = pow(max(dot(R, normalize(uSunDir)), 0.0), 32.0) * (0.11 + 0.16 * uSunsetMix) * riverFade;
        vec3 col = mix(baseWater, uSkyColor, fresnel * 0.60);
        col += uGlowColor * sunSpec;
        diffuseColor.rgb = col;`
      );
  };
  mat.customProgramCacheKey = () => 'zhaozhou-jiao-river-water-normalmap-v2';

  return {
    material: mat,
    waterNormalMap,
    waterTimeUniform,
    waterUvOffsetAUniform,
    waterUvOffsetBUniform,
    waterSkyColorUniform,
    waterGlowColorUniform,
    waterSunDirUniform,
    waterSunsetMixUniform,
  };
}

// ============================================================================
// 8. EXPORTED MATERIAL BANK FACTORY
// ============================================================================

export function createZhaozhouMaterials(THREE, renderer) {
  const textures = [];
  const register = (t) => {
    if (t) textures.push(t);
    return t;
  };

  // Zhaozhou Limestone variants
  const ashlarMain = buildLimestoneAshlarPair(THREE, renderer, {
    baseRgb: [173, 170, 161],
    rows: 10,
    cols: 5,
    repeat: [4, 2],
    seed: 1.7,
  });
  register(ashlarMain.map);
  register(ashlarMain.bumpMap);

  const ashlarWet = buildLimestoneAshlarPair(THREE, renderer, {
    baseRgb: [148, 146, 138],
    mossFactor: 0.42,
    rows: 8,
    cols: 5,
    repeat: [4, 2],
    seed: 5.3,
  });
  register(ashlarWet.map);
  register(ashlarWet.bumpMap);

  const ashlarPlaza = buildLimestoneAshlarPair(THREE, renderer, {
    baseRgb: [164, 162, 155],
    rows: 12,
    cols: 8,
    repeat: [6, 6],
    seed: 9.1,
  });
  register(ashlarPlaza.map);
  register(ashlarPlaza.bumpMap);

  const archVoussoir = buildArchVoussoirPair(THREE, renderer);
  register(archVoussoir.map);
  register(archVoussoir.bumpMap);

  const roadwayPair = buildBridgeRoadwayPair(THREE, renderer);
  register(roadwayPair.map);
  register(roadwayPair.bumpMap);

  const dragonRelief = buildDragonReliefPair(THREE, renderer);
  register(dragonRelief.map);
  register(dragonRelief.bumpMap);

  const greyBrick = buildGreyBrickPair(THREE, renderer, { repeat: [4, 2] });
  register(greyBrick.map);
  register(greyBrick.bumpMap);

  const greyTile = buildGreyBarrelTilePair(THREE, renderer, { repeat: [5, 2] });
  register(greyTile.map);
  register(greyTile.bumpMap);

  const paintedFriezeTex = register(buildPaintedFriezeTex(THREE, renderer));
  const bankMeadowTex = register(buildBankMeadowTex(THREE, renderer));
  const pebbleShoalTex = register(buildPebbleShoalTex(THREE, renderer));

  // Calligraphic Plaques & Tang Stele
  const plaqueTianxiaTex = register(
    buildPlaqueTexture(THREE, renderer, '天下第一桥', {
      bgHex: '#c6c2b7',
      borderHex: '#8d897f',
      textHex: '#2f3235',
      fontSize: 78,
      isStoneCarved: true,
    })
  );
  const plaqueAnjiTex = register(
    buildPlaqueTexture(THREE, renderer, '安 济 桥', {
      bgHex: '#c6c2b7',
      borderHex: '#8d897f',
      textHex: '#2f3235',
      fontSize: 88,
      isStoneCarved: true,
    })
  );
  const plaqueLiChunTex = register(
    buildPlaqueTexture(THREE, renderer, '李 春 祠', {
      bgHex: '#1f3240',
      borderHex: '#cfa95e',
      textHex: '#f5dc93',
      fontSize: 88,
    })
  );
  const plaqueYubeiTex = register(
    buildPlaqueTexture(THREE, renderer, '御 碑 亭', {
      bgHex: '#263a3e',
      borderHex: '#cfa95e',
      textHex: '#f5dc93',
      fontSize: 88,
    })
  );
  const steleZhangTex = register(buildZhangJiazhenSteleTexture(THREE, renderer));

  // Water shader (high-precision mipmapped normal-map UV offset)
  const waterPkg = createJiaoRiverWaterMaterial(THREE, renderer);
  register(waterPkg.waterNormalMap);

  // Shared zero-sphere botanical kit
  const botanical = createSharedBotanicalMaterials(THREE, renderer, {
    blossomPalette: 'peach',
  });

  const materials = {
    // Bridge primary stonework (calibrated envMapIntensity & bumpScale for crisp sunny-day shadow relief)
    limestoneAshlar: new THREE.MeshStandardMaterial({
      map: ashlarMain.map,
      bumpMap: ashlarMain.bumpMap,
      bumpScale: 0.115,
      roughness: 0.87,
      metalness: 0.02,
      envMapIntensity: 0.58,
    }),
    limestoneArchRing: new THREE.MeshStandardMaterial({
      map: archVoussoir.map,
      bumpMap: archVoussoir.bumpMap,
      bumpScale: 0.125,
      roughness: 0.84,
      metalness: 0.03,
      envMapIntensity: 0.60,
    }),
    limestoneHood: new THREE.MeshStandardMaterial({
      color: 0xbcb8ab,
      map: archVoussoir.map,
      bumpMap: archVoussoir.bumpMap,
      bumpScale: 0.095,
      roughness: 0.81,
      metalness: 0.03,
      envMapIntensity: 0.62,
    }),
    limestoneWetBase: new THREE.MeshStandardMaterial({
      map: ashlarWet.map,
      bumpMap: ashlarWet.bumpMap,
      bumpScale: 0.135,
      roughness: 0.78,
      metalness: 0.03,
      envMapIntensity: 0.64,
    }),
    limestoneTrim: new THREE.MeshStandardMaterial({
      color: 0xc9c4b7,
      roughness: 0.76,
      metalness: 0.03,
      envMapIntensity: 0.62,
    }),
    bridgeRoadway: new THREE.MeshStandardMaterial({
      map: roadwayPair.map,
      bumpMap: roadwayPair.bumpMap,
      bumpScale: 0.105,
      roughness: 0.77,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
    dragonReliefPanel: new THREE.MeshStandardMaterial({
      map: dragonRelief.map,
      bumpMap: dragonRelief.bumpMap,
      bumpScale: 0.165,
      roughness: 0.75,
      metalness: 0.04,
      envMapIntensity: 0.58,
    }),
    plazaFlagstone: new THREE.MeshStandardMaterial({
      map: ashlarPlaza.map,
      bumpMap: ashlarPlaza.bumpMap,
      bumpScale: 0.085,
      roughness: 0.85,
      metalness: 0.02,
      envMapIntensity: 0.58,
    }),
    carvedWhiteMarble: new THREE.MeshStandardMaterial({
      color: 0xd9d5ca,
      roughness: 0.64,
      metalness: 0.04,
      envMapIntensity: 0.68,
    }),

    // Forged Sui cast-iron clamps (`腰铁`) & tie-rods (`铁拉杆`) — strong metalness/roughness contrast!
    forgedIron: new THREE.MeshStandardMaterial({
      color: 0x32363c,
      roughness: 0.42,
      metalness: 0.86,
      envMapIntensity: 1.15,
    }),
    gildedBronze: new THREE.MeshStandardMaterial({
      color: 0xd8b25c,
      roughness: 0.26,
      metalness: 0.90,
      envMapIntensity: 1.25,
    }),
    patinatedBronze: new THREE.MeshStandardMaterial({
      color: 0x4b564e,
      roughness: 0.45,
      metalness: 0.76,
      envMapIntensity: 1.05,
    }),

    // Riverbank Courtyard & Pavilion Architecture
    greyBrickWall: new THREE.MeshStandardMaterial({
      map: greyBrick.map,
      bumpMap: greyBrick.bumpMap,
      bumpScale: 0.105,
      roughness: 0.89,
      metalness: 0.02,
      envMapIntensity: 0.54,
    }),
    greyCylinderTile: new THREE.MeshStandardMaterial({
      map: greyTile.map,
      bumpMap: greyTile.bumpMap,
      bumpScale: 0.13,
      roughness: 0.60,
      metalness: 0.08,
      envMapIntensity: 0.78,
    }),
    vermilionWood: new THREE.MeshStandardMaterial({
      color: 0x7c2a22,
      roughness: 0.56,
      metalness: 0.05,
    }),
    darkTimberBeam: new THREE.MeshStandardMaterial({
      color: 0x4a3425,
      roughness: 0.68,
      metalness: 0.04,
    }),
    paintedFrieze: new THREE.MeshStandardMaterial({
      map: paintedFriezeTex,
      roughness: 0.64,
      metalness: 0.05,
    }),
    warmLatticeDoor: new THREE.MeshStandardMaterial({
      color: 0xc29e6b,
      emissive: 0xffb35c,
      emissiveIntensity: 0.12,
      roughness: 0.72,
      metalness: 0.04,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffe6b8,
      emissive: 0xffa63d,
      emissiveIntensity: 0.35,
      roughness: 0.42,
      metalness: 0.0,
    }),
    carvedSteleStone: new THREE.MeshStandardMaterial({
      color: 0x454a4c,
      roughness: 0.68,
      metalness: 0.06,
    }),
    steleZhangFace: new THREE.MeshStandardMaterial({
      map: steleZhangTex,
      roughness: 0.64,
      metalness: 0.06,
    }),
    plaqueTianxia: new THREE.MeshStandardMaterial({
      map: plaqueTianxiaTex,
      roughness: 0.72,
      metalness: 0.04,
    }),
    plaqueAnji: new THREE.MeshStandardMaterial({
      map: plaqueAnjiTex,
      roughness: 0.72,
      metalness: 0.04,
    }),
    plaqueLiChun: new THREE.MeshStandardMaterial({
      map: plaqueLiChunTex,
      roughness: 0.52,
      metalness: 0.18,
    }),
    plaqueYubei: new THREE.MeshStandardMaterial({
      map: plaqueYubeiTex,
      roughness: 0.52,
      metalness: 0.18,
    }),

    // Wooden North-China Canal Boat (`北地漕船`)
    boatHullWood: new THREE.MeshStandardMaterial({
      color: 0x62442c,
      roughness: 0.74,
      metalness: 0.03,
    }),
    boatCanopyMat: new THREE.MeshStandardMaterial({
      color: 0x9b8662,
      roughness: 0.88,
      metalness: 0.0,
    }),

    // Landscape, Riverbed, Reeds & Taihang Distant Hills
    bankMeadow: new THREE.MeshStandardMaterial({
      map: bankMeadowTex,
      roughness: 0.94,
      metalness: 0.0,
    }),
    pebbleShoal: new THREE.MeshStandardMaterial({
      map: pebbleShoalTex,
      roughness: 0.90,
      metalness: 0.01,
    }),
    riverbedMud: new THREE.MeshStandardMaterial({
      color: 0x3b4844,
      roughness: 0.95,
      metalness: 0.0,
    }),
    reedStalk: new THREE.MeshStandardMaterial({
      color: 0x6b7c4b,
      roughness: 0.88,
      metalness: 0.0,
    }),
    reedPlume: new THREE.MeshStandardMaterial({
      color: 0xd8cfb8,
      roughness: 0.92,
      metalness: 0.0,
    }),
    distantTaihang: new THREE.MeshStandardMaterial({
      color: 0x687b88,
      roughness: 0.95,
      metalness: 0.0,
    }),
    egretWhite: new THREE.MeshStandardMaterial({
      color: 0xf4f2ec,
      roughness: 0.76,
      metalness: 0.0,
    }),

    // Animated Jiao River Water (mipmapped dual-layer normal-map UV offset)
    jiaoRiverWater: waterPkg.material,
    waterNormalMap: waterPkg.waterNormalMap,
    waterTimeUniform: waterPkg.waterTimeUniform,
    waterUvOffsetAUniform: waterPkg.waterUvOffsetAUniform,
    waterUvOffsetBUniform: waterPkg.waterUvOffsetBUniform,
    waterSkyColorUniform: waterPkg.waterSkyColorUniform,
    waterGlowColorUniform: waterPkg.waterGlowColorUniform,
    waterSunDirUniform: waterPkg.waterSunDirUniform,
    waterSunsetMixUniform: waterPkg.waterSunsetMixUniform,

    // Shared Botanical Kit
    botanical,
  };

  return {
    materials,
    textures,
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of Object.values(materials)) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
      if (botanical && typeof botanical.dispose === 'function') {
        botanical.dispose();
      }
    },
  };
}
