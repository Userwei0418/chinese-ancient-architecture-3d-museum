/**
 * Qinghai Ta'er Monastery / Kumbum Monastery (`青海西宁 · 塔尔寺大金瓦殿与八宝如意塔 · 河湟流派`)
 * High-Craft Procedural PBR Material Bank (`materials.js`):
 *   - Peacock-Emerald Glazed Embossed Brick Wall (`大金瓦殿孔雀绿琉璃浮雕花砖墙`)
 *   - Gilded Copper Tube-Tile Roof (`鎏金铜筒瓦屋面`) & Pure Gilded Gold Ornaments (`双鹿法轮/宝瓶/金幢`)
 *   - Tibetan Stupa White Lime Stucco (`八宝如意塔雪白灰泥`) & Bianma Twigs Parapet Frieze (`边玛草女儿墙`)
 *   - Tibetan-Han Polychrome Painted Timber Beams (`汉藏彩绘斗栱梁枋`), Crimson Columns & Carved Doors
 *   - Embossed Copper Mani Prayer Wheels (`六字真言铜转经筒`), Xiangbu Curtains & 5-Color Prayer Flags
 *   - Butter-Lamp Glow (`酥油供灯`), Bronze Incense Burner Embers (`煨桑炭火`) & Rising Smoke
 *   - Qinghai Lotus Mountain Terrain (`莲花山八瓣青绿山岩`) & Zero-Sphere Plateau Cypress/Spruce Foliage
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
 * 1. Peacock-Emerald Glazed Relief Brick Wall (`大金瓦殿绿琉璃雕花砖墙`)
 */
function buildEmeraldGlazeBrickTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#0d362d';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#181818';
  btx.fillRect(0, 0, W, H);

  const rows = 12;
  const cols = 6;
  const rh = H / rows;
  const cw = W / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 2;
      const y = r * rh + 2;
      const bw = cw - 4;
      const bh = rh - 4;
      const n = hash2(c * 13 + r * 5, r * 29) - 0.5;

      const cr = Math.round(20 + n * 16);
      const cg = Math.round(126 + n * 28);
      const cb = Math.round(98 + n * 22);
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, y, bw, bh);

      // Sunlit glaze top highlight & inner embossed lotus medallion
      ctx.fillStyle = 'rgba(130, 238, 206, 0.28)';
      ctx.fillRect(x, y, bw, 4);
      ctx.strokeStyle = 'rgba(12, 68, 55, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 6, y + 6, bw - 12, bh - 12);

      // Subtle golden-green embossed floral lozenge inside each glazed brick
      const mx = x + bw * 0.5;
      const my = y + bh * 0.5;
      ctx.fillStyle = 'rgba(62, 178, 138, 0.42)';
      ctx.beginPath();
      ctx.moveTo(mx, my - bh * 0.28);
      ctx.lineTo(mx + bw * 0.24, my);
      ctx.lineTo(mx, my + bh * 0.28);
      ctx.lineTo(mx - bw * 0.24, my);
      ctx.closePath();
      ctx.fill();

      const gv = Math.round(188 + n * 40);
      btx.fillStyle = `rgb(${gv},${gv},${gv})`;
      btx.fillRect(x, y, bw, bh);
      btx.fillStyle = '#ffffff';
      btx.beginPath();
      btx.arc(mx, my, Math.min(bw, bh) * 0.22, 0, Math.PI * 2);
      btx.fill();
    }
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [3, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [3, 2], isColor: false }),
  };
}

/**
 * 2. Gilded Copper Tube-Tile Roof (`鎏金铜筒瓦屋面`)
 */
function buildGildedTileTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#c48f22';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#404040';
  btx.fillRect(0, 0, W, H);

  const cols = 16;
  const cw = W / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    const g = ctx.createLinearGradient(x, 0, x + cw, 0);
    g.addColorStop(0.0, '#8f6012');
    g.addColorStop(0.28, '#e8be52');
    g.addColorStop(0.5, '#fff0a8');
    g.addColorStop(0.75, '#d6a032');
    g.addColorStop(1.0, '#7c520d');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, cw, H);

    const bg = btx.createLinearGradient(x, 0, x + cw, 0);
    bg.addColorStop(0.0, '#1a1a1a');
    bg.addColorStop(0.5, '#fafafa');
    bg.addColorStop(1.0, '#1a1a1a');
    btx.fillStyle = bg;
    btx.fillRect(x, 0, cw, H);
  }

  // Horizontal overlapping copper tile course joints
  const rows = 10;
  const rh = H / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.fillStyle = 'rgba(78, 46, 6, 0.36)';
    ctx.fillRect(0, y, W, 3.5);
    ctx.fillStyle = 'rgba(255, 246, 198, 0.28)';
    ctx.fillRect(0, y + 3.5, W, 2.5);
    btx.fillStyle = '#202020';
    btx.fillRect(0, y, W, 4);
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [4, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [4, 2], isColor: false }),
  };
}

/**
 * 3. Tibetan Bianma Twigs Parapet Frieze (`藏式红褐边玛草女儿墙饰带` + 金色法轮浮雕)
 */
function buildBianmaFriezeTex(THREE, renderer) {
  const W = 512;
  const H = 256;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#531b16';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#5a5a5a';
  btx.fillRect(0, 0, W, H);

  // Horizontal bundled tamarisk/willow twig ends (`边玛草束`)
  for (let y = 0; y < H; y += 4) {
    const n = hash2(y, 3.7) - 0.5;
    ctx.fillStyle = n > 0 ? 'rgba(116, 40, 28, 0.55)' : 'rgba(42, 12, 10, 0.58)';
    ctx.fillRect(0, y, W, 3);
    const gv = Math.round(125 + n * 110);
    btx.fillStyle = `rgb(${gv},${gv},${gv})`;
    btx.fillRect(0, y, W, 3);
  }

  // Fine twig-end speckling
  for (let i = 0; i < 900; i++) {
    const x = hash2(i, 1.9) * W;
    const y = hash2(i, 4.3) * H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(148, 56, 38, 0.45)' : 'rgba(28, 8, 6, 0.48)';
    ctx.fillRect(x, y, 3, 2.5);
  }

  // Upper & lower golden beaded border stripes + Tibetan gold boss medallions
  ctx.fillStyle = '#d9ad48';
  ctx.fillRect(0, 12, W, 10);
  ctx.fillRect(0, H - 22, W, 10);

  for (let m = 0; m < 4; m++) {
    const mx = 64 + m * 128;
    const my = H * 0.5;
    ctx.fillStyle = '#e5be58';
    ctx.beginPath();
    ctx.arc(mx, my, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#733d12';
    ctx.lineWidth = 3;
    ctx.stroke();

    btx.fillStyle = '#f2f2f2';
    btx.beginPath();
    btx.arc(mx, my, 22, 0, Math.PI * 2);
    btx.fill();
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [4, 1], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [4, 1], isColor: false }),
  };
}

/**
 * 4. Tibetan-Han Polychrome Painted Architrave & Beam Band (`汉藏彩绘金龙莲纹梁枋`)
 */
