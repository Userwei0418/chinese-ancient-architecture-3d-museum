/**
 * Fujian Tulou — Yongding "King of Tulou" Chengqilou & Shizelou Cluster
 * (福建土楼 · 永定承启楼与世泽方楼 · 清康熙四十八年 1709)
 *
 * 100% Procedural Canvas PBR Material & Texture Library (Zero External Assets)
 */

import { createSharedBotanicalMaterials } from '../shared_assets/botanical_kit.js';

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

export function createFujianTulouMaterials(THREE, renderer) {
  const disposables = [];
  const track = (item) => {
    if (item) disposables.push(item);
    return item;
  };

  // =========================================================================
  // 1. Minxi Rammed Earth (`闽西红壤三合土版筑夯墙`: Horizontal Tamped Lift Bands)
  // =========================================================================
  const earthColorCanvas = makeCanvas(512, 512);
  const earthBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = earthColorCanvas.getContext('2d');
    const bctx = earthBumpCanvas.getContext('2d');
    ctx.fillStyle = '#b98556';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    // 16 horizontal rammed-earth lift courses (`版筑夯层`)
    const courses = 16;
    const courseH = 512 / courses;
    for (let i = 0; i < courses; i++) {
      const y = i * courseH;
      const n = hash2(i, 3.7);
      const r = Math.round(176 + (n - 0.5) * 24);
      const g = Math.round(126 + (n - 0.5) * 18);
      const b = Math.round(80 + (n - 0.5) * 14);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, y, 512, courseH);

      // Subtle darker tamped seam between lifts
      ctx.fillStyle = 'rgba(78, 48, 26, 0.34)';
      ctx.fillRect(0, y, 512, 2.2);
      ctx.fillStyle = 'rgba(228, 192, 146, 0.22)';
      ctx.fillRect(0, y + 2.2, 512, 1.8);

      bctx.fillStyle = '#525252';
      bctx.fillRect(0, y, 512, 2.5);
      bctx.fillStyle = '#9e9e9e';
      bctx.fillRect(0, y + 2.5, 512, 2.0);

      // Vertical formwork board joints (`墙板接缝` &竹钉孔痕)
      const joints = 4;
      for (let j = 0; j < joints; j++) {
        const jx = ((j * 128 + (i % 2) * 64 + Math.floor(hash2(i, j) * 18)) % 512);
        ctx.fillStyle = 'rgba(86, 54, 30, 0.18)';
        ctx.fillRect(jx, y + 2, 1.5, courseH - 3);
      }
    }

    // Lime-sand-pebble mineral flecks (`红糖糯米石灰砂砾斑点`)
    for (let k = 0; k < 2600; k++) {
      const px = hash2(k, 1.1) * 512;
      const py = hash2(k, 2.3) * 512;
      const sz = 0.8 + hash2(k, 4.9) * 2.1;
      const bright = hash2(k, 7.3) > 0.45;
      ctx.fillStyle = bright ? 'rgba(232, 206, 170, 0.24)' : 'rgba(92, 58, 34, 0.22)';
      ctx.fillRect(px, py, sz, sz);
      bctx.fillStyle = bright ? 'rgba(168,168,168,0.3)' : 'rgba(92,92,92,0.3)';
      bctx.fillRect(px, py, sz, sz);
    }
  }
  const earthTex = track(finalizeColorTex(THREE, earthColorCanvas, renderer, 10, 3));
  const earthBump = track(finalizeDataTex(THREE, earthBumpCanvas, renderer, 10, 3));

  const earthInnerTex = track(finalizeColorTex(THREE, earthColorCanvas, renderer, 6, 2));
  const earthInnerBump = track(finalizeDataTex(THREE, earthBumpCanvas, renderer, 6, 2));

  // =========================================================================
  // 2. River Cobblestone Foundation (`溪石大卵石墙基`)
  // =========================================================================
  const cobbleCanvas = makeCanvas(512, 512);
  const cobbleBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = cobbleCanvas.getContext('2d');
    const bctx = cobbleBumpCanvas.getContext('2d');
    ctx.fillStyle = '#5c5852';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, 512, 512);

    const rows = 10;
    const cols = 10;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5 + (r % 2) * 0.45 + (hash2(r, c) - 0.5) * 0.24) * (512 / cols);
        const cy = (r + 0.5 + (hash2(c, r + 19) - 0.5) * 0.2) * (512 / rows);
        const rx = 18 + hash2(r + 5, c) * 8;
        const ry = 14 + hash2(r, c + 9) * 7;
        const shade = Math.round(108 + hash2(r * 3, c * 7) * 52);
        const warm = Math.round((hash2(r + 11, c + 3) - 0.45) * 16);

        for (const ox of [-512, 0, 512]) {
          ctx.save();
          ctx.translate(cx + ox, cy);
          ctx.rotate((hash2(r, c + 41) - 0.5) * 0.45);
          const grad = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, 2, 0, 0, Math.max(rx, ry));
          grad.addColorStop(0, `rgb(${shade + 22 + warm},${shade + 20},${shade + 16 - warm})`);
          grad.addColorStop(0.78, `rgb(${shade + warm},${shade - 2},${shade - 6})`);
          grad.addColorStop(1, '#43403b');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          bctx.save();
          bctx.translate(cx + ox, cy);
          const bgrad = bctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(rx, ry));
          bgrad.addColorStop(0, '#dedede');
          bgrad.addColorStop(0.8, '#9a9a9a');
          bgrad.addColorStop(1, '#363636');
          bctx.fillStyle = bgrad;
          bctx.beginPath();
          bctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          bctx.fill();
          bctx.restore();
        }
      }
    }
  }
  const cobbleTex = track(finalizeColorTex(THREE, cobbleCanvas, renderer, 18, 2));
  const cobbleBump = track(finalizeDataTex(THREE, cobbleBumpCanvas, renderer, 18, 2));

  const alleyCobbleTex = track(finalizeColorTex(THREE, cobbleCanvas, renderer, 12, 12));
  const alleyCobbleBump = track(finalizeDataTex(THREE, cobbleBumpCanvas, renderer, 12, 12));

  // =========================================================================
  // 3. Radial Bagua Pebble Courtyard (`中心八卦放射纹鹅卵石天井铺地`)
  // =========================================================================
  const courtCanvas = makeCanvas(512, 512);
  {
    const ctx = courtCanvas.getContext('2d');
    ctx.fillStyle = '#7e7a72';
    ctx.fillRect(0, 0, 512, 512);

    // Concentric rings and 16 radial stone ribs
    ctx.save();
    ctx.translate(256, 256);
    for (let ring = 24; ring <= 250; ring += 26) {
      ctx.strokeStyle = ring % 52 === 0 ? '#b7b0a2' : '#5e5b54';
      ctx.lineWidth = ring % 52 === 0 ? 4.5 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, ring, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let s = 0; s < 16; s++) {
      const ang = (s / 16) * Math.PI * 2;
      ctx.strokeStyle = s % 2 === 0 ? '#bdb5a6' : '#656159';
      ctx.lineWidth = s % 2 === 0 ? 4.2 : 2.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 24, Math.sin(ang) * 24);
      ctx.lineTo(Math.cos(ang) * 254, Math.sin(ang) * 254);
      ctx.stroke();
    }
    // Fine pebble stippling
    for (let i = 0; i < 3600; i++) {
      const r = 12 + Math.sqrt(hash2(i, 5.1)) * 240;
      const a = hash2(i, 9.7) * Math.PI * 2;
      const v = Math.round(104 + hash2(i, 3.3) * 58);
      ctx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.55)`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.8 + hash2(i, 8.2) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const radialCourtTex = track(finalizeColorTex(THREE, courtCanvas, renderer, 1, 1));

  // =========================================================================
  // 4. Hakka Grey-Black Clay Roof Tiles (`客家青黑阴阳小青瓦`)
  // =========================================================================
  const tileCanvas = makeCanvas(512, 512);
  const tileBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = tileCanvas.getContext('2d');
    const bctx = tileBumpCanvas.getContext('2d');
    ctx.fillStyle = '#33383e';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#606060';
    bctx.fillRect(0, 0, 512, 512);

    // Radial / longitudinal flutes (`阴阳瓦垄`) along X so LatheGeometry maps ribs radially!
    // Note: In LatheGeometry, U goes around circumference (`phi`, 0..1) and V goes along profile!
    // So vertical columns along U (`x`) become crisp radial tile ribs from ridge to eave!
    const cols = 32;
    const colW = 512 / cols;
    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      const g = ctx.createLinearGradient(x, 0, x + colW, 0);
      g.addColorStop(0.0, '#23272c');
      g.addColorStop(0.28, '#3f464e');
      g.addColorStop(0.5, '#545c66');
      g.addColorStop(0.72, '#3b4149');
      g.addColorStop(1.0, '#21252a');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, colW, 512);

      const bg = bctx.createLinearGradient(x, 0, x + colW, 0);
      bg.addColorStop(0.0, '#343434');
      bg.addColorStop(0.5, '#dadada');
      bg.addColorStop(1.0, '#343434');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, colW, 512);
    }

    // Overlapping horizontal tile courses (`瓦当叠涩横纹`) along V (`y`)
    const rows = 28;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      ctx.fillStyle = 'rgba(16, 18, 22, 0.42)';
      ctx.fillRect(0, y, 512, 2.2);
      ctx.fillStyle = 'rgba(124, 134, 145, 0.16)';
      ctx.fillRect(0, y + 2.2, 512, 1.6);
      bctx.fillStyle = '#404040';
      bctx.fillRect(0, y, 512, 2.0);
    }

    // Subtle weathered lichen / rain patina variation
    for (let i = 0; i < 900; i++) {
      const px = hash2(i, 6.1) * 512;
      const py = hash2(i, 2.9) * 512;
      ctx.fillStyle = hash2(i, 4.4) > 0.5 ? 'rgba(95, 104, 98, 0.12)' : 'rgba(24, 28, 32, 0.14)';
      ctx.fillRect(px, py, 4, 3);
    }
  }
  const outerRoofTileTex = track(finalizeColorTex(THREE, tileCanvas, renderer, 22, 3));
  const outerRoofTileBump = track(finalizeDataTex(THREE, tileBumpCanvas, renderer, 22, 3));

  const innerRoofTileTex = track(finalizeColorTex(THREE, tileCanvas, renderer, 14, 2));
  const innerRoofTileBump = track(finalizeDataTex(THREE, tileBumpCanvas, renderer, 14, 2));

  const hallRoofTileTex = track(finalizeColorTex(THREE, tileCanvas, renderer, 4, 2));
  const hallRoofTileBump = track(finalizeDataTex(THREE, tileBumpCanvas, renderer, 4, 2));

  // =========================================================================
  // 5. Aged Minxi Fir Timber & Hakka Lattice Partition (`杉木穿斗柱廊与木隔扇`)
  // =========================================================================
  const woodCanvas = makeCanvas(256, 256);
  {
    const ctx = woodCanvas.getContext('2d');
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      const x = (i / 90) * 256;
      const v = Math.round((hash2(i, 1.9) - 0.5) * 22);
      ctx.fillStyle = `rgb(${92 + v},${60 + Math.round(v * 0.7)},${36 + Math.round(v * 0.5)})`;
      ctx.fillRect(x, 0, 3.2, 256);
    }
  }
  const firWoodTex = track(finalizeColorTex(THREE, woodCanvas, renderer, 2, 2));

  // Hakka Corridor Room Partition with Lattice Window & Door (`走马廊七十二开间木隔扇`)
  const partitionCanvas = makeCanvas(512, 256);
  const partitionEmissiveCanvas = makeCanvas(512, 256);
  {
    const ctx = partitionCanvas.getContext('2d');
    const ectx = partitionEmissiveCanvas.getContext('2d');
    ctx.fillStyle = '#583922';
    ctx.fillRect(0, 0, 512, 256);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, 512, 256);

    // 4 bays per texture repeat
    const bays = 4;
    const bayW = 512 / bays;
    for (let b = 0; b < bays; b++) {
      const bx = b * bayW;
      // Vertical post
      ctx.fillStyle = '#3f2716';
      ctx.fillRect(bx, 0, 10, 256);
      ctx.fillRect(bx + bayW - 6, 0, 6, 256);

      // Horizontalwainscot dado (`裙板`)
      ctx.fillStyle = '#68442a';
      ctx.fillRect(bx + 12, 152, bayW - 20, 96);
      ctx.strokeStyle = '#3c2414';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 16, 158, bayW - 28, 82);

      // Center wooden double-door (`双扇木门`)
      const doorW = 42;
      const doorX = bx + (bayW - doorW) * 0.5;
      ctx.fillStyle = '#4c2f1b';
      ctx.fillRect(doorX, 56, doorW, 196);
      ctx.strokeStyle = '#2d1a0d';
      ctx.lineWidth = 2;
      ctx.strokeRect(doorX, 56, doorW, 196);
      ctx.beginPath();
      ctx.moveTo(doorX + doorW * 0.5, 56);
      ctx.lineTo(doorX + doorW * 0.5, 252);
      ctx.stroke();

      // Flanking paper-backed wooden lattice windows (`格扇花窗`)
      for (const wx of [bx + 15, doorX + doorW + 6]) {
        const ww = doorX - (bx + 15) - 6;
        if (ww > 10) {
          ctx.fillStyle = '#cbb389';
          ctx.fillRect(wx, 62, ww, 82);

          const warm = hash2(b, wx) > 0.22;
          if (warm) {
            ectx.fillStyle = '#ffb347';
            ectx.fillRect(wx + 2, 64, ww - 4, 78);
          }

          // Lattice muntins
          ctx.strokeStyle = '#472c18';
          ctx.lineWidth = 2;
          ctx.strokeRect(wx, 62, ww, 82);
          ctx.beginPath();
          ctx.moveTo(wx + ww * 0.5, 62);
          ctx.lineTo(wx + ww * 0.5, 144);
          ctx.moveTo(wx, 89);
          ctx.lineTo(wx + ww, 89);
          ctx.moveTo(wx, 116);
          ctx.lineTo(wx + ww, 116);
          ctx.stroke();
        }
      }

      // Upper transom frieze (`横披窗`)
      ctx.fillStyle = '#442916';
      ctx.fillRect(bx + 10, 14, bayW - 16, 36);
    }
  }
  const partitionTex = track(finalizeColorTex(THREE, partitionCanvas, renderer, 18, 1));
  const partitionEmissiveTex = track(finalizeColorTex(THREE, partitionEmissiveCanvas, renderer, 18, 1));

  const innerPartitionTex = track(finalizeColorTex(THREE, partitionCanvas, renderer, 10, 1));
  const innerPartitionEmissiveTex = track(finalizeColorTex(THREE, partitionEmissiveCanvas, renderer, 10, 1));

  // Carved Hakka Zoumalang Wooden Balustrade (`走马廊雕花绦环板与寻杖直棂栏杆`)
  const railCanvas = makeCanvas(512, 128);
  const railBumpCanvas = makeCanvas(512, 128);
  {
    const ctx = railCanvas.getContext('2d');
    const bctx = railBumpCanvas.getContext('2d');
    ctx.fillStyle = '#6f4526';
    ctx.fillRect(0, 0, 512, 128);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 512, 128);

    // Top & bottom rail moldings (`寻杖与地栿`)
    ctx.fillStyle = '#472a16';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 50, 512, 10);
    ctx.fillRect(0, 114, 512, 14);
    bctx.fillStyle = '#d8d8d8';
    bctx.fillRect(0, 0, 512, 16);
    bctx.fillRect(0, 50, 512, 10);
    bctx.fillRect(0, 114, 512, 14);

    // Upper open-look vertical balusters (`直棂格`) & lower carved panels (`雕花裙板`)
    const panels = 8;
    const pw = 512 / panels;
    for (let p = 0; p < panels; p++) {
      const px = p * pw;
      // Baluster post (`蜀柱`)
      ctx.fillStyle = '#432714';
      ctx.fillRect(px, 0, 8, 128);
      bctx.fillStyle = '#e0e0e0';
      bctx.fillRect(px, 0, 8, 128);

      // Upper vertical spindles
      ctx.fillStyle = '#311b0d';
      ctx.fillRect(px + 8, 16, pw - 8, 34);
      bctx.fillStyle = '#383838';
      bctx.fillRect(px + 8, 16, pw - 8, 34);
      for (let s = 12; s < pw - 6; s += 9) {
        ctx.fillStyle = '#865532';
        ctx.fillRect(px + s, 16, 4.5, 34);
        bctx.fillStyle = '#c8c8c8';
        bctx.fillRect(px + s, 16, 4.5, 34);
      }

      // Lower recessed carved diamond/auspicious medallion (`绦环雕花板`)
      ctx.strokeStyle = '#3c2211';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 12, 64, pw - 16, 44);
      bctx.strokeStyle = '#505050';
      bctx.lineWidth = 3;
      bctx.strokeRect(px + 12, 64, pw - 16, 44);

      const cx = px + 4 + pw * 0.5;
      const cy = 86;
      ctx.fillStyle = '#8b5934';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 13);
      ctx.lineTo(cx + 15, cy);
      ctx.lineTo(cx, cy + 13);
      ctx.lineTo(cx - 15, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      bctx.fillStyle = '#d4d4d4';
      bctx.beginPath();
      bctx.arc(cx, cy, 9, 0, Math.PI * 2);
      bctx.fill();
    }
  }
  const carvedRailTex = track(finalizeColorTex(THREE, railCanvas, renderer, 16, 1));
  const carvedRailBump = track(finalizeDataTex(THREE, railBumpCanvas, renderer, 16, 1));

  // =========================================================================
  // 6. Carved Bluestone (`闽西青石拱门与石雕柱`)
  // =========================================================================
  const stoneCanvas = makeCanvas(256, 256);
  {
    const ctx = stoneCanvas.getContext('2d');
    ctx.fillStyle = '#8b9094';
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const y = r * 32;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, y, 256, 32);
      ctx.fillStyle = 'rgba(54, 58, 62, 0.32)';
      ctx.fillRect(0, y, 256, 1.5);
      for (let c = 0; c < 4; c++) {
        const x = ((c * 64 + (r % 2) * 32) % 256);
        ctx.fillRect(x, y, 1.5, 32);
      }
    }
    for (let i = 0; i < 1200; i++) {
      const px = hash2(i, 3.1) * 256;
      const py = hash2(i, 8.7) * 256;
      ctx.fillStyle = hash2(i, 2.2) > 0.5 ? 'rgba(220,226,230,0.18)' : 'rgba(62,68,72,0.18)';
      ctx.fillRect(px, py, 2, 2);
    }
  }
  const bluestoneTex = track(finalizeColorTex(THREE, stoneCanvas, renderer, 3, 3));

  // =========================================================================
  // 7. Minxi Tea-Terrace Valley Terrain (`闽西翠绿茶山与梯田肌理`)
  // =========================================================================
  const terrainCanvas = makeCanvas(512, 512);
  {
    const ctx = terrainCanvas.getContext('2d');
    ctx.fillStyle = '#4e6b3c';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle contour bands & lush grass variation
    for (let i = 0; i < 32; i++) {
      const y = i * 16;
      const n = hash2(i, 5.4);
      const r = Math.round(70 + n * 22);
      const g = Math.round(102 + n * 26);
      const b = Math.round(52 + n * 16);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, y, 512, 16);
      ctx.fillStyle = 'rgba(42, 58, 30, 0.22)';
      ctx.fillRect(0, y, 512, 1.5);
    }
    for (let k = 0; k < 3000; k++) {
      const px = hash2(k, 1.7) * 512;
      const py = hash2(k, 9.1) * 512;
      ctx.fillStyle = hash2(k, 6.3) > 0.48 ? 'rgba(116, 148, 78, 0.22)' : 'rgba(48, 68, 34, 0.22)';
      ctx.fillRect(px, py, 3, 3);
    }
  }
  const terrainTex = track(finalizeColorTex(THREE, terrainCanvas, renderer, 14, 14));

  // =========================================================================
  // 8. Banyan & Bamboo Dappled Foliage + Stream Water + Harvest Trays (`晒秋`)
  // =========================================================================
  const foliageCanvas = makeCanvas(256, 256);
  {
    const ctx = foliageCanvas.getContext('2d');
    ctx.fillStyle = '#365829';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const px = hash2(i, 4.2) * 256;
      const py = hash2(i, 7.6) * 256;
      const rad = 4 + hash2(i, 1.3) * 7;
      const g = Math.round(78 + hash2(i, 9.4) * 54);
      ctx.fillStyle = `rgba(${Math.round(g * 0.62)},${g},${Math.round(g * 0.42)},0.48)`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const foliageTex = track(finalizeColorTex(THREE, foliageCanvas, renderer, 2, 2));

  // Stream water ripple texture (`金丰溪清波`)
  const waterCanvas = makeCanvas(256, 256);
  {
    const ctx = waterCanvas.getContext('2d');
    ctx.fillStyle = '#2d5c5a';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) {
      const x = hash2(i, 2.5) * 256;
      const y = hash2(i, 6.8) * 256;
      const w = 18 + hash2(i, 3.9) * 34;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(150, 206, 202, 0.16)' : 'rgba(26, 62, 64, 0.22)';
      ctx.fillRect(x, y, w, 2.2);
    }
  }
  const streamTex = track(finalizeColorTex(THREE, waterCanvas, renderer, 12, 2));

  // Soft radial mist / incense puff texture
  const mistCanvas = makeCanvas(128, 128);
  {
    const ctx = mistCanvas.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)');
    g.addColorStop(0.45, 'rgba(242, 246, 248, 0.32)');
    g.addColorStop(1.0, 'rgba(242, 246, 248, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const mistTex = track(finalizeColorTex(THREE, mistCanvas, renderer, 1, 1));

  // =========================================================================
  // 9.Assemble PBR Material Dictionary
  // =========================================================================
  const materials = {
    rammedEarth: track(
      new THREE.MeshStandardMaterial({
        map: earthTex,
        bumpMap: earthBump,
        bumpScale: 0.16,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    rammedEarthInner: track(
      new THREE.MeshStandardMaterial({
        map: earthInnerTex,
        bumpMap: earthInnerBump,
        bumpScale: 0.12,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    fireGableWall: track(
      new THREE.MeshStandardMaterial({
        color: 0xc89a6c,
        map: earthInnerTex,
        roughness: 0.85,
        metalness: 0.02,
      })
    ),
    riverCobble: track(
      new THREE.MeshStandardMaterial({
        map: cobbleTex,
        bumpMap: cobbleBump,
        bumpScale: 0.22,
        roughness: 0.84,
        metalness: 0.04,
      })
    ),
    alleyCobble: track(
      new THREE.MeshStandardMaterial({
        map: alleyCobbleTex,
        bumpMap: alleyCobbleBump,
        bumpScale: 0.14,
        roughness: 0.82,
        metalness: 0.04,
      })
    ),
    radialCourt: track(
      new THREE.MeshStandardMaterial({
        map: radialCourtTex,
        roughness: 0.78,
        metalness: 0.05,
      })
    ),
    outerRoofTile: track(
      new THREE.MeshStandardMaterial({
        map: outerRoofTileTex,
        bumpMap: outerRoofTileBump,
        bumpScale: 0.18,
        roughness: 0.62,
        metalness: 0.08,
      })
    ),
    innerRoofTile: track(
      new THREE.MeshStandardMaterial({
        map: innerRoofTileTex,
        bumpMap: innerRoofTileBump,
        bumpScale: 0.15,
        roughness: 0.62,
        metalness: 0.08,
      })
    ),
    hallRoofTile: track(
      new THREE.MeshStandardMaterial({
        map: hallRoofTileTex,
        bumpMap: hallRoofTileBump,
        bumpScale: 0.14,
        roughness: 0.56,
        metalness: 0.12,
      })
    ),
    ridgeBrick: track(
      new THREE.MeshStandardMaterial({
        color: 0x4b525a,
        roughness: 0.68,
        metalness: 0.08,
      })
    ),
    swallowtailTrim: track(
      new THREE.MeshStandardMaterial({
        color: 0xded5c6,
        roughness: 0.46,
        metalness: 0.12,
      })
    ),
    porcelainRidge: track(
      new THREE.MeshStandardMaterial({
        color: 0x2c6b74,
        roughness: 0.34,
        metalness: 0.18,
      })
    ),
    firTimber: track(
      new THREE.MeshStandardMaterial({
        map: firWoodTex,
        roughness: 0.76,
        metalness: 0.04,
      })
    ),
    darkBeam: track(
      new THREE.MeshStandardMaterial({
        color: 0x422918,
        map: firWoodTex,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    carvedRail: track(
      new THREE.MeshStandardMaterial({
        map: carvedRailTex,
        bumpMap: carvedRailBump,
        bumpScale: 0.12,
        roughness: 0.68,
        metalness: 0.05,
      })
    ),
    corridorFloor: track(
      new THREE.MeshStandardMaterial({
        color: 0x6e492c,
        map: firWoodTex,
        roughness: 0.8,
        metalness: 0.03,
      })
    ),
    outerPartition: track(
      new THREE.MeshStandardMaterial({
        map: partitionTex,
        emissiveMap: partitionEmissiveTex,
        emissive: new THREE.Color(0xff9d3b),
        emissiveIntensity: 0.12,
        roughness: 0.74,
        metalness: 0.04,
      })
    ),
    innerPartition: track(
      new THREE.MeshStandardMaterial({
        map: innerPartitionTex,
        emissiveMap: innerPartitionEmissiveTex,
        emissive: new THREE.Color(0xff9d3b),
        emissiveIntensity: 0.12,
        roughness: 0.74,
        metalness: 0.04,
      })
    ),
    crimsonPillar: track(
      new THREE.MeshStandardMaterial({
        color: 0x8b231c,
        roughness: 0.42,
        metalness: 0.08,
      })
    ),
    whitewashedWall: track(
      new THREE.MeshStandardMaterial({
        color: 0xe6dfd2,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    bluestone: track(
      new THREE.MeshStandardMaterial({
        map: bluestoneTex,
        roughness: 0.72,
        metalness: 0.06,
      })
    ),
    carvedGranite: track(
      new THREE.MeshStandardMaterial({
        color: 0xa4aaae,
        map: bluestoneTex,
        roughness: 0.66,
        metalness: 0.08,
      })
    ),
    ironGate: track(
      new THREE.MeshStandardMaterial({
        color: 0x2a2c2f,
        roughness: 0.44,
        metalness: 0.72,
      })
    ),
    gildedBronze: track(
      new THREE.MeshStandardMaterial({
        color: 0xcfa349,
        roughness: 0.28,
        metalness: 0.84,
      })
    ),
    agedBronze: track(
      new THREE.MeshStandardMaterial({
        color: 0x5c644d,
        roughness: 0.42,
        metalness: 0.76,
      })
    ),
    lanternGlow: track(
      new THREE.MeshStandardMaterial({
        color: 0xd9291c,
        emissive: new THREE.Color(0xff4e1f),
        emissiveIntensity: 0.45,
        roughness: 0.48,
        metalness: 0.05,
      })
    ),
    lanternCap: track(
      new THREE.MeshStandardMaterial({
        color: 0x241811,
        roughness: 0.55,
        metalness: 0.35,
      })
    ),
    terrain: track(
      new THREE.MeshStandardMaterial({
        map: terrainTex,
        roughness: 0.92,
        metalness: 0.01,
      })
    ),
    teaBush: track(
      new THREE.MeshStandardMaterial({
        color: 0x4b7834,
        map: foliageTex,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    banyanFoliage: track(
      new THREE.MeshStandardMaterial({
        color: 0x355c28,
        map: foliageTex,
        roughness: 0.85,
        metalness: 0.02,
      })
    ),
    banyanTrunk: track(
      new THREE.MeshStandardMaterial({
        color: 0x564637,
        map: firWoodTex,
        roughness: 0.9,
        metalness: 0.02,
      })
    ),
    bambooCulm: track(
      new THREE.MeshStandardMaterial({
        color: 0x678a42,
        roughness: 0.52,
        metalness: 0.06,
      })
    ),
    bambooLeaf: track(
      new THREE.MeshStandardMaterial({
        color: 0x4e7c36,
        map: foliageTex,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    streamWater: track(
      new THREE.MeshStandardMaterial({
        map: streamTex,
        color: 0x467c78,
        roughness: 0.18,
        metalness: 0.22,
        transparent: true,
        opacity: 0.88,
      })
    ),
    wellWater: track(
      new THREE.MeshStandardMaterial({
        color: 0x1e3b42,
        roughness: 0.12,
        metalness: 0.35,
      })
    ),
    bambooTray: track(
      new THREE.MeshStandardMaterial({
        color: 0xc9a368,
        roughness: 0.8,
        metalness: 0.03,
      })
    ),
    chiliHarvest: track(
      new THREE.MeshStandardMaterial({
        color: 0xc42b1c,
        roughness: 0.68,
        metalness: 0.04,
      })
    ),
    cornHarvest: track(
      new THREE.MeshStandardMaterial({
        color: 0xe0aa32,
        roughness: 0.65,
        metalness: 0.05,
      })
    ),
    teaHarvest: track(
      new THREE.MeshStandardMaterial({
        color: 0x435b2c,
        roughness: 0.82,
        metalness: 0.02,
      })
    ),
    cloudMist: track(
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: 0xf4f8fa,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ),
    incenseWisp: track(
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: 0xebe6dc,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    ),
  };

  // =========================================================================
  // 10. Dynamic Carved Stone & Gilded Lacquer Plaques (`承启楼` / `世泽堂` / 对联)
  // =========================================================================
  const plaqueCache = new Map();

  function getPlaqueMaterial(text, { style = 'stone', vertical = false } = {}) {
    const key = `${text}|${style}|${vertical ? 'v' : 'h'}`;
    if (plaqueCache.has(key)) return plaqueCache.get(key);

    const w = vertical ? 128 : 512;
    const h = vertical ? 512 : 192;
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    if (style === 'stone') {
      ctx.fillStyle = '#858b90';
      ctx.fillRect(0, 0, w, h);
      // Subtle stone grain
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,34,38,0.08)';
        ctx.fillRect(hash2(i, 1.3) * w, hash2(i, 4.7) * h, 3, 3);
      }
      ctx.strokeStyle = '#4c5156';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.strokeStyle = '#b4bcc2';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(19, 19, w - 38, h - 38);
      ctx.fillStyle = '#9c1f16';
    } else if (style === 'couplet') {
      ctx.fillStyle = '#991b14';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d8aa4c';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(13, 13, w - 26, h - 26);
      ctx.fillStyle = '#f5d47e';
    } else {
      // Ancestral Hall Gilded Black-Lacquer Plaque (`黑底金字雕花匾额`)
      ctx.fillStyle = '#191310';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d4a648';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      // Corner fretwork accents (`回纹角花`)
      for (const [cx, cy] of [
        [28, 28],
        [w - 28, 28],
        [28, h - 28],
        [w - 28, h - 28],
      ]) {
        ctx.strokeRect(cx - 6, cy - 6, 12, 12);
      }
      ctx.fillStyle = '#f2d37c';
    }

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 1.5;
    ctx.shadowOffsetY = 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = Array.from(text);

    if (vertical) {
      const fontSize = Math.min(52, Math.floor(((h - 68) / Math.max(1, chars.length)) * 0.82));
      ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", Georgia, serif`;
      const step = (h - 76) / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, w * 0.5, 38 + step * (idx + 0.5));
      });
    } else {
      const fontSize = chars.length <= 3 ? 88 : 58;
      ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", Georgia, serif`;
      const span = w - 112;
      const step = span / Math.max(1, chars.length);
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, 56 + step * (idx + 0.5), h * 0.52);
      });
    }
    ctx.restore();

    const tex = track(finalizeColorTex(THREE, c, renderer, 1, 1));
    const mat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: style === 'stone' ? 0.66 : 0.34,
        metalness: style === 'stone' ? 0.06 : 0.34,
      })
    );
    plaqueCache.set(key, mat);
    return mat;
  }

  const botanical = createSharedBotanicalMaterials(THREE, renderer);
  Object.assign(materials, botanical.materials);
  materials.getPlaqueMaterial = getPlaqueMaterial;

  return {
    materials,
    dispose() {
      for (const item of disposables) {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      }
      botanical.dispose();
    },
  };
}
