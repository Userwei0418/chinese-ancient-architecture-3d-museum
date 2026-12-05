/**
 * Chengyang Yongji Wind-and-Rain Bridge & Dong Drum Tower Village
 * (`广西三江 · 程阳永济风雨桥与侗寨鼓楼`)
 * Museum-Grade Procedural 3D Architectural, Structural & Ethnographic Builders (7 Stages)
 *
 * Overhauled Masterpiece Architectural Features:
 *   1. True 8-Sided Octagonal Swept Flying-Horn Eaves (`八角高翘翼角攒尖重檐`) on Inner Bridge Pavilions
 *      & all 9 eaves of the Dong Clan Drum Tower (with white-lime hip ridges, ceramic soaring egrets,
 *      hanging bronze wind-bells & radial exposed rafters).
 *   2. Swept Hip-and-Gable Multi-Eave Palace & Gate Pavilions (`四重/三重歇山翼角重檐`) with double-row
 *      exposed `檐椽 + 飞椽`, sculpted `鳌鱼鸱吻` dragon-fish finials, carved `山花悬鱼` gables, recessed
 *      carved lattice walls, and perimeter upper-tier `平座勾栏` viewing balconies.
 *   3. Sacred Central Pavilion Bridge-Guardian Guanyin Shrine (`桥心护桥观音神龛`), bronze censer,
 *      altar candles, pillar couplets (`抱柱金字楹联`) & Octagonal Coffered Caisson Ceiling (`八角藻井`).
 *   4. Continuous Deck-Edge Tile Rain-Apron Skirt (`桥身护梁披水瓦檐`) sheltering the 3 tiers of
 *      iron-banded mortise-and-tenon cantilevered fir corbel logs (`三层六列老杉伸臂挑梁与燕尾木楔`).
 *   5. Chiselled Hexagonal Cutwater Stone Piers with alternating corner quoins (`隅石棱石`), iron
 *      swallowtail cramps (`铁银锭榫`), 7-part sculpted dragon cutwater heads (`立体镇水螭首`), and
 *      white foamy river bow-wakes (`分水激流白浪纹`), plus stone bridgehead lions (`镇桥石狮`) & drum-stones.
 *   6. Rich West-Bank Dong Clan Village: `「程阳八寨」` 3-roof timber gate archway, 9-eave Octagonal
 *      Drum Tower with iron tripod kettle hearth & cowhide clan drum, 2 tall Dong `禾晾` rice-drying
 *      racks hung with golden sheaves, 3 Lusheng totem pillars, and 7 terraced cantilevered stilt houses.
 *   7. East-Bank stone-walled tea terraces, Merit Stele Pavilion, riverside bluestone docks, 2 spinning
 *      bamboo waterwheels, 4 cormorant fisherman bamboo rafts (`鱼鹰乌篷竹筏`), weeping willows & osmanthus.
 *
 * Strict Geometric Invariants:
 *   - `roofPokes === 0`: Every lower waist-eave (`四方/八角中空腰檐`) wraps strictly outside the next
 *     tier's balcony/wall footprint (`innerR > nextOuterR + 0.08`, `yInner < nextBotY - 0.09`), and
 *     every column/beam/wall/bracket terminates `>= 0.09m` below roof soffits.
 *   - `walkwayBlocks === 0`: Central bridge walkthrough (`|Z| <= 1.25`, `X ∈ [-34, +34]`) is 100% clear.
 */

export const WATER_Y = -1.20;
export const DECK_Y = 4.80;
export const PIER_TOP_Y = 3.10;
export const WEST_PLAZA_Y = 2.60;
export const EAST_BANK_Y = 2.80;
export const PIER_XS = [-32, -16, 0, 16, 32];

export const PAVILION_SPECS = [
  { x: -32, halfX: 2.30, halfZ: 2.62, tiers: 3, roofType: 'hipGable', octagonalUpper: false, plaque: 'west', name: 'westGate' },
  { x: -16, halfX: 2.48, halfZ: 2.70, tiers: 4, roofType: 'octSpire', octagonalUpper: true, plaque: null, name: 'westInner' },
  { x: 0, halfX: 2.88, halfZ: 2.92, tiers: 4, roofType: 'hipGable', octagonalUpper: false, plaque: 'center', name: 'central' },
  { x: 16, halfX: 2.48, halfZ: 2.70, tiers: 4, roofType: 'octSpire', octagonalUpper: true, plaque: null, name: 'eastInner' },
  { x: 32, halfX: 2.30, halfZ: 2.62, tiers: 3, roofType: 'hipGable', octagonalUpper: false, plaque: 'east', name: 'eastGate' },
];

export const CORRIDOR_SPANS = [
  { x0: -29.70, x1: -18.48 },
  { x0: -13.52, x1: -2.88 },
  { x0: 2.88, x1: 13.52 },
  { x0: 18.48, x1: 29.70 },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function fbm2(x, z) {
  let v = 0;
  v += 0.52 * Math.sin(x * 0.045 + z * 0.038) * Math.cos(z * 0.041 - x * 0.027);
  v += 0.28 * Math.sin(x * 0.11 - z * 0.09 + 1.4);
  v += 0.14 * Math.cos(x * 0.23 + z * 0.19 - 0.8);
  return v;
}

export function chengyangTerrainHeightAt(x, z) {
  const meander = Math.sin(z * 0.018) * 5.5 * smoothstep(18, 65, Math.abs(z));
  const rx = x - meander;

  if (Math.abs(rx) < 32.5) {
    const t = Math.abs(rx) / 32.5;
    return -2.85 + Math.pow(t, 2.4) * 1.95 + fbm2(x * 1.4, z * 1.4) * 0.16;
  }

  if (rx <= -32.5) {
    const bankBlend = smoothstep(-32.5, -35.2, rx);
    const hillDistX = smoothstep(-68, -138, rx);
    const hillDistZ = smoothstep(48, 120, Math.abs(z));
    const hillFactor = Math.max(hillDistX, hillDistZ * 0.85);
    const foothills =
      hillFactor * (14.5 + fbm2(x * 0.7, z * 0.7) * 6.8) +
      smoothstep(-96, -185, rx) * 22.0;
    const micro = (1 - smoothstep(-74, -40, rx) * (1 - hillDistZ)) * fbm2(x, z) * 0.42;
    const targetY = WEST_PLAZA_Y + foothills + micro;
    return -0.9 + bankBlend * (targetY - -0.9);
  }

  const bankBlend = smoothstep(32.5, 35.2, rx);
  const terraceStart = smoothstep(52, 128, rx);
  const sideSlope = smoothstep(36, 115, Math.abs(z));
  const rawTeaRise = Math.max(terraceStart * 18.0, sideSlope * 11.5) + smoothstep(105, 190, rx) * 20.0;
  const stepH = 1.65;
  const terracedRise =
    terraceStart > 0.02
      ? Math.floor(rawTeaRise / stepH) * stepH + smoothstep(0.0, 0.35, (rawTeaRise % stepH) / stepH) * stepH
      : rawTeaRise;
  const targetY = EAST_BANK_Y + terracedRise * 0.78 + rawTeaRise * 0.22 + fbm2(x * 0.8, z * 0.8) * 0.32;
  return -0.9 + bankBlend * (targetY - -0.9);
}

export function chengyangHeightAt(x, z) {
  const groundY = chengyangTerrainHeightAt(x, z);
  if (Math.abs(z) <= 2.95) {
    if (x >= -34.25 && x <= 34.25) {
      return Math.max(groundY, DECK_Y);
    }
    if (x >= -41.8 && x < -34.25) {
      const t = (x - -41.8) / (-34.25 - -41.8);
      return Math.max(groundY, WEST_PLAZA_Y + t * (DECK_Y - WEST_PLAZA_Y));
    }
    if (x > 34.25 && x <= 41.6) {
      const t = (41.6 - x) / (41.6 - 34.25);
      return Math.max(groundY, EAST_BANK_Y + t * (DECK_Y - EAST_BANK_Y));
    }
  }
  return groundY;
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

function markRoof(mesh) {
  mesh.userData.isRoof = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function markOrnament(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.userData.isRoofOrnament = true;
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return obj;
}

// ============================================================================
// High-Craft Sculpted Finials, Wind-Bells, Rafters & Multi-Form Roof Builders
// ============================================================================

function createGourdAndEgretFinial(THREE, materials, { scale = 1.0, withEgrets = false } = {}) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.35, 0.05),
    new THREE.Vector2(0.28, 0.24),
    new THREE.Vector2(0.39, 0.52),
    new THREE.Vector2(0.16, 0.84),
    new THREE.Vector2(0.28, 1.12),
    new THREE.Vector2(0.12, 1.40),
    new THREE.Vector2(0.18, 1.56),
    new THREE.Vector2(0.05, 1.82),
    new THREE.Vector2(0.0, 1.98),
  ];
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), materials.gildedFinial);
  g.add(lathe);

  for (const ry of [0.22, 0.84, 1.40]) {
    const lotusRing = new THREE.Mesh(
      new THREE.TorusGeometry(ry < 0.5 ? 0.28 : 0.17, 0.048, 8, 16),
      materials.celadonGlaze
    );
    lotusRing.rotation.x = Math.PI * 0.5;
    lotusRing.position.y = ry;
    g.add(lotusRing);
  }

  // Sculpted White Porcelain Soaring Egrets (`白鹭绕宝顶`) on spire pavilions & Drum Tower
  if (withEgrets) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const egret = createPerchedWhiteEgret(THREE, materials, 0.95);
      egret.position.set(Math.cos(a) * 0.34, 0.56, Math.sin(a) * 0.34);
      egret.rotation.y = -a + Math.PI * 0.5;
      g.add(egret);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

function createPerchedWhiteEgret(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 5, 8), materials.whitePorcelain);
  body.rotation.z = 0.55;
  body.position.set(0, 0.10, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.18, 6), materials.whitePorcelain);
  neck.position.set(0.08, 0.22, 0);
  neck.rotation.z = -0.25;

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.11, 5), materials.gildedFinial);
  beak.rotation.z = -Math.PI * 0.45;
  beak.position.set(0.15, 0.29, 0);

  for (const sz of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.12), materials.whitePorcelain);
    wing.position.set(-0.02, 0.16, sz * 0.08);
    wing.rotation.x = sz * 0.48;
    wing.rotation.z = 0.35;
    g.add(wing);
  }
  g.add(body, neck, beak);
  g.scale.setScalar(scale);
  return g;
}

function createAuspiciousDragonFishChiwen(THREE, materials, dirX = 1, scale = 1.0) {
  const g = new THREE.Group();
  // Open dragon mouth biting the main ridge (`龙口吞脊座`)
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 0.28), materials.celadonGlaze);
  jaw.position.set(0, 0.14, 0);
  g.add(jaw);

  // Coiled fish-dragon tail (`高卷鳌鱼尾`)
  const shape = new THREE.Shape();
  shape.moveTo(-0.18, 0.08);
  shape.lineTo(0.24, 0.08);
  shape.quadraticCurveTo(0.46, 0.38, 0.26, 0.78);
  shape.quadraticCurveTo(0.14, 1.06, 0.42, 1.22);
  shape.quadraticCurveTo(0.06, 1.16, -0.06, 0.84);
  shape.quadraticCurveTo(-0.22, 0.44, -0.18, 0.08);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.08);
  const tail = new THREE.Mesh(geo, materials.celadonGlaze);
  g.add(tail);

  // Gilded dorsal fin & pearl (`金珠剑把`)
  const swordPin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.10), materials.gildedFinial);
  swordPin.position.set(-0.08, 0.68, 0);
  swordPin.rotation.z = 0.26;
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), materials.gildedFinial);
  pearl.position.set(0.32, 1.14, 0);
  g.add(swordPin, pearl);

  g.scale.set(dirX * scale, scale, scale);
  return g;
}

function addHangingWindBell(THREE, parent, materials, x, y, z) {
  const bellGrp = new THREE.Group();
  bellGrp.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 5), materials.darkBronze);
  cord.position.y = -0.09;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.085, 0.15, 8), materials.darkBronze);
  bell.position.y = -0.22;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.14, 0.085), materials.gildedFinial);
  leaf.position.y = -0.35;
  bellGrp.add(cord, bell, leaf);
  parent.add(bellGrp);
}

/**
 * 4-sided hollow curved hip-skirt geometry (`四方中空翼角腰檐`) with upturned flying corners & drip fascia.
 */
function createHollowHipSkirtGeometry(
  THREE,
  {
    innerHX,
    innerHZ,
    outerHX,
    outerHZ,
    yInner,
    yOuter,
    thickness = 0.095,
    cornerLift = 0.38,
    uSegs = 14,
    vSegs = 6,
  }
) {
  const totalU = uSegs * 4;
  const ringPerimPoint = (sideIdx, f, hx, hz) => {
    const s = -1 + 2 * f;
    if (sideIdx === 0) return [s * hx, hz];
    if (sideIdx === 1) return [hx, -s * hz];
    if (sideIdx === 2) return [-s * hx, -hz];
    return [-hx, s * hz];
  };

  const positions = [];
  const uvs = [];
  const indices = [];
  const rows = vSegs + 1;
  const cols = totalU + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      const sagCurve = Math.pow(1 - v, 1.58);
      const baseY = yOuter + (yInner - yOuter) * sagCurve;

      for (let c = 0; c <= totalU; c++) {
        const sideIdx = Math.min(3, Math.floor(c / uSegs));
        const f = (c - sideIdx * uSegs) / uSegs;
        const [ix, iz] = ringPerimPoint(sideIdx, f, innerHX, innerHZ);
        const [ox, oz] = ringPerimPoint(sideIdx, f, outerHX, outerHZ);

        const px = ix + (ox - ix) * v;
        const pz = iz + (oz - iz) * v;

        const cornerDist = Math.min(f, 1 - f) * 2;
        const lift = Math.pow(1 - cornerDist, 2.25) * Math.pow(v, 1.65) * cornerLift;
        const flare = 1 + Math.pow(1 - cornerDist, 2.4) * Math.pow(v, 1.85) * 0.068;

        positions.push(px * flare, baseY + lift + yOff, pz * flare);
        uvs.push((c / uSegs) * 1.8, v * 1.5);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
      indices.push(topCount + a, topCount + b, topCount + d, topCount + b, topCount + e, topCount + d);
    }
  }
  const rOut = vSegs;
  for (let c = 0; c < totalU; c++) {
    const t0 = rOut * cols + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = b0 + 1;
    indices.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * True 8-sided Octagonal Hollow Swept Flying-Horn Skirt (`八角中空高翘飞檐腰檐`)
 * for Inner Bridge Pavilions & the 9-Eave Dong Clan Drum Tower!
 */
function createOctagonalHollowSkirtGeometry(
  THREE,
  {
    innerR,
    outerR,
    yInner,
    yOuter,
    thickness = 0.09,
    cornerLift = 0.42,
    segPerSide = 6,
    vSegs = 6,
  }
) {
  const sides = 8;
  const totalU = sides * segPerSide;
  const octVert = (idx, radius) => {
    const ang = (idx / sides) * Math.PI * 2 + Math.PI / 8;
    return [Math.cos(ang) * radius, Math.sin(ang) * radius];
  };

  const positions = [];
  const uvs = [];
  const indices = [];
  const rows = vSegs + 1;
  const cols = totalU + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      const sagCurve = Math.pow(1 - v, 1.56);
      const baseY = yOuter + (yInner - yOuter) * sagCurve;

      for (let c = 0; c <= totalU; c++) {
        const sIdx = Math.min(sides - 1, Math.floor(c / segPerSide));
        const f = (c - sIdx * segPerSide) / segPerSide;

        const [ix0, iz0] = octVert(sIdx, innerR);
        const [ix1, iz1] = octVert(sIdx + 1, innerR);
        const [ox0, oz0] = octVert(sIdx, outerR);
        const [ox1, oz1] = octVert(sIdx + 1, outerR);

        const ix = ix0 + (ix1 - ix0) * f;
        const iz = iz0 + (iz1 - iz0) * f;
        const ox = ox0 + (ox1 - ox0) * f;
        const oz = oz0 + (oz1 - oz0) * f;

        const px = ix + (ox - ix) * v;
        const pz = iz + (oz - iz) * v;

        const cornerDist = Math.min(f, 1 - f) * 2;
        const lift = Math.pow(1 - cornerDist, 2.15) * Math.pow(v, 1.65) * cornerLift;
        const flare = 1 + Math.pow(1 - cornerDist, 2.3) * Math.pow(v, 1.8) * 0.065;

        positions.push(px * flare, baseY + lift + yOff, pz * flare);
        uvs.push((c / segPerSide) * 1.1, v * 1.45);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
      indices.push(topCount + a, topCount + b, topCount + d, topCount + b, topCount + e, topCount + d);
    }
  }
  const rOut = vSegs;
  for (let c = 0; c < totalU; c++) {
    const t0 = rOut * cols + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = b0 + 1;
    indices.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Adds 8 sculpted whitewashed-lime flying hip ridges (`八角粉白翼脊`), upturned horn finials,
 * perched ceramic egrets, radial exposed rafters, and hanging bronze wind-bells to an octagonal eave!
 */
function addOctagonalEaveOrnaments(
  THREE,
  parent,
  materials,
  { innerR, outerR, yInner, yOuter, cornerLift, withBells = true, withEgrets = true, withRafters = true }
) {
  const orn = new THREE.Group();
  const sides = 8;

  for (let i = 0; i < sides; i++) {
    const ang = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const tipR = outerR * 1.062;
    const tipY = yOuter + cornerLift;

    const p0 = new THREE.Vector3(cos * innerR, yInner + 0.03, sin * innerR);
    const pm = new THREE.Vector3(
      cos * (innerR * 0.42 + tipR * 0.58),
      yInner * 0.34 + tipY * 0.66 - 0.14,
      sin * (innerR * 0.42 + tipR * 0.58)
    );
    const p1 = new THREE.Vector3(cos * tipR, tipY + 0.07, sin * tipR);
    const curve = new THREE.CatmullRomCurve3([p0, pm, p1]);
    const hipRidge = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 10, 0.062, 6, false),
      materials.whiteLimeRidge
    );
    orn.add(hipRidge);

    // Dramatic Southern upturned horn-tip (`南方牛角起翘脊尖`)
    const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 6), materials.whiteLimeRidge);
    hornTip.position.set(cos * (tipR + 0.04), tipY + 0.25, sin * (tipR + 0.04));
    hornTip.rotation.z = -cos * 0.36;
    hornTip.rotation.x = sin * 0.36;
    orn.add(hornTip);

    if (withEgrets) {
      const egret = createPerchedWhiteEgret(THREE, materials, 0.68);
      egret.position.set(cos * (tipR - 0.24), tipY + 0.06, sin * (tipR - 0.24));
      egret.rotation.y = -ang;
      orn.add(egret);
    }

    if (withBells) {
      addHangingWindBell(THREE, orn, materials, cos * (tipR - 0.06), tipY - 0.10, sin * (tipR - 0.06));
    }

    // Radial exposed rafters along each octagonal facet (`放射檐椽`)
    if (withRafters) {
      const angNext = ((i + 1) / sides) * Math.PI * 2 + Math.PI / 8;
      for (let k = 1; k <= 3; k++) {
        const f = k / 4;
        const aMid = ang + (angNext - ang) * f;
        const rMid = outerR * 0.80;
        const rafter = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.055, 0.055),
          materials.seasonedFir
        );
        rafter.position.set(Math.cos(aMid) * rMid, yOuter - 0.08, Math.sin(aMid) * rMid);
        rafter.rotation.y = -aMid;
        rafter.rotation.z = -0.26;
        orn.add(rafter);
      }
    }
  }

  markOrnament(orn);
  parent.add(orn);
}