function buildTibetanPaintBeamTex(THREE, renderer) {
  const W = 512;
  const H = 128;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1b4776';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#186a52';
  ctx.fillRect(0, 26, W, H - 52);

  // Gold lotus scroll framing lines
  ctx.fillStyle = '#e6bd56';
  ctx.fillRect(0, 0, W, 10);
  ctx.fillRect(0, H - 10, W, 10);
  ctx.fillRect(0, 24, W, 4);
  ctx.fillRect(0, H - 28, W, 4);

  // Repeating Tibetan sacred lotus & cloud medallions
  for (let i = 0; i < 8; i++) {
    const mx = 32 + i * 64;
    const my = H * 0.5;
    ctx.fillStyle = i % 2 === 0 ? '#c43a2b' : '#246c9e';
    ctx.beginPath();
    ctx.arc(mx, my, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2cf70';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f8df8c';
    ctx.beginPath();
    ctx.arc(mx, my, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  return finishTex(THREE, c, renderer, { repeat: [3, 1], isColor: true });
}

/**
 * 5. Carved Crimson & Gold Temple Doors (`朱漆鎏金莲纹殿门`)
 */
function buildCarvedTempleDoorTex(THREE, renderer) {
  const W = 256;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#731b16';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#d9ab47';
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, W - 32, H - 32);

  // 3 sunken decorative panels with golden dharma-knot medallions
  const rects = [
    [34, 34, W - 68, 110],
    [34, 164, W - 68, 184],
    [34, 368, W - 68, 110],
  ];
  for (const [rx, ry, rw, rh] of rects) {
    ctx.fillStyle = '#5c1410';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#e5be5c';
    ctx.lineWidth = 4;
    ctx.strokeRect(rx, ry, rw, rh);

    const mx = rx + rw * 0.5;
    const my = ry + rh * 0.5;
    ctx.strokeStyle = '#f0cc6e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(mx, my, Math.min(rw, rh) * 0.30, 0, Math.PI * 2);
    ctx.stroke();

    btx.fillStyle = '#484848';
    btx.fillRect(rx + 4, ry + 4, rw - 8, rh - 8);
    btx.strokeStyle = '#ececec';
    btx.lineWidth = 5;
    btx.strokeRect(rx, ry, rw, rh);
  }

  return {
    map: finishTex(THREE, cCol, renderer, { clamp: true, isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { clamp: true, isColor: false }),
  };
}

/**
 * 6. Tibetan-Han Carved Lattice Window (`藏汉雕花暖光窗棂` with selective emissiveMap!)
 */
function buildTempleWindowTex(THREE, renderer) {
  const W = 256;
  const H = 384;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cEmi = makeCanvas(W, H);
  const etx = cEmi.getContext('2d');

  // Deep interior amber glow behind wooden muntins
  ctx.fillStyle = '#3d2514';
  ctx.fillRect(0, 0, W, H);
  etx.fillStyle = '#ffb854';
  etx.fillRect(0, 0, W, H);

  // Crimson-brown Tibetan wooden lattice bars
  const drawBar = (x1, y1, x2, y2, lw = 10) => {
    ctx.strokeStyle = '#5e2318';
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

  for (let x = 42; x < W; x += 42) drawBar(x, 0, x, H, 7);
  for (let y = 48; y < H; y += 48) drawBar(0, y, W, y, 7);
  drawBar(W * 0.5, 0, W * 0.5, H, 12);
  drawBar(0, H * 0.5, W, H * 0.5, 12);

  // Outer crimson & gold casing
  ctx.strokeStyle = '#251a18';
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
 * 7. Embossed Copper Mani Prayer Wheel (`六字真言铜质转经筒`)
 */
function buildPrayerWheelTex(THREE, renderer) {
  const W = 256;
  const H = 256;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#c58b32';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#707070';
  btx.fillRect(0, 0, W, H);

  // Crimson & turquoise decorative horizontal bands
  ctx.fillStyle = '#8b241c';
  ctx.fillRect(0, 26, W, 24);
  ctx.fillRect(0, H - 50, W, 24);
  ctx.fillStyle = '#e8c460';
  ctx.fillRect(0, 18, W, 8);
  ctx.fillRect(0, H - 26, W, 8);

  // Stylized Tibetan Om Mani Padme Hum script strokes across the copper drum
  ctx.strokeStyle = '#5c330c';
  ctx.lineWidth = 5;
  btx.strokeStyle = '#f0f0f0';
  btx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const gx = 16 + i * 40;
    const drawGlyph = (g) => {
      g.beginPath();
      g.moveTo(gx, 96);
      g.lineTo(gx + 28, 96);
      g.moveTo(gx + 6, 96);
      g.quadraticCurveTo(gx + 4, 148, gx + 18, 160);
      g.moveTo(gx + 22, 96);
      g.lineTo(gx + 22, 162);
      g.stroke();
    };
    drawGlyph(ctx);
    drawGlyph(btx);
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [1, 1], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [1, 1], isColor: false }),
  };
}

/**
 * 8. White Lime-Washed Tibetan Stucco & Stupa Plaster (`雪白藏式白灰墙面`)
 */
function buildWhiteStuccoTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#ebe6dc';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, W, H);

  for (let i = 0; i < 520; i++) {
    const x = hash2(i, 1.3) * W;
    const y = hash2(i, 2.7) * H;
    const rad = 14 + hash2(i, 4.1) * 42;
    const v = hash2(i, 5.9) - 0.5;
    ctx.fillStyle = v > 0 ? 'rgba(255,253,246,0.14)' : 'rgba(170,158,138,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.round(128 + v * 58);
    btx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    btx.beginPath();
    btx.arc(x, y, rad * 0.75, 0, Math.PI * 2);
    btx.fill();
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [2, 2], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [2, 2], isColor: false }),
  };
}

