/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Procedural PBR Material & Canvas Texture Library
 *
 * Authentic Northern Frontier Fortification Materiality:
 *   - Ming Fired Grey Fortification Brick (`明代青灰城砖`) with lime mortar & weathering streaks
 *   - Chiseled Yanshan Granite Ashlar (`燕山花岗岩条石`) for battered foundation courses
 *   - Weathered Blue-Grey Flagstone Rampart Deck (`城顶青石马道`)
 *   - Ming Barrel-Tile Grey Glazed Roofs (`筒瓦灰顶`) with satin ridge highlights
 *   - Weathered Crimson Lacquer Timber (`雄关朱红柱木`) & Ming Xuanzi Polychrome Eave Frieze (`青绿旋子彩画`)
 *   - Iron-Studded Fortress Gate Leaves (`包铁朱红城门`) & Carved White Marble Arch Voussoirs (`汉白玉券石`)
 *   - Crisp Stone-Carved & Gold-on-Lapis Pass Plaques (`天下第一雄关` / `居庸关` / `北门锁钥`)
 *   - Yanshan Mountain Granite & Alpine Soil Texture + Beacon Fire / Wolf Smoke / Night Lantern Glow
 */

function makeCanvas(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function finalizeTexture(THREE, canvas, {
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  anisotropy = 4,
} = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Ming Fired Grey Fortification Brick (`明代城砖`) — staggered stretcher-header bond with lime mortar & patina
 */
function buildMingBrickMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  // Pale weathered lime mortar base
  ctx.fillStyle = '#a8a296';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#484848';
  bctx.fillRect(0, 0, w, h);

  const rows = 16;
  const cols = 8;
  const rh = h / rows;
  const cw = w / cols;
  const mortar = 3;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * cw + offset;
      const by = r * rh;
      const rnd = hash2(c + 13, r + 7);
      const tone = 112 + Math.floor(rnd * 38);
      const warm = Math.floor((hash2(r * 3, c * 5) - 0.45) * 14);
      const cr = Math.min(200, Math.max(70, tone + warm + 3));
      const cg = Math.min(198, Math.max(70, tone + Math.floor(warm * 0.6)));
      const cb = Math.min(194, Math.max(70, tone - Math.floor(warm * 0.5) - 2));

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, cw - mortar, rh - mortar);

      // Subtle bevel highlight & lower shadow on each brick face
      ctx.fillStyle = 'rgba(255,250,242,0.09)';
      ctx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, cw - mortar, 3);
      ctx.fillStyle = 'rgba(32,30,28,0.16)';
      ctx.fillRect(bx + mortar * 0.5, by + rh - mortar * 0.5 - 3, cw - mortar, 3);

      // Occasional lichen / rainwater weathering streak
      if (rnd > 0.78) {
        ctx.fillStyle = 'rgba(84,92,72,0.14)';
        ctx.fillRect(bx + mortar, by + mortar, cw - mortar * 2, rh - mortar * 2);
      }

      const bVal = 175 + Math.floor(rnd * 52);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(bx + mortar, by + mortar, cw - mortar * 2, rh - mortar * 2);
    }
  }

  // Fine mineral grain
  for (let i = 0; i < 2400; i++) {
    const x = hash2(i, 1.3) * w;
    const y = hash2(i, 4.7) * h;
    const a = 0.04 + hash2(i, 8.9) * 0.07;
    ctx.fillStyle = hash2(i, 2.2) > 0.5 ? `rgba(255,250,240,${a})` : `rgba(38,36,34,${a})`;
    ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Chiseled Yanshan Granite Ashlar (`花岗岩条石`) — heavy dressed foundation blocks
 */
function buildGraniteAshlarMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#7e796f';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#383838';
  bctx.fillRect(0, 0, w, h);

  const rows = 8;
  const cols = 4;
  const rh = h / rows;
  const cw = w / cols;
  const seam = 4;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.48);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off;
      const y = r * rh;
      const rnd = hash2(c * 7 + 5, r * 11 + 3);
      const base = 138 + Math.floor(rnd * 40);
      const warm = Math.floor((hash2(r, c * 9) - 0.35) * 16);
      ctx.fillStyle = `rgb(${base + warm + 4},${base + Math.floor(warm * 0.7)},${base - 4})`;
      ctx.fillRect(x + seam * 0.5, y + seam * 0.5, cw - seam, rh - seam);

      // Horizontal chisel tool marks
      ctx.strokeStyle = 'rgba(42,38,34,0.09)';
      ctx.lineWidth = 1;
      for (let k = 6; k < rh - 6; k += 8) {
        ctx.beginPath();
        ctx.moveTo(x + seam, y + k);
        ctx.lineTo(x + cw - seam, y + k + (hash2(c + k, r) - 0.5) * 3);
        ctx.stroke();
      }

      const bVal = 185 + Math.floor(rnd * 50);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(x + seam, y + seam, cw - seam * 2, rh - seam * 2);
    }
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 1, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 1, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Rampart Flagstone Deck (`城顶青石马道`)
 */
function buildFlagstoneMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#8b867d';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, w, h);

  const rows = 10;
  const cols = 6;
  const rh = h / rows;
  const cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const rnd = hash2(c + 21, r + 33);
      const v = 132 + Math.floor(rnd * 34);
      ctx.fillStyle = `rgb(${v + 4},${v + 2},${v - 2})`;
      ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      const bv = 190 + Math.floor(rnd * 45);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 2, repeatY: 8, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 2, repeatY: 8, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Northern Imperial Barrel Roof Tiles (`明代灰青筒瓦`)
 */
function buildGreyTileMaps(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  const cols = 16;
  const cw = w / cols;
  for (let c = 0; c < cols; c++) {
    const x = c * cw;
    const g = ctx.createLinearGradient(x, 0, x + cw, 0);
    g.addColorStop(0, '#3e444c');
    g.addColorStop(0.28, '#666e77');
    g.addColorStop(0.54, '#7d8690');
    g.addColorStop(0.82, '#515861');
    g.addColorStop(1, '#343a42');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, cw, h);

    const bg = bctx.createLinearGradient(x, 0, x + cw, 0);
    bg.addColorStop(0, '#444444');
    bg.addColorStop(0.45, '#e8e8e8');
    bg.addColorStop(1, '#383838');
    bctx.fillStyle = bg;
    bctx.fillRect(x, 0, cw, h);
  }

  // Horizontal overlapping tile course steps
  const courses = 14;
  const ch = h / courses;
  for (let r = 0; r < courses; r++) {
    const y = r * ch;
    ctx.fillStyle = 'rgba(20,24,28,0.34)';
    ctx.fillRect(0, y, w, 3.2);
    ctx.fillStyle = 'rgba(215,222,230,0.14)';
    ctx.fillRect(0, y + 3.2, w, 2.0);

    bctx.fillStyle = '#222222';
    bctx.fillRect(0, y, w, 3.5);
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 3, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 3, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Ming Xuanzi Military Polychrome Eave Frieze (`明代青绿旋子彩画`)
 */
function buildXuanziFriezeMap(THREE, maxAniso) {
  const w = 512;
  const h = 192;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep lapis-cobalt & malachite green ground
  ctx.fillStyle = '#1d3c52';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#245848';
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Gold & cinnabar horizontal border moldings
  ctx.fillStyle = '#8b2b22';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillRect(0, h - 14, w, 14);
  ctx.fillStyle = '#d4af52';
  ctx.fillRect(0, 14, w, 6);
  ctx.fillRect(0, h - 20, w, 6);
  ctx.fillRect(0, h * 0.54, w, 4);

  // Repeating Ming Xuanzi (`旋子花`) circular whirl medallions
  const cells = 4;
  const cellW = w / cells;
  for (let i = 0; i < cells; i++) {
    const cx = (i + 0.5) * cellW;
    const cy = h * 0.36;

    // Outer gilt frame
    ctx.strokeStyle = '#d8b458';
    ctx.lineWidth = 3;
    ctx.strokeRect(i * cellW + 8, 24, cellW - 16, h - 48);

    // Xuanzi whirl medallion
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#1b5a4d';
    ctx.fill();
    ctx.strokeStyle = '#e4c468';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#244b6d';
    ctx.fill();
    ctx.strokeStyle = '#f0d888';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e5be5c';
    ctx.fill();

    // Lower emerald panel accent
    ctx.fillStyle = '#e0bd62';
    ctx.fillRect(cx - 26, h * 0.68, 52, 6);
    ctx.fillRect(cx - 14, h * 0.77, 28, 4);
  }

  return finalizeTexture(THREE, c, { repeatX: 3, repeatY: 1, isColor: true, anisotropy: maxAniso });
}

/**
 * Weathered Crimson Fortress Timber (`雄关朱红柱木`)
 */
function buildCrimsonTimberMaps(THREE, maxAniso) {
  const w = 256;
  const h = 256;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const ctx = col.getContext('2d');
  const bctx = bump.getContext('2d');

  ctx.fillStyle = '#7e241d';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  for (let x = 0; x < w; x += 2) {
    const n = hash2(x, 3.1);
    ctx.fillStyle = n > 0.5 ? `rgba(160,52,38,${0.06 + n * 0.08})` : `rgba(52,12,10,${0.08 + n * 0.08})`;
    ctx.fillRect(x, 0, 2, h);
    const bv = 110 + Math.floor(n * 42);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, 0, 2, h);
  }

  return {
    map: finalizeTexture(THREE, col, { repeatX: 1, repeatY: 2, isColor: true, anisotropy: maxAniso }),
    bumpMap: finalizeTexture(THREE, bump, { repeatX: 1, repeatY: 2, isColor: false, anisotropy: maxAniso }),
  };
}

