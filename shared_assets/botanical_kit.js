/**
 * Chinese Ancient Architecture 3D Museum — Shared Botanical & Foliage Kit (`公共园林花木资产库 v2`)
 * Reusable across all regional exhibition halls (`qufu_confucius`, `yueyang_tower`, `dayan_pagoda`,
 * `chengyang_bridge`, `dujiangyan`, `hongcun_village`, `tengwang_pavilion`, `suzhou_garden`, etc.).
 *
 * Architecture & Zero-Balloon Discipline:
 *   - ZERO solid `SphereGeometry` / `IcosahedronGeometry` canopy blobs anywhere!
 *   - True 3-Order Organic Branching Skeleton (`根盘老爪` -> `苍干` -> `一级虬枝` -> `二级分枝` -> `三级细梢`).
 *   - 3D Volumetric Multi-Plane Foliage & Blossom Clusters (`立体双交叉穹顶花叶团簇`) with
 *     transferred outward hemispherical vertex normals (eliminates harsh flat-card lighting seams!)
 *     and per-instance `setColorAt` inner-shade-to-sunlit-tip botanical depth!
 *
 * Exported Shared Builders:
 *   - `createSharedBotanicalMaterials` (bark, ancient spiral cypress bark, willow, broadleaf,
 *     bamboo, apricot/peach/plum blossom sprays, ancient cypress scale-leaf sprays)
 *   - `createSharedBlossomTree` (`杏坛春杏 / 碧桃 / 古梅花树`)
 *   - `createSharedAncientCypress` (`千年古桧柏 / 先师手植桧 / 坛庙苍柏`)
 *   - `createSharedBroadleafTree` (`古香樟 / 千年古槐 / 阔叶乔木`)
 *   - `createSharedWeepingWillow` (`万条垂下绿丝绦 · 临水垂柳`)
 *   - `createSharedBambooGrove` (`湘妃斑竹 / 江南翠竹林`)
 *   - `createSharedStoneTreeCurb` (`庭院青石/白石树池与沃土台`)
 *   - `animateBotanicalSway` (smooth grounded breeze kinematics)
 */

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return { width: w, height: h, getContext: () => null };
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

function finalizeAlphaTex(THREE, canvas, renderer) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getMaxAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

