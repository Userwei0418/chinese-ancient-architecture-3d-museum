/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * Procedural PBR Material & CanvasTexture Library (Zero External Assets)
 *
 * Architectural Palette of Dianxi Nanzhao & Bai Craftsmanship (`滇西白族与南诏营造色谱`):
 *   1. Limewashed Nanzhao Pagoda Masonry (`白垩灰塑密檐塔砖`): Warm sun-bleached ivory-chalk plaster with subtle weathered brick courses
 *   2. Dali Cangshan Cloud-Veined White Marble (`苍山汉白玉 / 点苍石`): Cool luminous white marble with delicate ink-cloud veins
 *   3. Dianxi Slate-Blue Tube Roof Tiles (`滇西青黛筒板瓦`): Deep indigo-charcoal unglazed clay tiles with lime-ridged joints
 *   4. Gilded Garuda & Pagoda Spire Bronze (`鎏金大鹏金翅鸟与十三天塔刹`): High-anisotropy warm brushed gold-bronze
 *   5. Aged Patina Wind-Bells & Jianji Bell (`南诏青铜风铎与建极大钟`): Verdigris-rimmed antique cast bronze
 *   6. Dianxi Chestnut & Nanmu Timber (`滇西栗木红棕梁柱`): Deep warm walnut-chestnut & cinnabar temple columns
 *   7. Bai Ink-Wash & Tie-Dye Frieze (`白族三滴水照壁水墨山水彩绘`): White plaster bordered with indigo-ink shanshui & camellia motifs
 *   8. Three-Pagoda Reflection Pool & Erhai Shimmer (`三塔聚影池与洱海碧波`): Custom animated GLSL sky/sunset/moon water shader
 */

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return null;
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

  // -------------------------------------------------------------------------
  // 1. Limewashed Nanzhao Pagoda Brick Plaster (`千寻塔白垩灰塑砖墙`)
  // -------------------------------------------------------------------------
  const pagodaLimeCanvas = makeCanvas(512, 512);
  const pagodaBumpCanvas = makeCanvas(512, 512);
  if (pagodaLimeCanvas && pagodaBumpCanvas) {
    const ctx = pagodaLimeCanvas.getContext('2d');
    const bctx = pagodaBumpCanvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#f3efe6');
    grad.addColorStop(0.5, '#ede7db');
    grad.addColorStop(1, '#e4dccd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 512, 512);

    // Subtle underlying Tang brick courses telegraphing softly through limewash
    const rows = 24;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      ctx.fillStyle = 'rgba(175, 164, 146, 0.22)';
      ctx.fillRect(0, y, 512, 1.4);
      bctx.fillStyle = '#686868';
      bctx.fillRect(0, y, 512, 1.8);

      const cols = 8;
      const colW = 512 / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * colW + offset;
        const tone = 232 + ((r * 13 + c * 7) % 15);
        ctx.fillStyle = `rgba(${tone}, ${tone - 5}, ${tone - 13}, 0.36)`;
        ctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
        ctx.fillStyle = 'rgba(170, 158, 140, 0.16)';
        ctx.fillRect(x, y, 1.2, rowH);
        bctx.fillStyle = '#707070';
        bctx.fillRect(x, y, 1.4, rowH);
      }
    }

    // Gentle mineral weathering streaks
    for (let i = 0; i < 90; i++) {
      const wx = (i * 73) % 512;
      const wy = (i * 139) % 512;
      const wh = 28 + (i % 46);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(206, 196, 178, 0.14)' : 'rgba(250, 248, 242, 0.18)';
      ctx.fillRect(wx, wy, 3 + (i % 5), wh);
    }
  }
  const pagodaLimeTex = finalizeColorTex(THREE, pagodaLimeCanvas, maxAniso, 3, 6);
  const pagodaBumpTex = finalizeDataTex(THREE, pagodaBumpCanvas, maxAniso, 3, 6);
  if (pagodaLimeTex) textures.push(pagodaLimeTex);
  if (pagodaBumpTex) textures.push(pagodaBumpTex);

  materials.pagodaLimewash = new THREE.MeshStandardMaterial({
    color: 0xf6f2e9,
    map: pagodaLimeTex,
    bumpMap: pagodaBumpTex,
    bumpScale: 0.035,
    roughness: 0.80,
    metalness: 0.03,
  });

  materials.pagodaCorbelBrick = new THREE.MeshStandardMaterial({
    color: 0xe6dfd0,
    map: pagodaLimeTex,
    bumpMap: pagodaBumpTex,
    bumpScale: 0.045,
    roughness: 0.84,
    metalness: 0.04,
  });

  // -------------------------------------------------------------------------
  // 2. Dali Cangshan Cloud-Veined Marble (`苍山点苍白石 / 汉白玉须弥座`)
  // -------------------------------------------------------------------------
  const daliMarbleCanvas = makeCanvas(512, 512);
  if (daliMarbleCanvas) {
    const ctx = daliMarbleCanvas.getContext('2d');
    ctx.fillStyle = '#ecebe6';
    ctx.fillRect(0, 0, 512, 512);

    // Classic Dali marble ink-wash landscape veins (`点苍石水墨云纹`)
    for (let v = 0; v < 18; v++) {
      ctx.beginPath();
      let py = (v * 31 + 14) % 512;
      ctx.moveTo(0, py);
      for (let x = 0; x <= 512; x += 32) {
        const dy = Math.sin(x * 0.018 + v * 1.4) * 16 + Math.cos(x * 0.042 - v) * 7;
        ctx.lineTo(x, py + dy);
      }
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(116, 124, 132, 0.16)' : 'rgba(154, 158, 160, 0.13)';
      ctx.lineWidth = 2 + (v % 5) * 1.6;
      ctx.stroke();
    }

    // Subtle ashlar stone block joints
    ctx.strokeStyle = 'rgba(138, 140, 136, 0.24)';
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 8; r++) {
      const y = r * 64;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const off = (r % 2) * 64;
      for (let c = 0; c < 4; c++) {
        const x = (c * 128 + off) % 512;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 64);
        ctx.stroke();
      }
    }
  }
  const daliMarbleTex = finalizeColorTex(THREE, daliMarbleCanvas, maxAniso, 2, 2);
  if (daliMarbleTex) textures.push(daliMarbleTex);

  materials.daliWhiteMarble = new THREE.MeshStandardMaterial({
    color: 0xf1efe9,
    map: daliMarbleTex,
    roughness: 0.48,
    metalness: 0.06,
  });

  materials.carvedLotusMarble = new THREE.MeshStandardMaterial({
    color: 0xe8e4da,
    map: daliMarbleTex,
    roughness: 0.54,
    metalness: 0.05,
  });

  // -------------------------------------------------------------------------
  // 3. Cangshan 青石 Courtyard Paving & Stepped Retaining Masonry (`苍山青石铺地与石阶`)
  // -------------------------------------------------------------------------
  const courtyardPavingCanvas = makeCanvas(512, 512);
  if (courtyardPavingCanvas) {
    const ctx = courtyardPavingCanvas.getContext('2d');
    ctx.fillStyle = '#9aa09e';
    ctx.fillRect(0, 0, 512, 512);
    const tileN = 8;
    const s = 512 / tileN;
    for (let r = 0; r < tileN; r++) {
      for (let c = 0; c < tileN; c++) {
        const x = c * s + ((r % 2) * s * 0.5);
        const shade = 146 + ((r * 17 + c * 29) % 24);
        ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 5})`;
        ctx.fillRect((x % 512) + 2, r * s + 2, s - 4, s - 4);
        ctx.strokeStyle = 'rgba(72, 78, 78, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect((x % 512) + 1, r * s + 1, s - 2, s - 2);
      }
    }
  }
  const courtyardPavingTex = finalizeColorTex(THREE, courtyardPavingCanvas, maxAniso, 14, 14);
  if (courtyardPavingTex) textures.push(courtyardPavingTex);

  materials.cangshanFlagstone = new THREE.MeshStandardMaterial({
    color: 0xb6bcba,
    map: courtyardPavingTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  materials.cangshanAshlarWall = new THREE.MeshStandardMaterial({
    color: 0x8f9694,
    map: courtyardPavingTex,
    roughness: 0.85,
    metalness: 0.04,
  });

  // -------------------------------------------------------------------------
  // 4. Dianxi Slate-Blue Clay Tube Tiles (`滇西青黛筒板瓦`)
  // -------------------------------------------------------------------------
  const roofTileCanvas = makeCanvas(512, 512);
  const roofBumpCanvas = makeCanvas(512, 512);
  if (roofTileCanvas && roofBumpCanvas) {
    const ctx = roofTileCanvas.getContext('2d');
    const bctx = roofBumpCanvas.getContext('2d');
    ctx.fillStyle = '#2d3742';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#606060';
    bctx.fillRect(0, 0, 512, 512);

    const cols = 16;
    const ribW = 512 / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * ribW;
      const g = ctx.createLinearGradient(x, 0, x + ribW, 0);
      g.addColorStop(0, '#222b35');
      g.addColorStop(0.35, '#465463');
      g.addColorStop(0.55, '#526273');
      g.addColorStop(0.85, '#2b3540');
      g.addColorStop(1, '#1d252e');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, ribW, 512);

      // Subtle white lime mortar ridge accent characteristic of Bai/Yunnan roofs
      ctx.fillStyle = 'rgba(222, 226, 228, 0.16)';
      ctx.fillRect(x + ribW * 0.46, 0, 1.8, 512);

      const bg = bctx.createLinearGradient(x, 0, x + ribW, 0);
      bg.addColorStop(0, '#303030');
      bg.addColorStop(0.5, '#d8d8d8');
      bg.addColorStop(1, '#303030');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, ribW, 512);
    }

    for (let r = 0; r < 16; r++) {
      const y = r * 32;
      ctx.fillStyle = 'rgba(18, 24, 30, 0.35)';
      ctx.fillRect(0, y, 512, 2.2);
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
    bumpScale: 0.06,
    roughness: 0.62,
    metalness: 0.12,
  });

  materials.dianxiRidgeTile = new THREE.MeshStandardMaterial({
    color: 0x2c3642,
    roughness: 0.56,
    metalness: 0.16,
  });

  // Imperial Glazed Amber-Gold Accent Tile (for `雨铜观音殿` ridge finials)
  materials.imperialGlazedGoldTile = new THREE.MeshPhysicalMaterial({
    color: 0xd89b3c,
    roughness: 0.24,
    metalness: 0.22,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
  });

  // -------------------------------------------------------------------------
  // 5. Gilded Bronze Spire, Garuda & Patina Wind-Bells (`鎏金铜刹与青铜风铎`)
  // -------------------------------------------------------------------------
  materials.gildedSpireBronze = new THREE.MeshPhysicalMaterial({
    color: 0xf4c45a,
    emissive: 0x3a2404,
    emissiveIntensity: 0.16,
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
  });

  materials.shrineGildedBuddha = new THREE.MeshPhysicalMaterial({
    color: 0xf7ce68,
    emissive: 0x6a4310,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.88,
  });

  materials.patinaBronze = new THREE.MeshStandardMaterial({
    color: 0x4d6b5d,
    roughness: 0.46,
    metalness: 0.74,
  });

  materials.antiqueCastBronze = new THREE.MeshStandardMaterial({
    color: 0x5c4b36,
    roughness: 0.38,
    metalness: 0.82,
  });

  // -------------------------------------------------------------------------
  // 6. Tang-Nanzhao & Bai Timberwork (`滇西栗木朱漆柱枋与格子门`)
  // -------------------------------------------------------------------------
  materials.templeCinnabarColumn = new THREE.MeshStandardMaterial({
    color: 0x7e231d,
    roughness: 0.46,
    metalness: 0.08,
  });

  materials.dianxiChestnutTimber = new THREE.MeshStandardMaterial({
    color: 0x4b2e20,
    roughness: 0.62,
    metalness: 0.06,
  });

  materials.paintedBracketBeam = new THREE.MeshStandardMaterial({
    color: 0x2c524c,
    roughness: 0.50,
    metalness: 0.10,
  });

  // Warm Lattice Door (`金木雕花格子门`)
  const latticeCanvas = makeCanvas(256, 512);
  if (latticeCanvas) {
    const ctx = latticeCanvas.getContext('2d');
    ctx.fillStyle = '#ebd9b4';
    ctx.fillRect(0, 0, 256, 512);

    // Lower carved skirt board (`裙板`)
    ctx.fillStyle = '#5a261c';
    ctx.fillRect(0, 336, 256, 176);
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 354, 220, 140);

    // Upper diamond/orthogonal lattice (`菱花格心`)
    ctx.strokeStyle = '#5a261c';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 502);
    ctx.lineWidth = 4;
    for (let x = 28; x < 240; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, 334);
      ctx.stroke();
    }
    for (let y = 28; y < 334; y += 28) {
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(246, y);
      ctx.stroke();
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
    roughness: 0.56,
    metalness: 0.06,
  });

  // -------------------------------------------------------------------------
  // 7. Bai `"三滴水"` Whitewashed Wall & Ink-Wash Frieze (`白族粉墙与水墨山水彩绘`)
  // -------------------------------------------------------------------------
  materials.baiWhiteWall = new THREE.MeshStandardMaterial({
    color: 0xf7f5ef,
    roughness: 0.76,
    metalness: 0.02,
  });

  const baiFriezeCanvas = makeCanvas(1024, 256);
  if (baiFriezeCanvas) {
    const ctx = baiFriezeCanvas.getContext('2d');
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(0, 0, 1024, 256);

    // Indigo-black Bai floral border (`青花墨边`)
    ctx.strokeStyle = '#253444';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 1000, 232);
    ctx.strokeStyle = '#5c7288';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 972, 204);

    // Three cartouche panels depicting Cangshan peaks, pagodas, and camellia scrolls
    for (let p = 0; p < 3; p++) {
      const px = 48 + p * 316;
      ctx.strokeStyle = '#2f4154';
      ctx.lineWidth = 4;
      ctx.strokeRect(px, 42, 292, 172);

      // Misty ink mountains inside panel
      ctx.fillStyle = 'rgba(54, 76, 98, 0.28)';
      ctx.beginPath();
      ctx.moveTo(px + 10, 198);
      ctx.lineTo(px + 78, 92);
      ctx.lineTo(px + 145, 146);
      ctx.lineTo(px + 215, 78);
      ctx.lineTo(px + 282, 198);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(34, 50, 68, 0.46)';
      ctx.beginPath();
      ctx.moveTo(px + 30, 198);
      ctx.lineTo(px + 118, 118);
      ctx.lineTo(px + 186, 168);
      ctx.lineTo(px + 252, 112);
      ctx.lineTo(px + 282, 198);
      ctx.closePath();
      ctx.fill();
    }
  }
  const baiFriezeTex = finalizeColorTex(THREE, baiFriezeCanvas, maxAniso, 1, 1);
  if (baiFriezeTex) textures.push(baiFriezeTex);

  materials.baiInkFrieze = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: baiFriezeTex,
    roughness: 0.68,
    metalness: 0.04,
  });

  // -------------------------------------------------------------------------
  // 8. Inscribed Temple Plaques & Stele Calligraphy (`匾额与“永镇山川”碑刻`)
  // -------------------------------------------------------------------------
  function makePlaqueMaterial(text, bgHex = '#1e2836', borderHex = '#e6b856', textHex = '#f7cf72') {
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
      roughness: 0.36,
      metalness: 0.28,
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
    ctx.fillStyle = '#5c6362';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#8b9492';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, 224, 480);
    ctx.fillStyle = '#e7c36a';
    ctx.font = 'bold 68px "Noto Serif SC", "Songti SC", serif';
    ctx.textAlign = 'center';
    const chars = ['永', '镇', '山', '川'];
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 128, 112 + idx * 96);
    });
  }
  const steleTex = finalizeColorTex(THREE, steleCanvas, maxAniso, 1, 1);
  if (steleTex) textures.push(steleTex);

  materials.yongzhenSteleFace = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: steleTex,
    roughness: 0.56,
    metalness: 0.10,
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

  const erhaiWater = new THREE.MeshStandardMaterial({
    color: 0x1c5968,
    roughness: 0.14,
    metalness: 0.22,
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
        float ripple = sin(wpW.x * 0.22 + uTime * 1.35) * 0.035 + cos(wpW.z * 0.27 - uTime * 1.12) * 0.03;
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
        float w1 = sin(vWorldPosW.x * 0.65 + uTime * 1.65) * cos(vWorldPosW.z * 0.58 - uTime * 1.25);
        float w2 = sin((vWorldPosW.x + vWorldPosW.z) * 1.15 - uTime * 2.05);
        vec3 rippleN = normalize(vec3(w1 * 0.055 + w2 * 0.03, 1.0, w2 * 0.055 - w1 * 0.03));
        float fres = pow(clamp(1.0 - max(dot(viewDirW, rippleN), 0.0), 0.0, 1.0), 3.1);
        vec3 refl = reflect(-viewDirW, rippleN);
        float sunTrack = pow(max(dot(normalize(vec3(refl.x, refl.y * 0.45, refl.z)), normalize(uSunDir)), 0.0), 26.0);
        // Subtle white pagoda shimmer reflection in Three-Pagoda Pool (三塔倒影波光)
        float poolDist = length(vWorldPosW.xz - vec2(40.0, 22.0));
        float pagodaRefl = smoothstep(22.0, 4.0, poolDist) * (0.14 + 0.06 * sin(vWorldPosW.z * 1.8 + uTime * 2.1));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uSkyCol, fres * 0.62);
        gl_FragColor.rgb += uGlowCol * sunTrack * (0.34 + uSunsetMix * 0.52);
        gl_FragColor.rgb += vec3(0.95, 0.93, 0.88) * pagodaRefl;
        #include <dithering_fragment>`
      );
  };
  materials.erhaiWater = erhaiWater;

  // -------------------------------------------------------------------------
  // 11. Cangshan Terrain, Snow Peaks, Pines & Dali Camellias (`苍山雪与滇茶古松`)
  // -------------------------------------------------------------------------
  materials.piedmontTerrain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.90,
    metalness: 0.02,
  });

  materials.cangshanPeakVertex = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.03,
  });

  materials.cangshanGraniteRock = new THREE.MeshStandardMaterial({
    color: 0x6c7578,
    roughness: 0.88,
    metalness: 0.05,
  });

  materials.pineBark = new THREE.MeshStandardMaterial({
    color: 0x4b382a,
    roughness: 0.88,
    metalness: 0.02,
  });

  materials.yunnanPineNeedles = new THREE.MeshStandardMaterial({
    color: 0x2a4d37,
    roughness: 0.78,
    metalness: 0.03,
  });

  materials.willowFoliage = new THREE.MeshStandardMaterial({
    color: 0x567c46,
    roughness: 0.76,
    metalness: 0.03,
  });

  materials.camelliaLeaf = new THREE.MeshStandardMaterial({
    color: 0x264830,
    roughness: 0.56,
    metalness: 0.05,
  });

  materials.camelliaCrimsonBloom = new THREE.MeshStandardMaterial({
    color: 0xc93545,
    roughness: 0.52,
    metalness: 0.04,
  });

  materials.camelliaPinkBloom = new THREE.MeshStandardMaterial({
    color: 0xe88b98,
    roughness: 0.52,
    metalness: 0.04,
  });

  materials.cloudRibbonMist = new THREE.MeshBasicMaterial({
    color: 0xf4f7fa,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  materials.sailboatHull = new THREE.MeshStandardMaterial({
    color: 0x5d3d28,
    roughness: 0.72,
    metalness: 0.05,
  });

  materials.sailboatCanvas = new THREE.MeshStandardMaterial({
    color: 0xf3eee2,
    roughness: 0.80,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  materials.egretWhite = new THREE.MeshStandardMaterial({
    color: 0xf5f6f8,
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  materials.koiGold = new THREE.MeshStandardMaterial({
    color: 0xe66828,
    roughness: 0.34,
    metalness: 0.10,
  });

  return {
    materials,
    textures,
    dispose() {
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
