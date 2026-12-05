/**
 * Hongcun Ancient Village (`安徽徽州 · 宏村月沼南湖与承志堂马头墙古村落 · 1403–1855`)
 * 100% Procedural High-Definition Canvas PBR Material, Texture & Underwater Reflection Library (Zero External Assets)
 *
 * Signature Huizhou Architectural Finishes:
 *   - `huizhouWhiteWall`: 1024×1024 weathered snow-white lime plaster (`徽派水墨雨痕斑驳粉墙`) with crazing cracks & damp moss foot
 *   - `greyClayTile`: 1024×1024 overlapping fish-scale Huizhou `小青瓦` (`蝴蝶瓦阴阳叠铺`) + deep relief bump map
 *   - `ashlarStoneWall`: Coursed Yixian bluestone ashlar masonry (`黟县青石错缝条石驳岸勒脚`)
 *   - `carvedHuizhouBrick`: Multi-register deep-relief青砖门罩 (`徽州砖雕 · 狮戏绣球与回纹锦地`)
 *   - `gildedWoodcarving`: Chengzhitang gilded woodcarving (`承志堂百子闹元宵描金木雕`)
 *   - `wovenBamboo`: Woven bamboo mat texture (`乌篷竹席与晒秋竹匾编织纹`)
 *   - `waterReflection*`: Lightweight single-pass attenuated underwater mirror materials (`月沼倒影 · 画桥满月`)
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(THREE, canvas, { repeatX = 1, repeatY = 1, srgb = true, maxAniso = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function buildFeatheredMistAlphaTexture(THREE, maxAniso) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    const puffs = [
      [0.24, 0.54, 0.22, 0.34, 0.42],
      [0.37, 0.48, 0.25, 0.38, 0.52],
      [0.50, 0.50, 0.28, 0.40, 0.58],
      [0.63, 0.52, 0.25, 0.37, 0.50],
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
      g.addColorStop(0.45, `rgba(216,216,216,${(peak * 0.60).toFixed(3)})`);
      g.addColorStop(0.78, `rgba(108,108,108,${(peak * 0.20).toFixed(3)})`);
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
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(4, maxAniso || 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. High-Definition Weathered Huizhou Whitewashed Lime Wall (`徽派粉墙水墨雨痕斑驳肌理`, 1024×1024)
 */