function finalizeRepeatTex(THREE, canvas, renderer, { repeat = [1, 1], isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getMaxAniso(renderer);
  tex.needsUpdate = true;
  return tex;
}

function enableShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

/**
 * Helper to create a single batched `InstancedMesh` with optional per-instance `setColorAt` shading.
 */
function emitColoredInstanced(THREE, parent, geo, mat, entries, { cast = true, receive = true } = {}) {
  if (!entries.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, entries.length);
  const col = new THREE.Color();
  for (let i = 0; i < entries.length; i++) {
    im.setMatrixAt(i, entries[i].matrix);
    if (entries[i].color !== undefined) {
      col.set(entries[i].color);
      im.setColorAt(i, col);
    }
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.computeBoundingSphere();
  im.castShadow = cast;
  im.receiveShadow = receive;
  parent.add(im);
  return im;
}

// ============================================================================
// 1. PROCEDURAL CANVAS BOTANICAL TEXTURES (512px ALPHA-CUTOUT & BARK PBR)
// ============================================================================

export function buildSharedBarkPair(THREE, renderer, { repeat = [2, 3] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = '#4a392c';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#727272';
    bctx.fillRect(0, 0, S, S);

    // Deep vertical ancient-tree bark fissures, warm knots & weathered lichen highlights
    for (let i = 0; i < 185; i++) {
      const gx = hash2(i, 1.9) * S;
      const w = 1.6 + hash2(i, 7.3) * 4.6;
      const isFissure = i % 3 === 0;
      cctx.strokeStyle = isFissure ? '#221710' : i % 7 === 0 ? '#556142' : '#6c5643';
      cctx.globalAlpha = isFissure ? 0.46 : 0.24;
      cctx.lineWidth = w;
      cctx.beginPath();
      cctx.moveTo(gx, 0);
      for (let y = 0; y <= S; y += 32) {
        cctx.lineTo(gx + Math.sin(y * 0.025 + i * 1.3) * 6.0, y);
      }
      cctx.stroke();

      bctx.strokeStyle = isFissure ? '#1a1a1a' : '#d2d2d2';
      bctx.globalAlpha = 0.44;
      bctx.lineWidth = w;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      for (let y = 0; y <= S; y += 32) {
        bctx.lineTo(gx + Math.sin(y * 0.025 + i * 1.3) * 6.0, y);
      }
      bctx.stroke();
    }

    // Horizontal lenticels (`皮孔横纹`, authentic for apricot/cherry/plum & old timber!)
    for (let k = 0; k < 110; k++) {
      const lx = hash2(k, 4.7) * S;
      const ly = hash2(k, 9.3) * S;
      const lw = 8 + hash2(k, 2.1) * 18;
      cctx.fillStyle = 'rgba(34, 22, 16, 0.34)';
      cctx.fillRect(lx, ly, lw, 2.2);
      bctx.fillStyle = 'rgba(42, 42, 42, 0.38)';
      bctx.fillRect(lx, ly, lw, 2.4);
    }

    cctx.globalAlpha = 1.0;
    bctx.globalAlpha = 1.0;
  }
  return {
    map: finalizeRepeatTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeRepeatTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Silvery-Weathered Spiral Ancient Temple Cypress Bark (`千年古桧左旋灰白树皮 · PBR + Bump`)
 */
export function buildSharedAncientCypressBarkPair(THREE, renderer, { repeat = [2, 3] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = '#857d6e';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#7c7c7c';
    bctx.fillRect(0, 0, S, S);

    for (let i = 0; i < 190; i++) {
      const x0 = (i / 190) * S;
      const w = 1.8 + (i % 4) * 1.1;
      const isDark = i % 3 === 0;
      cctx.strokeStyle = isDark ? '#423b32' : i % 3 === 1 ? '#b8b09f' : '#6a6255';
      cctx.globalAlpha = isDark ? 0.52 : 0.36;
      cctx.lineWidth = w;
      cctx.beginPath();
      cctx.moveTo(x0, 0);
      for (let y = 0; y <= S; y += 28) {
        cctx.lineTo((x0 + y * 0.34 + Math.sin(y * 0.04 + i) * 5.5) % S, y);
      }
      cctx.stroke();

      bctx.strokeStyle = isDark ? '#202020' : '#d8d8d8';
      bctx.globalAlpha = 0.45;
      bctx.lineWidth = w;
      bctx.beginPath();
      bctx.moveTo(x0, 0);
      for (let y = 0; y <= S; y += 28) {
        bctx.lineTo((x0 + y * 0.34 + Math.sin(y * 0.04 + i) * 5.5) % S, y);
      }
      bctx.stroke();
    }
    cctx.globalAlpha = 1.0;
    bctx.globalAlpha = 1.0;
  }
  return {
    map: finalizeRepeatTex(THREE, colC, renderer, { repeat, isColor: true }),
    bumpMap: finalizeRepeatTex(THREE, bumpC, renderer, { repeat, isColor: false }),
  };
}

/**
 * Rich 512px Flowering Blossom Spray Texture (`杏花/桃花/梅花繁花枝簇 · Alpha-Cutout`)
 * Draws organic crooked dark twigs, crimson calyces (`红萼`), multi-shaded 5-petal flowers,
 * golden stamen clusters (`金蕊`), unopened pink buds (`花蕾`) & tender spring leaves!
 */
export function buildSharedBlossomSprayTexture(
  THREE,
  renderer,
  { species = 'apricot' } = {}
) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);

    const palettes = {
      apricot: {
        // Authentic Chinese Apricot Blossom (`杏花白里透粉·红萼金蕊`)
        petals: ['#fff7f8', '#fdecef', '#f9dce2', '#f4cad4', '#ffeef1'],
        innerTint: '#df8c9c',
        calyx: '#992f3b',
        bud: '#dc7387',
        stamen: '#f4c85b',
        leaves: ['#548241', '#699950', '#456f36'],
      },
      peach: {
        // Spring Peach Blossom (`灼灼碧桃`)
        petals: ['#ffd2df', '#f9b3c8', '#f295b3', '#ffe3ec', '#ec7fa4'],
        innerTint: '#c94c76',
        calyx: '#8c243a',
        bud: '#d64572',
        stamen: '#f7d066',
        leaves: ['#477a39', '#5d9148', '#39662d'],
      },
      plum: {
        // Winter Plum Blossom (`傲雪红梅`)
        petals: ['#e65c78', '#f27991', '#d14361', '#f99bae', '#bf3351'],
        innerTint: '#8e1b33',
        calyx: '#6b1c26',
        bud: '#a8223d',
        stamen: '#fce086',
        leaves: ['#436e38', '#528044', '#34592c'],
      },
    };
    const pal = palettes[species] || palettes.apricot;

    // 1. Draw organic forked crooked twigs (`曲折花枝`) radiating from lower-center
    const twigNodes = [];
    const mainTwigs = 9;
    for (let b = 0; b < mainTwigs; b++) {
      const a0 = -Math.PI * 0.90 + (b / (mainTwigs - 1)) * Math.PI * 0.80 + (hash2(b, 1.3) - 0.5) * 0.14;
      const len = 148 + hash2(b, 3.7) * 68;
      const sx = S * 0.5 + (hash2(b, 2.1) - 0.5) * 34;
      const sy = S * 0.84 + (hash2(b, 5.4) - 0.5) * 20;
      const mx = sx + Math.cos(a0 + 0.14) * len * 0.52;
      const my = sy + Math.sin(a0 - 0.10) * len * 0.56;
      const ex = sx + Math.cos(a0) * len;
      const ey = sy + Math.sin(a0) * len;

      ctx.strokeStyle = b % 2 === 0 ? '#4b372c' : '#3a2a21';
      ctx.lineWidth = 3.2 - (b % 3) * 0.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      // Forked sub-twig
      const subA = a0 + (b % 2 === 0 ? 0.46 : -0.46);
      const subLen = len * 0.48;
      const subEx = mx + Math.cos(subA) * subLen;
      const subEy = my + Math.sin(subA) * subLen;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(subEx, subEy);
      ctx.stroke();

      // Collect anchor points along both primary & secondary twigs
      for (let k = 0; k < 12; k++) {
        const t = 0.14 + (k / 11) * 0.88;
        const omt = 1 - t;
        const px = omt * omt * sx + 2 * omt * t * mx + t * t * ex;
        const py = omt * omt * sy + 2 * omt * t * my + t * t * ey;
        twigNodes.push({
          x: px + (hash2(b * 13 + k, 2.9) - 0.5) * 38,
          y: py + (hash2(b * 17 + k, 7.1) - 0.5) * 38,
          a: a0,
          seed: b * 31 + k * 7,
          edge: t > 0.78,
        });
      }
      for (let k = 0; k < 5; k++) {
        const t = 0.25 + (k / 4) * 0.75;
        twigNodes.push({
          x: mx + (subEx - mx) * t + (hash2(b * 23 + k, 4.3) - 0.5) * 28,
          y: my + (subEy - my) * t + (hash2(b * 19 + k, 8.9) - 0.5) * 28,
          a: subA,
          seed: b * 41 + k * 11,
          edge: t > 0.72,
        });
      }
    }

    // Helper: draw one richly shaded 5-petal blossom (`五瓣重蕊花朵`)
    const drawBlossom = (x, y, r, rot, seed, isBackLayer = false) => {
      // Keep cleanly inside canvas bounds so zero clipped flat edges occur
      if (x < r + 6 || x > S - r - 6 || y < r + 6 || y > S - r - 6) return;

      // Crimson calyx peeking underneath (`红萼`)
      ctx.fillStyle = pal.calyx;
      for (let cIdx = 0; cIdx < 5; cIdx++) {
        const ca = rot + ((cIdx + 0.5) / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(
          x + Math.cos(ca) * r * 0.56,
          y + Math.sin(ca) * r * 0.56,
          r * 0.34,
          r * 0.16,
          ca,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // 5 rounded overlapping petals with soft inner blush shading
      const petalCol = pal.petals[Math.floor(hash2(seed, 1.7) * pal.petals.length)];
      for (let p = 0; p < 5; p++) {
        const pa = rot + (p / 5) * Math.PI * 2;
        const px = x + Math.cos(pa) * r * 0.68;
        const py = y + Math.sin(pa) * r * 0.68;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pa);
        ctx.fillStyle = isBackLayer ? pal.petals[3] : petalCol;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.64, r * 0.54, 0, 0, Math.PI * 2);
        ctx.fill();
        // Delicate translucent pink blush near petal base
        ctx.fillStyle = pal.innerTint;
        ctx.globalAlpha = isBackLayer ? 0.32 : 0.24;
        ctx.beginPath();
        ctx.ellipse(-r * 0.24, 0, r * 0.36, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Warm rosy throat & tiny clustered golden anthers (`金蕊`)
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = pal.innerTint;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.32, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.stamen;
      for (let st = 0; st < 6; st++) {
        const sa = rot + (st / 6) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.arc(x + Math.cos(sa) * r * 0.24, y + Math.sin(sa) * r * 0.24, Math.max(1.2, r * 0.11), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // 2. Back layer: shaded blossoms & tender pointed spring-green leaves (`嫩芽初叶`)
    for (let i = 0; i < twigNodes.length; i++) {
      const n = twigNodes[i];
      if (i % 6 === 0) {
        const leafR = 11 + hash2(n.seed, 6.2) * 8;
        if (n.x > 24 && n.x < S - 24 && n.y > 24 && n.y < S - 24) {
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(n.a + (hash2(n.seed, 3.1) - 0.5) * 1.4);
          ctx.fillStyle = pal.leaves[i % pal.leaves.length];
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(leafR * 0.85, -leafR * 0.45, leafR * 1.85, 0);
          ctx.quadraticCurveTo(leafR * 0.85, leafR * 0.45, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      } else if (i % 3 === 0) {
        drawBlossom(
          n.x + (hash2(n.seed, 8.1) - 0.5) * 14,
          n.y + (hash2(n.seed, 9.4) - 0.5) * 14,
          9.5 + hash2(n.seed, 2.3) * 4.5,
          hash2(n.seed, 5.1) * Math.PI * 2,
          n.seed + 5,
          true
        );
      }
    }

    // 3. Foreground layer: crisp luminous 5-petal flowers & rosy buds (`含苞红蕾`)
    for (let i = 0; i < twigNodes.length; i++) {
      const n = twigNodes[i];
      if (n.edge && i % 4 === 0) {
        // Unopened crimson-pink oval bud near twig tips
        if (n.x > 16 && n.x < S - 16 && n.y > 16 && n.y < S - 16) {
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(n.a);
          ctx.fillStyle = pal.calyx;
          ctx.beginPath();
          ctx.ellipse(-3, 0, 5.5, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = pal.bud;
          ctx.beginPath();
          ctx.ellipse(3.5, 0, 6.2, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        const r = (n.edge ? 8.2 : 10.6) + hash2(n.seed, 4.1) * 4.8;
        drawBlossom(n.x, n.y, r, hash2(n.seed, 6.8) * Math.PI * 2, n.seed, false);
      }
    }
  }
  return finalizeAlphaTex(THREE, c, renderer);
}

/**
 * Rich 512px Ancient Temple Cypress Scale-Leaf Cloud Pad Texture (`千年古柏鳞叶云片 · Alpha-Cutout`)
 */
export function buildSharedCypressSprayTexture(
  THREE,
  renderer,
  {
    palette = ['#132c1d', '#1b3e27', '#255031', '#31623a', '#427646', '#558b52'],
  } = {}
) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);

    // Radiating fine reddish-brown cypress branchlets
    for (let b = 0; b < 13; b++) {
      const a = -Math.PI * 0.94 + (b / 12) * Math.PI * 0.88 + (hash2(b, 2.2) - 0.5) * 0.12;
      const len = 142 + hash2(b, 5.5) * 62;
      const sx = S * 0.5 + (hash2(b, 1.1) - 0.5) * 28;
      const sy = S * 0.86;
      const ex = sx + Math.cos(a) * len;
      const ey = sy + Math.sin(a) * len;

      ctx.strokeStyle = '#473629';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.cos(a) * len * 0.5, sy + Math.sin(a) * len * 0.55, ex, ey);
      ctx.stroke();

      // Overlapping feathery cypress scale-leaf fans (`鳞叶羽片`)
      for (let k = 0; k < 24; k++) {
        const t = 0.16 + (k / 23) * 0.86;
        const px = sx + Math.cos(a) * len * t + (hash2(b * 17 + k, 3.3) - 0.5) * 38;
        const py = sy + Math.sin(a) * len * t + (hash2(b * 11 + k, 7.9) - 0.5) * 34;
        if (px < 22 || px > S - 22 || py < 22 || py > S - 22) continue;

        const baseAng = a + (hash2(b * 7 + k, 9.1) - 0.5) * 0.85;
        const shadeIdx = Math.min(
          palette.length - 1,
          Math.floor((1 - py / S) * 3.8 + hash2(b, k) * 2.4)
        );
        ctx.fillStyle = palette[shadeIdx];

        // 3-frond miniature cypress scale fan
        for (const df of [-0.36, 0, 0.36]) {
          const fl = (13.5 + hash2(b + k, df + 3) * 7.5) * (df === 0 ? 1.18 : 0.88);
          const fw = 4.4;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(baseAng + df);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(fl * 0.55, -fw, fl, 0);
          ctx.quadraticCurveTo(fl * 0.55, fw, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }
  return finalizeAlphaTex(THREE, c, renderer);
}

/**
 * Feathery Cascading Weeping Willow Curtain Texture (`万条垂下绿丝绦 · Alpha-Cutout`)
 * Canvas `y = 0` maps to UV `v = 1` (top bough attachment); `y = 512` maps to UV `v = 0` (feathered hanging tips).
 */
export function buildSharedWillowCurtainTexture(
  THREE,
  renderer,
  {
    leafColors = ['#3c662d', '#4c7936', '#5e8f41', '#74a44d', '#89b759', '#9cc668'],
  } = {}
) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
    const strandCount = 22;
    for (let i = 0; i < strandCount; i++) {
      const x0 = 14 + (i / (strandCount - 1)) * (S - 28) + Math.sin(i * 2.1) * 5;
      const maxY = 355 + ((i * 37) % 145);
      const swayAmp = 6 + (i % 4) * 3.2;
      const swayPhase = i * 1.35;
      const stemXAt = (y) => x0 + Math.sin((y / S) * Math.PI * 1.65 + swayPhase) * swayAmp * (y / S);

      ctx.strokeStyle = i % 2 === 0 ? '#6e7538' : '#596630';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let y = 0; y <= maxY; y += 12) {
        const sx = stemXAt(y);
        if (y === 0) ctx.moveTo(sx, y);
        else ctx.lineTo(sx, y);
      }
      ctx.stroke();

      const leafStep = 9.2;
      for (let y = 8; y < maxY - 4; y += leafStep) {
        const vProg = y / maxY;
        const sx = stemXAt(y);
        for (const side of [-1, 1]) {
          if ((Math.floor(y) + i) % 5 === 0 && side === 1) continue;
          const leafLen = (15.5 - vProg * 5.2) * (0.88 + ((i + Math.floor(y)) % 3) * 0.10);
          const leafWid = 2.9 - vProg * 0.7;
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

          ctx.strokeStyle = 'rgba(186, 220, 122, 0.48)';
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(1, 0);
          ctx.lineTo(leafLen * 0.82, 0);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }
  return finalizeAlphaTex(THREE, c, renderer);
}

/**
 * Airy Upper Willow Crown Arching Leaf-Spray (`柳冠柔枝散叶簇 · Alpha-Cutout`)
 */
export function buildSharedWillowCrownSprayTexture(
  THREE,
  renderer,
  { colors = ['#38612a', '#4b7836', '#618f42', '#7aa950', '#91be5e'] } = {}
) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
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
  }
  return finalizeAlphaTex(THREE, c, renderer);
}

/**
 * Upgraded 512px Airy Broadleaf / Camphor / Scholar Tree Leaf-Spray Texture (`古香樟/古槐散叶簇 · Alpha-Cutout`)
 */
export function buildSharedBroadleafSprayTexture(
  THREE,
  renderer,
  { palette = ['#1f4528', '#2b5932', '#396e3b', '#4b8345', '#619952', '#76ab60'] } = {}
) {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
    for (let b = 0; b < 11; b++) {
      const a = -Math.PI * 0.90 + (b / 10) * Math.PI * 0.80 + (hash2(b, 1.9) - 0.5) * 0.12;
      const len = 158 + (b % 3) * 28;
      const sx = S * 0.5 + (hash2(b, 4.1) - 0.5) * 24;
      const sy = S * 0.87;
      const ex = sx + Math.cos(a) * len;
      const ey = sy + Math.sin(a) * len;

      ctx.strokeStyle = '#473626';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + Math.cos(a) * len * 0.5, sy + Math.sin(a) * len * 0.55, ex, ey);
      ctx.stroke();

      for (let k = 0; k < 20; k++) {
        const kt = 0.18 + (k / 19) * 0.84;
        const lx = sx + Math.cos(a) * len * kt + (hash2(b * 13 + k, 2.3) - 0.5) * 44;
        const ly = sy + Math.sin(a) * len * kt + (hash2(b * 7 + k, 6.7) - 0.5) * 42;
        if (lx < 22 || lx > S - 22 || ly < 22 || ly > S - 22) continue;

        const la = a + (hash2(b + k * 3, 5.1) - 0.5) * 1.45;
        const r = 13.5 + ((b + k) % 4) * 3.2;
        const shadeIdx = Math.min(
          palette.length - 1,
          Math.floor((1 - ly / S) * 3.8 + hash2(b * 3, k) * 2.2)
        );
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(la);
        ctx.fillStyle = palette[shadeIdx];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.82, -r * 0.48, r * 1.82, 0);
        ctx.quadraticCurveTo(r * 0.82, r * 0.48, 0, 0);
        ctx.fill();
        // Subtle leaf midrib vein
        ctx.strokeStyle = 'rgba(176, 214, 134, 0.28)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(r * 1.48, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  return finalizeAlphaTex(THREE, c, renderer);
}

/**
 * Segmented Bamboo Culm (`粉节青竹竿`) & Feathered Ink-Wash Bamboo Spray (`个字竹叶枝`)
 */
export function buildSharedBambooCulmTexture(THREE, renderer) {
  const c = makeCanvas(128, 256);
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0.0, '#3a5d30');
    g.addColorStop(0.45, '#628a49');
    g.addColorStop(0.75, '#54793e');
    g.addColorStop(1.0, '#36552c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);

    for (const ny of [64, 128, 192]) {
      ctx.fillStyle = 'rgba(32, 48, 22, 0.82)';
      ctx.fillRect(0, ny - 2, 128, 3.5);
      ctx.fillStyle = 'rgba(220, 230, 202, 0.56)';
      ctx.fillRect(0, ny + 1.5, 128, 2.5);
    }
  }
  return finalizeRepeatTex(THREE, c, renderer, { repeat: [1, 3], isColor: true });
}

export function buildSharedBambooSprayTexture(THREE, renderer) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
    const greens = ['#2c5128', '#3a6833', '#4b7e3f', '#5d934d', '#71a65b'];
    ctx.strokeStyle = '#55733b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(192, 368);
    ctx.quadraticCurveTo(188, 200, 196, 38);
    ctx.stroke();

    for (let cIdx = 0; cIdx < 16; cIdx++) {
      const t = cIdx / 15;
      const bx = 192 + Math.sin(t * 4.2) * 20 + (((cIdx * 11) % 7) - 3) * 14;
      const by = 338 - t * 278;
      const baseAng = -Math.PI * 0.5 + (((cIdx * 7) % 5) - 2) * 0.44;
      for (let l = -2; l <= 2; l++) {
        const la = baseAng + l * 0.30;
        const len = 42 + ((cIdx + l + 4) % 3) * 10;
        const wid = 4.9;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(la);
        ctx.fillStyle = greens[(cIdx + l + 4) % greens.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.36, -wid, len, 0);
        ctx.quadraticCurveTo(len * 0.36, wid, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  return finalizeAlphaTex(THREE, c, renderer);
}

/**
 * Creates a self-contained bundle of shared botanical PBR materials & textures
 * that any exhibition hall can merge into its own `materials` library and dispose cleanly.
 */
export function createSharedBotanicalMaterials(THREE, renderer, opts = {}) {
  const barkPair = buildSharedBarkPair(THREE, renderer);
  const ancientCypressBarkPair = buildSharedAncientCypressBarkPair(THREE, renderer);
  const willowCurtainTex = buildSharedWillowCurtainTexture(THREE, renderer, opts);
  const willowCrownSprayTex = buildSharedWillowCrownSprayTexture(THREE, renderer, opts);
  const broadleafSprayTex = buildSharedBroadleafSprayTexture(THREE, renderer, opts);
  const autumnSprayTex = buildSharedBroadleafSprayTexture(THREE, renderer, {
    palette: ['#6e1e18', '#96291c', '#bc3e1e', '#d66022', '#e5882b', '#eec044'],
  });
  const cypressSprayTex = buildSharedCypressSprayTexture(THREE, renderer, opts);
  const apricotBlossomTex = buildSharedBlossomSprayTexture(THREE, renderer, { species: 'apricot' });
  const peachBlossomTex = buildSharedBlossomSprayTexture(THREE, renderer, { species: 'peach' });
  const plumBlossomTex = buildSharedBlossomSprayTexture(THREE, renderer, { species: 'plum' });
  const bambooCulmTex = buildSharedBambooCulmTexture(THREE, renderer);
  const bambooSprayTex = buildSharedBambooSprayTexture(THREE, renderer);

  const textures = [
    barkPair.map,
    barkPair.bumpMap,
    ancientCypressBarkPair.map,
    ancientCypressBarkPair.bumpMap,
    willowCurtainTex,
    willowCrownSprayTex,
    broadleafSprayTex,
    autumnSprayTex,
    cypressSprayTex,
    apricotBlossomTex,
    peachBlossomTex,
    plumBlossomTex,
    bambooCulmTex,
    bambooSprayTex,
  ];

  const materials = {
    treeBark: new THREE.MeshStandardMaterial({
      map: barkPair.map,
      bumpMap: barkPair.bumpMap,
      bumpScale: 0.056,
      roughness: 0.89,
      metalness: 0.02,
    }),
    ancientCypressBark: new THREE.MeshStandardMaterial({
      map: ancientCypressBarkPair.map,
      bumpMap: ancientCypressBarkPair.bumpMap,
      bumpScale: 0.064,
      roughness: 0.90,
      metalness: 0.02,
    }),
    willowWhip: new THREE.MeshStandardMaterial({
      color: 0x676d37,
      roughness: 0.72,
      metalness: 0.02,
    }),
    willowCurtain: new THREE.MeshStandardMaterial({
      map: willowCurtainTex,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.70,
      metalness: 0.02,
    }),
    willowCrownSpray: new THREE.MeshStandardMaterial({
      map: willowCrownSprayTex,
      alphaTest: 0.28,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
    }),
    broadleafSpray: new THREE.MeshStandardMaterial({
      map: broadleafSprayTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.74,
      metalness: 0.02,
    }),
    autumnMapleSpray: new THREE.MeshStandardMaterial({
      map: autumnSprayTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.74,
      metalness: 0.02,
    }),
    cypressSpray: new THREE.MeshStandardMaterial({
      map: cypressSprayTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.76,
      metalness: 0.02,
    }),
    apricotBlossomSpray: new THREE.MeshStandardMaterial({
      map: apricotBlossomTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.01,
    }),
    peachBlossomSpray: new THREE.MeshStandardMaterial({
      map: peachBlossomTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.01,
    }),
    plumBlossomSpray: new THREE.MeshStandardMaterial({
      map: plumBlossomTex,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.74,
      metalness: 0.01,
    }),
    // Legacy compatibility alias (no longer rendered as a naked sphere in shared builders)
    broadleafCore: new THREE.MeshStandardMaterial({
      color: 0x2d5b33,
      roughness: 0.84,
      metalness: 0.02,
    }),
    bambooCulmShared: new THREE.MeshStandardMaterial({
      map: bambooCulmTex,
      roughness: 0.44,
      metalness: 0.04,
    }),
    bambooSpray: new THREE.MeshStandardMaterial({
      map: bambooSprayTex,
      alphaTest: 0.32,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0.02,
    }),
  };

  return {
    materials,
    textures,
    dispose() {
      for (const t of textures) if (t && typeof t.dispose === 'function') t.dispose();
      for (const m of Object.values(materials)) if (m && typeof m.dispose === 'function') m.dispose();
    },
  };
}

// ============================================================================
// 2. SHARED PARAMETRIC BOTANICAL GEOMETRY BUILDERS
// ============================================================================

/**
 * Tapered, optionally root-fluted organic curved tree trunk / bough (`苍干虬枝`).
 */
export function createTaperedLimbGeometry(
  THREE,
  points,
  rStart = 0.24,
  rEnd = 0.08,
  tubularSegs = 12,
  radialSegs = 8,
  rootFlute = 0.0
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const verts = [];
  const uvs = [];
  const indices = [];
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const baseR = rStart * Math.pow(1 - t, 0.85) + rEnd * t;

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const flute =
        rootFlute > 0 && t < 0.28
          ? 1 + rootFlute * Math.pow(1 - t / 0.28, 2) * Math.cos(theta * 5)
          : 1;
      const r = baseR * flute;
      v.copy(p)
        .addScaledVector(N, Math.cos(theta) * r)
        .addScaledVector(B, Math.sin(theta) * r);
      verts.push(v.x, v.y, v.z);
      uvs.push(u * 2, t * 3);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Curved 3D Arched Foliage Spray Card (`立体弧形散叶簇`, avoids flat billboard look).
 */
export function createCurvedSprayCardGeometry(THREE, w = 1.56, h = 1.32, arch = 0.24) {
  const geo = new THREE.PlaneGeometry(w, h, 4, 4);
  geo.translate(0, h * 0.42, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ny = Math.max(0, y / h);
    const nx = x / (w * 0.5);
    const z = -arch * ny * ny - 0.10 * nx * nx;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Volumetric 3D Crossed-Dome Foliage & Blossom Cluster Geometry (`立体多面穹顶花叶团簇`)
 *
 * Combines 3 radially crossed arched alpha-cutout planes + 1 angled crown cap plane into a
 * single indexed BufferGeometry, then transfers **smooth outward hemispherical canopy normals**
 * onto every vertex. Sunlight wraps seamlessly across the entire cluster from every viewing
 * angle (ground, eye-level, aerial) with ZERO plastic sphere silhouette and ZERO flat-card seams!
 */
export function createVolumetricFoliageClusterGeometry(
  THREE,
  { width = 1.52, height = 1.38, dome = 0.22, flatBias = 1.0 } = {}
) {
  const verts = [];
  const norms = [];
  const uvs = [];
  const indices = [];

  const planes = [
    { yaw: 0.0, pitch: 0.24 * flatBias, roll: 0.06, sx: 1.0, sy: 1.0, ox: 0, oy: 0, oz: 0 },
    { yaw: 1.08, pitch: 0.30 * flatBias, roll: -0.08, sx: 0.96, sy: 0.94, ox: 0.04, oy: 0.02, oz: -0.03 },
    { yaw: -1.04, pitch: 0.28 * flatBias, roll: 0.07, sx: 0.94, sy: 0.92, ox: -0.04, oy: 0.03, oz: 0.03 },
    // Crown-cap plane angled upward so top-down aerial angles also see rich dense blossoms/leaves!
    { yaw: 0.52, pitch: 1.02, roll: 0.0, sx: 0.90, sy: 0.88, ox: 0, oy: height * 0.14, oz: 0 },
  ];

  const mat = new THREE.Matrix4();
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const scaleV = new THREE.Vector3();
  const posV = new THREE.Vector3();
  const v = new THREE.Vector3();
  const nCenter = new THREE.Vector3(0, -height * 0.28, 0);
  const nVec = new THREE.Vector3();

  let vertOffset = 0;

  for (const cfg of planes) {
    const base = new THREE.PlaneGeometry(width, height, 3, 3);
    const pAttr = base.attributes.position;
    const uvAttr = base.attributes.uv;
    const idxAttr = base.index;

    // Arch each card subtly around its center
    for (let i = 0; i < pAttr.count; i++) {
      const x = pAttr.getX(i);
      const y = pAttr.getY(i);
      const nx = x / (width * 0.5);
      const ny = y / (height * 0.5);
      const z = -dome * (nx * nx * 0.55 + ny * ny * 0.45);
      pAttr.setZ(i, z);
    }

    euler.set(cfg.pitch, cfg.yaw, cfg.roll, 'YXZ');
    quat.setFromEuler(euler);
    scaleV.set(cfg.sx, cfg.sy, 1.0);
    posV.set(cfg.ox, cfg.oy, cfg.oz);
    mat.compose(posV, quat, scaleV);

    for (let i = 0; i < pAttr.count; i++) {
      v.fromBufferAttribute(pAttr, i).applyMatrix4(mat);
      verts.push(v.x, v.y, v.z);
      uvs.push(uvAttr.getX(i), uvAttr.getY(i));

      // Outward hemispherical normal biased upward for soft sunlight wrap!
      nVec.subVectors(v, nCenter);
      nVec.y += height * 0.34;
      nVec.normalize();
      norms.push(nVec.x, nVec.y, nVec.z);
    }

    for (let i = 0; i < idxAttr.count; i++) {
      indices.push(idxAttr.getX(i) + vertOffset);
    }
    vertOffset += pAttr.count;
    base.dispose();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Curved 3D Parabolic Cascading Willow Curtain Sheet (`立体抛物垂柳丝绦帘`)
 * Top edge (`y = 0, uv.y = 1`) anchors to an upper willow bough; bottom flares into feathered tips.
 */
export function createWillowCurtainGeometry(
  THREE,
  { widthTop = 0.84, flare = 0.40, dropH = 2.65, archOut = 0.42 } = {}
) {
  const geo = new THREE.PlaneGeometry(widthTop, dropH, 5, 8);
  geo.translate(0, -dropH * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, -y / dropH));
    const nx = x / (widthTop * 0.5);
    x *= 1.0 + flare * t;
    const z = archOut * Math.sin(t * Math.PI * 0.66) - 0.10 * nx * nx;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// ============================================================================
// 3. SHARED MUSEUM-GRADE TREE, CURB & BAMBOO GROVE BUILDERS
// ============================================================================

/**
 * Reusable Classical Courtyard Carved Stone Tree-Well Curb (`青石/白石树池与沃土台`)
 * Grounds courtyard trees in rich garden earth ringed by beveled cut-stone curbing.
 */
export function createSharedStoneTreeCurb(
  THREE,
  materials,
  {
    radius = 1.48,
    height = 0.34,
    sides = 8,
    stoneMat = null,
    earthMat = null,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_stone_tree_curb';

  const sMat =
    stoneMat ||
    materials.carvedMarbleLight ||
    materials.whiteMarble ||
    materials.bluestone ||
    materials.qiluLimestone ||
    materials.treeBark;
  const eMat =
    earthMat ||
    materials.earthMeadow ||
    materials.bluestoneDark ||
    materials.treeBark;

  // Outer carved curb body
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.12, height, sides),
    sMat
  );
  outer.position.y = height * 0.5;
  g.add(outer);

  // Beveled coping cap ring (`压顶石线脚`)
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.05, 0.085, 6, sides),
    sMat
  );
  rim.rotation.x = Math.PI * 0.5;
  rim.rotation.z = Math.PI / sides;
  rim.position.y = height + 0.02;
  g.add(rim);

  // Recessed garden earth mound (`沃土花坛`)
  const earth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius - 0.16, radius - 0.14, height - 0.04, sides),
    eMat
  );
  earth.position.y = (height - 0.04) * 0.5 + 0.04;
  g.add(earth);

  return enableShadows(g);
}

/**
 * Museum-Grade Chinese Flowering Blossom Tree (`杏坛春杏 / 碧桃 / 傲雪红梅 · 公共花木资产`)
 *
 * Zero solid spheres! Built from:
 *   1. Four gnarled gripping root buttresses (`根盘`)
 *   2. Sinuous gnarled fissured trunk with main fork burl (`苍干老瘤`)
 *   3. 6 asymmetric Order-1 curved primary boughs (`一级虬枝`)
 *   4. 14–16 forked Order-2 crooked branches + fine dark terminal twigs (`二三级花枝`)
 *   5. 56 instanced 3D volumetric hemispherical-normal blossom clouds (`InstancedMesh`, 1 draw call!)
 *      with per-instance `setColorAt` inner-rose-shade to sunlit-blush-ivory depth!
 */
export function createSharedBlossomTree(
  THREE,
  materials,
  { scale = 1.0, seed = 0, species = 'apricot', sprayMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = `shared_blossom_tree_${species}`;

  const barkMat = materials.treeBark || materials.treeTrunk;
  const speciesMatMap = {
    apricot: materials.apricotBlossomSpray || materials.apricotSpray,
    peach: materials.peachBlossomSpray || materials.apricotBlossomSpray,
    plum: materials.plumBlossomSpray || materials.apricotBlossomSpray,
  };
  const blossomMat = sprayMat || speciesMatMap[species] || materials.apricotBlossomSpray;

  // Palette tint bounds for per-instance `setColorAt` canopy AO (inner shaded -> outer sunlit)
  const shadeInner =
    species === 'plum' ? 0xd9a6b0 : species === 'peach' ? 0xe0b2c0 : 0xe3c2ca;
  const shadeMid =
    species === 'plum' ? 0xf2d0d8 : species === 'peach' ? 0xf5d7e1 : 0xf7e4e8;
  const shadeSun = 0xffffff;

  // 1. Four Gnarled Surface Root Buttresses gripping the earth
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + 0.35 + seed * 0.8;
    const rLen = 0.50 + hash2(r + seed, 2.3) * 0.18;
    const rootGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(ra) * 0.08, 0.56, Math.sin(ra) * 0.08),
        new THREE.Vector3(Math.cos(ra) * (rLen * 0.56), 0.18, Math.sin(ra) * (rLen * 0.56)),
        new THREE.Vector3(Math.cos(ra) * rLen, -0.02, Math.sin(ra) * rLen),
      ],
      0.105,
      0.030,
      6,
      6
    );
    g.add(new THREE.Mesh(rootGeo, barkMat));
  }

  // 2. Sinuous Leaning Gnarled Ancient Fruit-Tree Trunk (`苍老斜干`)
  const leanX = Math.sin(seed * 2.13) * 0.44;
  const leanZ = Math.cos(seed * 1.71) * 0.34;
  const trunkPts = [
    new THREE.Vector3(0, -0.04, 0),
    new THREE.Vector3(leanX * 0.32 + 0.09, 0.85, leanZ * 0.32 - 0.06),
    new THREE.Vector3(leanX * 0.72 - 0.06, 1.72, leanZ * 0.72 + 0.08),
    new THREE.Vector3(leanX, 2.48, leanZ),
  ];
  g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, trunkPts, 0.28, 0.145, 12, 9, 0.18), barkMat));

  // Subtle gnarled fork knot burl where primary boughs split (`老杏盘结树瘤`)
  const burl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.165, 1), barkMat);
  burl.scale.set(1.12, 0.78, 1.06);
  burl.position.set(leanX, 2.40, leanZ);
  g.add(burl);

  // 3. Upper Crown Group (grounded pivot at main fork for gentle spring-breeze sway)
  const canopy = new THREE.Group();
  canopy.position.set(leanX, 2.42, leanZ);
  g.add(canopy);

  const clusterGeo = createVolumetricFoliageClusterGeometry(THREE, {
    width: 1.44,
    height: 1.24,
    dome: 0.22,
    flatBias: 0.92,
  });
  const clusterEntries = [];
  const dummy = new THREE.Object3D();

  const pushCluster = (x, y, z, scaleVal, yaw, pitch, roll, colorHex) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(pitch, yaw, roll);
    dummy.scale.set(scaleVal * 1.06, scaleVal * 0.92, scaleVal * 1.04);
    dummy.updateMatrix();
    clusterEntries.push({ matrix: dummy.matrix.clone(), color: colorHex });
  };

  // 4. Order-1 Curved Primary Boughs (6 asymmetric limbs) + Order-2 Forked Sub-Branches + Order-3 Twigs
  const boughCount = 6;
  for (let b = 0; b < boughCount; b++) {
    const a = (b / boughCount) * Math.PI * 2 + seed * 0.77 + (hash2(b, seed) - 0.5) * 0.24;
    const isUpperLeader = b % 3 === 0;
    const reach = (isUpperLeader ? 1.55 : 2.05) + hash2(b + seed, 4.1) * 0.42;
    const h = (isUpperLeader ? 1.88 : 1.18) + hash2(b + seed, 6.7) * 0.44;
    const startY = -0.14 + (b % 3) * 0.11;

    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const midX = ca * reach * 0.52 + Math.sin(a) * ((b % 2 === 0 ? 1 : -1) * 0.22);
    const midY = startY + h * 0.62 + 0.12;
    const midZ = sa * reach * 0.52 - Math.cos(a) * ((b % 2 === 0 ? 1 : -1) * 0.22);
    const tipX = ca * reach;
    const tipY = startY + h;
    const tipZ = sa * reach;

    const limbPts = [
      new THREE.Vector3(0, startY, 0),
      new THREE.Vector3(midX, midY, midZ),
      new THREE.Vector3(tipX, tipY, tipZ),
    ];
    canopy.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, limbPts, 0.115, 0.036, 8, 7), barkMat));

    // Order-2 Forked Crooked Sub-Branches (`二级分枝`) branching off each primary bough
    const subCount = isUpperLeader ? 3 : 2;
    for (let s = 0; s < subCount; s++) {
      const forkT = s === 0 ? 0.48 : s === 1 ? 0.74 : 0.88;
      const fx = midX * (1 - (forkT - 0.5) * 0.6) + (tipX - midX) * Math.max(0, forkT - 0.45);
      const fy = startY + h * forkT + 0.06;
      const fz = midZ * (1 - (forkT - 0.5) * 0.6) + (tipZ - midZ) * Math.max(0, forkT - 0.45);

      const subSide = s % 2 === 0 ? 1 : -1;
      const subYaw = a + subSide * (0.48 + hash2(b * 5 + s, seed) * 0.34);
      const subLen = 0.82 + hash2(b * 7 + s, 3.2) * 0.44;
      const subRise = 0.48 + hash2(b * 3 + s, 8.1) * 0.46;

      const sEndX = fx + Math.cos(subYaw) * subLen;
      const sEndY = fy + subRise;
      const sEndZ = fz + Math.sin(subYaw) * subLen;

      const subPts = [
        new THREE.Vector3(fx, fy, fz),
        new THREE.Vector3(
          (fx + sEndX) * 0.5,
          (fy + sEndY) * 0.5 + 0.14,
          (fz + sEndZ) * 0.5
        ),
        new THREE.Vector3(sEndX, sEndY, sEndZ),
      ];
      canopy.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, subPts, 0.048, 0.015, 6, 5), barkMat));

      // Fine Order-3 terminal flowering twig off the sub-branch (`三级细梢`)
      const twigYaw = subYaw - subSide * 0.42;
      const twigPts = [
        new THREE.Vector3((fx + sEndX) * 0.58, (fy + sEndY) * 0.58 + 0.08, (fz + sEndZ) * 0.58),
        new THREE.Vector3(
          sEndX + Math.cos(twigYaw) * 0.42,
          sEndY + 0.24,
          sEndZ + Math.sin(twigYaw) * 0.42
        ),
      ];
      canopy.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, twigPts, 0.022, 0.008, 4, 4), barkMat));

      // Anchor 2 layered blossom clouds directly on this sub-branch & twig!
      const c1Yaw = subYaw + hash2(b + s, 1.1) * 2.0;
      pushCluster(
        sEndX * 0.92,
        sEndY + 0.14,
        sEndZ * 0.92,
        0.82 + hash2(b * 9 + s, 2.7) * 0.26,
        c1Yaw,
        (hash2(b, s + 2) - 0.5) * 0.34,
        (hash2(s, b + 5) - 0.5) * 0.28,
        sEndY > 1.8 ? shadeSun : shadeMid
      );

      pushCluster(
        (fx + sEndX) * 0.56 + Math.cos(twigYaw) * 0.28,
        (fy + sEndY) * 0.58 + 0.22,
        (fz + sEndZ) * 0.56 + Math.sin(twigYaw) * 0.28,
        0.74 + hash2(b * 11 + s, 5.4) * 0.22,
        twigYaw + 0.7,
        (hash2(b + 3, s) - 0.5) * 0.30,
        (hash2(s + 1, b) - 0.5) * 0.26,
        shadeInner
      );
    }

    // Outer primary bough tip blossom cloud + flanking accent puff
    pushCluster(
      tipX + ca * 0.18,
      tipY + 0.16,
      tipZ + sa * 0.18,
      0.92 + hash2(b, 9.2) * 0.24,
      a + 0.4,
      0.14,
      (hash2(b, 4.4) - 0.5) * 0.24,
      shadeSun
    );
    pushCluster(
      tipX * 0.76,
      tipY + 0.36,
      tipZ * 0.76,
      0.84 + hash2(b, 7.6) * 0.20,
      a - 0.85,
      -0.10,
      0.14,
      shadeMid
    );
  }

  // 5. Inner Shaded Depth Clusters + Luminous Sunlit Crown Apex Clouds (organic depth, ZERO solid sphere!)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed * 1.1;
    const rad = 0.52 + (i % 2) * 0.34;
    pushCluster(
      Math.cos(a) * rad,
      1.32 + (i % 3) * 0.28,
      Math.sin(a) * rad,
      0.86 + (i % 2) * 0.16,
      a + 0.9,
      (i % 2 === 0 ? 1 : -1) * 0.18,
      0.10,
      shadeInner
    );
  }
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2 + seed * 0.6 + 0.3;
    const rad = c === 0 ? 0.12 : 0.68 + (c % 2) * 0.32;
    pushCluster(
      Math.cos(a) * rad,
      2.24 + (c === 0 ? 0.36 : (c % 3) * 0.18),
      Math.sin(a) * rad,
      0.90 + (c % 2) * 0.18,
      a,
      0.12,
      (c % 2 - 0.5) * 0.20,
      shadeSun
    );
  }

  emitColoredInstanced(THREE, canopy, clusterGeo, blossomMat, clusterEntries, {
    cast: true,
    receive: true,
  });

  g.scale.setScalar(scale);
  const swayTargets = [{ node: canopy, mesh: canopy, amp: 0.020, speed: 0.84, phase: seed * 1.5 }];
  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return { group: g, mesh: g, canopy, swayTargets };
}

