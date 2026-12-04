/**
 * Suzhou Classical Garden — Humble Administrator's Garden (`苏州园林 · 拙政园`)
 * (明正德四年 1509 · 粉墙黛瓦 · 叠山理水 · 远香堂 / 小飞虹 / 香洲 / 雪香云蔚亭)
 *
 * High-Detail 100% Procedural Canvas PBR Material & Botanical Cutout Library
 * (Zero External Assets · Zero 404s)
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeColorTex(THREE, canvas, renderer, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (renderer?.capabilities?.getMaxAnisotropy) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTex(THREE, canvas, renderer, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (renderer?.capabilities?.getMaxAnisotropy) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  tex.needsUpdate = true;
  return tex;
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function createSuzhouGardenMaterials(THREE, renderer) {
  const disposables = [];
  const track = (item) => {
    if (item) disposables.push(item);
    return item;
  };

  // =========================================================================
  // 1. Jiangnan Whitewashed Plaster Wall (`江南纸筋灰粉墙 · 黛瓦水墨雨痕与青苔勒脚`)
  // =========================================================================
  const whiteWallCanvas = makeCanvas(512, 512);
  const whiteWallBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = whiteWallCanvas.getContext('2d');
    const bctx = whiteWallBumpCanvas.getContext('2d');
    ctx.fillStyle = '#f1efe9';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#828282';
    bctx.fillRect(0, 0, 512, 512);

    // Subtle hand-troweled lime-plaster clouds (`纸筋灰手工批荡肌理`)
    for (let i = 0; i < 520; i++) {
      const x = hash2(i, 1.3) * 512;
      const y = hash2(i, 4.7) * 512;
      const r = 12 + hash2(i, 8.2) * 38;
      const shade = Math.round(234 + (hash2(i, 2.9) - 0.5) * 16);
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, `rgba(${shade},${shade - 1},${shade - 4},0.24)`);
      grad.addColorStop(1, 'rgba(241,239,233,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const bShade = Math.round(128 + (hash2(i, 5.1) - 0.5) * 32);
      bctx.fillStyle = `rgba(${bShade},${bShade},${bShade},0.22)`;
      bctx.beginPath();
      bctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
      bctx.fill();
    }

    // Jiangnan ink-wash rain streaks under tile coping (`屋檐水墨淋雨痕`)
    const topWash = ctx.createLinearGradient(0, 0, 0, 108);
    topWash.addColorStop(0, 'rgba(72, 78, 76, 0.30)');
    topWash.addColorStop(0.4, 'rgba(116, 122, 118, 0.10)');
    topWash.addColorStop(1, 'rgba(241, 239, 233, 0)');
    ctx.fillStyle = topWash;
    ctx.fillRect(0, 0, 512, 108);

    // Damp Jiangnan plum-rain moss patina at wall foot (`梅雨青苔墙根`)
    const baseDamp = ctx.createLinearGradient(0, 410, 0, 512);
    baseDamp.addColorStop(0, 'rgba(241, 239, 233, 0)');
    baseDamp.addColorStop(0.6, 'rgba(104, 116, 96, 0.15)');
    baseDamp.addColorStop(1, 'rgba(66, 80, 62, 0.34)');
    ctx.fillStyle = baseDamp;
    ctx.fillRect(0, 410, 512, 102);

    for (let s = 0; s < 90; s++) {
      const sx = hash2(s, 11.4) * 512;
      const len = 32 + hash2(s, 15.9) * 145;
      const w = 1.0 + hash2(s, 19.3) * 2.8;
      const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, 'rgba(78, 84, 82, 0.20)');
      g.addColorStop(1, 'rgba(78, 84, 82, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx, 0, w, len);
    }
  }
  const whiteWallTex = track(finalizeColorTex(THREE, whiteWallCanvas, renderer, 2, 1));
  const whiteWallBump = track(finalizeDataTex(THREE, whiteWallBumpCanvas, renderer, 2, 1));
  whiteWallTex.wrapT = THREE.ClampToEdgeWrapping;
  whiteWallBump.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 2. Crisp Suzhou Yin-Yang Small Grey-Black Tiles (`苏式小青瓦 · 蝴蝶瓦阴阳瓦垄`)
  // =========================================================================
  const tileCanvas = makeCanvas(512, 512);
  const tileBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = tileCanvas.getContext('2d');
    const bctx = tileBumpCanvas.getContext('2d');
    ctx.fillStyle = '#252a30';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, 512, 512);

    const cols = 16;
    const colW = 512 / cols;
    const rows = 24;
    const rowH = 512 / rows;

    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      // Concave bottom pan (`仰瓦沟`)
      const panGrad = ctx.createLinearGradient(x, 0, x + colW * 0.58, 0);
      panGrad.addColorStop(0, '#1a1e23');
      panGrad.addColorStop(0.5, '#343b43');
      panGrad.addColorStop(1, '#181c20');
      ctx.fillStyle = panGrad;
      ctx.fillRect(x, 0, colW * 0.58, 512);

      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const jit = (hash2(c, r) - 0.5) * 10;
        ctx.fillStyle = `rgba(${48 + jit}, ${54 + jit}, ${62 + jit}, 0.36)`;
        ctx.fillRect(x + 1, y + 2, colW * 0.56 - 2, rowH - 2.5);
        // Crescent shadow under overlapping tile lip (`瓦口重影`)
        ctx.fillStyle = 'rgba(10, 12, 15, 0.72)';
        ctx.beginPath();
        ctx.arc(x + colW * 0.29, y + rowH * 0.12, colW * 0.28, 0.15, Math.PI - 0.15);
        ctx.stroke();
        bctx.fillStyle = '#222222';
        bctx.fillRect(x, y, colW * 0.58, 2.5);
      }

      // Convex cover ridge (`盖瓦垄`)
      const rx = x + colW * 0.52;
      const rw = colW * 0.50;
      const ridgeGrad = ctx.createLinearGradient(rx, 0, rx + rw, 0);
      ridgeGrad.addColorStop(0, '#161a1f');
      ridgeGrad.addColorStop(0.38, '#505964');
      ridgeGrad.addColorStop(0.62, '#414952');
      ridgeGrad.addColorStop(1, '#14181c');
      ctx.fillStyle = ridgeGrad;
      ctx.fillRect(rx, 0, rw, 512);

      const bGrad = bctx.createLinearGradient(rx, 0, rx + rw, 0);
      bGrad.addColorStop(0, '#444444');
      bGrad.addColorStop(0.5, '#f2f2f2');
      bGrad.addColorStop(1, '#404040');
      bctx.fillStyle = bGrad;
      bctx.fillRect(rx, 0, rw, 512);

      for (let r = 0; r < rows; r++) {
        const y = ((r + 0.5) * rowH) % 512;
        ctx.fillStyle = 'rgba(12, 14, 18, 0.62)';
        ctx.fillRect(rx, y, rw, 2.0);
        bctx.fillStyle = '#686868';
        bctx.fillRect(rx, y, rw, 2.2);
      }
    }
  }
  const roofTileTex = track(finalizeColorTex(THREE, tileCanvas, renderer, 7, 5));
  const roofTileBump = track(finalizeDataTex(THREE, tileBumpCanvas, renderer, 7, 5));

  // =========================================================================
  // 3. Suzhou Imperial Jinzhuan Floor & Huajie Pebble Mosaic (`金砖铺地 & 鹅卵石花街铺地`)
  // =========================================================================
  const brickPaveCanvas = makeCanvas(512, 512);
  const brickPaveBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = brickPaveCanvas.getContext('2d');
    const bctx = brickPaveBumpCanvas.getContext('2d');
    ctx.fillStyle = '#5d6366';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#3c3c3c';
    bctx.fillRect(0, 0, 512, 512);

    const grid = 8;
    const cell = 512 / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const x = c * cell;
        const y = r * cell;
        const n = hash2(r * 3.1, c * 5.7);
        const v = Math.round(106 + (n - 0.5) * 18);
        ctx.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);

        const g = ctx.createRadialGradient(
          x + cell * 0.42,
          y + cell * 0.42,
          2,
          x + cell * 0.5,
          y + cell * 0.5,
          cell * 0.68
        );
        g.addColorStop(0, 'rgba(218, 226, 230, 0.18)');
        g.addColorStop(1, 'rgba(38, 42, 46, 0.16)');
        ctx.fillStyle = g;
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);

        bctx.fillStyle = '#c8c8c8';
        bctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
      }
    }
  }
  const jinzhuanTex = track(finalizeColorTex(THREE, brickPaveCanvas, renderer, 6, 6));
  const jinzhuanBump = track(finalizeDataTex(THREE, brickPaveBumpCanvas, renderer, 6, 6));

  // Dedicated Suzhou Huajie Pebble-and-Tile Mosaic Walkway (`苏式花街铺地 · 冰裂海棠嵌五色卵石`)
  const huajieCanvas = makeCanvas(512, 512);
  const huajieBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = huajieCanvas.getContext('2d');
    const bctx = huajieBumpCanvas.getContext('2d');
    ctx.fillStyle = '#6f6c64';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#484848';
    bctx.fillRect(0, 0, 512, 512);

    // Dense river pebbles background (`细密鹅卵石底`)
    for (let p = 0; p < 3400; p++) {
      const px = hash2(p, 1.9) * 512;
      const py = hash2(p, 4.3) * 512;
      const rx = 2.2 + hash2(p, 7.1) * 3.8;
      const ry = 1.6 + hash2(p, 9.7) * 2.8;
      const rot = hash2(p, 12.5) * Math.PI;
      const tone = hash2(p, 15.1);
      const base =
        tone > 0.78
          ? [186, 180, 168]
          : tone > 0.35
            ? [118, 120, 114]
            : [76, 80, 78];
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      bctx.save();
      bctx.translate(px, py);
      bctx.rotate(rot);
      bctx.fillStyle = '#bcbcbc';
      bctx.beginPath();
      bctx.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
      bctx.fill();
      bctx.restore();
    }

    // Begonia & Cracked-Ice Tile Ribbons (`瓦片海棠花与冰裂纹筋线`)
    ctx.strokeStyle = '#3f4549';
    ctx.lineWidth = 6;
    bctx.strokeStyle = '#eaeaea';
    bctx.lineWidth = 6;

    for (const cx of [128, 384]) {
      for (const cy of [128, 384]) {
        for (const c of [ctx, bctx]) {
          c.beginPath();
          for (let lobe = 0; lobe < 4; lobe++) {
            const a = (lobe * Math.PI) / 2;
            c.arc(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28, 32, a - 1.1, a + 1.1);
          }
          c.closePath();
          c.stroke();
        }
        // Warm broken-brick center rosette
        ctx.fillStyle = 'rgba(154, 112, 88, 0.55)';
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Diagonal cracked-ice tile ribs linking medallions
    const ribs = [
      [0, 0, 128, 128], [512, 0, 384, 128], [0, 512, 128, 384], [512, 512, 384, 384],
      [188, 128, 324, 128], [188, 384, 324, 384], [128, 188, 128, 324], [384, 188, 384, 324],
      [256, 0, 256, 512], [0, 256, 512, 256],
    ];
    for (const [x0, y0, x1, y1] of ribs) {
      for (const c of [ctx, bctx]) {
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
      }
    }
  }
  const huajieTex = track(finalizeColorTex(THREE, huajieCanvas, renderer, 2, 8));
  const huajieBump = track(finalizeDataTex(THREE, huajieBumpCanvas, renderer, 2, 8));

  // Mossy Jiangnan Garden Turf & Cracked Stone Ground (`苔痕青草园地肌理`)
  const gardenGroundCanvas = makeCanvas(512, 512);
  const gardenGroundBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = gardenGroundCanvas.getContext('2d');
    const bctx = gardenGroundBumpCanvas.getContext('2d');
    ctx.fillStyle = '#586650';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#787878';
    bctx.fillRect(0, 0, 512, 512);

    // Organic mossy patches & warm garden loam (`江南青苔草坪与山石碎砾`)
    for (let i = 0; i < 620; i++) {
      const x = hash2(i, 2.3) * 512;
      const y = hash2(i, 6.7) * 512;
      const r = 14 + hash2(i, 9.1) * 44;
      const isMoss = hash2(i, 4.5) > 0.36;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      if (isMoss) {
        grad.addColorStop(0, 'rgba(72, 96, 62, 0.36)');
        grad.addColorStop(1, 'rgba(88, 102, 80, 0)');
      } else {
        grad.addColorStop(0, 'rgba(116, 114, 98, 0.30)');
        grad.addColorStop(1, 'rgba(88, 102, 80, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let k = 0; k < 2200; k++) {
      const px = hash2(k, 3.3) * 512;
      const py = hash2(k, 7.9) * 512;
      const r = 1.0 + hash2(k, 11.1) * 2.2;
      ctx.fillStyle = hash2(k, 5.5) > 0.45 ? 'rgba(138,146,126,0.26)' : 'rgba(46,62,40,0.32)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = hash2(k, 5.5) > 0.5 ? '#a8a8a8' : '#585858';
      bctx.fillRect(px, py, 2.2, 2.2);
    }
  }
  const gardenGroundTex = track(finalizeColorTex(THREE, gardenGroundCanvas, renderer, 16, 16));
  const gardenGroundBump = track(finalizeDataTex(THREE, gardenGroundBumpCanvas, renderer, 16, 16));

  // =========================================================================
  // 4. Porous Taihu Limestone & Chiselled Bluestone (`瘦皱漏透太湖石 & 錾道青石`)
  // =========================================================================
  const taihuCanvas = makeCanvas(512, 512);
  const taihuBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = taihuCanvas.getContext('2d');
    const bctx = taihuBumpCanvas.getContext('2d');
    ctx.fillStyle = '#a4aaa2';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#949494';
    bctx.fillRect(0, 0, 512, 512);

    // Deep karst solution cavities, swirling flutes & pale limestone highlights (`涡洞弹子窝与瘦皱石骨`)
    for (let i = 0; i < 340; i++) {
      const cx = hash2(i, 2.1) * 512;
      const cy = hash2(i, 6.4) * 512;
      const rx = 6 + hash2(i, 9.7) * 26;
      const ry = 5 + hash2(i, 13.2) * 18;
      const rot = hash2(i, 17.5) * Math.PI;
      const isPit = hash2(i, 21.8) > 0.38;

      for (const ox of [-512, 0, 512]) {
        ctx.save();
        ctx.translate(cx + ox, cy);
        ctx.rotate(rot);
        const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ry));
        if (isPit) {
          grad.addColorStop(0, 'rgba(28, 34, 32, 0.78)');
          grad.addColorStop(0.55, 'rgba(68, 74, 70, 0.42)');
          grad.addColorStop(0.85, 'rgba(196, 200, 194, 0.22)');
          grad.addColorStop(1, 'rgba(164, 170, 162, 0)');
        } else {
          grad.addColorStop(0, 'rgba(224, 228, 220, 0.56)');
          grad.addColorStop(1, 'rgba(164, 170, 162, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        bctx.save();
        bctx.translate(cx + ox, cy);
        bctx.rotate(rot);
        const bg = bctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ry));
        bg.addColorStop(0, isPit ? 'rgba(10,10,10,0.90)' : 'rgba(248,248,248,0.75)');
        bg.addColorStop(1, 'rgba(148,148,148,0)');
        bctx.fillStyle = bg;
        bctx.beginPath();
        bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }
    }
  }
  const taihuTex = track(finalizeColorTex(THREE, taihuCanvas, renderer, 2, 2));
  const taihuBump = track(finalizeDataTex(THREE, taihuBumpCanvas, renderer, 2, 2));

  // Chiselled Suzhou Bluestone (`苏州金山青石条纹与錾道肌理`)
  const bluestoneCanvas = makeCanvas(512, 512);
  const bluestoneBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = bluestoneCanvas.getContext('2d');
    const bctx = bluestoneBumpCanvas.getContext('2d');
    ctx.fillStyle = '#7f8784';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 512, 512);

    // Ashlar block courses & chisel marks
    const rows = 6;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = 'rgba(38, 42, 40, 0.55)';
      ctx.fillRect(0, y, 512, 2.5);
      bctx.fillStyle = '#303030';
      bctx.fillRect(0, y, 512, 3);
      const cols = 3;
      const off = (r % 2) * 85;
      for (let c = 0; c < cols; c++) {
        const x = (c * (512 / cols) + off) % 512;
        ctx.fillRect(x, y, 2.2, rh);
        bctx.fillRect(x, y, 2.5, rh);
      }
    }
    for (let i = 0; i < 900; i++) {
      const x = hash2(i, 3.1) * 512;
      const y = hash2(i, 8.7) * 512;
      ctx.fillStyle = hash2(i, 5.2) > 0.5 ? 'rgba(168,176,172,0.18)' : 'rgba(52,58,56,0.20)';
      ctx.fillRect(x, y, 8 + hash2(i, 1.4) * 14, 1.8);
      bctx.fillStyle = hash2(i, 5.2) > 0.5 ? '#b4b4b4' : '#5e5e5e';
      bctx.fillRect(x, y, 10, 2);
    }
  }
  const bluestoneTex = track(finalizeColorTex(THREE, bluestoneCanvas, renderer, 3, 2));
  const bluestoneBump = track(finalizeDataTex(THREE, bluestoneBumpCanvas, renderer, 3, 2));

  // Natural Stratified Shoreline Boulder Stone (`天然青石叠石驳岸肌理 · 无砖缝网格`)
  const naturalStoneCanvas = makeCanvas(512, 512);
  const naturalStoneBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = naturalStoneCanvas.getContext('2d');
    const bctx = naturalStoneBumpCanvas.getContext('2d');
    ctx.fillStyle = '#68706c';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    // Organic weathered mineral patches & damp shoreline moss (`水际青苔与风化岩斑`)
    for (let i = 0; i < 420; i++) {
      const cx = hash2(i, 1.9) * 512;
      const cy = hash2(i, 5.3) * 512;
      const rx = 10 + hash2(i, 8.7) * 36;
      const ry = 6 + hash2(i, 11.4) * 22;
      const rot = hash2(i, 14.2) * Math.PI;
      const tone = hash2(i, 17.8);
      for (const ox of [-512, 0, 512]) {
        ctx.save();
        ctx.translate(cx + ox, cy);
        ctx.rotate(rot);
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ry));
        if (tone < 0.28) {
          g.addColorStop(0, 'rgba(44, 62, 44, 0.52)');
          g.addColorStop(1, 'rgba(104, 112, 108, 0)');
        } else if (tone < 0.68) {
          g.addColorStop(0, 'rgba(52, 58, 56, 0.48)');
          g.addColorStop(1, 'rgba(104, 112, 108, 0)');
        } else {
          g.addColorStop(0, 'rgba(154, 162, 156, 0.38)');
          g.addColorStop(1, 'rgba(104, 112, 108, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        bctx.save();
        bctx.translate(cx + ox, cy);
        bctx.rotate(rot);
        const bg = bctx.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ry));
        bg.addColorStop(0, tone < 0.6 ? 'rgba(28,28,28,0.68)' : 'rgba(224,224,224,0.62)');
        bg.addColorStop(1, 'rgba(128,128,128,0)');
        bctx.fillStyle = bg;
        ctx.beginPath();
        bctx.beginPath();
        bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }
    }

    // Natural wavy sedimentary cleft veins (`自然劈裂石纹`)
    for (let f = 0; f < 42; f++) {
      let fx = hash2(f, 21.1) * 512;
      let fy = hash2(f, 24.7) * 512;
      ctx.strokeStyle = 'rgba(30, 36, 34, 0.46)';
      ctx.lineWidth = 1.2 + hash2(f, 28.3) * 1.8;
      bctx.strokeStyle = 'rgba(24, 24, 24, 0.72)';
      bctx.lineWidth = 2.0;
      ctx.beginPath();
      bctx.beginPath();
      ctx.moveTo(fx, fy);
      bctx.moveTo(fx, fy);
      for (let s = 1; s <= 7; s++) {
        fx += 14 + hash2(f * 13 + s, 3.1) * 24;
        fy += (hash2(f * 13 + s, 7.9) - 0.5) * 18;
        ctx.lineTo(fx, fy);
        bctx.lineTo(fx, fy);
      }
      ctx.stroke();
      bctx.stroke();
    }
  }
  const naturalStoneTex = track(finalizeColorTex(THREE, naturalStoneCanvas, renderer, 2, 2));
  const naturalStoneBump = track(finalizeDataTex(THREE, naturalStoneBumpCanvas, renderer, 2, 2));

  // =========================================================================
  // 5. Chestnut Lacquer Timber & High-Detail Suzhou Lattice Doors (`栗壳广漆 & 冰裂步步锦长窗`)
  // =========================================================================
  const woodCanvas = makeCanvas(256, 512);
  {
    const ctx = woodCanvas.getContext('2d');
    ctx.fillStyle = '#4a2d1f';
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 240; i++) {
      const x = hash2(i, 1.7) * 256;
      const w = 0.8 + hash2(i, 3.9) * 2.8;
      ctx.fillStyle = hash2(i, 6.1) > 0.5 ? 'rgba(98, 62, 40, 0.30)' : 'rgba(28, 15, 10, 0.32)';
      ctx.fillRect(x, 0, w, 512);
    }
  }
  const chestnutWoodTex = track(finalizeColorTex(THREE, woodCanvas, renderer, 1, 2));

  // High-DPI Suzhou `落地长窗` (`512 × 1024`: 步步锦海棠花心 + 浮雕绦环板 + 回纹裙板)
  const latticeWinCanvas = makeCanvas(512, 1024);
  const latticeWinBumpCanvas = makeCanvas(512, 1024);
  const latticeWinEmissiveCanvas = makeCanvas(512, 1024);
  {
    const ctx = latticeWinCanvas.getContext('2d');
    const bctx = latticeWinBumpCanvas.getContext('2d');
    const ectx = latticeWinEmissiveCanvas.getContext('2d');

    ctx.fillStyle = '#44281a';
    ctx.fillRect(0, 0, 512, 1024);
    bctx.fillStyle = '#c8c8c8';
    bctx.fillRect(0, 0, 512, 1024);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 512, 1024);

    // Warm translucent Xuan rice paper (`素白蝉翼宣纸透暖光`: y = 38..680)
    const paperGrad = ctx.createLinearGradient(0, 38, 0, 680);
    paperGrad.addColorStop(0, '#e3dac8');
    paperGrad.addColorStop(0.5, '#f2ead8');
    paperGrad.addColorStop(1, '#ddd2be');
    ctx.fillStyle = paperGrad;
    ctx.fillRect(38, 38, 436, 642);

    bctx.fillStyle = '#525252';
    bctx.fillRect(38, 38, 436, 642);

    const glowGrad = ectx.createRadialGradient(256, 360, 24, 256, 360, 360);
    glowGrad.addColorStop(0, '#ffd894');
    glowGrad.addColorStop(0.62, '#efa44c');
    glowGrad.addColorStop(1, '#8c511c');
    ectx.fillStyle = glowGrad;
    ectx.fillRect(38, 38, 436, 642);

    // Intricate `步步锦 + 海棠开光` lattice muntins (`精细苏式花格棂条`)
    const drawMuntins = (c, color, lw) => {
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.strokeRect(38, 38, 436, 642);
      // Outer step-by-step brocade grid
      for (const vx of [112, 184, 328, 400]) {
        c.beginPath();
        c.moveTo(vx, 38);
        c.lineTo(vx, 680);
        c.stroke();
      }
      for (const hy of [128, 218, 498, 588]) {
        c.beginPath();
        c.moveTo(38, hy);
        c.lineTo(474, hy);
        c.stroke();
      }
      // Central Begonia scholar medallion (`中央海棠开光与十字如意纹`)
      c.fillStyle = c === ctx ? '#f5efe0' : c === ectx ? '#ffe0a3' : '#585858';
      c.fillRect(148, 250, 216, 216);
      c.strokeRect(148, 250, 216, 216);
      c.beginPath();
      c.arc(256, 358, 76, 0, Math.PI * 2);
      c.stroke();
      c.strokeRect(204, 306, 104, 104);
      // Corner ice-ray diagonals
      const diags = [
        [38, 38, 112, 128], [474, 38, 400, 128],
        [38, 680, 112, 588], [474, 680, 400, 588],
      ];
      for (const [x0, y0, x1, y1] of diags) {
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
      }
    };
    drawMuntins(ctx, '#3f2417', 9);
    drawMuntins(bctx, '#e4e4e4', 10);
    drawMuntins(ectx, '#000000', 11);

    // Carved Waist Panel (`绦环板`: y = 704..784) & Skirt Panel (`裙板浮雕拐子纹`: y = 808..986)
    ctx.fillStyle = '#533222';
    ctx.fillRect(42, 704, 428, 80);
    ctx.fillRect(42, 808, 428, 178);
    ctx.strokeStyle = '#784c34';
    ctx.lineWidth = 6;
    ctx.strokeRect(46, 708, 420, 72);
    ctx.strokeRect(68, 724, 376, 40);
    ctx.strokeRect(46, 812, 420, 170);
    ctx.strokeRect(74, 838, 364, 118);
    ctx.strokeRect(136, 868, 240, 58);

    bctx.strokeStyle = '#ffffff';
    bctx.lineWidth = 7;
    bctx.strokeRect(46, 708, 420, 72);
    bctx.strokeRect(46, 812, 420, 170);
    bctx.strokeRect(74, 838, 364, 118);
  }
  const latticeWinTex = track(finalizeColorTex(THREE, latticeWinCanvas, renderer, 1, 1));
  const latticeWinBump = track(finalizeDataTex(THREE, latticeWinBumpCanvas, renderer, 1, 1));
  const latticeWinEmissiveTex = track(finalizeColorTex(THREE, latticeWinEmissiveCanvas, renderer, 1, 1));

  // =========================================================================
  // 6. Botanical Cutout & Leaf Vein Textures (`垂柳绿丝绦 · 翠竹叶簇 · 放射脉荷叶 · 青花瓷`)
  // =========================================================================

  // A1. Feathery Weeping Willow Frond Curtain (`万条垂下绿丝绦 · 镂空垂柳枝叶幕`)
  const willowCurtainCanvas = makeCanvas(512, 512);
  {
    const ctx = willowCurtainCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    const nTwigs = 24;
    for (let t = 0; t < nTwigs; t++) {
      const startX = 18 + (t / (nTwigs - 1)) * 476 + (hash2(t, 1.3) - 0.5) * 14;
      const sway = (hash2(t, 3.7) - 0.5) * 42;
      const endY = 395 + hash2(t, 5.9) * 110;

      ctx.strokeStyle = '#48592d';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.quadraticCurveTo(startX + sway * 0.5, endY * 0.5, startX + sway, endY);
      ctx.stroke();

      const nLeaves = 26;
      for (let l = 0; l < nLeaves; l++) {
        const u = (l + 0.35) / nLeaves;
        const lx = startX + sway * (0.5 * 2 * u * (1 - u) + u * u);
        const ly = u * endY;
        for (const side of [-1, 1]) {
          if (hash2(t * 31 + l, side + 5) < 0.14) continue;
          const ang = Math.PI * 0.5 + side * (0.34 + hash2(t, l) * 0.30);
          const leafLen = 20 + (1 - Math.abs(u - 0.42)) * 15;
          const shade = hash2(l, t * 3 + side);
          const rVal = Math.round(44 + shade * 38);
          const gVal = Math.round(78 + shade * 54);
          const bVal = Math.round(34 + shade * 26);
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(ang);
          ctx.fillStyle = `rgb(${rVal}, ${gVal}, ${bVal})`;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(leafLen * 0.45, -3.5, leafLen, 0);
          ctx.quadraticCurveTo(leafLen * 0.45, 3.5, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }
  const willowCurtainTex = track(finalizeColorTex(THREE, willowCurtainCanvas, renderer, 1, 1));
  willowCurtainTex.wrapS = THREE.ClampToEdgeWrapping;
  willowCurtainTex.wrapT = THREE.ClampToEdgeWrapping;

  // A2. Feathery Willow Crown Leaf-Cluster (`垂柳树冠镂空浓荫枝叶簇 · 告别圆球团块`)
  const willowCrownCanvas = makeCanvas(512, 512);
  {
    const ctx = willowCrownCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    for (let b = 0; b < 18; b++) {
      const a = -Math.PI + (b / 17) * Math.PI * 2;
      const len = 155 + hash2(b, 2.7) * 75;
      const ex = 256 + Math.cos(a) * len;
      const ey = 266 + Math.sin(a) * len * 0.88;
      ctx.strokeStyle = 'rgba(66, 78, 42, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(256, 266);
      ctx.quadraticCurveTo(256 + Math.cos(a) * len * 0.52, 266 + Math.sin(a) * len * 0.35 - 18, ex, ey);
      ctx.stroke();
    }

    for (let i = 0; i < 260; i++) {
      const layer = i / 260;
      const rad = Math.pow(hash2(i, 4.1), 0.62) * 218;
      const ang = hash2(i, 7.3) * Math.PI * 2;
      const lx = 256 + Math.cos(ang) * rad;
      const ly = 256 + Math.sin(ang) * rad * 0.88;
      const leafRot = ang + (hash2(i, 9.9) - 0.5) * 1.15 + 0.55;
      const leafLen = 28 + hash2(i, 12.4) * 22;
      const leafW = 4.4 + hash2(i, 15.1) * 2.4;

      const rVal = Math.round(38 + layer * 44);
      const gVal = Math.round(68 + layer * 62);
      const bVal = Math.round(30 + layer * 28);

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(leafRot);
      ctx.fillStyle = `rgb(${rVal}, ${gVal}, ${bVal})`;
      ctx.beginPath();
      ctx.moveTo(-leafLen * 0.25, 0);
      ctx.quadraticCurveTo(leafLen * 0.28, -leafW, leafLen * 0.75, 0);
      ctx.quadraticCurveTo(leafLen * 0.28, leafW, -leafLen * 0.25, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  const willowCrownTex = track(finalizeColorTex(THREE, willowCrownCanvas, renderer, 1, 1));
  willowCrownTex.wrapS = THREE.ClampToEdgeWrapping;
  willowCrownTex.wrapT = THREE.ClampToEdgeWrapping;

  // B. Feathered Bamboo Leaf Spray (`潇湘翠竹叶簇`)
  const bambooSprayCanvas = makeCanvas(256, 256);
  {
    const ctx = bambooSprayCanvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    const clusters = [
      { cx: 128, cy: 52, rot: 0 },
      { cx: 74, cy: 112, rot: -0.55 },
      { cx: 182, cy: 112, rot: 0.55 },
      { cx: 96, cy: 176, rot: -0.35 },
      { cx: 160, cy: 176, rot: 0.35 },
    ];
    clusters.forEach((cl, ci) => {
      ctx.save();
      ctx.translate(cl.cx, cl.cy);
      ctx.rotate(cl.rot);
      for (let b = -2; b <= 2; b++) {
        const a = Math.PI * 0.5 + b * 0.34;
        const len = 54 - Math.abs(b) * 6;
        const g = 104 + ((ci * 13 + b * 7) & 31);
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = `rgb(${Math.round(g * 0.58)}, ${g}, ${Math.round(g * 0.42)})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -7.5, len, 0);
        ctx.quadraticCurveTo(len * 0.45, 7.5, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    });
  }
  const bambooSprayTex = track(finalizeColorTex(THREE, bambooSprayCanvas, renderer, 1, 1));
  bambooSprayTex.wrapS = THREE.ClampToEdgeWrapping;
  bambooSprayTex.wrapT = THREE.ClampToEdgeWrapping;

  // B2. 5-Lobed Palmate Crimson Japanese Maple Spray (`鸡爪槭五裂红枫镂空枝叶簇`)
  const mapleClusterCanvas = makeCanvas(512, 512);
  {
    const ctx = mapleClusterCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    for (let b = 0; b < 14; b++) {
      const a = (b / 14) * Math.PI * 2 + 0.2;
      const len = 145 + hash2(b, 3.3) * 65;
      ctx.strokeStyle = '#3d261e';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(256, 264);
      ctx.quadraticCurveTo(
        256 + Math.cos(a + 0.18) * len * 0.55,
        264 + Math.sin(a + 0.18) * len * 0.45,
        256 + Math.cos(a) * len,
        264 + Math.sin(a) * len * 0.82
      );
      ctx.stroke();
    }

    const drawPalmateMapleLeaf = (cx, cy, size, rot, fillStyle, veinStyle) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.18);
      const lobes = [
        { ang: -2.25, r: 0.56 },
        { ang: -1.48, r: 0.86 },
        { ang: -0.72, r: 1.02 },
        { ang: 0.0, r: 1.15 },
        { ang: 0.72, r: 1.02 },
        { ang: 1.48, r: 0.86 },
        { ang: 2.25, r: 0.56 },
      ];
      lobes.forEach((lb, idx) => {
        const tipX = Math.sin(lb.ang) * size * lb.r;
        const tipY = -Math.cos(lb.ang) * size * lb.r;
        if (idx === 0) {
          ctx.lineTo(tipX * 0.45, tipY * 0.45);
        }
        ctx.lineTo(tipX, tipY);
        if (idx < lobes.length - 1) {
          const next = lobes[idx + 1];
          const cleftAng = (lb.ang + next.ang) * 0.5;
          const cleftR = size * 0.34;
          ctx.lineTo(Math.sin(cleftAng) * cleftR, -Math.cos(cleftAng) * cleftR);
        }
      });
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = veinStyle;
      ctx.lineWidth = 1.1;
      for (const lb of lobes) {
        ctx.beginPath();
        ctx.moveTo(0, size * 0.08);
        ctx.lineTo(Math.sin(lb.ang) * size * lb.r * 0.78, -Math.cos(lb.ang) * size * lb.r * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    };

    for (let i = 0; i < 145; i++) {
      const layer = i / 145;
      const rad = Math.pow(hash2(i, 5.1), 0.62) * 202;
      const ang = hash2(i, 8.7) * Math.PI * 2;
      const lx = 256 + Math.cos(ang) * rad;
      const ly = 256 + Math.sin(ang) * rad * 0.84;
      const sz = 24 + hash2(i, 11.3) * 18;
      const rot = (hash2(i, 14.9) - 0.5) * Math.PI * 2;

      const rVal = Math.round(78 + layer * 108 + (hash2(i, 2.1) - 0.5) * 18);
      const gVal = Math.round(16 + layer * 30 + (hash2(i, 3.7) - 0.5) * 8);
      const bVal = Math.round(12 + layer * 16);
      drawPalmateMapleLeaf(
        lx,
        ly,
        sz,
        rot,
        `rgb(${rVal}, ${gVal}, ${bVal})`,
        `rgba(${Math.max(30, rVal - 38)}, ${Math.max(6, gVal - 10)}, 8, 0.45)`
      );
    }
  }
  const mapleClusterTex = track(finalizeColorTex(THREE, mapleClusterCanvas, renderer, 1, 1));
  mapleClusterTex.wrapS = THREE.ClampToEdgeWrapping;
  mapleClusterTex.wrapT = THREE.ClampToEdgeWrapping;

  // B3. Scholar Black-Pine Needle Fan Cluster (`太湖石迎客黑松 · 镂空松针簇`)
  const pineClusterCanvas = makeCanvas(256, 256);
  {
    const ctx = pineClusterCanvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    const rosettes = [
      [128, 128, 66], [72, 134, 56], [184, 134, 56],
      [98, 86, 54], [158, 86, 54], [96, 174, 50], [160, 174, 50],
    ];
    rosettes.forEach(([cx, cy, rad], ri) => {
      for (let n = 0; n < 38; n++) {
        const a = (n / 38) * Math.PI * 2 + hash2(ri, n) * 0.14;
        const nl = rad * (0.68 + hash2(n, ri + 4) * 0.36);
        const shade = (n % 5) / 5;
        const rC = Math.round(24 + shade * 24);
        const gC = Math.round(52 + shade * 38);
        const bC = Math.round(30 + shade * 20);
        ctx.strokeStyle = `rgb(${rC}, ${gC}, ${bC})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * nl, cy + Math.sin(a) * nl * 0.85);
        ctx.stroke();
      }
      ctx.fillStyle = '#3b2b20';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const pineClusterTex = track(finalizeColorTex(THREE, pineClusterCanvas, renderer, 1, 1));
  pineClusterTex.wrapS = THREE.ClampToEdgeWrapping;
  pineClusterTex.wrapT = THREE.ClampToEdgeWrapping;

  // C. Botanical Notched Velvety Lotus Pad (`圆盘缺口深碧荷叶 · 细腻分叉叶脉`)
  const lotusPadCanvas = makeCanvas(512, 512);
  {
    const ctx = lotusPadCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    ctx.save();
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const angDist = Math.min(a, Math.PI * 2 - a);
      const notch = angDist < 0.22 ? 1.0 - 0.24 * Math.cos((angDist / 0.22) * Math.PI * 0.5) : 1.0;
      const scallop = 1.0 + 0.022 * Math.sin(a * 17) + 0.014 * Math.cos(a * 9);
      const r = 240 * notch * scallop;
      const px = 256 + Math.cos(a) * r;
      const py = 256 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.clip();

    const g = ctx.createRadialGradient(256, 256, 8, 256, 256, 246);
    g.addColorStop(0, '#355f38');
    g.addColorStop(0.22, '#2b5431');
    g.addColorStop(0.68, '#23492a');
    g.addColorStop(0.92, '#1d3e24');
    g.addColorStop(1, '#2a4d2c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    for (let m = 0; m < 48; m++) {
      const mx = 60 + hash2(m, 2.3) * 392;
      const my = 60 + hash2(m, 6.1) * 392;
      const mr = 24 + hash2(m, 9.4) * 52;
      const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
      mg.addColorStop(0, m % 2 === 0 ? 'rgba(64, 108, 62, 0.16)' : 'rgba(20, 44, 24, 0.16)');
      mg.addColorStop(1, 'rgba(35, 73, 42, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    const nVeins = 19;
    for (let v = 0; v < nVeins; v++) {
      const baseA = (v / nVeins) * Math.PI * 2 + 0.16;
      const bend = (hash2(v, 4.4) - 0.5) * 0.12;
      const midR = 148;
      const endR = 228;
      const mx = 256 + Math.cos(baseA + bend * 0.5) * midR;
      const my = 256 + Math.sin(baseA + bend * 0.5) * midR;
      const ex = 256 + Math.cos(baseA + bend) * endR;
      const ey = 256 + Math.sin(baseA + bend) * endR;

      ctx.strokeStyle = 'rgba(86, 128, 78, 0.30)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      for (const s of [-1, 1]) {
        const fx = 256 + Math.cos(baseA + bend + s * 0.085) * 234;
        const fy = 256 + Math.sin(baseA + bend + s * 0.085) * 234;
        ctx.strokeStyle = 'rgba(82, 122, 74, 0.22)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(fx, fy);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(116, 142, 88, 0.65)';
    ctx.beginPath();
    ctx.arc(256, 256, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
  const lotusPadTex = track(finalizeColorTex(THREE, lotusPadCanvas, renderer, 1, 1));
  lotusPadTex.wrapS = THREE.ClampToEdgeWrapping;
  lotusPadTex.wrapT = THREE.ClampToEdgeWrapping;

  // D. Ming Blue-and-White Porcelain (`明青花缠枝莲瓷缸与花瓶`)
  const porcelainCanvas = makeCanvas(256, 256);
  {
    const ctx = porcelainCanvas.getContext('2d');
    ctx.fillStyle = '#eef2f5';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#254d8a';
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 18, 256, 14);
    ctx.strokeRect(0, 222, 256, 16);
    for (let i = 0; i < 6; i++) {
      const cx = (i + 0.5) * (256 / 6);
      ctx.beginPath();
      ctx.arc(cx, 128, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#2d5ca0';
      ctx.beginPath();
      ctx.arc(cx, 128, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const porcelainTex = track(finalizeColorTex(THREE, porcelainCanvas, renderer, 2, 1));

  // =========================================================================
  // 7. Emerald Lotus Pond Water (`荷池碧水清波法线与纹理`)
  // =========================================================================
  const waterCanvas = makeCanvas(512, 512);
  const waterBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = waterCanvas.getContext('2d');
    const bctx = waterBumpCanvas.getContext('2d');
    ctx.fillStyle = '#244b45';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 320; i++) {
      const x = hash2(i, 2.7) * 512;
      const y = hash2(i, 8.3) * 512;
      const rx = 16 + hash2(i, 4.1) * 42;
      const ry = 3 + hash2(i, 9.5) * 9;
      for (const ox of [-512, 0, 512]) {
        ctx.fillStyle = hash2(i, 12.2) > 0.5 ? 'rgba(68, 126, 114, 0.16)' : 'rgba(18, 46, 42, 0.20)';
        ctx.beginPath();
        ctx.ellipse(x + ox, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        bctx.fillStyle = hash2(i, 12.2) > 0.5 ? 'rgba(188,188,188,0.26)' : 'rgba(64,64,64,0.26)';
        bctx.beginPath();
        bctx.ellipse(x + ox, y, rx, ry, 0, 0, Math.PI * 2);
        bctx.fill();
      }
    }
  }
  const pondWaterTex = track(finalizeColorTex(THREE, waterCanvas, renderer, 6, 5));
  const pondWaterBump = track(finalizeDataTex(THREE, waterBumpCanvas, renderer, 6, 5));

  // =========================================================================
  // 8. Calligraphy Plaque & Poetic Couplet Cache (`匾额与楹联 · 仅正面贴图`)
  // =========================================================================
  const plaqueCache = new Map();
  function getPlaqueMaterial(text, opts = {}) {
    const {
      bg = '#241b16',
      fg = '#e4c275',
      border = '#8a6834',
      vertical = false,
      lightBg = false,
    } = opts;
    const key = `${text}|${bg}|${fg}|${vertical}|${lightBg}`;
    if (plaqueCache.has(key)) return plaqueCache.get(key);

    const w = vertical ? 128 : 512;
    const h = vertical ? 512 : 192;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, lightBg ? 'rgba(255,252,244,0.35)' : 'rgba(255,220,150,0.10)');
    grad.addColorStop(1, 'rgba(0,0,0,0.20)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = border;
    ctx.lineWidth = vertical ? 5 : 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    const chars = Array.from(text);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (vertical) {
      const fontSize = Math.min(44, Math.floor(((h - 68) / Math.max(1, chars.length)) * 0.82));
      ctx.font = `600 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", "KaiTi", serif`;
      const step = (h - 68) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, w * 0.5, 34 + step * (idx + 0.5));
      });
    } else {
      const fontSize = Math.min(86, Math.floor(((w - 96) / Math.max(1, chars.length)) * 0.78));
      ctx.font = `700 ${fontSize}px "Songti SC", "STSong", "Noto Serif SC", "KaiTi", serif`;
      const step = (w - 96) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, 48 + step * (idx + 0.5), h * 0.52);
      });

      ctx.fillStyle = '#b63327';
      ctx.fillRect(26, h * 0.5 - 16, 18, 32);
    }

    const tex = track(finalizeColorTex(THREE, c, renderer, 1, 1));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    const mat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: lightBg ? 0.60 : 0.34,
        metalness: lightBg ? 0.04 : 0.18,
      })
    );
    plaqueCache.set(key, mat);
    return mat;
  }

  // =========================================================================
  // 9. Assemble Complete PBR Material Bank
  // =========================================================================
  const materials = {
    // Grounds & Stone
    gardenGround: track(
      new THREE.MeshStandardMaterial({
        map: gardenGroundTex,
        bumpMap: gardenGroundBump,
        bumpScale: 0.09,
        roughness: 0.90,
        metalness: 0.02,
      })
    ),
    huajiePaving: track(
      new THREE.MeshStandardMaterial({
        map: huajieTex,
        bumpMap: huajieBump,
        bumpScale: 0.08,
        roughness: 0.74,
        metalness: 0.03,
      })
    ),
    pondBed: track(
      new THREE.MeshStandardMaterial({
        color: 0x203029,
        roughness: 0.95,
        metalness: 0.02,
      })
    ),
    jinzhuanFloor: track(
      new THREE.MeshStandardMaterial({
        map: jinzhuanTex,
        bumpMap: jinzhuanBump,
        bumpScale: 0.045,
        roughness: 0.48,
        metalness: 0.08,
      })
    ),
    bluestone: track(
      new THREE.MeshStandardMaterial({
        map: bluestoneTex,
        bumpMap: bluestoneBump,
        bumpScale: 0.14,
        color: 0x8a928e,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    naturalStone: track(
      new THREE.MeshStandardMaterial({
        map: naturalStoneTex,
        bumpMap: naturalStoneBump,
        bumpScale: 0.24,
        color: 0x828a84,
        roughness: 0.86,
        metalness: 0.03,
      })
    ),
    taihuRock: track(
      new THREE.MeshStandardMaterial({
        map: taihuTex,
        bumpMap: taihuBump,
        bumpScale: 0.32,
        color: 0xb2b7b0,
        roughness: 0.72,
        metalness: 0.05,
      })
    ),

    // Jiangnan Whitewashed Walls & Dark Grey Tiles
    whiteWall: track(
      new THREE.MeshStandardMaterial({
        map: whiteWallTex,
        bumpMap: whiteWallBump,
        bumpScale: 0.065,
        roughness: 0.85,
        metalness: 0.01,
      })
    ),
    whiteGable: track(
      new THREE.MeshStandardMaterial({
        color: 0xefede6,
        bumpMap: whiteWallBump,
        bumpScale: 0.04,
        roughness: 0.84,
        metalness: 0.01,
      })
    ),
    greyBrickTrim: track(
      new THREE.MeshStandardMaterial({
        color: 0x454c53,
        roughness: 0.74,
        metalness: 0.06,
      })
    ),
    suzhouTile: track(
      new THREE.MeshStandardMaterial({
        map: roofTileTex,
        bumpMap: roofTileBump,
        bumpScale: 0.18,
        roughness: 0.54,
        metalness: 0.09,
      })
    ),
    roofRidge: track(
      new THREE.MeshStandardMaterial({
        color: 0x262b31,
        roughness: 0.48,
        metalness: 0.12,
      })
    ),
    roofSoffit: track(
      new THREE.MeshStandardMaterial({
        color: 0x3a251a,
        roughness: 0.76,
        metalness: 0.04,
      })
    ),

    // Timberwork (`栗壳色楠木` vs `小飞虹朱漆廊柱`)
    chestnutWood: track(
      new THREE.MeshStandardMaterial({
        map: chestnutWoodTex,
        color: 0x583624,
        roughness: 0.44,
        metalness: 0.06,
      })
    ),
    darkRosewood: track(
      new THREE.MeshStandardMaterial({
        map: chestnutWoodTex,
        color: 0x361e14,
        roughness: 0.32,
        metalness: 0.12,
      })
    ),
    vermilionLacquer: track(
      new THREE.MeshStandardMaterial({
        map: chestnutWoodTex,
        color: 0xa82b20,
        roughness: 0.34,
        metalness: 0.09,
      })
    ),
    latticeWindow: track(
      new THREE.MeshStandardMaterial({
        map: latticeWinTex,
        bumpMap: latticeWinBump,
        bumpScale: 0.05,
        emissiveMap: latticeWinEmissiveTex,
        emissive: new THREE.Color(0xffb866),
        emissiveIntensity: 0.14,
        roughness: 0.48,
        metalness: 0.06,
      })
    ),
    brassAccent: track(
      new THREE.MeshStandardMaterial({
        color: 0xcfa756,
        roughness: 0.25,
        metalness: 0.85,
      })
    ),
    bluePorcelain: track(
      new THREE.MeshPhysicalMaterial({
        map: porcelainTex,
        roughness: 0.16,
        metalness: 0.04,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
      })
    ),

    // Emerald Pond Water (`荷池清波`)
    pondWater: track(
      new THREE.MeshPhysicalMaterial({
        map: pondWaterTex,
        bumpMap: pondWaterBump,
        bumpScale: 0.05,
        color: 0x2c5e56,
        roughness: 0.09,
        metalness: 0.10,
        clearcoat: 0.92,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.89,
      })
    ),

    // Botanicals & Koi (`接天莲叶 · 映日荷花 · 垂柳红枫翠竹芭蕉 · 锦鲤`)
    lotusLeaf: track(
      new THREE.MeshStandardMaterial({
        map: lotusPadTex,
        alphaTest: 0.35,
        roughness: 0.68,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    lotusStem: track(
      new THREE.MeshStandardMaterial({
        color: 0x3b633c,
        roughness: 0.72,
        metalness: 0.02,
      })
    ),
    lotusPetalPink: track(
      new THREE.MeshStandardMaterial({
        color: 0xf4a8bc,
        emissive: 0x481622,
        emissiveIntensity: 0.10,
        roughness: 0.48,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    lotusPetalWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xfaf5ee,
        emissive: 0x26221c,
        emissiveIntensity: 0.06,
        roughness: 0.46,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    lotusStamen: track(
      new THREE.MeshStandardMaterial({
        color: 0xebb938,
        roughness: 0.54,
        metalness: 0.06,
      })
    ),
    willowBark: track(
      new THREE.MeshStandardMaterial({
        color: 0x4a3e33,
        roughness: 0.92,
        metalness: 0.02,
      })
    ),
    willowFoliage: track(
      new THREE.MeshStandardMaterial({
        map: willowCrownTex,
        alphaTest: 0.30,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    willowCrown: track(
      new THREE.MeshStandardMaterial({
        map: willowCrownTex,
        alphaTest: 0.30,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    willowCurtain: track(
      new THREE.MeshStandardMaterial({
        map: willowCurtainTex,
        alphaTest: 0.30,
        roughness: 0.68,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    bambooCulm: track(
      new THREE.MeshStandardMaterial({
        color: 0x5d8444,
        roughness: 0.42,
        metalness: 0.05,
      })
    ),
    bambooNode: track(
      new THREE.MeshStandardMaterial({
        color: 0x7a9a5c,
        roughness: 0.55,
        metalness: 0.03,
      })
    ),
    bambooLeaf: track(
      new THREE.MeshStandardMaterial({
        map: bambooSprayTex,
        alphaTest: 0.28,
        roughness: 0.64,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    mapleLeaf: track(
      new THREE.MeshStandardMaterial({
        map: mapleClusterTex,
        alphaTest: 0.28,
        emissive: 0x220604,
        emissiveIntensity: 0.06,
        roughness: 0.68,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    pineNeedle: track(
      new THREE.MeshStandardMaterial({
        map: pineClusterTex,
        alphaTest: 0.28,
        roughness: 0.76,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    ),
    bananaLeaf: track(
      new THREE.MeshStandardMaterial({
        color: 0x4c883b,
        roughness: 0.48,
        metalness: 0.03,
        side: THREE.DoubleSide,
      })
    ),
    koiRedGold: track(
      new THREE.MeshStandardMaterial({
        color: 0xe65325,
        emissive: 0x3e1104,
        emissiveIntensity: 0.16,
        roughness: 0.22,
        metalness: 0.12,
      })
    ),
    koiCalicoWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf6eee2,
        roughness: 0.24,
        metalness: 0.08,
      })
    ),

    // Jiangnan Silk Lanterns & Drifting Rain-Mist (`苏式宫灯河灯与烟雨轻岚`)
    lanternGlow: track(
      new THREE.MeshStandardMaterial({
        color: 0xffe6bc,
        emissive: new THREE.Color(0xff9d3b),
        emissiveIntensity: 0.45,
        roughness: 0.42,
        metalness: 0.02,
      })
    ),
    cloudMist: track(
      new THREE.MeshBasicMaterial({
        color: 0xe4ece9,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    ),

    getPlaqueMaterial,
  };

  return {
    materials,
    textures: {
      pondWaterTex,
      pondWaterBump,
    },
    dispose() {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      }
    },
  };
}
