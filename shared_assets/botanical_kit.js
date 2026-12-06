/**
 * Chinese Ancient Architecture 3D Museum — Shared Botanical & Foliage Kit (`公共园林花木资产库`)
 * Reusable across all 18 regional exhibition halls (`yueyang_tower`, `chengyang_bridge`,
 * `dujiangyan`, `hongcun_village`, `tengwang_pavilion`, `suzhou_garden`, etc.).
 *
 * Includes:
 *   - 100% Procedural Canvas Alpha-Cutout Textures & PBR Materials:
 *       * `willowCurtain` (`万条垂下绿丝绦` 22-strand cascading lanceolate willow leaf curtain)
 *       * `willowCrownSpray` (`柳冠柔枝散叶簇` airy arching willow crown spray)
 *       * `broadleafSpray` (`古香樟/阔叶乔木散叶簇` layered sunlit broadleaf canopy spray)
 *       * `bambooCulm` (`粉节青竹竿`) & `bambooSpray` (`潇洒个字竹叶枝`)
 *       * `treeBark` (fissured ancient bark + relief bump) & `willowWhip` (supple olive shoot)
 *   - Organic Parametric Geometry Builders:
 *       * `createTaperedLimbGeometry` (fluted root flare & tapered curved trunks/boughs)
 *       * `createWillowCurtainGeometry` (3D parabolic cascading willow frond sheet)
 *       * `createCurvedSprayCardGeometry` (3D arched foliage spray card)
 *   - Museum-Grade Tree & Grove Builders + Grounded Breeze-Sway Animator:
 *       * `createSharedWeepingWillow` (zero solid spheres/cones; 2-tier independent curtain sway)
 *       * `createSharedBroadleafTree` (fluted trunk, tapered forked boughs & feathery alpha-cutout crown)
 *       * `createSharedBambooGrove` (arched segmented culms & feathered ink-wash bamboo leaf sprays)
 *       * `animateBotanicalSway` (smooth grounded breeze kinematics)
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

// ============================================================================
// 1. PROCEDURAL CANVAS BOTANICAL TEXTURES
// ============================================================================

export function buildSharedBarkPair(THREE, renderer, { repeat = [2, 3] } = {}) {
  const S = 512;
  const colC = makeCanvas(S, S);
  const bumpC = makeCanvas(S, S);
  const cctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  if (cctx && bctx) {
    cctx.fillStyle = '#47372a';
    cctx.fillRect(0, 0, S, S);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, S, S);

    // Deep vertical ancient-tree bark fissures & weathered moss highlights
    for (let i = 0; i < 160; i++) {
      const gx = hash2(i, 1.9) * S;
      const w = 1.5 + hash2(i, 7.3) * 4.5;
      const isFissure = i % 3 === 0;
      cctx.strokeStyle = isFissure ? '#231912' : i % 5 === 0 ? '#525d40' : '#65503e';
      cctx.globalAlpha = isFissure ? 0.42 : 0.22;
      cctx.lineWidth = w;
      cctx.beginPath();
      cctx.moveTo(gx, 0);
      for (let y = 0; y <= S; y += 36) {
        cctx.lineTo(gx + Math.sin(y * 0.025 + i * 1.3) * 5.5, y);
      }
      cctx.stroke();

      bctx.strokeStyle = isFissure ? '#1e1e1e' : '#c8c8c8';
      bctx.globalAlpha = 0.40;
      bctx.lineWidth = w;
      bctx.beginPath();
      bctx.moveTo(gx, 0);
      for (let y = 0; y <= S; y += 36) {
        bctx.lineTo(gx + Math.sin(y * 0.025 + i * 1.3) * 5.5, y);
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
      const maxY = 355 + ((i * 37) % 145); // staggered natural lengths (`355..500px`), never a flat cut bottom!
      const swayAmp = 6 + (i % 4) * 3.2;
      const swayPhase = i * 1.35;
      const stemXAt = (y) => x0 + Math.sin((y / S) * Math.PI * 1.65 + swayPhase) * swayAmp * (y / S);

      // Golden-olive flexible willow whip-twig (`柔条柳枝`)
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

          // Sunlit midrib vein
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
 * Airy Broadleaf / Camphor Crown Leaf-Spray Texture (`古香樟散叶簇 · Alpha-Cutout`)
 */
