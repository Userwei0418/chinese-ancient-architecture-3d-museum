/**
 * Qufu Temple of Confucius (`山东曲阜 · 孔庙大成殿与杏坛 · 齐鲁流派`)
 * High-Craft Procedural Canvas PBR Texture & Material Library (Refined Museum Edition)
 *
 * Upgraded Textures:
 *   - 1024px Imperial Yellow Glazed Cylindrical Roof Tiles (`明黄琉璃筒板瓦`, albedo + bump + roughness)
 *   - 1024px Deep-Carved Coiled-Dragon Limestone (`高浮雕盘龙石柱` with carved cloud scrolls, scales & AO creases)
 *   - Carved White Marble Ashlar, `云龙华板` Balustrade Relief, and `二龙戏珠丹陛石`
 *   - Crisp Qing `金龙和玺彩画` Polychrome Architrave Frieze (`青绿沥粉贴金龙纹`)
 *   - 9×9 Gilded-Stud Crimson Palace Gate (`九九鎏金门钉朱门`) & `三交六椀菱花隔扇`
 *   - Weathered Qufu Bluestone Axial Paving & Aged Ming/Qing Crimson Palace Wall
 *   - Calligraphic Imperial Plaques (`「大成殿」`, `「万世师表」`, `「杏坛」`, `「大成门」`, `「金声玉振」`, `「先师手植桧」`)
 *   - Ancient Twisted Cypress Bark, Layered Emerald Cypress Plumes & Blossoming Spring Apricot Sprays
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
// 1. IMPERIAL YELLOW GLAZED ROOF TILES (`明黄琉璃筒板瓦` — 1024px)
// ============================================================================
function buildYellowGlazeTileSet(THREE, renderer) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const roughC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');
  const r = roughC.getContext('2d');

  if (c && b && r) {
    c.fillStyle = '#c98e1e';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#4e4e4e';
    b.fillRect(0, 0, S, S);
    r.fillStyle = '#565656';
    r.fillRect(0, 0, S, S);

    const cols = 20;
    const rows = 16;
    const cw = S / cols;
    const rh = S / rows;

    for (let j = 0; j < cols; j++) {
      const x0 = j * cw;
      // Concave pan-tile trough (`板瓦槽`)
      const panG = c.createLinearGradient(x0, 0, x0 + cw, 0);
      panG.addColorStop(0.0, '#784c0c');
      panG.addColorStop(0.18, '#c5881b');
      panG.addColorStop(0.50, '#e3ac30');
      panG.addColorStop(0.82, '#c08218');
      panG.addColorStop(1.0, '#6c4209');
      c.fillStyle = panG;
      c.fillRect(x0, 0, cw, S);

      // Raised cylindrical barrel tile (`筒瓦脊`) with crisp specular band
      const ribG = c.createLinearGradient(x0 + cw * 0.16, 0, x0 + cw * 0.84, 0);
      ribG.addColorStop(0.0, '#82520e');
      ribG.addColorStop(0.26, '#e7b132');
      ribG.addColorStop(0.48, '#ffe37a');
      ribG.addColorStop(0.62, '#f0bc3d');
      ribG.addColorStop(0.86, '#bc7d15');
      ribG.addColorStop(1.0, '#6a4008');
      c.fillStyle = ribG;
      c.fillRect(x0 + cw * 0.18, 0, cw * 0.64, S);

      const bG = b.createLinearGradient(x0, 0, x0 + cw, 0);
      bG.addColorStop(0.0, '#141414');
      bG.addColorStop(0.20, '#5a5a5a');
      bG.addColorStop(0.50, '#f8f8f8');
      bG.addColorStop(0.80, '#5a5a5a');
      bG.addColorStop(1.0, '#141414');
      b.fillStyle = bG;
      b.fillRect(x0, 0, cw, S);

      const rG = r.createLinearGradient(x0, 0, x0 + cw, 0);
      rG.addColorStop(0.0, '#858585');
      rG.addColorStop(0.50, '#222222');
      rG.addColorStop(1.0, '#858585');
      r.fillStyle = rG;
      r.fillRect(x0, 0, cw, S);
    }

    // Horizontal overlapping glaze-kiln lap joints & subtle aged mineral variation
    for (let i = 0; i < rows; i++) {
      const y0 = i * rh;
      for (let j = 0; j < cols; j++) {
        const x0 = j * cw;
        const v = hash2(i * 4.3, j * 7.1);
        c.fillStyle = v > 0.52 ? 'rgba(255, 238, 150, 0.10)' : 'rgba(84, 46, 6, 0.12)';
        c.fillRect(x0, y0, cw, rh);
        // Subtle green-amber glaze kiln speckle on ancient tiles
        if (v > 0.88) {
          c.fillStyle = 'rgba(130, 140, 52, 0.10)';
          c.fillRect(x0 + 2, y0 + 2, cw - 4, rh - 4);
        }
      }
      c.fillStyle = 'rgba(54, 30, 4, 0.44)';
      c.fillRect(0, y0, S, 4);
      c.fillStyle = 'rgba(255, 244, 180, 0.30)';
      c.fillRect(0, y0 + 4, S, 2.5);

      b.fillStyle = '#121212';
      b.fillRect(0, y0, S, 3.5);
      b.fillStyle = '#ffffff';
      b.fillRect(0, y0 + 3.5, S, 2.5);
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat: [6, 3], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [6, 3], srgb: false }),
    roughnessMap: makeTex(THREE, roughC, renderer, { repeat: [6, 3], srgb: false }),
  };
}

// ============================================================================
// 2. DEEP-CARVED DRAGON COLUMN LIMESTONE (`高浮雕盘龙石柱 · 祥云龙鳞石纹`)
// ============================================================================
function buildDragonColumnStoneSet(THREE, renderer) {
  const S = 1024;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    // Rich warm Qufu ancient carved limestone base (`曲阜嘉祥青白石`)
    const baseG = c.createLinearGradient(0, 0, 0, S);
    baseG.addColorStop(0, '#cfc6b3');
    baseG.addColorStop(0.5, '#dcd4c3');
    baseG.addColorStop(1, '#c4baa4');
    c.fillStyle = baseG;
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#686868';
    b.fillRect(0, 0, S, S);

    // Fine stone grain & weathered mineral speckles
    for (let i = 0; i < 1200; i++) {
      const x = hash2(i, 1.3) * S;
      const y = hash2(i, 7.9) * S;
      const rad = 2 + hash2(i, 4.1) * 14;
      c.fillStyle = i % 2 === 0 ? 'rgba(130, 120, 102, 0.08)' : 'rgba(248, 244, 234, 0.09)';
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();
    }

    // Bottom Seawave & Mountain band (`柱脚海水江崖浮雕`)
    for (let k = 0; k < 16; k++) {
      const wx = k * (S / 16) + 32;
      for (let tier = 0; tier < 3; tier++) {
        const wy = S - 42 - tier * 36;
        c.strokeStyle = 'rgba(92, 82, 68, 0.56)';
        c.lineWidth = 5;
        c.beginPath();
        c.arc(wx, wy, 26, Math.PI, 0);
        c.stroke();
        c.strokeStyle = 'rgba(250, 246, 236, 0.55)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(wx, wy - 2, 24, Math.PI, 0);
        c.stroke();

        b.strokeStyle = '#ececec';
        b.lineWidth = 7;
        b.beginPath();
        b.arc(wx, wy, 26, Math.PI, 0);
        b.stroke();
      }
    }

    // Dense Incised Ruyi-Cloud Scrolls (`浮雕祥云纹`) & Undercut AO Shadows across shaft
    for (let row = 0; row < 10; row++) {
      const yBase = 80 + row * 82;
      for (let col = 0; col < 8; col++) {
        const xBase = (col + (row % 2) * 0.5) * (S / 8);
        // Dark carved recess shadow
        c.strokeStyle = 'rgba(84, 75, 62, 0.52)';
        c.lineWidth = 7;
        c.beginPath();
        c.arc(xBase + 3, yBase + 4, 26, 0.1 * Math.PI, 1.5 * Math.PI);
        c.stroke();

        // Raised carved cloud rib
        c.strokeStyle = '#ece5d6';
        c.lineWidth = 4.2;
        c.beginPath();
        c.arc(xBase, yBase, 26, 0.1 * Math.PI, 1.5 * Math.PI);
        c.stroke();
        c.beginPath();
        c.arc(xBase + 22, yBase + 8, 16, 0.7 * Math.PI, 2.15 * Math.PI);
        c.stroke();

        b.strokeStyle = '#2a2a2a';
        b.lineWidth = 10;
        b.beginPath();
        b.arc(xBase + 3, yBase + 4, 26, 0.1 * Math.PI, 1.5 * Math.PI);
        b.stroke();
        b.strokeStyle = '#f2f2f2';
        b.lineWidth = 6;
        b.beginPath();
        b.arc(xBase, yBase, 26, 0.1 * Math.PI, 1.5 * Math.PI);
        b.stroke();
        b.beginPath();
        b.arc(xBase + 22, yBase + 8, 16, 0.7 * Math.PI, 2.15 * Math.PI);
        b.stroke();
      }
    }

    // Octagonal facet vertical relief trim
    for (let k = 0; k < 8; k++) {
      const x = (k / 8) * S;
      c.fillStyle = 'rgba(98, 88, 74, 0.22)';
      c.fillRect(x, 0, 3, S);
      b.fillStyle = '#3c3c3c';
      b.fillRect(x, 0, 3, S);
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat: [1, 2], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [1, 2], srgb: false }),
  };
}

/**
 * Dedicated Sculpted Dragon-Scale Stone Texture (`盘龙龙鳞浮雕石纹`) for the 3D coiled dragon bodies!
 */