function createOctagonalSpireCapRoof(
  THREE,
  materials,
  { outerR, yEave, riseY, cornerLift = 0.38, finialScale = 1.15 }
) {
  const group = new THREE.Group();
  const apexR = 0.20;
  const geo = createOctagonalHollowSkirtGeometry(THREE, {
    innerR: apexR,
    outerR,
    yInner: yEave + riseY,
    yOuter: yEave,
    thickness: 0.09,
    cornerLift,
    segPerSide: 6,
    vSegs: 6,
  });
  group.add(markRoof(new THREE.Mesh(geo, materials.dongRoofTile)));

  addOctagonalEaveOrnaments(THREE, group, materials, {
    innerR: apexR,
    outerR,
    yInner: yEave + riseY,
    yOuter: yEave,
    cornerLift,
    withBells: true,
    withEgrets: true,
    withRafters: true,
  });

  const orn = new THREE.Group();
  const finial = createGourdAndEgretFinial(THREE, materials, { scale: finialScale, withEgrets: true });
  finial.position.set(0, yEave + riseY - 0.04, 0);
  orn.add(finial);
  markOrnament(orn);
  group.add(orn);

  return group;
}

function addFourCornerHipRidgesAndRafters(
  THREE,
  parent,
  materials,
  { ix, iz, iy, ox, oz, oy, baseHX, baseHZ, yEave, withBells = true, withRafters = true }
) {
  const orn = new THREE.Group();
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p0 = new THREE.Vector3(sx * ix, iy, sz * iz);
      const pm = new THREE.Vector3(
        sx * (ix * 0.42 + ox * 0.58),
        iy * 0.34 + oy * 0.66 - 0.14,
        sz * (iz * 0.42 + oz * 0.58)
      );
      const p1 = new THREE.Vector3(sx * ox, oy + 0.08, sz * oz);
      const curve = new THREE.CatmullRomCurve3([p0, pm, p1]);
      const ridge = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 12, 0.072, 6, false),
        materials.whiteLimeRidge
      );
      orn.add(ridge);

      // Upturned Southern horn tip + perched ceramic egret + marching ridge beasts
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.44, 6), materials.whiteLimeRidge);
      horn.position.set(sx * ox * 1.015, oy + 0.27, sz * oz * 1.015);
      horn.rotation.z = -sx * 0.35;
      horn.rotation.x = sz * 0.35;
      orn.add(horn);

      const egret = createPerchedWhiteEgret(THREE, materials, 0.72);
      egret.position.set(sx * ox * 0.88, oy + 0.04, sz * oz * 0.88);
      egret.rotation.y = Math.atan2(-sz, -sx);
      orn.add(egret);

      for (const bu of [0.64, 0.78]) {
        const bp = curve.getPoint(bu);
        const beast = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.17, 6), materials.gildedFinial);
        beast.position.set(bp.x, bp.y + 0.10, bp.z);
        orn.add(beast);
      }

      if (withBells) {
        addHangingWindBell(THREE, orn, materials, sx * ox * 0.98, oy - 0.10, sz * oz * 0.98);
      }
    }
  }

  // Exposed double-rhythm eave rafters (`檐椽 + 飞椽`) strictly below soffit
  if (withRafters && baseHX && baseHZ) {
    const countX = Math.max(4, Math.round((baseHX * 2) / 0.68));
    for (let i = 0; i <= countX; i++) {
      const x = (-1 + (2 * i) / countX) * (baseHX * 0.92);
      for (const sz of [-1, 1]) {
        const rMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.68), materials.seasonedFir);
        rMesh.position.set(x, yEave - 0.10, sz * (baseHZ - 0.36));
        rMesh.rotation.x = sz * 0.28;
        orn.add(rMesh);
      }
    }
    const countZ = Math.max(4, Math.round((baseHZ * 2) / 0.68));
    for (let i = 0; i <= countZ; i++) {
      const z = (-1 + (2 * i) / countZ) * (baseHZ * 0.92);
      for (const sx of [-1, 1]) {
        const rMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.06), materials.seasonedFir);
        rMesh.position.set(sx * (baseHX - 0.36), yEave - 0.10, z);
        rMesh.rotation.z = -sx * 0.28;
        orn.add(rMesh);
      }
    }
  }

  markOrnament(orn);
  parent.add(orn);
}

function createHipAndGableCapRoof(
  THREE,
  materials,
  { outerHX, outerHZ, yEave, riseY, ridgeHalfX, cornerLift = 0.42, withBells = true }
) {
  const group = new THREE.Group();
  const thickness = 0.095;
  const gableHalfZ = outerHZ * 0.36;
  const yGable = yEave + riseY * 0.64;
  const yRidge = yEave + riseY;

  const lowerSkirtGeo = createHollowHipSkirtGeometry(THREE, {
    innerHX: ridgeHalfX,
    innerHZ: gableHalfZ,
    outerHX,
    outerHZ,
    yInner: yGable,
    yOuter: yEave,
    thickness,
    cornerLift,
    uSegs: 14,
    vSegs: 6,
  });
  group.add(markRoof(new THREE.Mesh(lowerSkirtGeo, materials.dongRoofTile)));

  const uSegs = 14;
  const vSegs = 6;
  const pos = [];
  const uvs = [];
  const idx = [];
  const topSpanX = ridgeHalfX + 0.20;
  const topSpanZ = gableHalfZ + 0.07;

  for (let side = -1; side <= 1; side += 2) {
    const baseVert = pos.length / 3;
    for (let layer = 0; layer < 2; layer++) {
      const yOff = layer === 0 ? 0 : -thickness;
      for (let r = 0; r <= vSegs; r++) {
        const v = r / vSegs;
        const z = side * topSpanZ * v;
        const curveY = yGable + (yRidge - yGable) * Math.pow(1 - v, 1.38);
        for (let c = 0; c <= uSegs; c++) {
          const u = c / uSegs;
          const x = (-1 + 2 * u) * topSpanX;
          const endLift = Math.pow(Math.abs(-1 + 2 * u), 2.5) * 0.18 * (1 - v * 0.5);
          pos.push(x, curveY + endLift + yOff, z);
          uvs.push(u * 2.6, v * 1.4);
        }
      }
    }
    const cols = uSegs + 1;
    const layerCount = (vSegs + 1) * cols;
    for (let r = 0; r < vSegs; r++) {
      for (let c = 0; c < uSegs; c++) {
        const a = baseVert + r * cols + c;
        const b = a + 1;
        const d = baseVert + (r + 1) * cols + c;
        const e = d + 1;
        if (side > 0) {
          idx.push(a, d, b, b, d, e);
          idx.push(layerCount + a, layerCount + b, layerCount + d, layerCount + b, layerCount + e, layerCount + d);
        } else {
          idx.push(a, b, d, b, e, d);
          idx.push(layerCount + a, layerCount + d, layerCount + b, layerCount + b, layerCount + d, layerCount + e);
        }
      }
    }
  }
  const upperGeo = new THREE.BufferGeometry();
  upperGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  upperGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  upperGeo.setIndex(idx);
  upperGeo.computeVertexNormals();
  upperGeo.computeBoundingSphere();
  group.add(markRoof(new THREE.Mesh(upperGeo, materials.dongRoofTile)));

  // Sculpted Gable Boards (`歇山山花板与悬鱼博风`), Main Ridge & Twin Dragon-Fish Chiwen Finials
  const ornaments = new THREE.Group();
  for (const sx of [-1, 1]) {
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-gableHalfZ, 0);
    gableShape.lineTo(gableHalfZ, 0);
    gableShape.lineTo(0, yRidge - yGable - 0.02);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.08, bevelEnabled: false });
    const gablePanel = new THREE.Mesh(gableGeo, materials.paintedBeam);
    gablePanel.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    gablePanel.position.set(sx * (ridgeHalfX - 0.02), yGable, 0);
    ornaments.add(gablePanel);

    // Gable vergeboards (`博风板`)
    for (const sz of [-1, 1]) {
      const vergeLen = Math.hypot(gableHalfZ, yRidge - yGable) + 0.14;
      const vergeAng = Math.atan2(yRidge - yGable, gableHalfZ);
      const verge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, vergeLen), materials.whiteLimeRidge);
      verge.position.set(sx * (ridgeHalfX + 0.10), (yGable + yRidge) * 0.5, sz * gableHalfZ * 0.5);
      verge.rotation.x = -sz * vergeAng;
      ornaments.add(verge);
    }

    // Carved gilded `悬鱼` pendant
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), materials.gildedFinial);
    pendant.scale.set(0.55, 1.65, 0.85);
    pendant.position.set(sx * (ridgeHalfX + 0.14), yRidge - 0.26, 0);
    ornaments.add(pendant);
  }

  // Openwork Whitewashed-Lime & Tile Main Ridge (`镂空灰塑正脊`)
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(topSpanX * 2 + 0.18, 0.30, 0.24),
    materials.whiteLimeRidge
  );
  mainRidge.position.set(0, yRidge + 0.13, 0);
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(topSpanX * 2 + 0.28, 0.10, 0.32),
    materials.slateRidge
  );
  ridgeCap.position.set(0, yRidge + 0.30, 0);
  ornaments.add(mainRidge, ridgeCap);

  const centerFinial = createGourdAndEgretFinial(THREE, materials, { scale: 0.72, withEgrets: false });
  centerFinial.position.set(0, yRidge + 0.34, 0);
  ornaments.add(centerFinial);

  for (const sx of [-1, 1]) {
    const chiwen = createAuspiciousDragonFishChiwen(THREE, materials, sx, 0.92);
    chiwen.position.set(sx * (topSpanX + 0.04), yRidge + 0.26, 0);
    ornaments.add(chiwen);
  }
  markOrnament(ornaments);
  group.add(ornaments);

  addFourCornerHipRidgesAndRafters(THREE, group, materials, {
    ix: ridgeHalfX,
    iz: gableHalfZ,
    iy: yGable + 0.04,
    ox: outerHX * 1.065,
    oz: outerHZ * 1.065,
    oy: yEave + cornerLift + 0.04,
    baseHX: outerHX,
    baseHZ: outerHZ,
    yEave,
    withBells,
    withRafters: true,
  });

  return group;
}

/**
 * Multi-tier Dong Dougong Corbel Bracket Cluster (`如意斗拱挑枋`) strictly within `[yTop - 0.54, yTop - 0.10]`
 * so zero bracket blocks ever touch roof tiles starting at `yTop`.
 */
function addPerimeterDougongBrackets(THREE, parent, materials, { hx, hz, yTop, countPerSide = 4 }) {
  const bracketGroup = new THREE.Group();
  const topGongY = yTop - 0.14; // top face = yTop - 0.10 < yTop - 0.09!
  const midGongY = yTop - 0.26;
  const luDouY = yTop - 0.40;

  const addCluster = (bx, bz, rotY) => {
    const b = new THREE.Group();
    const luDou = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.20), materials.weatheredFir);
    luDou.position.set(0, luDouY, 0);

    const huaGong1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.52), materials.seasonedFir);
    huaGong1.position.set(0, midGongY, 0.14);
    const crossGong1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.12), materials.cinnabarPillar);
    crossGong1.position.set(0, midGongY + 0.02, 0.16);

    const huaGong2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.72), materials.seasonedFir);
    huaGong2.position.set(0, topGongY, 0.24);
    const lingGong = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.12), materials.weatheredFir);
    lingGong.position.set(0, topGongY, 0.44);

    b.add(luDou, huaGong1, crossGong1, huaGong2, lingGong);
    b.position.set(bx, 0, bz);
    b.rotation.y = rotY;
    bracketGroup.add(b);
  };

  for (let i = 0; i < countPerSide; i++) {
    const t = countPerSide === 1 ? 0 : -0.82 + (1.64 * i) / (countPerSide - 1);
    addCluster(t * hx, hz, 0);
    addCluster(t * hx, -hz, Math.PI);
    addCluster(hx, t * hz, Math.PI * 0.5);
    addCluster(-hx, t * hz, -Math.PI * 0.5);
  }
  enableShadows(bracketGroup);
  parent.add(bracketGroup);
}

function addOctagonalDougongBrackets(THREE, parent, materials, { radius, yTop }) {
  const bracketGroup = new THREE.Group();
  const topGongY = yTop - 0.14;
  const midGongY = yTop - 0.28;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const b = new THREE.Group();
    const dou = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.18), materials.weatheredFir);
    dou.position.set(0, midGongY - 0.10, 0);
    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.10, 0.48), materials.seasonedFir);
    arm1.position.set(0, midGongY, 0.14);
    const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.66), materials.cinnabarPillar);
    arm2.position.set(0, topGongY, 0.24);
    b.add(dou, arm1, arm2);
    b.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    b.rotation.y = -a + Math.PI * 0.5;
    bracketGroup.add(b);
  }
  enableShadows(bracketGroup);
  parent.add(bracketGroup);
}

// ============================================================================
// STAGE 1: Guangxi Linxi River Karst Valley, Stone Tea Terraces & Waterwheels
// ============================================================================

function createKarstPeakMesh(
  THREE,
  materials,
  { radius, height, seed, layer = 'mid', aspectX = 1.0, aspectZ = 1.0, leanX = 0, leanZ = 0 }
) {
  const radialSegs = 36;
  const heightSegs = 26;
  const geo = new THREE.CylinderGeometry(radius * 0.10, radius, height, radialSegs, heightSegs, false);
  geo.translate(0, height * 0.5, 0);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  // Three-depth Guangxi ink-wash palette (`近翠 · 中青 · 远黛`) for poetic Guibei landscape layering
  const cForestNear = new THREE.Color(0x285637);
  const cForestMid = new THREE.Color(0x376652);
  const cForestFar = new THREE.Color(0x5d7e83);
  const cRockNear = new THREE.Color(0x5c6d67);
  const cRockMid = new THREE.Color(0x697c7a);
  const cRockFar = new THREE.Color(0x7c9398);
  const cLightLimestone = new THREE.Color(0x889892);
  const cSummitNear = new THREE.Color(0x3a6b42);
  const cSummitMid = new THREE.Color(0x4c7c68);
  const cSummitFar = new THREE.Color(0x749499);
  const cMistFoot = new THREE.Color(0x9bb5b3);

  const cForest = layer === 'near' ? cForestNear : layer === 'far' ? cForestFar : cForestMid;
  const cRock = layer === 'near' ? cRockNear : layer === 'far' ? cRockFar : cRockMid;
  const cSummit = layer === 'near' ? cSummitNear : layer === 'far' ? cSummitFar : cSummitMid;
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, vy / height));
    const angle = Math.atan2(vz, vx);

    // Smooth Guangxi karst profile: wide gentle foothill apron (`山麓缓坡`) -> fluted steep limestone body -> rounded dome crown
    const talusFlare = Math.pow(Math.max(0, 1 - hNorm / 0.34), 2.15) * 0.58;
    const domeShoulder = Math.sin(Math.min(1, hNorm * 1.04) * Math.PI * 0.5);
    const towerProfile = (1 - domeShoulder * 0.68) * (1 + 0.22 * Math.sin(hNorm * Math.PI)) + talusFlare;
    const ridgeFlute =
      1 +
      0.16 * Math.sin(angle * 3 + seed) * (1 - hNorm * 0.28) +
      0.11 * Math.cos(angle * 5 - seed * 1.4) * (1 - hNorm * 0.35) +
      0.06 * Math.sin(angle * 8 + seed * 2.1) +
      0.04 * Math.sin(vy * 0.18 + angle * 2 + seed);

    // Organic twin-shoulder / karst saddle undulation along the flanks
    const shoulderLobe =
      0.14 *
      Math.max(0, Math.cos(angle - seed * 1.3)) *
      Math.sin(hNorm * Math.PI) *
      (1 - hNorm * 0.35);

    if (vy > 0.05 && vy < height - 0.05) {
      const scaleRadial = (0.76 + 0.30 * towerProfile + shoulderLobe) * ridgeFlute;
      vx = vx * scaleRadial * aspectX + leanX * Math.pow(hNorm, 1.35) * radius * 0.36;
      vz = vz * scaleRadial * aspectZ + leanZ * Math.pow(hNorm, 1.35) * radius * 0.36;
    } else if (vy >= height - 0.05) {
      const rHoriz = Math.hypot(vx, vz);
      vx = vx * aspectX + leanX * radius * 0.36;
      vz = vz * aspectZ + leanZ * radius * 0.36;
      vy = height - rHoriz * 0.42 + Math.sin(angle * 3 + seed) * 0.85;
    } else {
      vx *= (1 + talusFlare) * aspectX;
      vz *= (1 + talusFlare) * aspectZ;
    }

    pos.setXYZ(i, vx, vy, vz);

    const steepBand = Math.abs(Math.sin(angle * 4 + seed));
    if (hNorm < 0.26) {
      tmp.copy(cForest).lerp(cRock, (hNorm / 0.26) * 0.42);
    } else if (hNorm > 0.72) {
      tmp.copy(cRock).lerp(cSummit, (hNorm - 0.72) / 0.28);
    } else {
      tmp
        .copy(steepBand > 0.64 && layer !== 'far' ? cLightLimestone : cRock)
        .lerp(cForest, steepBand > 0.44 ? 0.60 : 0.26);
    }

    // Subtle misty-valley foot veil (`山脚岚气淡化`) so far & mid peaks emerge softly from valley mist
    const footMist = (layer === 'far' ? 0.42 : layer === 'mid' ? 0.22 : 0.06) * Math.pow(1 - hNorm, 1.85);
    tmp.lerp(cMistFoot, footMist);

    const ao = 0.74 + 0.26 * hNorm;
    colors[i * 3] = tmp.r * ao;
    colors[i * 3 + 1] = tmp.g * ao;
    colors[i * 3 + 2] = tmp.b * ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.karstCliff);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