/**
 * Heavy Iron-Studded Fortress Gate Wood (`包铁铜钉朱红城门`)
 */
function buildFortressGateMap(THREE, maxAniso) {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#6c1e18';
  ctx.fillRect(0, 0, w, h);

  // Dark vertical planks
  ctx.strokeStyle = 'rgba(28,8,6,0.45)';
  ctx.lineWidth = 3;
  for (let x = 32; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Iron strap bands
  ctx.fillStyle = '#2d2b2a';
  for (const y of [44, 190, 340, 468]) {
    ctx.fillRect(0, y, w, 16);
  }

  // 9x5 Gilded Brass Gate Studs (`门钉`)
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      const gx = 28 + col * 50;
      const gy = 86 + r * 54;
      const grad = ctx.createRadialGradient(gx - 3, gy - 3, 2, gx, gy, 10);
      grad.addColorStop(0, '#f3d988');
      grad.addColorStop(0.6, '#b88e38');
      grad.addColorStop(1, '#584116');
      ctx.beginPath();
      ctx.arc(gx, gy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, isColor: true, anisotropy: maxAniso });
}

/**
 * Carved Wooden Lattice Window (`格栅箭窗`)
 */
function buildLatticeWindowMap(THREE, maxAniso) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#2b2019';
  ctx.fillRect(0, 0, w, h);

  // Subtle warm interior paper glow behind upper lattice
  const glow = ctx.createLinearGradient(0, 0, 0, h);
  glow.addColorStop(0, '#8a6b48');
  glow.addColorStop(0.65, '#59412b');
  glow.addColorStop(1, '#362318');
  ctx.fillStyle = glow;
  ctx.fillRect(14, 14, w - 28, h - 28);

  // Crimson outer frame + dense muntin grid
  ctx.strokeStyle = '#7c241c';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  ctx.strokeStyle = '#6c1f18';
  ctx.lineWidth = 5;
  for (let x = 42; x < w - 20; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 14);
    ctx.lineTo(x, h - 14);
    ctx.stroke();
  }
  for (let y = 42; y < h - 20; y += 34) {
    ctx.beginPath();
    ctx.moveTo(14, y);
    ctx.lineTo(w - 14, y);
    ctx.stroke();
  }

  return finalizeTexture(THREE, c, { repeatX: 1, repeatY: 1, isColor: true, anisotropy: maxAniso });
}

/**
 * Yanshan Mountain Rock Strata & Moss Texture (`燕山峻岭岩纹`)
 */
function buildMountainRockMap(THREE, maxAniso) {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, w, h);

  // Diagonal granite strata lines (multiplied by vertex colors!)
  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * h;
    const tone = 165 + Math.floor(hash2(i, 9.2) * 58);
    ctx.fillStyle = `rgba(${tone},${tone - 3},${tone - 8},0.35)`;
    ctx.fillRect(0, y, w, 4 + hash2(i, 2.7) * 10);
  }
  for (let i = 0; i < 3200; i++) {
    const x = hash2(i, 5.1) * w;
    const y = hash2(i, 7.3) * h;
    const s = 2 + hash2(i, 1.9) * 5;
    ctx.fillStyle = hash2(i, 3.8) > 0.5 ? 'rgba(255,252,245,0.12)' : 'rgba(42,38,34,0.14)';
    ctx.fillRect(x, y, s, s * 0.6);
  }

  return finalizeTexture(THREE, c, { repeatX: 14, repeatY: 14, isColor: true, anisotropy: maxAniso });
}