/**
 * 9. Qinghai Courtyard Slate Paving (`高原青石板广场铺装`)
 */
function buildCourtyardSlateTex(THREE, renderer) {
  const W = 512;
  const H = 512;
  const cCol = makeCanvas(W, H);
  const ctx = cCol.getContext('2d');
  const cBmp = makeCanvas(W, H);
  const btx = cBmp.getContext('2d');

  ctx.fillStyle = '#5c5850';
  ctx.fillRect(0, 0, W, H);
  btx.fillStyle = '#323232';
  btx.fillRect(0, 0, W, H);

  const rows = 8;
  const cols = 4;
  const rh = H / rows;
  const cw = W / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const n = hash2(c * 17 + r * 9, r * 23) - 0.5;
      const base = Math.round(142 + n * 24);
      ctx.fillStyle = `rgb(${base},${base - 2},${base - 8})`;
      const x = c * cw + off + 2;
      const y = r * rh + 2;
      ctx.fillRect(x, y, cw - 4, rh - 4);

      const bv = Math.round(180 + n * 48);
      btx.fillStyle = `rgb(${bv},${bv},${bv})`;
      btx.fillRect(x, y, cw - 4, rh - 4);
    }
  }

  return {
    map: finishTex(THREE, cCol, renderer, { repeat: [12, 10], isColor: true }),
    bumpMap: finishTex(THREE, cBmp, renderer, { repeat: [12, 10], isColor: false }),
  };
}

/**
 * 10. Tibetan Xiangbu Window Curtain (`藏式香布窗幔`)
 */