function createBambooWaterwheel(THREE, materials, { radius = 3.25, zSign = 1 }) {
  const root = new THREE.Group();

  const frameGroup = new THREE.Group();
  for (const sz of [-0.66, 0.66]) {
    for (const sx of [-1, 1]) {
      const legLen = radius + 2.9;
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.145, legLen, 8),
        materials.weatheredFir
      );
      leg.position.set(sx * 0.98, legLen * 0.42 - 1.55, sz);
      leg.rotation.z = sx * 0.26;
      frameGroup.add(leg);
    }
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 0.16), materials.weatheredFir);
    crossBar.position.set(0, 0.65, sz);
    const bearingBlock = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.30), materials.seasonedFir);
    bearingBlock.position.set(0, radius + 0.56, sz);
    frameGroup.add(crossBar, bearingBlock);
  }

  // Stone river diversion weir (`导流拦水石坝`) directing Linxi current into wheel paddles
  for (let r = 0; r < 6; r++) {
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), materials.riverRock);
    boulder.scale.set(1.2, 0.65, 1.0);
    boulder.position.set(-2.2 + r * 0.72, -0.08, 1.45);
    frameGroup.add(boulder);
  }

  const troughLen = 10.2;
  const troughDir = zSign > 0 ? -1 : 1;
  const trough = new THREE.Mesh(new THREE.BoxGeometry(troughLen, 0.22, 0.42), materials.agedBamboo);
  trough.position.set(troughDir * (troughLen * 0.5 + 0.35), radius * 1.64, 0.84);
  trough.rotation.z = -troughDir * 0.05;
  frameGroup.add(trough);

  // Catch-basin trough at top of wheel (`接水竹槽`)
  const catchBox = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.28, 0.56), materials.weatheredFir);
  catchBox.position.set(troughDir * 0.45, radius * 1.68, 0.55);
  frameGroup.add(catchBox);

  for (let p = 1; p <= 2; p++) {
    const postX = troughDir * (p * 4.0);
    const postH = radius * 1.64 + 1.85;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, postH, 7), materials.agedBamboo);
    post.position.set(postX, postH * 0.5 - 1.85, 0.84);
    frameGroup.add(post);
  }
  enableShadows(frameGroup);
  root.add(frameGroup);

  const wheelRotor = new THREE.Group();
  wheelRotor.position.set(0, radius + 0.68, 0);

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 1.78, 12), materials.weatheredFir);
  axle.rotation.x = Math.PI * 0.5;
  wheelRotor.add(axle);

  for (const rz of [-0.38, 0.38]) {
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.058, 8, 36), materials.agedBamboo);
    outerRim.position.z = rz;
    const midRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.74, 0.042, 6, 32), materials.agedBamboo);
    midRim.position.z = rz;
    const hubDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.10, 12), materials.seasonedFir);
    hubDisc.rotation.x = Math.PI * 0.5;
    hubDisc.position.z = rz;
    wheelRotor.add(outerRim, midRim, hubDisc);
  }

  const bladeCount = 18;
  for (let i = 0; i < bladeCount; i++) {
    const a = (i / bladeCount) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);

    if (i < bladeCount / 2) {
      for (const rz of [-0.36, 0.36]) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, radius * 2, 6), materials.agedBamboo);
        spoke.position.set(0, 0, rz);
        spoke.rotation.z = a;
        wheelRotor.add(spoke);
      }
    }

    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.036, 0.74), materials.bambooWeave);
    paddle.position.set(cos * (radius - 0.18), sin * (radius - 0.18), 0);
    paddle.rotation.z = a;
    wheelRotor.add(paddle);

    const bambooTube = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.90, 8), materials.greenBamboo);
    bambooTube.position.set(cos * (radius + 0.06), sin * (radius + 0.06), 0.15);
    bambooTube.rotation.set(0.44, 0.25, a + Math.PI * 0.5);
    wheelRotor.add(bambooTube);
  }

  enableShadows(wheelRotor);
  root.add(wheelRotor);
  return { group: root, rotor: wheelRotor };
}

function createAncientBanyanTree(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.94, 4.4, 10), materials.treeTrunk);
  trunk.position.y = 2.1;
  g.add(trunk);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 3.6, 7), materials.treeTrunk);
    limb.position.set(Math.cos(a) * 1.15, 4.4, Math.sin(a) * 1.15);
    limb.rotation.z = -Math.cos(a) * 0.60;
    limb.rotation.x = Math.sin(a) * 0.60;
    g.add(limb);

    const rootProp = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 3.8, 6), materials.treeTrunk);
    rootProp.position.set(Math.cos(a) * 1.72, 1.85, Math.sin(a) * 1.72);
    rootProp.rotation.z = Math.cos(a) * 0.10;
    g.add(rootProp);
  }

  const crownMat = materials.foliageCanopy.clone();
  crownMat.color.setHex(0x2d6136);
  const puffs = [
    [0, 6.4, 0, 3.8, 2.2],
    [-2.2, 5.5, 1.3, 2.8, 1.75],
    [2.3, 5.6, -1.1, 2.9, 1.75],
    [-1.3, 5.7, -2.1, 2.6, 1.65],
    [1.5, 5.4, 2.1, 2.7, 1.65],
    [0.2, 7.3, -0.3, 2.5, 1.5],
  ];
  for (const [px, py, pz, rx, ry] of puffs) {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), crownMat);
    c.position.set(px, py, pz);
    c.scale.set(rx, ry, rx * 0.95);
    g.add(c);
  }

  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

function createRiversideWeepingWillow(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 3.8, 8), materials.treeTrunk);
  trunk.position.y = 1.85;
  trunk.rotation.z = 0.14;
  g.add(trunk);

  const willowMat = materials.foliageCanopy.clone();
  willowMat.color.setHex(0x568944);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), willowMat);
  dome.scale.set(1.15, 0.72, 1.15);
  dome.position.set(0.35, 4.4, 0);
  g.add(dome);

  // Drooping willow frond curtains (`垂柳丝绦`)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1.45 + (i % 2) * 0.45;
    const strand = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.85, 6), willowMat);
    strand.rotation.x = Math.PI;
    strand.position.set(0.35 + Math.cos(a) * r, 3.05, Math.sin(a) * r);
    g.add(strand);
  }

  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

function createGoldenOsmanthusTree(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 8), materials.treeTrunk);
  trunk.position.y = 1.3;
  g.add(trunk);

  const leafMat = materials.foliageCanopy.clone();
  leafMat.color.setHex(0x366938);
  for (const [ox, oy, oz, r] of [
    [0, 3.3, 0, 1.65],
    [-0.95, 2.9, 0.65, 1.2],
    [0.95, 3.0, -0.55, 1.25],
    [0.2, 3.1, 0.95, 1.15],
  ]) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
    puff.scale.y = 0.78;
    puff.position.set(ox, oy, oz);
    g.add(puff);

    // Golden osmanthus blossom clusters (`金桂花簇`)
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 0.48, 0), materials.osmanthusBloom);
    bloom.position.set(ox * 1.15, oy + 0.42, oz * 1.15);
    g.add(bloom);
  }

  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

function createRiversideStoneDock(THREE, materials, { isWest }) {
  const g = new THREE.Group();
  const dir = isWest ? 1 : -1; // steps descend into river
  const topY = isWest ? WEST_PLAZA_Y : EAST_BANK_Y;
  const steps = 9;
  const totalDrop = topY - (WATER_Y - 0.25);
  for (let i = 0; i < steps; i++) {
    const y = topY - ((i + 0.5) * totalDrop) / steps;
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, totalDrop / steps + 0.25, 4.8),
      i % 2 === 0 ? materials.bluestonePier : materials.bluestoneTrim
    );
    slab.position.set(dir * i * 0.50, y - 0.12, 0);
    g.add(slab);
  }
  // Mooring stone bollards (`系船石桩`)
  for (const sz of [-2.1, 2.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.75, 8), materials.bluestoneTrim);
    post.position.set(dir * (steps - 1) * 0.50, WATER_Y + 0.35, sz);
    g.add(post);
  }
  enableShadows(g);
  return g;
}

export function buildLinxiKarstValley(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_linxi_karst_valley';
  const animatedWaterwheels = [];
  const swayGroups = [];

  // 1. Vertex-Colored Linxi River Valley & Tea-Terrace Terrain (`440m x 440m`)
  const terrainGeo = new THREE.PlaneGeometry(440, 440, 160, 160);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colRiverBed = new THREE.Color(0x364741);
  const colGravel = new THREE.Color(0x787e76);
  const colEmeraldGrass = new THREE.Color(0x416e3a);
  const colTeaSlope = new THREE.Color(0x316233);
  const colVillageEarth = new THREE.Color(0x6e6a5e);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = chengyangTerrainHeightAt(vx, vz);
    pos.setY(i, vy);

    if (vy < WATER_Y - 0.35) {
      tmpCol.copy(colRiverBed);
    } else if (vy < WATER_Y + 0.45) {
      tmpCol.copy(colGravel).lerp(colRiverBed, 0.35);
    } else if (vx < -34 && vx > -70 && Math.abs(vz) < 44) {
      const plazaBlend = smoothstep(44, 22, Math.abs(vz)) * smoothstep(-70, -48, vx);
      tmpCol.copy(colEmeraldGrass).lerp(colVillageEarth, plazaBlend * 0.68);
    } else if (vx > 50) {
      const stepStripe = Math.sin(vy * 3.8) * 0.5 + 0.5;
      tmpCol.copy(colTeaSlope).lerp(colEmeraldGrass, stepStripe * 0.46);
    } else {
      tmpCol.copy(colEmeraldGrass);
    }

    const shade = 0.88 + 0.16 * Math.sin(vx * 0.05 + vz * 0.04);
    colors[i * 3] = tmpCol.r * shade;
    colors[i * 3 + 1] = tmpCol.g * shade;
    colors[i * 3 + 2] = tmpCol.b * shade;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.valleyTerrain);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Emerald Linxi River Water Surface
  const waterGeo = new THREE.PlaneGeometry(88, 420, 24, 64);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.linxiWater);
  waterMesh.position.set(0, WATER_Y, 0);
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // 3. West & East Bluestone River Embankments + Riverside Parapet & Ferry Docks (`青石驳岸与亲水埠头`)
  for (const side of [-1, 1]) {
    const bankTop = side < 0 ? WEST_PLAZA_Y : EAST_BANK_Y;
    const wallH = bankTop - -2.6;
    const embankment = new THREE.Mesh(new THREE.BoxGeometry(2.4, wallH, 136), materials.bluestonePier);
    embankment.position.set(side * 33.4, -2.6 + wallH * 0.5, 0);
    embankment.castShadow = true;
    embankment.receiveShadow = true;

    const coping = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.24, 136.4), materials.bluestoneTrim);
    coping.position.set(side * 33.4, bankTop + 0.06, 0);
    coping.receiveShadow = true;
    group.add(embankment, coping);

    // Low riverside stone parapet balusters (`沿河青石矮栏`, skipping bridge approach & dock openings)
    for (const segZ of [-42, -26, 26, 42]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 11.0), materials.bluestoneTrim);
      curb.position.set(side * 32.35, bankTop + 0.36, segZ);
      group.add(curb);
      for (const pOff of [-5.4, 0, 5.4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.42), materials.bluestonePier);
        post.position.set(side * 32.35, bankTop + 0.48, segZ + pOff);
        group.add(post);
      }
    }
  }

  const westDock = createRiversideStoneDock(THREE, materials, { isWest: true });
  westDock.position.set(-32.4, 0, 14.5);
  const eastDock = createRiversideStoneDock(THREE, materials, { isWest: false });
  eastDock.position.set(32.4, 0, -15.5);
  group.add(westDock, eastDock);

  // 4. Stepped Stone Retaining Walls along East-Bank Sanjiang Tea Terraces (`东岸青石茶园梯田挡墙`)
  for (let row = 0; row < 5; row++) {
    const tx = 56.5 + row * 7.2;
    const ty = chengyangTerrainHeightAt(tx - 1.2, 0);
    const terraceWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.35, 76.0 - row * 4.5),
      materials.bluestonePier
    );
    terraceWall.position.set(tx - 1.4, ty + 0.35, 0);
    terraceWall.receiveShadow = true;
    group.add(terraceWall);
  }

  // 5. Three-Depth Guibei Tower Karst Fenglin (`桂北喀斯特近翠·中青·远黛三叠峰林`)
  // Composed in natural river-gorge clusters with open north-south Linxi sightlines
  const karstSpecs = [
    // Layer A: Near verdant karst foothills (`近景翠麓`)
    { x: -104, z: -88, r: 28, h: 42, layer: 'near', ax: 1.15, az: 0.92, lx: 0.25, lz: -0.15 },
    { x: 98, z: -92, r: 27, h: 40, layer: 'near', ax: 0.96, az: 1.12, lx: -0.22, lz: 0.18 },
    { x: -108, z: 84, r: 30, h: 45, layer: 'near', ax: 1.18, az: 0.94, lx: 0.18, lz: 0.22 },
    { x: 96, z: 88, r: 26, h: 38, layer: 'near', ax: 1.05, az: 1.15, lx: -0.26, lz: -0.12 },
    { x: -134, z: -26, r: 30, h: 48, layer: 'near', ax: 0.95, az: 1.22, lx: 0.20, lz: 0.10 },
    { x: 132, z: 22, r: 29, h: 44, layer: 'near', ax: 0.92, az: 1.18, lx: -0.18, lz: -0.16 },

    // Layer B: Mid-ground signature Guibei fenglin towers (`中景青峰叠嶂`)
    { x: -130, z: -136, r: 36, h: 72, layer: 'mid', ax: 1.08, az: 0.95, lx: 0.30, lz: -0.20 },
    { x: -72, z: -160, r: 32, h: 64, layer: 'mid', ax: 1.12, az: 0.90, lx: -0.18, lz: 0.25 },
    { x: -18, z: -178, r: 34, h: 74, layer: 'mid', ax: 0.94, az: 1.08, lx: 0.22, lz: -0.14 },
    { x: 56, z: -162, r: 35, h: 68, layer: 'mid', ax: 1.15, az: 0.92, lx: -0.24, lz: 0.18 },
    { x: 122, z: -132, r: 38, h: 76, layer: 'mid', ax: 1.02, az: 1.12, lx: -0.28, lz: -0.22 },
    { x: 162, z: -64, r: 36, h: 66, layer: 'mid', ax: 0.95, az: 1.18, lx: -0.16, lz: 0.24 },
    { x: 174, z: 12, r: 40, h: 78, layer: 'mid', ax: 0.92, az: 1.14, lx: -0.26, lz: -0.14 },
    { x: 158, z: 86, r: 35, h: 64, layer: 'mid', ax: 1.06, az: 0.96, lx: -0.20, lz: -0.22 },
    { x: 114, z: 142, r: 38, h: 72, layer: 'mid', ax: 1.12, az: 0.94, lx: -0.24, lz: 0.16 },
    { x: 46, z: 170, r: 33, h: 66, layer: 'mid', ax: 1.04, az: 1.08, lx: 0.18, lz: -0.22 },
    { x: -24, z: 178, r: 36, h: 76, layer: 'mid', ax: 0.96, az: 1.10, lx: -0.22, lz: 0.18 },
    { x: -86, z: 156, r: 34, h: 68, layer: 'mid', ax: 1.14, az: 0.92, lx: 0.24, lz: 0.20 },
    { x: -138, z: 122, r: 37, h: 72, layer: 'mid', ax: 1.05, az: 1.06, lx: 0.22, lz: -0.18 },
    { x: -168, z: 54, r: 39, h: 74, layer: 'mid', ax: 0.94, az: 1.16, lx: 0.28, lz: 0.14 },
    { x: -172, z: -18, r: 41, h: 80, layer: 'mid', ax: 0.92, az: 1.18, lx: 0.24, lz: -0.20 },
    { x: -154, z: -84, r: 35, h: 66, layer: 'mid', ax: 1.08, az: 0.96, lx: 0.18, lz: 0.22 },

    // Layer C: Far ink-wash indigo karst ridges (`远景淡墨峰丛` — dissolves into atmospheric fog)
    { x: -46, z: -228, r: 52, h: 98, layer: 'far', ax: 1.24, az: 0.88, lx: 0.26, lz: 0.10 },
    { x: 34, z: -234, r: 48, h: 92, layer: 'far', ax: 1.18, az: 0.92, lx: -0.22, lz: -0.14 },
    { x: 168, z: -176, r: 54, h: 102, layer: 'far', ax: 1.12, az: 1.06, lx: -0.24, lz: 0.18 },
    { x: 224, z: -30, r: 56, h: 106, layer: 'far', ax: 0.94, az: 1.26, lx: -0.20, lz: -0.18 },
    { x: 172, z: 178, r: 52, h: 96, layer: 'far', ax: 1.16, az: 0.96, lx: -0.18, lz: 0.22 },
    { x: 16, z: 236, r: 54, h: 104, layer: 'far', ax: 1.25, az: 0.88, lx: 0.20, lz: -0.16 },
    { x: -168, z: 172, r: 52, h: 98, layer: 'far', ax: 1.12, az: 1.04, lx: 0.24, lz: 0.14 },
    { x: -222, z: 24, r: 58, h: 110, layer: 'far', ax: 0.92, az: 1.24, lx: 0.22, lz: -0.16 },
    { x: -176, z: -174, r: 54, h: 100, layer: 'far', ax: 1.15, az: 0.94, lx: 0.18, lz: 0.20 },
  ];
  karstSpecs.forEach((ks, idx) => {
    const peak = createKarstPeakMesh(THREE, materials, {
      radius: ks.r,
      height: ks.h,
      seed: idx * 2.17 + 0.5,
      layer: ks.layer,
      aspectX: ks.ax,
      aspectZ: ks.az,
      leanX: ks.lx,
      leanZ: ks.lz,
    });
    const sinkOffset = ks.layer === 'far' ? 8.0 : ks.layer === 'mid' ? 5.5 : 4.2;
    peak.position.set(ks.x, chengyangTerrainHeightAt(ks.x, ks.z) - sinkOffset, ks.z);
    group.add(peak);
  });

  // 6. Two Animated Multi-Part Bamboo Waterwheels
  const wwEast = createBambooWaterwheel(THREE, materials, { radius: 3.35, zSign: -1 });
  wwEast.group.position.set(25.2, WATER_Y - 0.15, -25.0);
  group.add(wwEast.group);
  animatedWaterwheels.push({ rotor: wwEast.rotor, speed: 0.42 });

  const wwWest = createBambooWaterwheel(THREE, materials, { radius: 2.90, zSign: 1 });
  wwWest.group.position.set(-25.4, WATER_Y - 0.15, 27.5);
  group.add(wwWest.group);
  animatedWaterwheels.push({ rotor: wwWest.rotor, speed: -0.48 });

  // 7. Ancient Giant Banyans, Riverside Weeping Willows & Blooming Golden Osmanthus
  const banyanCoords = [
    [44.5, 16.5, 1.24],
    [52.5, -24.5, 1.10],
    [-44.0, 32.5, 1.16],
    [-74.0, -6.0, 1.28],
    [42.5, 36.5, 0.98],
  ];
  for (const [bx, bz, bScale] of banyanCoords) {
    const banyan = createAncientBanyanTree(THREE, materials, bScale);
    banyan.position.set(bx, chengyangTerrainHeightAt(bx, bz) - 0.15, bz);
    banyan.rotation.y = hash2(bx, bz) * Math.PI * 2;
    group.add(banyan);
    swayGroups.push(banyan);
  }

  const willowCoords = [
    [-35.2, -16.5, 1.05],
    [-35.4, 21.5, 0.96],
    [35.4, 11.5, 1.08],
    [35.2, -33.0, 0.98],
  ];
  for (const [wx, wz, wScale] of willowCoords) {
    const willow = createRiversideWeepingWillow(THREE, materials, wScale);
    willow.position.set(wx, chengyangTerrainHeightAt(wx, wz) - 0.1, wz);
    willow.rotation.y = wx < 0 ? 0 : Math.PI;
    group.add(willow);
    swayGroups.push(willow);
  }

  const osmanthusCoords = [
    [-43.5, -24.5, 1.0],
    [-64.0, -4.5, 1.08],
    [45.0, -4.5, 0.95],
    [50.5, 8.5, 1.05],
  ];
  for (const [ox, oz, oScale] of osmanthusCoords) {
    const osm = createGoldenOsmanthusTree(THREE, materials, oScale);
    osm.position.set(ox, chengyangTerrainHeightAt(ox, oz) - 0.08, oz);
    group.add(osm);
    swayGroups.push(osm);
  }

  // 8. Instanced Phoenix-Tail Bamboo Groves, Tea Bush Rows & River Boulders
  const bambooSpots = [
    [-38, -36], [-41, -42], [-37, 25], [-40, 29],
    [38, -28], [41, -33], [38, 24], [42, 29],
    [56, 12], [60, -16], [-62, 14], [-68, -28],
    [-82, 22], [76, 26],
  ];
  const culmTotal = bambooSpots.length * 10;
  const culmGeo = new THREE.CylinderGeometry(0.055, 0.082, 7.0, 6);
  culmGeo.translate(0, 3.5, 0);
  const leafGeo = new THREE.ConeGeometry(1.18, 2.7, 7);
  leafGeo.translate(0, 6.3, 0);

  const culmInst = new THREE.InstancedMesh(culmGeo, materials.greenBamboo, culmTotal);
  const leafMat = materials.foliageCanopy.clone();
  const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, culmTotal);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();

  let ci = 0;
  for (const [sx, sz] of bambooSpots) {
    for (let k = 0; k < 10; k++) {
      const ox = sx + (hash2(sx + k, sz) - 0.5) * 4.4;
      const oz = sz + (hash2(sz, sx + k * 3) - 0.5) * 4.4;
      const gy = chengyangTerrainHeightAt(ox, oz) - 0.1;
      const sc = 0.80 + hash2(ox, oz) * 0.44;
      dummy.position.set(ox, gy, oz);
      dummy.rotation.set(
        (hash2(k, ox) - 0.5) * 0.17,
        hash2(ox, k) * Math.PI * 2,
        (hash2(oz, k) - 0.5) * 0.17
      );
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      culmInst.setMatrixAt(ci, dummy.matrix);
      leafInst.setMatrixAt(ci, dummy.matrix);
      cTmp.setHSL(0.28 + hash2(ci, 2.1) * 0.05, 0.45, 0.28 + hash2(ci, 5.4) * 0.10);
      leafInst.setColorAt(ci, cTmp);
      ci++;
    }
  }
  culmInst.instanceMatrix.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;
  if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
  culmInst.computeBoundingSphere();
  leafInst.computeBoundingSphere();
  culmInst.castShadow = true;
  leafInst.castShadow = true;
  group.add(culmInst, leafInst);

  // Instanced Sanjiang Tea Bush Rows (`三江茶园茶垄`)
  const teaCount = 140;
  const teaGeo = new THREE.DodecahedronGeometry(0.86, 1);
  teaGeo.scale(1.12, 0.66, 2.45);
  teaGeo.translate(0, 0.42, 0);
  const teaInst = new THREE.InstancedMesh(teaGeo, materials.foliageCanopy, teaCount);
  let ti = 0;
  for (let row = 0; row < 7; row++) {
    const tx = 58.2 + row * 7.2;
    for (let col = 0; col < 20; col++) {
      const tz = -38 + col * 4.0;
      const ty = chengyangTerrainHeightAt(tx, tz) - 0.08;
      dummy.position.set(tx, ty, tz);
      dummy.rotation.set(0, 0.06 * Math.sin(col), 0);
      dummy.scale.setScalar(0.88 + hash2(tx, tz) * 0.24);
      dummy.updateMatrix();
      teaInst.setMatrixAt(ti, dummy.matrix);
      cTmp.setHSL(0.27 + (row % 2) * 0.02, 0.50, 0.26 + hash2(row, col) * 0.08);
      teaInst.setColorAt(ti, cTmp);
      ti++;
    }
  }
  teaInst.instanceMatrix.needsUpdate = true;
  if (teaInst.instanceColor) teaInst.instanceColor.needsUpdate = true;
  teaInst.computeBoundingSphere();
  teaInst.receiveShadow = true;
  group.add(teaInst);

  // Instanced River Shoal Boulders
  const rockCount = 64;
  const rockGeo = new THREE.DodecahedronGeometry(0.75, 1);
  rockGeo.scale(1.32, 0.60, 1.12);
  const rockInst = new THREE.InstancedMesh(rockGeo, materials.riverRock, rockCount);
  for (let r = 0; r < rockCount; r++) {
    const side = r % 2 === 0 ? -1 : 1;
    const rx = side * (26.2 + hash2(r, 1.3) * 5.4);
    let rz = -62 + hash2(r, 8.9) * 124;
    if (Math.abs(rz) < 8.0) rz += 15.0;
    dummy.position.set(rx, chengyangTerrainHeightAt(rx, rz), rz);
    dummy.rotation.set(0, hash2(r, 4.4) * Math.PI, 0);
    dummy.scale.setScalar(0.65 + hash2(r, 6.2) * 1.18);
    dummy.updateMatrix();
    rockInst.setMatrixAt(r, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  rockInst.receiveShadow = true;
  group.add(rockInst);

  return { group, waterMesh, animatedWaterwheels, swayGroups };
}

// ============================================================================
// STAGE 2: Five Chiselled Cutwater Stone Piers, Dragon Heads & Guardian Lions
// ============================================================================

function createSculptedDragonCutwaterHead(THREE, materials) {
  const g = new THREE.Group();
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.44), materials.bluestonePier);
  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.58), materials.bluestoneTrim);
  upperJaw.position.set(0, 0.14, 0.36);
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.14, 0.48), materials.bluestonePier);
  lowerJaw.position.set(0, -0.14, 0.30);
  lowerJaw.rotation.x = 0.18;

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), materials.darkBronze);
  pearl.position.set(0, 0.0, 0.42);

  const snoutCrest = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), materials.bluestoneTrim);
  snoutCrest.position.set(0, 0.34, 0.54);
  snoutCrest.rotation.x = 0.32;

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), materials.bluestoneTrim);
    eye.position.set(sx * 0.22, 0.24, 0.22);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.48, 6), materials.bluestoneTrim);
    horn.position.set(sx * 0.18, 0.42, -0.04);
    horn.rotation.x = -0.58;
    horn.rotation.z = -sx * 0.22;
    g.add(eye, horn);
  }
  g.add(neck, upperJaw, lowerJaw, pearl, snoutCrest);
  return g;
}

