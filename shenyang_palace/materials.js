/**
 * Shenyang Imperial Palace (`辽宁沈阳 · 沈阳故宫大政殿与十王亭 · 关东流派`)
 * High-Craft Museum-Realism 1024px Procedural Canvas PBR Materials Library (v2 Overhaul)
 *
 * Tactile Realism Upgrades:
 *   - `MeshPhysicalMaterial` ceramic `clearcoat` on `黄琉璃瓦绿剪边` & emerald glazed dragons
 *   - Authentic kiln-fired ochre-gold & deep royal-jade tones (zero plastic/neon saturation)
 *   - 1024px weathered Liaodong blue-grey brick with mortar depth, salt efflorescence & cornice rainwater streaks
 *   - 1024px aged courtyard granite flagstones with stone-grain variation, micro-cracks & dusty joints
 *   - 1024px textured Liaodong earth/steppe surround (zero flat untextured green!)
 *   - Historic cinnabar-oxblood palace plaster & lacquered timber grain + warm weathered marble
 *   - Shared Zero-Sphere Botanical Materials (`../shared_assets/botanical_kit.js`)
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
// 1. KILN-FIRED `黄琉璃瓦绿剪边` & `布瓦绿剪边` GLAZED ROOF TILES (1024px)
// ============================================================================
function buildGlazedBorderRoofSet(THREE, renderer, { baseMode = 'yellow', borderRatio = 0.22 } = {}) {
  const S = baseMode === 'yellow' ? 1024 : 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');

  if (c && b && r) {
    const isYellow = baseMode === 'yellow';
    const cols = isYellow ? 26 : 18;
    const rows = isYellow ? 16 : 11;
    const colW = S / cols;
    const rowH = S / rows;
    const borderStartY = S * (1 - borderRatio);

    c.fillStyle = isYellow ? '#b9821f' : '#43484c';
    c.fillRect(0, 0, S, borderStartY);
    c.fillStyle = '#185437';
    c.fillRect(0, borderStartY, S, S - borderStartY);

    b.fillStyle = '#7c7c7c';
    b.fillRect(0, 0, S, S);
    r.fillStyle = isYellow ? '#585858' : '#a8a8a8';
    r.fillRect(0, 0, S, borderStartY);
    r.fillStyle = '#4e4e4e';
    r.fillRect(0, borderStartY, S, S - borderStartY);

    // Individual corrugated `筒瓦` & concave `板瓦` troughs with kiln-fired variation
    for (let i = 0; i < cols; i++) {
      const x = i * colW;
      const gMain = c.createLinearGradient(x, 0, x + colW, 0);
      if (isYellow) {
        gMain.addColorStop(0.0, '#5a3a0b');
        gMain.addColorStop(0.14, '#a67018');
        gMain.addColorStop(0.32, '#c88d22');
        gMain.addColorStop(0.50, '#e9ba49');
        gMain.addColorStop(0.68, '#be831d');
        gMain.addColorStop(0.86, '#7a5110');
        gMain.addColorStop(1.0, '#4d3008');
      } else {
        gMain.addColorStop(0.0, '#222629');
        gMain.addColorStop(0.18, '#42484d');
        gMain.addColorStop(0.50, '#5c6368');
        gMain.addColorStop(0.82, '#3d4247');
        gMain.addColorStop(1.0, '#1e2124');
      }
      c.fillStyle = gMain;
      c.fillRect(x, 0, colW, borderStartY);

      // Authentic royal Shengjing dark-jade emerald border (`翡翠绿琉璃剪边`)
      const gTrim = c.createLinearGradient(x, 0, x + colW, 0);
      gTrim.addColorStop(0.0, '#0a2b1b');
      gTrim.addColorStop(0.16, '#154e32');
      gTrim.addColorStop(0.48, '#2b7d53');
      gTrim.addColorStop(0.76, '#175436');
      gTrim.addColorStop(1.0, '#092416');
      c.fillStyle = gTrim;
      c.fillRect(x, borderStartY, colW, S - borderStartY);

      // Deep realistic cylindrical tile bump profile
      const bg = b.createLinearGradient(x, 0, x + colW, 0);
      bg.addColorStop(0.0, '#121212');
      bg.addColorStop(0.20, '#8e8e8e');
      bg.addColorStop(0.50, '#ffffff');
      bg.addColorStop(0.80, '#8a8a8a');
      bg.addColorStop(1.0, '#121212');
      b.fillStyle = bg;
      b.fillRect(x, 0, colW, S);

      // Roughness variation: glossy tile crown, dustier matte trough
      const rg = r.createLinearGradient(x, 0, x + colW, 0);
      const hi = isYellow ? '#323232' : '#848484';
      const lo = isYellow ? '#8e8e8e' : '#c6c6c6';
      rg.addColorStop(0.0, lo);
      rg.addColorStop(0.48, hi);
      rg.addColorStop(1.0, lo);
      r.fillStyle = rg;
      r.fillRect(x, 0, colW, borderStartY);
    }

    // Per-tile kiln-glaze tone variation & weathered dust settling in horizontal overlaps
    for (let j = 0; j < rows; j++) {
      const y = j * rowH;
      const inTrim = y >= borderStartY - rowH * 0.15;
      for (let i = 0; i < cols; i++) {
        const v = hash2(i * 3.7, j * 5.9);
        if (v > 0.68) {
          c.fillStyle = inTrim ? 'rgba(10, 26, 16, 0.14)' : 'rgba(66, 38, 8, 0.12)';
          c.fillRect(i * colW + 2, y + 3, colW - 4, rowH - 5);
        } else if (v < 0.24) {
          c.fillStyle = inTrim ? 'rgba(90, 170, 120, 0.09)' : 'rgba(255, 226, 146, 0.10)';
          c.fillRect(i * colW + 2, y + 3, colW - 4, rowH - 5);
        }
      }
      // Crisp horizontal overlapping tile lip shadow + highlight
      c.fillStyle = inTrim ? 'rgba(6, 20, 12, 0.44)' : 'rgba(48, 26, 4, 0.36)';
      c.fillRect(0, y, S, 4);
      c.fillStyle = inTrim ? 'rgba(110, 204, 152, 0.16)' : 'rgba(255, 232, 166, 0.14)';
      c.fillRect(0, y + 4, S, 2);
      b.fillStyle = '#141414';
      b.fillRect(0, y, S, 4);
    }

    // Subtle mortar line separating yellow glaze field from emerald-green trim
    c.fillStyle = 'rgba(34, 24, 12, 0.36)';
    c.fillRect(0, borderStartY - 3, S, 4);
  }

  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { clamp: true, srgb: false }),
  };
}

// ============================================================================
// 2. SCULPTED GILDED WOODEN DRAGON SCALE & EMERALD GLAZED RIDGE DRAGON SCALES
// ============================================================================
function buildDragonScaleSet(THREE, renderer, { mode = 'gold' } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    const isGold = mode === 'gold';
    c.fillStyle = isGold ? '#c49124' : '#185e3c';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#5e5e5e';
    b.fillRect(0, 0, S, S);

    const stepX = 28;
    const stepY = 24;
    for (let row = -1; row <= S / stepY + 1; row++) {
      const xOff = (row % 2) * (stepX * 0.5);
      for (let col = -1; col <= S / stepX + 1; col++) {
        const cx = col * stepX + xOff;
        const cy = row * stepY;

        const g = c.createRadialGradient(cx, cy - 4, 2, cx, cy, stepX * 0.62);
        if (isGold) {
          g.addColorStop(0.0, '#ffe384');
          g.addColorStop(0.55, '#d49d2b');
          g.addColorStop(0.88, '#8a5910');
          g.addColorStop(1.0, '#542e08');
        } else {
          // Royal emerald ceramic dragon scale with golden glaze rim
          g.addColorStop(0.0, '#3ca06d');
          g.addColorStop(0.52, '#1e6e46');
          g.addColorStop(0.84, '#10442a');
          g.addColorStop(1.0, '#c2922a');
        }
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx, cy, stepX * 0.56, 0, Math.PI, false);
        c.lineTo(cx - stepX * 0.56, cy - 4);
        c.closePath();
        c.fill();

        const bg = b.createRadialGradient(cx, cy - 4, 2, cx, cy, stepX * 0.6);
        bg.addColorStop(0.0, '#ffffff');
        bg.addColorStop(0.70, '#9e9e9e');
        bg.addColorStop(1.0, '#181818');
        b.fillStyle = bg;
        b.beginPath();
        b.arc(cx, cy, stepX * 0.56, 0, Math.PI, false);
        b.fill();
      }
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat: [2, 8], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [2, 8], srgb: false }),
  };
}

// ============================================================================
// 3. WEATHERED MARBLE, `万字纹` BALUSTRADES & `游龙丹陛` IMPERIAL RAMP
// ============================================================================
function buildWhiteMarbleSet(THREE, renderer, { repeat = [4, 2] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');
  if (c && b && r) {
    // Warm aged historic Fangshan/Liaodong white marble (zero sterile plastic white!)
    c.fillStyle = '#ddd6c8';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#828282';
    b.fillRect(0, 0, S, S);
    r.fillStyle = '#9c9c9c';
    r.fillRect(0, 0, S, S);

    // Subtle stone grain speckles & mineral veining
    for (let i = 0; i < 65; i++) {
      c.strokeStyle = i % 3 === 0 ? 'rgba(138, 130, 116, 0.24)' : 'rgba(248, 244, 234, 0.22)';
      c.lineWidth = 1.2 + hash2(i, 4.1) * 3.8;
      c.beginPath();
      const y0 = hash2(i, 1.7) * S;
      c.moveTo(0, y0);
      for (let x = 0; x <= S; x += 32) {
        c.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 18 + (hash2(x, i) - 0.5) * 6);
      }
      c.stroke();
    }
    // Ashlar block masonry seams & subtle rainwater darkening
    for (let row = 0; row < 6; row++) {
      const y = (row * S) / 6;
      const off = (row % 2) * 85;
      c.fillStyle = 'rgba(98, 92, 82, 0.30)';
      c.fillRect(0, y, S, 2.5);
      b.fillStyle = '#404040';
      b.fillRect(0, y, S, 3);
      for (let x = off; x < S; x += 170) {
        c.fillRect(x, y, 2, S / 6);
        b.fillRect(x, y, 2.5, S / 6);
      }
    }
    // Fine weathered mineral patina patches
    for (let i = 0; i < 360; i++) {
      const x = hash2(i, 9.2) * S;
      const y = hash2(i, 2.7) * S;
      c.fillStyle = i % 2 === 0 ? 'rgba(128, 120, 104, 0.09)' : 'rgba(255, 252, 244, 0.08)';
      c.fillRect(x, y, 10 + hash2(i, 5.1) * 24, 6 + hash2(i, 6.3) * 14);
      r.fillStyle = i % 2 === 0 ? '#b6b6b6' : '#808080';
      r.fillRect(x, y, 12, 12);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, srgb: false }),
  };
}

function buildSwastikaMarblePanelSet(THREE, renderer) {
  const W = 512;
  const H = 256;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = '#ddd6c7';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#747474';
    b.fillRect(0, 0, W, H);

    c.strokeStyle = '#8f8778';
    c.lineWidth = 12;
    c.strokeRect(18, 18, W - 36, H - 36);
    c.strokeStyle = '#f5f0e6';
    c.lineWidth = 4;
    c.strokeRect(28, 28, W - 56, H - 56);
    b.strokeStyle = '#d8d8d8';
    b.lineWidth = 10;
    b.strokeRect(18, 18, W - 36, H - 36);

    c.fillStyle = '#cfc8b9';
    c.fillRect(36, 36, W - 72, H - 72);
    c.strokeStyle = '#7b7365';
    c.lineWidth = 5;
    b.strokeStyle = '#dfdfdf';
    b.lineWidth = 5;

    for (let i = 0; i < 6; i++) {
      const cx = 78 + i * 71;
      const cy = H * 0.5;
      for (const ctx of [c, b]) {
        ctx.beginPath();
        ctx.moveTo(cx - 22, cy);
        ctx.lineTo(cx + 22, cy);
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx, cy + 22);
        ctx.moveTo(cx - 22, cy);
        ctx.lineTo(cx - 22, cy - 14);
        ctx.moveTo(cx + 22, cy);
        ctx.lineTo(cx + 22, cy + 14);
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx + 14, cy - 22);
        ctx.moveTo(cx, cy + 22);
        ctx.lineTo(cx - 14, cy + 22);
        ctx.stroke();
      }
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

function buildDragonRampSet(THREE, renderer) {
  const W = 512;
  const H = 1024;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = '#d7d0c2';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#5c5c5c';
    b.fillRect(0, 0, W, H);

    c.strokeStyle = '#8b8272';
    c.lineWidth = 22;
    c.strokeRect(20, 20, W - 40, H - 40);
    b.strokeStyle = '#d8d8d8';
    b.lineWidth = 22;
    b.strokeRect(20, 20, W - 40, H - 40);

    for (let k = 0; k < 5; k++) {
      const y = H - 70 - k * 24;
      c.strokeStyle = '#7d7567';
      c.lineWidth = 7;
      b.strokeStyle = '#d4d4d4';
      b.lineWidth = 8;
      for (const ctx of [c, b]) {
        ctx.beginPath();
        for (let x = 44; x <= W - 44; x += 28) {
          ctx.arc(x, y, 14, Math.PI, 0, false);
        }
        ctx.stroke();
      }
    }

    const drawDragon = (ctx, col, lw) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(W * 0.50, H - 170);
      ctx.bezierCurveTo(W * 0.14, H * 0.72, W * 0.86, H * 0.56, W * 0.24, H * 0.40);
      ctx.bezierCurveTo(W * 0.82, H * 0.26, W * 0.30, H * 0.16, W * 0.50, H * 0.15);
      ctx.stroke();
    };
    drawDragon(c, '#6f6759', 56);
    drawDragon(c, '#eee8dc', 38);
    drawDragon(b, '#fcfcfc', 52);

    c.fillStyle = '#f2ead8';
    c.beginPath();
    c.arc(W * 0.50, H * 0.10, 32, 0, Math.PI * 2);
    c.fill();
    b.fillStyle = '#ffffff';
    b.beginPath();
    b.arc(W * 0.50, H * 0.10, 34, 0, Math.PI * 2);
    b.fill();
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

// ============================================================================
// 4. `金龙和玺彩画`, `三交六椀格扇`, WEATHERED CRIMSON PLASTER & 1024px BLUE BRICK
// ============================================================================
function buildHexiPolychromeTex(THREE, renderer) {
  const W = 1024;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0e3252';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#144e3e';
    ctx.fillRect(0, 44, W, H - 88);

    ctx.fillStyle = '#d9ad3c';
    ctx.fillRect(0, 0, W, 16);
    ctx.fillRect(0, 38, W, 9);
    ctx.fillRect(0, H - 47, W, 9);
    ctx.fillRect(0, H - 16, W, 16);

    for (let i = 0; i < 4; i++) {
      const bx = i * 256;
      ctx.fillStyle = '#0c2846';
      ctx.fillRect(bx + 18, 56, 220, H - 112);
      ctx.strokeStyle = '#dfb548';
      ctx.lineWidth = 6;
      ctx.strokeRect(bx + 20, 58, 216, H - 116);

      ctx.strokeStyle = '#f5cf64';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(bx + 42, H * 0.5 + 14);
      ctx.bezierCurveTo(bx + 90, H * 0.5 - 42, bx + 165, H * 0.5 + 42, bx + 214, H * 0.5 - 12);
      ctx.stroke();

      ctx.fillStyle = '#fce086';
      ctx.beginPath();
      ctx.arc(bx + 128, H * 0.5, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return makeTex(THREE, c, renderer, { repeat: [2, 1], srgb: true });
}

function buildLatticeDoorTex(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const ctx = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (ctx && b) {
    // Soft warm translucent rice paper with subtle golden interior depth (`三交六椀菱花隔扇`)
    const pg = ctx.createLinearGradient(0, 0, 0, S * 0.68);
    pg.addColorStop(0.0, '#cdb88e');
    pg.addColorStop(0.5, '#dfcfa8');
    pg.addColorStop(1.0, '#c6ae82');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 0, S, S * 0.68);
    b.fillStyle = '#404040';
    b.fillRect(0, 0, S, S * 0.68);

    // Lower deep cinnabar carved `裙板` dado
    ctx.fillStyle = '#5f1713';
    ctx.fillRect(0, S * 0.68, S, S * 0.32);
    b.fillStyle = '#787878';
    b.fillRect(0, S * 0.68, S, S * 0.32);

    ctx.strokeStyle = '#6c1b16';
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, S - 16, S - 16);
    b.strokeStyle = '#efefef';
    b.lineWidth = 14;
    b.strokeRect(8, 8, S - 16, S - 16);

    const step = 64;
    for (const [dr, col, lw] of [
      [ctx, '#651814', 6],
      [b, '#d8d8d8', 6],
    ]) {
      dr.strokeStyle = col;
      dr.lineWidth = lw;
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
      dr.lineWidth = 3.5;
      for (let x = 0; x < S; x += step) {
        for (let y = 0; y < S * 0.68; y += step) {
          dr.beginPath();
          dr.moveTo(x + step * 0.5, y);
          dr.lineTo(x + step, y + step * 0.5);
          dr.lineTo(x + step * 0.5, y + step);
          dr.lineTo(x, y + step * 0.5);
          dr.closePath();
          dr.stroke();
        }
      }
    }

    // Carved gilded `裙板` relief border
    ctx.strokeStyle = '#cfa33e';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, S * 0.73, S - 64, S * 0.21);
    ctx.strokeRect(48, S * 0.76, S - 96, S * 0.15);
    b.strokeStyle = '#ffffff';
    b.lineWidth = 6;
    b.strokeRect(32, S * 0.73, S - 64, S * 0.21);
  }
  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

function buildCrimsonWallSet(THREE, renderer, { repeat = [8, 1] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    // Historic Shengjing weathered cinnabar-oxblood palace plaster
    const g = c.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0.0, '#6d1f18'); // subtle under-eave damp darkening
    g.addColorStop(0.14, '#84281f');
    g.addColorStop(0.76, '#752119');
    g.addColorStop(1.0, '#4f1813'); // ground splash darkening
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, S, S);

    // Subtle lime-plaster trowel & aged patina variation
    for (let i = 0; i < 620; i++) {
      const x = hash2(i, 3.1) * S;
      const y = hash2(i, 8.7) * S;
      const w = 14 + hash2(i, 5.2) * 34;
      const h = 8 + hash2(i, 2.4) * 20;
      c.fillStyle = i % 3 === 0 ? 'rgba(158, 62, 46, 0.08)' : 'rgba(42, 10, 8, 0.09)';
      c.fillRect(x, y, w, h);
      b.fillStyle = i % 2 === 0 ? '#929292' : '#6e6e6e';
      b.fillRect(x, y, w * 0.7, h * 0.7);
    }
    // Fine vertical rainwater weathering streaks from eaves
    for (let k = 0; k < 28; k++) {
      const rx = hash2(k, 11.4) * S;
      const rw = 4 + hash2(k, 6.2) * 10;
      const rg = c.createLinearGradient(0, 0, 0, S * 0.45);
      rg.addColorStop(0.0, 'rgba(38, 12, 10, 0.20)');
      rg.addColorStop(1.0, 'rgba(38, 12, 10, 0.0)');
      c.fillStyle = rg;
      c.fillRect(rx, 0, rw, S * 0.45);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
  };
}

function buildGreyBrickSet(THREE, renderer, { repeat = [4, 2] } = {}) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');
  if (c && b && r) {
    c.fillStyle = '#53585c';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#323232';
    b.fillRect(0, 0, S, S);
    r.fillStyle = '#d4d4d4';
    r.fillRect(0, 0, S, S);

    const rows = 28;
    const cols = 12;
    const rh = S / rows;
    const cw = S / cols;
    for (let row = 0; row < rows; row++) {
      const off = (row % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + off;
        const y = row * rh;
        const v = hash2(row * 5.3, col * 7.1);
        const v2 = hash2(row * 13.7, col * 3.9);
        // Authentic weathered Liaodong kiln-fired blue-grey masonry with warm ochre/slate variation
        const base = Math.round(76 + v * 34);
        const warmShift = Math.round((v2 - 0.5) * 14);
        c.fillStyle = `rgb(${base + warmShift}, ${base + 2}, ${base + 6 - Math.round(warmShift * 0.3)})`;
        c.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

        const bh = 122 + Math.round(v * 58);
        b.fillStyle = `rgb(${bh}, ${bh}, ${bh})`;
        b.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

        const rg = 195 + Math.round(v2 * 45);
        r.fillStyle = `rgb(${rg}, ${rg}, ${rg})`;
        r.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
      }
      // Recessed lime-mortar horizontal joint
      c.fillStyle = 'rgba(176, 174, 166, 0.24)';
      c.fillRect(0, row * rh, S, 2.5);
      b.fillStyle = '#1c1c1c';
      b.fillRect(0, row * rh, S, 3.0);
    }

    // Top cornice rainwater stain & lower ground dampness gradient (`高台风雨包浆`)
    const topGrad = c.createLinearGradient(0, 0, 0, S * 0.26);
    topGrad.addColorStop(0.0, 'rgba(26, 30, 32, 0.38)');
    topGrad.addColorStop(1.0, 'rgba(26, 30, 32, 0.0)');
    c.fillStyle = topGrad;
    c.fillRect(0, 0, S, S * 0.26);

    const botGrad = c.createLinearGradient(0, S * 0.78, 0, S);
    botGrad.addColorStop(0.0, 'rgba(46, 44, 38, 0.0)');
    botGrad.addColorStop(1.0, 'rgba(42, 40, 34, 0.34)');
    c.fillStyle = botGrad;
    c.fillRect(0, S * 0.78, S, S * 0.22);

    // Subtle salt-efflorescence mineral streaks
    for (let k = 0; k < 44; k++) {
      const sx = hash2(k, 4.9) * S;
      const sy = hash2(k, 9.1) * S * 0.55;
      const sw = 4 + hash2(k, 2.2) * 10;
      const sh = 60 + hash2(k, 8.4) * 180;
      c.fillStyle = k % 2 === 0 ? 'rgba(205, 206, 200, 0.07)' : 'rgba(22, 26, 28, 0.11)';
      c.fillRect(sx, sy, sw, sh);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, srgb: false }),
  };
}

function buildCourtyardPavingSet(THREE, renderer, { repeat = [14, 22], warm = false } = {}) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');
  if (c && b && r) {
    c.fillStyle = warm ? '#a59c8b' : '#7b7a74';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#404040';
    b.fillRect(0, 0, S, S);
    r.fillStyle = '#c4c4c4';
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
        const v = hash2(i * 4.3, j * 8.1);
        const v2 = hash2(i * 11.1, j * 6.7);
        const base = warm ? 156 : 114;
        const s = Math.round(base + v * 28);
        const wOff = Math.round((v2 - 0.5) * 12);
        c.fillStyle = `rgb(${s + wOff}, ${s - 1 + Math.round(wOff * 0.5)}, ${s - 6})`;
        c.fillRect(x + 3.5, y + 3.5, cw - 7, rh - 7);

        // Chiseled granite stone grain inside each flagstone
        for (let g = 0; g < 16; g++) {
          const gx = x + 6 + hash2(i * 19 + g, j * 7.1) * (cw - 14);
          const gy = y + 6 + hash2(i * 3.7, j * 23 + g) * (rh - 14);
          c.fillStyle = g % 2 === 0 ? 'rgba(62, 58, 50, 0.08)' : 'rgba(232, 226, 212, 0.08)';
          c.fillRect(gx, gy, 10, 6);
        }

        const bh = 136 + Math.round(v * 34);
        b.fillStyle = `rgb(${bh}, ${bh}, ${bh})`;
        b.fillRect(x + 3.5, y + 3.5, cw - 7, rh - 7);

        const rg = 178 + Math.round(v2 * 52);
        r.fillStyle = `rgb(${rg}, ${rg}, ${rg})`;
        r.fillRect(x + 3.5, y + 3.5, cw - 7, rh - 7);
      }
      // Subtle weathered earthen/mossy seam between paving slabs
      c.fillStyle = 'rgba(58, 60, 52, 0.52)';
      c.fillRect(0, i * rh, S, 3.5);
      b.fillStyle = '#222222';
      b.fillRect(0, i * rh, S, 4);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat, srgb: false }),
  };
}

// ============================================================================
// 5. TEXTURED LIAODONG EARTH, STEPPE TURF & OUTER IMPERIAL GROUNDS (1024px)
// ============================================================================
function buildLiaodongTerrainSet(THREE, renderer) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  if (c && b) {
    // Warm muted northern Chinese earth-olive steppe base (never flat synthetic green!)
    c.fillStyle = '#6c6d58';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#7e7e7e';
    b.fillRect(0, 0, S, S);

    // Broad organic soil, dry grass & sandy loam mottling
    for (let i = 0; i < 900; i++) {
      const x = hash2(i, 2.3) * S;
      const y = hash2(i, 7.9) * S;
      const rad = 18 + hash2(i, 5.1) * 58;
      const kind = i % 4;
      const g = c.createRadialGradient(x, y, 2, x, y, rad);
      if (kind === 0) {
        g.addColorStop(0.0, 'rgba(84, 92, 66, 0.24)');
        g.addColorStop(1.0, 'rgba(84, 92, 66, 0.0)');
      } else if (kind === 1) {
        g.addColorStop(0.0, 'rgba(134, 122, 96, 0.22)');
        g.addColorStop(1.0, 'rgba(134, 122, 96, 0.0)');
      } else if (kind === 2) {
        g.addColorStop(0.0, 'rgba(98, 96, 78, 0.20)');
        g.addColorStop(1.0, 'rgba(98, 96, 78, 0.0)');
      } else {
        g.addColorStop(0.0, 'rgba(66, 74, 54, 0.20)');
        g.addColorStop(1.0, 'rgba(66, 74, 54, 0.0)');
      }
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();

      b.fillStyle = kind % 2 === 0 ? 'rgba(165,165,165,0.16)' : 'rgba(90,90,90,0.16)';
      b.beginPath();
      b.arc(x, y, rad * 0.65, 0, Math.PI * 2);
      b.fill();
    }

    // Fine pebble & steppe grass texture speckles
    for (let i = 0; i < 2400; i++) {
      const x = hash2(i, 12.1) * S;
      const y = hash2(i, 17.7) * S;
      c.fillStyle = i % 2 === 0 ? 'rgba(155, 145, 118, 0.16)' : 'rgba(54, 60, 44, 0.16)';
      c.fillRect(x, y, 3, 5);
    }
  }
  return {
    map: makeTex(THREE, colC, renderer, { repeat: [18, 18], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [18, 18], srgb: false }),
  };
}

function buildGlazedDragonScreenTex(THREE, renderer) {
  const W = 1024;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#165236';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#d9a42e';
    ctx.lineWidth = 22;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = '#25754e';
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    for (let i = 0; i < 3; i++) {
      const cx = 200 + i * 312;
      const cy = H * 0.48;
      ctx.strokeStyle = '#e2b23c';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 108, cy + 72);
      ctx.bezierCurveTo(cx - 88, cy - 88, cx + 28, cy + 92, cx + 105, cy - 64);
      ctx.stroke();

      ctx.strokeStyle = '#fae496';
      ctx.lineWidth = 9;
      ctx.stroke();

      ctx.fillStyle = '#c83424';
      ctx.beginPath();
      ctx.arc(cx, cy - 58, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.arc(cx, cy - 58, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#5eb68c';
    ctx.lineWidth = 8;
    for (let x = 56; x <= W - 56; x += 48) {
      ctx.beginPath();
      ctx.arc(x, H - 56, 24, Math.PI, 0, false);
      ctx.stroke();
    }
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

function buildManchuHanPlaqueTex(
  THREE,
  renderer,
  zhText,
  {
    vertical = false,
    bgHex = '#0c2342',
    borderHex = '#dfb644',
    textHex = '#fce078',
    w = 512,
    h = 256,
  } = {}
) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#8e6616';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    const drawManchuColumn = (x, yStart, yEnd, scale = 1.0) => {
      ctx.strokeStyle = textHex;
      ctx.fillStyle = textHex;
      ctx.lineWidth = Math.max(2.6, 3.6 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, yStart);
      ctx.lineTo(x, yEnd);
      ctx.stroke();

      const steps = Math.max(5, Math.floor((yEnd - yStart) / (18 * scale)));
      for (let i = 0; i < steps; i++) {
        const py = yStart + 10 * scale + i * ((yEnd - yStart - 20 * scale) / steps);
        const dir = i % 3 === 0 ? -1 : 1;
        const len = (8 + (i % 3) * 4.5) * scale;
        ctx.beginPath();
        ctx.moveTo(x, py);
        ctx.lineTo(x + dir * len, py + 4 * scale);
        ctx.stroke();
        if (i % 4 === 1) {
          ctx.beginPath();
          ctx.arc(x - 10 * scale, py + 2 * scale, 2.5 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = Array.from(zhText);

    if (vertical) {
      drawManchuColumn(w * 0.28, 66, h - 60, 0.95);
      const fontSize = Math.floor(Math.min(w * 0.34, (h - 90) / Math.max(1, chars.length)));
      ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
      const stepY = (h - 94) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, w * 0.68, 52 + stepY * (idx + 0.5));
      });
    } else {
      drawManchuColumn(w * 0.16, 48, h - 46, 0.85);
      drawManchuColumn(w * 0.27, 54, h - 54, 0.85);
      const zhAreaW = w * 0.62;
      const fontSize = Math.floor(Math.min(h * 0.48, (zhAreaW / Math.max(1, chars.length)) * 0.88));
      ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
      const stepX = zhAreaW / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, w * 0.34 + stepX * (idx + 0.5), h * 0.53);
      });
    }
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

function buildEightBannerFlagTex(THREE, renderer, { fieldHex, borderHex = null, dragonHex = '#d49a28' }) {
  const W = 512;
  const H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = fieldHex;
    ctx.fillRect(0, 0, W, H);

    if (borderHex) {
      const bw = 42;
      ctx.fillStyle = borderHex;
      ctx.fillRect(0, 0, W, bw);
      ctx.fillRect(0, H - bw, W, bw);
      ctx.fillRect(W - bw, 0, bw, H);
      ctx.strokeStyle = 'rgba(224, 182, 68, 0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(bw, bw, W - bw * 2, H - bw * 2);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 2;
    for (let y = 12; y < H; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    const cx = W * 0.48;
    const cy = H * 0.50;
    ctx.strokeStyle = dragonHex;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0.35, Math.PI * 1.85);
    ctx.stroke();

    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy + 16);
    ctx.quadraticCurveTo(cx, cy - 38, cx + 44, cy + 8);
    ctx.stroke();

    ctx.fillStyle = '#bc281d';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fae084';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

// ============================================================================
// MAIN MATERIAL BANK EXPORT
// ============================================================================
export function createShenyangMaterials(THREE, renderer) {
  const bot = createSharedBotanicalMaterials(THREE, renderer);

  const yellowGreenRoof = buildGlazedBorderRoofSet(THREE, renderer, { baseMode: 'yellow', borderRatio: 0.22 });
  const greyGreenRoof = buildGlazedBorderRoofSet(THREE, renderer, { baseMode: 'grey', borderRatio: 0.24 });
  const goldScale = buildDragonScaleSet(THREE, renderer, { mode: 'gold' });
  const emeraldScale = buildDragonScaleSet(THREE, renderer, { mode: 'emerald' });
  const whiteMarble = buildWhiteMarbleSet(THREE, renderer, { repeat: [4, 2] });
  const swastikaPanel = buildSwastikaMarblePanelSet(THREE, renderer);
  const dragonRamp = buildDragonRampSet(THREE, renderer);
  const hexiTex = buildHexiPolychromeTex(THREE, renderer);
  const latticeSet = buildLatticeDoorTex(THREE, renderer);
  const crimsonWall = buildCrimsonWallSet(THREE, renderer, { repeat: [8, 1] });
  const greyBrick = buildGreyBrickSet(THREE, renderer, { repeat: [3, 2] });
  const courtyardPaving = buildCourtyardPavingSet(THREE, renderer, { repeat: [14, 24], warm: false });
  const royalPathPaving = buildCourtyardPavingSet(THREE, renderer, { repeat: [3, 18], warm: true });
  const liaodongTerrain = buildLiaodongTerrainSet(THREE, renderer);
  const dragonScreenTex = buildGlazedDragonScreenTex(THREE, renderer);

  const plaqueDazheng = buildManchuHanPlaqueTex(THREE, renderer, '大政殿', { vertical: true, w: 260, h: 480 });
  const plaquePhoenix = buildManchuHanPlaqueTex(THREE, renderer, '紫气东来', { vertical: false, w: 560, h: 220 });
  const plaqueLeftWing = buildManchuHanPlaqueTex(THREE, renderer, '左翼王亭', { vertical: false, w: 512, h: 210 });
  const plaqueRightWing = buildManchuHanPlaqueTex(THREE, renderer, '右翼王亭', { vertical: false, w: 512, h: 210 });
  const plaqueWende = buildManchuHanPlaqueTex(THREE, renderer, '文德坊', { vertical: false, w: 480, h: 200 });
  const plaqueWugong = buildManchuHanPlaqueTex(THREE, renderer, '武功坊', { vertical: false, w: 480, h: 200 });

  const bannerSpecs = {
    plainYellow: { fieldHex: '#dca828', borderHex: null, dragonHex: '#a41e18' },
    borderedYellow: { fieldHex: '#dca828', borderHex: '#b4201a', dragonHex: '#a41e18' },
    plainWhite: { fieldHex: '#e6e1d5', borderHex: null, dragonHex: '#c68e20' },
    borderedWhite: { fieldHex: '#e6e1d5', borderHex: '#b4201a', dragonHex: '#c68e20' },
    plainRed: { fieldHex: '#ad221c', borderHex: null, dragonHex: '#e8bc48' },
    borderedRed: { fieldHex: '#ad221c', borderHex: '#e8e2d6', dragonHex: '#e8bc48' },
    plainBlue: { fieldHex: '#1b4574', borderHex: null, dragonHex: '#e8bc48' },
    borderedBlue: { fieldHex: '#1b4574', borderHex: '#b4201a', dragonHex: '#e8bc48' },
  };
  const bannerTexMap = {};
  const bannerMats = {};
  for (const [key, spec] of Object.entries(bannerSpecs)) {
    const tex = buildEightBannerFlagTex(THREE, renderer, spec);
    bannerTexMap[key] = tex;
    bannerMats[`banner_${key}`] = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.68,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
  }

  const extraTextures = [
    yellowGreenRoof.map,
    yellowGreenRoof.bumpMap,
    yellowGreenRoof.roughnessMap,
    greyGreenRoof.map,
    greyGreenRoof.bumpMap,
    greyGreenRoof.roughnessMap,
    goldScale.map,
    goldScale.bumpMap,
    emeraldScale.map,
    emeraldScale.bumpMap,
    whiteMarble.map,
    whiteMarble.bumpMap,
    whiteMarble.roughnessMap,
    swastikaPanel.map,
    swastikaPanel.bumpMap,
    dragonRamp.map,
    dragonRamp.bumpMap,
    hexiTex,
    latticeSet.map,
    latticeSet.bumpMap,
    crimsonWall.map,
    crimsonWall.bumpMap,
    greyBrick.map,
    greyBrick.bumpMap,
    greyBrick.roughnessMap,
    courtyardPaving.map,
    courtyardPaving.bumpMap,
    courtyardPaving.roughnessMap,
    royalPathPaving.map,
    royalPathPaving.bumpMap,
    royalPathPaving.roughnessMap,
    liaodongTerrain.map,
    liaodongTerrain.bumpMap,
    dragonScreenTex,
    plaqueDazheng,
    plaquePhoenix,
    plaqueLeftWing,
    plaqueRightWing,
    plaqueWende,
    plaqueWugong,
    ...Object.values(bannerTexMap),
  ];

  // Use MeshPhysicalMaterial with ceramic clearcoat for authentic kiln-fired glazed roof tiles!
  const PhysicalOrStd = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;

  const materials = {
    ...bot.materials,
    ...bannerMats,

    yellowGreenRoof: new PhysicalOrStd({
      map: yellowGreenRoof.map,
      bumpMap: yellowGreenRoof.bumpMap,
      bumpScale: 0.095,
      roughnessMap: yellowGreenRoof.roughnessMap,
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.56,
      clearcoatRoughness: 0.24,
      side: THREE.DoubleSide,
    }),
    greyGreenRoof: new PhysicalOrStd({
      map: greyGreenRoof.map,
      bumpMap: greyGreenRoof.bumpMap,
      bumpScale: 0.082,
      roughnessMap: greyGreenRoof.roughnessMap,
      roughness: 0.68,
      metalness: 0.06,
      clearcoat: 0.18,
      clearcoatRoughness: 0.45,
      side: THREE.DoubleSide,
    }),
    yellowGlazeTrim: new PhysicalOrStd({
      color: 0xd69b26,
      roughness: 0.28,
      metalness: 0.18,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    }),
    yellowTileRib: new PhysicalOrStd({
      color: 0xc98f1e,
      roughness: 0.30,
      metalness: 0.16,
      clearcoat: 0.50,
      clearcoatRoughness: 0.24,
    }),
    emeraldGlazeTrim: new PhysicalOrStd({
      color: 0x165a3a,
      roughness: 0.26,
      metalness: 0.16,
      clearcoat: 0.62,
      clearcoatRoughness: 0.20,
    }),
    emeraldDragonGlaze: new PhysicalOrStd({
      map: emeraldScale.map,
      bumpMap: emeraldScale.bumpMap,
      bumpScale: 0.085,
      color: 0xe6f2ec,
      roughness: 0.26,
      metalness: 0.18,
      clearcoat: 0.68,
      clearcoatRoughness: 0.18,
    }),
    greyTileRib: new THREE.MeshStandardMaterial({
      color: 0x474c50,
      roughness: 0.78,
      metalness: 0.05,
    }),

    // Metals & Gilded Wood-Carved Dragon Columns
    gildedGold: new THREE.MeshStandardMaterial({
      color: 0xe4b842,
      roughness: 0.26,
      metalness: 0.86,
    }),
    goldDragonWood: new THREE.MeshStandardMaterial({
      map: goldScale.map,
      bumpMap: goldScale.bumpMap,
      bumpScale: 0.095,
      color: 0xf6d46c,
      roughness: 0.30,
      metalness: 0.80,
    }),
    ancientBronze: new THREE.MeshStandardMaterial({
      color: 0x4d4334,
      roughness: 0.42,
      metalness: 0.76,
    }),
    gildedVatBronze: new THREE.MeshStandardMaterial({
      color: 0xba8d32,
      roughness: 0.34,
      metalness: 0.82,
    }),

    // Weathered Stone, Marble & Masonry
    whiteMarble: new THREE.MeshStandardMaterial({
      map: whiteMarble.map,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.056,
      roughnessMap: whiteMarble.roughnessMap,
      roughness: 0.72,
      metalness: 0.03,
    }),
    carvedMarbleLight: new THREE.MeshStandardMaterial({
      color: 0xe5dfd2,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.036,
      roughnessMap: whiteMarble.roughnessMap,
      roughness: 0.68,
      metalness: 0.03,
    }),
    swastikaPanel: new THREE.MeshStandardMaterial({
      map: swastikaPanel.map,
      bumpMap: swastikaPanel.bumpMap,
      bumpScale: 0.085,
      roughness: 0.66,
      metalness: 0.03,
    }),
    dragonRampMarble: new THREE.MeshStandardMaterial({
      map: dragonRamp.map,
      bumpMap: dragonRamp.bumpMap,
      bumpScale: 0.11,
      roughness: 0.60,
      metalness: 0.04,
    }),
    greyBrickWall: new THREE.MeshStandardMaterial({
      map: greyBrick.map,
      bumpMap: greyBrick.bumpMap,
      bumpScale: 0.088,
      roughnessMap: greyBrick.roughnessMap,
      roughness: 0.90,
      metalness: 0.02,
    }),
    qiluLimestone: new THREE.MeshStandardMaterial({
      color: 0x9b968a,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.060,
      roughness: 0.84,
      metalness: 0.02,
    }),
    glazedDragonScreen: new PhysicalOrStd({
      map: dragonScreenTex,
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.58,
      clearcoatRoughness: 0.22,
    }),

    // Polychrome Timber & Historic Oxblood Palace Walls
    hexiFrieze: new THREE.MeshStandardMaterial({
      map: hexiTex,
      roughness: 0.54,
      metalness: 0.16,
    }),
    dougongBlueGreen: new THREE.MeshStandardMaterial({
      color: 0x134a3f,
      roughness: 0.58,
      metalness: 0.10,
    }),
    dougongBlue: new THREE.MeshStandardMaterial({
      color: 0x113154,
      roughness: 0.58,
      metalness: 0.12,
    }),
    dougongGoldAccent: new THREE.MeshStandardMaterial({
      color: 0xc99c34,
      roughness: 0.38,
      metalness: 0.46,
    }),
    crimsonTimber: new THREE.MeshStandardMaterial({
      color: 0x6f1a15,
      bumpMap: crimsonWall.bumpMap,
      bumpScale: 0.024,
      roughness: 0.52,
      metalness: 0.06,
    }),
    crimsonWall: new THREE.MeshStandardMaterial({
      map: crimsonWall.map,
      bumpMap: crimsonWall.bumpMap,
      bumpScale: 0.056,
      roughness: 0.88,
      metalness: 0.02,
    }),
    latticeDoor: new THREE.MeshStandardMaterial({
      map: latticeSet.map,
      bumpMap: latticeSet.bumpMap,
      bumpScale: 0.065,
      emissive: new THREE.Color(0xeea64b),
      emissiveIntensity: 0.16,
      roughness: 0.56,
      metalness: 0.04,
    }),
    throneHallInterior: new THREE.MeshStandardMaterial({
      color: 0x26120d,
      emissive: new THREE.Color(0x98501a),
      emissiveIntensity: 0.32,
      roughness: 0.86,
      metalness: 0.04,
    }),

    // Courtyard Paving & Textured Liaodong Grounds
    courtyardPaving: new THREE.MeshStandardMaterial({
      map: courtyardPaving.map,
      bumpMap: courtyardPaving.bumpMap,
      bumpScale: 0.064,
      roughnessMap: courtyardPaving.roughnessMap,
      roughness: 0.86,
      metalness: 0.02,
    }),
    royalPathPaving: new THREE.MeshStandardMaterial({
      map: royalPathPaving.map,
      bumpMap: royalPathPaving.bumpMap,
      bumpScale: 0.056,
      roughnessMap: royalPathPaving.roughnessMap,
      roughness: 0.80,
      metalness: 0.03,
    }),
    earthMeadow: new THREE.MeshStandardMaterial({
      map: liaodongTerrain.map,
      bumpMap: liaodongTerrain.bumpMap,
      bumpScale: 0.08,
      roughness: 0.96,
      metalness: 0.0,
    }),
    distantHill: new THREE.MeshStandardMaterial({
      color: 0x77868c,
      roughness: 0.98,
      metalness: 0.0,
    }),

    // Bilingual Manchu-Chinese Plaques
    plaqueDazheng: new THREE.MeshStandardMaterial({ map: plaqueDazheng, roughness: 0.38, metalness: 0.24 }),
    plaquePhoenix: new THREE.MeshStandardMaterial({ map: plaquePhoenix, roughness: 0.38, metalness: 0.24 }),
    plaqueLeftWing: new THREE.MeshStandardMaterial({ map: plaqueLeftWing, roughness: 0.38, metalness: 0.24 }),
    plaqueRightWing: new THREE.MeshStandardMaterial({ map: plaqueRightWing, roughness: 0.38, metalness: 0.24 }),
    plaqueWende: new THREE.MeshStandardMaterial({ map: plaqueWende, roughness: 0.38, metalness: 0.24 }),
    plaqueWugong: new THREE.MeshStandardMaterial({ map: plaqueWugong, roughness: 0.38, metalness: 0.24 }),

    // Lighting, Incense & Falling Snow Particles
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffd282,
      emissive: new THREE.Color(0xff7e2b),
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
    snowFlake: new THREE.MeshBasicMaterial({
      color: 0xf7fbff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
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