/**
 * Museum-Grade Chinese Ancient Temple Cypress (`千年古桧柏 / 先师手植桧 · 公共花木资产`)
 *
 * Zero solid spheres! Built from:
 *   1. Five buttressed ancient surface roots (`盘根`)
 *   2. Tall spiraling fluted trunk (plus braided pale-bark double helix & deadwood `舍利枝` when `sacredTwisted: true`)
 *   3. 4 asymmetric layered cloud-tiers (`层叠柏云盖`) of crooked horizontal-sweeping boughs + secondary forks
 *   4. ~60 instanced 3D volumetric hemispherical-normal cypress cloud-pad clusters (`InstancedMesh`, 1 draw call!)
 *      with per-instance `setColorAt` deep-shadow-pine to sunlit-jade canopy depth!
 */
export function createSharedAncientCypress(
  THREE,
  materials,
  { scale = 1.0, seed = 0, sacredTwisted = false, sprayMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = sacredTwisted ? 'shared_sacred_twisted_cypress' : 'shared_ancient_cypress';

  const barkMat = sacredTwisted
    ? materials.ancientCypressBark || materials.treeBark
    : materials.treeBark || materials.ancientCypressBark;
  const foliageMat = sprayMat || materials.cypressSpray || materials.broadleafSpray;

  // 1. Five Gnarled Buttress Roots gripping the courtyard earth
  for (let r = 0; r < 5; r++) {
    const ra = (r / 5) * Math.PI * 2 + seed * 0.65;
    const rLen = 0.64 + hash2(r + seed, 1.9) * 0.24;
    const rootGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(ra) * 0.14, 0.76, Math.sin(ra) * 0.14),
        new THREE.Vector3(Math.cos(ra) * (rLen * 0.55), 0.24, Math.sin(ra) * (rLen * 0.55)),
        new THREE.Vector3(Math.cos(ra) * rLen, -0.02, Math.sin(ra) * rLen),
      ],
      0.16,
      0.042,
      6,
      6
    );
    g.add(new THREE.Mesh(rootGeo, barkMat));
  }

  // 2. Tall Spiraling Fluted Ancient Trunk (`苍干左旋如龙`)
  const twistAmp = sacredTwisted ? 0.52 : 0.20;
  const trunkPts = [
    new THREE.Vector3(0, -0.04, 0),
    new THREE.Vector3(Math.sin(seed + 0.6) * twistAmp, 1.55, Math.cos(seed + 0.6) * twistAmp * 0.72),
    new THREE.Vector3(-Math.sin(seed + 1.3) * twistAmp * 0.88, 3.15, Math.sin(seed + 1.1) * twistAmp),
    new THREE.Vector3(Math.cos(seed + 0.8) * twistAmp * 0.56, 4.75, -Math.cos(seed + 0.5) * twistAmp * 0.56),
    new THREE.Vector3(0.06, 6.45, 0.05),
  ];
  g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, trunkPts, 0.46, 0.12, 16, 10, 0.26), barkMat));

  if (sacredTwisted) {
    // Intertwining pale-bark dragon-vine strand & weathered deadwood jin branch (`古桧舍利干`)
    const braidPts = trunkPts.map((p, idx) => {
      const a = idx * 1.48;
      return new THREE.Vector3(p.x + Math.cos(a) * 0.23, p.y, p.z + Math.sin(a) * 0.23);
    });
    g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, braidPts, 0.23, 0.07, 14, 7), barkMat));

    const jinPts = [
      new THREE.Vector3(-0.16, 2.75, 0.14),
      new THREE.Vector3(-1.12, 3.42, 0.64),
      new THREE.Vector3(-1.72, 4.18, 0.86),
    ];
    g.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, jinPts, 0.14, 0.028, 8, 6), barkMat));
  }

  // 3. Asymmetric Layered Cypress Cloud-Tiers (`层叠古柏云盖`)
  const canopyGrp = new THREE.Group();
  canopyGrp.position.set(0.05, 3.65, 0.04);
  g.add(canopyGrp);

  const tiers = sacredTwisted
    ? [
        { y: 0.45, r: 1.72, count: 5, scale: 0.94 },
        { y: 1.55, r: 1.92, count: 5, scale: 0.98 },
        { y: 2.65, r: 1.38, count: 4, scale: 0.88 },
        { y: 3.45, r: 0.72, count: 3, scale: 0.76 },
      ]
    : [
        { y: -0.25, r: 2.08, count: 5, scale: 1.04 },
        { y: 0.95, r: 2.22, count: 5, scale: 1.06 },
        { y: 2.15, r: 1.68, count: 4, scale: 0.94 },
        { y: 3.25, r: 1.02, count: 4, scale: 0.82 },
      ];

  // Flatter, broader cloud-pad cluster geometry suited to horizontal Chinese cypress foliage tiers!
  const padGeo = createVolumetricFoliageClusterGeometry(THREE, {
    width: 1.88,
    height: 1.32,
    dome: 0.20,
    flatBias: 0.68,
  });
  const padEntries = [];
  const dummy = new THREE.Object3D();

  const tierShades = [0x9ab09e, 0xbed2c0, 0xdce8dc, 0xffffff];

  for (let ti = 0; ti < tiers.length; ti++) {
    const tier = tiers[ti];
    const shadeOuter = tierShades[Math.min(tierShades.length - 1, ti)];
    const shadeInner = ti === 0 ? 0x7e9482 : 0x99b09c;

    // Inner-crown layered depth pads around the trunk (replaces the old solid green sphere!)
    for (let ic = 0; ic < 3; ic++) {
      const ia = (ic / 3) * Math.PI * 2 + ti * 1.15 + seed;
      const ir = tier.r * 0.36;
      dummy.position.set(Math.cos(ia) * ir, tier.y + 0.34 + (ic % 2) * 0.14, Math.sin(ia) * ir);
      dummy.rotation.set(0.08, ia + 0.6, (ic - 1) * 0.12);
      dummy.scale.set(tier.scale * 0.96, tier.scale * 0.74, tier.scale * 0.96);
      dummy.updateMatrix();
      padEntries.push({ matrix: dummy.matrix.clone(), color: shadeInner });
    }

    for (let b = 0; b < tier.count; b++) {
      const a = (b / tier.count) * Math.PI * 2 + ti * 0.88 + seed + (hash2(ti * 7 + b, seed) - 0.5) * 0.24;
      const rVar = tier.r * (0.88 + hash2(ti, b + seed) * 0.24);
      const bx = Math.cos(a) * rVar;
      const bz = Math.sin(a) * rVar;

      // Crooked sweeping horizontal-upturned cypress limb (`虬曲横枝`)
      const limbGeo = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(0, tier.y - 0.16, 0),
          new THREE.Vector3(bx * 0.56, tier.y + 0.06, bz * 0.56),
          new THREE.Vector3(bx, tier.y + 0.38, bz),
        ],
        0.135 - ti * 0.018,
        0.036,
        7,
        6
      );
      canopyGrp.add(new THREE.Mesh(limbGeo, barkMat));

      // Forked secondary branchlet near outer half
      const fa = a + (b % 2 === 0 ? 0.55 : -0.55);
      const fx = bx * 0.56 + Math.cos(fa) * (rVar * 0.44);
      const fz = bz * 0.56 + Math.sin(fa) * (rVar * 0.44);
      const subGeo = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(bx * 0.54, tier.y + 0.05, bz * 0.54),
          new THREE.Vector3(fx, tier.y + 0.34, fz),
        ],
        0.052,
        0.018,
        5,
        5
      );
      canopyGrp.add(new THREE.Mesh(subGeo, barkMat));

      // 2 volumetric cloud-pad foliage tufts along the bough + 1 on the secondary fork
      for (let k = 0; k < 2; k++) {
        const distK = k === 0 ? 0.68 : 1.04;
        const ka = a + (k === 0 ? -0.22 : 0.18);
        dummy.position.set(
          Math.cos(ka) * rVar * distK,
          tier.y + 0.36 + k * 0.18,
          Math.sin(ka) * rVar * distK
        );
        dummy.rotation.set(0.10, ka + 0.7, (k - 0.5) * 0.14);
        const s = tier.scale * (0.86 + ((ti + b + k) % 3) * 0.12);
        dummy.scale.set(s * 1.08, s * 0.78, s * 1.04);
        dummy.updateMatrix();
        padEntries.push({ matrix: dummy.matrix.clone(), color: k === 1 ? shadeOuter : shadeInner });
      }

      dummy.position.set(fx, tier.y + 0.42, fz);
      dummy.rotation.set(0.08, fa + 1.1, 0.08);
      dummy.scale.set(tier.scale * 0.86, tier.scale * 0.70, tier.scale * 0.86);
      dummy.updateMatrix();
      padEntries.push({ matrix: dummy.matrix.clone(), color: shadeOuter });
    }
  }

  // Sunlit crown finial tuft (`树冠华盖顶`)
  dummy.position.set(0, 3.88, 0);
  dummy.rotation.set(0.05, seed, 0);
  dummy.scale.set(0.95, 0.82, 0.95);
  dummy.updateMatrix();
  padEntries.push({ matrix: dummy.matrix.clone(), color: 0xffffff });

  emitColoredInstanced(THREE, canopyGrp, padGeo, foliageMat, padEntries, {
    cast: true,
    receive: true,
  });

  g.scale.setScalar(scale);
  const swayTargets = [{ node: canopyGrp, mesh: canopyGrp, amp: 0.013, speed: 0.60, phase: seed * 1.3 }];
  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return { group: g, mesh: g, canopy: canopyGrp, swayTargets };
}