function createGuardianStoneLion(THREE, materials, facingDirX = 1) {
  const g = new THREE.Group();
  // Carved Sumeru pedestal (`须弥石座`)
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.68), materials.bluestonePier);
  base1.position.y = 0.14;
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.54), materials.bluestoneTrim);
  waist.position.y = 0.40;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.16, 0.66), materials.bluestonePier);
  cap.position.y = 0.60;

  // Seated stone lion torso, chest, curly-mane head & raised paw on brocade ball (`绣球石狮`)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.62, 10), materials.bluestoneTrim);
  torso.position.set(-0.06 * facingDirX, 0.96, 0);
  torso.rotation.z = -0.22 * facingDirX;

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), materials.bluestoneTrim);
  head.position.set(0.06 * facingDirX, 1.34, 0);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), materials.bluestonePier);
  snout.position.set(0.24 * facingDirX, 1.30, 0);

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), materials.bluestonePier);
  ball.position.set(0.24 * facingDirX, 0.79, 0.12);

  for (const sz of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.44, 7), materials.bluestoneTrim);
    leg.position.set(0.16 * facingDirX, 0.90, sz);
    g.add(leg);
  }

  g.add(base1, waist, cap, torso, head, snout, ball);
  enableShadows(g);
  return g;
}

function createHexagonalCutwaterPier(THREE, materials, { inRiver = true, isCenter = false }) {
  const pier = new THREE.Group();

  const courses = [
    { y0: -2.95, y1: -1.15, hx: 2.30, zUp: 5.12, zMid: 2.38, zDown: -4.24 },
    { y0: -1.15, y1: 0.15, hx: 2.18, zUp: 4.88, zMid: 2.26, zDown: -4.04 },
    { y0: 0.15, y1: 1.25, hx: 2.06, zUp: 4.64, zMid: 2.15, zDown: -3.88 },
    { y0: 1.25, y1: 2.18, hx: 1.96, zUp: 4.42, zMid: 2.05, zDown: -3.74 },
    { y0: 2.18, y1: 2.92, hx: 1.88, zUp: 4.24, zMid: 1.96, zDown: -3.62 },
  ];

  courses.forEach((c, idx) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, c.zUp);
    shape.lineTo(c.hx, c.zMid);
    shape.lineTo(c.hx, -c.zMid * 0.92);
    shape.lineTo(0, c.zDown);
    shape.lineTo(-c.hx, -c.zMid * 0.92);
    shape.lineTo(-c.hx, c.zMid);
    shape.closePath();

    const h = c.y1 - c.y0;
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 1,
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, c.y0, 0);
    pier.add(new THREE.Mesh(geo, materials.bluestonePier));

    // Alternating projecting ashlar quoin stones (`错缝破水隅石`) along upstream prow spine
    const quoinW = idx % 2 === 0 ? 0.56 : 0.38;
    const quoin = new THREE.Mesh(
      new THREE.BoxGeometry(quoinW, h - 0.06, 0.42),
      materials.bluestoneTrim
    );
    quoin.rotation.y = Math.PI * 0.25;
    quoin.position.set(0, (c.y0 + c.y1) * 0.5, c.zUp - 0.08);
    pier.add(quoin);
  });

  // Projecting Molded Double-Step Bluestone Cap Cornice (`双层挑檐青石压顶石`, `Y = 2.86 .. 3.10`)
  const capShape = new THREE.Shape();
  capShape.moveTo(0, 4.52);
  capShape.lineTo(2.08, 2.12);
  capShape.lineTo(2.08, -1.96);
  capShape.lineTo(0, -3.88);
  capShape.lineTo(-2.08, -1.96);
  capShape.lineTo(-2.08, 2.12);
  capShape.closePath();
  const capGeo = new THREE.ExtrudeGeometry(capShape, { depth: 0.18, bevelEnabled: false });
  capGeo.rotateX(-Math.PI * 0.5);
  capGeo.translate(0, 2.92, 0);
  pier.add(new THREE.Mesh(capGeo, materials.bluestoneTrim));

  // Forged Iron Swallowtail Masonry Cramps (`铁银锭锁石榫`) on top cornice
  for (const [cx, cz, rot] of [
    [-1.4, 2.4, 0.5],
    [1.4, 2.4, -0.5],
    [-1.5, -1.6, -0.4],
    [1.5, -1.6, 0.4],
  ]) {
    const cramp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.10), materials.darkIronBand);
    cramp.position.set(cx, 3.105, cz);
    cramp.rotation.y = rot;
    pier.add(cramp);
  }

  // 7-Part Sculpted River-Calming Dragon Cutwater Head (`立体镇水螭首`)
  const dragon = createSculptedDragonCutwaterHead(THREE, materials);
  dragon.position.set(0, 1.52, 4.58);
  pier.add(dragon);

  // Carved Red-Marked Water-Gauge Scale (`刻石水尺`) on central pier flank
  if (isCenter) {
    const gauge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.8, 0.26), materials.whiteLimeRidge);
    gauge.position.set(2.04, 0.35, 0.6);
    pier.add(gauge);
    for (let m = 0; m < 7; m++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.20), materials.cinnabarPillar);
      tick.position.set(2.05, -0.85 + m * 0.38, 0.6);
      pier.add(tick);
    }
  }

  // White Foamy River Bow-Wake (`分水激流白浪纹`) splitting around in-river piers
  if (inRiver) {
    const wakeShape = new THREE.Shape();
    wakeShape.moveTo(0, 5.55);
    wakeShape.lineTo(2.75, 1.85);
    wakeShape.lineTo(2.85, -3.6);
    wakeShape.lineTo(2.35, -3.6);
    wakeShape.lineTo(2.22, 1.85);
    wakeShape.lineTo(0, 4.92);
    wakeShape.lineTo(-2.22, 1.85);
    wakeShape.lineTo(-2.35, -3.6);
    wakeShape.lineTo(-2.85, -3.6);
    wakeShape.lineTo(-2.75, 1.85);
    wakeShape.closePath();
    const wakeGeo = new THREE.ShapeGeometry(wakeShape);
    wakeGeo.rotateX(-Math.PI * 0.5);
    const wakeMesh = new THREE.Mesh(wakeGeo, materials.riverFoam);
    wakeMesh.position.y = WATER_Y + 0.025;
    pier.add(wakeMesh);
  }

  enableShadows(pier);
  return pier;
}

function createBridgeheadApproachStairs(THREE, materials, { isWest }) {
  const g = new THREE.Group();
  const dir = isWest ? -1 : 1;
  const xInner = dir * 34.25;
  const xOuter = isWest ? -41.8 : 41.6;
  const yLow = isWest ? WEST_PLAZA_Y : EAST_BANK_Y;
  const yHigh = DECK_Y;
  const steps = 14;
  const spanX = Math.abs(xOuter - xInner);
  const stepRun = spanX / steps;
  const stepRise = (yHigh - yLow) / steps;
  const slopeAngle = Math.atan2(yHigh - yLow, spanX);

  for (let i = 0; i < steps; i++) {
    const h = yLow + (i + 1) * stepRise - (yLow - 0.8);
    const cx = xOuter - dir * ((i + 0.5) * stepRun);
    const stepBlock = new THREE.Mesh(
      new THREE.BoxGeometry(stepRun + 0.04, h, 4.52),
      i % 2 === 0 ? materials.bluestonePier : materials.bluestoneTrim
    );
    stepBlock.position.set(cx, yLow - 0.8 + h * 0.5, 0);
    g.add(stepBlock);
  }

  // Central Carved Cloud-Scroll Spirit Ramp (`青石浮雕祥云踏道御路石`)
  const rampLen = Math.hypot(spanX, yHigh - yLow) - 0.25;
  const cloudRamp = new THREE.Mesh(
    new THREE.BoxGeometry(rampLen, 0.12, 1.05),
    materials.bluestoneTrim
  );
  cloudRamp.position.set((xInner + xOuter) * 0.5, (yLow + yHigh) * 0.5 + 0.06, 0);
  cloudRamp.rotation.z = isWest ? slopeAngle : -slopeAngle;
  g.add(cloudRamp);

  // Flanking Sloped Bluestone Balustrades, Lotus Newel Posts, Spiral Drum-Stones & Guardian Stone Lions
  for (const sz of [-2.44, 2.44]) {
    const railLen = Math.hypot(spanX, yHigh - yLow);
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(railLen, 0.72, 0.32), materials.bluestoneTrim);
    cheek.position.set((xInner + xOuter) * 0.5, (yLow + yHigh) * 0.5 + 0.28, sz);
    cheek.rotation.z = isWest ? slopeAngle : -slopeAngle;
    g.add(cheek);

    // 3 Carved Lotus-Cap Stone Newel Posts (`青石莲花望柱`) along stair cheekwall
    for (const f of [0.08, 0.52, 0.94]) {
      const px = xOuter - dir * (spanX * f);
      const py = yLow + (yHigh - yLow) * f;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.98, 0.36), materials.bluestonePier);
      post.position.set(px, py + 0.42, sz);
      const lotusCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), materials.bluestoneTrim);
      lotusCap.position.set(px, py + 0.98, sz);
      g.add(post, lotusCap);
    }

    // Carved Spiral Drum-Stone (`雕花抱鼓石`)
    const drumPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.44, 0.40), materials.bluestonePier);
    drumPedestal.position.set(xOuter + dir * 0.26, yLow + 0.22, sz);
    const drumWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.30, 20), materials.bluestoneTrim);
    drumWheel.rotation.x = Math.PI * 0.5;
    drumWheel.position.set(xOuter + dir * 0.26, yLow + 0.72, sz);
    g.add(drumPedestal, drumWheel);

    // Guardian Stone Lion (`镇桥瑞兽石狮`) flanking bridgehead plaza
    const lion = createGuardianStoneLion(THREE, materials, dir);
    lion.position.set(xOuter + dir * 1.15, yLow, sz * 1.18);
    g.add(lion);
  }

  enableShadows(g);
  return g;
}

export function buildCutwaterStonePiers(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_cutwater_stone_piers';

  PIER_XS.forEach((px, idx) => {
    const pier = createHexagonalCutwaterPier(THREE, materials, {
      inRiver: idx > 0 && idx < 4,
      isCenter: px === 0,
    });
    pier.position.set(px, 0, 0);
    group.add(pier);
  });

  group.add(createBridgeheadApproachStairs(THREE, materials, { isWest: true }));
  group.add(createBridgeheadApproachStairs(THREE, materials, { isWest: false }));

  return { group };
}

// ============================================================================
// STAGE 3: 3-Tier Iron-Banded Cantilevered Fir Corbel Logs, Wedges & Rain-Skirt
// ============================================================================