function buildXiangbuCurtainTex(THREE, renderer) {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f2ede2';
  ctx.fillRect(0, 0, W, H);
  // Iconic pleated top valance bands in indigo, crimson, and gold
  ctx.fillStyle = '#1b4776';
  ctx.fillRect(0, 0, W, 36);
  ctx.fillStyle = '#a82920';
  ctx.fillRect(0, 36, W, 28);
  ctx.fillStyle = '#e0b64e';
  ctx.fillRect(0, 64, W, 12);
  // Black hem edges flanking white cotton drape
  ctx.fillStyle = '#201e20';
  ctx.fillRect(0, 76, 18, H - 76);
  ctx.fillRect(W - 18, 76, 18, H - 76);
  ctx.fillRect(0, H - 22, W, 22);

  return finishTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * 11. Five-Color Tibetan Prayer Flag (`五彩风马经幡`: blue / white / red / green / yellow)
 */
function buildPrayerFlagTex(THREE, renderer, bgHex) {
  const W = 128;
  const H = 96;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(20, 18, 16, 0.52)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Stylized woodblock scripture rows + central Lungta wind-horse emblem
  for (let y = 20; y < H - 16; y += 11) {
    ctx.fillStyle = 'rgba(24, 20, 16, 0.36)';
    ctx.fillRect(16, y, W - 32, 3);
  }
  ctx.fillStyle = 'rgba(28, 22, 18, 0.45)';
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.5, 16, 0, Math.PI * 2);
  ctx.fill();

  return finishTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * 12. Plateau Evergreen Cypress & Qinghai Spruce Foliage Spray (`高原古柏与云杉针叶簇`, ZERO spheres!)
 */
function buildEvergreenSprayTex(THREE, renderer, kind = 'cypress') {
  const W = 256;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  ctx.strokeStyle = '#4c3b2c';
  ctx.lineWidth = 4;
  for (let b = 0; b < 5; b++) {
    const a = -Math.PI * 0.78 + (b / 4) * Math.PI * 0.56;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.9);
    ctx.lineTo(W * 0.5 + Math.cos(a) * 96, H * 0.46 + Math.sin(a) * 86);
    ctx.stroke();
  }

  const needles = kind === 'spruce' ? 95 : 80;
  for (let i = 0; i < needles; i++) {
    const a = hash2(i, 1.4) * Math.PI * 2;
    const r = 12 + Math.pow(hash2(i, 2.8), 0.72) * 94;
    const lx = W * 0.5 + Math.cos(a) * r;
    const ly = H * 0.5 + Math.sin(a) * r * 0.88;
    const rot = a + (hash2(i, 4.1) - 0.5) * 0.6;
    const len = kind === 'spruce' ? 24 : 20;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    if (kind === 'spruce') {
      ctx.fillStyle = i % 3 === 0 ? '#2b543b' : i % 2 === 0 ? '#3a6b4b' : '#224531';
    } else {
      ctx.fillStyle = i % 3 === 0 ? '#4b6b38' : i % 2 === 0 ? '#395a32' : '#5e7e42';
    }
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.quadraticCurveTo(8, -2, 6, len * 0.45);
    ctx.lineTo(0, len * 0.65);
    ctx.lineTo(-6, len * 0.45);
    ctx.quadraticCurveTo(-8, -2, 0, -len);
    ctx.closePath();
    ctx.fill();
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
    ctx.strokeStyle = y % 12 === 0 ? 'rgba(225,225,225,0.45)' : 'rgba(48,48,48,0.40)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const wy = y + Math.sin((x / W) * Math.PI * 4 + y * 0.25) * 3.2;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  return finishTex(THREE, c, renderer, { repeat: [10, 2], isColor: false });
}

function buildSmokePuffTex(THREE, renderer) {
  const W = 128;
  const H = 128;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 6, W * 0.5, H * 0.5, W * 0.48);
  g.addColorStop(0.0, 'rgba(235, 240, 246, 0.55)');
  g.addColorStop(0.45, 'rgba(218, 226, 236, 0.26)');
  g.addColorStop(1.0, 'rgba(200, 212, 226, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  return finishTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * 13. Imperial Gilded Tibetan-Han Hall Plaque (`鎏金匾额`: 大金瓦殿 / 大经堂 / 小金瓦殿)
 */
function buildHallPlaqueTex(THREE, renderer, titleZh, bgHex = '#102a4a') {
  const W = 512;
  const H = 192;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, W, H);

  // Double gilded carved dragon-scroll frame border
  ctx.strokeStyle = '#e8c158';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = '#a8751d';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, W - 44, H - 44);

  // Subtle decorative lotus corner dots
  ctx.fillStyle = '#f5d77a';
  for (const [dx, dy] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized Tibetan horizontal header script bar above Chinese gold title
  ctx.fillStyle = 'rgba(242, 206, 108, 0.72)';
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(116 + i * 24, 38, 16, 4);
    ctx.fillRect(120 + i * 24, 42, 5, 10);
  }

  ctx.fillStyle = '#ffe17a';
  ctx.font = 'bold 78px "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleZh, W * 0.5, H * 0.62);

  return finishTex(THREE, c, renderer, { clamp: true, isColor: true });
}

/**
 * 14. Tibetan Overhanging Wooden Rafter-End Cornice (`藏式赤白橡木椽头挑檐带`)
 */
function buildTibetanRafterCorniceTex(THREE, renderer) {
  const W = 512;
  const H = 128;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#241410';
  ctx.fillRect(0, 0, W, H);

  // Upper & lower red/gold stringcourses
  ctx.fillStyle = '#92261e';
  ctx.fillRect(0, 0, W, 24);
  ctx.fillStyle = '#e2b952';
  ctx.fillRect(0, 24, W, 8);
  ctx.fillRect(0, H - 16, W, 8);

  // Tightly spaced square white-and-ochre wooden rafter ends (`椽头`)
  const count = 16;
  const step = W / count;
  for (let i = 0; i < count; i++) {
    const x = i * step + 5;
    ctx.fillStyle = '#ece6d8';
    ctx.fillRect(x, 42, step - 10, 48);
    ctx.fillStyle = '#b42f24';
    ctx.fillRect(x + 4, 48, step - 18, 36);
    ctx.fillStyle = '#f2ce6b';
    ctx.fillRect(x + 8, 56, step - 26, 20);
  }

  return finishTex(THREE, c, renderer, { repeat: [5, 1], isColor: true });
}