/**
 * Museum-Grade Chinese Waterside Weeping Willow (`苍干虬枝 · 万条垂下绿丝绦`)
 * Uses fluted root buttresses, sinuous leaning trunk, 6 arching dark-bark boughs,
 * 12 golden-olive whip-shoots, 18 airy alpha-cutout upper crown sprays & 28 curved 3D
 * parabolic cascading `丝绦垂柳` frond curtains in 2 independent breeze-sway tiers!
 */
export function createSharedWeepingWillow(
  THREE,
  materials,
  { scale = 1.0, leanX = -0.55, leanZ = 0.15, walkwaySideX = 0, seed = 0 } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_weeping_willow';

  const barkMat = materials.treeBark || materials.treeTrunk;
  const whipMat = materials.willowWhip || materials.bambooRaft || materials.bambooCulmShared || barkMat;
  const crownMat = materials.willowCrownSpray || materials.foliageCanopy;
  const curtainMat = materials.willowCurtain || materials.foliageCanopy;

  // 1. Four Gnarled Surface Root Buttresses gripping the embankment/shore
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + 0.42 + seed;
    const rootGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(ra) * 0.08, 0.55, Math.sin(ra) * 0.08),
        new THREE.Vector3(Math.cos(ra) * 0.28, 0.16, Math.sin(ra) * 0.28),
        new THREE.Vector3(Math.cos(ra) * 0.46, 0.01, Math.sin(ra) * 0.46),
      ],
      0.095,
      0.032,
      6,
      6
    );
    g.add(new THREE.Mesh(rootGeo, barkMat));
  }

  // 2. Sinuous Leaning Fissured Ancient Willow Trunk (`临水斜倚老柳干`)
  const topX = leanX * 0.42;
  const topZ = leanZ * 0.42;
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(topX * 0.38 + 0.06, 0.98, topZ * 0.38 - 0.04),
      new THREE.Vector3(topX * 0.78 - 0.04, 1.98, topZ * 0.78 + 0.05),
      new THREE.Vector3(topX, 2.82, topZ),
    ],
    0.24,
    0.115,
    13,
    9,
    0.14
  );
  g.add(new THREE.Mesh(trunkGeo, barkMat));

  // Gnarled bark knot burl where main willow boughs fork (`老柳盘结树瘤`)
  const knotBurl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 1), barkMat);
  knotBurl.scale.set(1.15, 0.82, 1.10);
  knotBurl.position.set(topX, 2.72, topZ);
  g.add(knotBurl);

  // 3. Six Arching Dark-Bark Primary Boughs + 12 Golden-Olive Whip-Shoots (`苍枝垂拱`)
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2 + 0.28 + seed * 0.5;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const towardsWalkway = walkwaySideX !== 0 && ca * walkwaySideX > 0.25;
    const reach = towardsWalkway ? 0.72 : 1.24 + (b % 3) * 0.18;
    const peakY = 3.78 + (b % 3) * 0.24;
    const tipX = topX + ca * reach;
    const tipZ = topZ + sa * reach;

    const limbGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(topX * 0.92, 2.58 + (b % 2) * 0.14, topZ * 0.92),
        new THREE.Vector3(topX + ca * reach * 0.48, peakY - 0.22, topZ + sa * reach * 0.48),
        new THREE.Vector3(tipX, peakY, tipZ),
        new THREE.Vector3(tipX + ca * 0.26, peakY - 0.28, tipZ + sa * 0.26),
      ],
      0.098,
      0.025,
      9,
      7
    );
    g.add(new THREE.Mesh(limbGeo, barkMat));

    for (const dAng of [-0.26, 0.26]) {
      const wa = a + dAng;
      const wReach = towardsWalkway ? 0.82 : reach + 0.36;
      const whipGeo = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(topX + ca * reach * 0.58, peakY - 0.12, topZ + sa * reach * 0.58),
          new THREE.Vector3(
            topX + Math.cos(wa) * wReach * 0.88,
            peakY + 0.16,
            topZ + Math.sin(wa) * wReach * 0.88
          ),
          new THREE.Vector3(topX + Math.cos(wa) * wReach, peakY - 0.54, topZ + Math.sin(wa) * wReach),
        ],
        0.030,
        0.009,
        7,
        5
      );
      g.add(new THREE.Mesh(whipGeo, whipMat));
    }
  }

  // 4. Two Independent Grounded-Trunk Sway Tiers for Upper Crown Sprays & Cascading Willow Curtains
  const pivotY = 3.84;
  const innerSway = new THREE.Group();
  innerSway.position.set(topX, pivotY, topZ);
  const outerSway = new THREE.Group();
  outerSway.position.set(topX, pivotY, topZ);
  g.add(innerSway, outerSway);

  const crownGeo = createCurvedSprayCardGeometry(THREE, 1.56, 1.30, 0.26);
  const curtainLongGeo = createWillowCurtainGeometry(THREE, { widthTop: 0.88, flare: 0.44, dropH: 2.85, archOut: 0.46 });
  const curtainMedGeo = createWillowCurtainGeometry(THREE, { widthTop: 0.82, flare: 0.36, dropH: 2.22, archOut: 0.34 });
  const curtainHighGeo = createWillowCurtainGeometry(THREE, { widthTop: 0.72, flare: 0.24, dropH: 1.24, archOut: 0.18 });

  // 18 Airy Upper Crown Arching Leaf-Sprays (`柳冠柔叶簇`, batched via InstancedMesh!)
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, 18);
  const dummy = new THREE.Object3D();
  for (let c = 0; c < 18; c++) {
    const ca = (c / 18) * Math.PI * 2 + seed;
    const towardsWalkway = walkwaySideX !== 0 && Math.cos(ca) * walkwaySideX > 0.25;
    const rad = c < 6 ? 0.28 + (c % 2) * 0.18 : towardsWalkway ? 0.54 : 0.86 + (c % 3) * 0.18;
    dummy.position.set(Math.cos(ca) * rad, (c < 6 ? 0.48 : 0.12) + (c % 3) * 0.12, Math.sin(ca) * rad);
    dummy.rotation.set(c < 6 ? 0.68 : 0.38, -ca + Math.PI * 0.5 + ((c % 2) - 0.5) * 0.35, 0);
    dummy.scale.setScalar(0.88 + (c % 3) * 0.12);
    dummy.updateMatrix();
    crownInst.setMatrixAt(c, dummy.matrix);
  }
  crownInst.instanceMatrix.needsUpdate = true;
  crownInst.computeBoundingSphere();
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;
  innerSway.add(crownInst);

  // 28 Cascading 3D Parabolic `丝绦垂柳` Frond Curtains in 2 Interleaved Rings (batched into InstancedMeshes!)
  const innerMatrices = [];
  const outerMatrices = [];
  const highMatrices = [];
  const totalCurtains = 28;
  for (let i = 0; i < totalCurtains; i++) {
    const isOuter = i >= 12;
    const ringIdx = isOuter ? i - 12 : i;
    const ringTotal = isOuter ? 16 : 12;
    const a = (ringIdx / ringTotal) * Math.PI * 2 + (isOuter ? 0.19 : 0.0) + seed * 0.7;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const towardsWalkway = walkwaySideX !== 0 && ca * walkwaySideX > 0.20;

    let rad;
    let yOff;
    if (towardsWalkway) {
      rad = isOuter ? 0.68 : 0.48;
      yOff = 0.06;
    } else if (isOuter) {
      rad = 1.16 + (i % 4) * 0.14 + Math.max(0, ca * leanX + sa * leanZ) * 0.22;
      yOff = 0.08 + (i % 3) * 0.10;
    } else {
      rad = 0.68 + (i % 3) * 0.12;
      yOff = 0.22 + (i % 2) * 0.12;
    }
    dummy.position.set(ca * rad, yOff, sa * rad);
    dummy.rotation.set(0, Math.atan2(ca, sa) + ((i % 3) - 1) * 0.26, 0);
    dummy.scale.set(0.94 + (i % 3) * 0.11, 0.90 + ((i * 7) % 4) * 0.08, 1.0);
    dummy.updateMatrix();
    if (towardsWalkway) {
      highMatrices.push(dummy.matrix.clone());
    } else if (isOuter) {
      outerMatrices.push(dummy.matrix.clone());
    } else {
      innerMatrices.push(dummy.matrix.clone());
    }
  }

  const emitCurtains = (mats, geo, targetGroup) => {
    if (!mats.length) return;
    const im = new THREE.InstancedMesh(geo, curtainMat, mats.length);
    mats.forEach((m, idx) => im.setMatrixAt(idx, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    im.castShadow = true;
    im.receiveShadow = true;
    targetGroup.add(im);
  };
  emitCurtains(innerMatrices, curtainMedGeo, innerSway);
  emitCurtains(outerMatrices, curtainLongGeo, outerSway);
  emitCurtains(highMatrices, curtainHighGeo, outerSway);

  g.scale.setScalar(scale);
  const swayTargets = [
    { node: innerSway, mesh: innerSway, amp: 0.026, speed: 0.92, phase: seed * 1.7 },
    { node: outerSway, mesh: outerSway, amp: 0.048, speed: 1.15, phase: seed * 1.7 + 0.65 },
  ];
  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return { group: g, mesh: g, canopy: outerSway, swayTargets };
}

/**
 * Museum-Grade Ancient Broadleaf / Camphor / Scholar Tree (`古香樟 / 千年古槐 · 虬枝翠盖`)
 * Zero solid spheres! Built from gnarled surface roots, fluted trunk, 6 curved primary boughs,
 * 12 forked secondary branches, and 48 instanced 3D volumetric hemispherical-normal foliage clusters
 * with per-instance `setColorAt` inner-shade-to-sunlit-emerald canopy depth!
 */
export function createSharedBroadleafTree(
  THREE,
  materials,
  { scale = 1.0, seed = 0, sprayMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_broadleaf_tree';

  const barkMat = materials.treeBark || materials.treeTrunk;
  const leafSprayMat = sprayMat || materials.broadleafSpray || materials.foliageCanopy;

  // 1. Four Gnarled Surface Buttress Roots (`根盘老爪`)
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + seed * 0.7;
    const rootGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(ra) * 0.14, 0.74, Math.sin(ra) * 0.14),
        new THREE.Vector3(Math.cos(ra) * 0.44, 0.22, Math.sin(ra) * 0.44),
        new THREE.Vector3(Math.cos(ra) * 0.72, -0.02, Math.sin(ra) * 0.72),
      ],
      0.16,
      0.042,
      6,
      6
    );
    g.add(new THREE.Mesh(rootGeo, barkMat));
  }

  // 2. Fluted Gnarled Trunk (`根盘老干`)
  const leanX = Math.sin(seed * 1.7) * 0.30;
  const leanZ = Math.cos(seed * 1.3) * 0.24;
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, -0.04, 0),
      new THREE.Vector3(leanX * 0.5, 1.65, leanZ * 0.5),
      new THREE.Vector3(leanX, 3.25, leanZ),
    ],
    0.44,
    0.22,
    11,
    9,
    0.22
  );
  g.add(new THREE.Mesh(trunkGeo, barkMat));

  // 3. Six Forked Primary Boughs + Twelve Secondary Branches + 48 Volumetric Foliage Clouds
  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(leanX, 3.2, leanZ);
  g.add(canopyGroup);

  const clusterGeo = createVolumetricFoliageClusterGeometry(THREE, {
    width: 1.98,
    height: 1.66,
    dome: 0.26,
    flatBias: 0.88,
  });
  const clusterEntries = [];
  const dummy = new THREE.Object3D();

  const pushLeaf = (x, y, z, s, yaw, pitch, roll, colorHex) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(pitch, yaw, roll);
    dummy.scale.set(s * 1.06, s * 0.90, s * 1.06);
    dummy.updateMatrix();
    clusterEntries.push({ matrix: dummy.matrix.clone(), color: colorHex });
  };

  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2 + seed * 0.9 + (hash2(b, seed) - 0.5) * 0.22;
    const reach = 1.92 + (b % 3) * 0.38;
    const h = 1.48 + (b % 2) * 0.58;
    const bx = Math.cos(a) * reach;
    const bz = Math.sin(a) * reach;

    const limbGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(0, -0.12, 0),
        new THREE.Vector3(bx * 0.52, h * 0.65, bz * 0.52),
        new THREE.Vector3(bx, h, bz),
      ],
      0.17,
      0.048,
      8,
      7
    );
    canopyGroup.add(new THREE.Mesh(limbGeo, barkMat));

    // 2 forked secondary branches off each primary bough
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? 1 : -1;
      const sa = a + side * 0.56;
      const fx = bx * 0.56;
      const fy = h * 0.62;
      const fz = bz * 0.56;
      const sLen = 1.15 + hash2(b * 3 + s, seed) * 0.38;
      const sx = fx + Math.cos(sa) * sLen;
      const sy = fy + 0.66 + (s % 2) * 0.26;
      const sz = fz + Math.sin(sa) * sLen;

      const subGeo = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(fx, fy, fz),
          new THREE.Vector3(sx, sy, sz),
        ],
        0.068,
        0.022,
        5,
        5
      );
      canopyGroup.add(new THREE.Mesh(subGeo, barkMat));

      pushLeaf(sx, sy + 0.22, sz, 0.96 + ((b + s) % 3) * 0.14, sa + 0.5, 0.10, side * 0.12, 0xd8ead6);
      pushLeaf(
        (fx + sx) * 0.55,
        (fy + sy) * 0.55 + 0.26,
        (fz + sz) * 0.55,
        0.86,
        sa - 0.8,
        -0.08,
        0.08,
        0x9bb59c
      );
    }

    // Outer primary bough tip clusters
    pushLeaf(bx + Math.cos(a) * 0.24, h + 0.22, bz + Math.sin(a) * 0.24, 1.06, a, 0.12, 0.08, 0xf2faf0);
    pushLeaf(bx * 0.78, h + 0.52, bz * 0.78, 0.94, a + 1.1, -0.06, -0.10, 0xdcecd9);
  }

  // Shaded inner depth clusters + sunlit dome apex clusters (ZERO solid sphere!)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed;
    pushLeaf(Math.cos(a) * 0.72, 1.72 + (i % 2) * 0.34, Math.sin(a) * 0.72, 1.02, a + 0.6, 0.08, 0.06, 0x8ea88f);
  }
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2 + seed + 0.4;
    const rad = c === 0 ? 0.14 : 0.88 + (c % 2) * 0.32;
    pushLeaf(Math.cos(a) * rad, 2.78 + (c === 0 ? 0.38 : (c % 2) * 0.22), Math.sin(a) * rad, 1.04, a, 0.10, 0.0, 0xffffff);
  }

  emitColoredInstanced(THREE, canopyGroup, clusterGeo, leafSprayMat, clusterEntries, {
    cast: true,
    receive: true,
  });

  g.scale.setScalar(scale);
  const swayTargets = [{ node: canopyGroup, mesh: canopyGroup, amp: 0.018, speed: 0.68, phase: seed * 1.1 }];
  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return { group: g, mesh: g, canopy: canopyGroup, swayTargets };
}