export function buildCantileverCorbelBeams(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_cantilever_corbel_beams';

  const logZs = [-2.18, -1.38, -0.58, 0.58, 1.38, 2.18];
  const tierConfigs = [
    { halfSpan: 3.85, logY: 3.42, crossY: 3.60, crossXs: [-3.0, -1.2, 1.2, 3.0] },
    { halfSpan: 5.38, logY: 3.80, crossY: 3.98, crossXs: [-4.5, -2.3, 0, 2.3, 4.5] },
    { halfSpan: 6.78, logY: 4.18, crossY: 4.38, crossXs: [-5.9, -3.7, -1.5, 1.5, 3.7, 5.9] },
  ];

  const wedgeMatrices = [];
  const dummy = new THREE.Object3D();

  for (const px of PIER_XS) {
    // Notched stone-cap sleeper bolsters (`桥墩枕木`)
    for (const bx of [-1.28, 0, 1.28]) {
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.17, 5.34), materials.weatheredFir);
      bolster.position.set(px + bx, PIER_TOP_Y + 0.085, 0);
      group.add(bolster);
    }

    // Diagonal timber knee-braces (`墩顶斜撑托木`) springing from pier cap to Tier-1 cantilevers
    for (const sx of [-1, 1]) {
      if ((px === -32 && sx < 0) || (px === 32 && sx > 0)) continue;
      for (const bz of [-2.18, 0, 2.18]) {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.18), materials.weatheredFir);
        brace.position.set(px + sx * 2.15, 3.16, bz);
        brace.rotation.z = sx * 0.24;
        group.add(brace);
      }
    }

    tierConfigs.forEach((tier, tIdx) => {
      const xMin = Math.max(-34.22, px - tier.halfSpan);
      const xMax = Math.min(34.22, px + tier.halfSpan);
      const len = xMax - xMin;
      const cx = (xMin + xMax) * 0.5;

      for (const lz of logZs) {
        const log = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.17, len, 12),
          materials.seasonedFir
        );
        log.rotation.z = Math.PI * 0.5;
        log.position.set(cx, tier.logY, lz);
        group.add(log);

        // Forged Dark-Iron End Hoop Bands (`铁箍锁头`) + Cloud-Scroll Carved Tips on Tier 3
        for (const endX of [xMin + 0.08, xMax - 0.08]) {
          const ironBand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.176, 0.176, 0.075, 12),
            materials.darkIronBand
          );
          ironBand.rotation.z = Math.PI * 0.5;
          ironBand.position.set(endX, tier.logY, lz);
          group.add(ironBand);

          if (tIdx === 2) {
            const scrollTip = new THREE.Mesh(
              new THREE.SphereGeometry(0.145, 8, 8),
              materials.cinnabarPillar
            );
            scrollTip.position.set(endX + (endX > cx ? 0.09 : -0.09), tier.logY + 0.02, lz);
            group.add(scrollTip);
          }
        }
      }

      // Protruding Transverse Mortise Cross-Beams (`出头横穿锁木`) + Wedged Wooden Pins (`燕尾木楔`)
      for (const relX of tier.crossXs) {
        const kx = px + relX;
        if (kx < -34.0 || kx > 34.0) continue;
        const crossKey = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.21, 5.56), materials.weatheredFir);
        crossKey.position.set(kx, tier.crossY, 0);
        group.add(crossKey);

        for (const sz of [-2.82, 2.82]) {
          dummy.position.set(kx, tier.crossY, sz);
          dummy.rotation.set(0, 0, 0.12);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          wedgeMatrices.push(dummy.matrix.clone());
        }
      }
    });
  }

  // Instanced Mortise Wooden Locking Wedges (`榫卯木楔销`)
  if (wedgeMatrices.length > 0) {
    const wedgeGeo = new THREE.BoxGeometry(0.08, 0.30, 0.08);
    const wedgeInst = new THREE.InstancedMesh(wedgeGeo, materials.seasonedFir, wedgeMatrices.length);
    wedgeMatrices.forEach((m, i) => wedgeInst.setMatrixAt(i, m));
    wedgeInst.instanceMatrix.needsUpdate = true;
    wedgeInst.computeBoundingSphere();
    group.add(wedgeInst);
  }

  // Continuous Longitudinal Bridge Girders (`通长连系大梁`) & Transverse Floor Joists
  for (const lz of logZs) {
    const girder = new THREE.Mesh(new THREE.BoxGeometry(68.5, 0.24, 0.26), materials.weatheredFir);
    girder.position.set(0, 4.54, lz);
    group.add(girder);
  }

  for (let jx = -34.0; jx <= 34.01; jx += 1.36) {
    const joist = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 5.72), materials.weatheredFir);
    joist.position.set(jx, 4.63, 0);
    group.add(joist);
  }

  // Thick Fir Bridge Plank Deck (`桥面厚杉木铺板`, `DECK_Y = 4.80`) + Central Bluestone Runner
  const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(68.5, 0.14, 5.64), materials.bridgeDeckWood);
  deckSlab.position.set(0, DECK_Y - 0.07, 0);
  const stoneRunner = new THREE.Mesh(new THREE.BoxGeometry(68.46, 0.030, 1.76), materials.bluestoneTrim);
  stoneRunner.position.set(0, DECK_Y + 0.015, 0);
  group.add(deckSlab, stoneRunner);

  for (const sz of [-2.84, 2.84]) {
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(68.56, 0.24, 0.14), materials.weatheredFir);
    fascia.position.set(0, DECK_Y - 0.08, sz);
    group.add(fascia);
  }

  // Signature Chengyang Bridge Continuous Deck-Edge Tile Rain-Apron Skirt (`桥身两侧护梁披水小青瓦檐`)
  // Slopes cleanly outward & downward from `|Z| = 2.84, Y = 4.74` to `|Z| = 3.58, Y = 4.16` (`zero roofPokes!`)
  const apronLen = 68.56;
  const apronRunZ = 0.78;
  const apronDropY = 0.58;
  const apronHyp = Math.hypot(apronRunZ, apronDropY);
  const apronAng = Math.atan2(apronDropY, apronRunZ);

  for (const sz of [-1, 1]) {
    const apronMesh = markRoof(
      new THREE.Mesh(new THREE.BoxGeometry(apronLen, 0.075, apronHyp), materials.dongRoofTile)
    );
    apronMesh.position.set(0, 4.44, sz * (2.93 + apronRunZ * 0.5));
    apronMesh.rotation.x = sz * apronAng;
    group.add(apronMesh);

    const apronTrim = new THREE.Mesh(
      new THREE.BoxGeometry(apronLen + 0.08, 0.09, 0.11),
      materials.whiteLimeRidge
    );
    apronTrim.position.set(0, 4.75, sz * 2.91);
    apronTrim.userData.isRoofOrnament = true;
    group.add(apronTrim);

    // Supporting timber rain-apron brackets (`披水檐挑托木`, tagged ornament)
    for (let bx = -33.2; bx <= 33.21; bx += 2.2) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.68), materials.weatheredFir);
      strut.position.set(bx, 4.32, sz * 3.04);
      strut.rotation.x = -sz * 0.42;
      strut.userData.isRoofOrnament = true;
      group.add(strut);
    }
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 4: Chuandou Covered Gallery, Folk Story Tablets & Meirenkao Benches
// ============================================================================

function addMeirenkaoSegment(THREE, parent, materials, x0, x1, zSign, ribMatrices) {
  const len = x1 - x0;
  const cx = (x0 + x1) * 0.5;

  // Thick beveled fir seat plank (`美人靠坐凳板`)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.46), materials.seasonedFir);
  seat.position.set(cx, DECK_Y + 0.48, zSign * 2.36);
  parent.add(seat);

  // Carved openwork floral modesty apron (`雕花牙板`)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(len - 0.06, 0.16, 0.055), materials.carvedLattice);
  apron.position.set(cx, DECK_Y + 0.35, zSign * 2.18);
  parent.add(apron);

  // Curved drum-shaped bench legs (`鼓腿彭牙凳脚`)
  const legCount = Math.max(2, Math.round(len / 1.75) + 1);
  for (let i = 0; i < legCount; i++) {
    const lx = x0 + 0.14 + ((len - 0.28) * i) / (legCount - 1);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.38), materials.weatheredFir);
    leg.position.set(lx, DECK_Y + 0.225, zSign * 2.36);
    const footPad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.42), materials.bluestoneTrim);
    footPad.position.set(lx, DECK_Y + 0.03, zSign * 2.36);
    parent.add(leg, footPad);
  }

  // Lower, middle & top goose-neck backrest rails + carved floral backrest plaques (`雕花靠背绦环板`)
  const lowRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.055, 0.06), materials.seasonedFir);
  lowRail.position.set(cx, DECK_Y + 0.68, zSign * 2.61);
  const midRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), materials.seasonedFir);
  midRail.position.set(cx, DECK_Y + 0.98, zSign * 2.73);
  const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, len, 12), materials.seasonedFir);
  topRail.rotation.z = Math.PI * 0.5;
  topRail.position.set(cx, DECK_Y + 1.35, zSign * 2.86);
  parent.add(lowRail, midRail, topRail);

  // Carved Dong brocade medallions along middle backrest rail
  const medCount = Math.max(1, Math.floor(len / 2.2));
  for (let m = 0; m < medCount; m++) {
    const mx = x0 + ((m + 0.5) * len) / medCount;
    const med = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.20, 0.085), materials.paintedBeam);
    med.position.set(mx, DECK_Y + 0.98, zSign * 2.73);
    parent.add(med);
  }

  // Closely spaced S-curved goose-neck backrest ribs (`密排鹅颈弯木条`, spacing `0.32m`)
  const ribSpacing = 0.32;
  const ribCount = Math.max(4, Math.floor((len - 0.16) / ribSpacing));
  const dummy = new THREE.Object3D();
  for (let r = 0; r <= ribCount; r++) {
    const rx = x0 + 0.08 + ((len - 0.16) * r) / ribCount;
    dummy.position.set(rx, DECK_Y + 0.46, zSign * 2.54);
    dummy.rotation.set(0, zSign > 0 ? 0 : Math.PI, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ribMatrices.push(dummy.matrix.clone());
  }
}

function createCarvedQuetiBracket(THREE, materials, zDir = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.44, 0);
  shape.quadraticCurveTo(0.34, -0.14, 0.18, -0.22);
  shape.quadraticCurveTo(0.06, -0.30, 0, -0.38);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.075, bevelEnabled: false });
  geo.translate(0, 0, -0.0375);
  geo.rotateY(zDir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
  return new THREE.Mesh(geo, materials.paintedBeam);
}

export function buildCoveredGalleryAndMeirenkao(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_covered_gallery_meirenkao';

  const ribMatrices = [];

  for (const span of CORRIDOR_SPANS) {
    const spanLen = span.x1 - span.x0;
    const cx = (span.x0 + span.x1) * 0.5;
    const bays = 4;
    const stationX0 = span.x0 + 0.32;
    const stationX1 = span.x1 - 0.32;

    for (let b = 0; b <= bays; b++) {
      const sx = stationX0 + ((stationX1 - stationX0) * b) / bays;

      // Outer Eave Columns (`Z = ±2.52`, `Y = 4.80 .. 7.44`, strictly < roof `7.68`)
      for (const sz of [-2.52, 2.52]) {
        const octBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.12, 8), materials.bluestonePier);
        octBase.position.set(sx, DECK_Y + 0.06, sz);
        const drumPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.18, 0.12, 14), materials.bluestoneTrim);
        drumPlinth.position.set(sx, DECK_Y + 0.18, sz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.132, 2.40, 12), materials.seasonedFir);
        col.position.set(sx, DECK_Y + 0.24 + 1.20, sz);
        group.add(octBase, drumPlinth, col);
      }

      // Inner Aisle Columns (`Z = ±1.80`, `Y = 4.80 .. 7.82`, strictly < concave roof soffit `7.97`)
      for (const sz of [-1.80, 1.80]) {
        const octBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.12, 8), materials.bluestonePier);
        octBase.position.set(sx, DECK_Y + 0.06, sz);
        const drumPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.12, 14), materials.bluestoneTrim);
        drumPlinth.position.set(sx, DECK_Y + 0.18, sz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.142, 2.78, 12), materials.seasonedFir);
        col.position.set(sx, DECK_Y + 0.24 + 1.39, sz);
        group.add(octBase, drumPlinth, col);
      }

      // Chuandou Transverse Tie-Beams (`大穿枋` & `二穿枋`), Camel-Hump Blocks (`驼峰`) & Melon King-Post (`瓜柱`)
      const mainTieBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 5.18), materials.weatheredFir);
      mainTieBeam.position.set(sx, 7.34, 0);
      const upperTieBeam = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 3.66), materials.weatheredFir);
      upperTieBeam.position.set(sx, 7.76, 0);

      // Crescent Story-Painting Tablet (`弧形彩绘人物故事画匾`) mounted on every bay tie-beam!
      const storyBoard = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.34, 2.65), materials.paintedBeam);
      storyBoard.position.set(sx, 7.56, 0);

      const camelBlock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.48), materials.cinnabarPillar);
      camelBlock.position.set(sx, 7.93, 0);
      const kingPost = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.62, 10), materials.seasonedFir);
      kingPost.position.set(sx, 8.31, 0); // top = 8.62 < 8.82 ridge soffit!

      // Sculpted Openwork `雀替` Brackets on both sides of central aisle & side aisles
      const qtLeft = createCarvedQuetiBracket(THREE, materials, -1);
      qtLeft.position.set(sx, 7.23, 1.72);
      const qtRight = createCarvedQuetiBracket(THREE, materials, 1);
      qtRight.position.set(sx, 7.23, -1.72);

      group.add(mainTieBeam, upperTieBeam, storyBoard, camelBlock, kingPost, qtLeft, qtRight);
    }

    // Longitudinal Ridge Purlin (`脊檩`, `Y = 8.65`, top = `8.735 < 8.82`), Inner Purlins & Polychrome Narrative Friezes
    const ridgePurlin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, spanLen - 0.38, 10),
      materials.cinnabarPillar
    );
    ridgePurlin.rotation.z = Math.PI * 0.5;
    ridgePurlin.position.set(cx, 8.65, 0);
    group.add(ridgePurlin);

    for (const sz of [-1.80, 1.80]) {
      const paintedFrieze = new THREE.Mesh(
        new THREE.BoxGeometry(spanLen - 0.36, 0.44, 0.12),
        materials.paintedBeam
      );
      paintedFrieze.position.set(cx, 7.58, sz);

      // Carved Openwork Lattice Valance (`雕花挂落`) below frieze
      const gualuo = new THREE.Mesh(
        new THREE.BoxGeometry(spanLen - 0.36, 0.22, 0.065),
        materials.carvedLattice
      );
      gualuo.position.set(cx, 7.16, sz);
      group.add(paintedFrieze, gualuo);
    }

    for (const sz of [-2.52, 2.52]) {
      const outerPurlin = new THREE.Mesh(
        new THREE.BoxGeometry(spanLen - 0.32, 0.24, 0.16),
        materials.weatheredFir
      );
      outerPurlin.position.set(cx, 7.34, sz);
      const outerGualuo = new THREE.Mesh(
        new THREE.BoxGeometry(spanLen - 0.36, 0.20, 0.055),
        materials.carvedLattice
      );
      outerGualuo.position.set(cx, 7.08, sz);
      group.add(outerPurlin, outerGualuo);
    }

    addMeirenkaoSegment(THREE, group, materials, span.x0 + 0.08, span.x1 - 0.08, 1, ribMatrices);
    addMeirenkaoSegment(THREE, group, materials, span.x0 + 0.08, span.x1 - 0.08, -1, ribMatrices);
  }

  for (const pav of PAVILION_SPECS) {
    addMeirenkaoSegment(THREE, group, materials, pav.x - pav.halfX + 0.22, pav.x + pav.halfX - 0.22, 1, ribMatrices);
    addMeirenkaoSegment(THREE, group, materials, pav.x - pav.halfX + 0.22, pav.x + pav.halfX - 0.22, -1, ribMatrices);
  }

  // Instanced Curved Goose-Neck Backrest Balusters (`密排弧形鹅颈靠背木条`)
  const ribShape = new THREE.Shape();
  ribShape.moveTo(-0.04, 0);
  ribShape.quadraticCurveTo(0.13, 0.36, 0.30, 0.89);
  ribShape.lineTo(0.36, 0.89);
  ribShape.quadraticCurveTo(0.19, 0.34, 0.03, 0);
  ribShape.closePath();

  const ribGeo = new THREE.ExtrudeGeometry(ribShape, { depth: 0.055, bevelEnabled: false });
  ribGeo.translate(0, 0, -0.0275);
  ribGeo.rotateY(-Math.PI * 0.5);

  const ribInst = new THREE.InstancedMesh(ribGeo, materials.seasonedFir, ribMatrices.length);
  for (let i = 0; i < ribMatrices.length; i++) {
    ribInst.setMatrixAt(i, ribMatrices[i]);
  }
  ribInst.instanceMatrix.needsUpdate = true;
  ribInst.computeBoundingSphere();
  ribInst.castShadow = true;
  ribInst.receiveShadow = true;
  group.add(ribInst);

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 5: Five Multi-Eave Bridge Pavilions (Octagonal + Palace) & Sacred Shrine
// ============================================================================

function createCorridorPitchedRoof(THREE, materials, x0, x1) {
  const g = new THREE.Group();
  const rx0 = x0 + 0.18;
  const rx1 = x1 - 0.18;
  const lenX = rx1 - rx0;
  const cx = (rx0 + rx1) * 0.5;

  const yRidge = 8.95;
  const yEave = 7.56;
  const zOut = 3.36;
  const thickness = 0.09;
  const uSegs = 14;
  const vSegs = 7;

  const pos = [];
  const uvs = [];
  const idx = [];

  for (let side = -1; side <= 1; side += 2) {
    const baseVert = pos.length / 3;
    for (let layer = 0; layer < 2; layer++) {
      const yOff = layer === 0 ? 0 : -thickness;
      for (let r = 0; r <= vSegs; r++) {
        const v = r / vSegs;
        const z = side * zOut * v;
        const y = yEave + (yRidge - yEave) * Math.pow(1 - v, 1.32);
        for (let c = 0; c <= uSegs; c++) {
          const u = c / uSegs;
          const x = rx0 + lenX * u;
          pos.push(x, y + yOff, z);
          uvs.push(u * 5.0, v * 2.0);
        }
      }
    }
    const cols = uSegs + 1;
    const layerCount = (vSegs + 1) * cols;
    for (let r = 0; r < vSegs; r++) {
      for (let c = 0; c < uSegs; c++) {
        const a = baseVert + r * cols + c;
        const b = a + 1;
        const d = baseVert + (r + 1) * cols + c;
        const e = d + 1;
        if (side > 0) {
          idx.push(a, d, b, b, d, e);
          idx.push(layerCount + a, layerCount + b, layerCount + d, layerCount + b, layerCount + e, layerCount + d);
        } else {
          idx.push(a, b, d, b, e, d);
          idx.push(layerCount + a, layerCount + d, layerCount + b, layerCount + b, layerCount + d, layerCount + e);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  g.add(markRoof(new THREE.Mesh(geo, materials.dongRoofTile)));

  const orn = new THREE.Group();
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.04, 0.24, 0.22), materials.whiteLimeRidge);
  ridge.position.set(cx, yRidge + 0.09, 0);
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(lenX + 0.06, 0.08, 0.28), materials.slateRidge);
  ridgeCap.position.set(cx, yRidge + 0.23, 0);
  orn.add(ridge, ridgeCap);

  // Mid-ridge celadon lotus ornament on each gallery roof span
  const midOrn = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), materials.celadonGlaze);
  midOrn.position.set(cx, yRidge + 0.36, 0);
  orn.add(midOrn);

  // Dense exposed corridor rafters (`廊檐密椽`)
  for (let rx = rx0 + 0.28; rx <= rx1 - 0.25; rx += 0.62) {
    for (const sz of [-1, 1]) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.72), materials.seasonedFir);
      rafter.position.set(rx, yEave - 0.06, sz * (zOut - 0.36));
      rafter.rotation.x = sz * 0.32;
      orn.add(rafter);
    }
  }
  markOrnament(orn);
  g.add(orn);
  return g;
}