/**
 * Crisp Calligraphy Stone / Imperial Plaque (`天下第一雄关` / `居庸关` / `北门锁钥`)
 */
function buildPlaqueTexture(THREE, text, { style = 'stone', maxAniso = 4 } = {}) {
  const w = 768;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (style === 'imperial') {
    ctx.fillStyle = '#14223a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dfb852';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.fillStyle = '#f2d478';
  } else {
    // Carved white-granite stone stele plaque (`汉白玉石刻门额`)
    ctx.fillStyle = '#d9d4c8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9a9386';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = '#6e685d';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.fillStyle = '#2d2924';
  }

  const chars = Array.from(text);
  const fontSize = chars.length <= 3 ? 124 : chars.length <= 4 ? 104 : 84;
  ctx.font = `700 ${fontSize}px "Songti SC", "Noto Serif SC", "STSong", "SimSun", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const span = w - 130;
  chars.forEach((ch, idx) => {
    const cx =
      chars.length === 1
        ? w * 0.5
        : 65 + (idx / (chars.length - 1)) * span;
    if (style === 'imperial') {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillText(ch, cx, h * 0.52);
  });

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Ming Military Banner Texture (`明` / `戚`)
 */
function buildMilitaryBannerTexture(THREE, char = '明', maxAniso = 4) {
  const w = 256;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#9e261c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e0b74f';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, 78, 0, Math.PI * 2);
  ctx.fillStyle = '#d9b148';
  ctx.fill();
  ctx.fillStyle = '#241812';
  ctx.font = '700 112px "Songti SC", "Noto Serif SC", "SimSun", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, w * 0.5, h * 0.50);

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createGreatWallMaterials(THREE, renderer) {
  const maxAniso = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  const textures = [];
  const track = (t) => {
    if (t) textures.push(t);
    return t;
  };

  const brick = buildMingBrickMaps(THREE, maxAniso);
  track(brick.map);
  track(brick.bumpMap);

  const granite = buildGraniteAshlarMaps(THREE, maxAniso);
  track(granite.map);
  track(granite.bumpMap);

  const flagstone = buildFlagstoneMaps(THREE, maxAniso);
  track(flagstone.map);
  track(flagstone.bumpMap);

  const greyTile = buildGreyTileMaps(THREE, maxAniso);
  track(greyTile.map);
  track(greyTile.bumpMap);

  const xuanziMap = track(buildXuanziFriezeMap(THREE, maxAniso));

  const timber = buildCrimsonTimberMaps(THREE, maxAniso);
  track(timber.map);
  track(timber.bumpMap);

  const gateMap = track(buildFortressGateMap(THREE, maxAniso));
  const latticeMap = track(buildLatticeWindowMap(THREE, maxAniso));
  const mountainMap = track(buildMountainRockMap(THREE, maxAniso));
  const bannerMing = track(buildMilitaryBannerTexture(THREE, '明', maxAniso));

  const plaqueCache = new Map();

  const materials = {
    mingBrick: new THREE.MeshStandardMaterial({
      map: brick.map,
      bumpMap: brick.bumpMap,
      bumpScale: 0.14,
      roughness: 0.86,
      metalness: 0.02,
    }),
    graniteAshlar: new THREE.MeshStandardMaterial({
      map: granite.map,
      bumpMap: granite.bumpMap,
      bumpScale: 0.18,
      roughness: 0.90,
      metalness: 0.02,
    }),
    flagstoneDeck: new THREE.MeshStandardMaterial({
      map: flagstone.map,
      bumpMap: flagstone.bumpMap,
      bumpScale: 0.12,
      roughness: 0.88,
      metalness: 0.02,
    }),
    carvedMarble: new THREE.MeshStandardMaterial({
      color: 0xe3ded3,
      bumpMap: granite.bumpMap,
      bumpScale: 0.05,
      roughness: 0.68,
      metalness: 0.03,
    }),
    darkArchInterior: new THREE.MeshStandardMaterial({
      color: 0x262422,
      roughness: 0.95,
      metalness: 0.0,
    }),
    greyRoofTile: new THREE.MeshPhysicalMaterial({
      map: greyTile.map,
      bumpMap: greyTile.bumpMap,
      bumpScale: 0.16,
      roughness: 0.36,
      metalness: 0.06,
      clearcoat: 0.36,
      clearcoatRoughness: 0.28,
      side: THREE.DoubleSide,
    }),
    greyRidge: new THREE.MeshStandardMaterial({
      color: 0x5c646d,
      roughness: 0.44,
      metalness: 0.08,
    }),
    crimsonLacquer: new THREE.MeshPhysicalMaterial({
      map: timber.map,
      bumpMap: timber.bumpMap,
      bumpScale: 0.05,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
    }),
    darkTimber: new THREE.MeshStandardMaterial({
      color: 0x3b261c,
      roughness: 0.78,
      metalness: 0.02,
    }),
    xuanziFrieze: new THREE.MeshStandardMaterial({
      map: xuanziMap,
      roughness: 0.56,
      metalness: 0.06,
    }),
    dougongJade: new THREE.MeshStandardMaterial({
      color: 0x2d6255,
      roughness: 0.54,
      metalness: 0.06,
    }),
    gildedBronze: new THREE.MeshStandardMaterial({
      color: 0xdcb44e,
      roughness: 0.26,
      metalness: 0.88,
    }),
    castIronCannon: new THREE.MeshStandardMaterial({
      color: 0x383c40,
      roughness: 0.42,
      metalness: 0.76,
    }),
    fortressGate: new THREE.MeshStandardMaterial({
      map: gateMap,
      roughness: 0.52,
      metalness: 0.16,
    }),
    latticeWindow: new THREE.MeshStandardMaterial({
      map: latticeMap,
      roughness: 0.58,
      metalness: 0.04,
      emissive: new THREE.Color(0x4a2a10),
      emissiveIntensity: 0.12,
    }),
    bannerMing: new THREE.MeshStandardMaterial({
      map: bannerMing,
      roughness: 0.84,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    mountainTerrain: new THREE.MeshStandardMaterial({
      map: mountainMap,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.0,
    }),
    cliffRock: new THREE.MeshStandardMaterial({
      color: 0x7a766d,
      bumpMap: granite.bumpMap,
      bumpScale: 0.24,
      roughness: 0.93,
      metalness: 0.02,
    }),
    cobbleRoad: new THREE.MeshStandardMaterial({
      map: flagstone.map,
      color: 0xb6ad9d,
      roughness: 0.92,
      metalness: 0.0,
    }),
    pineFoliage: new THREE.MeshStandardMaterial({
      color: 0x2f5434,
      roughness: 0.88,
      metalness: 0.0,
    }),
    autumnFoliage: new THREE.MeshStandardMaterial({
      color: 0xc2552b,
      roughness: 0.86,
      metalness: 0.0,
    }),
    bark: new THREE.MeshStandardMaterial({
      color: 0x4b382a,
      roughness: 0.92,
      metalness: 0.0,
    }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xffd584,
      emissive: new THREE.Color(0xff9a2e),
      emissiveIntensity: 0.85,
      roughness: 0.30,
      metalness: 0.0,
    }),
    beaconFire: new THREE.MeshStandardMaterial({
      color: 0xff9438,
      emissive: new THREE.Color(0xff5212),
      emissiveIntensity: 2.2,
      roughness: 0.25,
      metalness: 0.0,
    }),
    wolfSmoke: new THREE.MeshStandardMaterial({
      color: 0x8c8780,
      transparent: true,
      opacity: 0.42,
      roughness: 1.0,
      depthWrite: false,
    }),
    cloudMist: new THREE.MeshBasicMaterial({
      color: 0xf0eee8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
    getPlaque(text, { style = 'stone' } = {}) {
      const key = `${text}_${style}`;
      if (!plaqueCache.has(key)) {
        const tex = track(buildPlaqueTexture(THREE, text, { style, maxAniso }));
        plaqueCache.set(
          key,
          new THREE.MeshStandardMaterial({
            map: tex,
            roughness: style === 'imperial' ? 0.36 : 0.72,
            metalness: style === 'imperial' ? 0.22 : 0.02,
          })
        );
      }
      return plaqueCache.get(key);
    },
  };

  return {
    materials,
    dispose() {
      Object.values(materials).forEach((m) => {
        if (m && typeof m.dispose === 'function') m.dispose();
      });
      plaqueCache.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
