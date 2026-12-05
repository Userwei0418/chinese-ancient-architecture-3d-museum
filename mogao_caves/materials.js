/**
 * Dunhuang Mogao Caves — Nine-Story Cliff Pavilion & Thousand-Buddha Grottoes
 * (`敦煌莫高窟 · 九层楼与千佛洞窟`, 前秦建元二年 366 / 唐延载二年 695)
 *
 * Museum-Grade 100% Procedural Canvas PBR Material & Botanical Cutout Library
 *   - Supports baked per-vertex Ambient Occlusion (`vertexColors: true`) on sculpted
 *     Jiuquan-conglomerate cliff rock & Mingsha crescent sand dunes
 *   - High-definition 1024px sedimentary strata, yin-yang roof tiles, Tang-Song
 *     mineral polychrome architraves, coffered Zaojing ceilings & golden poplar foliage
 *   - Zero External Assets · Zero 404s · Headless-Safe Canvas Guard
 */

function makeNoopContext() {
  const grad = { addColorStop() {} };
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
          return () => grad;
        }
        if (prop === 'measureText') {
          return () => ({ width: 48 });
        }
        return () => {};
      },
      set() {
        return true;
      },
    }
  );
}

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return {
    width: w,
    height: h,
    getContext: () => makeNoopContext(),
  };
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