/**
 * Sacred Bridge-Guardian Guanyin / Bridge-Deity Shrine (`桥心中亭护桥神龛`)
 * Tucked in the North side bay `Z ∈ [+1.88, +2.78]` facing South toward `Z = 0` (`walkwayBlocks === 0`!).
 */
function createCentralPavilionSacredShrine(THREE, materials) {
  const g = new THREE.Group();
  g.position.set(0, DECK_Y, 2.32);

  // Carved cinnabar & gilt wooden shrine cabinet (`雕花朱金木神龛`)
  const dais = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 0.78), materials.cinnabarPillar);
  dais.position.set(0, 0.28, 0.06);
  const backScreen = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.15, 0.10), materials.paintedBeam);
  backScreen.position.set(0, 1.62, 0.38);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.24, 0.92), materials.cinnabarPillar);
  canopy.position.set(0, 2.74, 0.04);
  const giltValance = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.18, 0.06), materials.gildedFinial);
  giltValance.position.set(0, 2.54, -0.38);
  g.add(dais, backScreen, canopy, giltValance);

  for (const sx of [-0.96, 0.96]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 2.08, 10), materials.gildedFinial);
    col.position.set(sx, 1.60, -0.34);
    g.add(col);
  }

  // Seated Gilded Guanyin / Bridge-Deity Statue (`鎏金观音坐像 + 莲座背光`)
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.18, 14), materials.gildedFinial);
  lotus.position.set(0, 0.65, 0.08);
  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 12), materials.gildedFinial);
  robe.position.set(0, 1.06, 0.08);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 12), materials.gildedFinial);
  head.position.set(0, 1.50, 0.08);
  const mandorla = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 8, 20), materials.gildedFinial);
  mandorla.position.set(0, 1.24, 0.24);
  g.add(lotus, robe, head, mandorla);

  // Foreground Red-Lacquer Altar Table (`供桌`), Tripod Bronze Censer (`三足铜香炉`) & Twin Altar Candles
  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.72, 0.44), materials.cinnabarPillar);
  altar.position.set(0, 0.36, -0.36);
  const censerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.16, 12), materials.darkBronze);
  censerBody.position.set(0, 0.82, -0.36);
  g.add(altar, censerBody);

  for (const sx of [-0.48, 0.48]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.24, 8), materials.harvestChili);
    stick.position.set(sx, 0.84, -0.36);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), materials.lanternGlow);
    flame.position.set(sx, 0.99, -0.36);
    g.add(stick, flame);
  }

  enableShadows(g);
  return g;
}

function createBridgePavilion(THREE, materials, spec) {
  const g = new THREE.Group();
  g.position.set(spec.x, 0, 0);

  const groundTopY = 9.38; // Cleanly above corridor roof ridge `8.95`!
  const colTopY = groundTopY - 0.13; // `9.25 < 9.38 - 0.09`
  const colH = colTopY - (DECK_Y + 0.24);

  // 1. Ground-Story Pavilion Pillars (`四根朱砂金柱 + 八根外檐香杉柱`, `|Z| >= 1.82`)
  const innerX = spec.halfX - 0.62;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const baseIn = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.24, 14), materials.bluestoneTrim);
      baseIn.position.set(sx * innerX, DECK_Y + 0.12, sz * 1.82);
      const colIn = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, colH, 14), materials.cinnabarPillar);
      colIn.position.set(sx * innerX, DECK_Y + 0.24 + colH * 0.5, sz * 1.82);
      g.add(baseIn, colIn);

      // Vertical Gilt Calligraphy Couplet Boards (`抱柱金字楹联`) on Central Pavilion main pillars!
      if (spec.name === 'central') {
        const coupletMat = sz > 0 ? materials.coupletLeft : materials.coupletRight;
        const couplet = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.25, 0.22), coupletMat);
        couplet.position.set(sx * (innerX + (sx > 0 ? -0.19 : 0.19)), DECK_Y + 2.25, sz * 1.82);
        g.add(couplet);
      }

      const baseOut = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.24, 12), materials.bluestoneTrim);
      baseOut.position.set(sx * spec.halfX, DECK_Y + 0.12, sz * spec.halfZ);
      const colOut = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.158, colH, 12), materials.seasonedFir);
      colOut.position.set(sx * spec.halfX, DECK_Y + 0.24 + colH * 0.5, sz * spec.halfZ);
      g.add(baseOut, colOut);

      // Carved Hanging Lotus Pendant (`垂莲柱花篮`) under outer architraves
      const pendant = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.42, 8), materials.gildedFinial);
      pendant.position.set(sx * spec.halfX * 0.52, 7.45, sz * spec.halfZ);
      g.add(pendant);
    }
  }

  // Overhead Octagonal Coffered Caisson Ceiling (`八角彩绘藻井`, `Y = 8.92 < 9.25`) + Central Shrine
  const caisson = new THREE.Mesh(
    new THREE.CylinderGeometry(spec.halfX * 0.72, spec.halfX * 0.92, 0.42, 8, 1, true),
    materials.caissonCeiling
  );
  caisson.position.set(0, 8.85, 0);
  const caissonCap = new THREE.Mesh(
    new THREE.CircleGeometry(spec.halfX * 0.73, 8),
    materials.caissonCeiling
  );
  caissonCap.rotation.x = Math.PI * 0.5;
  caissonCap.position.set(0, 9.06, 0);
  const caissonPearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), materials.gildedFinial);
  caissonPearl.position.set(0, 8.90, 0);
  g.add(caisson, caissonCap, caissonPearl);

  if (spec.name === 'central') {
    g.add(createCentralPavilionSacredShrine(THREE, materials));
  }

  // Upper Ground-Story Polychrome Frieze & Carved Openwork Lattice Band (`Y = 7.72 .. 9.22`)
  const upperBandH = 1.48;
  const upperBandCY = 7.72 + upperBandH * 0.5;
  for (const sz of [-1, 1]) {
    const wallZ = new THREE.Mesh(
      new THREE.BoxGeometry(spec.halfX * 2 - 0.06, upperBandH, 0.14),
      materials.paintedBeam
    );
    wallZ.position.set(0, upperBandCY, sz * (spec.halfZ - 0.04));
    g.add(wallZ);
  }
  for (const sx of [-1, 1]) {
    const wallX = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, upperBandH, spec.halfZ * 2 - 0.06),
      materials.paintedBeam
    );
    wallX.position.set(sx * (spec.halfX - 0.04), upperBandCY, 0);
    g.add(wallX);
  }

  // Ceremonial Plaques (`「程阳永济桥」` West & `「万代福荫」` East)
  if (spec.plaque === 'west' || spec.plaque === 'east') {
    const dir = spec.plaque === 'west' ? -1 : 1;
    const plaqueMat = spec.plaque === 'west' ? materials.plaqueWest : materials.plaqueEast;
    const plaqueBoard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 2.48), plaqueMat);
    plaqueBoard.position.set(dir * (spec.halfX + 0.12), 8.48, 0);
    plaqueBoard.rotation.z = -dir * 0.08;
    g.add(plaqueBoard);
  }

  // 2. Stepped Multi-Eave Tiers (`重檐叠涩宝楼` — square hip-gable OR octagonal spire upper tiers!)
  let curYTop = groundTopY;
  let curHX = spec.halfX;
  let curHZ = spec.halfZ;
  let curOctR = Math.min(spec.halfX, spec.halfZ) * 0.92;

  for (let t = 0; t < spec.tiers; t++) {
    const isTop = t === spec.tiers - 1;
    const overhang = (t === 0 ? 1.38 : 1.12) * Math.pow(0.89, t);
    const riseY = isTop ? (spec.octagonalUpper ? 2.45 : 2.08) : 1.08 * Math.pow(0.92, t);

    if (spec.octagonalUpper && t >= 1) {
      // --- TRUE 8-SIDED OCTAGONAL UPPER TIERS (`次亭八角重檐攒尖`) ---
      addOctagonalDougongBrackets(THREE, g, materials, { radius: curOctR, yTop: curYTop });

      if (!isTop) {
        const nextOctR = curOctR * 0.79;
        const nextBalconyR = nextOctR + 0.24; // Perimeter balcony (`八角平座勾栏`) inside inner skirt!
        const nextBotY = curYTop + riseY + 0.11;

        const octSkirtGeo = createOctagonalHollowSkirtGeometry(THREE, {
          innerR: nextBalconyR + 0.10,
          outerR: curOctR + overhang,
          yInner: curYTop + riseY,
          yOuter: curYTop,
          thickness: 0.09,
          cornerLift: 0.38 * Math.pow(0.9, t),
          segPerSide: 6,
          vSegs: 5,
        });
        g.add(markRoof(new THREE.Mesh(octSkirtGeo, materials.dongRoofTile)));

        addOctagonalEaveOrnaments(THREE, g, materials, {
          innerR: nextBalconyR + 0.10,
          outerR: curOctR + overhang,
          yInner: curYTop + riseY,
          yOuter: curYTop,
          cornerLift: 0.38 * Math.pow(0.9, t),
          withBells: true,
          withEgrets: true,
          withRafters: true,
        });

        // Octagonal collar trim (`isRoofOrnament`)
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(nextBalconyR + 0.12, nextBalconyR + 0.12, 0.15, 8),
          materials.weatheredFir
        );
        collar.rotation.y = Math.PI / 8;
        collar.position.y = curYTop + riseY + 0.05;
        markOrnament(collar);
        g.add(collar);

        // Next Octagonal Drum Story + Projecting Octagonal `平座勾栏` Balcony (`strictly <= nextTopY - 0.12`)
        const storyH = 1.24 * Math.pow(0.92, t);
        const nextTopY = nextBotY + storyH;
        const wallH = storyH - 0.13;
        const wallCY = nextBotY + wallH * 0.5;

        const balconyDeck = new THREE.Mesh(
          new THREE.CylinderGeometry(nextBalconyR, nextBalconyR, 0.10, 8),
          materials.seasonedFir
        );
        balconyDeck.rotation.y = Math.PI / 8;
        balconyDeck.position.y = nextBotY + 0.05;
        const balconyRail = new THREE.Mesh(
          new THREE.CylinderGeometry(nextBalconyR - 0.02, nextBalconyR - 0.02, 0.36, 8, 1, true),
          materials.carvedLattice
        );
        balconyRail.rotation.y = Math.PI / 8;
        balconyRail.position.y = nextBotY + 0.28;
        g.add(balconyDeck, balconyRail);

        const octWall = new THREE.Mesh(
          new THREE.CylinderGeometry(nextOctR * 0.94, nextOctR * 0.94, wallH, 8),
          materials.carvedLattice
        );
        octWall.rotation.y = Math.PI / 8;
        octWall.position.y = wallCY;
        const octGlowBand = new THREE.Mesh(
          new THREE.CylinderGeometry(nextOctR * 0.96, nextOctR * 0.96, wallH * 0.54, 8),
          materials.latticeWindow
        );
        octGlowBand.rotation.y = Math.PI / 8;
        octGlowBand.position.y = wallCY + 0.06;
        g.add(octWall, octGlowBand);

        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
          const oCol = new THREE.Mesh(
            new THREE.CylinderGeometry(0.085, 0.095, wallH, 10),
            materials.cinnabarPillar
          );
          oCol.position.set(Math.cos(a) * nextOctR, wallCY, Math.sin(a) * nextOctR);
          g.add(oCol);
        }

        curOctR = nextOctR;
        curYTop = nextTopY;
      } else {
        g.add(
          createOctagonalSpireCapRoof(THREE, materials, {
            outerR: curOctR + overhang,
            yEave: curYTop,
            riseY,
            cornerLift: 0.34,
            finialScale: 1.15,
          })
        );
      }
    } else {
      // --- 4-SIDED TIER (`底层过渡腰檐` OR `歇山重檐宝阁`) ---
      addPerimeterDougongBrackets(THREE, g, materials, {
        hx: curHX,
        hz: curHZ,
        yTop: curYTop,
        countPerSide: t < 2 ? 4 : 3,
      });

      if (!isTop) {
        if (spec.octagonalUpper && t === 0) {
          // Tier 0 transitions smoothly from 4-sided ground pavilion to Tier 1 Octagonal Story!
          const nextOctR = curOctR * 0.84;
          const nextBalconyR = nextOctR + 0.24;
          const innerSquareHalf = nextBalconyR + 0.12;
          const nextBotY = curYTop + riseY + 0.11;

          const skirtGeo = createHollowHipSkirtGeometry(THREE, {
            innerHX: innerSquareHalf,
            innerHZ: innerSquareHalf,
            outerHX: curHX + overhang,
            outerHZ: curHZ + overhang,
            yInner: curYTop + riseY,
            yOuter: curYTop,
            thickness: 0.095,
            cornerLift: 0.40,
            uSegs: 12,
            vSegs: 5,
          });
          g.add(markRoof(new THREE.Mesh(skirtGeo, materials.dongRoofTile)));

          addFourCornerHipRidgesAndRafters(THREE, g, materials, {
            ix: innerSquareHalf,
            iz: innerSquareHalf,
            iy: curYTop + riseY + 0.03,
            ox: (curHX + overhang) * 1.065,
            oz: (curHZ + overhang) * 1.065,
            oy: curYTop + 0.40 + 0.03,
            baseHX: curHX + overhang,
            baseHZ: curHZ + overhang,
            yEave: curYTop,
            withBells: true,
            withRafters: true,
          });

          const storyH = 1.28;
          const nextTopY = nextBotY + storyH;
          const wallH = storyH - 0.13;
          const wallCY = nextBotY + wallH * 0.5;

          const octWall = new THREE.Mesh(
            new THREE.CylinderGeometry(nextOctR * 0.94, nextOctR * 0.94, wallH, 8),
            materials.carvedLattice
          );
          octWall.rotation.y = Math.PI / 8;
          octWall.position.y = wallCY;
          const octWin = new THREE.Mesh(
            new THREE.CylinderGeometry(nextOctR * 0.96, nextOctR * 0.96, wallH * 0.56, 8),
            materials.latticeWindow
          );
          octWin.rotation.y = Math.PI / 8;
          octWin.position.y = wallCY + 0.05;
          g.add(octWall, octWin);

          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
            const oCol = new THREE.Mesh(
              new THREE.CylinderGeometry(0.09, 0.10, wallH, 10),
              materials.cinnabarPillar
            );
            oCol.position.set(Math.cos(a) * nextOctR, wallCY, Math.sin(a) * nextOctR);
            g.add(oCol);
          }

          curOctR = nextOctR;
          curYTop = nextTopY;
        } else {
          const nextHX = curHX * 0.77;
          const nextHZ = curHZ * 0.77;
          const balHX = nextHX + 0.22; // Perimeter `平座勾栏` viewing balcony strictly inside inner collar!
          const balHZ = nextHZ + 0.22;
          const nextBotY = curYTop + riseY + 0.11;

          const skirtGeo = createHollowHipSkirtGeometry(THREE, {
            innerHX: balHX + 0.09,
            innerHZ: balHZ + 0.09,
            outerHX: curHX + overhang,
            outerHZ: curHZ + overhang,
            yInner: curYTop + riseY,
            yOuter: curYTop,
            thickness: 0.095,
            cornerLift: 0.38 * Math.pow(0.9, t),
            uSegs: 12,
            vSegs: 5,
          });
          g.add(markRoof(new THREE.Mesh(skirtGeo, materials.dongRoofTile)));

          addFourCornerHipRidgesAndRafters(THREE, g, materials, {
            ix: balHX + 0.09,
            iz: balHZ + 0.09,
            iy: curYTop + riseY + 0.03,
            ox: (curHX + overhang) * 1.065,
            oz: (curHZ + overhang) * 1.065,
            oy: curYTop + 0.38 * Math.pow(0.9, t) + 0.03,
            baseHX: curHX + overhang,
            baseHZ: curHZ + overhang,
            yEave: curYTop,
            withBells: true,
            withRafters: true,
          });

          const storyH = 1.28 * Math.pow(0.92, t);
          const nextTopY = nextBotY + storyH;
          const wallH = storyH - 0.13;
          const wallCY = nextBotY + wallH * 0.5;

          // Perimeter Upper-Story Viewing Balcony (`重檐平座勾栏回廊`)
          const balDeck = new THREE.Mesh(
            new THREE.BoxGeometry(balHX * 2, 0.09, balHZ * 2),
            materials.seasonedFir
          );
          balDeck.position.set(0, nextBotY + 0.045, 0);
          g.add(balDeck);

          for (const sz of [-1, 1]) {
            const railZ = new THREE.Mesh(
              new THREE.BoxGeometry(balHX * 2, 0.36, 0.06),
              materials.carvedLattice
            );
            railZ.position.set(0, nextBotY + 0.27, sz * (balHZ - 0.03));
            g.add(railZ);
          }
          for (const sx of [-1, 1]) {
            const railX = new THREE.Mesh(
              new THREE.BoxGeometry(0.06, 0.36, balHZ * 2),
              materials.carvedLattice
            );
            railX.position.set(sx * (balHX - 0.03), nextBotY + 0.27, 0);
            g.add(railX);
          }
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const newel = new THREE.Mesh(
                new THREE.BoxGeometry(0.11, 0.48, 0.11),
                materials.cinnabarPillar
              );
              newel.position.set(sx * (balHX - 0.04), nextBotY + 0.33, sz * (balHZ - 0.04));
              g.add(newel);
            }
          }

          // Recessed Carved Timber Lattice Wall & Glowing Window Screens (`格扇槛窗`)
          const coreWall = new THREE.Mesh(
            new THREE.BoxGeometry(nextHX * 1.90, wallH, nextHZ * 1.90),
            materials.carvedLattice
          );
          coreWall.position.set(0, wallCY, 0);
          g.add(coreWall);

          for (const sz of [-1, 1]) {
            const winZ = new THREE.Mesh(
              new THREE.BoxGeometry(nextHX * 1.28, wallH * 0.58, 0.055),
              materials.latticeWindow
            );
            winZ.position.set(0, wallCY + 0.05, sz * (nextHZ * 0.95 + 0.028));
            g.add(winZ);
          }
          for (const sx of [-1, 1]) {
            const winX = new THREE.Mesh(
              new THREE.BoxGeometry(0.055, wallH * 0.58, nextHZ * 1.28),
              materials.latticeWindow
            );
            winX.position.set(sx * (nextHX * 0.95 + 0.028), wallCY + 0.05, 0);
            g.add(winX);
          }

          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const uCol = new THREE.Mesh(
                new THREE.CylinderGeometry(0.095, 0.105, wallH, 10),
                materials.cinnabarPillar
              );
              uCol.position.set(sx * nextHX, wallCY, sz * nextHZ);
              g.add(uCol);
            }
          }

          curHX = nextHX;
          curHZ = nextHZ;
          curYTop = nextTopY;
        }
      } else {
        g.add(
          createHipAndGableCapRoof(THREE, materials, {
            outerHX: curHX + overhang,
            outerHZ: curHZ + overhang,
            yEave: curYTop,
            riseY,
            ridgeHalfX: Math.max(0.76, curHX * 0.64),
            cornerLift: 0.38,
            withBells: true,
          })
        );
      }
    }
  }

  enableShadows(g);
  return g;
}

