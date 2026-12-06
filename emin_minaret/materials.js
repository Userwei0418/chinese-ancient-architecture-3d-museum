/**
 * Turpan Emin Minaret & Oasis Mosque (`新疆吐鲁番 · 苏公塔（额敏塔）与绿洲礼拜寺 · 西域流派`)
 * High-Craft Procedural PBR Material Bank v2 (`materials.js`):
 *   - 15 High-Relief Turpan Geometric Brick-Masonry Pattern Bands (`十五种深浮雕砖雕几何花纹`)
 *   - Islamic Girih Brick & Peacock-Turquoise Glazed Mosaic Spandrel Panels (`西域八角星琉璃砖雕门额`)
 *   - Uyghur Geometric Mashrabiya Wooden Lattice Windows (`维吾尔木格花窗`) & Carved Panel Doors (`胡杨雕花大门`)
 *   - Herringbone Courtyard Brick Paving (`人字斜砌青黄方砖`), Painted Aywan Coffered Ceiling & Hotan Carpets
 *   - Chinese & Chagatai Uyghur Bilingual Chronicle Steles, Karez Water, Xinjiang White Poplar, Huyang & Oasis Reeds
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getMaxAniso(renderer) {
  if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
    return Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  }
  return 4;
}

function finishTex(THREE, canvas, renderer, { repeat = [1, 1], isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (!clamp) tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getMaxAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates deeply sculpted high-contrast color + bump textures for all 15 historical brick bands
 * of Emin Minaret (`苏公塔十五种砖雕几何花纹`), with sharp desert-sun crevice AO & sunlit top bevels.
 */
