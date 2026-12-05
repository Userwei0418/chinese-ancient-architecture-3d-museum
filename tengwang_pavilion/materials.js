/**
 * Nanchang Tengwang Pavilion (`江西南昌 · 滕王阁 · 唐永徽四年 653 / 梁思成拟宋《营造法式》规制`)
 * High-Precision Museum-Grade Procedural PBR Material, Calligraphy & GLSL River Shader Library
 *
 * Zero external image/404 dependencies. Supports both browser Canvas2D and headless Node DataTexture fallback.
 */

function makeTexture(THREE, renderer, width, height, drawFn, { isColor = true, repeatX = 1, repeatY = 1 } = {}) {
  let tex;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawFn(ctx, width, height);
    }
    tex = new THREE.CanvasTexture(canvas);
  } else {
    const data = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      data[i * 4] = 160;
      data[i * 4 + 1] = 152;
      data[i * 4 + 2] = 142;
      data[i * 4 + 3] = 255;
    }
    tex = new THREE.DataTexture(data, width, height);
    tex.needsUpdate = true;
  }

  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  return tex;
}

export function createTengwangMaterials(THREE, renderer) {
  const textures = [];
  const materials = {};

  const regTex = (t) => {
    textures.push(t);
    return t;
  };

  // ---------------------------------------------------------------------------
  // 1. Song-Dynasty Peacock-Emerald Glazed Roof Tiles (`宋式孔雀绿琉璃筒瓦釉面`)
  // ---------------------------------------------------------------------------
  const emeraldTileColor = regTex(
    makeTexture(
      THREE,
      renderer,
      1024,
      1024,
      (ctx, w, h) => {
        ctx.fillStyle = '#155441';
        ctx.fillRect(0, 0, w, h);
        const cols = 28;
        const rows = 20;
        const cw = w / cols;
        const rh = h / rows;

        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          const valleyGrad = ctx.createLinearGradient(x, 0, x + cw, 0);
          valleyGrad.addColorStop(0.0, '#0d362a');
          valleyGrad.addColorStop(0.24, '#185e49');
          valleyGrad.addColorStop(0.5, '#277e62');
          valleyGrad.addColorStop(0.76, '#185e49');
          valleyGrad.addColorStop(1.0, '#0c3327');
          ctx.fillStyle = valleyGrad;
          ctx.fillRect(x, 0, cw, h);

          const ridgeW = cw * 0.50;
          const rx = x + (cw - ridgeW) * 0.5;
          const capGrad = ctx.createLinearGradient(rx, 0, rx + ridgeW, 0);
          capGrad.addColorStop(0.0, '#0b3025');
          capGrad.addColorStop(0.25, '#21755a');
          capGrad.addColorStop(0.50, '#44ad89');
          capGrad.addColorStop(0.75, '#1e6b53');
          capGrad.addColorStop(1.0, '#0b3025');
          ctx.fillStyle = capGrad;
          ctx.fillRect(rx, 0, ridgeW, h);

          for (let r = 0; r < rows; r++) {
            const y = r * rh;
            const tint = ((c * 17 + r * 11) % 13) - 6;
            ctx.fillStyle =
              tint > 0
                ? `rgba(120, 235, 192, ${tint * 0.013})`
                : `rgba(6, 30, 22, ${-tint * 0.018})`;
            ctx.fillRect(rx + 1.5, y + 1.5, ridgeW - 3, rh - 3);

            ctx.fillStyle = 'rgba(5, 22, 16, 0.62)';
            ctx.fillRect(x, y, cw, 3.2);
            ctx.fillStyle = 'rgba(156, 246, 210, 0.28)';
            ctx.fillRect(rx + 2, y + 3.5, ridgeW - 4, 2.0);
          }
        }
      },
      { isColor: true, repeatX: 6, repeatY: 5 }
    )
  );

  const emeraldTileBump = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#484848';
        ctx.fillRect(0, 0, w, h);
        const cols = 28;
        const rows = 20;
        const cw = w / cols;
        const rh = h / rows;
        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          const g = ctx.createLinearGradient(x, 0, x + cw, 0);
          g.addColorStop(0.0, '#303030');
          g.addColorStop(0.24, '#707070');
          g.addColorStop(0.5, '#f2f2f2');
          g.addColorStop(0.76, '#707070');
          g.addColorStop(1.0, '#303030');
          ctx.fillStyle = g;
          ctx.fillRect(x, 0, cw, h);
          for (let r = 0; r < rows; r++) {
            ctx.fillStyle = '#1c1c1c';
            ctx.fillRect(x, r * rh, cw, 2);
          }
        }
      },
      { isColor: false, repeatX: 6, repeatY: 5 }
    )
  );

  materials.songEmeraldTile = new THREE.MeshPhysicalMaterial({
    map: emeraldTileColor,
    bumpMap: emeraldTileBump,
    bumpScale: 0.065,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.92,
    clearcoatRoughness: 0.13,
  });

  materials.songAmberGlaze = new THREE.MeshPhysicalMaterial({
    color: 0xd9982c,
    bumpMap: emeraldTileBump,
    bumpScale: 0.04,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.88,
    clearcoatRoughness: 0.15,
  });

  materials.emeraldGlazeSolid = new THREE.MeshPhysicalMaterial({
    color: 0x20795d,
    roughness: 0.20,
    metalness: 0.10,
    clearcoat: 0.94,
    clearcoatRoughness: 0.11,
  });

  const greyTileTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#31373c';
        ctx.fillRect(0, 0, w, h);
        const cols = 24;
        const cw = w / cols;
        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          const g = ctx.createLinearGradient(x, 0, x + cw, 0);
          g.addColorStop(0, '#202529');
          g.addColorStop(0.5, '#4d565e');
          g.addColorStop(1, '#202529');
          ctx.fillStyle = g;
          ctx.fillRect(x, 0, cw, h);
        }
        for (let r = 0; r < 20; r++) {
          ctx.fillStyle = 'rgba(12,15,18,0.58)';
          ctx.fillRect(0, (r * h) / 20, w, 2);
        }
      },
      { isColor: true, repeatX: 5, repeatY: 4 }
    )
  );
  materials.greyJiangnanTile = new THREE.MeshStandardMaterial({
    map: greyTileTex,
    bumpMap: emeraldTileBump,
    bumpScale: 0.045,
    roughness: 0.72,
    metalness: 0.04,
  });

  // ---------------------------------------------------------------------------
  // 2. Tang-Song Vermilion Lacquer, Studded Fortress Gate & Aged Nanmu Timber
  // ---------------------------------------------------------------------------
  const lacquerWoodTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#8b1e18';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 220; i++) {
          const x = (i * 17) % w;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(170, 48, 38, 0.15)' : 'rgba(52, 9, 7, 0.16)';
          ctx.fillRect(x, 0, 1.5 + (i % 3), h);
        }
      },
      { isColor: true, repeatX: 2, repeatY: 2 }
    )
  );

  materials.vermilionLacquer = new THREE.MeshPhysicalMaterial({
    map: lacquerWoodTex,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.56,
    clearcoatRoughness: 0.25,
  });

  // Studded Tang-Song City Gate (`朱漆鎏金铜钉城门`)
  const fortressGateTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#741813';
        ctx.fillRect(0, 0, w, h);
        // Center seam
        ctx.fillStyle = '#2d0806';
        ctx.fillRect(w * 0.5 - 4, 0, 8, h);
        // 9x9 rows of gilded bronze studs (`九路门钉`)
        for (let r = 0; r < 7; r++) {
          const py = 54 + r * 52;
          for (let c = 0; c < 8; c++) {
            const px = c < 4 ? 42 + c * 48 : w - 42 - (7 - c) * 48;
            ctx.fillStyle = '#3a0b08';
            ctx.beginPath();
            ctx.arc(px, py + 3, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e7bd52';
            ctx.beginPath();
            ctx.arc(px, py, 7.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Twin beast-head door knockers (`铺首衔环`)
        for (const kx of [w * 0.38, w * 0.62]) {
          ctx.strokeStyle = '#ebc055';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(kx, h * 0.62, 22, 0, Math.PI * 2);
          ctx.stroke();
        }
      },
      { isColor: true }
    )
  );
  materials.fortressStuddedGate = new THREE.MeshStandardMaterial({
    map: fortressGateTex,
    roughness: 0.38,
    metalness: 0.24,
  });

  materials.crimsonTimber = new THREE.MeshStandardMaterial({
    color: 0x731b16,
    roughness: 0.50,
    metalness: 0.04,
  });

  materials.darkNanmu = new THREE.MeshStandardMaterial({
    color: 0x382217,
    roughness: 0.68,
    metalness: 0.04,
  });

  materials.warmCedar = new THREE.MeshStandardMaterial({
    color: 0x6d452b,
    roughness: 0.62,
    metalness: 0.04,
  });

  materials.whitePlasterWall = new THREE.MeshStandardMaterial({
    color: 0xeee8dd,
    roughness: 0.84,
    metalness: 0.02,
  });

  // ---------------------------------------------------------------------------
  // 3. Song `营造法式` Polychrome Beam Painting (`宋式青绿碾玉装与五彩遍装梁枋彩画`)
  // ---------------------------------------------------------------------------
  const songPolychromeTex = regTex(
    makeTexture(
      THREE,
      renderer,
      1024,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#154740';
        ctx.fillRect(0, 0, w, h);

        // Cinnabar & gold fillets (`朱红压线与沥粉贴金`)
        ctx.fillStyle = '#8b211b';
        ctx.fillRect(0, 0, w, 24);
        ctx.fillRect(0, h - 24, w, 24);
        ctx.fillStyle = '#e5bc54';
        ctx.fillRect(0, 24, w, 6);
        ctx.fillRect(0, h - 30, w, 6);

        // Gradated Song `叠晕` malachite-azurite bands
        ctx.fillStyle = '#247562';
        ctx.fillRect(68, 34, w - 136, h - 68);
        ctx.fillStyle = '#193b6b';
        ctx.fillRect(92, 46, w - 184, h - 92);
        ctx.strokeStyle = '#ebd586';
        ctx.lineWidth = 4;
        ctx.strokeRect(92, 46, w - 184, h - 92);

        // Tangled peony & lotus scroll (`宝相卷草锦纹`)
        ctx.strokeStyle = '#62cca7';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let x = 116; x < w - 116; x += 48) {
          ctx.moveTo(x - 18, h * 0.5);
          ctx.bezierCurveTo(x - 6, h * 0.28, x + 12, h * 0.72, x + 24, h * 0.5);
        }
        ctx.stroke();

        for (let x = 128; x < w - 116; x += 48) {
          ctx.fillStyle = '#ebc158';
          ctx.beginPath();
          ctx.arc(x, h * 0.5, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#a82c22';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // End `琐纹锦箍头`
        for (const bx of [14, w - 74]) {
          ctx.fillStyle = '#8c221b';
          ctx.fillRect(bx, 36, 60, h - 72);
          ctx.strokeStyle = '#e8bf56';
          ctx.lineWidth = 3.5;
          ctx.strokeRect(bx, 36, 60, h - 72);
          ctx.fillStyle = '#2d8d70';
          ctx.fillRect(bx + 12, 50, 36, h - 100);
        }
      },
      { isColor: true, repeatX: 1, repeatY: 1 }
    )
  );

  materials.songPolychromeBeam = new THREE.MeshStandardMaterial({
    map: songPolychromeTex,
    roughness: 0.40,
    metalness: 0.16,
  });

  // ---------------------------------------------------------------------------
  // 4. Fortress Ashlar Granite & Carved White Han Marble Relief (`麻石与浮雕汉白玉`)
  // ---------------------------------------------------------------------------
  const fortressGraniteTex = regTex(
    makeTexture(
      THREE,
      renderer,
      1024,
      1024,
      (ctx, w, h) => {
        ctx.fillStyle = '#858077';
        ctx.fillRect(0, 0, w, h);
        const rows = 20;
        const rh = h / rows;
        for (let r = 0; r < rows; r++) {
          const y = r * rh;
          const offset = (r % 2) * 52;
          const cols = 10;
          const cw = w / cols;
          for (let c = -1; c <= cols; c++) {
            const x = c * cw + offset;
            const shade = ((r * 19 + c * 31) % 24) - 12;
            const base = 134 + shade;
            ctx.fillStyle = `rgb(${base + 4}, ${base + 1}, ${base - 5})`;
            ctx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

            // Chiseled draft margin (`石块斩假石边线`)
            ctx.strokeStyle = 'rgba(235, 230, 220, 0.14)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 5, y + 5, cw - 10, rh - 10);
            ctx.fillStyle = 'rgba(30, 27, 24, 0.22)';
            ctx.fillRect(x + 3, y + rh - 6, cw - 6, 3);
          }
          ctx.fillStyle = '#4e4a44';
          ctx.fillRect(0, y, w, 2.8);
        }
      },
      { isColor: true, repeatX: 4, repeatY: 2 }
    )
  );

  const fortressGraniteBump = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#a0a0a0';
        ctx.fillRect(0, 0, w, h);
        const rows = 20;
        const rh = h / rows;
        for (let r = 0; r < rows; r++) {
          const y = r * rh;
          const offset = (r % 2) * 26;
          const cw = w / 10;
          for (let c = -1; c <= 10; c++) {
            const x = c * cw + offset;
            ctx.strokeStyle = '#222222';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, cw, rh);
          }
        }
      },
      { isColor: false, repeatX: 4, repeatY: 2 }
    )
  );

  materials.fortressGranite = new THREE.MeshStandardMaterial({
    map: fortressGraniteTex,
    bumpMap: fortressGraniteBump,
    bumpScale: 0.065,
    roughness: 0.84,
    metalness: 0.03,
  });

  const terracePavingTex = regTex(
    makeTexture(
      THREE,
      renderer,
      1024,
      1024,
      (ctx, w, h) => {
        ctx.fillStyle = '#a8a297';
        ctx.fillRect(0, 0, w, h);
        const grid = 16;
        const step = w / grid;
        for (let r = 0; r < grid; r++) {
          for (let c = 0; c < grid; c++) {
            const v = 164 + (((r * 17 + c * 29) % 18) - 9);
            ctx.fillStyle = `rgb(${v + 4}, ${v + 1}, ${v - 4})`;
            ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.strokeRect(c * step + 4, r * step + 4, step - 8, step - 8);
          }
        }
      },
      { isColor: true, repeatX: 8, repeatY: 8 }
    )
  );

  materials.terracePaving = new THREE.MeshStandardMaterial({
    map: terracePavingTex,
    roughness: 0.76,
    metalness: 0.03,
  });

  const whiteMarbleTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#efeae0';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(176, 166, 150, 0.30)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          ctx.beginPath();
          ctx.moveTo(0, (i * 37) % h);
          ctx.bezierCurveTo(
            w * 0.33,
            (i * 53 + 40) % h,
            w * 0.66,
            (i * 29 + 90) % h,
            w,
            (i * 41 + 20) % h
          );
          ctx.stroke();
        }
        // Carved `海棠池` cartouche & lotus-cloud relief
        ctx.strokeStyle = 'rgba(138, 128, 112, 0.55)';
        ctx.lineWidth = 8;
        ctx.strokeRect(20, 20, w - 40, h - 40);
        ctx.lineWidth = 4;
        ctx.strokeRect(42, 42, w - 84, h - 84);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 92, 0, Math.PI * 2);
        ctx.stroke();
      },
      { isColor: true, repeatX: 1, repeatY: 1 }
    )
  );

  materials.whiteHanMarble = new THREE.MeshStandardMaterial({
    map: whiteMarbleTex,
    roughness: 0.44,
    metalness: 0.04,
  });

  materials.scholarRock = new THREE.MeshStandardMaterial({
    color: 0x626768,
    bumpMap: fortressGraniteBump,
    bumpScale: 0.08,
    roughness: 0.86,
    metalness: 0.04,
  });

  // ---------------------------------------------------------------------------
  // 5. Crisp Single-Bay Song Lattice Door (`单开间宋式球纹直棂格子门与腰华板`)
  // ---------------------------------------------------------------------------
  const songLatticeTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      1024,
      (ctx, w, h) => {
        // Warm Xuan-paper window backing (`宣纸透光窗心`)
        ctx.fillStyle = '#eddab4';
        ctx.fillRect(0, 0, w, h);

        // Lower carved `腰华板` & `障水板` (`y = 0.62h .. 1.0h`)
        ctx.fillStyle = '#781a14';
        ctx.fillRect(0, h * 0.62, w, h * 0.38);

        // 4 Door leaves (`四扇格子门`) per bay!
        const leaves = 4;
        const lw = w / leaves;
        for (let l = 0; l < leaves; l++) {
          const lx = l * lw;
          ctx.strokeStyle = '#5c120d';
          ctx.lineWidth = 8;
          ctx.strokeRect(lx + 4, 8, lw - 8, h - 16);

          // Upper fine Song lattice (`方格眼与菱花棂条`)
          ctx.strokeStyle = '#7f1d16';
          ctx.lineWidth = 4.5;
          for (let gx = 1; gx < 4; gx++) {
            const x = lx + (lw / 4) * gx;
            ctx.beginPath();
            ctx.moveTo(x, 12);
            ctx.lineTo(x, h * 0.62);
            ctx.stroke();
          }
          for (let gy = 1; gy <= 14; gy++) {
            const y = ((h * 0.62) / 14) * gy;
            ctx.beginPath();
            ctx.moveTo(lx + 6, y);
            ctx.lineTo(lx + lw - 6, y);
            ctx.stroke();
          }

          // Central `腰华板` gold relief medallion (`沥粉贴金如意花结`)
          ctx.strokeStyle = '#e3b64d';
          ctx.lineWidth = 3.5;
          ctx.strokeRect(lx + 14, h * 0.65, lw - 28, h * 0.09);
          ctx.strokeRect(lx + 14, h * 0.77, lw - 28, h * 0.19);
          ctx.fillStyle = '#e3b64d';
          ctx.beginPath();
          ctx.arc(lx + lw * 0.5, h * 0.695, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      { isColor: true, repeatX: 1, repeatY: 1 }
    )
  );

  materials.songLatticeDoor = new THREE.MeshStandardMaterial({
    map: songLatticeTex,
    roughness: 0.44,
    metalness: 0.08,
    emissive: new THREE.Color(0xffb458),
    emissiveIntensity: 0.18,
  });

  materials.imperialGildedGold = new THREE.MeshStandardMaterial({
    color: 0xe8bc4f,
    roughness: 0.20,
    metalness: 0.91,
  });

  materials.patinaBronze = new THREE.MeshStandardMaterial({
    color: 0x395248,
    roughness: 0.36,
    metalness: 0.78,
  });

  // ---------------------------------------------------------------------------
  // 6. Plaques & Wang Bo's `《滕王阁序》` Han-Marble Calligraphy Screen (`序碑长卷`)
  // ---------------------------------------------------------------------------
  function makePlaqueMaterial(
    textZh,
    { vertical = false, bg = '#152742', border = '#e7bd54', fg = '#ffe285' } = {}
  ) {
    const pw = vertical ? 256 : 768;
    const ph = vertical ? 640 : 256;
    const tex = regTex(
      makeTexture(
        THREE,
        renderer,
        pw,
        ph,
        (ctx, w, h) => {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = border;
          ctx.lineWidth = 16;
          ctx.strokeRect(14, 14, w - 28, h - 28);
          ctx.lineWidth = 4;
          ctx.strokeRect(30, 30, w - 60, h - 60);

          ctx.fillStyle = fg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const chars = Array.from(textZh);
          if (vertical) {
            ctx.font = 'bold 116px "Noto Serif SC", "Songti SC", "SimSun", serif';
            const span = h - 150;
            chars.forEach((ch, idx) => {
              const cy = 75 + ((idx + 0.5) / chars.length) * span;
              ctx.fillText(ch, w * 0.5, cy);
            });
          } else {
            ctx.font = 'bold 104px "Noto Serif SC", "Songti SC", "SimSun", serif';
            const span = w - 150;
            chars.forEach((ch, idx) => {
              const cx = 75 + ((idx + 0.5) / chars.length) * span;
              ctx.fillText(ch, cx, h * 0.52);
            });
          }
        },
        { isColor: true }
      )
    );
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.28,
      metalness: 0.50,
    });
  }

  materials.plaqueMainVertical = makePlaqueMaterial('滕王阁', {
    vertical: true,
    bg: '#132540',
    border: '#edc256',
    fg: '#ffe48a',
  });
  materials.plaqueGuiwei = makePlaqueMaterial('瑰伟绝特', {
    vertical: false,
    bg: '#dfd9cd',
    border: '#8c8476',
    fg: '#7d1e17',
  });
  materials.plaqueJiangshan = makePlaqueMaterial('江山入座', {
    vertical: false,
    bg: '#1b1412',
    border: '#e7bc50',
    fg: '#ffdc7c',
  });
  materials.plaqueChangjiang = makePlaqueMaterial('槛外长江', {
    vertical: false,
    bg: '#1b1412',
    border: '#e7bc50',
    fg: '#ffdc7c',
  });
  materials.plaqueDongyin = makePlaqueMaterial('东引瓯越', {
    vertical: false,
    bg: '#16283e',
    border: '#e7bc50',
    fg: '#ffe084',
  });
  materials.plaqueXikong = makePlaqueMaterial('西控蛮荆', {
    vertical: false,
    bg: '#16283e',
    border: '#e7bc50',
    fg: '#ffe084',
  });
  materials.plaqueYajiang = makePlaqueMaterial('压江亭', {
    vertical: false,
    bg: '#162d26',
    border: '#e2b64c',
    fg: '#ffe286',
  });
  materials.plaqueYicui = makePlaqueMaterial('挹翠亭', {
    vertical: false,
    bg: '#162d26',
    border: '#e2b64c',
    fg: '#ffe286',
  });
  materials.plaquePaifang = makePlaqueMaterial('滕王阁', {
    vertical: false,
    bg: '#e7e1d5',
    border: '#999082',
    fg: '#841d17',
  });

  // Wang Bo's `《滕王阁序》` Engraved Dark Stele Tablet (`墨玉鎏金《滕王阁序》碑刻`)
  const wangBoVerses = [
    '滕王阁序',
    '豫章故郡洪都新府',
    '星分翼轸地接衡庐',
    '襟三江而带五湖',
    '控蛮荆而引瓯越',
    '层峦耸翠上出重霄',
    '飞阁流丹下临无地',
    '落霞与孤鹜齐飞',
    '秋水共长天一色',
    '渔舟唱晚响穷彭蠡',
    '雁阵惊寒声断衡阳',
    '画栋朝飞南浦云',
    '珠帘暮卷西山雨',
  ];
  const wangBoSteleTex = regTex(
    makeTexture(
      THREE,
      renderer,
      1024,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#212526';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#d8ae48';
        ctx.lineWidth = 10;
        ctx.strokeRect(16, 16, w - 32, h - 32);
        ctx.lineWidth = 3;
        ctx.strokeRect(30, 30, w - 60, h - 60);

        ctx.fillStyle = '#f2cf75';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 34px "Noto Serif SC", "Songti SC", "SimSun", serif';
        const cols = wangBoVerses.length;
        for (let c = 0; c < cols; c++) {
          const colX = w - 68 - c * ((w - 136) / (cols - 1));
          const chars = Array.from(wangBoVerses[c]);
          for (let r = 0; r < chars.length; r++) {
            const cy = 68 + r * 44;
            ctx.fillText(chars[r], colX, cy);
          }
        }
      },
      { isColor: true }
    )
  );
  materials.wangBoStele = new THREE.MeshStandardMaterial({
    map: wangBoSteleTex,
    roughness: 0.32,
    metalness: 0.30,
  });

  // ---------------------------------------------------------------------------
  // 7. Botanical Materials: Multi-Strand Weeping Willow, Camphor & Bamboo
  // ---------------------------------------------------------------------------
  const barkTex = regTex(
    makeTexture(
      THREE,
      renderer,
      256,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = '#4c3f33';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 190; i++) {
          const x = (i * 17) % w;
          const y = (i * 41) % h;
          ctx.fillStyle = i % 2 === 0 ? '#332920' : '#665748';
          ctx.fillRect(x, y, 4, 34 + (i % 26));
        }
      },
      { isColor: true, repeatX: 2, repeatY: 3 }
    )
  );
  materials.treeBark = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.90,
    metalness: 0.02,
  });

  // Fine Multi-Strand Weeping Willow Fronds (`五缕细眉垂柳丝绦`, alphaTest)
  const willowFrondTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const strands = [0.14, 0.32, 0.50, 0.68, 0.86];
        for (let s = 0; s < strands.length; s++) {
          const baseX = w * strands[s];
          const waveDir = s % 2 === 0 ? 1 : -1;
          ctx.strokeStyle = '#5e7839';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(baseX, 2);
          ctx.bezierCurveTo(
            baseX + waveDir * 12,
            h * 0.35,
            baseX - waveDir * 10,
            h * 0.70,
            baseX + waveDir * 6,
            h - 6
          );
          ctx.stroke();

          const leafPairs = 22;
          for (let i = 1; i < leafPairs; i++) {
            const t = i / leafPairs;
            const cy = 10 + t * (h - 20);
            const cx = baseX + waveDir * Math.sin(t * Math.PI * 1.5) * 8;
            const leafLen = (29 - t * 8) * (0.86 + (i % 3) * 0.08);
            for (const side of [-1, 1]) {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(side * (0.36 + t * 0.16));
              const lg = ctx.createLinearGradient(0, 0, side * leafLen, leafLen * 0.92);
              lg.addColorStop(0, '#537733');
              lg.addColorStop(0.55, '#78a247');
              lg.addColorStop(1, '#9cc264');
              ctx.fillStyle = lg;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(side * leafLen * 0.5, leafLen * 0.24, side * leafLen * 0.7, leafLen);
              ctx.quadraticCurveTo(side * leafLen * 0.16, leafLen * 0.64, 0, 0);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      },
      { isColor: true }
    )
  );

  materials.willowFrond = new THREE.MeshStandardMaterial({
    map: willowFrondTex,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.66,
    metalness: 0.02,
  });

  const camphorTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = '#4a3c2a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.95);
        ctx.lineTo(w * 0.5, h * 0.24);
        ctx.stroke();

        for (let i = 0; i < 54; i++) {
          const ang = (i * 2.39996) % (Math.PI * 2);
          const rad = 30 + ((i * 29) % 170);
          const lx = w * 0.5 + Math.cos(ang) * rad * 0.92;
          const ly = h * 0.48 + Math.sin(ang) * rad * 0.78;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(ang + 0.6);
          const shade = i % 3;
          ctx.fillStyle = shade === 0 ? '#2c5b34' : shade === 1 ? '#3d7442' : '#528b51';
          ctx.beginPath();
          ctx.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      },
      { isColor: true }
    )
  );

  materials.camphorFoliage = new THREE.MeshStandardMaterial({
    map: camphorTex,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.64,
    metalness: 0.02,
  });

  const bambooLeafTex = regTex(
    makeTexture(
      THREE,
      renderer,
      512,
      512,
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = '#4e6f38';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.96);
        ctx.quadraticCurveTo(w * 0.52, h * 0.5, w * 0.48, h * 0.08);
        ctx.stroke();

        for (let i = 0; i < 28; i++) {
          const t = i / 28;
          const bx = w * 0.5;
          const by = h * (0.9 - t * 0.78);
          const side = i % 2 === 0 ? 1 : -1;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(side * (0.55 + (i % 4) * 0.14));
          ctx.fillStyle = i % 3 === 0 ? '#3e6e37' : i % 3 === 1 ? '#528744' : '#689e52';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(side * 58, -14, side * 124, 10);
          ctx.quadraticCurveTo(side * 54, 18, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      },
      { isColor: true }
    )
  );

  materials.bambooFoliage = new THREE.MeshStandardMaterial({
    map: bambooLeafTex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.60,
    metalness: 0.02,
  });

  materials.bambooCulm = new THREE.MeshStandardMaterial({
    color: 0x567b3f,
    roughness: 0.46,
    metalness: 0.04,
  });

  materials.terrainVertex = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.02,
  });

  materials.xishanMountain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.90,
    metalness: 0.02,
  });

  // ---------------------------------------------------------------------------
  // 8. GLSL Flowing Ganjiang Autumn River (`赣江秋水共长天一色 · 落霞波光`)
  // ---------------------------------------------------------------------------
  const waterTimeUniform = { value: 0.0 };
  const waterSunsetMixUniform = { value: 0.25 };
  const waterSkyColorUniform = { value: new THREE.Color(0x6ea6c8) };
  const waterGlowColorUniform = { value: new THREE.Color(0xfff0cf) };
  const waterSunDirUniform = { value: new THREE.Vector3(-0.75, 0.32, 0.56).normalize() };

  materials.waterTimeUniform = waterTimeUniform;
  materials.waterSunsetMixUniform = waterSunsetMixUniform;
  materials.waterSkyColorUniform = waterSkyColorUniform;
  materials.waterGlowColorUniform = waterGlowColorUniform;
  materials.waterSunDirUniform = waterSunDirUniform;

  const ganjiangWater = new THREE.MeshStandardMaterial({
    color: 0x1b5258,
    roughness: 0.16,
    metalness: 0.38,
  });

  ganjiangWater.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterTimeUniform;
    shader.uniforms.uSunsetMix = waterSunsetMixUniform;
    shader.uniforms.uWaterSkyColor = waterSkyColorUniform;
    shader.uniforms.uWaterGlowColor = waterGlowColorUniform;
    shader.uniforms.uWaterSunDir = waterSunDirUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying vec3 vRiverWorld;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * vec4(transformed, 1.0);
         float sw1 = sin(dot(wp.xz, vec2(0.19, 0.31)) + uTime * 1.15) * 0.042;
         float sw2 = sin(dot(wp.xz, vec2(0.33, -0.22)) - uTime * 0.92) * 0.030;
         float sw3 = sin(dot(wp.xz, vec2(-0.14, 0.41)) + uTime * 1.48) * 0.022;
         transformed.y += sw1 + sw2 + sw3;
         wp.y += sw1 + sw2 + sw3;
         vRiverWorld = wp.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform float uSunsetMix;
         uniform vec3 uWaterSkyColor;
         uniform vec3 uWaterGlowColor;
         uniform vec3 uWaterSunDir;
         varying vec3 vRiverWorld;

         float riverHash(vec2 p) {
           vec3 p3 = fract(vec3(p.xyx) * 0.1031);
           p3 += dot(p3, p3.yzx + 33.33);
           return fract((p3.x + p3.y) * p3.z);
         }

         float riverNoise(vec2 p) {
           vec2 i = floor(p);
           vec2 f = fract(p);
           vec2 u = f * f * (3.0 - 2.0 * f);
           return mix(
             mix(riverHash(i), riverHash(i + vec2(1.0, 0.0)), u.x),
             mix(riverHash(i + vec2(0.0, 1.0)), riverHash(i + vec2(1.0, 1.0)), u.x),
             u.y
           );
         }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         // Multi-directional non-orthogonal river capillary ripples (zero checkerboard standing grid!)
         vec2 p = vRiverWorld.xz;
         float nWarp = riverNoise(p * 0.09 + vec2(0.0, uTime * 0.18)) * 1.8;
         float p1 = dot(p, vec2(0.93, 0.36)) * 1.65 + uTime * 1.55 + nWarp;
         float p2 = dot(p, vec2(0.58, -0.81)) * 2.45 - uTime * 1.28 - nWarp * 0.7;
         float p3 = dot(p, vec2(-0.79, 0.61)) * 3.85 + uTime * 1.92;
         float p4 = dot(p, vec2(0.24, 0.97)) * 5.90 + uTime * 2.35;

         float dhdx = cos(p1) * 1.65 * 0.93 * 0.026
                    + cos(p2) * 2.45 * 0.58 * 0.019
                    - cos(p3) * 3.85 * 0.79 * 0.013
                    + cos(p4) * 5.90 * 0.24 * 0.008;
         float dhdz = cos(p1) * 1.65 * 0.36 * 0.026
                    - cos(p2) * 2.45 * 0.81 * 0.019
                    + cos(p3) * 3.85 * 0.61 * 0.013
                    + cos(p4) * 5.90 * 0.97 * 0.008;

         vec3 waveN = normalize(vec3(-dhdx, 1.0, -dhdz));
         vec3 viewV = normalize(cameraPosition - vRiverWorld);

         // Grazing-angle Fresnel sky reflection ("秋水共长天一色")
         float fresnel = 0.08 + 0.88 * pow(1.0 - clamp(dot(viewV, waveN), 0.0, 1.0), 3.6);
         float currentRibbon = riverNoise(vec2(p.x * 0.075, p.y * 0.028 - uTime * 0.14));
         vec3 deepJade = diffuseColor.rgb * (0.88 + 0.24 * currentRibbon);
         diffuseColor.rgb = mix(deepJade, uWaterSkyColor, clamp(fresnel * 0.82, 0.0, 0.85));

         // Directional solar / sunset / lunar glitter path ("浮光跃金 · 落霞波影")
         vec3 sunDirN = normalize(uWaterSunDir);
         vec3 reflRay = reflect(-viewV, waveN);
         float sunAlign = max(dot(reflRay, sunDirN), 0.0);
         float broadSheen = pow(sunAlign, 14.0) * 0.34 * uSunsetMix;
         float fineSparkle = pow(sunAlign, 110.0) * 1.35 * (0.35 + 0.65 * uSunsetMix);
         diffuseColor.rgb += uWaterGlowColor * (broadSheen + fineSparkle);

         // Subtle stone-embankment water-lap ripple sheen
         float bankLap = smoothstep(-38.4, -35.7, vRiverWorld.x) * (1.0 - smoothstep(-35.65, -34.6, vRiverWorld.x));
         diffuseColor.rgb += uWaterSkyColor * bankLap * (0.16 + 0.14 * sin(vRiverWorld.z * 2.2 + uTime * 2.4));`
      );
  };
  materials.ganjiangWater = ganjiangWater;

  // ---------------------------------------------------------------------------
  // 9. Tang-Song Palace Lanterns, Silk Pennants, Wild Geese & River Carp
  // ---------------------------------------------------------------------------
  materials.lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffcf7c,
    emissive: new THREE.Color(0xff7e26),
    emissiveIntensity: 0.65,
    roughness: 0.32,
    metalness: 0.05,
  });

  materials.silkBanner = new THREE.MeshStandardMaterial({
    color: 0xa6251b,
    roughness: 0.56,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  materials.wildGooseFeather = new THREE.MeshStandardMaterial({
    color: 0xdad3c7,
    roughness: 0.58,
    metalness: 0.02,
  });

  materials.wildGooseWingTip = new THREE.MeshStandardMaterial({
    color: 0x3f3a34,
    roughness: 0.62,
    metalness: 0.02,
  });

  materials.riverCarpRed = new THREE.MeshStandardMaterial({
    color: 0xd94826,
    roughness: 0.28,
    metalness: 0.12,
  });

  materials.riverCarpGold = new THREE.MeshStandardMaterial({
    color: 0xe69f28,
    roughness: 0.28,
    metalness: 0.15,
  });

  return {
    materials,
    textures,
    dispose() {
      for (const t of textures) t.dispose();
      for (const k of Object.keys(materials)) {
        const m = materials[k];
        if (m && typeof m.dispose === 'function') m.dispose();
      }
    },
  };
}