/**
 * 15. Carved Tibetan Mani Sutra Stones (`六字真言彩色玛尼石堆墙`)
 */
function buildManiStoneTex(THREE, renderer) {
  const W = 512;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4e4c48';
  ctx.fillRect(0, 0, W, H);

  const palette = ['#c93c2b', '#2b6cb0', '#e2b53b', '#2f8252', '#ebe5d8', '#8a7f74'];
  const rows = 5;
  const cols = 7;
  const rh = H / rows;
  const cw = W / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.45);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off + 3;
      const y = r * rh + 3;
      const idx = Math.abs((r * 7 + col * 3)) % palette.length;
      ctx.fillStyle = '#8d877d';
      ctx.fillRect(x, y, cw - 6, rh - 6);
      ctx.fillStyle = palette[idx];
      ctx.fillRect(x + 6, y + 8, cw - 18, 5);
      ctx.fillRect(x + 8, y + 18, cw - 24, 4);
      ctx.fillRect(x + 6, y + 27, cw - 20, 4);
    }
  }
  return finishTex(THREE, c, renderer, { repeat: [3, 1], isColor: true });
}

export function createTaerMaterials(THREE, renderer) {
  const textures = [];
  const track = (t) => {
    if (t) textures.push(t);
    return t;
  };

  const emeraldPair = buildEmeraldGlazeBrickTex(THREE, renderer);
  track(emeraldPair.map);
  track(emeraldPair.bumpMap);

  const goldTilePair = buildGildedTileTex(THREE, renderer);
  track(goldTilePair.map);
  track(goldTilePair.bumpMap);

  const bianmaPair = buildBianmaFriezeTex(THREE, renderer);
  track(bianmaPair.map);
  track(bianmaPair.bumpMap);

  const paintBeamTex = track(buildTibetanPaintBeamTex(THREE, renderer));

  const doorPair = buildCarvedTempleDoorTex(THREE, renderer);
  track(doorPair.map);
  track(doorPair.bumpMap);

  const winPair = buildTempleWindowTex(THREE, renderer);
  track(winPair.map);
  track(winPair.emissiveMap);

  const wheelPair = buildPrayerWheelTex(THREE, renderer);
  track(wheelPair.map);
  track(wheelPair.bumpMap);

  const stuccoPair = buildWhiteStuccoTex(THREE, renderer);
  track(stuccoPair.map);
  track(stuccoPair.bumpMap);

  const slatePair = buildCourtyardSlateTex(THREE, renderer);
  track(slatePair.map);
  track(slatePair.bumpMap);

  const xiangbuTex = track(buildXiangbuCurtainTex(THREE, renderer));
  const cypressLeafTex = track(buildEvergreenSprayTex(THREE, renderer, 'cypress'));
  const spruceLeafTex = track(buildEvergreenSprayTex(THREE, renderer, 'spruce'));
  const waterBumpTex = track(buildWaterRippleTex(THREE, renderer));
  const smokeTex = track(buildSmokePuffTex(THREE, renderer));
  const goldenHallPlaqueTex = track(buildHallPlaqueTex(THREE, renderer, '大金瓦殿', '#0f2848'));
  const sutraHallPlaqueTex = track(buildHallPlaqueTex(THREE, renderer, '大经堂', '#4b1614'));
  const smallHallPlaqueTex = track(buildHallPlaqueTex(THREE, renderer, '小金瓦殿', '#113a34'));
  const rafterCorniceTex = track(buildTibetanRafterCorniceTex(THREE, renderer));
  const maniStoneTex = track(buildManiStoneTex(THREE, renderer));

  const flagHexes = ['#2466a8', '#eceae2', '#b83228', '#2a7a48', '#dfa82c'];
  const prayerFlagMats = flagHexes.map((hex) => {
    const tex = track(buildPrayerFlagTex(THREE, renderer, hex));
    return new THREE.MeshStandardMaterial({
      map: tex,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0.0,
    });
  });

  const materials = {
    prayerFlagMats,

    goldenHallPlaque: new THREE.MeshStandardMaterial({
      map: goldenHallPlaqueTex,
      roughness: 0.36,
      metalness: 0.25,
    }),

    sutraHallPlaque: new THREE.MeshStandardMaterial({
      map: sutraHallPlaqueTex,
      roughness: 0.36,
      metalness: 0.25,
    }),

    smallHallPlaque: new THREE.MeshStandardMaterial({
      map: smallHallPlaqueTex,
      roughness: 0.36,
      metalness: 0.25,
    }),

    rafterCornice: new THREE.MeshStandardMaterial({
      map: rafterCorniceTex,
      roughness: 0.64,
      metalness: 0.06,
    }),

    maniStoneWall: new THREE.MeshStandardMaterial({
      map: maniStoneTex,
      roughness: 0.86,
      metalness: 0.02,
    }),

    khataWhiteSilk: new THREE.MeshStandardMaterial({
      color: 0xfaf7ee,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),

    emeraldGlazeWall: new THREE.MeshPhysicalMaterial({
      map: emeraldPair.map,
      bumpMap: emeraldPair.bumpMap,
      bumpScale: 0.14,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      reflectivity: 0.94,
    }),

    turquoiseTrim: new THREE.MeshPhysicalMaterial({
      color: 0x198d84,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 0.96,
      clearcoatRoughness: 0.12,
    }),

    gildedCopperTile: new THREE.MeshPhysicalMaterial({
      map: goldTilePair.map,
      bumpMap: goldTilePair.bumpMap,
      bumpScale: 0.14,
      color: 0xffd568,
      roughness: 0.22,
      metalness: 0.88,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    }),

    gildedGoldOrnament: new THREE.MeshPhysicalMaterial({
      color: 0xffd45e,
      roughness: 0.16,
      metalness: 0.94,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
    }),

    greenGlazeRoof: new THREE.MeshPhysicalMaterial({
      map: goldTilePair.map,
      bumpMap: goldTilePair.bumpMap,
      bumpScale: 0.12,
      color: 0x228268,
      roughness: 0.20,
      metalness: 0.08,
      clearcoat: 0.95,
      clearcoatRoughness: 0.14,
    }),

    stupaWhitePlaster: new THREE.MeshStandardMaterial({
      map: stuccoPair.map,
      bumpMap: stuccoPair.bumpMap,
      bumpScale: 0.07,
      color: 0xf4f0e8,
      roughness: 0.88,
      metalness: 0.01,
    }),

    tibetanWhiteWall: new THREE.MeshStandardMaterial({
      map: stuccoPair.map,
      bumpMap: stuccoPair.bumpMap,
      bumpScale: 0.09,
      color: 0xe6dfd2,
      roughness: 0.90,
      metalness: 0.01,
    }),

    tibetanCrimsonWall: new THREE.MeshStandardMaterial({
      map: stuccoPair.map,
      bumpMap: stuccoPair.bumpMap,
      bumpScale: 0.10,
      color: 0x7e2922,
      roughness: 0.86,
      metalness: 0.02,
    }),

    tibetanOchreWall: new THREE.MeshStandardMaterial({
      map: stuccoPair.map,
      bumpMap: stuccoPair.bumpMap,
      bumpScale: 0.09,
      color: 0xc29346,
      roughness: 0.86,
      metalness: 0.02,
    }),

    bianmaFrieze: new THREE.MeshStandardMaterial({
      map: bianmaPair.map,
      bumpMap: bianmaPair.bumpMap,
      bumpScale: 0.15,
      roughness: 0.92,
      metalness: 0.02,
    }),

    tibetanPaintBeam: new THREE.MeshStandardMaterial({
      map: paintBeamTex,
      roughness: 0.56,
      metalness: 0.08,
    }),

    crimsonColumn: new THREE.MeshStandardMaterial({
      color: 0x8d211b,
      roughness: 0.42,
      metalness: 0.06,
    }),

    darkTimber: new THREE.MeshStandardMaterial({
      color: 0x3b2619,
      roughness: 0.78,
      metalness: 0.03,
    }),

    blackWindowTrim: new THREE.MeshStandardMaterial({
      color: 0x1e1b1a,
      roughness: 0.84,
      metalness: 0.02,
    }),

    carvedTempleDoor: new THREE.MeshStandardMaterial({
      map: doorPair.map,
      bumpMap: doorPair.bumpMap,
      bumpScale: 0.10,
      roughness: 0.52,
      metalness: 0.08,
    }),

    xiangbuCurtain: new THREE.MeshStandardMaterial({
      map: xiangbuTex,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.0,
    }),

    prayerWheelCopper: new THREE.MeshStandardMaterial({
      map: wheelPair.map,
      bumpMap: wheelPair.bumpMap,
      bumpScale: 0.08,
      roughness: 0.30,
      metalness: 0.82,
    }),

    agedBronze: new THREE.MeshStandardMaterial({
      color: 0x625038,
      roughness: 0.46,
      metalness: 0.78,
    }),

    granitePlinth: new THREE.MeshStandardMaterial({
      map: slatePair.map,
      bumpMap: slatePair.bumpMap,
      bumpScale: 0.08,
      color: 0xa29d93,
      roughness: 0.84,
      metalness: 0.02,
    }),

    blueBrickBase: new THREE.MeshStandardMaterial({
      map: slatePair.map,
      bumpMap: slatePair.bumpMap,
      bumpScale: 0.10,
      color: 0x707478,
      roughness: 0.86,
      metalness: 0.02,
    }),

    courtyardSlate: new THREE.MeshStandardMaterial({
      map: slatePair.map,
      bumpMap: slatePair.bumpMap,
      bumpScale: 0.08,
      roughness: 0.84,
      metalness: 0.02,
    }),

    darkInterior: new THREE.MeshStandardMaterial({
      color: 0x1c140e,
      roughness: 0.96,
      metalness: 0.0,
    }),

    windowGlow: new THREE.MeshStandardMaterial({
      map: winPair.map,
      emissiveMap: winPair.emissiveMap,
      emissive: 0xffa83e,
      emissiveIntensity: 0.18,
      roughness: 0.58,
      metalness: 0.04,
    }),

    butterLampGlow: new THREE.MeshStandardMaterial({
      color: 0xffe49c,
      emissive: 0xffaa36,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.04,
    }),

    emberGlow: new THREE.MeshStandardMaterial({
      color: 0x682410,
      emissive: 0xff5a1f,
      emissiveIntensity: 0.65,
      roughness: 0.85,
      metalness: 0.0,
    }),

    incenseSmoke: new THREE.MeshBasicMaterial({
      map: smokeTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    lotusMountainTerrain: new THREE.MeshStandardMaterial({
      map: stuccoPair.map,
      bumpMap: stuccoPair.bumpMap,
      bumpScale: 0.16,
      roughness: 0.94,
      metalness: 0.0,
      vertexColors: true,
    }),

    streamWater: new THREE.MeshPhysicalMaterial({
      color: 0x2d7d82,
      roughness: 0.10,
      metalness: 0.05,
      clearcoat: 0.96,
      clearcoatRoughness: 0.08,
      bumpMap: waterBumpTex,
      bumpScale: 0.045,
      transparent: true,
      opacity: 0.88,
    }),

    cypressBark: new THREE.MeshStandardMaterial({
      color: 0x5c4738,
      roughness: 0.92,
      metalness: 0.01,
    }),

    cypressFoliageSpray: new THREE.MeshStandardMaterial({
      map: cypressLeafTex,
      alphaTest: 0.40,
      side: THREE.DoubleSide,
      roughness: 0.66,
      metalness: 0.02,
    }),

    spruceFoliageSpray: new THREE.MeshStandardMaterial({
      map: spruceLeafTex,
      alphaTest: 0.40,
      side: THREE.DoubleSide,
      roughness: 0.64,
      metalness: 0.02,
    }),
  };

  function dispose() {
    for (const m of prayerFlagMats) m.dispose();
    for (const [k, v] of Object.entries(materials)) {
      if (k === 'prayerFlagMats') continue;
      if (v && typeof v.dispose === 'function') v.dispose();
    }
    for (const t of textures) t.dispose();
  }

  return { materials, textures, dispose };
}