/**
 * Museum-Grade Feathered Bamboo Grove (`湘妃斑竹 / 江南翠竹林`)
 * Combines arched powdery-node bamboo culms with delicate alpha-cutout `个字竹叶` sprays!
 */
export function createSharedBambooGrove(
  THREE,
  materials,
  { culmCount = 10, height = 5.4, radius = 1.6, seed = 0 } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_bamboo_grove';

  const culmMat = materials.bambooCulmShared || materials.bambooCulm;
  const sprayMat = materials.bambooSpray || materials.foliageCanopy;
  const sprayGeo = createCurvedSprayCardGeometry(THREE, 1.38, 1.32, 0.20);
  const sprayMats = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < culmCount; i++) {
    const a = (i / culmCount) * Math.PI * 2 + seed * 1.1;
    const dist = 0.25 + hash2(i + seed * 7, seed * 3.1) * radius;
    const h = height * (0.76 + hash2(seed * 5 + i, i * 2.3) * 0.38);
    const lean = 0.35 + (i % 3) * 0.22;
    const x0 = Math.cos(a) * dist;
    const z0 = Math.sin(a) * dist;

    const pts = [
      new THREE.Vector3(x0, -0.05, z0),
      new THREE.Vector3(x0 + Math.cos(a) * lean * 0.45, h * 0.52, z0 + Math.sin(a) * lean * 0.45),
      new THREE.Vector3(x0 + Math.cos(a) * lean, h, z0 + Math.sin(a) * lean),
    ];
    const culmGeo = createTaperedLimbGeometry(THREE, pts, 0.058, 0.022, 8, 6);
    g.add(new THREE.Mesh(culmGeo, culmMat));

    const curve = new THREE.CatmullRomCurve3(pts);
    for (const t of [0.62, 0.80, 0.96]) {
      const pt = curve.getPoint(t);
      for (let s = 0; s < 2; s++) {
        dummy.position.copy(pt);
        dummy.rotation.set(0.42 + s * 0.22, a + s * 1.65 + t * 1.2, (s - 0.5) * 0.28);
        dummy.scale.setScalar(0.84 + ((i + s) % 3) * 0.14);
        dummy.updateMatrix();
        sprayMats.push(dummy.matrix.clone());
      }
    }
  }

  if (sprayMats.length > 0) {
    const sprayIM = new THREE.InstancedMesh(sprayGeo, sprayMat, sprayMats.length);
    sprayMats.forEach((m, idx) => sprayIM.setMatrixAt(idx, m));
    sprayIM.instanceMatrix.needsUpdate = true;
    sprayIM.computeBoundingSphere();
    sprayIM.castShadow = true;
    sprayIM.receiveShadow = true;
    g.add(sprayIM);
  }

  const swayTargets = [{ node: g, mesh: g, amp: 0.022, speed: 1.05, phase: seed * 1.4 }];
  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return { group: g, mesh: g, swayTargets };
}