export function buildFiveBridgePavilions(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_five_bridge_pavilions';

  for (const span of CORRIDOR_SPANS) {
    group.add(createCorridorPitchedRoof(THREE, materials, span.x0, span.x1));
  }

  for (const spec of PAVILION_SPECS) {
    group.add(createBridgePavilion(THREE, materials, spec));
  }

  return { group };
}

// ============================================================================
// STAGE 6: Dong Village Gate Archway, 9-Eave Octagonal Drum Tower, Rice-Drying
//          Racks (`禾晾谷架`) & 7 Cantilevered Stilt Houses (`干栏吊脚楼群`)
// ============================================================================

function createDongVillageGateArchway(THREE, materials) {
  const g = new THREE.Group();
  const baseY = WEST_PLAZA_Y;

  // 4 Stone-Based Timber Columns (`四柱三间侗寨木牌楼`, central span `3.8m`, side spans `1.72m`)
  const colZs = [-3.62, -1.9, 1.9, 3.62];
  const centerTopY = baseY + 5.15;
  const sideTopY = baseY + 3.85;

  for (const cz of colZs) {
    const isInner = Math.abs(cz) < 2.5;
    const h = (isInner ? centerTopY : sideTopY) - 0.16 - (baseY + 0.36);
    const drum = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.42), materials.bluestoneTrim);
    drum.position.set(0, baseY + 0.18, cz);
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, h, 12),
      isInner ? materials.cinnabarPillar : materials.seasonedFir
    );
    col.position.set(0, baseY + 0.36 + h * 0.5, cz);
    g.add(drum, col);
  }

  // Painted Architraves & `「程阳八寨」` Plaque strictly below center roof `centerTopY`
  const centerBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 3.88), materials.paintedBeam);
  centerBeam.position.set(0, centerTopY - 1.18, 0);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 2.25), materials.plaqueGate);
  plaque.position.set(0.14, centerTopY - 0.58, 0);
  g.add(centerBeam, plaque);

  for (const sz of [-1, 1]) {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.32, 1.62), materials.paintedBeam);
    sideBeam.position.set(0, sideTopY - 0.55, sz * 2.78);
    // Side roof positioned cleanly outside inner tall pillar (`|Z| > 2.08 > 1.90 + 0.16`)
    const sideRoof = createHipAndGableCapRoof(THREE, materials, {
      outerHX: 0.84,
      outerHZ: 1.12,
      yEave: sideTopY,
      riseY: 0.86,
      ridgeHalfX: 0.40,
      cornerLift: 0.20,
      withBells: false,
    });
    sideRoof.rotation.y = Math.PI * 0.5;
    sideRoof.position.z = sz * 3.00;
    g.add(sideBeam, sideRoof);
  }

  const centerRoof = createHipAndGableCapRoof(THREE, materials, {
    outerHX: 1.48,
    outerHZ: 2.55,
    yEave: centerTopY,
    riseY: 1.38,
    ridgeHalfX: 0.65,
    cornerLift: 0.30,
    withBells: true,
  });
  centerRoof.rotation.y = Math.PI * 0.5;
  g.add(centerRoof);

  enableShadows(g);
  return g;
}

function createDongRiceDryingRack(THREE, materials, { width = 5.4 } = {}) {
  // Traditional Guangxi/Guizhou Dong `禾晾` tall timber frame hung with 5 tiers of golden rice sheaves
  const g = new THREE.Group();
  const h = 5.65;
  for (const sx of [-width * 0.5, width * 0.5]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, h, 8), materials.weatheredFir);
    post.position.set(sx, h * 0.5 - 0.2, 0);
    for (const sz of [-1, 1]) {
      const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), materials.weatheredFir);
      prop.position.set(sx, 1.05, sz * 0.68);
      prop.rotation.x = -sz * 0.48;
      g.add(prop);
    }
    g.add(post);
  }

  for (let tier = 0; tier < 5; tier++) {
    const y = 1.45 + tier * 0.85;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, width + 0.5, 8), materials.agedBamboo);
    pole.rotation.z = Math.PI * 0.5;
    pole.position.set(0, y, 0);
    g.add(pole);

    // Hanging golden rice sheaves (`金黄谷穗把`)
    const sheafCount = Math.floor((width - 0.5) / 0.38);
    for (let s = 0; s < sheafCount; s++) {
      const rx = -width * 0.5 + 0.38 + s * 0.38;
      const sheaf = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.68, 7), materials.harvestCorn);
      sheaf.position.set(rx, y - 0.32, (s % 2 === 0 ? 1 : -1) * 0.02);
      g.add(sheaf);
    }
  }

  // Small protective pitched tile cap roof (`禾晾遮雨小瓦顶`, strictly above post top `5.45`)
  const capRoof = createHipAndGableCapRoof(THREE, materials, {
    outerHX: width * 0.5 + 0.58,
    outerHZ: 0.92,
    yEave: 5.76,
    riseY: 0.78,
    ridgeHalfX: width * 0.42,
    cornerLift: 0.16,
    withBells: false,
  });
  g.add(capRoof);

  enableShadows(g);
  return g;
}

function createNineEaveOctagonalDongDrumTower(THREE, materials) {
  const g = new THREE.Group();
  const baseY = WEST_PLAZA_Y;

  // 1. Stepped Bluestone Terrace Plinth (`鼓楼双层青石须弥台基`, `Y = 2.60 .. 3.26`)
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 11.4), materials.bluestonePier);
  plinth1.position.set(0, baseY + 0.17, 0);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.32, 10.5), materials.bluestoneTrim);
  plinth2.position.set(0, baseY + 0.50, 0);
  const plinthFloor = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.05, 10.1), materials.cobblePlaza);
  plinthFloor.position.set(0, baseY + 0.67, 0);
  g.add(plinth1, plinth2, plinthFloor);

  for (const [dx, dz, rotY] of [
    [5.65, 0, 0],
    [-5.65, 0, Math.PI],
    [0, 5.65, Math.PI * 0.5],
    [0, -5.65, -Math.PI * 0.5],
  ]) {
    const stepGrp = new THREE.Group();
    for (let s = 0; s < 3; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.21 * (3 - s), 3.0), materials.bluestoneTrim);
      st.position.set(s * 0.44, baseY + 0.105 * (3 - s), 0);
      stepGrp.add(st);
    }
    stepGrp.position.set(dx, 0, dz);
    stepGrp.rotation.y = rotY;
    g.add(stepGrp);
  }

  // 2. Open 16-Column Clan Council Ground Hall (`四金柱十二檐柱议事大厅`)
  const floorY = baseY + 0.69; // `3.29`
  const tier0EaveY = 7.05;
  const colTopY = tier0EaveY - 0.14; // `6.91`
  const colH = colTopY - (floorY + 0.24);

  // Sacred Carved Stone Clan Hearth (`雕石火塘 + 柴火 + 铁三脚吊锅`)
  const hearthOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.38, 0.26, 8), materials.bluestonePier);
  hearthOuter.position.set(0, floorY + 0.13, 0);
  const hearthEmbers = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 0.29, 14), materials.lanternGlow);
  hearthEmbers.position.set(0, floorY + 0.14, 0);
  g.add(hearthOuter, hearthEmbers);

  // Criss-crossed split firewood & wrought-iron tripod kettle (`三脚铁锅`)
  for (let w = 0; w < 5; w++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 7), materials.weatheredFir);
    log.position.set(0, floorY + 0.31, 0);
    log.rotation.z = Math.PI * 0.42;
    log.rotation.y = (w / 5) * Math.PI;
    g.add(log);
  }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.88, 6), materials.darkIronBand);
    leg.position.set(Math.cos(a) * 0.26, floorY + 0.62, Math.sin(a) * 0.26);
    leg.rotation.z = Math.cos(a) * 0.28;
    leg.rotation.x = -Math.sin(a) * 0.28;
    g.add(leg);
  }
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), materials.darkIronBand);
  kettle.scale.y = 0.78;
  kettle.position.set(0, floorY + 0.68, 0);
  g.add(kettle);

  // Suspended Ceremonial Long Cowskin Clan Drum (`高悬宗族牛皮长堂鼓` at `Y = 6.15`)
  const drumBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.45, 16), materials.cinnabarPillar);
  drumBarrel.rotation.z = Math.PI * 0.5;
  drumBarrel.position.set(0, 6.15, 0);
  for (const sx of [-0.73, 0.73]) {
    const hide = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 16), materials.drumHide);
    hide.rotation.z = Math.PI * 0.5;
    hide.position.set(sx, 6.15, 0);
    g.add(hide);
  }
  g.add(drumBarrel);

  // 4 Tall Cinnabar Main Clan Pillars + 12 Seasoned Fir Outer Columns
  const mainOff = 2.20;
  const outerOff = 4.52;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.24, 14), materials.bluestoneTrim);
      pBase.position.set(sx * mainOff, floorY + 0.12, sz * mainOff);
      const mainCol = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, colH, 14), materials.cinnabarPillar);
      mainCol.position.set(sx * mainOff, floorY + 0.24 + colH * 0.5, sz * mainOff);
      g.add(pBase, mainCol);

      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.24, 12), materials.bluestoneTrim);
      cBase.position.set(sx * outerOff, floorY + 0.12, sz * outerOff);
      const cornerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.175, colH, 12), materials.seasonedFir);
      cornerCol.position.set(sx * outerOff, floorY + 0.24 + colH * 0.5, sz * outerOff);
      g.add(cBase, cornerCol);
    }
  }

  for (const mid of [-1.52, 1.52]) {
    for (const side of [-1, 1]) {
      const colZ = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, colH, 10), materials.seasonedFir);
      colZ.position.set(mid, floorY + 0.24 + colH * 0.5, side * outerOff);
      const colX = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, colH, 10), materials.seasonedFir);
      colX.position.set(side * outerOff, floorY + 0.24 + colH * 0.5, mid);
      g.add(colZ, colX);
    }
  }

  // Perimeter clan benches + carved lattice backrest screens (`鼓楼美人靠议事长凳`)
  for (const side of [-1, 1]) {
    for (const seg of [-3.0, 3.0]) {
      const benchZ = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.46, 0.48), materials.seasonedFir);
      benchZ.position.set(seg, floorY + 0.23, side * 4.26);
      const screenZ = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.52, 0.06), materials.carvedLattice);
      screenZ.position.set(seg, floorY + 0.72, side * 4.46);

      const benchX = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 2.5), materials.seasonedFir);
      benchX.position.set(side * 4.26, floorY + 0.23, seg);
      const screenX = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 2.5), materials.carvedLattice);
      screenX.position.set(side * 4.46, floorY + 0.72, seg);
      g.add(benchZ, screenZ, benchX, screenX);
    }
  }

  // Upper Ground-Story Polychrome Frieze & `「程阳大寨鼓楼」` Plaque
  for (const sz of [-1, 1]) {
    const fz = new THREE.Mesh(new THREE.BoxGeometry(outerOff * 2, 0.84, 0.14), materials.paintedBeam);
    fz.position.set(0, colTopY - 0.44, sz * (outerOff - 0.04));
    g.add(fz);
  }
  for (const sx of [-1, 1]) {
    const fx = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, outerOff * 2), materials.paintedBeam);
    fx.position.set(sx * (outerOff - 0.04), colTopY - 0.44, 0);
    g.add(fx);
  }
  const drumPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.94, 2.68), materials.plaqueDrum);
  drumPlaque.position.set(outerOff + 0.12, colTopY - 0.42, 0);
  drumPlaque.rotation.z = -0.08;
  g.add(drumPlaque);

  // 3. Nine Stepped Eaves: Square-to-Octagonal Tier 0 + 8 True Octagonal Flying-Horn Tiers (`八角九重檐`)
  const totalTiers = 9;
  let curOctR = 4.18;
  let curYTop = tier0EaveY;

  for (let t = 0; t < totalTiers; t++) {
    const isTop = t === totalTiers - 1;
    const overhang = (t === 0 ? 1.48 : 1.14) * Math.pow(0.92, t);
    const riseY = isTop ? 2.55 : 0.94 * Math.pow(0.95, t);

    if (t === 0) {
      addPerimeterDougongBrackets(THREE, g, materials, {
        hx: outerOff,
        hz: outerOff,
        yTop: curYTop,
        countPerSide: 4,
      });

      const nextOctR = curOctR * 0.88;
      const innerHalf = nextOctR + 0.16;
      const nextBotY = curYTop + riseY + 0.10;

      const skirt0 = createHollowHipSkirtGeometry(THREE, {
        innerHX: innerHalf,
        innerHZ: innerHalf,
        outerHX: outerOff + overhang,
        outerHZ: outerOff + overhang,
        yInner: curYTop + riseY,
        yOuter: curYTop,
        thickness: 0.095,
        cornerLift: 0.44,
        uSegs: 12,
        vSegs: 5,
      });
      g.add(markRoof(new THREE.Mesh(skirt0, materials.dongRoofTile)));

      addFourCornerHipRidgesAndRafters(THREE, g, materials, {
        ix: innerHalf,
        iz: innerHalf,
        iy: curYTop + riseY + 0.03,
        ox: (outerOff + overhang) * 1.065,
        oz: (outerOff + overhang) * 1.065,
        oy: curYTop + 0.44 + 0.03,
        baseHX: outerOff + overhang,
        baseHZ: outerOff + overhang,
        yEave: curYTop,
        withBells: true,
        withRafters: true,
      });

      const storyH = 0.96;
      const nextTopY = nextBotY + storyH;
      const wallH = storyH - 0.12;
      const wallCY = nextBotY + wallH * 0.5;
      const octDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(nextOctR * 0.95, nextOctR * 0.95, wallH, 8),
        materials.paintedBeam
      );
      octDrum.rotation.y = Math.PI / 8;
      octDrum.position.y = wallCY;
      g.add(octDrum);

      curOctR = nextOctR;
      curYTop = nextTopY;
    } else if (!isTop) {
      addOctagonalDougongBrackets(THREE, g, materials, { radius: curOctR, yTop: curYTop });

      const nextOctR = curOctR * 0.855;
      const nextBotY = curYTop + riseY + 0.10;

      const octSkirt = createOctagonalHollowSkirtGeometry(THREE, {
        innerR: nextOctR + 0.12,
        outerR: curOctR + overhang,
        yInner: curYTop + riseY,
        yOuter: curYTop,
        thickness: 0.085,
        cornerLift: 0.40 * Math.pow(0.93, t),
        segPerSide: 6,
        vSegs: 4,
      });
      g.add(markRoof(new THREE.Mesh(octSkirt, materials.dongRoofTile)));

      addOctagonalEaveOrnaments(THREE, g, materials, {
        innerR: nextOctR + 0.12,
        outerR: curOctR + overhang,
        yInner: curYTop + riseY,
        yOuter: curYTop,
        cornerLift: 0.40 * Math.pow(0.93, t),
        withBells: t % 2 === 1,
        withEgrets: true,
        withRafters: t < 5,
      });

      const storyH = 0.92 * Math.pow(0.95, t);
      const nextTopY = nextBotY + storyH;
      const wallH = storyH - 0.12;
      const wallCY = nextBotY + wallH * 0.5;

      const octDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(nextOctR * 0.94, nextOctR * 0.94, wallH, 8),
        t % 2 === 0 ? materials.carvedLattice : materials.paintedBeam
      );
      octDrum.rotation.y = Math.PI / 8;
      octDrum.position.y = wallCY;
      g.add(octDrum);

      if (t % 2 === 0) {
        const glowRing = new THREE.Mesh(
          new THREE.CylinderGeometry(nextOctR * 0.96, nextOctR * 0.96, wallH * 0.52, 8),
          materials.latticeWindow
        );
        glowRing.rotation.y = Math.PI / 8;
        glowRing.position.y = wallCY;
        g.add(glowRing);
      }

      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const oCol = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.085, wallH, 8),
          materials.cinnabarPillar
        );
        oCol.position.set(Math.cos(a) * nextOctR, wallCY, Math.sin(a) * nextOctR);
        g.add(oCol);
      }

      curOctR = nextOctR;
      curYTop = nextTopY;
    } else {
      addOctagonalDougongBrackets(THREE, g, materials, { radius: curOctR, yTop: curYTop });
      g.add(
        createOctagonalSpireCapRoof(THREE, materials, {
          outerR: curOctR + overhang,
          yEave: curYTop,
          riseY,
          cornerLift: 0.34,
          finialScale: 1.35,
        })
      );
    }
  }

  enableShadows(g);
  return g;
}