function buildDragonScaleStoneSet(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = '#e5ddcb';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#505050';
    b.fillRect(0, 0, S, S);

    const rows = 14;
    const cols = 12;
    const rh = S / rows;
    const cw = S / cols;
    for (let i = 0; i <= rows; i++) {
      const off = (i % 2) * cw * 0.5;
      for (let j = -1; j <= cols; j++) {
        const cx = j * cw + off;
        const cy = i * rh;
        // Carved interlocking fish-dragon scale (`龙鳞浮雕`)
        c.fillStyle = i % 2 === 0 ? '#ebe4d5' : '#e0d8c6';
        c.strokeStyle = 'rgba(96, 86, 70, 0.58)';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(cx, cy, cw * 0.54, 0, Math.PI);
        c.fill();
        c.stroke();

        // Highlight rim on each scale
        c.strokeStyle = 'rgba(255, 252, 245, 0.65)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.arc(cx, cy - 2, cw * 0.44, 0.12 * Math.PI, 0.88 * Math.PI);
        c.stroke();

        // Bump height for each overlapping scale
        const bg = b.createRadialGradient(cx, cy + 4, 2, cx, cy + 8, cw * 0.55);
        bg.addColorStop(0, '#f8f8f8');
        bg.addColorStop(0.75, '#b8b8b8');
        bg.addColorStop(1, '#262626');
        b.fillStyle = bg;
        b.beginPath();
        b.arc(cx, cy, cw * 0.54, 0, Math.PI);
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
// 3. WHITE MARBLE ASHLAR, CARVED `云龙华板` BALUSTRADE & `二龙戏珠丹陛石`
// ============================================================================
function buildWhiteMarbleSet(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = '#e8e2d5';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#888888';
    b.fillRect(0, 0, S, S);

    for (let i = 0; i < 80; i++) {
      const y0 = hash2(i, 2.1) * S;
      c.strokeStyle = i % 3 === 0 ? 'rgba(168, 160, 146, 0.20)' : 'rgba(254, 251, 246, 0.28)';
      c.lineWidth = 1.2 + hash2(i, 8.7) * 3.0;
      c.beginPath();
      c.moveTo(0, y0);
      for (let x = 0; x <= S; x += 28) {
        c.lineTo(x, y0 + Math.sin(x * 0.016 + i * 1.4) * 14);
      }
      c.stroke();
    }

    const rows = 8;
    const rh = S / rows;
    for (let i = 0; i < rows; i++) {
      const y = i * rh;
      c.fillStyle = 'rgba(116, 108, 94, 0.34)';
      c.fillRect(0, y, S, 2.5);
      b.fillStyle = '#303030';
      b.fillRect(0, y, S, 3);

      const cols = 4;
      const offset = (i % 2) * (S / cols) * 0.5;
      for (let j = 0; j <= cols; j++) {
        const x = (j * (S / cols) + offset) % S;
        c.fillStyle = 'rgba(116, 108, 94, 0.28)';
        c.fillRect(x, y, 2, rh);
        b.fillStyle = '#3a3a3a';
        b.fillRect(x, y, 2.5, rh);
      }
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat: [4, 2], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [4, 2], srgb: false }),
  };
}

/**
 * Carved Marble Balustrade Relief Panel (`汉白玉云龙宝相花栏板`)
 */
function buildMarbleBalustradePanelSet(THREE, renderer) {
  const W = 512;
  const H = 256;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = '#ebe5d8';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#707070';
    b.fillRect(0, 0, W, H);

    // Recessed molded frame (`海棠池栏板框`)
    c.strokeStyle = '#9c927f';
    c.lineWidth = 14;
    c.strokeRect(18, 18, W - 36, H - 36);
    c.strokeStyle = '#f8f4ea';
    c.lineWidth = 4;
    c.strokeRect(28, 28, W - 56, H - 56);

    b.strokeStyle = '#2e2e2e';
    b.lineWidth = 16;
    b.strokeRect(18, 18, W - 36, H - 36);
    b.strokeStyle = '#f0f0f0';
    b.lineWidth = 8;
    b.strokeRect(30, 30, W - 60, H - 60);

    // Central Ruyi Cloud-Lotus Medallion (`云龙宝相花浮雕`)
    for (const ctx of [c, b]) {
      const isB = ctx === b;
      ctx.strokeStyle = isB ? '#f2f2f2' : '#aba18c';
      ctx.lineWidth = isB ? 10 : 6;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.5, 118, 52, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Symmetrical coiled cloud scrolls left & right
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + side * 40, H * 0.5);
        ctx.bezierCurveTo(
          W * 0.5 + side * 90, H * 0.22,
          W * 0.5 + side * 150, H * 0.78,
          W * 0.5 + side * 205, H * 0.48
        );
        ctx.stroke();
      }
      ctx.fillStyle = isB ? '#ffffff' : '#f4efe3';
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.5, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

function buildDragonRampSet(THREE, renderer) {
  const W = 512;
  const H = 512;
  const colC = makeCanvas(W, H);
  const bumpC = makeCanvas(W, H);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = '#e5dfd1';
    c.fillRect(0, 0, W, H);
    b.fillStyle = '#585858';
    b.fillRect(0, 0, W, H);

    // Ornate carved cloud-scroll border frame
    c.strokeStyle = '#928772';
    c.lineWidth = 20;
    c.strokeRect(20, 20, W - 40, H - 40);
    c.strokeStyle = '#f8f4ea';
    c.lineWidth = 6;
    c.strokeRect(32, 32, W - 64, H - 64);

    b.strokeStyle = '#e4e4e4';
    b.lineWidth = 18;
    b.strokeRect(20, 20, W - 40, H - 40);

    // Sea waves & Jiangya mountain crags (`海水江崖`)
    for (let k = 0; k < 7; k++) {
      const wx = 56 + k * 66;
      c.strokeStyle = '#968b76';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(wx, H - 58, 28, Math.PI, 0);
      c.stroke();
      b.strokeStyle = '#f2f2f2';
      b.lineWidth = 8;
      b.beginPath();
      b.arc(wx, H - 58, 28, Math.PI, 0);
      b.stroke();
    }

    // Two Symmetrical High-Relief Coiled Dragons (`二龙戏珠`)
    const drawDragon = (ctx, isBump, side) => {
      ctx.save();
      ctx.translate(W * 0.5, 0);
      ctx.scale(side, 1);
      ctx.strokeStyle = isBump ? '#f8f8f8' : '#bdb29c';
      ctx.lineWidth = isBump ? 30 : 26;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(158, H - 100);
      ctx.bezierCurveTo(192, H - 210, 44, H - 236, 134, H - 322);
      ctx.bezierCurveTo(178, H - 376, 112, 116, 48, 126);
      ctx.stroke();

      if (!isBump) {
        ctx.strokeStyle = '#faf6ec';
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.strokeStyle = '#7e7462';
        ctx.lineWidth = 2.8;
        ctx.stroke();
      }
      ctx.fillStyle = isBump ? '#ffffff' : '#f2ece0';
      ctx.beginPath();
      ctx.arc(46, 126, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawDragon(c, false, 1);
    drawDragon(c, false, -1);
    drawDragon(b, true, 1);
    drawDragon(b, true, -1);

    // Flaming Pearl (`火焰宝珠`) at upper center
    c.fillStyle = '#f8f0dc';
    c.strokeStyle = '#8f8266';
    c.lineWidth = 4.5;
    c.beginPath();
    c.arc(W * 0.5, 108, 24, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    b.fillStyle = '#ffffff';
    b.beginPath();
    b.arc(W * 0.5, 108, 26, 0, Math.PI * 2);
    b.fill();
  }

  return {
    map: makeTex(THREE, colC, renderer, { clamp: true, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { clamp: true, srgb: false }),
  };
}

// ============================================================================
// 4. QING IMPERIAL `金龙和玺彩画` POLYCHROME FRIEZE (1024px)
// ============================================================================
function buildHexiPolychromeTex(THREE, renderer) {
  const W = 1024;
  const H = 256;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich mineral ultramarine (`石青`) upper & malachite (`石绿`) lower bands
    ctx.fillStyle = '#123760';
    ctx.fillRect(0, 0, W, H * 0.52);
    ctx.fillStyle = '#145246';
    ctx.fillRect(0, H * 0.52, W, H * 0.48);

    // Crimson divider fillet (`由额垫板`) & double gold framing fillets (`沥粉贴金`)
    ctx.fillStyle = '#6c1814';
    ctx.fillRect(0, H * 0.48, W, H * 0.08);
    ctx.fillStyle = '#ecc048';
    ctx.fillRect(0, 6, W, 8);
    ctx.fillRect(0, H * 0.47, W, 6);
    ctx.fillRect(0, H * 0.55, W, 6);
    ctx.fillRect(0, H - 14, W, 8);

    const segs = 4;
    const sw = W / segs;
    for (let i = 0; i < segs; i++) {
      const x0 = i * sw;
      // Ornate `枋心` & `箍头` bracketed cartouches
      ctx.strokeStyle = '#f6d160';
      ctx.lineWidth = 5;
      ctx.strokeRect(x0 + 14, 22, sw - 28, H * 0.35);
      ctx.strokeRect(x0 + 14, H * 0.62, sw - 28, H * 0.28);

      // Corner `找头` golden lotus accents
      ctx.fillStyle = '#227262';
      ctx.fillRect(x0 + 20, 28, 36, H * 0.30);
      ctx.fillRect(x0 + sw - 56, 28, 36, H * 0.30);

      // Sweeping golden `行龙` Imperial Dragon S-scroll in upper blue panel
      ctx.strokeStyle = '#ffdf70';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 + 62, 74);
      ctx.bezierCurveTo(x0 + sw * 0.36, 28, x0 + sw * 0.64, 108, x0 + sw - 62, 62);
      ctx.stroke();

      // Vermilion flaming pearl + gilded ring at center of every bay
      ctx.fillStyle = '#c83226';
      ctx.beginPath();
      ctx.arc(x0 + sw * 0.5, 68, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffe582';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Lower malachite panel golden `升龙` & Ruyi cloud wave
      ctx.strokeStyle = '#f0ca56';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x0 + 28, H * 0.76);
      ctx.quadraticCurveTo(x0 + sw * 0.32, H * 0.64, x0 + sw * 0.5, H * 0.76);
      ctx.quadraticCurveTo(x0 + sw * 0.68, H * 0.88, x0 + sw - 28, H * 0.76);
      ctx.stroke();
    }
  }

  return makeTex(THREE, canvas, renderer, { repeat: [5, 1], srgb: true });
}

// ============================================================================
// 5. IMPERIAL LATTICE DOORS (`三交六椀菱花隔扇`) & 9×9 GILDED-STUD PALACE GATE
// ============================================================================
function buildPalaceLatticeTex(THREE, renderer) {
  const S = 512;
  const canvas = makeCanvas(S, S);
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm backlit golden-ivory rice paper (`窗棂暖光纸`)
    const bg = ctx.createLinearGradient(0, 0, 0, S);
    bg.addColorStop(0, '#f8dca4');
    bg.addColorStop(0.65, '#e8bc74');
    bg.addColorStop(1, '#7a1f1b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    // Lower solid crimson `裙板` panel with carved golden `如意云纹` border
    ctx.fillStyle = '#751a17';
    ctx.fillRect(0, S * 0.66, S, S * 0.34);
    ctx.strokeStyle = '#e5b848';
    ctx.lineWidth = 5;
    ctx.strokeRect(20, S * 0.70, S - 40, S * 0.25);
    ctx.strokeStyle = '#b98924';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(30, S * 0.73, S - 60, S * 0.19);

    // Upper imperial `三交六椀菱花` hexagonal floral lattice
    ctx.strokeStyle = '#681613';
    ctx.lineWidth = 5.5;
    const step = 44;
    for (let y = 0; y <= S * 0.66; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(S, y);
      ctx.stroke();
    }
    for (let x = 0; x <= S; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S * 0.66);
      ctx.stroke();
    }
    ctx.lineWidth = 3.2;
    for (let y = 0; y < S * 0.66; y += step) {
      for (let x = 0; x < S; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + step, y + step);
        ctx.moveTo(x + step, y);
        ctx.lineTo(x, y + step);
        ctx.stroke();
        // Gilded flower-heart boss
        ctx.fillStyle = '#ecc04d';
        ctx.beginPath();
        ctx.arc(x + step * 0.5, y + step * 0.5, 4.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Thick crimson outer stiles & golden corner hinge brackets (`鎏金护角`)
    ctx.strokeStyle = '#581210';
    ctx.lineWidth = 20;
    ctx.strokeRect(0, 0, S, S);
    ctx.fillStyle = '#e7bd4c';
    ctx.fillRect(0, 0, 32, 16);
    ctx.fillRect(S - 32, 0, 32, 16);
    ctx.fillRect(0, S - 16, 32, 16);
    ctx.fillRect(S - 32, S - 16, 32, 16);
  }

  return makeTex(THREE, canvas, renderer, { repeat: [1, 1], srgb: true });
}

/**
 * Imperial Crimson Palace Gate with 9×9 Golden Door Studs & Lion-Head Bronze Ring (`九九鎏金门钉朱门`)
 */
function buildStuddedGateDoorTex(THREE, renderer) {
  const W = 256;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#621411');
    g.addColorStop(0.5, '#7e1c18');
    g.addColorStop(1, '#5d1210');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Gilded horizontal trim bands
    ctx.fillStyle = '#d4a337';
    ctx.fillRect(0, 12, W, 10);
    ctx.fillRect(0, H - 24, W, 12);

    // 9 rows × 9 cols gilded boss studs (`纵九横九鎏金门钉`)
    for (let r = 0; r < 9; r++) {
      for (let col = 0; col < 7; col++) {
        const sx = 28 + col * 33;
        const sy = 56 + r * 44;
        const sg = ctx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, 8);
        sg.addColorStop(0, '#fff0a4');
        sg.addColorStop(0.6, '#e5b33d');
        sg.addColorStop(1, '#855810');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Gilded Lion-Head Knocker (`铺首衔环`)
    ctx.strokeStyle = '#f0c44d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.54, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d8a638';
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.50, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTex(THREE, c, renderer, { clamp: true, srgb: true });
}

function buildCrimsonWallSet(THREE, renderer) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    const g = c.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, '#912d23');
    g.addColorStop(0.68, '#7f241d');
    g.addColorStop(1, '#581a15');
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, S, S);

    // Subtle weathered masonry courses beneath plaster
    for (let y = 0; y < S; y += 32) {
      c.fillStyle = 'rgba(54, 14, 10, 0.08)';
      c.fillRect(0, y, S, 2);
      b.fillStyle = '#707070';
      b.fillRect(0, y, S, 2);
    }
    for (let i = 0; i < 460; i++) {
      const x = hash2(i, 3.3) * S;
      const y = hash2(i, 9.1) * S;
      const w = 12 + hash2(i, 5.1) * 32;
      const h = 8 + hash2(i, 2.7) * 18;
      c.fillStyle = i % 2 === 0 ? 'rgba(176, 68, 50, 0.09)' : 'rgba(58, 14, 10, 0.11)';
      c.fillRect(x, y, w, h);
      b.fillStyle = i % 2 === 0 ? '#8e8e8e' : '#707070';
      b.fillRect(x, y, w, h);
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat: [6, 1], srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat: [6, 1], srgb: false }),
  };
}