/**
 * Shared Grounded Breeze Animator (`风拂柳丝与古树冠摇曳`).
 * Accepts either flat sway target items `{ node/mesh, amp, speed, phase }` or tree Groups with `userData.swayTargets`.
 */
export function animateBotanicalSway(swayItems, elapsedTime) {
  if (!swayItems || !swayItems.length) return;
  for (let i = 0; i < swayItems.length; i++) {
    const item = swayItems[i];
    if (item && item.userData && Array.isArray(item.userData.swayTargets)) {
      for (const sw of item.userData.swayTargets) {
        const target = sw.node || sw.mesh;
        if (!target) continue;
        target.rotation.z = Math.sin(elapsedTime * sw.speed + sw.phase) * sw.amp;
        target.rotation.x = Math.cos(elapsedTime * (sw.speed * 0.78) + sw.phase) * (sw.amp * 0.65);
      }
      continue;
    }
    const target = item && (item.node || item.mesh);
    if (!target) continue;
    const speed = item.speed || 0.95;
    const amp = item.amp || 0.028;
    const phase = item.phase || i * 1.1;
    target.rotation.z = Math.sin(elapsedTime * speed + phase) * amp;
    target.rotation.x = Math.cos(elapsedTime * (speed * 0.78) + phase) * (amp * 0.65);
  }
}