function createDongStiltHouse(THREE, materials, { width = 8.6, depth = 6.2 }) {
  const g = new THREE.Group();
  const stiltTopY = 2.68;
  const floorThick = 0.16;
  const wallH = 2.90;
  const roofEaveY = stiltTopY + floorThick + wallH + 0.14; // `5.88`, strictly above walls!

  // 1. Grounded Timber Stilts + Cross-Bracing + Stacked Firewood Pile underneath (`柴垛`)
  const stiltTotalH = stiltTopY + 3.0;
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 1; iz++) {
      const sx = ix * (width * 0.42);
      const sz = iz * (depth * 0.40);
      const stilt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.165, stiltTotalH, 8),
        materials.weatheredFir
      );
      stilt.position.set(sx, stiltTopY - stiltTotalH * 0.5, sz);
      g.add(stilt);
    }
  }

  for (const sz of [-depth * 0.40, depth * 0.40]) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.16, 0.14), materials.weatheredFir);
    tie.position.set(0, 1.38, sz);
    g.add(tie);
  }

  // Stacked firewood cord under stilt house (`吊脚楼下柴垛`)
  const woodPile = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.15), materials.seasonedFir);
  woodPile.position.set(-width * 0.18, 0.52, -0.4);
  g.add(woodPile);

  // Exterior Sloped Timber Staircase (`木扶梯`) ascending to veranda
  const stairLen = 3.45;
  const stair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, stairLen), materials.seasonedFir);
  stair.position.set(width * 0.36, stiltTopY * 0.52, depth * 0.5 + 1.85);
  stair.rotation.x = 0.68;
  g.add(stair);

  // 2. Cantilevered Timber Veranda Deck & Openwork `美人靠` Balustrade
  const verandaDepth = depth + 1.55;
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.9, floorThick, verandaDepth),
    materials.bridgeDeckWood
  );
  deck.position.set(0, stiltTopY + floorThick * 0.5, 0.56);

  const railZ = depth * 0.5 + 1.18;
  const frontRail = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.82, 0.82, 0.08),
    materials.carvedLattice
  );
  frontRail.position.set(0, stiltTopY + floorThick + 0.41, railZ);
  const topHandrail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, width + 0.9, 8),
    materials.seasonedFir
  );
  topHandrail.rotation.z = Math.PI * 0.5;
  topHandrail.position.set(0, stiltTopY + floorThick + 0.85, railZ + 0.08);
  g.add(deck, frontRail, topHandrail);

  // 3. Dark Weathered Fir Plank Cabin, Carved Door & Glowing Lattice Windows
  const cabinCY = stiltTopY + floorThick + wallH * 0.5;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, depth), materials.weatheredFir);
  cabin.position.set(0, cabinCY, 0);
  g.add(cabin);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.08), materials.carvedLattice);
  door.position.set(0, stiltTopY + floorThick + 1.03, depth * 0.5 + 0.03);
  g.add(door);

  for (const wx of [-width * 0.28, width * 0.28]) {
    const winF = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.12, 0.07), materials.latticeWindow);
    winF.position.set(wx, cabinCY + 0.20, depth * 0.5 + 0.035);
    const winB = winF.clone();
    winB.position.z = -depth * 0.5 - 0.035;
    g.add(winF, winB);
  }

  // Hanging Autumn Harvest Corn & Chili Strings + Woven Winnowing Trays (`晒秋玉米红椒与竹簸箕`)
  for (let h = -3; h <= 3; h++) {
    if (h === 0) continue;
    const strandMat = Math.abs(h) % 2 === 1 ? materials.harvestCorn : materials.harvestChili;
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.98, 7), strandMat);
    strand.position.set(h * 1.05, roofEaveY - 0.72, railZ - 0.12);
    g.add(strand);
  }
  for (const tx of [-1.6, 1.6]) {
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.40, 0.05, 14), materials.bambooWeave);
    tray.position.set(tx, stiltTopY + floorThick + 0.62, railZ + 0.14);
    tray.rotation.x = 0.35;
    g.add(tray);
  }

  // 4. Swept Overhanging Dong Clay-Tile Hip-and-Gable Roof
  const roof = createHipAndGableCapRoof(THREE, materials, {
    outerHX: width * 0.5 + 1.12,
    outerHZ: verandaDepth * 0.5 + 0.92,
    yEave: roofEaveY,
    riseY: 2.22,
    ridgeHalfX: width * 0.34,
    cornerLift: 0.30,
    withBells: false,
  });
  roof.position.z = 0.45;
  g.add(roof);

  enableShadows(g);
  return g;
}

export function buildDongDrumTowerVillage(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_dong_drum_tower_village';

  // 1. Patterned Circular Cobblestone Lusheng Plaza (`鹅卵石铜钱太阳纹芦笙坪`) + Stone Rim
  const plazaRim = new THREE.Mesh(new THREE.CylinderGeometry(15.6, 15.9, 0.10, 44), materials.bluestoneTrim);
  plazaRim.position.set(-56.0, WEST_PLAZA_Y + 0.03, -18.0);
  const plazaDisc = new THREE.Mesh(new THREE.CylinderGeometry(15.0, 15.2, 0.08, 44), materials.cobblePlaza);
  plazaDisc.position.set(-56.0, WEST_PLAZA_Y + 0.06, -18.0);
  plazaRim.receiveShadow = true;
  plazaDisc.receiveShadow = true;
  group.add(plazaRim, plazaDisc);

  // Bluestone Village Promenade linking West Bridgehead Stair (`X = -41.8, Z = 0`) through Village Gate to Plaza
  const villagePath = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.07, 3.8), materials.bluestoneTrim);
  villagePath.position.set(-48.2, WEST_PLAZA_Y + 0.035, -6.8);
  villagePath.rotation.y = -0.50;
  villagePath.receiveShadow = true;
  group.add(villagePath);

  // 2. Ceremonial 3-Roof Dong Village Gate Archway (`「程阳八寨」寨门木牌楼`)
  const villageGate = createDongVillageGateArchway(THREE, materials);
  villageGate.position.set(-45.4, 0, -4.6);
  villageGate.rotation.y = -0.50;
  group.add(villageGate);

  // 3. Three Carved Lusheng & Bronze-Drum Totem Columns (`芦笙铜鼓图腾柱`)
  for (const [tx, tz, sc] of [
    [-44.5, -13.5, 1.0],
    [-46.2, -25.8, 0.88],
    [-66.8, -10.2, 0.92],
  ]) {
    const totemGroup = new THREE.Group();
    totemGroup.position.set(tx, WEST_PLAZA_Y, tz);
    const totemBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.86, 0.54, 12), materials.bluestoneTrim);
    totemBase.position.y = 0.27;
    const totemShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 6.4, 12), materials.cinnabarPillar);
    totemShaft.position.y = 3.74;
    const bronzeDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.46, 0.42, 16), materials.darkBronze);
    bronzeDrum.position.y = 6.98;
    const lushengPipes = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.26, 1.15, 8), materials.agedBamboo);
    lushengPipes.position.y = 7.62;
    const totemBird = createGourdAndEgretFinial(THREE, materials, { scale: 0.52, withEgrets: true });
    totemBird.position.y = 8.18;
    totemGroup.add(totemBase, totemShaft, bronzeDrum, lushengPipes, totemBird);
    totemGroup.scale.setScalar(sc);
    enableShadows(totemGroup);
    group.add(totemGroup);
  }

  // 4. Two Iconic Dong Tall Rice-Drying Racks (`高杆禾晾金秋谷架`)
  const rackA = createDongRiceDryingRack(THREE, materials, { width: 5.6 });
  rackA.position.set(-43.5, chengyangTerrainHeightAt(-43.5, 10.5), 10.5);
  rackA.rotation.y = 0.22;
  const rackB = createDongRiceDryingRack(THREE, materials, { width: 4.8 });
  rackB.position.set(-60.5, chengyangTerrainHeightAt(-60.5, 8.2), 8.2);
  rackB.rotation.y = -0.35;
  group.add(rackA, rackB);

  // 5. Monumental 9-Eave Octagonal-Crown Dong Clan Drum Tower (`程阳大寨八角九重檐鼓楼`)
  const drumTower = createNineEaveOctagonalDongDrumTower(THREE, materials);
  drumTower.position.set(-56.5, 0, -18.0);
  group.add(drumTower);

  // 6. Seven Multi-Part Cantilevered Dong Stilt Houses (`七座错落依山晒秋吊脚楼群`)
  const houseSpecs = [
    { x: -51.5, z: 19.5, rotY: 0.26, w: 8.8, d: 6.4 },
    { x: -64.5, z: 27.5, rotY: 0.42, w: 8.4, d: 6.0 },
    { x: -53.0, z: 33.5, rotY: -0.18, w: 8.0, d: 5.8 },
    { x: -69.5, z: -37.5, rotY: 0.62, w: 9.0, d: 6.4 },
    { x: -50.5, z: -41.0, rotY: 0.85, w: 8.2, d: 5.8 },
    { x: -73.5, z: -20.5, rotY: 1.48, w: 8.6, d: 6.2 },
    { x: -72.0, z: 4.5, rotY: 1.32, w: 8.2, d: 6.0 },
  ];
  for (const hs of houseSpecs) {
    const house = createDongStiltHouse(THREE, materials, { width: hs.w, depth: hs.d });
    house.position.set(hs.x, chengyangTerrainHeightAt(hs.x, hs.z), hs.z);
    house.rotation.y = hs.rotY;
    group.add(house);
  }

  return { group };
}

// ============================================================================
// STAGE 7: Dong Brocade Lanterns, Merit Stele Pavilion, Cormorant Rafts & Mist
// ============================================================================

function createDongBridgeLantern(THREE, materials) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 6), materials.weatheredFir);
  cord.position.y = -0.13;

  const topCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 0.10, 8), materials.cinnabarPillar);
  topCanopy.position.y = -0.29;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.46, 8), materials.lanternGlow);
  body.position.y = -0.56;

  // 4 Wooden Palace-Lantern Frame Struts (`八角宫灯木骨`)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.50, 0.025), materials.weatheredFir);
    rib.position.set(Math.cos(a) * 0.21, -0.56, Math.sin(a) * 0.21);
    g.add(rib);
  }

  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.12, 0.08, 8), materials.cinnabarPillar);
  botCap.position.y = -0.82;

  const goldBead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), materials.gildedFinial);
  goldBead.position.y = -0.90;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 7), materials.harvestChili);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -1.06;

  g.add(cord, topCanopy, body, botCap, goldBead, tassel);
  return g;
}

function createMeritStelePavilion(THREE, materials) {
  const g = new THREE.Group();
  const baseY = EAST_BANK_Y;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.46, 4.8), materials.bluestonePier);
  plinth.position.y = baseY + 0.23;
  g.add(plinth);

  // Carved Stone Tortoise-Dragon `赑屃` Base & Inscribed Merit Stele (`永济桥碑记`)
  const bixiBody = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), materials.bluestoneTrim);
  bixiBody.scale.set(1.15, 0.52, 0.88);
  bixiBody.position.set(0, baseY + 0.68, 0);
  const bixiHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.42), materials.bluestoneTrim);
  bixiHead.position.set(-0.78, baseY + 0.76, 0);

  const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.28, 1.22), materials.meritStele);
  steleSlab.position.y = baseY + 2.06;
  const steleCap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.36, 1.34), materials.bluestonePier);
  steleCap.position.y = baseY + 3.32;
  g.add(bixiBody, bixiHead, steleSlab, steleCap);

  const eaveY = baseY + 3.92;
  const colH = eaveY - 0.14 - (baseY + 0.46);
  for (const sx of [-1.78, 1.78]) {
    for (const sz of [-1.78, 1.78]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.145, colH, 12), materials.cinnabarPillar);
      col.position.set(sx, baseY + 0.46 + colH * 0.5, sz);
      g.add(col);
    }
  }

  addPerimeterDougongBrackets(THREE, g, materials, {
    hx: 1.78,
    hz: 1.78,
    yTop: eaveY,
    countPerSide: 3,
  });

  const roof = createOctagonalSpireCapRoof(THREE, materials, {
    outerR: 3.15,
    yEave: eaveY,
    riseY: 1.85,
    cornerLift: 0.32,
    finialScale: 0.78,
  });
  g.add(roof);

  enableShadows(g);
  return g;
}

function createFishingCormorant(THREE, materials) {
  const bird = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.18, 5, 8), materials.darkIronBand);
  body.position.y = 0.16;
  body.rotation.x = 0.25;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 0.18, 6), materials.darkIronBand);
  neck.position.set(0, 0.32, 0.05);
  neck.rotation.x = -0.18;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 5), materials.agedBamboo);
  beak.rotation.x = Math.PI * 0.48;
  beak.position.set(0, 0.39, 0.12);
  bird.add(body, neck, beak);
  return bird;
}

function createBambooRiverRaft(THREE, materials) {
  const g = new THREE.Group();

  // 8 Lashed Green Bamboo Culms with Upturned Bow (`翘首青竹筏`)
  for (let i = -3.5; i <= 3.5; i += 1.0) {
    const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 6.6, 8), materials.greenBamboo);
    culm.rotation.x = Math.PI * 0.5;
    culm.position.set(i * 0.185, 0.06, 0);

    const prow = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 1.25, 8), materials.greenBamboo);
    prow.rotation.x = Math.PI * 0.36;
    prow.position.set(i * 0.185, 0.34, 3.68);
    g.add(culm, prow);
  }

  for (const tz of [-2.2, 0, 2.2]) {
    const lashing = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.075, 0.12), materials.agedBamboo);
    lashing.position.set(0, 0.16, tz);
    g.add(lashing);
  }

  // Woven Bamboo Arch Cabin (`乌篷蔑席拱棚`), Fish Creel Basket (`竹鱼篓`), Punt Pole & Twin Cormorants (`双鱼鹰`)
  const canopyGeo = new THREE.CylinderGeometry(0.72, 0.72, 2.55, 12, 1, true, -Math.PI * 0.5, Math.PI);
  canopyGeo.rotateX(Math.PI * 0.5);
  const canopy = new THREE.Mesh(canopyGeo, materials.bambooWeave);
  canopy.position.set(0, 0.22, -0.25);

  const fishCreel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.42, 10), materials.bambooWeave);
  fishCreel.position.set(-0.34, 0.38, 1.65);

  const puntPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 4.8, 6), materials.agedBamboo);
  puntPole.rotation.x = Math.PI * 0.49;
  puntPole.rotation.z = 0.08;
  puntPole.position.set(0.48, 0.24, 0.5);
  g.add(canopy, fishCreel, puntPole);

  // Two perched fishing cormorants on upturned raft bow (`竹筏船头双鸬鹚`)
  const birdA = createFishingCormorant(THREE, materials);
  birdA.position.set(-0.36, 0.42, 3.52);
  birdA.rotation.y = 0.25;
  const birdB = createFishingCormorant(THREE, materials);
  birdB.position.set(0.38, 0.36, 3.28);
  birdB.rotation.y = -0.35;
  g.add(birdA, birdB);

  // Warm Fisherman Bow Lantern (`船头渔火竹灯`)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 1.42, 6), materials.agedBamboo);
  pole.position.set(0, 0.88, 3.55);
  pole.rotation.x = 0.22;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), materials.lanternGlow);
  lamp.position.set(0, 1.44, 3.74);
  g.add(pole, lamp);

  enableShadows(g);
  return g;
}

export function buildBridgeLanternsAndMist(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_lanterns_mist_finials';

  const animatedLanterns = [];
  const animatedRafts = [];
  const mistMeshes = [];

  // 1. 32 Woven-Bamboo Dong Brocade Bridge Lanterns along all 4 gallery spans (`|Z| = 2.34, Y = 7.20`)
  for (const span of CORRIDOR_SPANS) {
    for (let k = 1; k <= 4; k++) {
      const lx = span.x0 + ((span.x1 - span.x0) * k) / 5;
      for (const sz of [-1, 1]) {
        const lantern = createDongBridgeLantern(THREE, materials);
        lantern.position.set(lx, 7.20, sz * 2.34);
        group.add(lantern);
        animatedLanterns.push({ mesh: lantern, phase: lx * 0.35 + sz });
      }
    }
  }

  // 20 Ceremonial Pavilion Corner Lanterns + 8 Drum Tower Eave Lanterns
  for (const pav of PAVILION_SPECS) {
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lantern = createDongBridgeLantern(THREE, materials);
        lantern.position.set(
          pav.x + sx * (pav.halfX + 1.02),
          9.28,
          sz * (pav.halfZ + 1.02)
        );
        group.add(lantern);
        animatedLanterns.push({ mesh: lantern, phase: pav.x * 0.2 + sx + sz });
      }
    }
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const dLantern = createDongBridgeLantern(THREE, materials);
      dLantern.position.set(-56.5 + sx * 5.6, 6.92, -18.0 + sz * 5.6);
      group.add(dLantern);
      animatedLanterns.push({ mesh: dLantern, phase: sx * 1.2 + sz });
    }
  }

  // 2. East-Bank Bridge Merit Stele Pavilion (`东岸护桥功德碑亭`)
  const stelePavilion = createMeritStelePavilion(THREE, materials);
  stelePavilion.position.set(47.8, 0, -11.0);
  group.add(stelePavilion);

  // 3. Four Moored & Drifting Dong Cormorant Bamboo Rafts (`四艘林溪鱼鹰乌篷竹筏`)
  const raftSpecs = [
    { x: -10.5, z: 28.5, rotY: -0.18, phase: 0.0 },
    { x: 11.2, z: -30.5, rotY: 2.85, phase: 1.9 },
    { x: -28.8, z: 13.5, rotY: 1.42, phase: 3.1 },
    { x: 28.6, z: -14.2, rotY: -1.65, phase: 4.4 },
  ];
  for (const rs of raftSpecs) {
    const raft = createBambooRiverRaft(THREE, materials);
    raft.position.set(rs.x, WATER_Y + 0.02, rs.z);
    raft.rotation.y = rs.rotY;
    group.add(raft);
    animatedRafts.push({ mesh: raft, baseY: WATER_Y + 0.02, baseRotY: rs.rotY, phase: rs.phase });
  }

  // 4. Softly Layered Guangxi Karst Valley Mist Ribbons (`林溪喀斯特云雾带`, feathered alphaMap)
  const mistConfigs = [
    { x: -72, y: 15.5, z: -98, w: 148, h: 24, rotY: 0.24 },
    { x: 66, y: 18.0, z: -108, w: 156, h: 26, rotY: -0.20 },
    { x: -64, y: 16.0, z: 104, w: 146, h: 24, rotY: -0.18 },
    { x: 74, y: 19.5, z: 98, w: 142, h: 25, rotY: 0.26 },
    { x: -118, y: 24.0, z: -22, w: 138, h: 26, rotY: 1.32 },
    { x: 116, y: 23.0, z: 16, w: 136, h: 25, rotY: -1.36 },
  ];
  mistConfigs.forEach((mc, i) => {
    const mGeo = new THREE.PlaneGeometry(mc.w, mc.h);
    const mMesh = new THREE.Mesh(mGeo, materials.valleyMist);
    mMesh.position.set(mc.x, mc.y, mc.z);
    mMesh.rotation.y = mc.rotY;
    mMesh.renderOrder = 4;
    group.add(mMesh);
    mistMeshes.push({ mesh: mMesh, baseX: mc.x, phase: i * 1.4 });
  });

  return { group, animatedLanterns, animatedRafts, mistMeshes };
}