export function buildSharedBroadleafSprayTexture(
  THREE,
  renderer,
  { palette = ['#214a2b', '#2d5f34', '#3c733d', '#4e8747', '#639b53'] } = {}
) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, S, S);
    for (let b = 0; b < 10; b++) {
      const a = -Math.PI * 0.90 + (b / 9) * Math.PI * 0.80;
      const len = 132 + (b % 3) * 22;
      const ex = 192 + Math.cos(a) * len;
      const ey = 342 + Math.sin(a) * len;
      ctx.strokeStyle = '#473626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(192, 354);
      ctx.quadraticCurveTo(192 + Math.cos(a) * len * 0.5, 346 + Math.sin(a) * len * 0.55, ex, ey);
      ctx.stroke();

      for (let k = 0; k < 15; k++) {
        const kt = 0.22 + (k / 14) * 0.84;
        const lx = 192 + Math.cos(a) * len * kt + (((b * 7 + k * 13) % 9) - 4) * 7.5;
        const ly = 346 + Math.sin(a) * len * kt + (((b * 11 + k * 5) % 9) - 4) * 7.5;
        const la = a + (((k * 5 + b) % 7) - 3) * 0.38;
        const r = 13.5 + ((b + k) % 3) * 3.8;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(la);
        ctx.fillStyle = palette[(b * 3 + k) % palette.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.82, -r * 0.48, r * 1.78, 0);
        ctx.quadraticCurveTo(r * 0.82, r * 0.48, 0, 0);
        ctx.fill();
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
  const willowCurtainTex = buildSharedWillowCurtainTexture(THREE, renderer, opts);
  const willowCrownSprayTex = buildSharedWillowCrownSprayTexture(THREE, renderer, opts);
  const broadleafSprayTex = buildSharedBroadleafSprayTexture(THREE, renderer, opts);
  const bambooCulmTex = buildSharedBambooCulmTexture(THREE, renderer);
  const bambooSprayTex = buildSharedBambooSprayTexture(THREE, renderer);

  const textures = [
    barkPair.map,
    barkPair.bumpMap,
    willowCurtainTex,
    willowCrownSprayTex,
    broadleafSprayTex,
    bambooCulmTex,
    bambooSprayTex,
  ];

  const materials = {
    treeBark: new THREE.MeshStandardMaterial({
      map: barkPair.map,
      bumpMap: barkPair.bumpMap,
      bumpScale: 0.052,
      roughness: 0.88,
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
      alphaTest: 0.30,
      side: THREE.DoubleSide,
      shadowSide: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
    }),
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
// 3. SHARED MUSEUM-GRADE TREE & BAMBOO GROVE BUILDERS
// ============================================================================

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
  const knotBurl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 7), barkMat);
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

  // 28 Cascading 3D Parabolic `丝绦垂柳` Frond Curtains in 2 Interleaved Rings (batched into 2 InstancedMeshes!)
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
 * Museum-Grade Ancient Broadleaf / Camphor Tree (`巴陵古香樟 · 虬枝翠盖`)
 * Replaces chunky icosahedron balls with a fluted root-buttressed trunk, 5 tapered curving
 * primary boughs, inner shaded foliage core, and 26 airy curved alpha-cutout leaf-spray clusters!
 */
export function createSharedBroadleafTree(
  THREE,
  materials,
  { scale = 1.0, seed = 0, sprayMat = null, coreMat = null } = {}
) {
  const g = new THREE.Group();
  g.name = 'shared_broadleaf_tree';

  const barkMat = materials.treeBark || materials.treeTrunk;
  const leafSprayMat = sprayMat || materials.broadleafSpray || materials.foliageCanopy;
  const leafCoreMat = coreMat || materials.broadleafCore || materials.foliageCanopy;

  // 1. Fluted gnarled trunk (`根盘老干`)
  const leanX = Math.sin(seed * 1.7) * 0.28;
  const leanZ = Math.cos(seed * 1.3) * 0.22;
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.5, 1.65, leanZ * 0.5),
      new THREE.Vector3(leanX, 3.25, leanZ),
    ],
    0.44,
    0.22,
    10,
    9,
    0.20
  );
  g.add(new THREE.Mesh(trunkGeo, barkMat));

  // 2. Five Forked Tapered Primary Boughs radiating into a broad sunlit canopy
  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(leanX, 3.2, leanZ);
  g.add(canopyGroup);

  const boughTips = [];
  for (let b = 0; b < 5; b++) {
    const a = (b / 5) * Math.PI * 2 + seed * 0.9;
    const reach = 1.85 + (b % 3) * 0.38;
    const h = 1.55 + (b % 2) * 0.52;
    const bx = Math.cos(a) * reach;
    const bz = Math.sin(a) * reach;
    const limbGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(0, -0.1, 0),
        new THREE.Vector3(bx * 0.52, h * 0.65, bz * 0.52),
        new THREE.Vector3(bx, h, bz),
      ],
      0.17,
      0.05,
      8,
      7
    );
    canopyGroup.add(new THREE.Mesh(limbGeo, barkMat));
    boughTips.push({ a, bx, by: h, bz });
  }

  // Soft interior shaded core cushion (gives volumetric depth behind outer alpha-cutout leaves)
  const coreGeo = new THREE.SphereGeometry(1.55, 10, 8);
  const coreMesh = new THREE.Mesh(coreGeo, leafCoreMat);
  coreMesh.scale.set(1.22, 0.72, 1.18);
  coreMesh.position.set(0, 2.05, 0);
  canopyGroup.add(coreMesh);

  // 26 Airy 3D Curved Alpha-Cutout Broadleaf Spray Cards (1 InstancedMesh draw call!)
  const sprayGeo = createCurvedSprayCardGeometry(THREE, 2.45, 2.15, 0.34);
  const sprayMats = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < boughTips.length; i++) {
    const bt = boughTips[i];
    for (let k = 0; k < 4; k++) {
      const ka = bt.a + (k - 1.5) * 0.62;
      const dist = 0.45 + (k % 2) * 0.55;
      dummy.position.set(bt.bx + Math.cos(ka) * dist, bt.by + 0.15 + (k % 3) * 0.32, bt.bz + Math.sin(ka) * dist);
      dummy.rotation.set(0.32 + (k % 2) * 0.24, -ka + Math.PI * 0.5, ((k % 3) - 1) * 0.18);
      dummy.scale.setScalar(0.86 + ((i + k) % 3) * 0.16);
      dummy.updateMatrix();
      sprayMats.push(dummy.matrix.clone());
    }
  }
  // 6 sunlit crown apex sprays
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2 + seed;
    dummy.position.set(Math.cos(a) * 0.65, 2.85 + (c % 2) * 0.28, Math.sin(a) * 0.65);
    dummy.rotation.set(0.62, -a + Math.PI * 0.5, 0);
    dummy.scale.setScalar(0.95 + (c % 2) * 0.16);
    dummy.updateMatrix();
    sprayMats.push(dummy.matrix.clone());
  }

  const sprayIM = new THREE.InstancedMesh(sprayGeo, leafSprayMat, sprayMats.length);
  sprayMats.forEach((m, idx) => sprayIM.setMatrixAt(idx, m));
  sprayIM.instanceMatrix.needsUpdate = true;
  sprayIM.computeBoundingSphere();
  sprayIM.castShadow = true;
  sprayIM.receiveShadow = true;
  canopyGroup.add(sprayIM);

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