function buildMinaretBrickBandTextures(THREE, renderer, patternIndex) {
  const W = 512;
  const H = 256;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  // Deep shadow-carved mortar recesses
  ctx.fillStyle = '#473623';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#141414';
  btx.fillRect(0, 0, W, H);

  const brickTone = (seed, lift = 0) => {
    const n = hash2(seed, patternIndex * 7.3) - 0.5;
    const r = Math.min(246, Math.max(108, Math.round(205 + n * 24 + lift)));
    const g = Math.min(228, Math.max(92, Math.round(178 + n * 20 + lift * 0.9)));
    const b = Math.min(190, Math.max(66, Math.round(134 + n * 18 + lift * 0.78)));
    return `rgb(${r},${g},${b})`;
  };

  const drawBrick = (x, y, w, h, seed, relief = 1.0) => {
    const pad = 1.5;
    const bx = x + pad;
    const by = y + pad;
    const bw = Math.max(2, w - pad * 2);
    const bh = Math.max(2, h - pad * 2);
    const lift = relief > 0.85 ? 24 : relief < 0.4 ? -44 : -4;
    ctx.fillStyle = brickTone(seed, lift);
    ctx.fillRect(bx, by, bw, bh);

    // Crisp sun-raked top bevel + deep underside cast shadow for protruding relief bricks
    if (relief > 0.75) {
      ctx.fillStyle = 'rgba(255, 248, 224, 0.34)';
      ctx.fillRect(bx, by, bw, Math.max(2, bh * 0.22));
      ctx.fillStyle = 'rgba(32, 20, 10, 0.42)';
      ctx.fillRect(bx, by + bh, bw, Math.max(2.5, bh * 0.26));
    } else {
      ctx.fillStyle = 'rgba(24, 16, 8, 0.32)';
      ctx.fillRect(bx, by, bw, Math.max(1.5, bh * 0.24));
    }

    const gv = Math.round(35 + relief * 215);
    btx.fillStyle = `rgb(${gv},${gv},${gv})`;
    btx.fillRect(bx, by, bw, bh);
  };

  const cols = 16;
  const rows = 10;
  const cw = W / cols;
  const rh = H / rows;

  for (let r = 0; r < rows; r++) {
    const isBorder = r === 0 || r === rows - 1;
    const shift = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + shift;
      const y = r * rh;
      const seed = r * 41 + c * 13 + patternIndex * 97;

      if (isBorder) {
        drawBrick(x, y, cw, rh, seed, 0.94);
        continue;
      }

      const u = (c + 0.5 + (r % 2) * 0.5) / cols;
      const v = (r - 1) / (rows - 2);
      let relief = 0.65;

      switch (patternIndex % 15) {
        case 0:
          relief = (r % 2 === 0 ? 0.88 : 0.52) + (hash2(c, r) - 0.5) * 0.14;
          break;
        case 1: {
          const wave = Math.sin(u * Math.PI * 8) * 0.35 + 0.5;
          relief = Math.abs(v - wave) < 0.21 ? 1.0 : 0.16;
          break;
        }
        case 2: {
          const du = Math.abs(((u * 4) % 1) - 0.5) * 2;
          const dv = Math.abs(v - 0.5) * 2;
          const d = du + dv;
          relief = Math.abs(d - 0.92) < 0.24 || d < 0.3 ? 1.0 : 0.15;
          break;
        }
        case 3: {
          const diag = (u * 8 + (v > 0.5 ? v : 1 - v) * 2.2) % 1;
          relief = diag < 0.52 ? 1.0 : 0.18;
          break;
        }
        case 4: {
          const saw = Math.abs(((u * 8) % 1) - 0.5) * 2;
          relief = v < saw * 0.86 + 0.1 ? 0.98 : 0.14;
          break;
        }
        case 5: {
          const lx = (((u * 4) % 1) - 0.5) * 2;
          const ly = (v - 0.5) * 2;
          const dist = Math.hypot(lx, ly);
          const cross = Math.abs(lx) < 0.26 || Math.abs(ly) < 0.26;
          relief = (cross && dist < 0.88) || dist < 0.34 ? 1.0 : 0.16;
          break;
        }
        case 6: {
          const lx = (((u * 4) % 1) - 0.5) * 2;
          const ly = (v - 0.5) * 2;
          const d1 = Math.max(Math.abs(lx), Math.abs(ly));
          const d2 = (Math.abs(lx) + Math.abs(ly)) * 0.72;
          relief = Math.min(d1, d2) < 0.56 ? 1.0 : Math.min(d1, d2) < 0.8 ? 0.14 : 0.92;
          break;
        }
        case 7:
          relief = c % 2 === 0 ? 1.0 : 0.16;
          break;
        case 8: {
          const lx = Math.abs((((u * 4) % 1) - 0.5) * 2);
          const ly = Math.abs((v - 0.5) * 2);
          const ring = Math.max(lx, ly);
          relief = ring > 0.72 || ring < 0.35 ? 1.0 : 0.14;
          break;
        }
        case 9: {
          const lx = (((u * 4) % 1) - 0.5) * 2;
          const ly = (v - 0.5) * 2;
          const a = Math.atan2(ly, lx);
          const rad = Math.hypot(lx, ly);
          const petal = 0.56 + 0.25 * Math.cos(a * 4);
          relief = rad < petal ? 1.0 : 0.16;
          break;
        }
        case 10: {
          const d1 = Math.abs(((u * 6 + v * 1.5) % 1) - 0.5);
          const d2 = Math.abs(((u * 6 - v * 1.5 + 4) % 1) - 0.5);
          relief = d1 < 0.16 || d2 < 0.16 ? 1.0 : 0.16;
          break;
        }
        case 11: {
          const lx = Math.abs((((u * 6) % 1) - 0.5) * 2);
          const arch = 1 - Math.pow(lx, 1.35) * 0.92;
          relief = v > arch - 0.12 || lx > 0.78 ? 0.98 : 0.14;
          break;
        }
        case 12:
          relief = (r + c) % 2 === 0 ? 1.0 : 0.16;
          break;
        case 13: {
          const rowPhase = r >= 5 ? 0.5 : 0;
          const lx = (((u * 6 + rowPhase) % 1) - 0.5) * 2;
          const ly = ((v * 2) % 1) * 1.2 - 0.1;
          const rad = Math.hypot(lx, ly);
          relief = Math.abs(rad - 0.78) < 0.24 ? 1.0 : 0.18;
          break;
        }
        case 14: {
          const lx = Math.abs((((u * 8) % 1) - 0.5) * 2);
          relief = (v > 0.55 && lx < 0.58) || v < 0.22 ? 1.0 : 0.15;
          break;
        }
      }

      drawBrick(x, y, cw, rh, seed, relief);
    }
  }

  // Subtle desert weathering & sand-streaked patina
  for (let i = 0; i < 28; i++) {
    const sx = hash2(i, patternIndex) * W;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(224, 198, 154, 0.08)' : 'rgba(72, 52, 32, 0.07)';
    ctx.fillRect(sx, 0, 4 + hash2(i, 9) * 10, H);
  }

  const repeatX = patternIndex >= 11 ? 3 : patternIndex >= 6 ? 4 : 5;
  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [repeatX, 1], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [repeatX, 1], isColor: false }),
  };
}

/**
 * Western Regions Islamic Girih Brick & Peacock-Turquoise Glazed Mosaic Tile Panel (`皮什塔克琉璃砖雕门额`)
 */
function buildPishtaqMosaicTex(THREE, renderer) {
  const W = 512;
  const H = 256;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#ba9d70';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#707070';
  btx.fillRect(0, 0, W, H);

  // Outer stepped geometric brick & lapis border
  ctx.strokeStyle = '#1b5078';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.strokeStyle = '#1c8d94';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  // Repeating 8-pointed Silk Road star Girih tessellation
  const cols = 4;
  const rows = 2;
  const cw = (W - 64) / cols;
  const ch = (H - 64) / rows;
  for (let ry = 0; ry < rows; ry++) {
    for (let cx = 0; cx < cols; cx++) {
      const mx = 32 + (cx + 0.5) * cw;
      const my = 32 + (ry + 0.5) * ch;

      // Recessed warm brick lozenge frame
      ctx.fillStyle = '#7c5f3f';
      ctx.beginPath();
      ctx.moveTo(mx, my - ch * 0.45);
      ctx.lineTo(mx + cw * 0.45, my);
      ctx.lineTo(mx, my + ch * 0.45);
      ctx.lineTo(mx - cw * 0.45, my);
      ctx.closePath();
      ctx.fill();

      // Interlocking 8-pointed star in peacock turquoise & lapis blue
      ctx.fillStyle = (cx + ry) % 2 === 0 ? '#1d8c94' : '#205582';
      for (let rot = 0; rot < 2; rot++) {
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate((rot * Math.PI) / 4);
        ctx.fillRect(-26, -26, 52, 52);
        ctx.strokeStyle = '#e5cfa0';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-26, -26, 52, 52);
        ctx.restore();
      }

      // Golden terracotta center rosette
      ctx.fillStyle = '#d4af68';
      ctx.beginPath();
      ctx.arc(mx, my, 10, 0, Math.PI * 2);
      ctx.fill();

      btx.fillStyle = '#dddddd';
      btx.beginPath();
      btx.arc(mx, my, 28, 0, Math.PI * 2);
      btx.fill();
    }
  }

  return {
    map: finishTex(THREE, cCol, renderer, { clamp: true, isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { clamp: true, isColor: false }),
  };
}