function buildHuizhouWhiteWallTextures(THREE, maxAniso) {
  const S = 1024;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const b = makeCanvas(S, S);
  const bctx = b.getContext('2d');

  // Aged snow-white lime plaster vertical gradient (eave drip shadow at top, warm plaster center, damp foot at bottom)
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0.0, '#d6d7d0');
  grad.addColorStop(0.08, '#ecece6');
  grad.addColorStop(0.24, '#f6f5ef');
  grad.addColorStop(0.72, '#f1f0ea');
  grad.addColorStop(0.89, '#dcdcd3');
  grad.addColorStop(0.96, '#c2c4b9');
  grad.addColorStop(1.0, '#9ea496');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  bctx.fillStyle = '#848484';
  bctx.fillRect(0, 0, S, S);

  // Faint underlying Huizhou grey-brick courses peeking subtly through weathered lime wash
  for (let row = 0; row < 32; row++) {
    const ry = row * 32;
    const off = (row % 2) * 32;
    for (let col = 0; col < 16; col++) {
      const rx = col * 64 + off;
      const showPatch = ((row * 17 + col * 31) % 19) === 0;
      if (showPatch) {
        ctx.fillStyle = 'rgba(138, 142, 138, 0.11)';
        ctx.fillRect(rx + 2, ry + 2, 58, 26);
        bctx.fillStyle = 'rgba(58, 58, 58, 0.35)';
        bctx.fillRect(rx + 2, ry + 2, 58, 26);
      }
    }
  }

  // Mottled lime plaster trowel clouds (`石灰批荡云斑`)
  for (let i = 0; i < 520; i++) {
    const px = (i * 173) % S;
    const py = (i * 293) % S;
    const r = 14 + (i % 9) * 10;
    const dark = i % 3 === 0;
    ctx.fillStyle = dark ? 'rgba(116, 120, 114, 0.048)' : 'rgba(255, 255, 252, 0.075)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = dark ? 'rgba(102, 102, 102, 0.18)' : 'rgba(158, 158, 158, 0.18)';
    bctx.beginPath();
    ctx.arc(px, py, r * 0.72, 0, Math.PI * 2);
    bctx.arc(px, py, r * 0.65, 0, Math.PI * 2);
    bctx.fill();
  }

  // Authentic Jiangnan Ink-Wash Rain Streaks (`江南烟雨水墨雨痕`) cascading from top eaves
  for (let i = 0; i < 240; i++) {
    const x = ((i * 89) % S) + Math.sin(i * 1.9) * 8;
    const len = 90 + ((i * 67) % 380);
    const w = 3 + (i % 8) * 2.6;
    const sg = ctx.createLinearGradient(x, 0, x, len);
    sg.addColorStop(0.0, 'rgba(52, 57, 58, 0.18)');
    sg.addColorStop(0.35, 'rgba(70, 75, 74, 0.09)');
    sg.addColorStop(0.75, 'rgba(84, 88, 86, 0.035)');
    sg.addColorStop(1.0, 'rgba(84, 88, 86, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - w * 0.5, 0, w, len);
  }

  // Fine aged plaster hairline crazing cracks (`粉墙细微冰裂纹`)
  ctx.strokeStyle = 'rgba(92, 95, 90, 0.12)';
  ctx.lineWidth = 1.0;
  bctx.strokeStyle = 'rgba(42, 42, 42, 0.28)';
  bctx.lineWidth = 1.2;
  for (let cIdx = 0; cIdx < 48; cIdx++) {
    let cx = (cIdx * 211) % S;
    let cy = 120 + ((cIdx * 163) % (S - 220));
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(cx, cy);
    bctx.moveTo(cx, cy);
    for (let seg = 0; seg < 5; seg++) {
      cx += Math.sin(cIdx * 3.1 + seg * 1.7) * 18;
      cy += 14 + (seg % 3) * 8;
      ctx.lineTo(cx, cy);
      bctx.lineTo(cx, cy);
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Damp emerald-grey moss & rain splash patina along wall foot (`墙根青苔水渍`)
  for (let i = 0; i < 180; i++) {
    const mx = (i * 47) % S;
    const mh = 26 + (i % 7) * 16;
    const mw = 12 + (i % 5) * 6;
    const mg = ctx.createLinearGradient(0, S - mh, 0, S);
    mg.addColorStop(0, 'rgba(76, 88, 70, 0.0)');
    mg.addColorStop(0.6, 'rgba(68, 82, 62, 0.10)');
    mg.addColorStop(1, 'rgba(52, 66, 48, 0.22)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx, S - mh, mw, mh);
  }

  return {
    map: finalizeTexture(THREE, c, { repeatX: 2, repeatY: 1, srgb: true, maxAniso }),
    bumpMap: finalizeTexture(THREE, b, { repeatX: 2, repeatY: 1, srgb: false, maxAniso }),
  };
}

/**
 * 2. High-Definition Huizhou Fish-Scale Small Grey Clay Tiles (`徽派小青瓦 · 阴阳合瓦鱼鳞肌理`, 1024×1024)
 */
function buildHuizhouGreyTileTextures(THREE, maxAniso) {
  const S = 1024;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const b = makeCanvas(S, S);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#262b31';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, S, S);

  const cols = 22;
  const rows = 28;
  const cw = S / cols;
  const rh = S / rows;

  for (let gx = 0; gx < cols; gx++) {
    const x0 = gx * cw;
    // Concave pan-tile valley (`仰瓦水沟`) + raised cover-tile rib (`俯瓦垄`)
    const chanG = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
    chanG.addColorStop(0.0, '#181c21');
    chanG.addColorStop(0.18, '#2d333b');
    chanG.addColorStop(0.42, '#434b55');
    chanG.addColorStop(0.54, '#505964');
    chanG.addColorStop(0.76, '#333942');
    chanG.addColorStop(1.0, '#171b20');
    ctx.fillStyle = chanG;
    ctx.fillRect(x0, 0, cw, S);

    const bChan = bctx.createLinearGradient(x0, 0, x0 + cw, 0);
    bChan.addColorStop(0.0, '#222222');
    bChan.addColorStop(0.22, '#686868');
    bChan.addColorStop(0.50, '#e6e6e6');
    bChan.addColorStop(0.78, '#686868');
    bChan.addColorStop(1.0, '#222222');
    bctx.fillStyle = bChan;
    bctx.fillRect(x0 + 1, 0, cw - 2, S);

    for (let gy = 0; gy < rows; gy++) {
      const y0 = gy * rh;
      const hash = (gx * 13 + gy * 29) % 11;
      const shade = (hash - 5) * 2.4;

      // Subtle weathered grey-blue or faint moss tint per individual clay tile
      if (hash === 0) {
        ctx.fillStyle = 'rgba(92, 106, 88, 0.12)';
        ctx.fillRect(x0 + 3, y0 + 2, cw - 6, rh - 4);
      } else if (hash === 9) {
        ctx.fillStyle = 'rgba(130, 138, 146, 0.09)';
        ctx.fillRect(x0 + 4, y0 + 2, cw - 8, rh - 4);
      }

      // Deep curved fish-scale overlap shadow (`瓦口唇影`)
      ctx.strokeStyle = 'rgba(10, 13, 17, 0.86)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(x0 + cw * 0.5, y0 + rh * 0.64, cw * 0.46, 0.10 * Math.PI, 0.90 * Math.PI);
      ctx.stroke();

      // Crisp pale-slate kiln-fired clay lip highlight (`小青瓦白边微光`)
      ctx.strokeStyle = `rgba(${96 + shade}, ${105 + shade}, ${116 + shade}, 0.54)`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x0 + cw * 0.5, y0 + rh * 0.57, cw * 0.44, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();

      bctx.strokeStyle = '#ffffff';
      bctx.lineWidth = 2.4;
      bctx.beginPath();
      bctx.arc(x0 + cw * 0.5, y0 + rh * 0.60, cw * 0.44, 0.14 * Math.PI, 0.86 * Math.PI);
      bctx.stroke();
    }
  }

  return {
    map: finalizeTexture(THREE, c, { repeatX: 3, repeatY: 3, srgb: true, maxAniso }),
    bumpMap: finalizeTexture(THREE, b, { repeatX: 3, repeatY: 3, srgb: false, maxAniso }),
  };
}

/**
 * 3. Yixian Bluestone Street Flagstone (`黟县青石板街巷肌理`) & Coursed Ashlar Masonry (`青石错缝条石砌筑`)
 */
function buildYixianBluestoneTexture(THREE, maxAniso, { wet = false, ashlarWall = false } = {}) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const b = makeCanvas(S, S);
  const bctx = b.getContext('2d');

  ctx.fillStyle = wet ? '#3f474c' : '#6c7478';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, S, S);

  const rows = ashlarWall ? 10 : 8;
  const cols = ashlarWall ? 5 : 4;
  const rh = S / rows;
  const cw = S / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + offset;
      const y = r * rh;
      const tone = ((r * 7 + k * 13) % 9) * 2.8 - 11;
      const base = wet ? 68 + tone : 108 + tone;
      ctx.fillStyle = `rgb(${Math.round(base)}, ${Math.round(base + 5)}, ${Math.round(base + 9)})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);

      // Hand-chiselled diagonal mason marks (`铁錾石纹`)
      ctx.strokeStyle = wet ? 'rgba(210,220,225,0.055)' : 'rgba(255,255,255,0.075)';
      ctx.lineWidth = 1.1;
      for (let s = 5; s < rh - 5; s += 7) {
        ctx.beginPath();
        ctx.moveTo(x + 5, y + s);
        ctx.lineTo(x + cw - 5, y + s + (ashlarWall ? 1 : 2));
        ctx.stroke();
      }

      // Mossy mortar joints
      ctx.strokeStyle = ashlarWall ? 'rgba(26, 31, 33, 0.78)' : 'rgba(30, 35, 37, 0.68)';
      ctx.lineWidth = ashlarWall ? 3.0 : 2.4;
      ctx.strokeRect(x + 1.5, y + 1.5, cw - 3, rh - 3);

      bctx.fillStyle = `rgb(${136 + Math.round(tone)}, ${136 + Math.round(tone)}, ${136 + Math.round(tone)})`;
      bctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      bctx.strokeStyle = '#222222';
      bctx.lineWidth = 3.2;
      bctx.strokeRect(x + 1.5, y + 1.5, cw - 3, rh - 3);
    }
  }

  const rx = ashlarWall ? 3 : 6;
  const ry = ashlarWall ? 2 : 6;
  return {
    map: finalizeTexture(THREE, c, { repeatX: rx, repeatY: ry, srgb: true, maxAniso }),
    bumpMap: finalizeTexture(THREE, b, { repeatX: rx, repeatY: ry, srgb: false, maxAniso }),
  };
}

/**
 * 4. Deep-Relief Huizhou Brick Carving (`徽州青砖门楼精雕 · 回纹锦地百鹿狮球`)
 */
function buildCarvedHuizhouBrickTexture(THREE, maxAniso) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3f454b';
  ctx.fillRect(0, 0, 512, 256);

  // Moulded outer & inner relief frames
  ctx.strokeStyle = '#757e86';
  ctx.lineWidth = 9;
  ctx.strokeRect(6, 6, 500, 244);
  ctx.strokeStyle = '#202428';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 480, 224);

  // Fine Huizhou diaper-lattice ground (`万字锦地纹`)
  ctx.strokeStyle = 'rgba(98, 106, 114, 0.35)';
  ctx.lineWidth = 1.2;
  for (let gx = 24; gx < 488; gx += 16) {
    for (let gy = 44; gy < 212; gy += 16) {
      ctx.strokeRect(gx + 2, gy + 2, 12, 12);
    }
  }

  // Key-fret borders (`回纹边饰`)
  ctx.strokeStyle = '#8b949d';
  ctx.lineWidth = 2.2;
  for (let x = 24; x < 484; x += 22) {
    ctx.strokeRect(x, 22, 15, 14);
    ctx.strokeRect(x, 220, 15, 14);
  }

  // Three deep-relief carved medallions (`松鹤延年 · 狮戏绣球 · 喜鹊登梅`)
  for (const cx of [96, 256, 416]) {
    ctx.fillStyle = '#282c30';
    ctx.beginPath();
    ctx.arc(cx, 128, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#929ba4';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Inner scalloped begonia frame (`海棠开光`)
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#6e7780' : '#586068';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 31, 128 + Math.sin(a) * 31, 17, 9, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a4aeb7';
    ctx.beginPath();
    ctx.arc(cx, 128, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#23272b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, srgb: true, maxAniso });
}

/**
 * 5. Chengzhitang Gilded Woodcarving (`承志堂描金木雕「百子闹元宵·唐肃宗宴官」多层次浮雕`)
 */
function buildGildedWoodcarvingTexture(THREE, maxAniso) {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2e180d';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#dfb046';
  ctx.lineWidth = 7;
  ctx.strokeRect(7, 7, 498, 242);
  ctx.strokeStyle = '#8b5e19';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(18, 18, 476, 220);

  // Openwork lattice background
  ctx.strokeStyle = 'rgba(186, 134, 44, 0.34)';
  ctx.lineWidth = 1.4;
  for (let x = 24; x < 488; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x + 28, 234);
    ctx.moveTo(x + 28, 22);
    ctx.lineTo(x, 234);
    ctx.stroke();
  }

  // Four gilded banquet & dragon-cloud relief cartouches
  for (let k = 0; k < 4; k++) {
    const cx = 68 + k * 125;
    const grad = ctx.createRadialGradient(cx, 128, 5, cx, 128, 54);
    grad.addColorStop(0.0, '#ffea9f');
    grad.addColorStop(0.45, '#e2ac3b');
    grad.addColorStop(0.82, '#99681b');
    grad.addColorStop(1.0, '#381d0f');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, 128, 50, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fff0b3';
    ctx.lineWidth = 2.4;
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 24, 128 + Math.sin(a) * 24, 13, 0, Math.PI * 1.45);
      ctx.stroke();
    }
  }

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, srgb: true, maxAniso });
}

/**
 * 6. Huizhou Carved Wooden Lattice Window (`徽派冰裂纹与万字海棠雕花木窗`)
 */
function buildHuizhouLatticeWindowTexture(THREE, maxAniso) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 155);
  g.addColorStop(0, '#efe2c6');
  g.addColorStop(1, '#d3c3a2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#362014';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 244, 244);

  // Fine swastika/stepped Huizhou mullion lattice
  ctx.lineWidth = 3.5;
  for (let i = 28; i < 232; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 10);
    ctx.lineTo(i, 246);
    ctx.moveTo(10, i);
    ctx.lineTo(246, i);
    ctx.stroke();
  }

  // Central octagonal begonia medallion (`海棠花心`)
  ctx.strokeStyle = '#4e2e1b';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(128, 128, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 52);
  ctx.lineTo(204, 128);
  ctx.lineTo(128, 204);
  ctx.lineTo(52, 128);
  ctx.closePath();
  ctx.stroke();

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, srgb: true, maxAniso });
}

/**
 * 7. Woven Bamboo Mat Texture (`徽州乌篷竹席与晒秋竹匾人字编织肌理`)
 */
function buildWovenBambooTexture(THREE, maxAniso) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9a7844';
  ctx.fillRect(0, 0, 256, 256);

  const step = 16;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const even = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = even ? '#b58f52' : '#7e5f32';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      ctx.strokeStyle = 'rgba(46, 31, 14, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x + 0.5, y + 0.5, step - 1, step - 1);
    }
  }
  return finalizeTexture(THREE, c, { repeatX: 3, repeatY: 3, srgb: true, maxAniso });
}

/**
 * 8. Mirror-Calm Huizhou Water Normal/Bump Ripple Texture (`月沼南湖微澜水纹`)
 */
function buildWaterRippleTexture(THREE, maxAniso) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 6) {
    ctx.strokeStyle = y % 12 === 0 ? 'rgba(218,218,218,0.32)' : 'rgba(50,50,50,0.30)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 12) {
      const wy = y + Math.sin((x / 256) * Math.PI * 4 + y * 0.16) * 2.2;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  return finalizeTexture(THREE, c, { repeatX: 12, repeatY: 12, srgb: false, maxAniso });
}

/**
 * 9. Inscribed Huizhou Hall Plaque (`匾额题字`: 汪氏宗祠 / 乐叙堂 / 承志堂 / 南湖书院 / 望湖楼 / 志道堂)
 */
function buildCalligraphyPlaqueTexture(THREE, text, { bg = '#1b1714', fg = '#e5be62', border = '#b98b32' } = {}, maxAniso = 8) {
  const c = makeCanvas(512, 192);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(22, 22, 468, 148);

  // Corner dragon-scroll brackets
  ctx.fillStyle = border;
  for (const [cx, cy] of [
    [28, 28],
    [484, 28],
    [28, 164],
    [484, 164],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = fg;
  ctx.font = 'bold 82px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(text);
  const span = chars.length >= 4 ? 372 : 330;
  chars.forEach((ch, idx) => {
    const u = chars.length === 1 ? 0.5 : idx / (chars.length - 1);
    const x = 256 + (u - 0.5) * span;
    ctx.fillText(ch, x, 98);
  });

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, srgb: true, maxAniso });
}

/**
 * 10. Fissured Ancient Tree Bark + Moss Patina (`百年古柳与古红杨苍皮皴裂苔痕`)
 */
function buildAncientBarkTextures(THREE, maxAniso) {
  const W = 256;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const b = makeCanvas(W, H);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#473a2f';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#828282';
  bctx.fillRect(0, 0, W, H);

  // Deep vertical sinuous bark ridges & crevices
  for (let i = 0; i < 46; i++) {
    const xBase = (i / 46) * W;
    const w = 3 + (i % 4) * 1.8;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(28, 21, 16, 0.78)' : 'rgba(96, 82, 68, 0.52)';
    ctx.lineWidth = w;
    bctx.strokeStyle = i % 2 === 0 ? '#242424' : '#d6d6d6';
    bctx.lineWidth = w;

    ctx.beginPath();
    bctx.beginPath();
    for (let y = 0; y <= H; y += 16) {
      const x = xBase + Math.sin(y * 0.028 + i * 0.9) * 5.5 + Math.cos(y * 0.07 - i) * 2.2;
      if (y === 0) {
        ctx.moveTo(x, y);
        bctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        bctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Bark scale cross-cracks & gnarled burls (`树节疤痕`)
  for (let k = 0; k < 18; k++) {
    const kx = ((k * 53) % (W - 32)) + 16;
    const ky = ((k * 79) % (H - 48)) + 24;
    ctx.strokeStyle = 'rgba(24, 18, 14, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 7 + (k % 4) * 2, 12 + (k % 5) * 3, 0.15, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle Jiangnan damp moss & pale grey lichen patches (`苍苔石衣`)
  for (let m = 0; m < 28; m++) {
    const mx = (m * 41) % W;
    const my = (m * 67) % H;
    const rg = ctx.createRadialGradient(mx, my, 2, mx, my, 18 + (m % 4) * 6);
    rg.addColorStop(0, m % 3 === 0 ? 'rgba(112, 126, 98, 0.34)' : 'rgba(74, 96, 58, 0.32)');
    rg.addColorStop(1, 'rgba(74, 96, 58, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(mx - 28, my - 28, 56, 56);
  }

  return {
    map: finalizeTexture(THREE, c, { repeatX: 2, repeatY: 3, srgb: true, maxAniso }),
    bumpMap: finalizeTexture(THREE, b, { repeatX: 2, repeatY: 3, srgb: false, maxAniso }),
  };
}

/**
 * 11. Feathery Cascading Weeping Willow Curtain Texture (`南湖丝绦垂柳叶帘 · Alpha-Cutout`)
 * Canvas `y=0` maps to UV `v=1` (top attachment on bough); `y=512` maps to UV `v=0` (feathered hanging tips)!
 */
function buildWillowCurtainTexture(THREE, maxAniso) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const leafColors = ['#3c662d', '#4c7936', '#5e8f41', '#74a44d', '#89b759', '#9ac466'];

  // 22 ultra-slender drooping willow whip-twigs (`万条垂下绿丝绦`)
  const strandCount = 22;
  for (let i = 0; i < strandCount; i++) {
    const x0 = 14 + (i / (strandCount - 1)) * (S - 28) + Math.sin(i * 2.1) * 5;
    const maxY = 355 + ((i * 37) % 145); // staggered natural lengths (`355..500px`), never a flat cut bottom!
    const swayAmp = 6 + (i % 4) * 3.2;
    const swayPhase = i * 1.35;

    const stemXAt = (y) =>
      x0 + Math.sin((y / S) * Math.PI * 1.65 + swayPhase) * swayAmp * (y / S);

    // Golden-olive flexible willow twig (`柔条柳枝`)
    ctx.strokeStyle = i % 2 === 0 ? '#6e7538' : '#596630';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let y = 0; y <= maxY; y += 12) {
      const sx = stemXAt(y);
      if (y === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }
    ctx.stroke();

    // Alternating narrow pointed lanceolate willow leaves (`眉叶细柳`) cascading down the twig
    const leafStep = 9.2;
    for (let y = 8; y < maxY - 4; y += leafStep) {
      const vProg = y / maxY;
      const sx = stemXAt(y);
      for (const side of [-1, 1]) {
        if (((Math.floor(y) + i) % 5 === 0) && side === 1) continue;
        const leafLen = (15.5 - vProg * 5.2) * (0.88 + ((i + Math.floor(y)) % 3) * 0.10);
        const leafWid = 2.9 - vProg * 0.7;
        // Droop steeply downward (`±24°..42°` from `+Y` downward axis)
        const angle = Math.PI * 0.5 + side * (0.36 + (1 - vProg) * 0.24 + Math.sin(y * 0.1 + i) * 0.08);
        const colIdx = Math.min(
          leafColors.length - 1,
          Math.floor(vProg * 3.6 + ((i + Math.floor(y * 0.2)) % 3))
        );

        ctx.save();
        ctx.translate(sx, y + (side > 0 ? 2.5 : 0));
        ctx.rotate(angle);

        ctx.fillStyle = leafColors[colIdx];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(leafLen * 0.45, -leafWid, leafLen, 0);
        ctx.quadraticCurveTo(leafLen * 0.45, leafWid, 0, 0);
        ctx.fill();

        // Crisp sunlit midrib vein
        ctx.strokeStyle = 'rgba(182, 216, 118, 0.48)';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(1, 0);
        ctx.lineTo(leafLen * 0.82, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 12. Airy Upper Willow Crown Arching Leaf-Spray (`柳冠柔枝散叶簇 · Alpha-Cutout`)
 */
function buildWillowCrownSprayTexture(THREE, maxAniso) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const colors = ['#38612a', '#4b7836', '#618f42', '#7aa950', '#91be5e'];
  for (let b = 0; b < 15; b++) {
    const aBase = -Math.PI * 0.92 + (b / 14) * Math.PI * 0.84;
    const len = 128 + (b % 4) * 22;
    const x0 = S * 0.5 + ((b % 3) - 1) * 10;
    const y0 = S * 0.86;
    const cx = x0 + Math.cos(aBase) * len * 0.58;
    const cy = y0 + Math.sin(aBase) * len * 0.68;
    const x1 = x0 + Math.cos(aBase + (b < 7 ? -0.28 : 0.28)) * len;
    const y1 = y0 + Math.sin(aBase) * len * 0.48 + 38;

    ctx.strokeStyle = '#5a632f';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    for (let t = 0.14; t <= 1.0; t += 0.085) {
      const omt = 1 - t;
      const px = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
      const py = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
      for (const s of [-1, 1]) {
        const la = aBase + s * 0.55 + t * (b < 7 ? -0.35 : 0.35);
        const lLen = 17 - t * 4;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(la);
        ctx.fillStyle = colors[(b + Math.floor(t * 10)) % colors.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(lLen * 0.45, -3.1, lLen, 0);
        ctx.quadraticCurveTo(lLen * 0.45, 3.1, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 13. Moso Bamboo Culm & Ink-Wash Feathered Bamboo Leaf Spray (`粉节青竹竿 & 潇洒个字竹叶枝 · Alpha-Cutout`)
 */
function buildBambooCulmTexture(THREE, maxAniso) {
  const c = makeCanvas(128, 512);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0.0, '#486a35');
  g.addColorStop(0.45, '#688c4c');
  g.addColorStop(0.75, '#597b40');
  g.addColorStop(1.0, '#3f5e2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 512);

  // Fine vertical bamboo fibers
  for (let x = 0; x < 128; x += 3) {
    ctx.strokeStyle = x % 6 === 0 ? 'rgba(255,255,235,0.06)' : 'rgba(25,40,18,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  // Powdery-white & dark-olive node rings (`竹节粉霜`)
  for (const ny of [96, 224, 352, 468]) {
    ctx.fillStyle = 'rgba(34, 48, 22, 0.82)';
    ctx.fillRect(0, ny - 3, 128, 5);
    ctx.fillStyle = 'rgba(218, 228, 198, 0.58)';
    ctx.fillRect(0, ny + 2, 128, 4);
  }
  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 2, srgb: true, maxAniso });
}

function buildBambooSprayTexture(THREE, maxAniso) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const shades = ['#274d29', '#346232', '#44763c', '#568a47', '#6a9d54'];
  // Central twig + side shoots with classic `个`/`介` bamboo leaf fans
  const shoots = [
    [192, 360, 192, 52],
    [192, 290, 82, 145],
    [192, 270, 306, 132],
    [192, 195, 76, 72],
    [192, 180, 312, 68],
  ];
  for (let s = 0; s < shoots.length; s++) {
    const [x0, y0, x1, y1] = shoots[s];
    ctx.strokeStyle = '#526d38';
    ctx.lineWidth = s === 0 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 - 12, x1, y1);
    ctx.stroke();

    // 4 Leaf-tuft nodes along each shoot
    for (let k = 1; k <= 4; k++) {
      const u = k / 4;
      const nx = x0 + (x1 - x0) * u;
      const ny = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 6;
      const baseAng = Math.atan2(y1 - y0, x1 - x0);
      // 4 radiating sharp bamboo blades (`介字竹叶`)
      for (const dAng of [-0.62, -0.18, 0.22, 0.68]) {
        const bLen = 38 + ((s + k) % 3) * 8;
        const bWid = 5.4;
        ctx.save();
        ctx.translate(nx, ny);
        ctx.rotate(baseAng + dAng + 0.25);
        ctx.fillStyle = shades[(s + k + Math.round((dAng + 1) * 3)) % shades.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(bLen * 0.36, -bWid, bLen, 1.5);
        ctx.quadraticCurveTo(bLen * 0.38, bWid * 0.85, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 14. Rich Botanical Leaf-Cluster Bump + Alpha-Cutout Deciduous/Ginkgo/Osmanthus/Pine Sprays
 */
function buildLeafDappleBumpTexture(THREE, maxAniso) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#585858';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 420; i++) {
    const x = (i * 47) % S;
    const y = (i * 83) % S;
    const a = (i * 1.7) % (Math.PI * 2);
    const v = 85 + (i % 7) * 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return finalizeTexture(THREE, c, { repeatX: 3, repeatY: 3, srgb: false, maxAniso });
}

function buildDeciduousSprayTexture(THREE, { colors, flowerColor = null, mode = 'broadleaf' }, maxAniso) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  // Forked woody twigs
  const branches = [
    [192, 366, 192, 58],
    [192, 286, 84, 148],
    [192, 266, 304, 140],
    [192, 188, 96, 76],
    [192, 178, 292, 72],
  ];
  ctx.strokeStyle = '#4a382b';
  for (let b = 0; b < branches.length; b++) {
    const [x0, y0, x1, y1] = branches[b];
    ctx.lineWidth = b === 0 ? 4.2 : 2.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) * 0.5 + (b % 2 ? 10 : -10), (y0 + y1) * 0.5, x1, y1);
    ctx.stroke();
  }

  if (mode === 'pine') {
    // Radiating Huangshan pine needle fans (`黄山迎客松针簇`)
    const hubs = [
      [192, 74], [138, 108], [248, 104], [92, 154], [296, 146],
      [154, 176], [232, 172], [118, 224], [268, 218], [192, 134],
    ];
    hubs.forEach(([hx, hy], idx) => {
      for (let n = 0; n < 22; n++) {
        const ang = -Math.PI * 0.96 + (n / 21) * Math.PI * 0.92;
        const nLen = 28 + ((idx + n) % 4) * 5;
        ctx.strokeStyle = colors[(idx + n) % colors.length];
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(ang) * nLen, hy + Math.sin(ang) * nLen);
        ctx.stroke();
      }
    });
  } else {
    // 78 Overlapping Ginkgo Fans (`扇形银杏叶`) or Broadleaf Poplar/Maple/Osmanthus Leaves!
    for (let i = 0; i < 78; i++) {
      const rad = 24 + ((i * 29) % 132);
      const theta = -Math.PI * 0.95 + ((i * 53) % 100) * 0.019;
      const lx = 192 + Math.cos(theta) * rad * 1.05;
      const ly = 224 + Math.sin(theta) * rad * 0.95 - (i % 5) * 6;
      const rot = theta + ((i % 5) - 2) * 0.25;
      const sz = 14 + (i % 4) * 3.2;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      if (mode === 'ginkgo') {
        // Authentic bilobed fan-shaped Ginkgo leaf (`佛指甲扇形银杏叶`)
        ctx.moveTo(0, 0);
        ctx.lineTo(sz * 0.95, -sz * 0.72);
        ctx.quadraticCurveTo(sz * 1.18, -sz * 0.22, sz * 0.86, 0);
        ctx.quadraticCurveTo(sz * 1.18, sz * 0.22, sz * 0.95, sz * 0.72);
        ctx.closePath();
      } else {
        // Pointed ovate/serrated leaf (`古红杨/丹桂叶片`)
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(sz * 0.55, -sz * 0.58, sz * 1.25, 0);
        ctx.quadraticCurveTo(sz * 0.55, sz * 0.58, 0, 0);
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(30, 22, 14, 0.18)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();

      // Tiny fragrant golden osmanthus blossoms (`金桂攒簇`)
      if (flowerColor && i % 4 === 0) {
        ctx.fillStyle = flowerColor;
        for (let f = 0; f < 4; f++) {
          ctx.beginPath();
          ctx.arc(lx + (f - 1.5) * 3.2, ly + ((f % 2) - 0.5) * 3.2, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 15. Radial-Veined Notched Lotus Leaf (`南湖碧荷放射叶脉与露珠 · Alpha-Cutout`)
 */
function buildLotusPadTexture(THREE, maxAniso) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  const cx = 128;
  const cy = 128;
  const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 120);
  grad.addColorStop(0.0, '#6a9c54');
  grad.addColorStop(0.28, '#3b7444');
  grad.addColorStop(0.82, '#2d5e38');
  grad.addColorStop(1.0, '#21482b');

  // Wavy-edged peltate lotus pad with V-notch
  ctx.fillStyle = grad;
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = 0.10 + (i / 72) * (Math.PI * 2 - 0.20);
    const r = 114 + Math.sin(a * 11) * 4.5;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(cx + 12, cy);
    ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // 20 Radiating pale chartreuse lotus veins + central navel (`荷蒂`)
  ctx.strokeStyle = 'rgba(154, 198, 118, 0.52)';
  ctx.lineWidth = 1.4;
  for (let v = 0; v < 20; v++) {
    const a = 0.22 + (v / 20) * (Math.PI * 2 - 0.44);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7);
    ctx.lineTo(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
    ctx.stroke();
  }
  ctx.fillStyle = '#b9cf78';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Glistening silver water dewdrops (`荷叶滚珠`)
  ctx.fillStyle = 'rgba(235, 250, 245, 0.72)';
  for (const [dx, dy, dr] of [[154, 108, 3.2], [98, 146, 2.4], [136, 162, 2.0]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 16. Eroded Porous Karst Taihu Stone (`瘦皱漏透太湖石水蚀皴纹`)
 */
function buildTaihuStoneTextures(THREE, maxAniso) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const b = makeCanvas(S, S);
  const bctx = b.getContext('2d');

  ctx.fillStyle = '#828b8e';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#929292';
  bctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 42; i++) {
    const x = (i * 59) % S;
    const y = (i * 73) % S;
    const rx = 10 + (i % 5) * 6;
    const ry = 7 + (i % 4) * 5;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, rx);
    rg.addColorStop(0, 'rgba(32, 38, 41, 0.78)');
    rg.addColorStop(0.65, 'rgba(68, 76, 80, 0.42)');
    rg.addColorStop(1, 'rgba(130, 139, 142, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, i * 0.4, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = '#282828';
    bctx.beginPath();
    bctx.ellipse(x, y, rx * 0.65, ry * 0.65, i * 0.4, 0, Math.PI * 2);
    bctx.fill();
  }

  return {
    map: finalizeTexture(THREE, c, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bumpMap: finalizeTexture(THREE, b, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

export function createHongcunMaterials(THREE, rendererOrAniso = 8) {
  const maxAniso =
    typeof rendererOrAniso === 'number'
      ? rendererOrAniso
      : rendererOrAniso?.capabilities?.getMaxAnisotropy?.() || 8;

  const whiteWallTex = buildHuizhouWhiteWallTextures(THREE, maxAniso);
  const greyTileTex = buildHuizhouGreyTileTextures(THREE, maxAniso);
  const bluestoneTex = buildYixianBluestoneTexture(THREE, maxAniso, { wet: false, ashlarWall: false });
  const wetStoneTex = buildYixianBluestoneTexture(THREE, maxAniso, { wet: true, ashlarWall: false });
  const ashlarWallTex = buildYixianBluestoneTexture(THREE, maxAniso, { wet: true, ashlarWall: true });
  const carvedBrickMap = buildCarvedHuizhouBrickTexture(THREE, maxAniso);
  const gildedWoodMap = buildGildedWoodcarvingTexture(THREE, maxAniso);
  const latticeMap = buildHuizhouLatticeWindowTexture(THREE, maxAniso);
  const wovenBambooMap = buildWovenBambooTexture(THREE, maxAniso);
  const waterRipple = buildWaterRippleTexture(THREE, maxAniso);

  // Botanical & Natural Karst Textures
  const barkTex = buildAncientBarkTextures(THREE, maxAniso);
  const willowCurtainMap = buildWillowCurtainTexture(THREE, maxAniso);
  const willowCrownSprayMap = buildWillowCrownSprayTexture(THREE, maxAniso);
  const bambooCulmMap = buildBambooCulmTexture(THREE, maxAniso);
  const bambooSprayMap = buildBambooSprayTexture(THREE, maxAniso);
  const leafDappleBump = buildLeafDappleBumpTexture(THREE, maxAniso);
  const autumnMapleSprayMap = buildDeciduousSprayTexture(
    THREE,
    { colors: ['#8e2418', '#ae3320', '#c84828', '#dd662e', '#e68832'], mode: 'broadleaf' },
    maxAniso
  );
  const goldenGinkgoSprayMap = buildDeciduousSprayTexture(
    THREE,
    { colors: ['#be8618', '#d49d22', '#e6b52c', '#f2ca40', '#f7da62'], mode: 'ginkgo' },
    maxAniso
  );
  const osmanthusSprayMap = buildDeciduousSprayTexture(
    THREE,
    { colors: ['#244926', '#315b30', '#3f6e3a', '#4e8044'], flowerColor: '#f5b82e', mode: 'broadleaf' },
    maxAniso
  );
  const pineNeedleSprayMap = buildDeciduousSprayTexture(
    THREE,
    { colors: ['#1d3b27', '#264b32', '#305a3c', '#3c6a46'], mode: 'pine' },
    maxAniso
  );
  const lotusPadMap = buildLotusPadTexture(THREE, maxAniso);
  const taihuTex = buildTaihuStoneTextures(THREE, maxAniso);

  const plaqueZongciMap = buildCalligraphyPlaqueTexture(THREE, '汪氏宗祠', { bg: '#373c41', fg: '#eceeef', border: '#7b838b' }, maxAniso);
  const plaqueLexutangMap = buildCalligraphyPlaqueTexture(THREE, '乐叙堂', { bg: '#1d1511', fg: '#efc869', border: '#c59435' }, maxAniso);
  const plaqueChengzhitangMap = buildCalligraphyPlaqueTexture(THREE, '承志堂', { bg: '#191310', fg: '#f2cd70', border: '#cc9a39' }, maxAniso);
  const plaqueNanhuMap = buildCalligraphyPlaqueTexture(THREE, '南湖书院', { bg: '#211a15', fg: '#eac468', border: '#b88b33' }, maxAniso);
  const plaqueWanghuMap = buildCalligraphyPlaqueTexture(THREE, '望湖楼', { bg: '#1e1713', fg: '#edc86c', border: '#bd8f35' }, maxAniso);
  const plaqueZhidaoMap = buildCalligraphyPlaqueTexture(THREE, '志道堂', { bg: '#201813', fg: '#ecc668', border: '#b78932' }, maxAniso);

  const textures = {
    whiteWallMap: whiteWallTex.map,
    whiteWallBump: whiteWallTex.bumpMap,
    greyTileMap: greyTileTex.map,
    greyTileBump: greyTileTex.bumpMap,
    bluestoneMap: bluestoneTex.map,
    bluestoneBump: bluestoneTex.bumpMap,
    wetStoneMap: wetStoneTex.map,
    wetStoneBump: wetStoneTex.bumpMap,
    ashlarWallMap: ashlarWallTex.map,
    ashlarWallBump: ashlarWallTex.bumpMap,
    carvedBrickMap,
    gildedWoodMap,
    latticeMap,
    wovenBambooMap,
    waterRipple,
    barkMap: barkTex.map,
    barkBump: barkTex.bumpMap,
    willowCurtainMap,
    willowCrownSprayMap,
    bambooCulmMap,
    bambooSprayMap,
    leafDappleBump,
    autumnMapleSprayMap,
    goldenGinkgoSprayMap,
    osmanthusSprayMap,
    pineNeedleSprayMap,
    lotusPadMap,
    taihuMap: taihuTex.map,
    taihuBump: taihuTex.bumpMap,
    plaqueZongciMap,
    plaqueLexutangMap,
    plaqueChengzhitangMap,
    plaqueNanhuMap,
    plaqueWanghuMap,
    plaqueZhidaoMap,
    mountainMistAlpha: buildFeatheredMistAlphaTexture(THREE, maxAniso),
  };

  const materials = {
    valleyTerrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    }),
    leigangMountain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.03,
    }),
    huizhouWhiteWall: new THREE.MeshStandardMaterial({
      map: whiteWallTex.map,
      bumpMap: whiteWallTex.bumpMap,
      bumpScale: 0.024,
      color: 0xf8f7f2,
      roughness: 0.85,
      metalness: 0.02,
    }),
    inkWashTrim: new THREE.MeshStandardMaterial({
      color: 0x20252a,
      roughness: 0.74,
      metalness: 0.05,
    }),
    greyClayTile: new THREE.MeshStandardMaterial({
      map: greyTileTex.map,
      bumpMap: greyTileTex.bumpMap,
      bumpScale: 0.042,
      color: 0x383e46,
      roughness: 0.64,
      metalness: 0.08,
    }),
    darkTileRidge: new THREE.MeshStandardMaterial({
      color: 0x23282e,
      roughness: 0.56,
      metalness: 0.10,
    }),
    bluestonePaving: new THREE.MeshStandardMaterial({
      map: bluestoneTex.map,
      bumpMap: bluestoneTex.bumpMap,
      bumpScale: 0.024,
      color: 0x899095,
      roughness: 0.76,
      metalness: 0.04,
    }),
    bluestoneBase: new THREE.MeshStandardMaterial({
      map: wetStoneTex.map,
      bumpMap: wetStoneTex.bumpMap,
      bumpScale: 0.026,
      color: 0x5d656b,
      roughness: 0.72,
      metalness: 0.06,
    }),
    ashlarStoneWall: new THREE.MeshStandardMaterial({
      map: ashlarWallTex.map,
      bumpMap: ashlarWallTex.bumpMap,
      bumpScale: 0.032,
      color: 0x677077,
      roughness: 0.72,
      metalness: 0.05,
    }),
    bluestoneTrim: new THREE.MeshStandardMaterial({
      color: 0x747c83,
      roughness: 0.62,
      metalness: 0.06,
    }),
    carvedStone: new THREE.MeshStandardMaterial({
      color: 0x9ca3a9,
      roughness: 0.54,
      metalness: 0.05,
    }),
    taihuStone: new THREE.MeshStandardMaterial({
      map: taihuTex.map,
      bumpMap: taihuTex.bumpMap,
      bumpScale: 0.045,
      color: 0x8b9498,
      roughness: 0.76,
      metalness: 0.04,
    }),
    carvedHuizhouBrick: new THREE.MeshStandardMaterial({
      map: carvedBrickMap,
      bumpMap: carvedBrickMap,
      bumpScale: 0.038,
      color: 0x707880,
      roughness: 0.60,
      metalness: 0.06,
    }),
    darkTimber: new THREE.MeshStandardMaterial({
      color: 0x382317,
      roughness: 0.68,
      metalness: 0.04,
    }),
    warmCedar: new THREE.MeshStandardMaterial({
      color: 0x6d462b,
      roughness: 0.62,
      metalness: 0.05,
    }),
    wovenBamboo: new THREE.MeshStandardMaterial({
      map: wovenBambooMap,
      bumpMap: wovenBambooMap,
      bumpScale: 0.020,
      color: 0xb9965c,
      roughness: 0.74,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    crimsonLacquer: new THREE.MeshStandardMaterial({
      color: 0x882920,
      roughness: 0.48,
      metalness: 0.08,
    }),
    gildedWoodcarving: new THREE.MeshStandardMaterial({
      map: gildedWoodMap,
      bumpMap: gildedWoodMap,
      bumpScale: 0.034,
      color: 0xf1cc6c,
      roughness: 0.30,
      metalness: 0.74,
    }),
    gildedBronze: new THREE.MeshStandardMaterial({
      color: 0xdbae48,
      roughness: 0.26,
      metalness: 0.84,
    }),
    ancientBronze: new THREE.MeshStandardMaterial({
      color: 0x495546,
      roughness: 0.42,
      metalness: 0.68,
    }),
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeMap,
      color: 0xeaddc4,
      emissive: new THREE.Color(0xffab4d),
      emissiveIntensity: 0.22,
      roughness: 0.60,
      metalness: 0.04,
    }),
    // Semi-translucent mirror-calm water revealing underwater inverted `马头墙`, `画桥满月`, `烟柳` & swimming koi!
    hongcunWater: new THREE.MeshPhysicalMaterial({
      color: 0x224643,
      transparent: true,
      opacity: 0.78,
      roughness: 0.07,
      metalness: 0.10,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      bumpMap: waterRipple,
      bumpScale: 0.011,
    }),
    waterWakeRing: new THREE.MeshBasicMaterial({
      color: 0xdcebe8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    // Single-pass attenuated underwater mirror reflection materials (`水中粉墙/黛瓦/石拱/垂柳/红灯倒影`)
    waterReflectionWall: new THREE.MeshBasicMaterial({
      color: 0xbac7c3,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
    waterReflectionTile: new THREE.MeshBasicMaterial({
      color: 0x182628,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    waterReflectionStone: new THREE.MeshBasicMaterial({
      color: 0x677978,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
    waterReflectionWillow: new THREE.MeshBasicMaterial({
      color: 0x3b5d3b,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    waterReflectionLantern: new THREE.MeshBasicMaterial({
      color: 0xff5a2c,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
    pineCanopy: new THREE.MeshStandardMaterial({
      color: 0x2b4e36,
      bumpMap: leafDappleBump,
      bumpScale: 0.045,
      roughness: 0.84,
      metalness: 0.02,
    }),
    pineNeedleSpray: new THREE.MeshStandardMaterial({
      map: pineNeedleSprayMap,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.78,
      metalness: 0.02,
    }),
    osmanthusFoliage: new THREE.MeshStandardMaterial({
      color: 0x355c34,
      bumpMap: leafDappleBump,
      bumpScale: 0.042,
      roughness: 0.78,
      metalness: 0.02,
    }),
    osmanthusSpray: new THREE.MeshStandardMaterial({
      map: osmanthusSprayMap,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
    }),
    bambooCulm: new THREE.MeshStandardMaterial({
      map: bambooCulmMap,
      color: 0xa8be90,
      roughness: 0.44,
      metalness: 0.04,
    }),
    bambooFoliage: new THREE.MeshStandardMaterial({
      color: 0x416e3a,
      bumpMap: leafDappleBump,
      bumpScale: 0.036,
      roughness: 0.78,
      metalness: 0.02,
    }),
    bambooSpray: new THREE.MeshStandardMaterial({
      map: bambooSprayMap,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0.02,
    }),
    willowFoliage: new THREE.MeshStandardMaterial({
      color: 0x567f44,
      bumpMap: leafDappleBump,
      bumpScale: 0.038,
      roughness: 0.78,
      metalness: 0.02,
    }),
    willowCurtain: new THREE.MeshStandardMaterial({
      map: willowCurtainMap,
      alphaTest: 0.30,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
    }),
    willowCrownSpray: new THREE.MeshStandardMaterial({
      map: willowCrownSprayMap,
      alphaTest: 0.30,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.74,
      metalness: 0.02,
    }),
    autumnMaple: new THREE.MeshStandardMaterial({
      color: 0xba4328,
      bumpMap: leafDappleBump,
      bumpScale: 0.045,
      roughness: 0.76,
      metalness: 0.02,
    }),
    autumnMapleSpray: new THREE.MeshStandardMaterial({
      map: autumnMapleSprayMap,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.70,
      metalness: 0.02,
    }),
    goldenGinkgo: new THREE.MeshStandardMaterial({
      color: 0xdfa82c,
      bumpMap: leafDappleBump,
      bumpScale: 0.045,
      roughness: 0.74,
      metalness: 0.02,
    }),
    goldenGinkgoSpray: new THREE.MeshStandardMaterial({
      map: goldenGinkgoSprayMap,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0.02,
    }),
    rapeseedStem: new THREE.MeshStandardMaterial({
      color: 0x4c7436,
      roughness: 0.86,
      metalness: 0.01,
    }),
    rapeseedGold: new THREE.MeshStandardMaterial({
      color: 0xe7be2c,
      bumpMap: leafDappleBump,
      bumpScale: 0.032,
      roughness: 0.76,
      metalness: 0.02,
    }),
    chiliRed: new THREE.MeshStandardMaterial({
      color: 0xc93120,
      roughness: 0.52,
      metalness: 0.04,
    }),
    cornGold: new THREE.MeshStandardMaterial({
      color: 0xe2a728,
      roughness: 0.58,
      metalness: 0.03,
    }),
    squashCream: new THREE.MeshStandardMaterial({
      color: 0xead8a8,
      roughness: 0.66,
      metalness: 0.02,
    }),
    treeBark: new THREE.MeshStandardMaterial({
      map: barkTex.map,
      bumpMap: barkTex.bumpMap,
      bumpScale: 0.048,
      color: 0x7c6d5c,
      roughness: 0.88,
      metalness: 0.01,
    }),
    bambooRaft: new THREE.MeshStandardMaterial({
      map: bambooCulmMap,
      color: 0xb69c5e,
      roughness: 0.62,
      metalness: 0.04,
    }),
    cormorantFeather: new THREE.MeshStandardMaterial({
      color: 0x1e2428,
      roughness: 0.44,
      metalness: 0.16,
    }),
    lotusLeaf: new THREE.MeshStandardMaterial({
      map: lotusPadMap,
      alphaTest: 0.38,
      color: 0xdcebd8,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
    }),
    lotusPetalPink: new THREE.MeshStandardMaterial({
      color: 0xf197ae,
      roughness: 0.48,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    koiRed: new THREE.MeshStandardMaterial({
      color: 0xd94326,
      roughness: 0.28,
      metalness: 0.10,
    }),
    koiGold: new THREE.MeshStandardMaterial({
      color: 0xeda82c,
      roughness: 0.28,
      metalness: 0.12,
    }),
    gooseWhite: new THREE.MeshStandardMaterial({
      color: 0xf7f6f1,
      roughness: 0.58,
      metalness: 0.02,
    }),
    gooseOrange: new THREE.MeshStandardMaterial({
      color: 0xe26b24,
      roughness: 0.44,
      metalness: 0.04,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xdc3b28,
      emissive: new THREE.Color(0xff6b2b),
      emissiveIntensity: 0.52,
      roughness: 0.42,
      metalness: 0.05,
    }),
    mountainMist: new THREE.MeshBasicMaterial({
      color: 0xe4ecea,
      alphaMap: textures.mountainMistAlpha,
      transparent: true,
      opacity: 0.20,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    plaqueZongci: new THREE.MeshStandardMaterial({
      map: plaqueZongciMap,
      roughness: 0.52,
      metalness: 0.14,
    }),
    plaqueLexutang: new THREE.MeshStandardMaterial({
      map: plaqueLexutangMap,
      roughness: 0.36,
      metalness: 0.38,
    }),
    plaqueChengzhitang: new THREE.MeshStandardMaterial({
      map: plaqueChengzhitangMap,
      roughness: 0.34,
      metalness: 0.40,
    }),
    plaqueNanhu: new THREE.MeshStandardMaterial({
      map: plaqueNanhuMap,
      roughness: 0.36,
      metalness: 0.36,
    }),
    plaqueWanghu: new THREE.MeshStandardMaterial({
      map: plaqueWanghuMap,
      roughness: 0.36,
      metalness: 0.36,
    }),
    plaqueZhidao: new THREE.MeshStandardMaterial({
      map: plaqueZhidaoMap,
      roughness: 0.36,
      metalness: 0.36,
    }),
  };

  return {
    materials,
    textures,
    dispose() {
      Object.values(textures).forEach((t) => t?.dispose?.());
      Object.values(materials).forEach((m) => m?.dispose?.());
    },
  };
}
