/**
 * Guangzhou Chen Clan Ancestral Academy (`广东广州 · 陈家祠 / 陈氏书院 · 清光绪 1888–1894`)
 * Museum-Grade High-Resolution Procedural PBR Material, Seven-Craft Reliefs, Stained Glass & GLSL Canal Shader Library
 */

function createCanvas(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return null;
}

function makeFallbackDataTexture(THREE, r = 128, g = 128, b = 128, a = 255, repeat = [1, 1], srgb = true) {
  const data = new Uint8Array([r, g, b, a]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (srgb && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeTexture(THREE, canvas, renderer, { srgb = true, repeat = [1, 1], fallbackRgb = [120, 128, 132] } = {}) {
  if (!canvas) {
    return makeFallbackDataTexture(THREE, fallbackRgb[0], fallbackRgb[1], fallbackRgb[2], 255, repeat, srgb);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (srgb && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (renderer && renderer.capabilities) {
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeAlphaTexture(THREE, canvas, renderer, { repeat = null, fallbackRgba = [200, 165, 90, 255] } = {}) {
  if (!canvas) {
    const tex = makeFallbackDataTexture(
      THREE,
      fallbackRgba[0],
      fallbackRgba[1],
      fallbackRgba[2],
      fallbackRgba[3],
      repeat || [1, 1],
      true
    );
    if (!repeat) {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    }
    return tex;
  }
  const tex = new THREE.CanvasTexture(canvas);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  if (THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (renderer && renderer.capabilities) {
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Cantonese Rubbed Blue-Grey Brick (`广式水磨青砖糯米白灰丝缝墙`, 1024×1024)
 */
function buildRubbedBlueBrickTextures(THREE, renderer) {
  const c = createCanvas(1024, 1024);
  const b = createCanvas(1024, 1024);
  if (c && b) {
    const ctx = c.getContext('2d');
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#586269';
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#929292';
    bctx.fillRect(0, 0, 1024, 1024);

    const rows = 28;
    const rowH = 1024 / rows;
    const brickTones = ['#546068', '#5e6a72', '#4f5b63', '#637078', '#59656d', '#4b565e'];

    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const isHeaderCourse = r % 4 === 0;
      const cols = isHeaderCourse ? 16 : 8;
      const colW = 1024 / cols;
      const offset = (r % 2) * (colW * 0.5);

      for (let col = -1; col <= cols; col++) {
        const x = col * colW + offset;
        const tone = brickTones[(r * 7 + (col + 16) * 5) % brickTones.length];
        const grad = ctx.createLinearGradient(x, y, x, y + rowH);
        grad.addColorStop(0, tone);
        grad.addColorStop(0.45, '#66727a');
        grad.addColorStop(1, '#4c575e');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 1.1, y + 1.1, colW - 2.2, rowH - 2.2);

        // Fine water-rubbed mineral sheen & kiln clouding (`水磨青砖润泽窑变`)
        ctx.fillStyle = 'rgba(222, 232, 238, 0.06)';
        ctx.fillRect(x + 3, y + 2, colW - 6, rowH * 0.34);

        // Razor-crisp glutinous-rice white lime hairline joint (`糯米白灰丝缝`)
        ctx.strokeStyle = 'rgba(236, 238, 234, 0.80)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x + 0.7, y + 0.7, colW - 1.4, rowH - 1.4);

        bctx.fillStyle = '#bcbcbc';
        bctx.fillRect(x + 1.5, y + 1.5, colW - 3.0, rowH - 3.0);
        bctx.strokeStyle = '#383838';
        bctx.lineWidth = 1.8;
        bctx.strokeRect(x + 0.7, y + 0.7, colW - 1.4, rowH - 1.4);
      }
    }

    // Subtle mineral grain across bricks
    for (let i = 0; i < 4200; i++) {
      const px = (i * 97) % 1024;
      const py = (i * 181 + (i % 13)) % 1024;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 36, 40, 0.14)' : 'rgba(220, 230, 235, 0.10)';
      ctx.fillRect(px, py, 2, 2);
    }

    // Subtle Lingnan humid moss patina near lower courses
    const dampGrad = ctx.createLinearGradient(0, 780, 0, 1024);
    dampGrad.addColorStop(0, 'rgba(38, 58, 44, 0)');
    dampGrad.addColorStop(1, 'rgba(34, 54, 40, 0.25)');
    ctx.fillStyle = dampGrad;
    ctx.fillRect(0, 780, 1024, 244);
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [3, 2], fallbackRgb: [92, 103, 110] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [3, 2], fallbackRgb: [150, 150, 150] }),
  };
}

/**
 * 2. Lingnan Thousand-Year Oyster-Shell Wall (`岭南千年斜砌生蚝壳墙`, 1024×1024)
 * Dense 45-degree imbricated calcareous Pearl River oyster shells with deep undercut shadows & fluted ribs.
 */
function buildOysterShellWallTextures(THREE, renderer) {
  const c = createCanvas(1024, 1024);
  const b = createCanvas(1024, 1024);
  if (c && b) {
    const ctx = c.getContext('2d');
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#48443d';
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#1e1e1e';
    bctx.fillRect(0, 0, 1024, 1024);

    const rows = 30;
    const rowH = 1024 / rows;
    const shellColors = ['#dfd9cc', '#d0c8b8', '#e8e2d5', '#c3bba9', '#d7d0c2', '#c8c0b0'];

    for (let r = 0; r < rows; r++) {
      const cy = r * rowH + rowH * 0.5;
      const cols = 20;
      const colW = 1024 / cols;
      const shift = (r % 2) * (colW * 0.5);

      for (let col = -1; col <= cols; col++) {
        const cx = col * colW + shift + (((r * 7 + col * 3) % 5) - 2) * 2.2;
        const rx = 21 + ((r * 5 + col * 3) % 6);
        const ry = 14 + ((r * 7 + col * 11) % 5);
        const rot = (((r * 13 + col * 7) % 9) - 4) * 0.055;

        // Deep crescent cavity shadow under 45-degree overhanging shell edge
        ctx.save();
        ctx.translate(cx, cy + 6.5);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(20, 18, 15, 0.82)';
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.98, ry * 0.82, 0, 0, Math.PI);
        ctx.fill();
        ctx.restore();

        // Pearlescent calcareous oyster valve (`生蚝壳钙质层叠瓣`)
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        const sg = ctx.createLinearGradient(0, -ry, 0, ry);
        sg.addColorStop(0, '#f2eee4');
        sg.addColorStop(0.52, shellColors[(r * 3 + (col + 20) * 5) % shellColors.length]);
        sg.addColorStop(0.88, '#989080');
        sg.addColorStop(1, '#6e675a');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Concentric growth lamellae + radial fluted ridges (`生蚝壳生长鳞片与放射肋`)
        ctx.strokeStyle = 'rgba(84, 78, 68, 0.48)';
        ctx.lineWidth = 1.25;
        for (let k = -4; k <= 4; k++) {
          ctx.beginPath();
          ctx.moveTo(k * 2.4, -ry * 0.68);
          ctx.quadraticCurveTo(k * 3.6, 0, k * 4.6, ry * 0.86);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255, 252, 245, 0.78)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 0.92, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke();
        ctx.restore();

        // High-relief 3D bump map
        bctx.save();
        bctx.translate(cx, cy);
        bctx.rotate(rot);
        const bg = bctx.createLinearGradient(0, -ry, 0, ry);
        bg.addColorStop(0, '#787878');
        bg.addColorStop(0.68, '#fafafa');
        bg.addColorStop(1, '#121212');
        bctx.fillStyle = bg;
        bctx.beginPath();
        bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [2.5, 1.8], fallbackRgb: [204, 198, 184] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [2.5, 1.8], fallbackRgb: [175, 175, 175] }),
  };
}

/**
 * 3. Cantonese Speckled White Granite (`广式白麻石条石铺地与石柱`, 512×512)
 */
function buildCantoneseGraniteTextures(THREE, renderer, { repeat = [4, 4] } = {}) {
  const c = createCanvas(512, 512);
  const b = createCanvas(512, 512);
  if (c && b) {
    const ctx = c.getContext('2d');
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#c5c0b6';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const cols = 4;
      const colW = 512 / cols;
      const off = (r % 2) * (colW * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * colW + off;
        const shade = 188 + ((r * 11 + (col + 4) * 7) % 18);
        ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 9})`;
        ctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
        ctx.strokeStyle = 'rgba(78, 74, 68, 0.58)';
        ctx.lineWidth = 2.0;
        ctx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);

        bctx.fillStyle = '#acacac';
        bctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
        bctx.strokeStyle = '#444444';
        bctx.lineWidth = 2.2;
        bctx.strokeRect(x + 1, y + 1, colW - 2, rowH - 2);
      }
    }

    // Quartz, feldspar & biotite mica mineral speckles (`白麻石胡椒晶粒`)
    for (let i = 0; i < 4800; i++) {
      const px = (i * 73) % 512;
      const py = (i * 137 + Math.floor(i / 7)) % 512;
      const dark = i % 3 === 0;
      ctx.fillStyle = dark ? 'rgba(50, 48, 44, 0.36)' : 'rgba(248, 246, 240, 0.42)';
      ctx.fillRect(px, py, 1.8, 1.8);
      bctx.fillStyle = dark ? 'rgba(86,86,86,0.38)' : 'rgba(200,200,200,0.38)';
      bctx.fillRect(px, py, 1.8, 1.8);
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat, fallbackRgb: [196, 192, 182] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat, fallbackRgb: [145, 145, 145] }),
  };
}

/**
 * 4. Lingnan Concave-Convex Grey Roof Tile with White Lime Rib Pointing (`广式碌筒青瓦压白灰垄`, 1024×1024)
 */
function buildLingnanRoofTileTextures(THREE, renderer) {
  const c = createCanvas(1024, 1024);
  const b = createCanvas(1024, 1024);
  if (c && b) {
    const ctx = c.getContext('2d');
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#333b41';
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#4c4c4c';
    bctx.fillRect(0, 0, 1024, 1024);

    const cols = 20;
    const colW = 1024 / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * colW;
      // Concave pan tile (`底瓦/板瓦`)
      const panGrad = ctx.createLinearGradient(x, 0, x + colW * 0.58, 0);
      panGrad.addColorStop(0, '#242b30');
      panGrad.addColorStop(0.5, '#3d474f');
      panGrad.addColorStop(1, '#232a2f');
      ctx.fillStyle = panGrad;
      ctx.fillRect(x, 0, colW * 0.60, 1024);

      for (let y = 0; y < 1024; y += 34) {
        ctx.fillStyle = 'rgba(14, 18, 22, 0.62)';
        ctx.fillRect(x, y, colW * 0.60, 4.5);
        ctx.fillStyle = 'rgba(130, 142, 150, 0.18)';
        ctx.fillRect(x + 2, y + 4.5, colW * 0.56, 2.0);
        bctx.fillStyle = '#282828';
        bctx.fillRect(x, y, colW * 0.60, 4.5);
      }

      // Convex roll tile (`碌筒盖瓦`) + Cantonese white lime mortar fillet (`白灰压瓦垄`)
      const rollX = x + colW * 0.56;
      const rollW = colW * 0.44;
      const rollGrad = ctx.createLinearGradient(rollX, 0, rollX + rollW, 0);
      rollGrad.addColorStop(0, '#3e4850');
      rollGrad.addColorStop(0.46, '#717e88');
      rollGrad.addColorStop(1, '#2c343a');
      ctx.fillStyle = rollGrad;
      ctx.fillRect(rollX, 0, rollW, 1024);

      // Authentic Cantonese white lime fillets on both sides of the convex roll
      ctx.fillStyle = 'rgba(228, 230, 224, 0.55)';
      ctx.fillRect(rollX - 1.8, 0, 2.6, 1024);
      ctx.fillRect(rollX + rollW - 1.0, 0, 2.0, 1024);

      const bRoll = bctx.createLinearGradient(rollX, 0, rollX + rollW, 0);
      bRoll.addColorStop(0, '#787878');
      bRoll.addColorStop(0.5, '#f8f8f8');
      bRoll.addColorStop(1, '#686868');
      bctx.fillStyle = bRoll;
      ctx.strokeStyle = 'rgba(20, 24, 28, 0.52)';
      bctx.fillRect(rollX, 0, rollW, 1024);

      for (let y = 12; y < 1024; y += 34) {
        ctx.fillStyle = 'rgba(20, 24, 28, 0.52)';
        ctx.fillRect(rollX, y, rollW, 3.5);
        bctx.fillStyle = '#848484';
        bctx.fillRect(rollX, y, rollW, 3.5);
      }
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [5, 2.5], fallbackRgb: [60, 69, 76] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [5, 2.5], fallbackRgb: [140, 140, 140] }),
  };
}

/**
 * 5. High-Relief Cantonese Grey-Brick Carving Mural (`广东高浮雕挂线青砖雕《刘庆伏狼驹/百鸟朝凤》壁画`, 1024×1024)
 */
function buildBrickCarvingReliefTextures(THREE, renderer) {
  const c = createCanvas(1024, 1024);
  const b = createCanvas(1024, 1024);
  if (c && b) {
    const ctx = c.getContext('2d');
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#2d3439';
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, 0, 1024, 1024);

    // Multi-stepped carved key-fret & lotus-scroll border (`回纹缠枝莲博古边框`)
    ctx.strokeStyle = '#7e8b93';
    ctx.lineWidth = 28;
    ctx.strokeRect(26, 26, 972, 972);
    ctx.strokeStyle = '#9aa7b0';
    ctx.lineWidth = 8;
    ctx.strokeRect(56, 56, 912, 912);
    bctx.strokeStyle = '#d8d8d8';
    bctx.lineWidth = 28;
    bctx.strokeRect(26, 26, 972, 972);

    // Deep undercut diaper-lattice background (`锦地透雕底纹`)
    ctx.strokeStyle = 'rgba(104, 114, 122, 0.34)';
    ctx.lineWidth = 2.0;
    for (let gx = 72; gx < 952; gx += 28) {
      for (let gy = 72; gy < 952; gy += 28) {
        ctx.strokeRect(gx, gy, 20, 20);
        ctx.beginPath();
        ctx.arc(gx + 10, gy + 10, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const drawReliefNode = (x, y, rx, ry, rot, hiHex, midHex, bumpHex) => {
      ctx.save();
      ctx.translate(x + 6, y + 8);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(12, 15, 18, 0.78)';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      const g = ctx.createRadialGradient(-rx * 0.28, -ry * 0.28, 3, 0, 0, Math.max(rx, ry));
      g.addColorStop(0, hiHex);
      g.addColorStop(0.62, midHex);
      g.addColorStop(1, '#414a50');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      bctx.save();
      bctx.translate(x, y);
      bctx.rotate(rot);
      bctx.fillStyle = bumpHex;
      bctx.beginPath();
      bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      bctx.fill();
      bctx.restore();
    };

    // Upper register: Spreading Lingnan pine/banyan boughs, scrolling clouds & flying cranes
    for (const [cx, cy, rx, ry] of [
      [210, 195, 92, 54],
      [330, 162, 76, 48],
      [512, 150, 88, 52],
      [698, 168, 82, 48],
      [818, 204, 90, 54],
    ]) {
      drawReliefNode(cx, cy, rx, ry, 0, '#aebac2', '#76838b', '#cfcfcf');
    }

    // Mid register: Carved multi-story Cantonese palace pavilion (`重檐楼阁牌坊浮雕`)
    for (const [py, pw, ph] of [
      [320, 440, 48],
      [410, 520, 54],
    ]) {
      ctx.fillStyle = 'rgba(12, 15, 18, 0.8)';
      ctx.fillRect(512 - pw * 0.5 + 8, py + 8, pw, ph);
      const rg = ctx.createLinearGradient(0, py, 0, py + ph);
      rg.addColorStop(0, '#abb7bf');
      rg.addColorStop(1, '#5e6970');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(512 - pw * 0.54, py + ph);
      ctx.quadraticCurveTo(512, py - 24, 512 + pw * 0.54, py + ph);
      ctx.closePath();
      ctx.fill();
      bctx.fillStyle = '#e6e6e6';
      bctx.fillRect(512 - pw * 0.5, py, pw, ph);
    }

    for (const colX of [310, 390, 470, 554, 634, 714]) {
      ctx.fillStyle = '#8d9aa3';
      ctx.fillRect(colX - 9, 456, 18, 195);
      bctx.fillStyle = '#dddddd';
      bctx.fillRect(colX - 9, 456, 18, 195);
    }

    // Foreground register: 7 High-relief generals, scholars & prancing warhorses (`挂线透雕人物车马`)
    for (let i = 0; i < 7; i++) {
      const fx = 165 + i * 115;
      const fy = 748 + (i % 2 === 0 ? -16 : 22);
      // Horse / robe body
      drawReliefNode(fx, fy + 26, 38, 62, (i % 2 === 0 ? 1 : -1) * 0.14, '#b6c2ca', '#7f8c95', '#f2f2f2');
      // Sculpted head & helmet
      drawReliefNode(fx, fy - 52, 24, 26, 0, '#c4cfd6', '#8d9aa3', '#ffffff');
      // Halberd / spear filaments (`挂线青砖雕细如发丝兵器`)
      ctx.strokeStyle = '#b4c0c8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx - 26, fy + 68);
      ctx.lineTo(fx + 32, fy - 96);
      ctx.stroke();
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 1], fallbackRgb: [108, 118, 126] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [1, 1], fallbackRgb: [175, 175, 175] }),
  };
}

/**
 * 6. Cantonese Etched Stained-Glass Manchurian Window (`西关红蓝黄绿套色蚀刻满洲窗`, 1024×1024)
 */
function buildManchurianWindowTextures(THREE, renderer) {
  const c = createCanvas(1024, 1024);
  const e = createCanvas(1024, 1024);
  if (c && e) {
    const ctx = c.getContext('2d');
    const ectx = e.getContext('2d');

    ctx.fillStyle = '#291510';
    ctx.fillRect(0, 0, 1024, 1024);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 1024, 1024);

    const drawGlassPane = (x, y, w, h, baseHex, glowHex, etchedMotif = false) => {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, baseHex);
      g.addColorStop(0.5, glowHex);
      g.addColorStop(1, baseHex);
      ctx.fillStyle = g;
      ctx.fillRect(x + 8, y + 8, w - 16, h - 16);

      ectx.fillStyle = glowHex;
      ectx.fillRect(x + 8, y + 8, w - 16, h - 16);

      if (etchedMotif) {
        ctx.strokeStyle = 'rgba(255, 249, 238, 0.85)';
        ctx.lineWidth = 4.2;
        ctx.strokeRect(x + 24, y + 24, w - 48, h - 48);
        ctx.beginPath();
        ctx.arc(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.27, 0, Math.PI * 2);
        ctx.stroke();

        ectx.strokeStyle = '#fff5df';
        ectx.lineWidth = 3.5;
        ectx.beginPath();
        ectx.arc(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.27, 0, Math.PI * 2);
        ectx.stroke();
      }

      ctx.strokeStyle = '#381d15';
      ctx.lineWidth = 10;
      ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    };

    // Corners: Emerald Green (`翡翠绿`)
    drawGlassPane(28, 28, 216, 216, '#105c3d', '#28a86f', true);
    drawGlassPane(780, 28, 216, 216, '#105c3d', '#28a86f', true);
    drawGlassPane(28, 780, 216, 216, '#105c3d', '#28a86f', true);
    drawGlassPane(780, 780, 216, 216, '#105c3d', '#28a86f', true);

    // Top & Bottom: Cobalt Sapphire (`西洋品蓝`)
    drawGlassPane(244, 28, 536, 216, '#13377a', '#2c6bd8', true);
    drawGlassPane(244, 780, 536, 216, '#13377a', '#2c6bd8', true);

    // Left & Right: Imperial Amber Gold (`琥珀鎏金`)
    drawGlassPane(28, 244, 216, 536, '#9c6210', '#f4ad32', true);
    drawGlassPane(780, 244, 216, 536, '#9c6210', '#f4ad32', true);

    // Grand Central Medallion: Etched Ruby-Crimson (`金星胭脂红套色蚀刻花鸟芯`)
    drawGlassPane(244, 244, 536, 536, '#8a1420', '#e63546', true);

    // White acid-etched peony & magpie pattern in center ruby glass (`蚀刻喜鹊登梅团花`)
    ctx.fillStyle = 'rgba(255, 246, 232, 0.86)';
    ectx.fillStyle = '#ffe8c8';
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const px = 512 + Math.cos(ang) * 92;
      const py = 512 + Math.sin(ang) * 92;
      ctx.beginPath();
      ctx.ellipse(px, py, 34, 20, ang, 0, Math.PI * 2);
      ctx.fill();
      ectx.beginPath();
      ctx.arc(512, 512, 34, 0, Math.PI * 2);
      ectx.arc(px, py, 22, 0, Math.PI * 2);
      ectx.fill();
    }

    // Intricate carved rosewood begonia & fretwork muntins (`酸枝海棠万字木棂`)
    ctx.strokeStyle = '#2a1510';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(512, 512, 198, 0, Math.PI * 2);
    ctx.stroke();
    for (const [kx, ky] of [
      [244, 512],
      [780, 512],
      [512, 244],
      [512, 780],
    ]) {
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.lineTo(512 + (kx - 512) * 0.74, 512 + (ky - 512) * 0.74);
      ctx.stroke();
    }
  }

  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 1], fallbackRgb: [185, 58, 66] }),
    emissive: finalizeTexture(THREE, e, renderer, { srgb: true, repeat: [1, 1], fallbackRgb: [185, 58, 66] }),
  };
}

/**
 * 7. Cantonese Polychrome Door-God Vermilion Gate (`广式朱漆描金彩绘秦琼尉迟恭门神大门`, 512×512)
 */
function buildDoorGodGateTexture(THREE, renderer) {
  const c = createCanvas(512, 512);
  if (c) {
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#781712');
    bg.addColorStop(0.5, '#911f18');
    bg.addColorStop(1, '#58100c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#dca946';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, 484, 484);
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 456, 456);

    // Gilded brass door studs along upper & lower rails
    ctx.fillStyle = '#f2ca68';
    for (let sx = 56; sx <= 456; sx += 50) {
      ctx.beginPath();
      ctx.arc(sx, 48, 6, 0, Math.PI * 2);
      ctx.arc(sx, 464, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Polychrome Tang Dynasty General Door God (`彩绘金甲门神`)
    for (let f = -2; f <= 2; f++) {
      ctx.strokeStyle = f % 2 === 0 ? '#e8ba54' : '#268864';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(256, 175);
      ctx.lineTo(256 + f * 52, 68 + Math.abs(f) * 12);
      ctx.stroke();
    }

    const armorGrad = ctx.createRadialGradient(256, 250, 12, 256, 260, 138);
    armorGrad.addColorStop(0, '#f7d478');
    armorGrad.addColorStop(0.52, '#ca9232');
    armorGrad.addColorStop(0.82, '#1f6450');
    armorGrad.addColorStop(1, '#1d3c6e');
    ctx.fillStyle = armorGrad;
    ctx.beginPath();
    ctx.ellipse(256, 290, 98, 132, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ecc69c';
    ctx.beginPath();
    ctx.arc(256, 146, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5b84e';
    ctx.beginPath();
    ctx.arc(256, 132, 34, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1816';
    ctx.beginPath();
    ctx.moveTo(234, 158);
    ctx.quadraticCurveTo(256, 208, 278, 158);
    ctx.fill();

    ctx.strokeStyle = '#f5d06e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(162, 338);
    ctx.lineTo(352, 172);
    ctx.stroke();
  }
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 1], fallbackRgb: [142, 32, 25] });
}

/**
 * 8. Gilded Openwork Wood Carving Alpha Cutout (`潮州/广式双面镂空金漆木雕花罩雀替`, 512×256 RGBA)
 */
function buildGildedWoodCutoutTexture(THREE, renderer) {
  const c = createCanvas(512, 256);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);

    const goldGrad = ctx.createLinearGradient(0, 0, 512, 256);
    goldGrad.addColorStop(0, '#dba944');
    goldGrad.addColorStop(0.5, '#fae08a');
    goldGrad.addColorStop(1, '#b68124');

    ctx.strokeStyle = goldGrad;
    ctx.fillStyle = goldGrad;
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.lineWidth = 5;
    ctx.strokeRect(20, 20, 472, 216);

    ctx.lineWidth = 7;
    for (let i = 0; i < 5; i++) {
      const cx = 64 + i * 96;
      const cy = 128 + (i % 2 === 0 ? -10 : 10);
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.stroke();

      for (let p = 0; p < 8; p++) {
        const ang = (p / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(ang) * 22, cy + Math.sin(ang) * 22, 12, 7, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.lineWidth = 5.5;
    for (let x = 18; x < 494; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x + 28, 242);
      ctx.moveTo(x + 28, 14);
      ctx.lineTo(x, 242);
      ctx.stroke();
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer, { fallbackRgba: [228, 182, 78, 255] });
}

/**
 * 9. Foshan Cast-Iron Floral Balustrade Alpha Cutout (`佛山铁铸麒麟玉书博古通花栏板`, 512×256 RGBA)
 */
function buildCastIronFloralCutoutTexture(THREE, renderer) {
  const c = createCanvas(512, 256);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);

    ctx.strokeStyle = '#282c31';
    ctx.fillStyle = '#30353b';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.lineWidth = 7;
    ctx.strokeRect(24, 24, 464, 208);

    for (let x = 32; x < 480; x += 28) {
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(x, 28);
      ctx.lineTo(x, 228);
      ctx.stroke();
    }
    for (let y = 42; y < 220; y += 34) {
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(484, y);
      ctx.stroke();
    }

    for (const mx of [128, 256, 384]) {
      ctx.fillStyle = '#2b3036';
      ctx.beginPath();
      ctx.arc(mx, 128, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.clearRect(mx - 22, 106, 44, 44);
      ctx.fillStyle = '#3a4048';
      ctx.beginPath();
      ctx.arc(mx, 128, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer, { fallbackRgba: [48, 53, 59, 255] });
}

/**
 * 10. Shiwan Polychrome Ceramic Roof-Ridge Frieze (`石湾文如璧多彩陶塑亭台人物花鸟瓦脊`, 1024×512 RGBA)
 */
function buildShiwanCeramicFriezeCutoutTexture(THREE, renderer) {
  const c = createCanvas(1024, 512);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 1024, 512);

    const baseGrad = ctx.createLinearGradient(0, 336, 0, 512);
    baseGrad.addColorStop(0, '#1c7c58');
    baseGrad.addColorStop(0.5, '#175b42');
    baseGrad.addColorStop(1, '#23384d');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 344, 1024, 168);

    const glazePalette = ['#1d885e', '#eaa62b', '#2259a8', '#cf3426', '#f4ecda', '#2ba488'];

    for (let i = 0; i < 18; i++) {
      const cx = 30 + i * 55;
      const isPavilion = i % 4 === 1;
      const h = isPavilion ? 268 : 198 + (i % 3) * 28;
      const topY = 360 - h;

      if (isPavilion) {
        ctx.fillStyle = '#eaa42a';
        ctx.beginPath();
        ctx.moveTo(cx - 48, topY + 52);
        ctx.quadraticCurveTo(cx, topY - 16, cx + 48, topY + 52);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#bc2d22';
        ctx.fillRect(cx - 32, topY + 52, 64, h - 46);
        ctx.fillStyle = '#f5ecd9';
        ctx.fillRect(cx - 17, topY + 76, 34, h - 82);
      } else {
        const robeCol = glazePalette[i % glazePalette.length];
        const haloCol = glazePalette[(i + 2) % glazePalette.length];

        ctx.fillStyle = haloCol;
        ctx.beginPath();
        ctx.arc(cx, topY + 90, 38, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = robeCol;
        ctx.beginPath();
        ctx.ellipse(cx, topY + 124, 28, 74, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f6ead5';
        ctx.beginPath();
        ctx.arc(cx, topY + 38, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2b83c';
        ctx.beginPath();
        ctx.arc(cx, topY + 26, 18, Math.PI, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = '#f4c04a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.lineTo(1024, 360);
    ctx.stroke();
  }
  return finalizeAlphaTexture(THREE, c, renderer, {
    repeat: [3, 1],
    fallbackRgba: [38, 132, 96, 255],
  });
}

/**
 * 11. Cantonese Polychrome Lime-Sculpture Scroll Frieze (`岭南彩绘灰塑博古卷草花鸟带`, 512×128)
 */
function buildLimeSculptureScrollTexture(THREE, renderer) {
  const c = createCanvas(512, 128);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f0ede5';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#296e52';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 6, 504, 116);

    const colors = ['#d84130', '#e6a42a', '#2469aa', '#22845a'];
    for (let x = 32; x < 512; x += 64) {
      ctx.strokeStyle = '#247854';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(x, 64, 24, 0, Math.PI * 1.65);
      ctx.stroke();

      ctx.fillStyle = colors[(x / 64) % colors.length];
      ctx.beginPath();
      ctx.arc(x, 64, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8d254';
      ctx.beginPath();
      ctx.arc(x, 64, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [4, 1], fallbackRgb: [236, 232, 222] });
}

/**
 * 12. Blue-and-White Porcelain Lotus Vat (`广式庭院青花云龙大瓷缸`, 256×256)
 */
function buildPorcelainVatTexture(THREE, renderer) {
  const c = createCanvas(256, 256);
  if (c) {
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#f5f7f9');
    g.addColorStop(0.5, '#e8eef4');
    g.addColorStop(1, '#cdd8e4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#1c4d96';
    ctx.fillStyle = '#2258a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(256, 34);
    ctx.moveTo(0, 218);
    ctx.lineTo(256, 218);
    ctx.stroke();

    for (let x = 24; x < 256; x += 48) {
      ctx.beginPath();
      ctx.arc(x, 126, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, 126, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [2, 1], fallbackRgb: [228, 236, 245] });
}

/**
 * 13. Lingnan Banyan Bark & Aerial Root Texture (`百年细叶古榕树皮`, 512×512)
 */
function buildBanyanBarkTextures(THREE, renderer) {
  const c = createCanvas(512, 512);
  const b = createCanvas(512, 512);
  if (c && b) {
    const ctx = c.getContext('2d');
    const bctx = b.getContext('2d');
    ctx.fillStyle = '#554c42';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 160; i++) {
      const x = (i * 23) % 512;
      ctx.strokeStyle = i % 3 === 0 ? '#3b342c' : '#6e6457';
      ctx.lineWidth = 2.5 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 14, 170, x - 14, 340, x + 5, 512);
      ctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#c4c4c4' : '#444444';
      bctx.lineWidth = 3.0;
      bctx.beginPath();
      ctx.moveTo(x, 0);
      bctx.moveTo(x, 0);
      bctx.lineTo(x + 5, 512);
      bctx.stroke();
    }
  }
  return {
    map: finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [2, 3], fallbackRgb: [86, 77, 67] }),
    bump: finalizeTexture(THREE, b, renderer, { srgb: false, repeat: [2, 3], fallbackRgb: [130, 130, 130] }),
  };
}

/**
 * 14. Botanical Foliage Spray Alpha Cutout (`细叶古榕浓荫 / 庭院白兰花叶`, 512×512 RGBA)
 */
function buildBotanicalSprayTexture(THREE, renderer, { withWhiteBlossoms = false } = {}) {
  const c = createCanvas(512, 512);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    ctx.strokeStyle = '#3b3127';
    ctx.lineWidth = 5;
    for (let b = 0; b < 7; b++) {
      const ang = -Math.PI * 0.86 + b * 0.24;
      ctx.beginPath();
      ctx.moveTo(256, 476);
      ctx.quadraticCurveTo(
        256 + Math.cos(ang) * 110,
        360 + Math.sin(ang) * 90,
        256 + Math.cos(ang) * 212,
        420 + Math.sin(ang) * 212
      );
      ctx.stroke();
    }

    const leafGreens = ['#225030', '#2d673c', '#387a48', '#1b4327', '#458b54', '#50965d'];
    for (let i = 0; i < 135; i++) {
      const r = 36 + ((i * 53) % 176);
      const a = ((i * 1.61803) % 1) * Math.PI * 2;
      const lx = 256 + Math.cos(a) * r * 0.96;
      const ly = 236 + Math.sin(a) * r * 0.86;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a + 0.55);
      ctx.fillStyle = leafGreens[i % leafGreens.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 220, 175, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      ctx.restore();
    }

    if (withWhiteBlossoms) {
      for (let k = 0; k < 18; k++) {
        const bx = 96 + ((k * 79) % 320);
        const by = 86 + ((k * 61) % 268);
        ctx.fillStyle = '#fdf9ee';
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(bx + Math.cos(pa) * 9, by + Math.sin(pa) * 9, 10.5, 4.5, pa, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f2c44c';
        ctx.beginPath();
        ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer, { fallbackRgba: [48, 104, 62, 255] });
}

/**
 * 15. Feathered Lingnan Bamboo Leaf Spray Alpha Cutout (`孝顺竹/佛肚竹羽状翠叶`, 512×512 RGBA)
 */
function buildBambooLeafSprayTexture(THREE, renderer) {
  const c = createCanvas(512, 512);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    ctx.strokeStyle = '#3f6336';
    ctx.lineWidth = 4;
    for (let t = 0; t < 6; t++) {
      const ang = -Math.PI * 0.82 + t * 0.26;
      const ex = 256 + Math.cos(ang) * 218;
      const ey = 468 + Math.sin(ang) * 218;
      ctx.beginPath();
      ctx.moveTo(256, 478);
      ctx.quadraticCurveTo(256 + Math.cos(ang) * 108, 360, ex, ey);
      ctx.stroke();

      // Slenderlanceolate bamboo leaves (`修长竹叶簇`)
      const greens = ['#2e6836', '#3d7d43', '#4c8e50', '#25562c', '#589b5a'];
      for (let l = 0; l < 14; l++) {
        const u = 0.25 + (l / 14) * 0.75;
        const bx = 256 + (ex - 256) * u;
        const by = 478 + (ey - 478) * u;
        const leafAng = ang + (l % 2 === 0 ? 0.52 : -0.52) + ((l % 3) - 1) * 0.14;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(leafAng);
        ctx.fillStyle = greens[(t + l) % greens.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(28, -8.5, 68, 0);
        ctx.quadraticCurveTo(28, 8.5, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return finalizeAlphaTexture(THREE, c, renderer, { fallbackRgba: [60, 124, 66, 255] });
}

/**
 * 16. Ceremonial Cantonese Gold-on-Black Lacquer Plaque (`黑漆描金匾额`, 512×192)
 */
function buildCeremonialPlaqueTexture(THREE, renderer, textZh, { bgHex = '#181412', borderHex = '#dca948', textHex = '#f6d274' } = {}) {
  const c = createCanvas(512, 192);
  if (c) {
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 192);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 11;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, 468, 148);

    ctx.fillStyle = textHex;
    ctx.font = 'bold 74px "Noto Serif SC", "Songti SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textZh, 256, 98);
  }
  return finalizeTexture(THREE, c, renderer, { srgb: true, repeat: [1, 1], fallbackRgb: [32, 26, 22] });
}

/**
 * Create Complete Material & Texture Bank for Chen Clan Academy (`广州陈家祠`)
 */
export function createChenjiaciMaterials(THREE, renderer) {
  const textures = [];
  const materials = {};
  const trackTex = (t) => {
    if (t) textures.push(t);
    return t;
  };

  const blueBrick = buildRubbedBlueBrickTextures(THREE, renderer);
  trackTex(blueBrick.map);
  trackTex(blueBrick.bump);

  const oyster = buildOysterShellWallTextures(THREE, renderer);
  trackTex(oyster.map);
  trackTex(oyster.bump);

  const granite = buildCantoneseGraniteTextures(THREE, renderer, { repeat: [4, 4] });
  trackTex(granite.map);
  trackTex(granite.bump);

  const fineGranite = buildCantoneseGraniteTextures(THREE, renderer, { repeat: [2, 2] });
  trackTex(fineGranite.map);
  trackTex(fineGranite.bump);

  const roofTile = buildLingnanRoofTileTextures(THREE, renderer);
  trackTex(roofTile.map);
  trackTex(roofTile.bump);

  const brickCarving = buildBrickCarvingReliefTextures(THREE, renderer);
  trackTex(brickCarving.map);
  trackTex(brickCarving.bump);

  const manchurian = buildManchurianWindowTextures(THREE, renderer);
  trackTex(manchurian.map);
  trackTex(manchurian.emissive);

  const doorGodMap = trackTex(buildDoorGodGateTexture(THREE, renderer));
  const gildedCutoutMap = trackTex(buildGildedWoodCutoutTexture(THREE, renderer));
  const castIronCutoutMap = trackTex(buildCastIronFloralCutoutTexture(THREE, renderer));
  const shiwanFriezeMap = trackTex(buildShiwanCeramicFriezeCutoutTexture(THREE, renderer));
  const limeScrollMap = trackTex(buildLimeSculptureScrollTexture(THREE, renderer));
  const porcelainVatMap = trackTex(buildPorcelainVatTexture(THREE, renderer));
  const bark = buildBanyanBarkTextures(THREE, renderer);
  trackTex(bark.map);
  trackTex(bark.bump);

  const banyanSprayMap = trackTex(buildBotanicalSprayTexture(THREE, renderer, { withWhiteBlossoms: false }));
  const magnoliaSprayMap = trackTex(buildBotanicalSprayTexture(THREE, renderer, { withWhiteBlossoms: true }));
  const bambooSprayMap = trackTex(buildBambooLeafSprayTexture(THREE, renderer));

  const plaqueShuyuanMap = trackTex(buildCeremonialPlaqueTexture(THREE, renderer, '陈 氏 书 院'));
  const plaqueJuxianMap = trackTex(buildCeremonialPlaqueTexture(THREE, renderer, '聚 贤 堂'));
  const plaqueChongdeMap = trackTex(buildCeremonialPlaqueTexture(THREE, renderer, '崇 德 堂'));
  const plaqueQingyunMap = trackTex(
    buildCeremonialPlaqueTexture(THREE, renderer, '青 云 巷', {
      bgHex: '#dcd7cc',
      borderHex: '#596268',
      textHex: '#252a2e',
    })
  );

  // 1. Structural & Masonry Materials
  materials.rubbedBlueBrick = new THREE.MeshStandardMaterial({
    map: blueBrick.map,
    bumpMap: blueBrick.bump,
    bumpScale: 0.045,
    roughness: 0.72,
    metalness: 0.05,
  });

  materials.xiguanBrick = new THREE.MeshStandardMaterial({
    map: blueBrick.map,
    bumpMap: blueBrick.bump,
    bumpScale: 0.038,
    color: 0xbac2c6,
    roughness: 0.78,
    metalness: 0.04,
  });

  materials.oysterShellWall = new THREE.MeshStandardMaterial({
    map: oyster.map,
    bumpMap: oyster.bump,
    bumpScale: 0.11,
    roughness: 0.64,
    metalness: 0.06,
  });

  materials.cantoneseGranite = new THREE.MeshStandardMaterial({
    map: granite.map,
    bumpMap: granite.bump,
    bumpScale: 0.035,
    roughness: 0.70,
    metalness: 0.05,
  });

  materials.carvedGranite = new THREE.MeshStandardMaterial({
    map: fineGranite.map,
    bumpMap: fineGranite.bump,
    bumpScale: 0.052,
    color: 0xd8d4cb,
    roughness: 0.58,
    metalness: 0.06,
  });

  materials.courtyardPaving = new THREE.MeshStandardMaterial({
    map: granite.map,
    bumpMap: granite.bump,
    bumpScale: 0.028,
    color: 0xbcb8af,
    roughness: 0.78,
    metalness: 0.04,
  });

  materials.lingnanRoofTile = new THREE.MeshStandardMaterial({
    map: roofTile.map,
    bumpMap: roofTile.bump,
    bumpScale: 0.075,
    roughness: 0.58,
    metalness: 0.10,
    side: THREE.DoubleSide,
  });

  materials.darkTileRidge = new THREE.MeshStandardMaterial({
    color: 0x2b3238,
    roughness: 0.52,
    metalness: 0.12,
  });

  materials.brickCarving = new THREE.MeshStandardMaterial({
    map: brickCarving.map,
    bumpMap: brickCarving.bump,
    bumpScale: 0.11,
    roughness: 0.62,
    metalness: 0.08,
  });

  materials.whiteLimeTrim = new THREE.MeshStandardMaterial({
    color: 0xf1eee5,
    roughness: 0.52,
    metalness: 0.03,
  });

  materials.limeSculpture = new THREE.MeshStandardMaterial({
    map: limeScrollMap,
    roughness: 0.44,
    metalness: 0.08,
  });

  // 2. Timber, Rosewood, Lacquer & Seven-Craft Materials
  materials.rosewoodTimber = new THREE.MeshStandardMaterial({
    color: 0x3b1f17,
    roughness: 0.38,
    metalness: 0.10,
  });

  materials.ironwoodMast = new THREE.MeshStandardMaterial({
    color: 0x4b2a1e,
    roughness: 0.44,
    metalness: 0.09,
  });

  materials.tanglongLog = new THREE.MeshStandardMaterial({
    color: 0x613624,
    roughness: 0.34,
    metalness: 0.12,
  });

  materials.doorGodGate = new THREE.MeshStandardMaterial({
    map: doorGodMap,
    roughness: 0.32,
    metalness: 0.14,
  });

  materials.manchurianWindow = new THREE.MeshStandardMaterial({
    map: manchurian.map,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: manchurian.emissive,
    emissiveIntensity: 0.36,
    roughness: 0.14,
    metalness: 0.16,
  });

  materials.gildedWoodCutout = new THREE.MeshStandardMaterial({
    map: gildedCutoutMap,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.24,
    metalness: 0.78,
  });

  materials.gildedLacquer = new THREE.MeshStandardMaterial({
    color: 0xe6b548,
    roughness: 0.20,
    metalness: 0.86,
  });

  materials.vermilionLacquer = new THREE.MeshStandardMaterial({
    color: 0x922019,
    roughness: 0.34,
    metalness: 0.12,
  });

  materials.castIronCutout = new THREE.MeshStandardMaterial({
    map: castIronCutoutMap,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.42,
    metalness: 0.80,
  });

  materials.castIronDark = new THREE.MeshStandardMaterial({
    color: 0x282d33,
    roughness: 0.40,
    metalness: 0.82,
  });

  // 3. Shiwan Glazed Ceramic Palette (`石湾陶塑琉璃高光釉色`)
  materials.shiwanFriezeCutout = new THREE.MeshStandardMaterial({
    map: shiwanFriezeMap,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.20,
    metalness: 0.18,
  });

  materials.glazedEmerald = new THREE.MeshStandardMaterial({
    color: 0x1a865c,
    roughness: 0.15,
    metalness: 0.18,
  });

  materials.glazedAmber = new THREE.MeshStandardMaterial({
    color: 0xeaa426,
    roughness: 0.17,
    metalness: 0.24,
  });

  materials.glazedCobalt = new THREE.MeshStandardMaterial({
    color: 0x1f55a4,
    roughness: 0.17,
    metalness: 0.20,
  });

  materials.glazedRuby = new THREE.MeshStandardMaterial({
    color: 0xc82c22,
    roughness: 0.18,
    metalness: 0.18,
  });

  materials.ceramicIvory = new THREE.MeshStandardMaterial({
    color: 0xf4ead6,
    roughness: 0.22,
    metalness: 0.08,
  });

  materials.porcelainVat = new THREE.MeshStandardMaterial({
    map: porcelainVatMap,
    roughness: 0.14,
    metalness: 0.15,
  });

  // 4. Ceremonial Plaques
  materials.plaqueShuyuan = new THREE.MeshStandardMaterial({
    map: plaqueShuyuanMap,
    roughness: 0.28,
    metalness: 0.38,
  });
  materials.plaqueJuxian = new THREE.MeshStandardMaterial({
    map: plaqueJuxianMap,
    roughness: 0.28,
    metalness: 0.38,
  });
  materials.plaqueChongde = new THREE.MeshStandardMaterial({
    map: plaqueChongdeMap,
    roughness: 0.28,
    metalness: 0.38,
  });
  materials.plaqueQingyun = new THREE.MeshStandardMaterial({
    map: plaqueQingyunMap,
    roughness: 0.50,
    metalness: 0.08,
  });

  // 5. Terrain, Baiyun Mountains, Botanical, Lanterns, Boats & Flowing Lychee Bay Canal Water
  materials.lingnanTerrain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.02,
  });

  materials.distantMountain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
  });

  materials.banyanBark = new THREE.MeshStandardMaterial({
    map: bark.map,
    bumpMap: bark.bump,
    bumpScale: 0.06,
    roughness: 0.84,
    metalness: 0.02,
  });

  materials.banyanCanopy = new THREE.MeshStandardMaterial({
    color: 0x265632,
    roughness: 0.76,
    metalness: 0.02,
  });

  materials.banyanSpray = new THREE.MeshStandardMaterial({
    map: banyanSprayMap,
    alphaTest: 0.40,
    side: THREE.DoubleSide,
    roughness: 0.68,
    metalness: 0.02,
  });

  materials.magnoliaSpray = new THREE.MeshStandardMaterial({
    map: magnoliaSprayMap,
    alphaTest: 0.40,
    side: THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.02,
  });

  materials.bambooCulm = new THREE.MeshStandardMaterial({
    color: 0x4b7940,
    roughness: 0.42,
    metalness: 0.06,
  });

  materials.bambooSpray = new THREE.MeshStandardMaterial({
    map: bambooSprayMap,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.62,
    metalness: 0.03,
  });

  materials.lotusPad = new THREE.MeshStandardMaterial({
    color: 0x316c40,
    roughness: 0.60,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  materials.lotusFlower = new THREE.MeshStandardMaterial({
    color: 0xf5a4b8,
    roughness: 0.46,
    metalness: 0.04,
  });

  materials.egretFeather = new THREE.MeshStandardMaterial({
    color: 0xf7f8f5,
    roughness: 0.50,
    metalness: 0.04,
  });

  materials.koiGold = new THREE.MeshStandardMaterial({
    color: 0xee6922,
    roughness: 0.24,
    metalness: 0.16,
  });

  materials.lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4ae,
    emissive: new THREE.Color(0xff9d3a),
    emissiveIntensity: 0.58,
    roughness: 0.24,
    metalness: 0.10,
  });

  const waterTimeUniform = { value: 0 };
  materials.waterTimeUniform = waterTimeUniform;

  materials.lycheeCanalWater = new THREE.MeshStandardMaterial({
    color: 0x1c5d54,
    roughness: 0.13,
    metalness: 0.74,
  });
  materials.lycheeCanalWater.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = waterTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uWaterTime;
         varying vec3 vCanalWorldPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * vec4(transformed, 1.0);
         float waveA = sin(wp.x * 0.55 + uWaterTime * 1.45) * 0.022;
         float waveB = cos(wp.z * 0.75 - uWaterTime * 1.15) * 0.018;
         transformed.y += waveA + waveB;
         vCanalWorldPos = wp.xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uWaterTime;
         varying vec3 vCanalWorldPos;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float ripple = sin(vCanalWorldPos.x * 2.4 + uWaterTime * 2.1) * cos(vCanalWorldPos.z * 2.9 - uWaterTime * 1.7);
         roughnessFactor = clamp(roughnessFactor + ripple * 0.045, 0.05, 0.26);`
      );
  };

  return {
    materials,
    textures: {
      list: textures,
    },
    dispose() {
      for (const tex of textures) {
        tex?.dispose?.();
      }
      for (const mat of Object.values(materials)) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
    },
  };
}