/**
 * Carved Uyghur Geometric Mashrabiya Wooden Window Lattice (`维吾尔木格花窗`)
 */
function buildMashrabiyaLatticeTex(THREE, renderer) {
  const W = 256;
  const H = 384;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cEmi = makeCanvas(W, H);
  const etx = cEmi.getContext('2d');

  // Warm shadowed interior panes glowing softly at dusk
  ctx.fillStyle = '#3b2b1a';
  ctx.fillRect(0, 0, W, H);
  etx.fillStyle = '#ffbc62';
  etx.fillRect(0, 0, W, H);

  // Carved walnut wooden outer frame & pointed arch tracery
  const drawBar = (x1, y1, x2, y2, lw = 8) => {
    ctx.strokeStyle = '#684428';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    etx.strokeStyle = '#000000';
    etx.lineWidth = lw + 2;
    etx.beginPath();
    etx.moveTo(x1, y1);
    etx.lineTo(x2, y2);
    etx.stroke();
  };

  // Diagonal interlocking diamond & hexagonal Islamic star muntins
  const step = 42;
  for (let y = -W; y < H + W; y += step) {
    drawBar(0, y, W, y + W, 6);
    drawBar(W, y, 0, y + W, 6);
  }
  for (let y = 0; y <= H; y += step * 1.5) {
    drawBar(0, y, W, y, 7);
  }
  drawBar(W * 0.5, 0, W * 0.5, H, 9);

  // Outer perimeter casing
  ctx.strokeStyle = '#53341d';
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, W - 22, H - 22);
  etx.strokeStyle = '#000000';
  etx.lineWidth = 26;
  etx.strokeRect(11, 11, W - 22, H - 22);

  return {
    map: finishTex(THREE, cCol, renderer, { clamp: true, isColor: true }),
    emissiveMap: finishTex(THREE, cEmi, renderer, { clamp: true, isColor: true }),
  };
}

/**
 * Carved Populus Wood Mosque Door Leaf (`胡杨木浅浮雕团花门扇`)
 */
function buildUyghurDoorPanelTex(THREE, renderer) {
  const W = 256;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#573720';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#909090';
  btx.fillRect(0, 0, W, H);

  // Wood grain streaks
  for (let x = 0; x < W; x += 3) {
    const n = hash2(x, 7.1) - 0.5;
    ctx.fillStyle = n > 0 ? 'rgba(120,78,44,0.22)' : 'rgba(34,18,8,0.24)';
    ctx.fillRect(x, 0, 2.5, H);
  }

  // Three sunken carved geometric panels vertically
  const panels = [
    [28, 30, W - 56, 98],
    [28, 152, W - 56, 208],
    [28, 384, W - 56, 98],
  ];
  for (const [px, py, pw, ph] of panels) {
    ctx.fillStyle = '#422816';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#8b5e36';
    ctx.lineWidth = 6;
    ctx.strokeRect(px, py, pw, ph);
    ctx.strokeStyle = '#b4844e';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 10, py + 10, pw - 20, ph - 20);

    // Carved 8-pointed medallion inside each door panel
    const mx = px + pw * 0.5;
    const my = py + ph * 0.5;
    const rad = Math.min(pw, ph) * 0.34;
    ctx.strokeStyle = '#a07242';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const r = k % 2 === 0 ? rad : rad * 0.58;
      if (k === 0) ctx.moveTo(mx + Math.cos(a) * r, my + Math.sin(a) * r);
      else ctx.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.stroke();

    btx.fillStyle = '#484848';
    btx.fillRect(px + 6, py + 6, pw - 12, ph - 12);
    btx.strokeStyle = '#e8e8e8';
    btx.lineWidth = 6;
    btx.strokeRect(px, py, pw, ph);
  }

  return {
    map: finishTex(THREE, cCol, renderer, { clamp: true, isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { clamp: true, isColor: false }),
  };
}

function buildLoessBrickTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#634f36';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#2e2e2e';
  btx.fillRect(0, 0, W, H);

  const rows = 16;
  const cols = 8;
  const rh = H / rows;
  const cw = W / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const n = hash2(c * 13 + r * 7, r * 31) - 0.5;
      const cr = Math.round(206 + n * 26);
      const cg = Math.round(179 + n * 22);
      const cb = Math.round(135 + n * 18);
      const x = c * cw + off + 1.5;
      const y = r * rh + 1.5;
      const bw = cw - 3;
      const bh = rh - 3;

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, y, bw, bh);
      ctx.fillStyle = 'rgba(255,244,218,0.18)';
      ctx.fillRect(x, y, bw, 3.2);
      ctx.fillStyle = 'rgba(48,34,20,0.22)';
      ctx.fillRect(x, y + bh - 3, bw, 3);

      const bv = Math.round(175 + n * 52);
      btx.fillStyle = `rgb(${bv},${bv},${bv})`;
      btx.fillRect(x, y, bw, bh);
    }
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [2, 2], isColor: false }),
  };
}

function buildMudPlasterTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#cdb082';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, W, H);

  for (let i = 0; i < 480; i++) {
    const x = hash2(i, 1.3) * W;
    const y = hash2(i, 2.7) * H;
    const rad = 14 + hash2(i, 4.1) * 44;
    const v = hash2(i, 5.9) - 0.5;
    ctx.fillStyle = v > 0 ? 'rgba(235,212,172,0.12)' : 'rgba(130,100,66,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.round(128 + v * 64);
    btx.fillStyle = `rgba(${bv},${bv},${bv},0.24)`;
    btx.beginPath();
    btx.arc(x, y, rad * 0.72, 0, Math.PI * 2);
    btx.fill();
  }

  // Authentic golden wheat-straw chaff embedded in Turpan adobe cob (`麦草泥抹面`)
  for (let i = 0; i < 1100; i++) {
    const x = hash2(i, 8.1) * W;
    const y = hash2(i, 9.4) * H;
    const ang = hash2(i, 10.7) * Math.PI;
    const len = 4 + hash2(i, 11.2) * 10;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(238,215,160,0.48)' : 'rgba(110,86,52,0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();

    btx.strokeStyle = 'rgba(218,218,218,0.38)';
    btx.beginPath();
    btx.moveTo(x, y);
    btx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    btx.stroke();
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [2, 2], isColor: false }),
  };
}

function buildFlamingSandstoneTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#b55635');
  grad.addColorStop(0.24, '#c76e42');
  grad.addColorStop(0.48, '#9e4328');
  grad.addColorStop(0.72, '#c9824f');
  grad.addColorStop(1.0, '#8d4329');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 5) {
    const n = hash2(y * 0.3, 4.4);
    ctx.fillStyle =
      n > 0.65
        ? 'rgba(228, 156, 94, 0.24)'
        : n < 0.3
          ? 'rgba(88, 30, 16, 0.26)'
          : 'rgba(182, 92, 52, 0.14)';
    ctx.fillRect(0, y, W, 3 + n * 5);
  }

  for (let i = 0; i < 140; i++) {
    const x = hash2(i, 12.1) * W;
    const w = 3 + hash2(i, 13.7) * 10;
    const dark = i % 2 === 0;
    ctx.fillStyle = dark ? 'rgba(64, 20, 10, 0.26)' : 'rgba(242, 180, 118, 0.18)';
    ctx.fillRect(x, 0, w, H);
    btx.fillStyle = dark ? 'rgba(30,30,30,0.48)' : 'rgba(228,228,228,0.45)';
    btx.fillRect(x, 0, w, H);
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [6, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [6, 2], isColor: false }),
  };
}

/**
 * Herringbone & Geometric Framed Courtyard Paving (`西域人字斜砌方砖庭院地坪`)
 */
function buildCourtyardFlagstoneTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#7e684b';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#363636';
  btx.fillRect(0, 0, W, H);

  // Outer sandstone curb frame per tile panel
  ctx.strokeStyle = '#c8b38c';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, W - 14, H - 14);
  btx.strokeStyle = '#c8c8c8';
  btx.lineWidth = 14;
  btx.strokeRect(7, 7, W - 14, H - 14);

  // Inner basket-weave / herringbone fired clay bricks
  const cells = 8;
  const sz = (W - 32) / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const horiz = (x + y) % 2 === 0;
      const ox = 16 + x * sz;
      const oy = 16 + y * sz;
      for (let k = 0; k < 2; k++) {
        const n = hash2(x * 19 + k * 7, y * 13 + k * 11) - 0.5;
        const r = Math.round(196 + n * 24);
        const g = Math.round(172 + n * 20);
        const b = Math.round(134 + n * 18);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        const bx = horiz ? ox + 1.5 : ox + k * (sz * 0.5) + 1.5;
        const by = horiz ? oy + k * (sz * 0.5) + 1.5 : oy + 1.5;
        const bw = horiz ? sz - 3 : sz * 0.5 - 3;
        const bh = horiz ? sz * 0.5 - 3 : sz - 3;
        ctx.fillRect(bx, by, bw, bh);

        const bv = Math.round(180 + n * 44);
        btx.fillStyle = `rgb(${bv},${bv},${bv})`;
        btx.fillRect(bx, by, bw, bh);
      }
    }
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [11, 9], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [11, 9], isColor: false }),
  };
}

function buildCofferedCeilingTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#3c2517';
  ctx.fillRect(0, 0, W, H);

  const cells = 2;
  const s = W / cells;
  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      const ox = cx * s;
      const oy = cy * s;
      ctx.fillStyle = '#793122';
      ctx.fillRect(ox + 10, oy + 10, s - 20, s - 20);
      ctx.strokeStyle = '#dfb566';
      ctx.lineWidth = 4;
      ctx.strokeRect(ox + 16, oy + 16, s - 32, s - 32);

      const mx = ox + s * 0.5;
      const my = oy + s * 0.5;
      ctx.fillStyle = '#1c5c63';
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const px = mx + Math.cos(a) * (s * 0.37);
        const py = my + Math.sin(a) * (s * 0.37);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ebd083';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#cb4c2e';
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.save();
        ctx.translate(mx + Math.cos(a) * 35, my + Math.sin(a) * 35);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#f2d68b';
      ctx.beginPath();
      ctx.arc(mx, my, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finishTex(THREE, c, renderer, { repeat: [4, 7], isColor: true });
}

function buildPrayerCarpetTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#8b2720';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#1d4c5c';
  ctx.lineWidth = 24;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = '#dfb764';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeRect(8, 8, W - 16, H - 16);

  for (let i = 0; i < 4; i++) {
    const cx = 64 + i * 128;
    ctx.fillStyle = '#20515e';
    ctx.beginPath();
    ctx.moveTo(cx - 46, H - 56);
    ctx.lineTo(cx - 46, 150);
    ctx.lineTo(cx, 72);
    ctx.lineTo(cx + 46, 150);
    ctx.lineTo(cx + 46, H - 56);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#e6c373';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#c85a31';
    ctx.beginPath();
    ctx.moveTo(cx, 195);
    ctx.lineTo(cx + 26, 265);
    ctx.lineTo(cx, 335);
    ctx.lineTo(cx - 26, 265);
    ctx.closePath();
    ctx.fill();
  }

  return finishTex(THREE, c, renderer, { repeat: [1, 3], isColor: true });
}