// ============================================================================
// 4. BATCHED ZERO-SPHERE INSTANCED FOREST & SHRUBLAND EMITTER
// ============================================================================

function mergeIndexedLimbGeometries(THREE, geoList) {
  const verts = [];
  const norms = [];
  const uvs = [];
  const indices = [];
  let offset = 0;

  for (const g of geoList) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    const idx = g.index;
    for (let i = 0; i < p.count; i++) {
      verts.push(p.getX(i), p.getY(i), p.getZ(i));
      norms.push(n ? n.getX(i) : 0, n ? n.getY(i) : 1, n ? n.getZ(i) : 0);
      uvs.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(idx.getX(i) + offset);
      }
    }
    offset += p.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Merges 4 gripping root buttresses + a sinuous tapered trunk + curved primary boughs
 * into ONE indexed `BufferGeometry` (`y = 0` at ground) so 100+ gnarled trees draw in 1 `InstancedMesh`!
 */
export function createSharedGnarledTrunkUnitGeometry(
  THREE,
  {
    height = 4.4,
    rBottom = 0.28,
    rTop = 0.085,
    boughCount = 4,
    boughReach = 1.35,
    boughRise = 1.05,
    cliffLeanZ = 0.0,
    seed = 0.37,
  } = {}
) {
  const parts = [];

  // 1. Four gripping surface root buttresses (`盘根`)
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + 0.35 + seed;
    const rLen = rBottom * 2.15;
    parts.push(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(Math.cos(a) * (rBottom * 0.42), height * 0.14, Math.sin(a) * (rBottom * 0.42)),
          new THREE.Vector3(Math.cos(a) * (rLen * 0.58), height * 0.04, Math.sin(a) * (rLen * 0.58)),
          new THREE.Vector3(Math.cos(a) * rLen, -0.04, Math.sin(a) * rLen),
        ],
        rBottom * 0.38,
        rBottom * 0.12,
        5,
        5
      )
    );
  }

  // 2. Sinuous leaning fluted main trunk (`苍干`)
  const swayX = Math.sin(seed * 3.1) * 0.22;
  const swayZ = Math.cos(seed * 2.3) * 0.18 + cliffLeanZ;
  const topX = swayX * 0.85;
  const topZ = cliffLeanZ * 1.35 + swayZ * 0.45;
  parts.push(
    createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(0, -0.06, 0),
        new THREE.Vector3(swayX * 0.45, height * 0.34, swayZ * 0.38),
        new THREE.Vector3(-swayX * 0.25, height * 0.68, topZ * 0.72),
        new THREE.Vector3(topX, height, topZ),
      ],
      rBottom,
      rTop,
      10,
      8,
      0.18
    )
  );

  // 3. Asymmetric curved primary boughs (`虬曲主枝`)
  for (let b = 0; b < boughCount; b++) {
    const a = (b / boughCount) * Math.PI * 2 + seed * 1.7 + (b % 2) * 0.18;
    const tierFrac = 0.58 + (b / Math.max(1, boughCount)) * 0.36;
    const sy = height * tierFrac;
    const sx = topX * tierFrac;
    const sz = topZ * tierFrac;
    const reach = boughReach * (1.06 - (b / Math.max(1, boughCount)) * 0.24);
    const rise = boughRise * (0.72 + (b % 2) * 0.34);
    const ex = sx + Math.cos(a) * reach;
    const ez = sz + Math.sin(a) * reach + cliffLeanZ * 0.25;
    parts.push(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(sx, sy, sz),
          new THREE.Vector3((sx + ex) * 0.52, sy + rise * 0.58, (sz + ez) * 0.52),
          new THREE.Vector3(ex, sy + rise, ez),
        ],
        rBottom * 0.42,
        rTop * 0.44,
        6,
        5
      )
    );
  }

  return mergeIndexedLimbGeometries(THREE, parts);
}

/**
 * Emits an entire zero-sphere forest or shrubland (`古柏林 / 苍松林 / 燕山红叶林 / 梅林 / 垂柳岸 / 茶垄灌丛`)
 * in just 2 `InstancedMesh` draw calls (1 gnarled branching trunk mesh + 1 volumetric 3D hemispherical-normal
 * alpha-cutout foliage mesh, plus 1 parabolic `丝绦` curtain mesh for `'willow'`).
 *
 * `spots` items can be `{ x, y = 0, z, scale = 1, rotY, leanX = 0, leanZ = 0 }` or `[x, z, scale]` / `[x, y, z, scale]`.
 */
