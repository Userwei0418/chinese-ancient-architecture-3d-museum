/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * High-Fidelity Procedural PBR Material, CanvasTexture & Shared Botanical Library (v2)
 *
 * Architectural Palette of Dianxi Nanzhao & Bai Craftsmanship (`滇西白族与南诏营造色谱`):
 *   1. Limewashed Nanzhao Pagoda Masonry (`白垩灰塑密檐塔砖`): Sun-bleached ivory plaster with weathered Tang brick joints & micro-grain bump
 *   2. Dali Cangshan Cloud-Veined White Marble (`苍山点苍白石 / 汉白玉须弥座`): Ink-cloud veined marble + carved lotus relief bump
 *   3. Dianxi Slate-Blue Tube Roof Tiles (`滇西青黛筒板瓦`): Deep slate-indigo barrel tiles with white Bai lime ridges & high-contrast bump
 *   4. Dianxi Polychrome Architrave Painting (`青绿点金卷草彩画枋`): Authentic green-indigo-gold temple beam decoration
 *   5. Gilded Garuda, Spire & Rain-Copper Guanyin (`鎏金大鹏金翅鸟与十三天塔刹`): High-anisotropy warm brushed gold-bronze with clearcoat
 *   6. Lacquered Cinnabar & Chestnut Timber (`朱漆明柱与栗木斗栱`): Satin lacquered wood grain + carved golden lattice doors
 *   7. Bai `"三滴水"` Ink-Wash Shanshui Frieze (`白族水墨苍洱彩绘`): Multi-cartouche mountain-pagoda ink scroll with red seals & fretwork
 *   8. Feathered Cangshan Jade-Belt Mist (`苍山玉带云`): Radial-feathered FBM cloud alphaMap (zero hard edges or ellipsoid blobs)
 *   9. Shared Zero-Sphere Botanical Kit (`shared_assets/botanical_kit.js`): Ancient Yunnan cypress, camellia/blossom trees & weeping willows
 */