function buildBilingualSteleTex(THREE, renderer, scriptType = 'chinese') {
  const W = 512;
  const H = 768;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#c8beaa');
  grad.addColorStop(0.5, '#b8ad97');
  grad.addColorStop(1, '#9d927d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#b4b4b4';
  btx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#6c604c';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.beginPath();
  ctx.moveTo(46, H - 46);
  ctx.lineTo(46, 170);
  ctx.quadraticCurveTo(46, 72, W * 0.5, 48);
  ctx.quadraticCurveTo(W - 46, 72, W - 46, 170);
  ctx.lineTo(W - 46, H - 46);
  ctx.closePath();
  ctx.stroke();

  btx.strokeStyle = '#383838';
  btx.lineWidth = 8;
  btx.strokeRect(24, 24, W - 48, H - 48);

  if (scriptType === 'chinese') {
    ctx.fillStyle = '#42392b';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText('大清乾隆四十二年', W * 0.5, 138);
    ctx.font = 'bold 28px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText('吐鲁番郡王额敏和卓建塔碑', W * 0.5, 184);

    const columns = [
      '大清吐鲁番郡王额敏和卓敬建',
      '恭报天恩特立砖塔一座于此',
      '自乾隆二十一年内附圣朝以来',
      '世受皇恩爵封郡王阖部安宁',
      '乃出白银七千两匠砌砖塔',
      '长子苏来曼续成其功永垂千秋',
      '乾隆四十二年岁次丁酉秋立石',
    ];
    ctx.font = '22px "Songti SC", "Noto Serif SC", serif';
    columns.forEach((col, ci) => {
      const x = W - 92 - ci * 54;
      for (let ri = 0; ri < col.length; ri++) {
        ctx.fillText(col[ri], x, 242 + ri * 34);
        btx.fillStyle = '#444444';
        btx.fillRect(x - 8, 224 + ri * 34, 16, 22);
      }
    });
  } else {
    ctx.strokeStyle = '#42392b';
    ctx.fillStyle = '#42392b';
    ctx.lineWidth = 3.2;
    for (let row = 0; row < 14; row++) {
      const y = 165 + row * 38;
      ctx.beginPath();
      let x = W - 82;
      ctx.moveTo(x, y);
      while (x > 92) {
        const seg = 16 + hash2(row, x) * 28;
        const nx = Math.max(88, x - seg);
        const dip = (hash2(x, row) - 0.5) * 14;
        ctx.quadraticCurveTo((x + nx) * 0.5, y + dip, nx, y + (hash2(nx, row) - 0.5) * 6);
        if (hash2(x + 3, row) > 0.52) {
          ctx.moveTo(nx + 4, y);
          ctx.lineTo(nx + 4, y - 14 - hash2(nx, row + 1) * 7);
          ctx.moveTo(nx - 6, y);
        }
        x = nx - 8;
      }
      ctx.stroke();

      for (let d = 0; d < 7; d++) {
        const dx = 98 + hash2(row * 17, d) * (W - 196);
        const dy = y + (d % 2 === 0 ? -12 : 10);
        ctx.beginPath();
        ctx.arc(dx, dy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      btx.fillStyle = '#484848';
      btx.fillRect(88, y - 6, W - 176, 12);
    }
  }

  return {
    map: finishTex(THREE, cCol, renderer, { clamp: true, isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { clamp: true, isColor: false }),
  };
}

function buildCarvedWoodTex(THREE, renderer) {
  const W = 256;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#5c3b22';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, W, H);

  for (let x = 0; x < W; x += 3) {
    const n = hash2(x, 4.1) - 0.5;
    ctx.fillStyle = n > 0 ? 'rgba(134, 90, 52, 0.25)' : 'rgba(40, 22, 10, 0.28)';
    ctx.fillRect(x, 0, 2.5, H);
    btx.fillStyle = n > 0 ? 'rgba(178,178,178,0.32)' : 'rgba(68,68,68,0.32)';
    btx.fillRect(x, 0, 2.5, H);
  }
  // Carved Uyghur horizontal necking rings & diamond bands
  ctx.strokeStyle = 'rgba(32, 16, 8, 0.48)';
  ctx.lineWidth = 3;
  for (let y = 28; y < H; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [1, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [1, 2], isColor: false }),
  };
}

function buildWhitePoplarBarkTex(THREE, renderer) {
  const W = 256;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#cdd1c7');
  g.addColorStop(0.65, '#b2b7ac');
  g.addColorStop(1, '#756f63');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 160; i++) {
    const x = hash2(i, 2.1) * W;
    const y = hash2(i, 5.7) * H;
    const w = 10 + hash2(i, 8.3) * 26;
    const h = 3 + hash2(i, 9.1) * 5;
    ctx.fillStyle = 'rgba(50, 48, 42, 0.65)';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, y);
    ctx.lineTo(x, y - h * 0.5);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x, y + h * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  return finishTex(THREE, c, renderer, { repeat: [1, 3], isColor: true });
}

function buildBotanicalSprayTex(THREE, renderer, kind = 'poplar') {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  if (kind === 'reed') {
    // Oasis reeds & desert tamarisk fronds (`坎儿井芦苇与红柳`)
    for (let b = 0; b < 18; b++) {
      const bx = 36 + (b / 17) * (W - 72);
      const lean = (hash2(b, 4.1) - 0.5) * 62;
      const topY = 18 + hash2(b, 6.7) * 70;
      ctx.strokeStyle = b % 4 === 0 ? '#90884a' : b % 2 === 0 ? '#4e753b' : '#658a48';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(bx, H - 6);
      ctx.quadraticCurveTo(bx + lean * 0.45, H * 0.52, bx + lean, topY);
      ctx.stroke();

      // Feathery plume tip on alternating reeds
      if (b % 3 === 0) {
        ctx.fillStyle = '#d4c398';
        ctx.beginPath();
        ctx.ellipse(bx + lean, topY, 6, 16, lean * 0.008, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return finishTex(THREE, c, renderer, { clamp: true, isColor: true });
  }

  ctx.strokeStyle = kind === 'grape' ? '#58442a' : '#645c4c';
  ctx.lineWidth = 3;
  for (let s = 0; s < 5; s++) {
    const ang = -Math.PI * 0.8 + (s / 4) * Math.PI * 0.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.92);
    ctx.quadraticCurveTo(
      W * 0.5 + Math.cos(ang) * 44,
      H * 0.55,
      W * 0.5 + Math.cos(ang) * 94,
      H * 0.45 + Math.sin(ang) * 86
    );
    ctx.stroke();
  }

  const leafCount = kind === 'grape' ? 26 : 44;
  for (let i = 0; i < leafCount; i++) {
    const a = hash2(i, 1.1) * Math.PI * 2;
    const r = 14 + Math.pow(hash2(i, 2.2), 0.72) * 90;
    const lx = W * 0.5 + Math.cos(a) * r;
    const ly = H * 0.48 + Math.sin(a) * r * 0.9;
    const rot = a + (hash2(i, 3.3) - 0.5) * 0.9;
    const sc = 0.75 + hash2(i, 4.4) * 0.55;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.scale(sc, sc);

    if (kind === 'poplar') {
      const silver = i % 4 === 0;
      ctx.fillStyle = silver ? '#92ab7e' : i % 2 === 0 ? '#5a7d45' : '#6e9353';
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(13, -4, 10, 12);
      ctx.quadraticCurveTo(0, 18, -10, 12);
      ctx.quadraticCurveTo(-13, -4, 0, -18);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'huyang') {
      const palette = ['#cc9f3a', '#b68c32', '#8f8e3d', '#dab44e'];
      ctx.fillStyle = palette[i % palette.length];
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(15, -2, 9, 13);
      ctx.quadraticCurveTo(0, 16, -9, 13);
      ctx.quadraticCurveTo(-15, -2, 0, -16);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = i % 3 === 0 ? '#4b7c34' : i % 2 === 0 ? '#5f9440' : '#3d6929';
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const la = (k / 10) * Math.PI * 2;
        const lr = k % 2 === 0 ? 22 : 12;
        const px = Math.cos(la) * lr;
        const py = Math.sin(la) * lr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  return finishTex(THREE, c, renderer, { clamp: true, isColor: true });
}

function buildWaterRippleTex(THREE, renderer) {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 6) {
    ctx.strokeStyle = y % 12 === 0 ? 'rgba(225,225,225,0.45)' : 'rgba(45,45,45,0.40)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const wy = y + Math.sin((x / W) * Math.PI * 4 + y * 0.25) * 3.5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  return finishTex(THREE, c, renderer, { repeat: [12, 2], isColor: false });
}

export function createEminMaterials(THREE, renderer) {
  const textures = [];
  const trackTex = (t) => {
    if (t) textures.push(t);
    return t;
  };

  const brickBandMats = [];
  for (let i = 0; i < 15; i++) {
    const pair = buildMinaretBrickBandTextures(THREE, renderer, i);
    trackTex(pair.map);
    trackTex(pair.bumpMap);
    brickBandMats.push(
      new THREE.MeshStandardMaterial({
        map: pair.map,
        bumpMap: pair.bumpMap,
        bumpScale: 0.22,
        roughness: 0.87,
        metalness: 0.02,
      })
    );
  }

  const mosaicPair = buildPishtaqMosaicTex(THREE, renderer);
  trackTex(mosaicPair.map);
  trackTex(mosaicPair.bumpMap);

  const latticePair = buildMashrabiyaLatticeTex(THREE, renderer);
  trackTex(latticePair.map);
  trackTex(latticePair.emissiveMap);

  const doorPair = buildUyghurDoorPanelTex(THREE, renderer);
  trackTex(doorPair.map);
  trackTex(doorPair.bumpMap);

  const loessPair = buildLoessBrickTex(THREE, renderer);
  trackTex(loessPair.map);
  trackTex(loessPair.bumpMap);

  const plasterPair = buildMudPlasterTex(THREE, renderer);
  trackTex(plasterPair.map);
  trackTex(plasterPair.bumpMap);

  const flamingPair = buildFlamingSandstoneTex(THREE, renderer);
  trackTex(flamingPair.map);
  trackTex(flamingPair.bumpMap);

  const flagstonePair = buildCourtyardFlagstoneTex(THREE, renderer);
  trackTex(flagstonePair.map);
  trackTex(flagstonePair.bumpMap);

  const woodPair = buildCarvedWoodTex(THREE, renderer);
  trackTex(woodPair.map);
  trackTex(woodPair.bumpMap);

  const ceilingTex = trackTex(buildCofferedCeilingTex(THREE, renderer));
  const carpetTex = trackTex(buildPrayerCarpetTex(THREE, renderer));

  const steleCnPair = buildBilingualSteleTex(THREE, renderer, 'chinese');
  trackTex(steleCnPair.map);
  trackTex(steleCnPair.bumpMap);

  const steleUgPair = buildBilingualSteleTex(THREE, renderer, 'uyghur');
  trackTex(steleUgPair.map);
  trackTex(steleUgPair.bumpMap);

  const whitePoplarBarkTex = trackTex(buildWhitePoplarBarkTex(THREE, renderer));
  const poplarLeafTex = trackTex(buildBotanicalSprayTex(THREE, renderer, 'poplar'));
  const huyangLeafTex = trackTex(buildBotanicalSprayTex(THREE, renderer, 'huyang'));
  const grapeLeafTex = trackTex(buildBotanicalSprayTex(THREE, renderer, 'grape'));
  const oasisReedTex = trackTex(buildBotanicalSprayTex(THREE, renderer, 'reed'));
  const waterBumpTex = trackTex(buildWaterRippleTex(THREE, renderer));

  const materials = {
    brickBandMats,

    pishtaqMosaic: new THREE.MeshPhysicalMaterial({
      map: mosaicPair.map,
      bumpMap: mosaicPair.bumpMap,
      bumpScale: 0.14,
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    }),

    uyghurDoorPanel: new THREE.MeshStandardMaterial({
      map: doorPair.map,
      bumpMap: doorPair.bumpMap,
      bumpScale: 0.11,
      roughness: 0.68,
      metalness: 0.05,
    }),

    turpanBrick: new THREE.MeshStandardMaterial({
      map: loessPair.map,
      bumpMap: loessPair.bumpMap,
      bumpScale: 0.13,
      roughness: 0.88,
      metalness: 0.02,
    }),

    turpanBrickDark: new THREE.MeshStandardMaterial({
      map: loessPair.map,
      bumpMap: loessPair.bumpMap,
      bumpScale: 0.14,
      color: 0xb7996e,
      roughness: 0.90,
      metalness: 0.02,
    }),

    mudPlaster: new THREE.MeshStandardMaterial({
      map: plasterPair.map,
      bumpMap: plasterPair.bumpMap,
      bumpScale: 0.10,
      roughness: 0.92,
      metalness: 0.01,
    }),

    mudPlasterWarm: new THREE.MeshStandardMaterial({
      map: plasterPair.map,
      bumpMap: plasterPair.bumpMap,
      bumpScale: 0.09,
      color: 0xd9bf94,
      roughness: 0.90,
      metalness: 0.01,
    }),

    courtyardFlagstone: new THREE.MeshStandardMaterial({
      map: flagstonePair.map,
      bumpMap: flagstonePair.bumpMap,
      bumpScale: 0.08,
      roughness: 0.85,
      metalness: 0.02,
    }),

    gobiTerrain: new THREE.MeshStandardMaterial({
      map: plasterPair.map,
      bumpMap: plasterPair.bumpMap,
      bumpScale: 0.15,
      color: 0xc29e70,
      roughness: 0.95,
      metalness: 0.0,
      vertexColors: true,
    }),

    flamingRock: new THREE.MeshStandardMaterial({
      map: flamingPair.map,
      bumpMap: flamingPair.bumpMap,
      bumpScale: 0.34,
      roughness: 0.93,
      metalness: 0.02,
      vertexColors: true,
    }),

    turquoiseGlaze: new THREE.MeshPhysicalMaterial({
      color: 0x1d8a92,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.10,
      reflectivity: 0.94,
    }),

    lapisGlaze: new THREE.MeshPhysicalMaterial({
      color: 0x1e4e85,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    }),

    carvedPoplarWood: new THREE.MeshStandardMaterial({
      map: woodPair.map,
      bumpMap: woodPair.bumpMap,
      bumpScale: 0.08,
      roughness: 0.70,
      metalness: 0.04,
    }),

    timberBeamLight: new THREE.MeshStandardMaterial({
      map: woodPair.map,
      color: 0x916a44,
      roughness: 0.76,
      metalness: 0.03,
    }),

    cofferedCeiling: new THREE.MeshStandardMaterial({
      map: ceilingTex,
      roughness: 0.60,
      metalness: 0.08,
    }),

    prayerCarpet: new THREE.MeshStandardMaterial({
      map: carpetTex,
      roughness: 0.92,
      metalness: 0.0,
    }),

    bilingualSteleChinese: new THREE.MeshStandardMaterial({
      map: steleCnPair.map,
      bumpMap: steleCnPair.bumpMap,
      bumpScale: 0.07,
      roughness: 0.78,
      metalness: 0.02,
    }),

    bilingualSteleUyghur: new THREE.MeshStandardMaterial({
      map: steleUgPair.map,
      bumpMap: steleUgPair.bumpMap,
      bumpScale: 0.07,
      roughness: 0.78,
      metalness: 0.02,
    }),

    stonePlinth: new THREE.MeshStandardMaterial({
      color: 0xa79c89,
      roughness: 0.85,
      metalness: 0.02,
    }),

    darkInterior: new THREE.MeshStandardMaterial({
      color: 0x241a11,
      roughness: 0.96,
      metalness: 0.0,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      color: 0xb88c48,
      roughness: 0.26,
      metalness: 0.88,
    }),

    piercedBrass: new THREE.MeshStandardMaterial({
      color: 0xd4a652,
      roughness: 0.28,
      metalness: 0.84,
    }),

    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffa63a,
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.05,
    }),

    // Carved Uyghur Mashrabiya Lattice Window — dusk-reactive glow shines cleanly through the lattice openings!
    windowGlow: new THREE.MeshStandardMaterial({
      map: latticePair.map,
      emissiveMap: latticePair.emissiveMap,
      emissive: 0xffa43c,
      emissiveIntensity: 0.14,
      roughness: 0.62,
      metalness: 0.04,
    }),

    mihrabGlow: new THREE.MeshStandardMaterial({
      color: 0x4b3824,
      emissive: 0xffb250,
      emissiveIntensity: 0.10,
      roughness: 0.65,
      metalness: 0.04,
    }),

    karezWater: new THREE.MeshPhysicalMaterial({
      color: 0x2b8682,
      roughness: 0.11,
      metalness: 0.06,
      clearcoat: 0.94,
      clearcoatRoughness: 0.08,
      bumpMap: waterBumpTex,
      bumpScale: 0.05,
      transparent: true,
      opacity: 0.88,
    }),

    waterFoam: new THREE.MeshStandardMaterial({
      color: 0xdff2ef,
      roughness: 0.35,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),

    terracottaPot: new THREE.MeshStandardMaterial({
      color: 0xb66842,
      roughness: 0.66,
      metalness: 0.04,
    }),

    reedMat: new THREE.MeshStandardMaterial({
      color: 0xcbb074,
      roughness: 0.92,
      metalness: 0.0,
    }),

    grapeGreen: new THREE.MeshPhysicalMaterial({
      color: 0x86ba4b,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.68,
      clearcoatRoughness: 0.20,
    }),

    grapePurple: new THREE.MeshPhysicalMaterial({
      color: 0x5d2a4f,
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: 0.58,
      clearcoatRoughness: 0.22,
    }),

    whitePoplarBark: new THREE.MeshStandardMaterial({
      map: whitePoplarBarkTex,
      roughness: 0.84,
      metalness: 0.02,
    }),

    huyangBark: new THREE.MeshStandardMaterial({
      map: woodPair.map,
      color: 0x7b634a,
      roughness: 0.92,
      metalness: 0.01,
    }),

    poplarLeafSpray: new THREE.MeshStandardMaterial({
      map: poplarLeafTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.64,
      metalness: 0.02,
    }),

    huyangLeafSpray: new THREE.MeshStandardMaterial({
      map: huyangLeafTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.62,
      metalness: 0.02,
    }),

    grapeLeafSpray: new THREE.MeshStandardMaterial({
      map: grapeLeafTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.58,
      metalness: 0.02,
    }),

    oasisReedSpray: new THREE.MeshStandardMaterial({
      map: oasisReedTex,
      alphaTest: 0.40,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.01,
    }),
  };

  function dispose() {
    for (const m of brickBandMats) m.dispose();
    for (const [k, v] of Object.entries(materials)) {
      if (k === 'brickBandMats') continue;
      if (v && typeof v.dispose === 'function') v.dispose();
    }
    for (const t of textures) t.dispose();
  }

  return { materials, textures, dispose };
}