// ============================================================================
// 6. QUFU BLUESTONE COURTYARD PAVING (`阙里青石板神道` & `露台方砖`)
// ============================================================================
function buildCourtyardStoneSet(THREE, renderer, { repeat = [18, 28], warmTone = false } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const c = colC.getContext('2d');
  const b = bumpC.getContext('2d');

  if (c && b) {
    c.fillStyle = warmTone ? '#b2aa9a' : '#858278';
    c.fillRect(0, 0, S, S);
    b.fillStyle = '#888888';
    b.fillRect(0, 0, S, S);

    const rows = 8;
    const cols = 6;
    const rh = S / rows;
    const cw = S / cols;

    for (let i = 0; i < rows; i++) {
      const off = (i % 2) * cw * 0.5;
      for (let j = -1; j <= cols; j++) {
        const x = j * cw + off;
        const y = i * rh;
        const v = hash2(i * 7.1, j * 3.9);
        const base = warmTone ? 168 : 122;
        const shade = Math.round(base + v * 28);
        c.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 10})`;
        c.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
        // Subtle bevel highlight
        c.strokeStyle = 'rgba(245, 240, 228, 0.18)';
        c.lineWidth = 1.5;
        c.strokeRect(x + 3.5, y + 3.5, cw - 7, rh - 7);

        b.fillStyle = `rgb(${Math.round(134 + v * 26)}, ${Math.round(134 + v * 26)}, ${Math.round(134 + v * 26)})`;
        b.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
      }
      c.fillStyle = warmTone ? 'rgba(98, 92, 80, 0.45)' : 'rgba(62, 68, 54, 0.58)';
      c.fillRect(0, i * rh, S, 3);
      b.fillStyle = '#2c2c2c';
      b.fillRect(0, i * rh, S, 3.5);
    }
  }

  return {
    map: makeTex(THREE, colC, renderer, { repeat, srgb: true }),
    bumpMap: makeTex(THREE, bumpC, renderer, { repeat, srgb: false }),
  };
}

// ============================================================================
// 7. CALLIGRAPHIC IMPERIAL PLAQUES & STONES
// ============================================================================
function buildCalligraphyPlaqueTex(
  THREE,
  renderer,
  text,
  {
    vertical = false,
    bgHex = '#0d2546',
    borderHex = '#ebc250',
    textHex = '#ffe57d',
    w = 512,
    h = 256,
  } = {}
) {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);

    // Intricate gilded dragon-scroll inner frame
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#9c721a';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Subtle Imperial Seal stamp (`御玺朱印`) at top center
    if (bgHex.startsWith('#0') || bgHex.startsWith('#1')) {
      ctx.fillStyle = '#c82d24';
      ctx.fillRect(w * 0.5 - 12, 26, 24, 24);
      ctx.strokeStyle = '#f2b8a8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.5 - 10, 28, 20, 20);
    }

    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = Array.from(text);

    if (vertical) {
      const fontSize = Math.floor(Math.min(w * 0.56, (h - 76) / Math.max(1, chars.length)));
      ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
      const stepY = (h - 82) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, w * 0.5, 44 + stepY * (idx + 0.5));
      });
    } else {
      const fontSize = Math.floor(Math.min(h * 0.56, (w - 84) / Math.max(1, chars.length)));
      ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
      const stepX = (w - 88) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, 44 + stepX * (idx + 0.5), h * 0.54);
      });
    }
  }
  return makeTex(THREE, canvas, renderer, { clamp: true, srgb: true });
}

function buildImperialSteleTex(THREE, renderer, titleText = '御制重修孔庙碑') {
  const W = 256;
  const H = 512;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#6c6e6a';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(220,220,214,0.08)' : 'rgba(38,40,38,0.09)';
      ctx.fillRect(hash2(i, 1.1) * W, hash2(i, 5.2) * H, 10, 6);
    }
    ctx.strokeStyle = '#a4a69e';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 18, W - 32, H - 36);
    ctx.fillStyle = '#d4d2c8';
    ctx.font = '700 22px "Songti SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.fillText(titleText.slice(0, 4), W * 0.5, 58);

    ctx.strokeStyle = 'rgba(216, 214, 204, 0.48)';
    ctx.lineWidth = 2;
    for (let col = 0; col < 9; col++) {
      const x = W - 34 - col * 22;
      for (let row = 0; row < 16; row++) {
        const y = 96 + row * 22;
        if ((col + row) % 7 === 0) continue;
        ctx.strokeRect(x - 5, y - 5, 10, 12);
      }
    }
  }
  return makeTex(THREE, canvas, renderer, { clamp: true, srgb: true });
}

// ============================================================================
// 8. BOTANICAL MATERIALS PROVIDED BY SHARED `shared_assets/botanical_kit.js`
//    (`treeBark`, `ancientCypressBark`, `cypressSpray`, `apricotBlossomSpray`, `broadleafSpray`)
// ============================================================================

// ============================================================================
// MAIN MATERIAL BANK EXPORT
// ============================================================================
export function createConfuciusMaterials(THREE, renderer) {
  const bot = createSharedBotanicalMaterials(THREE, renderer);

  const yellowTiles = buildYellowGlazeTileSet(THREE, renderer);
  const dragonStone = buildDragonColumnStoneSet(THREE, renderer);
  const dragonScale = buildDragonScaleStoneSet(THREE, renderer);
  const whiteMarble = buildWhiteMarbleSet(THREE, renderer);
  const marbleBalPanel = buildMarbleBalustradePanelSet(THREE, renderer);
  const dragonRamp = buildDragonRampSet(THREE, renderer);
  const hexiTex = buildHexiPolychromeTex(THREE, renderer);
  const latticeTex = buildPalaceLatticeTex(THREE, renderer);
  const studdedGateTex = buildStuddedGateDoorTex(THREE, renderer);
  const crimsonWall = buildCrimsonWallSet(THREE, renderer);
  const courtyardStone = buildCourtyardStoneSet(THREE, renderer, { repeat: [18, 28], warmTone: false });
  const terraceDeckStone = buildCourtyardStoneSet(THREE, renderer, { repeat: [9, 6], warmTone: true });

  const plaqueDacheng = buildCalligraphyPlaqueTex(THREE, renderer, '大成殿', {
    vertical: true,
    w: 240,
    h: 480,
    bgHex: '#0c2444',
    borderHex: '#ebc250',
    textHex: '#ffe67c',
  });
  const plaqueWanshi = buildCalligraphyPlaqueTex(THREE, renderer, '万世师表', {
    vertical: false,
    w: 600,
    h: 220,
    bgHex: '#0e2848',
    borderHex: '#edc452',
    textHex: '#ffe880',
  });
  const plaqueXingtan = buildCalligraphyPlaqueTex(THREE, renderer, '杏坛', {
    vertical: true,
    w: 220,
    h: 380,
    bgHex: '#0e2848',
    borderHex: '#e9c04e',
    textHex: '#ffe47a',
  });
  const plaqueDachengGate = buildCalligraphyPlaqueTex(THREE, renderer, '大成门', {
    vertical: true,
    w: 220,
    h: 400,
    bgHex: '#0e2848',
    borderHex: '#e9c04e',
    textHex: '#ffe47a',
  });
  const plaqueJinsheng = buildCalligraphyPlaqueTex(THREE, renderer, '金声玉振', {
    vertical: false,
    w: 560,
    h: 200,
    bgHex: '#dfd8c8',
    borderHex: '#968c78',
    textHex: '#34302a',
  });
  const plaqueShouzhigui = buildCalligraphyPlaqueTex(THREE, renderer, '先师手植桧', {
    vertical: true,
    w: 180,
    h: 420,
    bgHex: '#dbd4c6',
    borderHex: '#8a8272',
    textHex: '#2c2924',
  });
  const plaqueSpiritTablet = buildCalligraphyPlaqueTex(THREE, renderer, '至圣先师孔子神位', {
    vertical: true,
    w: 160,
    h: 460,
    bgHex: '#7d1814',
    borderHex: '#f0c44d',
    textHex: '#ffe880',
  });
  const steleFaceTex = buildImperialSteleTex(THREE, renderer, '御制碑文');
  const xingtanSteleTex = buildCalligraphyPlaqueTex(THREE, renderer, '杏坛', {
    vertical: true,
    w: 220,
    h: 440,
    bgHex: '#787770',
    borderHex: '#aaa89e',
    textHex: '#e6e0cc',
  });

  const extraTextures = [
    yellowTiles.map,
    yellowTiles.bumpMap,
    yellowTiles.roughnessMap,
    dragonStone.map,
    dragonStone.bumpMap,
    dragonScale.map,
    dragonScale.bumpMap,
    whiteMarble.map,
    whiteMarble.bumpMap,
    marbleBalPanel.map,
    marbleBalPanel.bumpMap,
    dragonRamp.map,
    dragonRamp.bumpMap,
    hexiTex,
    latticeTex,
    studdedGateTex,
    crimsonWall.map,
    crimsonWall.bumpMap,
    courtyardStone.map,
    courtyardStone.bumpMap,
    terraceDeckStone.map,
    terraceDeckStone.bumpMap,
    plaqueDacheng,
    plaqueWanshi,
    plaqueXingtan,
    plaqueDachengGate,
    plaqueJinsheng,
    plaqueShouzhigui,
    plaqueSpiritTablet,
    steleFaceTex,
    xingtanSteleTex,
  ];

  const materials = {
    ...bot.materials,

    yellowRoofTile: new THREE.MeshStandardMaterial({
      map: yellowTiles.map,
      bumpMap: yellowTiles.bumpMap,
      bumpScale: 0.068,
      roughnessMap: yellowTiles.roughnessMap,
      roughness: 0.30,
      metalness: 0.16,
    }),
    yellowGlazeTrim: new THREE.MeshStandardMaterial({
      color: 0xebb130,
      roughness: 0.22,
      metalness: 0.24,
    }),
    yellowTileRib: new THREE.MeshStandardMaterial({
      color: 0xe0a426,
      roughness: 0.26,
      metalness: 0.20,
    }),
    greenGlazeTrim: new THREE.MeshStandardMaterial({
      color: 0x2c6b4d,
      roughness: 0.28,
      metalness: 0.16,
    }),
    greyRoofTile: new THREE.MeshStandardMaterial({
      color: 0x575b5e,
      bumpMap: yellowTiles.bumpMap,
      bumpScale: 0.045,
      roughness: 0.72,
      metalness: 0.06,
    }),

    gildedGold: new THREE.MeshStandardMaterial({
      color: 0xf2c850,
      roughness: 0.24,
      metalness: 0.86,
    }),
    ancientBronze: new THREE.MeshStandardMaterial({
      color: 0x4c4436,
      roughness: 0.38,
      metalness: 0.76,
    }),
    jadeChime: new THREE.MeshStandardMaterial({
      color: 0x5a7866,
      roughness: 0.34,
      metalness: 0.18,
    }),

    // Signature High-Relief Coiled-Dragon Limestone (`盘龙石柱`)
    dragonColumnStone: new THREE.MeshStandardMaterial({
      map: dragonStone.map,
      bumpMap: dragonStone.bumpMap,
      bumpScale: 0.095,
      roughness: 0.70,
      metalness: 0.04,
    }),
    dragonSculptStone: new THREE.MeshStandardMaterial({
      map: dragonScale.map,
      bumpMap: dragonScale.bumpMap,
      bumpScale: 0.088,
      roughness: 0.60,
      metalness: 0.06,
    }),
    dragonCarvedTrim: new THREE.MeshStandardMaterial({
      color: 0xe6dfd0,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.045,
      roughness: 0.58,
      metalness: 0.05,
    }),
    dragonPearlStone: new THREE.MeshStandardMaterial({
      color: 0xf8f0dc,
      emissive: new THREE.Color(0x3a2e16),
      emissiveIntensity: 0.14,
      roughness: 0.32,
      metalness: 0.16,
    }),

    whiteMarble: new THREE.MeshStandardMaterial({
      map: whiteMarble.map,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.042,
      roughness: 0.56,
      metalness: 0.04,
    }),
    carvedMarbleLight: new THREE.MeshStandardMaterial({
      color: 0xf0eae0,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.025,
      roughness: 0.52,
      metalness: 0.04,
    }),
    marbleBalustradePanel: new THREE.MeshStandardMaterial({
      map: marbleBalPanel.map,
      bumpMap: marbleBalPanel.bumpMap,
      bumpScale: 0.075,
      roughness: 0.54,
      metalness: 0.04,
    }),
    dragonRampMarble: new THREE.MeshStandardMaterial({
      map: dragonRamp.map,
      bumpMap: dragonRamp.bumpMap,
      bumpScale: 0.095,
      roughness: 0.48,
      metalness: 0.05,
    }),
    qiluLimestone: new THREE.MeshStandardMaterial({
      color: 0xc2bcb0,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.045,
      roughness: 0.74,
      metalness: 0.03,
    }),
    bixiDarkStone: new THREE.MeshStandardMaterial({
      color: 0x727068,
      bumpMap: whiteMarble.bumpMap,
      bumpScale: 0.06,
      roughness: 0.72,
      metalness: 0.05,
    }),

    hexiFrieze: new THREE.MeshStandardMaterial({
      map: hexiTex,
      roughness: 0.44,
      metalness: 0.18,
    }),
    dougongBlueGreen: new THREE.MeshStandardMaterial({
      color: 0x19534e,
      roughness: 0.52,
      metalness: 0.12,
    }),
    dougongBlue: new THREE.MeshStandardMaterial({
      color: 0x153a62,
      roughness: 0.50,
      metalness: 0.14,
    }),
    dougongGoldAccent: new THREE.MeshStandardMaterial({
      color: 0xd4a63a,
      roughness: 0.36,
      metalness: 0.44,
    }),
    crimsonTimber: new THREE.MeshStandardMaterial({
      color: 0x7e1e1a,
      roughness: 0.46,
      metalness: 0.08,
    }),
    crimsonDoor: new THREE.MeshStandardMaterial({
      map: studdedGateTex,
      roughness: 0.42,
      metalness: 0.16,
    }),
    crimsonWall: new THREE.MeshStandardMaterial({
      map: crimsonWall.map,
      bumpMap: crimsonWall.bumpMap,
      bumpScale: 0.042,
      roughness: 0.84,
      metalness: 0.02,
    }),
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeTex,
      emissive: new THREE.Color(0xffb556),
      emissiveIntensity: 0.24,
      roughness: 0.44,
      metalness: 0.06,
    }),
    sanctuaryInterior: new THREE.MeshStandardMaterial({
      color: 0x2c1610,
      emissive: new THREE.Color(0x9a561e),
      emissiveIntensity: 0.36,
      roughness: 0.84,
      metalness: 0.04,
    }),

    courtyardStone: new THREE.MeshStandardMaterial({
      map: courtyardStone.map,
      bumpMap: courtyardStone.bumpMap,
      bumpScale: 0.040,
      roughness: 0.80,
      metalness: 0.03,
    }),
    axialStonePath: new THREE.MeshStandardMaterial({
      map: terraceDeckStone.map,
      bumpMap: terraceDeckStone.bumpMap,
      bumpScale: 0.036,
      roughness: 0.70,
      metalness: 0.04,
    }),
    earthMeadow: new THREE.MeshStandardMaterial({
      color: 0x5c6648,
      roughness: 0.94,
      metalness: 0.01,
    }),
    distantHill: new THREE.MeshStandardMaterial({
      color: 0x687a78,
      roughness: 0.96,
      metalness: 0.0,
    }),

    plaqueDacheng: new THREE.MeshStandardMaterial({ map: plaqueDacheng, roughness: 0.34, metalness: 0.26 }),
    plaqueWanshi: new THREE.MeshStandardMaterial({ map: plaqueWanshi, roughness: 0.34, metalness: 0.26 }),
    plaqueXingtan: new THREE.MeshStandardMaterial({ map: plaqueXingtan, roughness: 0.34, metalness: 0.26 }),
    plaqueDachengGate: new THREE.MeshStandardMaterial({ map: plaqueDachengGate, roughness: 0.34, metalness: 0.26 }),
    plaqueJinsheng: new THREE.MeshStandardMaterial({ map: plaqueJinsheng, roughness: 0.66, metalness: 0.05 }),
    plaqueShouzhigui: new THREE.MeshStandardMaterial({ map: plaqueShouzhigui, roughness: 0.68, metalness: 0.04 }),
    plaqueSpiritTablet: new THREE.MeshStandardMaterial({ map: plaqueSpiritTablet, roughness: 0.36, metalness: 0.28 }),
    steleFace: new THREE.MeshStandardMaterial({ map: steleFaceTex, roughness: 0.70, metalness: 0.05 }),
    xingtanSteleFace: new THREE.MeshStandardMaterial({ map: xingtanSteleTex, roughness: 0.68, metalness: 0.05 }),

    // Shared botanical materials (`ancientCypressBark`, `cypressSpray`, `apricotBlossomSpray`)
    // are inherited directly from `bot.materials` (`shared_assets/botanical_kit.js`).
    apricotPetal: new THREE.MeshStandardMaterial({
      color: 0xfce1e7,
      roughness: 0.60,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),

    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffd280,
      emissive: new THREE.Color(0xff7e2b),
      emissiveIntensity: 0.52,
      roughness: 0.34,
      metalness: 0.04,
    }),
    incenseMist: new THREE.MeshBasicMaterial({
      color: 0xeae5da,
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