export function createMogaoCavesMaterials(THREE, renderer) {
  const disposables = [];
  const track = (item) => {
    if (item) disposables.push(item);
    return item;
  };

  // =========================================================================
  // 1. Jiuquan-Dunhuang Conglomerate Cliff Rock (`鸣沙山酒泉系砂砾岩断崖肌理`, 1024×1024)
  //    Horizontal Quaternary conglomerate gravel strata, calcareous cementation,
  //    wind-scoured honeycomb pockets & vertical unloading fissures + vertexColors AO!
  // =========================================================================
  const cliffCanvas = makeCanvas(1024, 1024);
  const cliffBumpCanvas = makeCanvas(1024, 1024);
  {
    const ctx = cliffCanvas.getContext('2d');
    const bctx = cliffBumpCanvas.getContext('2d');
    ctx.fillStyle = '#c19f78';
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 1024, 1024);

    // Horizontal sedimentary sandstone & gravel beds (`酒泉系水平砂砾岩层理`)
    let yCursor = 0;
    let bandIdx = 0;
    while (yCursor < 1024) {
      const bandH = 14 + hash2(bandIdx, 1.7) * 38;
      const warmShift = (hash2(bandIdx, 4.3) - 0.5) * 40;
      const r = Math.min(234, Math.max(134, Math.round(192 + warmShift)));
      const g = Math.min(202, Math.max(108, Math.round(158 + warmShift * 0.82)));
      const b = Math.min(162, Math.max(82, Math.round(118 + warmShift * 0.62)));
      ctx.fillStyle = `rgba(${r},${g},${b},0.74)`;
      ctx.beginPath();
      ctx.moveTo(0, yCursor);
      for (let x = 0; x <= 1024; x += 32) {
        const wave =
          Math.sin(x * 0.014 + bandIdx * 1.3) * 4.5 +
          Math.cos(x * 0.042 - bandIdx * 0.7) * 1.8;
        ctx.lineTo(x, yCursor + wave);
      }
      ctx.lineTo(1024, yCursor + bandH + 6);
      ctx.lineTo(0, yCursor + bandH + 6);
      ctx.closePath();
      ctx.fill();

      // Bedding-plane overhang shadow & bump relief
      const darkLine = hash2(bandIdx, 7.2) > 0.45;
      ctx.strokeStyle = darkLine ? 'rgba(84, 62, 42, 0.36)' : 'rgba(232, 205, 168, 0.28)';
      ctx.lineWidth = 1.8 + hash2(bandIdx, 6.1) * 2.6;
      const bVal = darkLine ? 38 : 196;
      bctx.strokeStyle = `rgba(${bVal},${bVal},${bVal},0.62)`;
      bctx.lineWidth = 2.4 + hash2(bandIdx, 8.9) * 3.2;
      ctx.beginPath();
      bctx.beginPath();
      for (let x = 0; x <= 1024; x += 24) {
        const wy =
          yCursor +
          Math.sin(x * 0.014 + bandIdx * 1.3) * 4.5 +
          Math.cos(x * 0.042 - bandIdx * 0.7) * 1.8;
        if (x === 0) {
          ctx.moveTo(x, wy);
          bctx.moveTo(x, wy);
        } else {
          ctx.lineTo(x, wy);
          bctx.lineTo(x, wy);
        }
      }
      ctx.stroke();
      bctx.stroke();

      yCursor += bandH;
      bandIdx++;
    }

    // Embedded Gobi fluvial gravel clasts & wind-pitted cavities (`砾石颗粒与风蚀蜂窝凹穴`)
    for (let i = 0; i < 3600; i++) {
      const x = hash2(i, 2.1) * 1024;
      const y = hash2(i, 5.7) * 1024;
      const rx = 1.5 + hash2(i, 9.3) * 6.8;
      const ry = rx * (0.48 + hash2(i, 12.4) * 0.44);
      const tone = hash2(i, 15.8);
      if (tone > 0.44) {
        const v = Math.round(166 + (tone - 0.48) * 86);
        ctx.fillStyle = `rgba(${v},${Math.round(v * 0.85)},${Math.round(v * 0.67)},0.48)`;
        bctx.fillStyle = 'rgba(198,198,198,0.44)';
      } else {
        ctx.fillStyle = 'rgba(86,64,44,0.38)';
        bctx.fillStyle = 'rgba(42,42,42,0.48)';
      }
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (hash2(i, 19.1) - 0.5) * 0.6, 0, Math.PI * 2);
      ctx.fill();
      bctx.beginPath();
      bctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      bctx.fill();
    }

    // Natural vertical unloading fissures (`岩壁自然卸荷裂隙`)
    for (let f = 0; f < 28; f++) {
      let fx = hash2(f, 31.2) * 1024;
      let fy = hash2(f, 37.8) * 360;
      const segs = 8 + Math.floor(hash2(f, 41.5) * 10);
      ctx.strokeStyle = 'rgba(72, 52, 35, 0.36)';
      ctx.lineWidth = 1.4 + hash2(f, 44.1) * 2.0;
      bctx.strokeStyle = 'rgba(26, 26, 26, 0.65)';
      bctx.lineWidth = 3.0;
      ctx.beginPath();
      bctx.beginPath();
      ctx.moveTo(fx, fy);
      bctx.moveTo(fx, fy);
      for (let s = 0; s < segs; s++) {
        fx += (hash2(f * 13 + s, 3.3) - 0.5) * 26;
        fy += 32 + hash2(f * 13 + s, 7.7) * 42;
        ctx.lineTo(fx, fy);
        bctx.lineTo(fx, fy);
      }
      ctx.stroke();
      bctx.stroke();
    }
  }
  const cliffTex = track(finalizeColorTex(THREE, cliffCanvas, renderer, 4, 2));
  const cliffBump = track(finalizeDataTex(THREE, cliffBumpCanvas, renderer, 4, 2));

  // Vertex-colored cliff material (`vertexColors: true` multiplies baked AO & strata tint)
  const cliffRock = track(
    new THREE.MeshStandardMaterial({
      map: cliffTex,
      bumpMap: cliffBump,
      bumpScale: 0.32,
      roughness: 0.92,
      metalness: 0.02,
      vertexColors: true,
    })
  );

  // Non-vertex-color cliff rock for carved rock jambs, cave chambers & backing massifs
  const cliffRockDark = track(
    new THREE.MeshStandardMaterial({
      map: cliffTex,
      bumpMap: cliffBump,
      bumpScale: 0.28,
      color: 0x9b7e5e,
      roughness: 0.94,
      metalness: 0.02,
    })
  );

  // =========================================================================
  // 2. Mingsha Singing Sand Dunes (`鸣沙山五色金沙风纹肌理`, 1024×1024 + vertexColors)
  // =========================================================================
  const sandCanvas = makeCanvas(1024, 1024);
  const sandBumpCanvas = makeCanvas(1024, 1024);
  {
    const ctx = sandCanvas.getContext('2d');
    const bctx = sandBumpCanvas.getContext('2d');
    const baseGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
    baseGrad.addColorStop(0, '#e6c388');
    baseGrad.addColorStop(0.5, '#ddb372');
    baseGrad.addColorStop(1, '#d1a261');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 1024, 1024);

    // Aeolian wind-blown asymmetric sand ripples (`大漠风成沙波纹`)
    for (let row = 0; row < 96; row++) {
      const y0 = (row / 96) * 1024;
      ctx.strokeStyle =
        row % 2 === 0 ? 'rgba(250, 226, 178, 0.36)' : 'rgba(162, 116, 62, 0.30)';
      ctx.lineWidth = 3.6;
      bctx.strokeStyle =
        row % 2 === 0 ? 'rgba(210,210,210,0.52)' : 'rgba(54,54,54,0.52)';
      bctx.lineWidth = 4.2;
      ctx.beginPath();
      bctx.beginPath();
      for (let x = 0; x <= 1024; x += 24) {
        const wy =
          y0 +
          Math.sin(x * 0.0184 + row * 0.38) * 4.2 +
          Math.cos(x * 0.0368 - row * 0.21) * 1.6;
        if (x === 0) {
          ctx.moveTo(x, wy);
          bctx.moveTo(x, wy);
        } else {
          ctx.lineTo(x, wy);
          bctx.lineTo(x, wy);
        }
      }
      ctx.stroke();
      bctx.stroke();
    }

    // Five-color mineral sand grains (`鸣沙五色细沙星点`: red, yellow, green, white, black)
    const sparkleColors = [
      'rgba(242, 206, 142, 0.38)',
      'rgba(204, 116, 82, 0.26)',
      'rgba(248, 240, 218, 0.30)',
      'rgba(148, 134, 98, 0.26)',
      'rgba(92, 76, 62, 0.18)',
    ];
    for (let i = 0; i < 3200; i++) {
      const x = hash2(i, 3.9) * 1024;
      const y = hash2(i, 8.1) * 1024;
      ctx.fillStyle = sparkleColors[i % sparkleColors.length];
      ctx.fillRect(x, y, 2.0, 2.0);
    }
  }
  const sandTex = track(finalizeColorTex(THREE, sandCanvas, renderer, 10, 10));
  const sandBump = track(finalizeDataTex(THREE, sandBumpCanvas, renderer, 10, 10));

  const mingshaSand = track(
    new THREE.MeshStandardMaterial({
      map: sandTex,
      bumpMap: sandBump,
      bumpScale: 0.12,
      roughness: 0.85,
      metalness: 0.03,
      vertexColors: true,
    })
  );

  const mingshaSandPlain = track(
    new THREE.MeshStandardMaterial({
      map: sandTex,
      bumpMap: sandBump,
      bumpScale: 0.10,
      roughness: 0.86,
      metalness: 0.03,
    })
  );

  // =========================================================================
  // 3. Dunhuang Battered Red-Ochre Masonry Wall & Rammed Earth (`九层楼收分大红墙与汉唐夯土塔墙`)
  // =========================================================================
  const redWallCanvas = makeCanvas(512, 512);
  const redWallBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = redWallCanvas.getContext('2d');
    const bctx = redWallBumpCanvas.getContext('2d');
    ctx.fillStyle = '#923325';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    // Subtle horizontal rammed-earth lift courses (`版筑夯土层印`)
    for (let r = 0; r < 20; r++) {
      const ry = (r / 20) * 512;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(164, 62, 44, 0.16)' : 'rgba(112, 34, 24, 0.16)';
      ctx.fillRect(0, ry, 512, 24);
      bctx.fillStyle = 'rgba(62,62,62,0.28)';
      bctx.fillRect(0, ry, 512, 2);
    }

    // Sun-baked mineral iron-oxide plaster clouds (`铁红矿物土麻刀草泥批荡`)
    for (let i = 0; i < 720; i++) {
      const x = hash2(i, 1.9) * 512;
      const y = hash2(i, 6.3) * 512;
      const r = 8 + hash2(i, 9.7) * 32;
      const delta = Math.round((hash2(i, 13.1) - 0.5) * 28);
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(
        0,
        `rgba(${146 + delta},${52 + Math.round(delta * 0.45)},${38 + Math.round(delta * 0.35)},0.32)`
      );
      grad.addColorStop(1, 'rgba(146,52,38,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const bv = Math.round(128 + delta * 1.5);
      bctx.fillStyle = `rgba(${bv},${bv},${bv},0.25)`;
      ctx.beginPath();
      bctx.beginPath();
      bctx.arc(x, y, r * 0.58, 0, Math.PI * 2);
      bctx.fill();
    }

    // Desert ochre dust patina near wall base
    const dustGrad = ctx.createLinearGradient(0, 380, 0, 512);
    dustGrad.addColorStop(0, 'rgba(188, 150, 108, 0)');
    dustGrad.addColorStop(1, 'rgba(188, 150, 108, 0.34)');
    ctx.fillStyle = dustGrad;
    ctx.fillRect(0, 380, 512, 132);
  }
  const redWallTex = track(finalizeColorTex(THREE, redWallCanvas, renderer, 2, 3));
  const redWallBump = track(finalizeDataTex(THREE, redWallBumpCanvas, renderer, 2, 3));

  const redOchreWall = track(
    new THREE.MeshStandardMaterial({
      map: redWallTex,
      bumpMap: redWallBump,
      bumpScale: 0.11,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  // Ancient Dunhuang Rammed-Earth & Whitewashed Stupa Materials (`敦煌古夯土塔与西夏白塔肌理`)
  const earthCanvas = makeCanvas(512, 512);
  {
    const ctx = earthCanvas.getContext('2d');
    ctx.fillStyle = '#c8aa82';
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 28; r++) {
      const y = (r / 28) * 512;
      const d = Math.round((hash2(r, 4.1) - 0.5) * 22);
      ctx.fillStyle = `rgb(${198 + d},${168 + d},${128 + d})`;
      ctx.fillRect(0, y, 512, 512 / 28);
      ctx.fillStyle = 'rgba(116, 92, 64, 0.28)';
      ctx.fillRect(0, y, 512, 2);
    }
    for (let i = 0; i < 900; i++) {
      const x = hash2(i, 2.8) * 512;
      const y = hash2(i, 7.6) * 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(235,216,186,0.22)' : 'rgba(128,98,66,0.22)';
      ctx.fillRect(x, y, 3, 2);
    }
  }
  const earthTex = track(finalizeColorTex(THREE, earthCanvas, renderer, 2, 2));

  const rammedEarth = track(
    new THREE.MeshStandardMaterial({
      map: earthTex,
      bumpMap: redWallBump,
      bumpScale: 0.12,
      roughness: 0.90,
      metalness: 0.02,
    })
  );

  const whiteStupa = track(
    new THREE.MeshStandardMaterial({
      map: earthTex,
      bumpMap: redWallBump,
      bumpScale: 0.07,
      color: 0xf0e6d4,
      roughness: 0.80,
      metalness: 0.02,
    })
  );

  // =========================================================================
  // 4. Tang-Song Cinnabar & Aged Desert Timber (`唐宋土朱红大木作与千年胡杨木`)
  // =========================================================================
  const timberCanvas = makeCanvas(256, 512);
  {
    const ctx = timberCanvas.getContext('2d');
    ctx.fillStyle = '#82271d';
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 220; i++) {
      const x = hash2(i, 2.5) * 256;
      const w = 1 + hash2(i, 5.2) * 3.5;
      const dark = hash2(i, 8.8) > 0.5;
      ctx.fillStyle = dark ? 'rgba(52, 12, 8, 0.26)' : 'rgba(164, 60, 42, 0.22)';
      ctx.fillRect(x, 0, w, 512);
    }
  }
  const timberTex = track(finalizeColorTex(THREE, timberCanvas, renderer, 1, 2));

  const cinnabarTimber = track(
    new THREE.MeshStandardMaterial({
      map: timberTex,
      roughness: 0.52,
      metalness: 0.06,
    })
  );

  const weatheredWoodCanvas = makeCanvas(256, 512);
  {
    const ctx = weatheredWoodCanvas.getContext('2d');
    ctx.fillStyle = '#6e4b32';
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 260; i++) {
      const x = hash2(i, 3.1) * 256;
      const w = 1 + hash2(i, 7.4) * 3.2;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(40, 25, 15, 0.30)' : 'rgba(146, 104, 70, 0.24)';
      ctx.fillRect(x, 0, w, 512);
    }
  }
  const weatheredWoodTex = track(finalizeColorTex(THREE, weatheredWoodCanvas, renderer, 2, 2));

  const weatheredTimber = track(
    new THREE.MeshStandardMaterial({
      map: weatheredWoodTex,
      roughness: 0.78,
      metalness: 0.03,
    })
  );

  // =========================================================================
  // 5. High-Relief Grey-Black Yin-Yang Roof Tiles (`唐宋青灰筒板瓦阴阳瓦垄`, 1024×1024)
  // =========================================================================
  const tileCanvas = makeCanvas(1024, 1024);
  const tileBumpCanvas = makeCanvas(1024, 1024);
  {
    const ctx = tileCanvas.getContext('2d');
    const bctx = tileBumpCanvas.getContext('2d');
    ctx.fillStyle = '#31363b';
    ctx.fillRect(0, 0, 1024, 1024);
    bctx.fillStyle = '#585858';
    bctx.fillRect(0, 0, 1024, 1024);

    const cols = 24;
    const colW = 1024 / cols;
    for (let c = 0; c < cols; c++) {
      const x0 = c * colW;
      // Pan tile (`仰板瓦` trough)
      const panGrad = ctx.createLinearGradient(x0, 0, x0 + colW, 0);
      panGrad.addColorStop(0, '#24282c');
      panGrad.addColorStop(0.5, '#3b4148');
      panGrad.addColorStop(1, '#23272b');
      ctx.fillStyle = panGrad;
      ctx.fillRect(x0, 0, colW, 1024);

      // Semicylindrical cover ridge (`筒瓦` rib)
      const ribW = colW * 0.44;
      const rx = x0 + (colW - ribW) * 0.5;
      const ribGrad = ctx.createLinearGradient(rx, 0, rx + ribW, 0);
      ribGrad.addColorStop(0, '#2d3136');
      ribGrad.addColorStop(0.45, '#646c75');
      ribGrad.addColorStop(1, '#262a2e');
      ctx.fillStyle = ribGrad;
      ctx.fillRect(rx, 0, ribW, 1024);

      const bGrad = bctx.createLinearGradient(rx, 0, rx + ribW, 0);
      bGrad.addColorStop(0, '#787878');
      bGrad.addColorStop(0.5, '#f2f2f2');
      bGrad.addColorStop(1, '#787878');
      bctx.fillStyle = bGrad;
      bctx.fillRect(rx, 0, ribW, 1024);

      // Subtle Dunhuang desert ochre dust settled along tile valleys
      ctx.fillStyle = 'rgba(188, 152, 106, 0.13)';
      ctx.fillRect(x0 + 1.5, 0, colW * 0.22, 1024);
    }

    // Horizontal overlapping tile courses (`瓦垄叠涩横缝`)
    for (let r = 0; r < 32; r++) {
      const y = (r / 32) * 1024;
      ctx.fillStyle = 'rgba(15, 17, 19, 0.46)';
      ctx.fillRect(0, y, 1024, 3.2);
      bctx.fillStyle = 'rgba(28, 28, 28, 0.65)';
      bctx.fillRect(0, y, 1024, 3.8);
    }
  }
  const roofTileTex = track(finalizeColorTex(THREE, tileCanvas, renderer, 4, 3));
  const roofTileBump = track(finalizeDataTex(THREE, tileBumpCanvas, renderer, 4, 3));

  const greyRoofTile = track(
    new THREE.MeshStandardMaterial({
      map: roofTileTex,
      bumpMap: roofTileBump,
      bumpScale: 0.20,
      roughness: 0.62,
      metalness: 0.10,
      side: THREE.DoubleSide,
    })
  );

  // Glazed Peacock-Green Trim Ridge (`九层楼孔雀绿琉璃剪边与正脊吻兽`)
  const glazedTeal = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1d7066,
      roughness: 0.20,
      metalness: 0.10,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
    })
  );

  // Sculpted Grey-Charcoal Terra-Cotta Ridge & Chiwen Material (`唐宋灰陶吻兽脊饰`)
  const darkTileRidge = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      roughness: 0.56,
      metalness: 0.14,
    })
  );

  // =========================================================================
  // 6. Tang-Song Polychrome Dougong & Floral Beam Architrave (`盛唐宝相花青绿晕染彩画额枋`)
  // =========================================================================
  const beamPaintCanvas = makeCanvas(1024, 256);
  {
    const ctx = beamPaintCanvas.getContext('2d');
    ctx.fillStyle = '#7c221a';
    ctx.fillRect(0, 0, 1024, 256);

    // Mineral malachite green & azurite blue stepped halo bands (`石绿石青退晕锦带`)
    ctx.fillStyle = '#1f5c4d';
    ctx.fillRect(0, 18, 1024, 42);
    ctx.fillStyle = '#388772';
    ctx.fillRect(0, 32, 1024, 18);

    ctx.fillStyle = '#1d4166';
    ctx.fillRect(0, 196, 1024, 42);
    ctx.fillStyle = '#326394';
    ctx.fillRect(0, 206, 1024, 18);

    ctx.fillStyle = '#e0b452';
    ctx.fillRect(0, 60, 1024, 5);
    ctx.fillRect(0, 191, 1024, 5);

    // Ornate Tang Bao-xiang lotus medallions (`盛唐团窠宝相花与卷草纹`)
    for (let m = 0; m < 8; m++) {
      const cx = (m + 0.5) * 128;
      const cy = 128;
      ctx.fillStyle = '#246655';
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e8be62';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.fillStyle = p % 2 === 0 ? '#cf4b32' : '#f2dca0';
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(a) * 21,
          cy + Math.sin(a) * 21,
          14,
          7.5,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = '#f6cf70';
      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const beamPaintTex = track(finalizeColorTex(THREE, beamPaintCanvas, renderer, 3, 1));

  const paintedBeam = track(
    new THREE.MeshStandardMaterial({
      map: beamPaintTex,
      roughness: 0.48,
      metalness: 0.08,
    })
  );

  // =========================================================================
  // 7. Dunhuang Mineral Cave Fresco & Coffered Ceiling (`盛唐青绿经变壁画与三兔莲花藻井`)
  // =========================================================================
  const frescoCanvas = makeCanvas(512, 512);
  {
    const ctx = frescoCanvas.getContext('2d');
    ctx.fillStyle = '#d7bf97';
    ctx.fillRect(0, 0, 512, 512);

    const bandColors = ['#296859', '#a23b29', '#244b6d', '#cc9846'];
    for (let row = 0; row < 6; row++) {
      const ry = 20 + row * 80;
      ctx.fillStyle = 'rgba(158, 60, 43, 0.18)';
      ctx.fillRect(14, ry, 484, 70);
      for (let col = 0; col < 10; col++) {
        const cx = 36 + col * 48;
        const cy = ry + 35;
        const haloCol = bandColors[(row + col) % bandColors.length];
        ctx.fillStyle = haloCol;
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 16.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#e8c170';
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 8.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f4e1c4';
        ctx.beginPath();
        ctx.moveTo(cx - 8.5, cy + 15);
        ctx.quadraticCurveTo(cx, cy - 8, cx + 8.5, cy + 15);
        ctx.closePath();
        ctx.fill();
      }
    }

    for (let i = 0; i < 360; i++) {
      const x = hash2(i, 4.4) * 512;
      const y = hash2(i, 9.2) * 512;
      const r = 6 + hash2(i, 14.7) * 20;
      ctx.fillStyle = 'rgba(194, 164, 120, 0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const frescoTex = track(finalizeColorTex(THREE, frescoCanvas, renderer, 1, 1));

  const frescoWall = track(
    new THREE.MeshStandardMaterial({
      map: frescoTex,
      roughness: 0.80,
      metalness: 0.04,
      emissive: 0x3d2714,
      emissiveIntensity: 0.20,
    })
  );

  // Coffered Cave Ceiling Medallion (`敦煌覆斗顶三兔莲花藻井`)
  const zaojingCanvas = makeCanvas(512, 512);
  {
    const ctx = zaojingCanvas.getContext('2d');
    ctx.fillStyle = '#1d3a54';
    ctx.fillRect(0, 0, 512, 512);

    const borders = [
      { inset: 16, color: '#9c3626' },
      { inset: 44, color: '#2a6d5c' },
      { inset: 74, color: '#d8aa50' },
      { inset: 86, color: '#1a334a' },
    ];
    for (const b of borders) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.inset, b.inset, 512 - b.inset * 2, 512 - b.inset * 2);
    }

    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#9e3828';
    ctx.fillRect(-118, -118, 236, 236);
    ctx.fillStyle = '#296b59';
    ctx.fillRect(-96, -96, 192, 192);
    ctx.restore();

    ctx.fillStyle = '#e5be68';
    ctx.beginPath();
    ctx.arc(256, 256, 68, 0, Math.PI * 2);
    ctx.fill();
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      ctx.fillStyle = p % 2 === 0 ? '#b9432f' : '#2d7462';
      ctx.beginPath();
      ctx.ellipse(
        256 + Math.cos(a) * 38,
        256 + Math.sin(a) * 38,
        22,
        10,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = '#f6df9e';
    ctx.beginPath();
    ctx.arc(256, 256, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  const zaojingTex = track(finalizeColorTex(THREE, zaojingCanvas, renderer, 1, 1));

  const zaojingCeiling = track(
    new THREE.MeshStandardMaterial({
      map: zaojingTex,
      roughness: 0.70,
      metalness: 0.08,
      emissive: 0x2f2215,
      emissiveIntensity: 0.24,
    })
  );

  // =========================================================================
  // 8. Colossal Maitreya Buddha Materials (`35.5米石胎泥塑弥勒大佛贴金与矿物彩绘袈裟`)
  // =========================================================================
  const buddhaGold = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6bc6c,
      roughness: 0.30,
      metalness: 0.66,
      emissive: 0x3d280b,
      emissiveIntensity: 0.18,
    })
  );

  const buddhaSkinGold = track(
    new THREE.MeshStandardMaterial({
      color: 0xeac782,
      roughness: 0.38,
      metalness: 0.42,
      emissive: 0x3b260c,
      emissiveIntensity: 0.18,
    })
  );

  const buddhaRobeRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xaa3b27,
      roughness: 0.64,
      metalness: 0.06,
      emissive: 0x280d07,
      emissiveIntensity: 0.14,
    })
  );

  const buddhaRobeTeal = track(
    new THREE.MeshStandardMaterial({
      color: 0x296e5b,
      roughness: 0.62,
      metalness: 0.06,
      emissive: 0x0a211a,
      emissiveIntensity: 0.14,
    })
  );

  const gildedFinial = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4cc64,
      roughness: 0.16,
      metalness: 0.94,
    })
  );

  const darkBronze = track(
    new THREE.MeshStandardMaterial({
      color: 0x3a3026,
      roughness: 0.40,
      metalness: 0.80,
    })
  );

  // =========================================================================
  // 9. Forecourt Sandstone Paving & Carved Stone (`礼佛广场砂岩方砖与雕花石材`)
  // =========================================================================
  const pavingCanvas = makeCanvas(512, 512);
  const pavingBumpCanvas = makeCanvas(512, 512);
  {
    const ctx = pavingCanvas.getContext('2d');
    const bctx = pavingBumpCanvas.getContext('2d');
    ctx.fillStyle = '#c5af8d';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, 512, 512);

    const grid = 8;
    const cell = 512 / grid;
    for (let r = 0; r < grid; r++) {
      const stagger = (r % 2) * (cell * 0.5);
      for (let c = -1; c <= grid; c++) {
        const x = c * cell + stagger;
        const y = r * cell;
        const delta = Math.round((hash2(r * 17 + c, 2.7) - 0.5) * 22);
        ctx.fillStyle = `rgb(${196 + delta},${174 + delta},${140 + delta})`;
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        ctx.strokeStyle = 'rgba(110, 92, 68, 0.50)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);

        bctx.strokeStyle = '#343434';
        bctx.lineWidth = 2.6;
        bctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
      }
    }
  }
  const pavingTex = track(finalizeColorTex(THREE, pavingCanvas, renderer, 14, 14));
  const pavingBump = track(finalizeDataTex(THREE, pavingBumpCanvas, renderer, 14, 14));

  const sandstonePaving = track(
    new THREE.MeshStandardMaterial({
      map: pavingTex,
      bumpMap: pavingBump,
      bumpScale: 0.07,
      roughness: 0.85,
      metalness: 0.02,
    })
  );

  // Carved Sandstone (`须弥座、经幢、古石桥与石狮雕花砂岩`)
  const carvedStoneCanvas = makeCanvas(512, 512);
  {
    const ctx = carvedStoneCanvas.getContext('2d');
    ctx.fillStyle = '#cbb899';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 820; i++) {
      const x = hash2(i, 2.3) * 512;
      const y = hash2(i, 6.9) * 512;
      const r = 2 + hash2(i, 11.2) * 12;
      const d = Math.round((hash2(i, 15.4) - 0.5) * 26);
      ctx.fillStyle = `rgba(${202 + d},${182 + d},${151 + d},0.36)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const carvedStoneTex = track(finalizeColorTex(THREE, carvedStoneCanvas, renderer, 2, 2));

  const carvedSandstone = track(
    new THREE.MeshStandardMaterial({
      map: carvedStoneTex,
      bumpMap: redWallBump,
      bumpScale: 0.06,
      roughness: 0.76,
      metalness: 0.03,
    })
  );

  // Natural Gobi Boulder Stone (`戈壁风蚀顽石`)
  const naturalBoulder = track(
    new THREE.MeshStandardMaterial({
      map: cliffTex,
      bumpMap: cliffBump,
      bumpScale: 0.18,
      color: 0xc2a782,
      roughness: 0.90,
      metalness: 0.02,
    })
  );

  // =========================================================================
  // 10. Dangquan Oasis Stream Water (`宕泉河清流`)
  // =========================================================================
  const waterCanvas = makeCanvas(256, 256);
  const waterBumpCanvas = makeCanvas(256, 256);
  {
    const ctx = waterCanvas.getContext('2d');
    const bctx = waterBumpCanvas.getContext('2d');
    ctx.fillStyle = '#2b6662';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 110; i++) {
      const x = hash2(i, 1.4) * 256;
      const y = hash2(i, 5.8) * 256;
      const rx = 14 + hash2(i, 9.1) * 28;
      ctx.strokeStyle = 'rgba(162, 222, 214, 0.20)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? 'rgba(216,216,216,0.42)' : 'rgba(48,48,48,0.42)';
      bctx.lineWidth = 2.4;
      bctx.beginPath();
      bctx.ellipse(x, y, rx, rx * 0.28, 0, 0, Math.PI * 2);
      bctx.stroke();
    }
  }
  const oasisWaterTex = track(finalizeColorTex(THREE, waterCanvas, renderer, 3, 12));
  const oasisWaterBump = track(finalizeDataTex(THREE, waterBumpCanvas, renderer, 3, 12));

  const oasisWater = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2b6662,
      map: oasisWaterTex,
      bumpMap: oasisWaterBump,
      bumpScale: 0.05,
      roughness: 0.12,
      metalness: 0.06,
      clearcoat: 0.94,
      clearcoatRoughness: 0.09,
      transparent: true,
      opacity: 0.88,
    })
  );

  // =========================================================================
  // 11. Golden Euphrates Poplar Alpha-Cutout Leaf Spray (`大漠金秋胡杨镂空叶簇`, 512×512)
  // =========================================================================
  const poplarCanvas = makeCanvas(512, 512);
  {
    const ctx = poplarCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    ctx.strokeStyle = '#68482b';
    ctx.lineWidth = 5.0;
    const twigs = [
      [256, 476, 256, 68],
      [256, 384, 118, 168],
      [256, 384, 396, 168],
      [256, 286, 88, 98],
      [256, 286, 424, 98],
      [256, 200, 152, 52],
      [256, 200, 360, 52],
    ];
    for (const [x1, y1, x2, y2] of twigs) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 - 44, x2, y2);
      ctx.stroke();
    }

    const leafPalette = [
      '#f6c43c',
      '#e9a624',
      '#fbd65a',
      '#d8891b',
      '#eeb933',
      '#cc7918',
      '#ffe178',
    ];
    for (let i = 0; i < 128; i++) {
      const ang = hash2(i, 2.2) * Math.PI * 2;
      const dist = Math.pow(hash2(i, 6.4), 0.62) * 198;
      const lx = 256 + Math.cos(ang) * dist;
      const ly = 242 + Math.sin(ang) * dist * 0.88;
      const rot = ang + (hash2(i, 10.9) - 0.5) * 0.95;
      const lw = 22 + hash2(i, 14.3) * 18;
      const lh = lw * 1.24;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = leafPalette[i % leafPalette.length];
      ctx.beginPath();
      ctx.moveTo(0, -lh * 0.56);
      ctx.quadraticCurveTo(lw * 0.70, -lh * 0.1, lw * 0.48, lh * 0.26);
      ctx.quadraticCurveTo(0, lh * 0.56, 0, lh * 0.45);
      ctx.quadraticCurveTo(0, lh * 0.56, -lw * 0.48, lh * 0.26);
      ctx.quadraticCurveTo(-lw * 0.70, -lh * 0.1, 0, -lh * 0.56);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(136, 80, 14, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -lh * 0.42);
      ctx.lineTo(0, lh * 0.38);
      ctx.stroke();
      ctx.restore();
    }
  }
  const poplarLeafTex = track(finalizeColorTex(THREE, poplarCanvas, renderer, 1, 1));
  poplarLeafTex.wrapS = THREE.ClampToEdgeWrapping;
  poplarLeafTex.wrapT = THREE.ClampToEdgeWrapping;

  const poplarFoliage = track(
    new THREE.MeshStandardMaterial({
      map: poplarLeafTex,
      alphaTest: 0.26,
      side: THREE.DoubleSide,
      roughness: 0.64,
      metalness: 0.02,
    })
  );

  // Oasis Golden-Olive Reed Tuft (`宕泉沙洲芦苇草丛`)
  const oasisGrass = track(
    new THREE.MeshStandardMaterial({
      color: 0x8b944e,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  // =========================================================================
  // 12. Lattice Windows, Recessed Dark Apertures, Plaques & Palace Lanterns
  // =========================================================================
  const windowCanvas = makeCanvas(256, 256);
  {
    const ctx = windowCanvas.getContext('2d');
    ctx.fillStyle = '#edd6a8';
    ctx.fillRect(0, 0, 256, 256);

    // Traditional Tang/Song `直棂窗 / 隔扇菱花窗` lattice
    ctx.strokeStyle = '#6e1f16';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 246);
    ctx.lineWidth = 4.5;
    for (let i = 1; i < 10; i++) {
      const p = (i / 10) * 256;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 256);
      ctx.stroke();
    }
    for (let j = 1; j < 5; j++) {
      const q = (j / 5) * 256;
      ctx.beginPath();
      ctx.moveTo(0, q);
      ctx.lineTo(256, q);
      ctx.stroke();
    }
    // Lower skirt panel (`裙板`)
    ctx.fillStyle = '#752118';
    ctx.fillRect(8, 192, 240, 58);
    ctx.strokeStyle = '#d9ac52';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(20, 202, 216, 38);
  }
  const latticeTex = track(finalizeColorTex(THREE, windowCanvas, renderer, 2, 1));

  const latticeWindow = track(
    new THREE.MeshStandardMaterial({
      map: latticeTex,
      roughness: 0.56,
      metalness: 0.04,
      emissive: 0xffaa4c,
      emissiveIntensity: 0.14,
    })
  );

  const darkAperture = track(
    new THREE.MeshStandardMaterial({
      color: 0x1a130e,
      roughness: 0.95,
      metalness: 0.0,
    })
  );

  const lanternGlow = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe6b8,
      roughness: 0.34,
      metalness: 0.02,
      emissive: 0xff9d3b,
      emissiveIntensity: 0.48,
    })
  );

  function createPlaqueMaterial(textZh, bgHex = '#1c2536', borderHex = '#e6bb5c') {
    const c = makeCanvas(512, 192);
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 11;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.lineWidth = 3;
    ctx.strokeRect(23, 23, 466, 146);

    ctx.fillStyle = '#f8d67e';
    ctx.font = 'bold 78px "Noto Serif SC", "Songti SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const spaced = String(textZh).split('').join(' ');
    ctx.fillText(spaced, 256, 98);

    const tex = track(finalizeColorTex(THREE, c, renderer, 1, 1));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.36,
        metalness: 0.28,
      })
    );
  }

  const plaqueMogao = createPlaqueMaterial('莫高窟', '#1a2332', '#e6bb5c');
  const plaqueShishi = createPlaqueMaterial('石室宝藏', '#1a2332', '#e6bb5c');
  const plaqueJiuceng = createPlaqueMaterial('北大像阁', '#5c1812', '#ecc368');
  const plaqueWeiguan = createPlaqueMaterial('第一伟观', '#1c2536', '#ecc368');
  const plaqueCangjing = createPlaqueMaterial('藏经洞', '#222830', '#e3b85e');

  // Subtle drifting Dunhuang golden dust / desert haze (`大漠轻烟流沙雾带`)
  const hazeCanvas = makeCanvas(256, 128);
  {
    const ctx = hazeCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 64, 8, 128, 64, 118);
    grad.addColorStop(0, 'rgba(244, 218, 176, 0.32)');
    grad.addColorStop(0.55, 'rgba(235, 202, 152, 0.13)');
    grad.addColorStop(1, 'rgba(235, 202, 152, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
  }
  const hazeTex = track(finalizeColorTex(THREE, hazeCanvas, renderer, 1, 1));
  hazeTex.wrapS = THREE.ClampToEdgeWrapping;
  hazeTex.wrapT = THREE.ClampToEdgeWrapping;

  const desertHaze = track(
    new THREE.MeshBasicMaterial({
      map: hazeTex,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  return {
    materials: {
      cliffRock,
      cliffRockDark,
      mingshaSand,
      mingshaSandPlain,
      redOchreWall,
      rammedEarth,
      whiteStupa,
      cinnabarTimber,
      weatheredTimber,
      greyRoofTile,
      glazedTeal,
      darkTileRidge,
      paintedBeam,
      frescoWall,
      zaojingCeiling,
      buddhaGold,
      buddhaSkinGold,
      buddhaRobeRed,
      buddhaRobeTeal,
      gildedFinial,
      darkBronze,
      sandstonePaving,
      carvedSandstone,
      naturalBoulder,
      oasisWater,
      poplarFoliage,
      oasisGrass,
      latticeWindow,
      darkAperture,
      lanternGlow,
      plaqueMogao,
      plaqueShishi,
      plaqueJiuceng,
      plaqueWeiguan,
      plaqueCangjing,
      desertHaze,
    },
    textures: {
      oasisWaterTex,
      oasisWaterBump,
    },
    dispose() {
      for (const item of disposables) {
        item?.dispose?.();
      }
    },
  };
}