import { createSharedBotanicalMaterials } from '../shared_assets/botanical_kit.js';

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return null;
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function finalizeColorTex(THREE, canvas, maxAniso, repeatX = 1, repeatY = 1) {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTex(THREE, canvas, maxAniso, repeatX = 1, repeatY = 1) {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createDaliMaterials(THREE, renderer) {
  const maxAniso =
    renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function'
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
      : 4;

  const textures = [];
  const materials = {};

  // Integrate zero-sphere museum-grade shared botanical kit (cypress, blossom/camellia, willow, broadleaf)
  const sharedBotanical = createSharedBotanicalMaterials(THREE, renderer);
  Object.assign(materials, sharedBotanical.materials);

  // -------------------------------------------------------------------------
  // 1. Limewashed Nanzhao Pagoda Brick Plaster (`千寻塔白垩灰塑砖墙`)
  // -------------------------------------------------------------------------
  const pagodaLimeCanvas = makeCanvas(512, 512);
  const pagodaBumpCanvas = makeCanvas(512, 512);
  if (pagodaLimeCanvas && pagodaBumpCanvas) {
    const ctx = pagodaLimeCanvas.getContext('2d');
    const bctx = pagodaBumpCanvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#f5f1e8');
    grad.addColorStop(0.5, '#efe9dd');
    grad.addColorStop(1, '#e5ddce');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 512, 512);

    // Fine mineral limewash plaster speckles
    for (let i = 0; i < 1400; i++) {
      const gx = hash2(i, 1.3) * 512;
      const gy = hash2(i, 4.7) * 512;
      const r = 1 + hash2(i, 9.1) * 3.2;
      const bright = hash2(i, 2.9) > 0.5;
      ctx.fillStyle = bright ? 'rgba(255, 253, 246, 0.16)' : 'rgba(186, 174, 154, 0.12)';
      ctx.fillRect(gx, gy, r, r);
      bctx.fillStyle = bright ? '#989898' : '#767676';
      bctx.fillRect(gx, gy, r, r);
    }

    // Authentic Tang narrow-course brickwork softly telegraphing through thick lime plaster
    const rows = 28;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      ctx.fillStyle = 'rgba(168, 156, 138, 0.25)';
      ctx.fillRect(0, y, 512, 1.5);
      bctx.fillStyle = '#5a5a5a';
      bctx.fillRect(0, y, 512, 1.8);

      const cols = 8;
      const colW = 512 / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const tone = 230 + Math.floor(hash2(r * 11, c * 17) * 18);
        ctx.fillStyle = `rgba(${tone}, ${tone - 5}, ${tone - 14}, 0.34)`;
        ctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
        ctx.fillStyle = 'rgba(164, 152, 134, 0.18)';
        ctx.fillRect(x, y, 1.3, rowH);
        bctx.fillStyle = '#686868';
        bctx.fillRect(x, y, 1.5, rowH);
      }
    }

    // Subtle rain-streaked highland weathering under eaves
    for (let i = 0; i < 110; i++) {
      const wx = hash2(i, 6.2) * 512;
      const wy = hash2(i, 8.4) * 512;
      const wh = 26 + hash2(i, 3.1) * 56;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 184, 164, 0.15)' : 'rgba(252, 249, 242, 0.17)';
      ctx.fillRect(wx, wy, 2 + (i % 4), wh);
    }
  }
  const pagodaLimeTex = finalizeColorTex(THREE, pagodaLimeCanvas, maxAniso, 3, 5);
  const pagodaBumpTex = finalizeDataTex(THREE, pagodaBumpCanvas, maxAniso, 3, 5);
  if (pagodaLimeTex) textures.push(pagodaLimeTex);
  if (pagodaBumpTex) textures.push(pagodaBumpTex);

  materials.pagodaLimewash = new THREE.MeshStandardMaterial({
    color: 0xf6f1e7,
    map: pagodaLimeTex,
    bumpMap: pagodaBumpTex,
    bumpScale: 0.042,
    roughness: 0.80,
    metalness: 0.02,
  });

  materials.pagodaCorbelBrick = new THREE.MeshStandardMaterial({
    color: 0xe3dac9,
    map: pagodaLimeTex,
    bumpMap: pagodaBumpTex,
    bumpScale: 0.056,
    roughness: 0.85,
    metalness: 0.03,
  });

  // -------------------------------------------------------------------------
  // 2. Dali Cangshan Cloud-Veined White Marble & Carved Lotus Relief (`苍山点苍白石`)
  // -------------------------------------------------------------------------
  const daliMarbleCanvas = makeCanvas(512, 512);
  const lotusBumpCanvas = makeCanvas(512, 512);
  if (daliMarbleCanvas && lotusBumpCanvas) {
    const ctx = daliMarbleCanvas.getContext('2d');
    const bctx = lotusBumpCanvas.getContext('2d');

    ctx.fillStyle = '#eeede8';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    // Classic Dali `点苍石` ink-cloud landscape veining
    for (let v = 0; v < 24; v++) {
      ctx.beginPath();
      const py = (v * 23 + 12) % 512;
      ctx.moveTo(0, py);
      for (let x = 0; x <= 512; x += 24) {
        const dy = Math.sin(x * 0.016 + v * 1.45) * 18 + Math.cos(x * 0.041 - v * 0.9) * 8;
        ctx.lineTo(x, py + dy);
      }
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(98, 108, 118, 0.19)' : 'rgba(148, 154, 158, 0.14)';
      ctx.lineWidth = 2 + (v % 5) * 1.8;
      ctx.stroke();
    }

    // Carved begonia-frame & lotus relief molding (`海棠池与仰覆莲浮雕`)
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const bx = c * 128;
        const by = r * 128;
        ctx.strokeStyle = 'rgba(128, 130, 126, 0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + 2, by + 2, 124, 124);

        bctx.strokeStyle = '#4a4a4a';
        bctx.lineWidth = 5;
        bctx.strokeRect(bx + 10, by + 10, 108, 108);
        bctx.strokeStyle = '#bcbcbc';
        bctx.lineWidth = 3;
        bctx.strokeRect(bx + 18, by + 18, 92, 92);

        // Central carved lotus rosette inside panel
        bctx.beginPath();
        bctx.arc(bx + 64, by + 64, 24, 0, Math.PI * 2);
        bctx.strokeStyle = '#c8c8c8';
        bctx.lineWidth = 4;
        bctx.stroke();
      }
    }
  }
  const daliMarbleTex = finalizeColorTex(THREE, daliMarbleCanvas, maxAniso, 2, 2);
  const lotusBumpTex = finalizeDataTex(THREE, lotusBumpCanvas, maxAniso, 2, 2);
  if (daliMarbleTex) textures.push(daliMarbleTex);
  if (lotusBumpTex) textures.push(lotusBumpTex);

  materials.daliWhiteMarble = new THREE.MeshStandardMaterial({
    color: 0xf2f0ea,
    map: daliMarbleTex,
    bumpMap: lotusBumpTex,
    bumpScale: 0.018,
    roughness: 0.44,
    metalness: 0.06,
  });

  materials.carvedLotusMarble = new THREE.MeshStandardMaterial({
    color: 0xe9e4d9,
    map: daliMarbleTex,
    bumpMap: lotusBumpTex,
    bumpScale: 0.052,
    roughness: 0.50,
    metalness: 0.05,
  });

  // -------------------------------------------------------------------------
  // 3. Cangshan青石 Courtyard Paving & Ashlar Retaining Masonry (`苍山青石铺地与挡墙`)
  // -------------------------------------------------------------------------
  const courtyardPavingCanvas = makeCanvas(512, 512);
  const courtyardBumpCanvas = makeCanvas(512, 512);
  if (courtyardPavingCanvas && courtyardBumpCanvas) {
    const ctx = courtyardPavingCanvas.getContext('2d');
    const bctx = courtyardBumpCanvas.getContext('2d');
    ctx.fillStyle = '#8b9290';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, 512, 512);

    const tileN = 8;
    const s = 512 / tileN;
    for (let r = 0; r < tileN; r++) {
      for (let c = 0; c < tileN; c++) {
        const x = (c * s + (r % 2) * s * 0.5) % 512;
        const shade = 140 + Math.floor(hash2(r * 17, c * 29) * 28);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 5})`;
        ctx.fillRect(x + 2, r * s + 2, s - 4, s - 4);
        bctx.fillStyle = '#a8a8a8';
        bctx.fillRect(x + 2, r * s + 2, s - 4, s - 4);

        // Subtle dressed-stone chisel streaks
        ctx.fillStyle = 'rgba(220, 224, 222, 0.14)';
        ctx.fillRect(x + 5, r * s + 6, s - 12, 3);
      }
    }
  }
  const courtyardPavingTex = finalizeColorTex(THREE, courtyardPavingCanvas, maxAniso, 14, 14);
  const courtyardBumpTex = finalizeDataTex(THREE, courtyardBumpCanvas, maxAniso, 14, 14);
  if (courtyardPavingTex) textures.push(courtyardPavingTex);
  if (courtyardBumpTex) textures.push(courtyardBumpTex);

  materials.cangshanFlagstone = new THREE.MeshStandardMaterial({
    color: 0xb7beba,
    map: courtyardPavingTex,
    bumpMap: courtyardBumpTex,
    bumpScale: 0.036,
    roughness: 0.78,
    metalness: 0.04,
  });

  materials.cangshanAshlarWall = new THREE.MeshStandardMaterial({
    color: 0x878f8d,
    map: courtyardPavingTex,
    bumpMap: courtyardBumpTex,
    bumpScale: 0.054,
    roughness: 0.86,
    metalness: 0.04,
  });

  // -------------------------------------------------------------------------
  // 4. Dianxi Slate-Blue Clay Tube Roof Tiles (`滇西青黛白灰脊筒板瓦`)
  // -------------------------------------------------------------------------
  const roofTileCanvas = makeCanvas(512, 512);
  const roofBumpCanvas = makeCanvas(512, 512);
  if (roofTileCanvas && roofBumpCanvas) {
    const ctx = roofTileCanvas.getContext('2d');
    const bctx = roofBumpCanvas.getContext('2d');
    ctx.fillStyle = '#29333e';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#505050';
    bctx.fillRect(0, 0, 512, 512);

    const cols = 16;
    const ribW = 512 / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * ribW;
      const g = ctx.createLinearGradient(x, 0, x + ribW, 0);
      g.addColorStop(0, '#1d2630');
      g.addColorStop(0.32, '#435364');
      g.addColorStop(0.52, '#5a6b7e');
      g.addColorStop(0.82, '#27323d');
      g.addColorStop(1, '#182028');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, ribW, 512);

      // Authentic Bai white-lime mortar rib highlight (`白灰瓦陇`)
      ctx.fillStyle = 'rgba(232, 236, 238, 0.22)';
      ctx.fillRect(x + ribW * 0.45, 0, 2.2, 512);

      const bg = bctx.createLinearGradient(x, 0, x + ribW, 0);
      bg.addColorStop(0, '#222222');
      bg.addColorStop(0.5, '#eaeaea');
      bg.addColorStop(1, '#222222');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, ribW, 512);
    }

    for (let r = 0; r < 16; r++) {
      const y = r * 32;
      ctx.fillStyle = 'rgba(14, 20, 26, 0.42)';
      ctx.fillRect(0, y, 512, 2.5);
      bctx.fillStyle = '#363636';
      bctx.fillRect(0, y, 512, 2.2);
    }
  }
  const roofTileTex = finalizeColorTex(THREE, roofTileCanvas, maxAniso, 6, 4);
  const roofBumpTex = finalizeDataTex(THREE, roofBumpCanvas, maxAniso, 6, 4);
  if (roofTileTex) textures.push(roofTileTex);
  if (roofBumpTex) textures.push(roofBumpTex);

  materials.dianxiGreyTile = new THREE.MeshStandardMaterial({
    color: 0x3b4856,
    map: roofTileTex,
    bumpMap: roofBumpTex,
    bumpScale: 0.085,
    roughness: 0.58,
    metalness: 0.14,
  });

  materials.dianxiRidgeTile = new THREE.MeshStandardMaterial({
    color: 0x2a3440,
    roughness: 0.52,
    metalness: 0.18,
  });

  materials.imperialGlazedGoldTile = new THREE.MeshPhysicalMaterial({
    color: 0xdca03d,
    roughness: 0.22,
    metalness: 0.24,
    clearcoat: 0.78,
    clearcoatRoughness: 0.16,
  });

  // -------------------------------------------------------------------------
  // 5. Gilded Bronze Spire, Garuda & Patina Wind-Bells (`鎏金铜刹与青铜风铎`)
  // -------------------------------------------------------------------------
  materials.gildedSpireBronze = new THREE.MeshPhysicalMaterial({
    color: 0xf5c55a,
    emissive: 0x422804,
    emissiveIntensity: 0.18,
    roughness: 0.20,
    metalness: 0.94,
    clearcoat: 0.55,
    clearcoatRoughness: 0.15,
  });

  materials.shrineGildedBuddha = new THREE.MeshPhysicalMaterial({
    color: 0xf8d068,
    emissive: 0x724810,
    emissiveIntensity: 0.46,
    roughness: 0.22,
    metalness: 0.90,
    clearcoat: 0.45,
  });

  materials.patinaBronze = new THREE.MeshStandardMaterial({
    color: 0x4b6c5c,
    roughness: 0.44,
    metalness: 0.76,
  });

  materials.antiqueCastBronze = new THREE.MeshPhysicalMaterial({
    color: 0x5c4a34,
    roughness: 0.34,
    metalness: 0.85,
    clearcoat: 0.24,
  });

  // -------------------------------------------------------------------------
  // 6. Lacquered Cinnabar Columns, Timber & Dianxi Polychrome Architraves (`青绿点金彩画`)
  // -------------------------------------------------------------------------
  const timberGrainCanvas = makeCanvas(256, 256);
  if (timberGrainCanvas) {
    const ctx = timberGrainCanvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      const x = (i / 90) * 256;
      ctx.strokeStyle = i % 2 === 0 ? '#989898' : '#646464';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, 85, x - 4, 170, x, 256);
      ctx.stroke();
    }
  }
  const timberBumpTex = finalizeDataTex(THREE, timberGrainCanvas, maxAniso, 1, 2);
  if (timberBumpTex) textures.push(timberBumpTex);

  materials.templeCinnabarColumn = new THREE.MeshPhysicalMaterial({
    color: 0x82221b,
    bumpMap: timberBumpTex,
    bumpScale: 0.015,
    roughness: 0.38,
    metalness: 0.06,
    clearcoat: 0.36,
    clearcoatRoughness: 0.28,
  });

  materials.dianxiChestnutTimber = new THREE.MeshStandardMaterial({
    color: 0x4c2f20,
    bumpMap: timberBumpTex,
    bumpScale: 0.025,
    roughness: 0.60,
    metalness: 0.06,
  });

  // Authentic Yunnan Dianxi Polychrome Architrave (`青绿点金旋子彩画额枋`)
  const architraveCanvas = makeCanvas(512, 128);
  if (architraveCanvas) {
    const ctx = architraveCanvas.getContext('2d');
    ctx.fillStyle = '#1f4644';
    ctx.fillRect(0, 0, 512, 128);

    // Top & bottom vermilion-gold fillets (`红边金线`)
    ctx.fillStyle = '#7e221b';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 112, 512, 16);
    ctx.fillStyle = '#e8bd58';
    ctx.fillRect(0, 16, 512, 5);
    ctx.fillRect(0, 107, 512, 5);

    // Repeating lotus-scroll medallions (`青绿金线莲瓣旋子`)
    for (let i = 0; i < 4; i++) {
      const cx = 64 + i * 128;
      const cy = 64;
      ctx.fillStyle = '#1d3654';
      ctx.fillRect(cx - 52, 26, 104, 76);
      ctx.strokeStyle = '#e8bd58';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 52, 26, 104, 76);

      // Center gilded Dharma lotus rosette
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = '#2d685c';
      ctx.fill();
      ctx.strokeStyle = '#f2cc6c';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#eab949';
      ctx.fill();
    }
  }
  const architraveTex = finalizeColorTex(THREE, architraveCanvas, maxAniso, 3, 1);
  if (architraveTex) textures.push(architraveTex);

  materials.paintedBracketBeam = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: architraveTex,
    roughness: 0.46,
    metalness: 0.14,
  });

  // Warm Carved Golden Lattice Door (`滇西金木雕花格子门`)
  const latticeCanvas = makeCanvas(256, 512);
  if (latticeCanvas) {
    const ctx = latticeCanvas.getContext('2d');
    ctx.fillStyle = '#eddab4';
    ctx.fillRect(0, 0, 256, 512);

    // Lower carved skirt panel (`裙板与绦环板`)
    ctx.fillStyle = '#562319';
    ctx.fillRect(0, 326, 256, 186);
    ctx.strokeStyle = '#d4a64d';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 344, 220, 148);
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 356, 196, 124);

    // Upper pierced Bai diamond-and-octagon lattice (`三交六椀菱花格心`)
    ctx.strokeStyle = '#562319';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 502);
    ctx.lineWidth = 3.5;
    for (let x = 28; x < 240; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, 324);
      ctx.stroke();
    }
    for (let y = 28; y < 324; y += 28) {
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(246, y);
      ctx.stroke();
    }
    // Diagonal gilded floral accents
    ctx.strokeStyle = 'rgba(182, 124, 48, 0.65)';
    ctx.lineWidth = 2;
    for (let y = 28; y < 300; y += 56) {
      for (let x = 28; x < 220; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 28, y + 28);
        ctx.moveTo(x + 28, y);
        ctx.lineTo(x, y + 28);
        ctx.stroke();
      }
    }
  }
  const latticeTex = finalizeColorTex(THREE, latticeCanvas, maxAniso, 1, 1);
  if (latticeTex) textures.push(latticeTex);

  materials.nanzhaoLatticeDoor = new THREE.MeshStandardMaterial({
    color: 0xfff3da,
    map: latticeTex,
    emissive: 0xffb85c,
    emissiveMap: latticeTex,
    emissiveIntensity: 0.18,
    roughness: 0.52,
    metalness: 0.08,
  });

  // -------------------------------------------------------------------------
  // 7. Bai `"三滴水"` Whitewashed Wall & Rich Ink-Wash Shanshui Frieze (`白族水墨照壁彩绘`)
  // -------------------------------------------------------------------------
  materials.baiWhiteWall = new THREE.MeshStandardMaterial({
    color: 0xf7f5ef,
    bumpMap: pagodaBumpTex,
    bumpScale: 0.014,
    roughness: 0.78,
    metalness: 0.02,
  });

  const baiFriezeCanvas = makeCanvas(1024, 256);
  if (baiFriezeCanvas) {
    const ctx = baiFriezeCanvas.getContext('2d');
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 0, 1024, 256);

    // Double indigo-ink Bai architectural border (`青花墨线回纹边`)
    ctx.strokeStyle = '#223244';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 1000, 232);
    ctx.strokeStyle = '#536c84';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 972, 204);

    // Three refined cartouche panels depicting Cangshan snow peaks, Three Pagodas & Erhai sails
    for (let p = 0; p < 3; p++) {
      const px = 48 + p * 316;
      ctx.strokeStyle = '#2c3f54';
      ctx.lineWidth = 4;
      ctx.strokeRect(px, 40, 292, 176);

      // Soft mountain ink-wash layers
      ctx.fillStyle = 'rgba(64, 88, 112, 0.24)';
      ctx.beginPath();
      ctx.moveTo(px + 8, 204);
      ctx.lineTo(px + 72, 86);
      ctx.lineTo(px + 136, 136);
      ctx.lineTo(px + 208, 72);
      ctx.lineTo(px + 284, 204);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(34, 52, 72, 0.46)';
      ctx.beginPath();
      ctx.moveTo(px + 24, 204);
      ctx.lineTo(px + 108, 118);
      ctx.lineTo(px + 178, 162);
      ctx.lineTo(px + 248, 108);
      ctx.lineTo(px + 284, 204);
      ctx.closePath();
      ctx.fill();

      // Tiny ink pagoda silhouettes in center panel
      if (p === 1) {
        ctx.fillStyle = '#1f2d3c';
        ctx.fillRect(px + 141, 116, 10, 82);
        ctx.fillRect(px + 114, 146, 7, 52);
        ctx.fillRect(px + 172, 146, 7, 52);
      }

      // Red artist chop seal (`朱文印章`)
      ctx.fillStyle = '#a83228';
      ctx.fillRect(px + 254, 54, 18, 18);
    }
  }
  const baiFriezeTex = finalizeColorTex(THREE, baiFriezeCanvas, maxAniso, 1, 1);
  if (baiFriezeTex) textures.push(baiFriezeTex);

  materials.baiInkFrieze = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: baiFriezeTex,
    roughness: 0.66,
    metalness: 0.04,
  });

  // -------------------------------------------------------------------------
  // 8. Inscribed Temple Plaques & Stele Calligraphy (`匾额与“永镇山川”碑刻`)
  // -------------------------------------------------------------------------
  function makePlaqueMaterial(text, bgHex = '#1c2635', borderHex = '#e6b856', textHex = '#f7cf72') {
    const c = makeCanvas(512, 192);
    if (c) {
      const ctx = c.getContext('2d');
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 512, 192);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 10;
      ctx.strokeRect(12, 12, 488, 168);
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, 464, 144);
      ctx.fillStyle = textHex;
      ctx.font = 'bold 74px "Noto Serif SC", "Songti SC", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 256, 100);
    }
    const tex = finalizeColorTex(THREE, c, maxAniso, 1, 1);
    if (tex) textures.push(tex);
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      roughness: 0.34,
      metalness: 0.30,
    });
  }

  materials.plaqueChongsheng = makePlaqueMaterial('崇 圣 寺');
  materials.plaqueYongzhen = makePlaqueMaterial('永 镇 山 川', '#23201c', '#d8ae52', '#f5ce74');
  materials.plaqueFodu = makePlaqueMaterial('佛 都', '#f0ede6', '#5e666e', '#23303d');
  materials.plaqueYutong = makePlaqueMaterial('雨 铜 观 音 殿');
  materials.plaqueJianji = makePlaqueMaterial('建 极 大 钟');

  // Vertical Ming-dynasty Stele `"永镇山川"` (`山海大观石碑`)
  const steleCanvas = makeCanvas(256, 512);
  if (steleCanvas) {
    const ctx = steleCanvas.getContext('2d');
    ctx.fillStyle = '#4e5656';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#9aa3a0';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, 224, 480);
    ctx.strokeStyle = '#d4af5a';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 204, 460);
    ctx.fillStyle = '#f0cc72';
    ctx.font = 'bold 68px "Noto Serif SC", "Songti SC", serif';
    ctx.textAlign = 'center';
    const chars = ['永', '镇', '山', '川'];
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 128, 118 + idx * 94);
    });
  }
  const steleTex = finalizeColorTex(THREE, steleCanvas, maxAniso, 1, 1);
  if (steleTex) textures.push(steleTex);

  materials.yongzhenSteleFace = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: steleTex,
    roughness: 0.50,
    metalness: 0.14,
  });

  // -------------------------------------------------------------------------
  // 9. Lantern Glow (`南诏石灯与檐下宫灯`)
  // -------------------------------------------------------------------------
  materials.lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4ad,
    emissive: 0xffa83e,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.02,
  });

  // -------------------------------------------------------------------------
  // 10. Animated Reflection Pool & Erhai Water (`三塔聚影池与洱海烟波`)
  //     Smooth multi-harmonic specular reflection & zero-Z-fight opaque water
  // -------------------------------------------------------------------------
  const waterTimeUniform = { value: 0 };
  const waterSkyColorUniform = { value: new THREE.Color(0x88bcd8) };
  const waterGlowColorUniform = { value: new THREE.Color(0xfff5de) };
  const waterSunDirUniform = { value: new THREE.Vector3(96, 112, 68).normalize() };
  const waterSunsetMixUniform = { value: 0.22 };

  materials.waterTimeUniform = waterTimeUniform;
  materials.waterSkyColorUniform = waterSkyColorUniform;
  materials.waterGlowColorUniform = waterGlowColorUniform;
  materials.waterSunDirUniform = waterSunDirUniform;
  materials.waterSunsetMixUniform = waterSunsetMixUniform;

  const erhaiWater = new THREE.MeshPhysicalMaterial({
    color: 0x1a5666,
    roughness: 0.12,
    metalness: 0.16,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  });
  erhaiWater.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterTimeUniform;
    shader.uniforms.uSkyCol = waterSkyColorUniform;
    shader.uniforms.uGlowCol = waterGlowColorUniform;
    shader.uniforms.uSunDir = waterSunDirUniform;
    shader.uniforms.uSunsetMix = waterSunsetMixUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        varying vec3 vWorldPosW;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 wpW = modelMatrix * vec4(transformed, 1.0);
        float ripple = sin(wpW.x * 0.18 + uTime * 1.15) * 0.025 + cos(wpW.z * 0.23 - uTime * 0.98) * 0.022;
        transformed.y += ripple;
        vWorldPosW = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec3 uSkyCol;
        uniform vec3 uGlowCol;
        uniform vec3 uSunDir;
        uniform float uSunsetMix;
        varying vec3 vWorldPosW;`
      )
      .replace(
        '#include <dithering_fragment>',
        `
        vec3 viewDirW = normalize(cameraPosition - vWorldPosW);
        float w1 = sin(vWorldPosW.x * 0.58 + uTime * 1.45) * cos(vWorldPosW.z * 0.52 - uTime * 1.12);
        float w2 = sin((vWorldPosW.x * 0.85 + vWorldPosW.z * 0.92) - uTime * 1.85);
        float w3 = cos((vWorldPosW.x * 1.45 - vWorldPosW.z * 1.28) + uTime * 1.32);
        vec3 rippleN = normalize(vec3(w1 * 0.042 + w2 * 0.024 + w3 * 0.015, 1.0, w2 * 0.042 - w1 * 0.024 + w3 * 0.015));
        float fres = pow(clamp(1.0 - max(dot(viewDirW, rippleN), 0.0), 0.0, 1.0), 2.8);
        vec3 refl = reflect(-viewDirW, rippleN);
        float sunTrack = pow(max(dot(normalize(vec3(refl.x, refl.y * 0.42, refl.z)), normalize(uSunDir)), 0.0), 30.0);
        // Three-Pagoda luminous shimmer reflection in the Reflection Pool (三塔聚影波光)
        float poolDist = length(vWorldPosW.xz - vec2(40.0, 22.0));
        float pagodaRefl = smoothstep(14.5, 2.5, poolDist) * (0.20 + 0.06 * sin(vWorldPosW.z * 2.1 + uTime * 1.9));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uSkyCol, fres * 0.68);
        gl_FragColor.rgb += uGlowCol * sunTrack * (0.36 + uSunsetMix * 0.56);
        gl_FragColor.rgb += vec3(0.97, 0.95, 0.90) * pagodaRefl;
        #include <dithering_fragment>`
      );
  };
  materials.erhaiWater = erhaiWater;

  // -------------------------------------------------------------------------
  // 11. Cangshan Terrain, Massif, Feathered Jade-Belt Clouds & Water Lilies
  // -------------------------------------------------------------------------
  const terrainGrainCanvas = makeCanvas(256, 256);
  if (terrainGrainCanvas) {
    const ctx = terrainGrainCanvas.getContext('2d');
    ctx.fillStyle = '#d4d6ce';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const x = hash2(i, 2.3) * 256;
      const y = hash2(i, 7.1) * 256;
      const s = 1.5 + hash2(i, 5.5) * 4.5;
      ctx.fillStyle = hash2(i, 9.7) > 0.5 ? 'rgba(255,255,250,0.12)' : 'rgba(90,104,88,0.12)';
      ctx.fillRect(x, y, s, s);
    }
  }
  const terrainGrainTex = finalizeColorTex(THREE, terrainGrainCanvas, maxAniso, 22, 22);
  if (terrainGrainTex) textures.push(terrainGrainTex);

  materials.piedmontTerrain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: terrainGrainTex,
    roughness: 0.92,
    metalness: 0.02,
  });

  materials.cangshanPeakVertex = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: terrainGrainTex,
    roughness: 0.88,
    metalness: 0.02,
  });

  materials.cangshanGraniteRock = new THREE.MeshStandardMaterial({
    color: 0x6b7477,
    bumpMap: courtyardBumpTex,
    bumpScale: 0.04,
    roughness: 0.88,
    metalness: 0.04,
  });

  // Soft Radial-Feathered FBM AlphaMap for Cangshan Jade-Belt Cloud Ribbons (`苍山玉带云`)
  const cloudAlphaCanvas = makeCanvas(512, 256);
  if (cloudAlphaCanvas) {
    const ctx = cloudAlphaCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 24; i++) {
      const cx = 90 + hash2(i, 1.4) * 332;
      const cy = 78 + hash2(i, 3.8) * 100;
      const rx = 56 + hash2(i, 6.1) * 78;
      const ry = 24 + hash2(i, 8.9) * 42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rg.addColorStop(0, 'rgba(255,255,255,0.42)');
      rg.addColorStop(0.55, 'rgba(255,255,255,0.16)');
      rg.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const cloudAlphaTex = finalizeDataTex(THREE, cloudAlphaCanvas, maxAniso, 1, 1);
  if (cloudAlphaTex) {
    cloudAlphaTex.wrapS = THREE.ClampToEdgeWrapping;
    cloudAlphaTex.wrapT = THREE.ClampToEdgeWrapping;
    textures.push(cloudAlphaTex);
  }

  materials.cloudRibbonMist = new THREE.MeshBasicMaterial({
    color: 0xf4f8fc,
    alphaMap: cloudAlphaTex,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Water Lily Pads & Lotus Blossoms for the Reflection Pool (`聚影池荷叶与睡莲`)
  materials.lilyPadGreen = new THREE.MeshStandardMaterial({
    color: 0x356442,
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  materials.lotusPinkPetal = new THREE.MeshStandardMaterial({
    color: 0xf2a8b8,
    emissive: 0x4a1e28,
    emissiveIntensity: 0.14,
    roughness: 0.44,
    metalness: 0.04,
  });

  materials.sailboatHull = new THREE.MeshStandardMaterial({
    color: 0x5d3d28,
    bumpMap: timberBumpTex,
    bumpScale: 0.02,
    roughness: 0.72,
    metalness: 0.05,
  });

  materials.sailboatCanvas = new THREE.MeshStandardMaterial({
    color: 0xf4efe3,
    roughness: 0.80,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  materials.egretWhite = new THREE.MeshStandardMaterial({
    color: 0xf6f7fa,
    roughness: 0.58,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  materials.koiGold = new THREE.MeshStandardMaterial({
    color: 0xe66828,
    roughness: 0.30,
    metalness: 0.12,
  });

  return {
    materials,
    textures,
    dispose() {
      sharedBotanical.dispose?.();
      for (const t of textures) {
        t?.dispose?.();
      }
      for (const m of Object.values(materials)) {
        if (m && typeof m.dispose === 'function') {
          m.dispose();
        }
      }
    },
  };
}