export function emitSharedInstancedForest(
  THREE,
  parent,
  spots,
  {
    species = 'cypress',
    materials = {},
    trunkMat = null,
    sprayMat = null,
    curtainMat = null,
    cliffMode = false,
    castShadow = true,
    receiveShadow = true,
  } = {}
) {
  if (!spots || !spots.length) return null;

  const group = new THREE.Group();
  group.name = `shared_instanced_forest_${species}`;

  const normalizeSpot = (raw, idx) => {
    if (Array.isArray(raw)) {
      if (raw.length >= 4) {
        return {
          x: raw[0],
          y: raw[1],
          z: raw[2],
          scale: raw[3] ?? 1.0,
          rotY: hash2(idx, 3.7) * Math.PI * 2,
          rotX: 0,
          rotZ: 0,
        };
      }
      return {
        x: raw[0],
        y: 0,
        z: raw[1],
        scale: raw[2] ?? 1.0,
        rotY: hash2(idx, 3.7) * Math.PI * 2,
        rotX: 0,
        rotZ: 0,
      };
    }
    return {
      x: raw.x ?? 0,
      y: raw.y ?? 0,
      z: raw.z ?? 0,
      scale: raw.scale ?? raw.s ?? 1.0,
      rotY: raw.rotY ?? raw.yaw ?? hash2(idx, 3.7) * Math.PI * 2,
      rotX: raw.rotX ?? raw.leanZ ?? 0,
      rotZ: raw.rotZ ?? -(raw.leanX ?? 0),
    };
  };

  const resolvedTrunkMat =
    trunkMat ||
    (species === 'cypress'
      ? materials.ancientCypressBark || materials.treeBark || materials.bark || materials.pineBark
      : materials.treeBark || materials.bark || materials.pineBark || materials.ancientCypressBark);

  const speciesSprayLookup = {
    cypress: materials.cypressSpray || materials.broadleafSpray,
    pine: materials.cypressSpray || materials.broadleafSpray,
    broadleaf: materials.broadleafSpray || materials.cypressSpray,
    autumn: materials.autumnMapleSpray || materials.broadleafSpray,
    plum: materials.plumBlossomSpray || materials.peachBlossomSpray || materials.apricotBlossomSpray,
    peach: materials.peachBlossomSpray || materials.apricotBlossomSpray,
    apricot: materials.apricotBlossomSpray || materials.peachBlossomSpray,
    willow: materials.willowCrownSpray || materials.broadleafSpray,
    shrub: materials.broadleafSpray || materials.cypressSpray,
  };
  const resolvedSprayMat = sprayMat || speciesSprayLookup[species] || materials.broadleafSpray;
  const resolvedCurtainMat = curtainMat || materials.willowCurtain || resolvedSprayMat;

  // Low contoured tea-row / alpine scrub mode (`茶垄 / 高原灌丛`, zero spheres!)
  if (species === 'shrub') {
    const shrubGeo = createVolumetricFoliageClusterGeometry(THREE, {
      width: 1.55,
      height: 1.05,
      dome: 0.22,
      flatBias: 0.65,
    });
    const entries = [];
    const dummy = new THREE.Object3D();
    const shades = [0x92ad8e, 0xb5ccb0, 0xd8ead3, 0xf4faf0];
    for (let i = 0; i < spots.length; i++) {
      const sp = normalizeSpot(spots[i], i);
      for (let k = 0; k < 2; k++) {
        const ka = sp.rotY + k * 1.65;
        const off = k === 0 ? 0 : 0.26 * sp.scale;
        dummy.position.set(
          sp.x + Math.cos(ka) * off,
          sp.y + (0.38 + k * 0.12) * sp.scale,
          sp.z + Math.sin(ka) * off
        );
        dummy.rotation.set((k - 0.5) * 0.14, ka, (hash2(i, k + 2) - 0.5) * 0.16);
        dummy.scale.set(sp.scale * 1.08, sp.scale * 0.82, sp.scale * 1.08);
        dummy.updateMatrix();
        entries.push({
          matrix: dummy.matrix.clone(),
          color: shades[(i + k * 2) % shades.length],
        });
      }
    }
    emitColoredInstanced(THREE, group, shrubGeo, resolvedSprayMat, entries, {
      cast: castShadow,
      receive: receiveShadow,
    });
    parent.add(group);
    return group;
  }

  // Tree proportions & canopy cloud recipes per botanical species
  const presets = {
    cypress: {
      trunkH: 4.8,
      rBot: 0.30,
      rTop: 0.085,
      boughReach: 1.35,
      boughRise: 1.05,
      clusterW: 2.35,
      clusterH: 1.65,
      flatBias: 0.68,
      pads: [
        { r: 1.15, a: 0.2, y: 3.55, sx: 1.12, sy: 0.78, col: 0x8ea692 },
        { r: 1.22, a: 2.3, y: 4.25, sx: 1.16, sy: 0.80, col: 0xb4cab6 },
        { r: 1.05, a: 4.4, y: 4.95, sx: 1.04, sy: 0.78, col: 0xd5e4d6 },
        { r: 0.72, a: 1.3, y: 5.65, sx: 0.94, sy: 0.82, col: 0xeaf4ea },
        { r: 0.08, a: 3.1, y: 6.28, sx: 0.86, sy: 0.86, col: 0xffffff },
      ],
    },
    pine: {
      trunkH: 4.4,
      rBot: 0.27,
      rTop: 0.08,
      boughReach: 1.58,
      boughRise: 0.88,
      clusterW: 2.55,
      clusterH: 1.55,
      flatBias: 0.60,
      pads: [
        { r: 1.38, a: 0.1, y: 3.25, sx: 1.20, sy: 0.72, col: 0x8da691 },
        { r: 1.42, a: 2.2, y: 3.95, sx: 1.18, sy: 0.74, col: 0xb4cab6 },
        { r: 1.12, a: 4.3, y: 4.65, sx: 1.08, sy: 0.74, col: 0xd8e8d8 },
        { r: 0.45, a: 1.5, y: 5.32, sx: 1.02, sy: 0.78, col: 0xf6fbf5 },
      ],
    },
    broadleaf: {
      trunkH: 3.9,
      rBot: 0.30,
      rTop: 0.10,
      boughReach: 1.62,
      boughRise: 1.22,
      clusterW: 2.55,
      clusterH: 2.05,
      flatBias: 0.88,
      pads: [
        { r: 1.28, a: 0.3, y: 3.75, sx: 1.06, sy: 0.92, col: 0x94af95 },
        { r: 1.34, a: 2.4, y: 4.15, sx: 1.10, sy: 0.94, col: 0xbcd4bc },
        { r: 1.25, a: 4.5, y: 4.45, sx: 1.06, sy: 0.92, col: 0xdcecd9 },
        { r: 0.58, a: 1.4, y: 5.15, sx: 1.04, sy: 0.95, col: 0xf4fbf2 },
        { r: 0.06, a: 3.6, y: 5.58, sx: 0.96, sy: 0.92, col: 0xffffff },
      ],
    },
    autumn: {
      trunkH: 3.8,
      rBot: 0.26,
      rTop: 0.085,
      boughReach: 1.52,
      boughRise: 1.18,
      clusterW: 2.45,
      clusterH: 1.95,
      flatBias: 0.86,
      pads: [
        { r: 1.22, a: 0.4, y: 3.55, sx: 1.05, sy: 0.90, col: 0xc28a78 },
        { r: 1.28, a: 2.5, y: 3.98, sx: 1.08, sy: 0.92, col: 0xe0aa88 },
        { r: 1.18, a: 4.6, y: 4.35, sx: 1.04, sy: 0.90, col: 0xf4ce9e },
        { r: 0.46, a: 1.6, y: 5.05, sx: 1.00, sy: 0.92, col: 0xfff0d8 },
      ],
    },
    plum: {
      trunkH: 2.8,
      rBot: 0.22,
      rTop: 0.075,
      boughReach: 1.42,
      boughRise: 1.02,
      clusterW: 2.05,
      clusterH: 1.68,
      flatBias: 0.90,
      pads: [
        { r: 1.08, a: 0.2, y: 2.65, sx: 1.02, sy: 0.88, col: 0xd9a6b0 },
        { r: 1.14, a: 2.3, y: 3.05, sx: 1.06, sy: 0.90, col: 0xefc6d0 },
        { r: 1.02, a: 4.4, y: 3.35, sx: 1.00, sy: 0.88, col: 0xfbe2e8 },
        { r: 0.35, a: 1.3, y: 3.88, sx: 0.96, sy: 0.90, col: 0xffffff },
      ],
    },
    willow: {
      trunkH: 3.4,
      rBot: 0.26,
      rTop: 0.095,
      boughReach: 1.55,
      boughRise: 1.08,
      clusterW: 2.15,
      clusterH: 1.65,
      flatBias: 0.78,
      pads: [
        { r: 1.05, a: 0.3, y: 3.95, sx: 1.05, sy: 0.82, col: 0xb8cf9e },
        { r: 1.10, a: 2.4, y: 4.18, sx: 1.08, sy: 0.84, col: 0xd6e8be },
        { r: 1.02, a: 4.5, y: 4.32, sx: 1.04, sy: 0.82, col: 0xecf6dc },
        { r: 0.25, a: 1.2, y: 4.68, sx: 0.96, sy: 0.85, col: 0xffffff },
      ],
    },
  };
  presets.peach = presets.plum;
  presets.apricot = presets.plum;

  const cfg = presets[species] || presets.cypress;
  const cliffLean = cliffMode ? 0.82 : 0.0;

  const trunkGeo = createSharedGnarledTrunkUnitGeometry(THREE, {
    height: cfg.trunkH,
    rBottom: cfg.rBot,
    rTop: cfg.rTop,
    boughCount: 4,
    boughReach: cfg.boughReach,
    boughRise: cfg.boughRise,
    cliffLeanZ: cliffLean,
  });

  const foliageGeo = createVolumetricFoliageClusterGeometry(THREE, {
    width: cfg.clusterW,
    height: cfg.clusterH,
    dome: 0.24,
    flatBias: cfg.flatBias,
  });

  const trunkEntries = [];
  const foliageEntries = [];
  const curtainEntries = [];

  const treeMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const worldMat = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const scaleV = new THREE.Vector3();
  const cTmp = new THREE.Color();

  for (let i = 0; i < spots.length; i++) {
    const sp = normalizeSpot(spots[i], i);
    const s = sp.scale;
    posV.set(sp.x, sp.y, sp.z);
    euler.set(sp.rotX, sp.rotY, sp.rotZ, 'YXZ');
    quat.setFromEuler(euler);
    scaleV.set(s, s, s);
    treeMat.compose(posV, quat, scaleV);

    trunkEntries.push({ matrix: treeMat.clone() });

    const hueShift = (hash2(i, 7.1) - 0.5) * 0.03;
    const lumShift = (hash2(i, 2.9) - 0.5) * 0.05;

    for (let p = 0; p < cfg.pads.length; p++) {
      const pad = cfg.pads[p];
      const pa = pad.a + (hash2(i * 5 + p, 1.9) - 0.5) * 0.32;
      const px = Math.cos(pa) * pad.r;
      const pz = Math.sin(pa) * pad.r + cliffLean * 0.85;
      posV.set(px, pad.y, pz);
      euler.set((hash2(i, p + 4) - 0.5) * 0.18, pa + 0.65, (hash2(p, i + 3) - 0.5) * 0.16, 'YXZ');
      quat.setFromEuler(euler);
      scaleV.set(pad.sx, pad.sy, pad.sx);
      localMat.compose(posV, quat, scaleV);
      worldMat.multiplyMatrices(treeMat, localMat);

      cTmp.setHex(pad.col).offsetHSL(hueShift, 0, lumShift);
      foliageEntries.push({ matrix: worldMat.clone(), color: cTmp.getHex() });
    }

    if (species === 'willow') {
      for (let w = 0; w < 8; w++) {
        const wa = (w / 8) * Math.PI * 2 + (w % 2) * 0.18;
        const wr = 1.28 + (w % 2) * 0.34;
        posV.set(Math.cos(wa) * wr, 4.02 + (w % 2) * 0.14, Math.sin(wa) * wr);
        euler.set(0, Math.atan2(Math.cos(wa), Math.sin(wa)), 0, 'YXZ');
        quat.setFromEuler(euler);
        scaleV.set(1.05, 0.96 + (w % 3) * 0.08, 1.0);
        localMat.compose(posV, quat, scaleV);
        worldMat.multiplyMatrices(treeMat, localMat);
        curtainEntries.push({ matrix: worldMat.clone(), color: w % 2 === 0 ? 0xeaf6db : 0xcce2b4 });
      }
    }
  }

  emitColoredInstanced(THREE, group, trunkGeo, resolvedTrunkMat, trunkEntries, {
    cast: castShadow,
    receive: receiveShadow,
  });
  emitColoredInstanced(THREE, group, foliageGeo, resolvedSprayMat, foliageEntries, {
    cast: castShadow,
    receive: receiveShadow,
  });

  if (species === 'willow' && curtainEntries.length > 0) {
    const curtainGeo = createWillowCurtainGeometry(THREE, {
      widthTop: 0.96,
      flare: 0.44,
      dropH: 2.95,
      archOut: 0.44,
    });
    emitColoredInstanced(THREE, group, curtainGeo, resolvedCurtainMat, curtainEntries, {
      cast: castShadow,
      receive: receiveShadow,
    });
  }

  parent.add(group);
  return group;
}

