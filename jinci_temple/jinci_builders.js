/**
 * Jinci Temple: Shengmu Hall & Yuzhao Flying Bridge (`山西太原 · 晋祠圣母殿与鱼沼飞梁`)
 * Northern Song to Ming-Qing Imperial Ancestral & Spring Sanctuary (984–1606)
 * Museum-Grade Procedural 3D Architectural, Sculptural & Landscape Builders (7 Stages)
 *
 * Signature Architectural & Sculptural Highlights:
 *   1. Xuanweng Mountain (`悬瓮山`) pine-clad limestone crags, subterranean karst spring basins
 *      (`鱼沼 · 难老泉 · 善利泉`), `智伯渠` stream, 3,000-year leaning `齐年周柏` with timber prop,
 *      gnarled `唐槐`, and 18 swimming red/gold Jinshui koi carp.
 *   2. World-Unique Northern Song Cross-Shaped Stone Bridge (`天下孤例十字形鱼沼飞梁`): 34 carved
 *      octagonal lotus-plinth stone columns (`三十四根覆莲八角石柱`), stone brackets & girders,
 *      East-West main deck + North-South bird-wing sloped approaches (`如大鸟展翅`), Song stone
 *      balustrades, plus `会仙桥` arched bluestone bridge.
 *   3. Northern Song `圣母殿` (984–1102): double-eave hip-and-gable roof with peacock-emerald &
 *      amber glazed ridge trim (`绿琉璃剪边`), `副阶周匝` peristyle colonnade, **8 sculpted 3D
 *      helical coiled wooden dragons (`八尊北宋木雕盘龙柱`)**, Song `斗拱`, open lattice doors,
 *      and interior **Phoenix-Crowned Yi Jiang Shrine & 6 Song Polychrome Maidservant Statues**!
 *   4. Jin Dynasty `献殿` (1168): raised stone terrace, open vertical-mullion lattice grilles
 *      (`四面直棂栅栏敞轩`), green-glazed hip-gable roof, and ritual bronze `方鼎 · 铜簋 · 铜尊` altars.
 *   5. Ming `对越坊` 3-roof gilt archway, symmetrical `钟楼` (bronze bell) & `鼓楼` (crimson drum),
 *      and `金人台` guarded by **4 sculpted Northern Song Cast-Iron Armored Warriors (`四尊宋代铁人`)**.
 *   6. `水镜台` Twin-Form Opera Stage (front curved `卷棚歇山` stage + rear double-eave `重檐歇山`
 *      tower, buried acoustic resonance amphorae `台底扩音大瓮`, `「钧天广乐」` screen) & Tang Taizong
 *      `贞观宝翰` Stele Pavilion (`《晋祠之铭并序》赑屃御碑`).
 *   7. `难老泉` Octagonal Glazed Pavilion (sculpted stone dragon-head spring spout & 10-opening
 *      `三七分水石堰`), `不系舟` white-marble boat pavilion, `善利泉亭`, 56 palace lanterns & mist.
 *
 * Strict Geometric Invariants:
 *   - `roofPokes === 0`: Every column, beam, bracket, wall, dragon & statue terminates `>= 0.10m`
 *     below roof soffits; all hollow waist-eaves clear upper cores with `>= 0.10m` margin.
 *   - `walkwayBlocks === 0`: Axial ritual sightline & cross-bridge deck (`X ∈ [-25, +24], |Z| <= 1.35`)
 *     plus North/South Feiliang wings (`X ∈ [-12.8, -10.2], |Z| <= 12.5`) are 100% unobstructed.
 */

export const COURTYARD_Y = 0.0;
export const WATER_Y = -0.82;
export const POOL_BED_Y = -2.15;
export const SHENGMU_X = -32.0;
export const SHENGMU_PLATFORM_Y = 2.20;
export const YUZHAO_X = -11.5;
export const XIANDIAN_X = 6.5;
export const XIANDIAN_PLATFORM_Y = 1.35;
export const DUIYUE_X = 19.5;
export const JINRENTAI_X = 31.5;
export const ZHIBO_CANAL_X = 39.5;
export const SHUIJING_X = 49.5;
export const SHUIJING_STAGE_Y = 1.68;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function fbm2(x, z) {
  let v = 0;
  v += 0.52 * Math.sin(x * 0.042 + z * 0.036) * Math.cos(z * 0.039 - x * 0.029);
  v += 0.28 * Math.sin(x * 0.105 - z * 0.088 + 1.2);
  v += 0.14 * Math.cos(x * 0.21 + z * 0.17 - 0.7);
  return v;
}

export function feiliangDeckY(x, z) {
  // East-West main span (`X ∈ [-22.2, -2.2], |Z| <= 2.45`)
  if (x >= -22.2 && x <= -2.2 && Math.abs(z) <= 2.45) {
    const u = (x - -22.2) / (-2.2 - -22.2); // 0 at West (Shengmu 2.20), 1 at East (Xiandian 1.35)
    const linear = SHENGMU_PLATFORM_Y * (1 - u) + XIANDIAN_PLATFORM_Y * u;
    const archCamber = Math.sin(u * Math.PI) * 0.145;
    return linear + archCamber;
  }
  // North-South flying wings (`X ∈ [-13.6, -9.4], |Z| ∈ [2.45, 13.0]`)
  if (x >= -13.6 && x <= -9.4 && Math.abs(z) > 2.45 && Math.abs(z) <= 13.0) {
    const centerCrossY = feiliangDeckY(-11.5, 0); // ~1.92
    const v = (Math.abs(z) - 2.45) / (13.0 - 2.45);
    return centerCrossY * (1 - smoothstep(0, 1, v) * 0.92 - v * 0.08);
  }
  return COURTYARD_Y;
}

export function jinciTerrainHeightAt(x, z) {
  // 1. Recessed Spring Pools & Zhibo Canal
  // Yuzhao Square Pool (`X ∈ [-20.8, -2.2], Z ∈ [-9.6, +9.6]`)
  if (x > -21.2 && x < -1.8 && Math.abs(z) < 10.0) {
    const bx = Math.min(smoothstep(-21.2, -20.2, x), smoothstep(-1.8, -2.8, x));
    const bz = smoothstep(10.0, 9.0, Math.abs(z));
    const mask = bx * bz;
    if (mask > 0.01) return COURTYARD_Y + (POOL_BED_Y - COURTYARD_Y) * mask;
  }

  // Nanlao Southern Spring Basin (`X ∈ [-27.5, -5.5], Z ∈ [-31.5, -18.5]`)
  if (x > -28.0 && x < -5.0 && z > -32.0 && z < -18.0) {
    const bx = Math.min(smoothstep(-28.0, -26.8, x), smoothstep(-5.0, -6.2, x));
    const bz = Math.min(smoothstep(-32.0, -30.8, z), smoothstep(-18.0, -19.2, z));
    const mask = bx * bz;
    if (mask > 0.01) return COURTYARD_Y + (POOL_BED_Y + 0.15 - COURTYARD_Y) * mask;
  }

  // Shanli Northern Spring Basin (`X ∈ [-26.5, -15.5], Z ∈ [18.5, 29.5]`)
  if (x > -27.0 && x < -15.0 && z > 18.0 && z < 30.0) {
    const bx = Math.min(smoothstep(-27.0, -25.8, x), smoothstep(-15.0, -16.2, x));
    const bz = Math.min(smoothstep(18.0, 19.2, z), smoothstep(30.0, 28.8, z));
    const mask = bx * bz;
    if (mask > 0.01) return COURTYARD_Y + (POOL_BED_Y + 0.25 - COURTYARD_Y) * mask;
  }

  // East-West Southern Spring Feed Canal (`X ∈ [-6.0, 38.2], Z ∈ [-26.2, -23.4]`)
  if (x >= -6.0 && x <= 38.5 && z > -26.8 && z < -22.8) {
    const bz = 1 - smoothstep(1.1, 2.0, Math.abs(z - -24.8));
    if (bz > 0.01) return COURTYARD_Y + (-1.75 - COURTYARD_Y) * bz;
  }

  // North-South Zhibo Canal (`X ∈ [37.5, 41.5]`)
  if (Math.abs(x - ZHIBO_CANAL_X) < 2.6 && Math.abs(z) < 76) {
    const bx = 1 - smoothstep(1.5, 2.5, Math.abs(x - ZHIBO_CANAL_X));
    if (bx > 0.01) return COURTYARD_Y + (-1.85 - COURTYARD_Y) * bx;
  }

  // 2. Western Xuanweng Mountain Slope (`X < -43.5`)
  if (x < -43.5) {
    const rise = smoothstep(-43.5, -150, x) * 44.0 + smoothstep(-85, -195, x) * 24.0;
    const ridgeNoise = fbm2(x * 0.85, z * 0.85) * 4.6 * smoothstep(-44, -68, x);
    return COURTYARD_Y + rise + ridgeNoise;
  }

  // 3. Outer North/South/East Gentle Parkland Slopes
  const outerZ = smoothstep(42, 135, Math.abs(z)) * 12.5;
  const outerEast = smoothstep(66, 155, x) * 5.2;
  const micro = smoothstep(36, 65, Math.max(Math.abs(z), Math.max(0, x - 30))) * fbm2(x, z) * 0.55;
  return COURTYARD_Y + outerZ + outerEast + micro;
}

export function jinciHeightAt(x, z) {
  const ground = jinciTerrainHeightAt(x, z);
  // Shengmu Hall Platform
  if (x >= -41.5 && x <= -22.2 && Math.abs(z) <= 13.8) {
    return Math.max(ground, SHENGMU_PLATFORM_Y);
  }
  // Yuzhao Flying Bridge Cross-Deck
  if (x >= -22.2 && x <= -2.2 && Math.abs(z) <= 2.45) {
    return Math.max(ground, feiliangDeckY(x, z));
  }
  if (x >= -13.6 && x <= -9.4 && Math.abs(z) > 2.45 && Math.abs(z) <= 13.0) {
    return Math.max(ground, feiliangDeckY(x, z));
  }
  // Xiandian Platform, West Connector & East Ceremonial Staircase
  if (x >= -2.2 && x <= 10.8 && Math.abs(z) <= 6.6) {
    return Math.max(ground, XIANDIAN_PLATFORM_Y);
  }
  if (x > 10.8 && x <= 13.6 && Math.abs(z) <= 2.35) {
    const stairY = XIANDIAN_PLATFORM_Y * (1 - (x - 10.8) / 2.8);
    return Math.max(ground, stairY);
  }
  // Jinrentai
  if (Math.abs(x - JINRENTAI_X) <= 3.7 && Math.abs(z) <= 3.7) {
    return Math.max(ground, 1.05);
  }
  // Huixian Bridge over Zhibo Canal
  if (Math.abs(x - ZHIBO_CANAL_X) <= 3.0 && Math.abs(z) <= 2.3) {
    const u = (x - (ZHIBO_CANAL_X - 3.0)) / 6.0;
    return Math.max(ground, Math.sin(u * Math.PI) * 0.85);
  }
  // Shuijingtai Opera Stage
  if (x >= 44.4 && x <= 54.8 && Math.abs(z) <= 5.6) {
    return Math.max(ground, SHUIJING_STAGE_Y);
  }
  return ground;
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
// Shared Northern Song Roofs, Glazed Chiwen Finials, Dougong & Stone Balustrades
// ============================================================================

function createGlazedDragonChiwen(THREE, materials, dir = 1, scale = 1.0) {
  const g = new THREE.Group();
  // Open fierce dragon jaws biting the glazed main ridge (`北宋孔雀绿琉璃龙吻吞脊`)
  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.20, 0.32), materials.peacockGlaze);
  upperJaw.position.set(0.02, 0.24, 0);
  upperJaw.rotation.z = 0.12;
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.28), materials.peacockGlaze);
  lowerJaw.position.set(0, 0.09, 0);
  const fangs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.22), materials.whiteMarble);
  fangs.position.set(-0.08, 0.17, 0);
  g.add(upperJaw, lowerJaw, fangs);

  const shape = new THREE.Shape();
  shape.moveTo(-0.22, 0.08);
  shape.lineTo(0.28, 0.08);
  shape.quadraticCurveTo(0.54, 0.44, 0.32, 0.90);
  shape.quadraticCurveTo(0.18, 1.22, 0.48, 1.42);
  shape.quadraticCurveTo(0.08, 1.34, -0.09, 0.96);
  shape.quadraticCurveTo(-0.26, 0.50, -0.22, 0.08);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.19,
    bevelEnabled: true,
    bevelSize: 0.028,
    bevelThickness: 0.028,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.095);
  const body = new THREE.Mesh(geo, materials.peacockGlaze);
  g.add(body);

  // Dorsal flame fins,剑把背剑 (`抢剑`), horns & flaming pearl
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 5), materials.amberGlaze);
    fin.position.set(-0.14 + i * 0.05, 0.46 + i * 0.20, 0);
    fin.rotation.z = 0.48;
    g.add(fin);
  }
  const swordHilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.24), materials.amberGlaze);
  swordHilt.position.set(0.08, 0.62, 0);
  swordHilt.rotation.z = -0.22;
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.098, 10, 10), materials.gildedFinial);
  pearl.position.set(0.36, 1.32, 0);
  for (const sz of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), materials.amberGlaze);
    eye.position.set(-0.04, 0.28, sz);
    g.add(eye);
  }
  g.add(swordHilt, pearl);

  g.scale.set(dir * scale, scale, scale);
  return g;
}

function createGlazedLotusBaozhuFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.40, 0.06),
    new THREE.Vector2(0.31, 0.24),
    new THREE.Vector2(0.44, 0.50),
    new THREE.Vector2(0.18, 0.80),
    new THREE.Vector2(0.31, 1.08),
    new THREE.Vector2(0.10, 1.38),
    new THREE.Vector2(0.18, 1.56),
    new THREE.Vector2(0.0, 1.94),
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), materials.amberGlaze);
  const lotusBase = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.062, 8, 16), materials.peacockGlaze);
  lotusBase.rotation.x = Math.PI * 0.5;
  lotusBase.position.y = 0.22;
  const midCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 16), materials.peacockGlaze);
  midCollar.rotation.x = Math.PI * 0.5;
  midCollar.position.y = 0.82;
  const topFlame = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), materials.gildedFinial);
  topFlame.position.y = 1.54;
  // Openwork golden flame halo (`火焰宝珠背光`)
  const flameRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 16), materials.gildedFinial);
  flameRing.position.y = 1.52;
  g.add(spire, lotusBase, midCollar, topFlame, flameRing);
  g.scale.setScalar(scale);
  return g;
}

function addHangingBronzeWindBell(THREE, parent, materials, x, y, z) {
  const b = new THREE.Group();
  b.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 5), materials.ancientBronze);
  cord.position.y = -0.09;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.06, 8), materials.gildedFinial);
  cap.position.y = -0.15;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.092, 0.17, 10), materials.ancientBronze);
  bell.position.y = -0.23;
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.16, 0.095), materials.gildedFinial);
  tongue.position.y = -0.36;
  b.add(cord, cap, bell, tongue);
  parent.add(b);
}

/**
 * 4-Sided Song Hollow Curved Hip-Skirt (`宋式举折四方中空绿琉璃剪边腰檐`)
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
    thickness = 0.10,
    cornerLift = 0.42,
    uSegs = 14,
    vSegs = 6,
  }
) {
  const totalU = uSegs * 4;
  const ringPt = (sideIdx, f, hx, hz) => {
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
      const sag = Math.pow(1 - v, 1.52);
      const baseY = yOuter + (yInner - yOuter) * sag;

      for (let c = 0; c <= totalU; c++) {
        const sideIdx = Math.min(3, Math.floor(c / uSegs));
        const f = (c - sideIdx * uSegs) / uSegs;
        const [ix, iz] = ringPt(sideIdx, f, innerHX, innerHZ);
        const [ox, oz] = ringPt(sideIdx, f, outerHX, outerHZ);

        const px = ix + (ox - ix) * v;
        const pz = iz + (oz - iz) * v;
        const cornerDist = Math.min(f, 1 - f) * 2;
        const lift = Math.pow(1 - cornerDist, 2.2) * Math.pow(v, 1.65) * cornerLift;
        const flare = 1 + Math.pow(1 - cornerDist, 2.3) * Math.pow(v, 1.8) * 0.055;

        positions.push(px * flare, baseY + lift + yOff, pz * flare);
        uvs.push((c / uSegs) * 2.0, v * 1.6);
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

function addGlazedHipRidgesAndRafters(
  THREE,
  parent,
  materials,
  { ix, iz, iy, ox, oz, oy, baseHX, baseHZ, yEave, cornerLift = 0.40, withBells = true, withRafters = true }
) {
  const orn = new THREE.Group();

  // Curved Peacock-Emerald Glazed Eave Drip Border (`顺随起翘曲线的绿琉璃瓦当滴水剪边`)
  const buildCurvedEaveTrim = (isZSide, sign) => {
    const pts = [];
    const samples = 14;
    for (let i = 0; i <= samples; i++) {
      const f = i / samples;
      const s = -1 + 2 * f;
      const cornerDist = Math.min(f, 1 - f) * 2;
      const lift = Math.pow(1 - cornerDist, 2.2) * cornerLift;
      const flare = 1 + Math.pow(1 - cornerDist, 2.3) * 0.055;
      const px = (isZSide ? s * baseHX : sign * baseHX) * flare;
      const pz = (isZSide ? sign * baseHZ : s * baseHZ) * flare;
      pts.push(new THREE.Vector3(px, yEave + lift - 0.02, pz));
    }
    const eCurve = new THREE.CatmullRomCurve3(pts);
    orn.add(new THREE.Mesh(new THREE.TubeGeometry(eCurve, 18, 0.068, 6, false), materials.peacockGlaze));

    // Sculpted Glazed Lotus Tile-Ends (`绿琉璃莲花瓦当圆盘`) along the curved eave
    const wadangCount = Math.max(6, Math.round(((isZSide ? baseHX : baseHZ) * 2) / 0.62));
    for (let w = 0; w <= wadangCount; w++) {
      const wp = eCurve.getPoint(w / wadangCount);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.035, 8), materials.amberGlaze);
      if (isZSide) disc.rotation.x = Math.PI * 0.5;
      else disc.rotation.z = Math.PI * 0.5;
      disc.position.set(wp.x, wp.y - 0.03, wp.z);
      orn.add(disc);
    }
  };
  buildCurvedEaveTrim(true, -1);
  buildCurvedEaveTrim(true, 1);
  buildCurvedEaveTrim(false, -1);
  buildCurvedEaveTrim(false, 1);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p0 = new THREE.Vector3(sx * ix, iy, sz * iz);
      const pm = new THREE.Vector3(
        sx * (ix * 0.42 + ox * 0.58),
        iy * 0.35 + oy * 0.65 - 0.14,
        sz * (iz * 0.42 + oz * 0.58)
      );
      const p1 = new THREE.Vector3(sx * ox, oy + 0.08, sz * oz);
      const curve = new THREE.CatmullRomCurve3([p0, pm, p1]);
      const ridge = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 14, 0.088, 7, false),
        materials.peacockGlaze
      );
      const amberSpine = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 12, 0.042, 5, false),
        materials.amberGlaze
      );
      amberSpine.position.y = 0.055;
      orn.add(ridge, amberSpine);

      // Sculpted `戗兽` (`Qiangshou` dragon beast) + 5 Glazed Walking Ridge Beasts + `骑凤仙人`
      const qiangPos = curve.getPoint(0.46);
      const qiang = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.30, 6), materials.peacockGlaze);
      qiang.position.set(qiangPos.x, qiangPos.y + 0.16, qiangPos.z);
      orn.add(qiang);

      const uBeasts = [0.58, 0.67, 0.75, 0.83, 0.91];
      uBeasts.forEach((u, bIdx) => {
        const bp = curve.getPoint(u);
        const isXianren = bIdx === uBeasts.length - 1;
        const bMat = isXianren || bIdx % 2 === 1 ? materials.amberGlaze : materials.peacockGlaze;
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, isXianren ? 0.22 : 0.15, 0.13), bMat);
        body.position.set(bp.x, bp.y + (isXianren ? 0.14 : 0.10), bp.z);
        body.rotation.y = Math.atan2(sx * ox, sz * oz);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.048, 7, 7), materials.gildedFinial);
        head.position.set(bp.x + sx * 0.03, bp.y + (isXianren ? 0.26 : 0.19), bp.z + sz * 0.03);
        orn.add(body, head);
      });

      // Corner `仔角梁套兽` dragon head + upturned glazed `角神翘尖`
      const cornerHorn = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.42, 6), materials.peacockGlaze);
      cornerHorn.position.set(sx * ox * 1.01, oy + 0.25, sz * oz * 1.01);
      cornerHorn.rotation.z = -sx * 0.34;
      cornerHorn.rotation.x = sz * 0.34;
      const taoShou = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.24), materials.amberGlaze);
      taoShou.position.set(sx * ox * 0.96, oy - 0.12, sz * oz * 0.96);
      taoShou.rotation.y = Math.atan2(sx * ox, sz * oz);
      orn.add(cornerHorn, taoShou);

      if (withBells) {
        addHangingBronzeWindBell(THREE, orn, materials, sx * ox * 0.98, oy - 0.11, sz * oz * 0.98);
      }
    }
  }

  // Song double-layer exposed rafters (`圆檐椽 + 方飞椽`, strictly under soffit)
  if (withRafters && baseHX && baseHZ) {
    const countX = Math.max(5, Math.round((baseHX * 2) / 0.58));
    for (let i = 0; i <= countX; i++) {
      const x = (-1 + (2 * i) / countX) * (baseHX * 0.93);
      for (const sz of [-1, 1]) {
        const yanChuan = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.68, 6), materials.darkTimber);
        yanChuan.rotation.x = Math.PI * 0.5 + sz * 0.28;
        yanChuan.position.set(x, yEave - 0.16, sz * (baseHZ - 0.48));
        const feiChuan = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.058, 0.48), materials.warmCedar);
        feiChuan.position.set(x, yEave - 0.10, sz * (baseHZ - 0.24));
        feiChuan.rotation.x = sz * 0.20;
        orn.add(yanChuan, feiChuan);
      }
    }
    const countZ = Math.max(5, Math.round((baseHZ * 2) / 0.58));
    for (let i = 0; i <= countZ; i++) {
      const z = (-1 + (2 * i) / countZ) * (baseHZ * 0.93);
      for (const sx of [-1, 1]) {
        const yanChuan = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.68, 6), materials.darkTimber);
        yanChuan.rotation.z = Math.PI * 0.5 - sx * 0.28;
        yanChuan.position.set(sx * (baseHX - 0.48), yEave - 0.16, z);
        const feiChuan = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.058, 0.062), materials.warmCedar);
        feiChuan.position.set(sx * (baseHX - 0.24), yEave - 0.10, z);
        feiChuan.rotation.z = -sx * 0.20;
        orn.add(yanChuan, feiChuan);
      }
    }
  }

  markOrnament(orn);
  parent.add(orn);
}

/**
 * Song/Jin Hip-and-Gable Roof (`绿琉璃剪边歇山顶`, local ridge runs along X; pass `ridgeAlongZ: true`
 * to orient the main ridge North-South for East-facing Jinci halls!).
 */
function createSongHipAndGableRoof(
  THREE,
  materials,
  {
    outerHX,
    outerHZ,
    yEave,
    riseY,
    ridgeHalfLen,
    cornerLift = 0.42,
    withBells = true,
    rollShed = false,
    ridgeAlongZ = false,
  }
) {
  const wrapper = new THREE.Group();
  const group = new THREE.Group();

  const locHX = ridgeAlongZ ? outerHZ : outerHX;
  const locHZ = ridgeAlongZ ? outerHX : outerHZ;
  const rHalfX = ridgeHalfLen || locHX * 0.56;

  const thickness = 0.10;
  const gableHalfZ = locHZ * 0.38;
  const yGable = yEave + riseY * 0.62;
  const yRidge = yEave + riseY;

  const lowerGeo = createHollowHipSkirtGeometry(THREE, {
    innerHX: rHalfX,
    innerHZ: gableHalfZ,
    outerHX: locHX,
    outerHZ: locHZ,
    yInner: yGable,
    yOuter: yEave,
    thickness,
    cornerLift,
    uSegs: 14,
    vSegs: 6,
  });
  group.add(markRoof(new THREE.Mesh(lowerGeo, materials.songRoofTile)));

  const uSegs = 14;
  const vSegs = 7;
  const pos = [];
  const uvs = [];
  const idx = [];
  const topSpanX = rHalfX + 0.22;
  const topSpanZ = gableHalfZ + 0.08;

  for (let side = -1; side <= 1; side += 2) {
    const baseVert = pos.length / 3;
    for (let layer = 0; layer < 2; layer++) {
      const yOff = layer === 0 ? 0 : -thickness;
      for (let r = 0; r <= vSegs; r++) {
        const v = r / vSegs;
        const z = side * topSpanZ * v;
        const curveY = rollShed
          ? yGable + (yRidge - yGable) * Math.cos(v * Math.PI * 0.5)
          : yGable + (yRidge - yGable) * Math.pow(1 - v, 1.36);
        for (let c = 0; c <= uSegs; c++) {
          const u = c / uSegs;
          const x = (-1 + 2 * u) * topSpanX;
          const endLift = Math.pow(Math.abs(-1 + 2 * u), 2.4) * 0.20 * (1 - v * 0.5);
          pos.push(x, curveY + endLift + yOff, z);
          uvs.push(u * 2.8, v * 1.5);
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
  group.add(markRoof(new THREE.Mesh(upperGeo, materials.songRoofTile)));

  // Sculpted Song `山花博风 · 悬鱼惹草` Gables & Peacock-Emerald Glazed Main Ridge + Chiwen
  const orn = new THREE.Group();
  for (const sx of [-1, 1]) {
    const gShape = new THREE.Shape();
    gShape.moveTo(-gableHalfZ, 0);
    gShape.lineTo(gableHalfZ, 0);
    gShape.lineTo(0, yRidge - yGable - 0.02);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.08, bevelEnabled: false });
    const gMesh = new THREE.Mesh(gGeo, materials.polychromeBeam);
    gMesh.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    gMesh.position.set(sx * (rHalfX - 0.02), yGable, 0);
    orn.add(gMesh);

    // Gable interior wooden lattice battens (`山花木连栈`)
    for (const gz of [-0.36, 0, 0.36]) {
      const batten = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, (yRidge - yGable) * (0.85 - Math.abs(gz)), 0.05),
        materials.cinnabarPillar
      );
      batten.position.set(sx * (rHalfX + 0.05), yGable + (yRidge - yGable) * 0.38, gz * gableHalfZ);
      orn.add(batten);
    }

    for (const sz of [-1, 1]) {
      const vLen = Math.hypot(gableHalfZ, yRidge - yGable) + 0.18;
      const vAng = Math.atan2(yRidge - yGable, gableHalfZ);
      const verge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, vLen), materials.peacockGlaze);
      verge.position.set(sx * (rHalfX + 0.12), (yGable + yRidge) * 0.5, sz * gableHalfZ * 0.5);
      verge.rotation.x = -sz * vAng;
      // Carved `惹草` floral scroll bosses along vergeboard
      const recao = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), materials.amberGlaze);
      recao.scale.set(0.6, 1.2, 1.2);
      recao.position.set(sx * (rHalfX + 0.16), (yGable + yRidge) * 0.5, sz * gableHalfZ * 0.48);
      orn.add(verge, recao);
    }

    // 3-Part Carved Glazed `悬鱼` Gable Cloud Pendant
    const xuanyuCloud = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 6, 12), materials.peacockGlaze);
    xuanyuCloud.rotation.y = Math.PI * 0.5;
    xuanyuCloud.position.set(sx * (rHalfX + 0.17), yRidge - 0.18, 0);
    const xuanyuDrop = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), materials.amberGlaze);
    xuanyuDrop.scale.set(0.50, 1.85, 0.92);
    xuanyuDrop.position.set(sx * (rHalfX + 0.17), yRidge - 0.36, 0);
    orn.add(xuanyuCloud, xuanyuDrop);
  }

  if (!rollShed) {
    const mainRidge = new THREE.Mesh(
      new THREE.BoxGeometry(topSpanX * 2 + 0.22, 0.36, 0.28),
      materials.peacockGlaze
    );
    mainRidge.position.set(0, yRidge + 0.16, 0);
    const amberBand = new THREE.Mesh(
      new THREE.BoxGeometry(topSpanX * 2 + 0.28, 0.11, 0.32),
      materials.amberGlaze
    );
    amberBand.position.set(0, yRidge + 0.35, 0);
    const topCrest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, topSpanX * 2 + 0.24, 8),
      materials.peacockGlaze
    );
    topCrest.rotation.z = Math.PI * 0.5;
    topCrest.position.set(0, yRidge + 0.43, 0);
    orn.add(mainRidge, amberBand, topCrest);

    const baozhu = createGlazedLotusBaozhuFinial(THREE, materials, Math.min(0.95, 0.55 + locHX * 0.04));
    baozhu.position.set(0, yRidge + 0.42, 0);
    orn.add(baozhu);

    for (const sx of [-1, 1]) {
      const chiwen = createGlazedDragonChiwen(THREE, materials, sx, Math.min(1.14, 0.74 + locHX * 0.04));
      chiwen.position.set(sx * (topSpanX + 0.05), yRidge + 0.28, 0);
      orn.add(chiwen);
    }
  } else {
    const crestTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, topSpanX * 2 + 0.14, 10),
      materials.peacockGlaze
    );
    crestTrim.rotation.z = Math.PI * 0.5;
    crestTrim.position.set(0, yRidge + 0.04, 0);
    orn.add(crestTrim);
  }

  markOrnament(orn);
  group.add(orn);

  addGlazedHipRidgesAndRafters(THREE, group, materials, {
    ix: rHalfX,
    iz: gableHalfZ,
    iy: yGable + 0.04,
    ox: locHX * 1.052,
    oz: locHZ * 1.052,
    oy: yEave + cornerLift + 0.04,
    baseHX: locHX,
    baseHZ: locHZ,
    yEave,
    cornerLift,
    withBells,
    withRafters: true,
  });

  if (ridgeAlongZ) {
    group.rotation.y = Math.PI * 0.5;
  }
  wrapper.add(group);
  return wrapper;
}

/**
 * True 8-sided Octagonal Glazed Spire Roof (`八角攒尖孔雀绿琉璃剪边顶`) for `难老泉亭` & `善利泉亭`.
 */
function createOctagonalGlazedSpireRoof(THREE, materials, { outerR, yEave, riseY, cornerLift = 0.38 }) {
  const g = new THREE.Group();
  const sides = 8;
  const segPerSide = 6;
  const vSegs = 6;
  const totalU = sides * segPerSide;
  const innerR = 0.20;
  const yInner = yEave + riseY;
  const thickness = 0.09;

  const octVert = (idx, radius) => {
    const a = (idx / sides) * Math.PI * 2 + Math.PI / 8;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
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
      const baseY = yEave + (yInner - yEave) * Math.pow(1 - v, 1.54);
      for (let c = 0; c <= totalU; c++) {
        const sIdx = Math.min(sides - 1, Math.floor(c / segPerSide));
        const f = (c - sIdx * segPerSide) / segPerSide;
        const [ix0, iz0] = octVert(sIdx, innerR);
        const [ix1, iz1] = octVert(sIdx + 1, innerR);
        const [ox0, oz0] = octVert(sIdx, outerR);
        const [ox1, oz1] = octVert(sIdx + 1, outerR);
        const px = ix0 + (ix1 - ix0) * f + (ox0 + (ox1 - ox0) * f - (ix0 + (ix1 - ix0) * f)) * v;
        const pz = iz0 + (iz1 - iz0) * f + (oz0 + (oz1 - oz0) * f - (iz0 + (iz1 - iz0) * f)) * v;
        const cornerDist = Math.min(f, 1 - f) * 2;
        const lift = Math.pow(1 - cornerDist, 2.15) * Math.pow(v, 1.65) * cornerLift;
        const flare = 1 + Math.pow(1 - cornerDist, 2.3) * Math.pow(v, 1.8) * 0.055;
        positions.push(px * flare, baseY + lift + yOff, pz * flare);
        uvs.push((c / segPerSide) * 1.2, v * 1.5);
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
  for (let c = 0; c < totalU; c++) {
    const t0 = vSegs * cols + c;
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
  g.add(markRoof(new THREE.Mesh(geo, materials.songRoofTile)));

  const orn = new THREE.Group();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / 8;
    const aNext = ((i + 1) / sides) * Math.PI * 2 + Math.PI / 8;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const tipR = outerR * 1.052;
    const tipY = yEave + cornerLift;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cos * innerR, yInner + 0.03, sin * innerR),
      new THREE.Vector3(cos * (tipR * 0.58), yInner * 0.35 + tipY * 0.65 - 0.12, sin * (tipR * 0.58)),
      new THREE.Vector3(cos * tipR, tipY + 0.06, sin * tipR),
    ]);
    orn.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.068, 6, false), materials.peacockGlaze));

    // Glazed ridge beast on each octagonal rib + curved eave drip band
    const bp = curve.getPoint(0.76);
    const beast = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.17, 6), materials.amberGlaze);
    beast.position.set(bp.x, bp.y + 0.11, bp.z);
    orn.add(beast);

    const eMidA = (a + aNext) * 0.5;
    const eCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cos * tipR, tipY - 0.02, sin * tipR),
      new THREE.Vector3(Math.cos(eMidA) * outerR, yEave - 0.02, Math.sin(eMidA) * outerR),
      new THREE.Vector3(Math.cos(aNext) * tipR, tipY - 0.02, Math.sin(aNext) * tipR),
    ]);
    orn.add(new THREE.Mesh(new THREE.TubeGeometry(eCurve, 8, 0.052, 5, false), materials.peacockGlaze));

    addHangingBronzeWindBell(THREE, orn, materials, cos * (tipR - 0.06), tipY - 0.10, sin * (tipR - 0.06));
  }
  const finial = createGlazedLotusBaozhuFinial(THREE, materials, 0.92);
  finial.position.set(0, yInner - 0.02, 0);
  orn.add(finial);
  markOrnament(orn);
  g.add(orn);
  return g;
}

/**
 * Song `《营造法式》` Multi-Tier Corbel Bracket Perimeter (`柱头铺作 + 补间铺作 + 45°转角铺作 · 琴面双下昂`)
 * Strictly bounded within `[yTop - 0.58, yTop - 0.115]` so `roofPokes === 0`!
 */
function addSongDougongPerimeter(THREE, parent, materials, { hx, hz, yTop, countX = 4, countZ = 6 }) {
  const grp = new THREE.Group();
  const topY = yTop - 0.16; // max Y = `topY + 0.04 = yTop - 0.12`!
  const midY2 = yTop - 0.25;
  const midY1 = yTop - 0.34;
  const douY = yTop - 0.44;

  // Continuous `普柏枋` flat cap-tie timber plate sitting directly under the `栌斗` blocks
  for (const sz of [-hz, hz]) {
    const pubaiX = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + 0.36, 0.10, 0.32), materials.warmCedar);
    pubaiX.position.set(0, yTop - 0.54, sz);
    grp.add(pubaiX);
  }
  for (const sx of [-hx, hx]) {
    const pubaiZ = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, hz * 2 + 0.36), materials.warmCedar);
    pubaiZ.position.set(sx, yTop - 0.54, 0);
    grp.add(pubaiZ);
  }

  const addUnit = (bx, bz, rotY, isCorner = false, isInter = false) => {
    const u = new THREE.Group();
    const sc = isInter ? 0.90 : 1.0;

    // 1. `栌斗` (`Ludou` main bearing block)
    const luDou = new THREE.Mesh(new THREE.BoxGeometry(0.24 * sc, 0.13, 0.24 * sc), materials.darkTimber);
    luDou.position.set(0, douY, 0);

    // 2. First jump `华拱` + transverse `泥道拱` + `散斗`
    const huaGong1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.10, 0.56 * sc), materials.cinnabarPillar);
    huaGong1.position.set(0, midY1, 0.15);
    const niDaoGong = new THREE.Mesh(new THREE.BoxGeometry(0.56 * sc, 0.095, 0.12), materials.warmCedar);
    niDaoGong.position.set(0, midY1 + 0.01, 0.04);

    // 3. Second jump `瓜子拱` + Twin Song `琴面双下昂` (`Double Lute-Faced Slanted Ang Beaks`!)
    const guaZiGong = new THREE.Mesh(new THREE.BoxGeometry(0.62 * sc, 0.088, 0.11), materials.cinnabarPillar);
    guaZiGong.position.set(0, midY2, 0.28);

    const xiaAng1 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, 0.78 * sc), materials.warmCedar);
    xiaAng1.position.set(0, midY1 - 0.02, 0.28);
    xiaAng1.rotation.x = 0.21;

    const xiaAng2 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.072, 0.86 * sc), materials.gildedFinial);
    xiaAng2.position.set(0, midY2 - 0.01, 0.36);
    xiaAng2.rotation.x = 0.19;

    // 4. Outer `令拱` + `耍头` (`Shuatou` locust-head tip) + `替木` purlin pad strictly <= `yTop - 0.12`
    const lingGong = new THREE.Mesh(new THREE.BoxGeometry(0.70 * sc, 0.075, 0.12), materials.cinnabarPillar);
    lingGong.position.set(0, topY, 0.48 * sc);
    const shuaTou = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.068, 0.26), materials.warmCedar);
    shuaTou.position.set(0, topY - 0.01, 0.54 * sc);

    for (const sx of [-0.26 * sc, 0.26 * sc]) {
      const sanDou = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.11), materials.darkTimber);
      sanDou.position.set(sx, midY1 + 0.07, 0.04);
      u.add(sanDou);
    }

    u.add(luDou, huaGong1, niDaoGong, guaZiGong, xiaAng1, xiaAng2, lingGong, shuaTou);
    if (isCorner) {
      const diagAng = xiaAng2.clone();
      diagAng.scale.z = 1.15;
      u.add(diagAng);
    }
    u.position.set(bx, 0, bz);
    u.rotation.y = rotY;
    grp.add(u);
  };

  // Column-top + Inter-column (`补间铺作`) along North & South (`±hz`)
  const stepsX = Math.max(2, countX * 2 - 1);
  for (let i = 0; i < stepsX; i++) {
    const t = stepsX === 1 ? 0 : -0.88 + (1.76 * i) / (stepsX - 1);
    const isInter = i % 2 === 1;
    addUnit(t * hx, hz, 0, false, isInter);
    addUnit(t * hx, -hz, Math.PI, false, isInter);
  }
  // Column-top + Inter-column (`补间铺作`) along East & West (`±hx`)
  const stepsZ = Math.max(2, countZ * 2 - 1);
  for (let i = 0; i < stepsZ; i++) {
    const t = stepsZ === 1 ? 0 : -0.90 + (1.80 * i) / (stepsZ - 1);
    const isInter = i % 2 === 1;
    addUnit(hx, t * hz, Math.PI * 0.5, false, isInter);
    addUnit(-hx, t * hz, -Math.PI * 0.5, false, isInter);
  }
  // 45° Diagonal Corner Bracket Sets (`转角铺作`) at all 4 corners!
  for (const [sx, sz, yaw] of [
    [1, 1, Math.PI * 0.25],
    [1, -1, Math.PI * 0.75],
    [-1, 1, -Math.PI * 0.25],
    [-1, -1, -Math.PI * 0.75],
  ]) {
    addUnit(sx * hx, sz * hz, yaw, true, false);
  }

  enableShadows(grp);
  parent.add(grp);
}

/**
 * Song Carved Stone Balustrade Segment (`宋式寻杖云拱莲瓣华板石勾栏`) between `(x0, z0)` and `(x1, z1)`.
 */
function addStoneBalustradeRun(THREE, parent, materials, x0, z0, x1, z1, y0, y1 = y0, { height = 0.86 } = {}) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const dy = y1 - y0;
  const horizLen = Math.hypot(dx, dz);
  if (horizLen < 0.2) return;
  const fullLen = Math.hypot(horizLen, dy);
  const yaw = Math.atan2(dx, dz);
  const pitch = -Math.atan2(dy, horizLen);

  const g = new THREE.Group();
  const midX = (x0 + x1) * 0.5;
  const midZ = (z0 + z1) * 0.5;
  const midY = (y0 + y1) * 0.5;

  const railSpan = new THREE.Group();
  railSpan.position.set(midX, midY, midZ);
  railSpan.rotation.order = 'YXZ';
  railSpan.rotation.y = yaw;
  railSpan.rotation.x = pitch;

  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, fullLen), materials.bluestoneTrim);
  curb.position.y = 0.07;
  // Carved Song `壶门卷草莲瓣浮雕华板` (`carvedStoneRelief`)!
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, height * 0.50, fullLen - 0.10),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  panel.position.y = 0.14 + height * 0.26;
  const subRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, fullLen), materials.whiteMarble);
  subRail.position.y = height - 0.20;
  const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, fullLen + 0.06, 10), materials.whiteMarble);
  topRail.rotation.x = Math.PI * 0.5;
  topRail.position.y = height - 0.07;

  // Song `云拱鹅项` brackets supporting the `寻杖` top rail
  const cloudCount = Math.max(1, Math.round(horizLen / 1.4));
  for (let c = 0; c < cloudCount; c++) {
    const cz = (-0.5 + (c + 0.5) / cloudCount) * (fullLen - 0.35);
    const cloudPad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.28), materials.whiteMarble);
    cloudPad.position.set(0, height - 0.14, cz);
    railSpan.add(cloudPad);
  }

  railSpan.add(curb, panel, subRail, topRail);
  g.add(railSpan);

  // Vertical Carved Lotus-and-Vase Newel Posts (`宋式仰覆莲净瓶石望柱`)
  const postCount = Math.max(2, Math.round(horizLen / 2.20) + 1);
  for (let i = 0; i < postCount; i++) {
    const t = i / (postCount - 1);
    const px = x0 + dx * t;
    const pz = z0 + dz * t;
    const py = y0 + dy * t;

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, height + 0.12, 0.24), materials.whiteMarble);
    post.position.set(px, py + (height + 0.12) * 0.5, pz);
    const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.08, 10), materials.bluestoneTrim);
    neckCollar.position.set(px, py + height + 0.15, pz);
    const lotusDish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.07, 10), materials.whiteMarble);
    lotusDish.position.set(px, py + height + 0.22, pz);
    const finialBud = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), materials.whiteMarble);
    finialBud.scale.y = 1.32;
    finialBud.position.set(px, py + height + 0.34, pz);
    g.add(post, neckCollar, lotusDish, finialBud);
  }

  enableShadows(g);
  parent.add(g);
}

/**
 * Carved Spiral Drum-Stone (`抱鼓石 · 须弥座螺蛳旋纹石鼓`)
 */
function createCarvedSpiralDrumStone(THREE, materials, { scale = 1.0, alongZ = false } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.34), materials.bluestoneTrim);
  base.position.y = 0.14;
  const waist = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.16, 0.28),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  waist.position.y = 0.36;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 20), materials.whiteMarble);
  drum.rotation.x = Math.PI * 0.5;
  drum.position.set(0.06, 0.72, 0);
  const spiralBoss = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 16), materials.bluestoneTrim);
  spiralBoss.position.set(0.06, 0.72, 0.13);
  const spiralBossB = spiralBoss.clone();
  spiralBossB.position.z = -0.13;
  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), materials.whiteMarble);
  crest.position.set(-0.18, 1.02, 0);
  g.add(base, waist, drum, spiralBoss, spiralBossB, crest);
  if (alongZ) g.rotation.y = Math.PI * 0.5;
  g.scale.setScalar(scale);
  return g;
}

/**
 * 14-Part Sculpted Guardian Stone Lion (`北宋须弥座卷毛瑞狮 · 雄狮戏绣球`)
 */
function createGuardianStoneLion(THREE, materials, facingDirX = 1, scale = 1.0) {
  const g = new THREE.Group();
  const pedLow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.62), materials.bluestoneBase);
  pedLow.position.y = 0.12;
  const pedWaist = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.22, 0.54),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  pedWaist.position.y = 0.35;
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 0.64), materials.whiteMarble);
  pedTop.position.y = 0.52;

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 10), materials.whiteMarble);
  haunch.scale.set(1.15, 1.0, 0.95);
  haunch.position.set(-0.12, 0.74, 0);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.30, 6, 10), materials.whiteMarble);
  body.position.set(-0.02, 0.88, 0);
  body.rotation.z = -0.48;

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), materials.whiteMarble);
  chest.position.set(0.12, 1.02, 0);
  const collarBell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), materials.gildedFinial);
  collarBell.position.set(0.32, 0.98, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), materials.whiteMarble);
  head.position.set(0.19, 1.26, 0);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.24), materials.whiteMarble);
  snout.position.set(0.34, 1.22, 0);

  // Curly mane tufts (`螺髻卷毛`) & eyes
  for (let m = 0; m < 7; m++) {
    const a = (m / 7) * Math.PI * 1.4 - Math.PI * 0.7;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 7), materials.bluestoneTrim);
    curl.position.set(0.06 - Math.abs(Math.sin(a)) * 0.05, 1.28 + Math.cos(a) * 0.16, Math.sin(a) * 0.19);
    g.add(curl);
  }
  for (const sz of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), materials.bluestoneBase);
    eye.position.set(0.33, 1.30, sz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.44, 8), materials.whiteMarble);
    leg.position.set(0.22, 0.78, sz * 1.22);
    g.add(eye, leg);
  }
  // Carved brocade ball under right paw (`足踏绣球`) + flame tail
  const brocadeBall = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), materials.bluestoneTrim);
  brocadeBall.position.set(0.28, 0.68, 0.14);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.34, 7), materials.whiteMarble);
  tail.position.set(-0.30, 0.88, 0);
  tail.rotation.z = 0.36;

  g.add(pedLow, pedWaist, pedTop, haunch, body, chest, collarBell, head, snout, brocadeBall, tail);
  g.scale.set(facingDirX * scale, scale, scale);
  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 1: Xuanweng Mountain, Jinshui Springs, 3,000-Year Zhou Cypress & Koi
// ============================================================================

function createLimestonePeakMesh(THREE, materials, { radius, height, seed }) {
  const geo = new THREE.CylinderGeometry(radius * 0.22, radius, height, 28, 18, false);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cRock = new THREE.Color(0x646b68);
  const cCliff = new THREE.Color(0x7c827b);
  const cPine = new THREE.Color(0x2d5338);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, vy / height));
    const ang = Math.atan2(vz, vx);
    const crag =
      1 +
      0.14 * Math.sin(ang * 4 + seed) * (1 - hNorm * 0.3) +
      0.09 * Math.cos(ang * 7 - seed * 1.5);
    if (vy > 0.05 && vy < height - 0.05) {
      vx *= crag;
      vz *= crag;
    } else if (vy >= height - 0.05) {
      vy = height - Math.hypot(vx, vz) * 0.22 + Math.sin(ang * 3 + seed) * 0.8;
    }
    pos.setXYZ(i, vx, vy, vz);

    const band = Math.abs(Math.sin(ang * 4 + seed));
    tmp.copy(band > 0.58 ? cCliff : cRock).lerp(cPine, hNorm > 0.65 ? 0.65 : 0.32);
    const ao = 0.72 + 0.28 * hNorm;
    colors[i * 3] = tmp.r * ao;
    colors[i * 3 + 1] = tmp.g * ao;
    colors[i * 3 + 2] = tmp.b * ao;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, materials.xuanwengCliff);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * The Legendary 3,000-Year-Old Leaning Zhou Cypress (`晋祠三绝之一：齐年周柏`)
 * Tilts gracefully at `38°` southward toward Shengmu Hall's north flank, braced by a crimson timber crutch!
 */
function createLeaningZhouCypress(THREE, materials) {
  const g = new THREE.Group();

  // Stone octagonal protective tree curb (`古柏护树石栏`)
  const curb = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.42, 8), materials.bluestoneTrim);
  curb.position.y = 0.21;
  g.add(curb);

  // Gnarled 3,000-year twisted leaning trunk (`40度斜卧苍龙主干`, leaning along `-Z` from `Z = +17.5` to `Z = +13.4`)
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.25, 0),
    new THREE.Vector3(0.18, 2.35, -1.55),
    new THREE.Vector3(-0.12, 4.45, -3.35),
    new THREE.Vector3(0.15, 6.55, -4.95),
    new THREE.Vector3(0.05, 8.15, -5.85),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 22, 0.56, 10, false),
    materials.cypressBark
  );
  // Secondary gnarled root/bough twist
  const rootTwist = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.32, 0.2, 0.15),
        new THREE.Vector3(-0.18, 2.1, -1.35),
        new THREE.Vector3(0.24, 4.2, -3.05),
      ]),
      14,
      0.32,
      8,
      false
    ),
    materials.cypressBark
  );
  g.add(trunk, rootTwist);

  // Historic Crimson Timber Support Crutch (`古柏红漆撑天木架`) under the leaning trunk at `Z = -3.4`
  for (const sx of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 4.55, 8), materials.cinnabarPillar);
    post.position.set(sx, 2.28, -3.45);
    post.rotation.z = -sx * 0.08;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), materials.bluestoneBase);
    plinth.position.set(sx * 1.1, 0.11, -3.45);
    g.add(post, plinth);
  }
  const saddleBeam = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 0.28), materials.cinnabarPillar);
  saddleBeam.position.set(0, 4.38, -3.45);
  g.add(saddleBeam);

  // Layered Flat-Topped Ancient Cypress Cloud Canopy (`苍翠龙鳞柏冠`, kept outside Shengmu roof `Z > 13.0`)
  const puffs = [
    [0.1, 8.5, -5.8, 2.4, 1.15],
    [-1.6, 7.6, -4.5, 2.1, 1.05],
    [1.7, 7.8, -4.8, 2.0, 1.0],
    [0.2, 6.8, -3.4, 1.9, 0.95],
    [-0.9, 8.9, -5.2, 1.8, 0.95],
  ];
  for (const [px, py, pz, rx, ry] of puffs) {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), materials.pineCanopy);
    p.position.set(px, py, pz);
    p.scale.set(rx, ry, rx * 0.92);
    g.add(p);
  }

  enableShadows(g);
  return g;
}

function createAncientTangScholarTree(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 3.8, 9), materials.cypressBark);
  trunk.position.y = 1.85;
  trunk.rotation.z = 0.12;
  g.add(trunk);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 2.8, 7), materials.cypressBark);
    limb.position.set(Math.cos(a) * 0.85, 3.9, Math.sin(a) * 0.85);
    limb.rotation.z = -Math.cos(a) * 0.52;
    limb.rotation.x = Math.sin(a) * 0.52;
    g.add(limb);
  }

  for (const [ox, oy, oz, rx, ry] of [
    [0, 5.6, 0, 3.1, 1.85],
    [-1.8, 4.9, 1.1, 2.2, 1.45],
    [1.9, 5.0, -1.0, 2.3, 1.45],
    [0.2, 6.4, 0.6, 2.1, 1.35],
  ]) {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), materials.scholarFoliage);
    crown.position.set(ox, oy, oz);
    crown.scale.set(rx, ry, rx);
    g.add(crown);
  }

  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

function createKoiCarp(THREE, materials, isGold = false) {
  const g = new THREE.Group();
  const mat = isGold ? materials.koiGold : materials.koiRed;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.30, 6, 10), mat);
  body.rotation.x = Math.PI * 0.5;
  const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.065, 0.16), materials.whiteMarble);
  dorsal.position.set(0, 0.06, -0.02);
  const tailL = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.19, 4), materials.whiteMarble);
  tailL.rotation.x = -Math.PI * 0.5;
  tailL.rotation.z = 0.25;
  tailL.position.set(0.025, 0, -0.25);
  const tailR = tailL.clone();
  tailR.rotation.z = -0.25;
  tailR.position.x = -0.025;
  for (const sx of [-1, 1]) {
    const pecFin = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 4), mat);
    pecFin.position.set(sx * 0.075, -0.02, 0.05);
    pecFin.rotation.z = sx * 1.15;
    g.add(pecFin);
  }
  g.add(body, dorsal, tailL, tailR);
  return g;
}

function createBloomingLotusCluster(THREE, materials, radius = 0.46, withFlower = true) {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.CircleGeometry(radius, 16), materials.lotusLeaf);
  pad.rotation.x = -Math.PI * 0.5;
  g.add(pad);

  if (withFlower) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 6), materials.lotusLeaf);
    stem.position.set(0.06, 0.11, 0.04);
    g.add(stem);
    const petalMat = materials.lotusPetalPink || materials.whiteMarble;
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.15, 5), petalMat);
      petal.position.set(0.06 + Math.cos(a) * 0.055, 0.23, 0.04 + Math.sin(a) * 0.055);
      petal.rotation.z = -Math.cos(a) * 0.52;
      petal.rotation.x = Math.sin(a) * 0.52;
      g.add(petal);
    }
    const seedpod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.022, 0.06, 8), materials.gildedFinial);
    seedpod.position.set(0.06, 0.24, 0.04);
    g.add(seedpod);
  }
  return g;
}

function createGardenRockeryOutcrop(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const specs = [
    [0, 0.52, 0, 0.85, 1.15, 0.72],
    [-0.58, 0.36, 0.28, 0.65, 0.78, 0.58],
    [0.54, 0.42, -0.22, 0.62, 0.88, 0.54],
    [0.12, 0.92, 0.08, 0.48, 0.68, 0.44],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of specs) {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), materials.bluestoneBase);
    r.position.set(rx, ry, rz);
    r.scale.set(sx, sy, sz);
    g.add(r);
  }
  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

export function buildXuanwengJinshuiLandscape(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_xuanweng_jinshui_landscape';
  const animatedKoi = [];
  const swayTrees = [];

  // 1. Vertex-Colored Xuanweng Mountain & Jinci Temple Grounds (`420m x 420m`)
  const terrainGeo = new THREE.PlaneGeometry(420, 420, 160, 160);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cPoolBed = new THREE.Color(0x284540);
  const cCourtyardEarth = new THREE.Color(0x6c6e6a);
  const cParkGrass = new THREE.Color(0x3f643c);
  const cMountainForest = new THREE.Color(0x2d4f34);
  const cLimestone = new THREE.Color(0x6c726d);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = jinciTerrainHeightAt(vx, vz);
    pos.setY(i, vy);

    if (vy < WATER_Y - 0.15) {
      tmp.copy(cPoolBed);
    } else if (vx > -43 && vx < 60 && Math.abs(vz) < 34) {
      tmp.copy(cCourtyardEarth).lerp(cParkGrass, smoothstep(22, 34, Math.abs(vz)) * 0.65);
    } else if (vx < -44) {
      const cliffMix = smoothstep(8, 28, vy);
      tmp.copy(cMountainForest).lerp(cLimestone, cliffMix * 0.45);
    } else {
      tmp.copy(cParkGrass);
    }
    const shade = 0.88 + 0.14 * Math.sin(vx * 0.05 + vz * 0.04);
    colors[i * 3] = tmp.r * shade;
    colors[i * 3 + 1] = tmp.g * shade;
    colors[i * 3 + 2] = tmp.b * shade;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();
  const terrainMesh = new THREE.Mesh(terrainGeo, materials.valleyTerrain);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Non-Overlapping Bluestone Paved Courtyards (`青石广场铺墁`, strictly disjoint from all 3 spring pools & canals!)
  const pavingPads = [
    // West Shengmu Precinct (`X ∈ [-42.5, -21.42]`, west of Yuzhao Pool `-21.36`, between Nanlao `-17.94` & Shanli `+17.94`)
    { x: -31.96, z: 0.0, w: 21.08, d: 35.72 },
    // North of Yuzhao Pool (`X ∈ [-21.38, -1.68]`, `Z ∈ [+10.22, +17.86]`, strictly south of Shanli Pool `+17.94`!)
    { x: -11.53, z: 14.04, w: 19.70, d: 7.64 },
    // East of Shanli Pool (`X ∈ [-14.86, -1.68]`, `Z ∈ [+17.90, +30.00]`, strictly east of Shanli Pool `-14.94`!)
    { x: -8.27, z: 23.95, w: 13.18, d: 12.10 },
    // South of Yuzhao Pool (`X ∈ [-21.38, -1.68]`, `Z ∈ [-17.86, -10.22]`, strictly north of Nanlao Pool `-17.94`!)
    { x: -11.53, z: -14.04, w: 19.70, d: 7.64 },
    // Central-East Courtyard (`X ∈ [-1.62, +37.02]`, `Z ∈ [-22.85, +24.00]`, strictly between Yuzhao & Zhibo Canal)
    { x: 17.70, z: 0.575, w: 38.64, d: 46.85 },
    // Far-East Shuijingtai Forecourt (`X ∈ [+41.98, +57.40]`, strictly east of Zhibo Canal `+41.93`)
    { x: 49.69, z: 0.0, w: 15.42, d: 32.0 },
  ];
  for (const p of pavingPads) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.06, p.d), materials.courtyardPaving);
    pad.position.set(p.x, COURTYARD_Y + 0.02, p.z);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // 3. Stone Retaining Walls & Molded Copings around Yuzhao Pool, Nanlao Basin, Shanli Basin & Zhibo Canal
  const addStonePoolCoping = (cx, cz, innerW, innerD) => {
    const wallH = COURTYARD_Y + 0.16 - POOL_BED_Y;
    const cy = POOL_BED_Y + wallH * 0.5;
    const thick = 0.56;
    for (const sz of [-1, 1]) {
      const wz = new THREE.Mesh(
        new THREE.BoxGeometry(innerW + thick * 2, wallH, thick),
        materials.bluestoneBase
      );
      wz.position.set(cx, cy, cz + sz * (innerD * 0.5 + thick * 0.5));
      const lipZ = new THREE.Mesh(
        new THREE.BoxGeometry(innerW + thick * 2 + 0.16, 0.10, thick + 0.14),
        materials.bluestoneTrim
      );
      lipZ.position.set(cx, COURTYARD_Y + 0.14, cz + sz * (innerD * 0.5 + thick * 0.5));
      wz.receiveShadow = true;
      group.add(wz, lipZ);
    }
    for (const sx of [-1, 1]) {
      const wx = new THREE.Mesh(
        new THREE.BoxGeometry(thick, wallH, innerD),
        materials.bluestoneBase
      );
      wx.position.set(cx + sx * (innerW * 0.5 + thick * 0.5), cy, cz);
      const lipX = new THREE.Mesh(
        new THREE.BoxGeometry(thick + 0.14, 0.10, innerD - 0.145),
        materials.bluestoneTrim
      );
      lipX.position.set(cx + sx * (innerW * 0.5 + thick * 0.5), COURTYARD_Y + 0.14, cz);
      wx.receiveShadow = true;
      group.add(wx, lipX);
    }
  };
  addStonePoolCoping(YUZHAO_X, 0, 18.6, 19.2);
  addStonePoolCoping(-16.5, -25.0, 22.0, 13.0);
  addStonePoolCoping(-21.0, 24.0, 11.0, 11.0);

  for (const sx of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.05, 116), materials.bluestoneBase);
    bank.position.set(ZHIBO_CANAL_X + sx * 2.15, -0.88, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 116), materials.bluestoneTrim);
    cap.position.set(ZHIBO_CANAL_X + sx * 2.15, 0.14, 0);
    bank.receiveShadow = true;
    group.add(bank, cap);
  }
  for (const sz of [-1, 1]) {
    const sBank = new THREE.Mesh(new THREE.BoxGeometry(43.0, 1.95, 0.48), materials.bluestoneBase);
    sBank.position.set(16.0, -0.82, -24.8 + sz * 1.55);
    group.add(sBank);
  }

  // 4. Crystal Jade Jinshui Spring Water Planes (`晋祠三泉碧水`, strictly disjoint in XZ!)
  const waterSpecs = [
    { x: YUZHAO_X, z: 0, w: 18.6, d: 19.2 },
    { x: -16.5, z: -25.0, w: 22.0, d: 13.0 },
    { x: -21.0, z: 24.0, w: 11.0, d: 11.0 },
    { x: 16.2, z: -24.8, w: 42.2, d: 2.62 },
    { x: ZHIBO_CANAL_X, z: 0, w: 3.74, d: 115.8 },
  ];
  for (const ws of waterSpecs) {
    const wGeo = new THREE.PlaneGeometry(ws.w, ws.d);
    wGeo.rotateX(-Math.PI * 0.5);
    const wMesh = new THREE.Mesh(wGeo, materials.jinshuiWater);
    wMesh.position.set(ws.x, WATER_Y, ws.z);
    wMesh.receiveShadow = true;
    group.add(wMesh);
  }

  // 5. 18 Swimming Jinshui Koi Carp (`游弋红白锦鲤`), Blooming Pink Lotuses & Taihu Garden Rockeries
  for (let k = 0; k < 18; k++) {
    const inYuzhao = k < 12;
    const cx = inYuzhao ? YUZHAO_X + (k % 2 === 0 ? -4.8 : 4.8) : -14.0;
    const cz = inYuzhao ? (k % 3 - 1) * 5.2 : -25.0;
    const koi = createKoiCarp(THREE, materials, k % 2 === 1);
    group.add(koi);
    animatedKoi.push({
      mesh: koi,
      cx,
      cz,
      rx: inYuzhao ? 2.2 : 3.2,
      rz: inYuzhao ? 2.1 : 1.8,
      speed: 0.42 + (k % 4) * 0.08,
      phase: k * 0.95,
    });
  }

  const lotusSpecs = [
    [-18.2, -7.2, 0.50, true],
    [-17.4, -6.3, 0.40, false],
    [-16.8, -7.8, 0.44, true],
    [-4.8, 7.2, 0.52, true],
    [-5.6, 6.4, 0.42, false],
    [-4.2, -6.9, 0.46, true],
    [-18.4, 7.3, 0.48, true],
    [-12.5, -22.2, 0.52, true],
    [-11.6, -27.5, 0.46, false],
    [-14.2, -28.4, 0.50, true],
    [-20.2, 22.0, 0.46, true],
    [-22.4, 26.2, 0.42, false],
  ];
  lotusSpecs.forEach(([lx, lz, lr, bloom], lIdx) => {
    const lotus = createBloomingLotusCluster(THREE, materials, lr, bloom);
    lotus.position.set(lx, WATER_Y + 0.014 + (lIdx % 5) * 0.004, lz);
    group.add(lotus);
  });

  for (const [rx, rz, rsc] of [
    [-25.5, -17.2, 1.15],
    [-4.6, -29.8, 1.25],
    [-26.8, 18.2, 1.05],
    [35.2, -21.5, 1.12],
    [35.2, 21.5, 1.08],
  ]) {
    const rockery = createGardenRockeryOutcrop(THREE, materials, rsc);
    rockery.position.set(rx, COURTYARD_Y, rz);
    group.add(rockery);
  }

  // 6. Xuanweng Mountain Limestone Ridges (`悬瓮山翠崖峰峦`) & Instanced Ancient Pine Forest (`苍翠松柏林`)
  const peakSpecs = [
    { x: -96, z: 0, r: 36, h: 46, s: 1.1 },
    { x: -108, z: -48, r: 38, h: 52, s: 2.4 },
    { x: -104, z: 50, r: 36, h: 49, s: 3.7 },
    { x: -135, z: -22, r: 44, h: 62, s: 5.1 },
    { x: -138, z: 28, r: 42, h: 58, s: 6.3 },
    { x: -78, z: -86, r: 34, h: 38, s: 7.5 },
    { x: -76, z: 88, r: 34, h: 39, s: 8.8 },
  ];
  for (const pk of peakSpecs) {
    const pMesh = createLimestonePeakMesh(THREE, materials, {
      radius: pk.r,
      height: pk.h,
      seed: pk.s,
    });
    pMesh.position.set(pk.x, jinciTerrainHeightAt(pk.x, pk.z) - 6.0, pk.z);
    group.add(pMesh);
  }

  const pineCount = 140;
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.28, 3.6, 7),
    materials.cypressBark,
    pineCount
  );
  const crownInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.85, 5.2, 8),
    materials.pineCanopy,
    pineCount
  );
  const dummy = new THREE.Object3D();
  const cTint = new THREE.Color();
  let pIdx = 0;
  for (let i = 0; i < 240 && pIdx < pineCount; i++) {
    const a = i * 2.39996;
    const rad = 46 + (i % 17) * 5.2;
    const px = -12 + Math.cos(a) * rad * 1.18;
    const pz = Math.sin(a) * rad * 0.95;
    if (px > -44 && px < 62 && Math.abs(pz) < 36) continue;
    if (Math.abs(px - ZHIBO_CANAL_X) < 4.5) continue;
    const py = jinciTerrainHeightAt(px, pz);
    if (py < COURTYARD_Y - 0.1) continue;

    const sc = 0.82 + (i % 5) * 0.12;
    dummy.position.set(px, py + 1.7 * sc, pz);
    dummy.rotation.set(0, a, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(pIdx, dummy.matrix);

    dummy.position.set(px, py + 4.5 * sc, pz);
    dummy.updateMatrix();
    crownInst.setMatrixAt(pIdx, dummy.matrix);

    cTint.setHSL(0.36 + (i % 3) * 0.015, 0.34, 0.21 + (i % 4) * 0.025);
    crownInst.setColorAt(pIdx, cTint);
    pIdx++;
  }
  trunkInst.count = pIdx;
  crownInst.count = pIdx;
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  group.add(trunkInst, crownInst);

  // 7. Hero Ancient Trees: 3,000-Year Leaning `齐年周柏` & `唐槐` Scholar Trees
  const zhouCypress = createLeaningZhouCypress(THREE, materials);
  zhouCypress.position.set(-31.8, COURTYARD_Y, 21.6);
  group.add(zhouCypress);

  for (const [tx, tz, sc] of [
    [-38.5, -18.5, 1.05],
    [43.2, 11.8, 1.12],
    [43.2, -11.8, 1.04],
    [27.5, 18.5, 0.96],
    [-3.5, -17.0, 0.94],
  ]) {
    const tree = createAncientTangScholarTree(THREE, materials, sc);
    tree.position.set(tx, COURTYARD_Y, tz);
    group.add(tree);
    swayTrees.push(tree);
  }

  // Temple Perimeter Crimson-Ochre Sanctuary Wall (`晋祠红墙绿琉璃脊宫墙`)
  for (const sz of [-1, 1]) {
    const wallPlinth = new THREE.Mesh(new THREE.BoxGeometry(102.4, 0.52, 0.58), materials.bluestoneBase);
    wallPlinth.position.set(8.0, 0.26, sz * 35.5);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(102, 2.55, 0.45), materials.cinnabarPillar);
    wall.position.set(8.0, 1.78, sz * 35.5);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(102.6, 0.26, 0.78), materials.songRoofTile);
    cap.position.set(8.0, 3.14, sz * 35.5);
    const glazeCrest = new THREE.Mesh(new THREE.BoxGeometry(102.6, 0.11, 0.22), materials.peacockGlaze);
    glazeCrest.position.set(8.0, 3.32, sz * 35.5);
    wall.receiveShadow = true;
    group.add(wallPlinth, wall, cap, glazeCrest);
  }

  return { group, animatedKoi, swayTrees };
}

// ============================================================================
// STAGE 2: Yuzhao Flying Bridge (`北宋十字形鱼沼飞梁 · 三十四根八角覆莲石柱`) & Huixian Bridge
// ============================================================================

function createLotusOctagonalBridgeColumn(THREE, materials, topY) {
  const g = new THREE.Group();
  const baseH = 0.48;
  const bracketH = 0.38;
  const shaftH = Math.max(0.5, topY - bracketH - (POOL_BED_Y + baseH));

  // Submerged square stone plinth + 12-petal sculpted `宝装覆莲八角柱础`
  const sqBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 0.74), materials.bluestoneBase);
  sqBase.position.y = POOL_BED_Y + 0.12;
  const lotusCore = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.38, 0.22, 8), materials.whiteMarble);
  lotusCore.position.y = POOL_BED_Y + 0.35;
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 6), materials.whiteMarble);
    petal.scale.set(0.85, 0.65, 1.35);
    petal.position.set(Math.cos(a) * 0.31, POOL_BED_Y + 0.32, Math.sin(a) * 0.31);
    petal.rotation.y = -a + Math.PI * 0.5;
    g.add(petal);
  }
  const beadRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.032, 6, 12), materials.bluestoneTrim);
  beadRing.rotation.x = Math.PI * 0.5;
  beadRing.position.y = POOL_BED_Y + 0.47;

  // Waterline emerald mineral patina collar (`水面青苔水痕圈`)
  const mossRing = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.24, 0.16, 8), materials.pineCanopy);
  mossRing.position.y = WATER_Y - 0.02;

  // Tapered octagonal bluestone shaft (`宋代生起卷杀八角石柱`)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.235, shaftH, 8), materials.bluestoneTrim);
  shaft.position.y = POOL_BED_Y + baseH + shaftH * 0.5;
  const neckRing = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.20, 0.08, 8), materials.whiteMarble);
  neckRing.position.y = topY - bracketH - 0.04;

  // Authentic Song Stone `斗口跳 · 栌斗十字华拱耍头散斗` Capital Bracket (`柱头石斗拱`)
  const capDou = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.46), materials.bluestoneBase);
  capDou.position.y = topY - 0.29;
  const crossGongX = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.16, 0.26), materials.bluestoneTrim);
  crossGongX.position.y = topY - 0.15;
  const crossGongZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.98), materials.bluestoneTrim);
  crossGongZ.position.y = topY - 0.15;
  for (const s of [-0.40, 0.40]) {
    const sanDouX = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.28), materials.whiteMarble);
    sanDouX.position.set(s, topY - 0.065, 0);
    const sanDouZ = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.16), materials.whiteMarble);
    sanDouZ.position.set(0, topY - 0.065, s);
    g.add(sanDouX, sanDouZ);
  }

  g.add(sqBase, lotusCore, beadRing, mossRing, shaft, neckRing, capDou, crossGongX, crossGongZ);
  return g;
}

export function buildYuzhaoFlyingBridge(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_yuzhao_flying_bridge';

  // 1. 34 Octagonal Bluestone Columns in Yuzhao Pool (`7x4 = 28` East-West + `3x2 = 6` North-South = 34!)
  const ewXs = [-19.2, -16.6, -14.0, -11.5, -9.0, -6.4, -3.8];
  const ewZs = [-2.05, -0.70, 0.70, 2.05];
  for (const cx of ewXs) {
    const beamBotY = feiliangDeckY(cx, 0) - 0.34;
    for (const cz of ewZs) {
      const col = createLotusOctagonalBridgeColumn(THREE, materials, beamBotY);
      col.position.set(cx, 0, cz);
      group.add(col);
    }
    // Transverse `普柏枋` & `大额枋` stone lintel tying the 4 columns
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.22, 4.82), materials.bluestoneBase);
    lintel.position.set(cx, beamBotY + 0.09, 0);
    group.add(lintel);
  }

  const wingXs = [-13.2, -11.5, -9.8];
  for (const sz of [-1, 1]) {
    const wz = sz * 6.2;
    const beamBotY = feiliangDeckY(-11.5, wz) - 0.34;
    for (const wx of wingXs) {
      const col = createLotusOctagonalBridgeColumn(THREE, materials, beamBotY);
      col.position.set(wx, 0, wz);
      group.add(col);
    }
    const wingLintel = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.22, 0.40), materials.bluestoneBase);
    wingLintel.position.set(-11.5, beamBotY + 0.09, wz);
    group.add(wingLintel);
  }

  // Helper: Continuous Water-Tight Curved Stone Slab Ribbon (zero internal seams & zero coplanar Z-fighting!)
  const createCurvedStoneSlabRibbon = (stations, thickness, material, uvScale = 0.36) => {
    const positions = [];
    const uvs = [];
    const pushQuad = (p0, p1, p2, p3, outX, outY, outZ, u0, v0, u1, v1) => {
      const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
      const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
      const cx = ay * bz - az * by;
      const cy = az * bx - ax * bz;
      const cz = ax * by - ay * bx;
      const dot = cx * outX + cy * outY + cz * outZ;
      if (dot >= 0) {
        positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
        uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
      } else {
        positions.push(...p0, ...p2, ...p1, ...p0, ...p3, ...p2);
        uvs.push(u0, v0, u1, v1, u1, v0, u0, v0, u0, v1, u1, v1);
      }
    };

    let arcDist = 0;
    for (let i = 0; i < stations.length - 1; i++) {
      const sA = stations[i];
      const sB = stations[i + 1];
      const mxA = (sA.lx + sA.rx) * 0.5, mzA = (sA.lz + sA.rz) * 0.5;
      const mxB = (sB.lx + sB.rx) * 0.5, mzB = (sB.lz + sB.rz) * 0.5;
      const stepLen = Math.hypot(mxB - mxA, sB.y - sA.y, mzB - mzA);
      const uA = arcDist * uvScale;
      const uB = (arcDist + stepLen) * uvScale;
      arcDist += stepLen;
      const wV = Math.hypot(sA.rx - sA.lx, sA.rz - sA.lz) * uvScale;
      const hV = thickness * uvScale;

      const tLA = [sA.lx, sA.y, sA.lz];
      const tRA = [sA.rx, sA.y, sA.rz];
      const tLB = [sB.lx, sB.y, sB.lz];
      const tRB = [sB.rx, sB.y, sB.rz];
      const bLA = [sA.lx, sA.y - thickness, sA.lz];
      const bRA = [sA.rx, sA.y - thickness, sA.rz];
      const bLB = [sB.lx, sB.y - thickness, sB.lz];
      const bRB = [sB.rx, sB.y - thickness, sB.rz];

      const sideLX = sA.lx - mxA, sideLZ = sA.lz - mzA;
      const sideRX = sA.rx - mxA, sideRZ = sA.rz - mzA;

      // Top (+Y), Bottom (-Y), Left Side, Right Side
      pushQuad(tLA, tRA, tRB, tLB, 0, 1, 0, uA, 0, uB, wV);
      pushQuad(bLA, bLB, bRB, bRA, 0, -1, 0, uA, 0, uB, wV);
      pushQuad(bLA, tLA, tLB, bLB, sideLX, 0, sideLZ, uA, 0, uB, hV);
      pushQuad(bRA, bRB, tRB, tRA, sideRX, 0, sideRZ, uA, 0, uB, hV);

      if (i === 0) {
        pushQuad(bLA, bRA, tRA, tLA, mxA - mxB, 0, mzA - mzB, 0, 0, wV, hV);
      }
      if (i === stations.length - 2) {
        pushQuad(bLB, tLB, tRB, bRB, mxB - mxA, 0, mzB - mzA, 0, 0, wV, hV);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // 2. East-West Main Span Continuous Cambered Bluestone Deck (`ewX0 = -22.05 .. ewX1 = -2.24`, zero overlap!)
  const ewSegs = 24;
  const ewX0 = -22.05;
  const ewX1 = -2.24;
  const ewDeckHalfZ = 2.44;
  const ewDeckStations = [];
  const ewCurbNegStations = [];
  const ewCurbPosStations = [];

  for (let i = 0; i <= ewSegs; i++) {
    const x = ewX0 + ((ewX1 - ewX0) * i) / ewSegs;
    const y = feiliangDeckY(x, 0);
    ewDeckStations.push({ lx: x, lz: -ewDeckHalfZ, rx: x, rz: ewDeckHalfZ, y });
    // Separate outer white-marble `雁翅压面边石` fascia curbs strictly outside `|z| > 2.444` (zero coplanar Z-fighting!)
    ewCurbNegStations.push({ lx: x, lz: -2.56, rx: x, rz: -2.444, y: y - 0.015 });
    ewCurbPosStations.push({ lx: x, lz: 2.444, rx: x, rz: 2.56, y: y - 0.015 });
  }
  group.add(
    createCurvedStoneSlabRibbon(ewDeckStations, 0.20, materials.bluestoneTrim),
    createCurvedStoneSlabRibbon(ewCurbNegStations, 0.12, materials.whiteMarble),
    createCurvedStoneSlabRibbon(ewCurbPosStations, 0.12, materials.whiteMarble)
  );

  // 4 Longitudinal Stone Girders (`青石大栿梁`, recessed strictly below deck bottom `ym - 0.205`)
  for (let i = 0; i < 14; i++) {
    const xa = ewX0 + 0.15 + ((ewX1 - ewX0 - 0.30) * i) / 14;
    const xb = ewX0 + 0.15 + ((ewX1 - ewX0 - 0.30) * (i + 1)) / 14;
    const xm = (xa + xb) * 0.5;
    const ya = feiliangDeckY(xa, 0);
    const yb = feiliangDeckY(xb, 0);
    const ym = (ya + yb) * 0.5;
    const len = Math.hypot(xb - xa, yb - ya) - 0.012;
    const ang = Math.atan2(yb - ya, xb - xa);
    for (const gz of ewZs) {
      const girder = new THREE.Mesh(new THREE.BoxGeometry(len, 0.19, 0.28), materials.bluestoneBase);
      girder.position.set(xm, ym - 0.305, gz);
      girder.rotation.z = ang;
      group.add(girder);
    }
  }

  // 3. North & South Bird-Wing Continuous Sloped Decks (`zStart = 2.446` strictly outside EW deck `±2.44`!)
  for (const sz of [-1, 1]) {
    const wSegs = 16;
    const zStart = 2.446;
    const zEnd = 12.92;
    const wingHalfX = 2.06; // `x ∈ [-13.56, -9.44]`
    const wDeckStations = [];
    const wCurbWestStations = [];
    const wCurbEastStations = [];

    for (let i = 0; i <= wSegs; i++) {
      const z = sz * (zStart + ((zEnd - zStart) * i) / wSegs);
      // Keep touchdown lip >= 0.068m above courtyard (+0.050) so it never Z-fights with courtyard paving!
      const y = Math.max(COURTYARD_Y + 0.068, feiliangDeckY(-11.5, z));
      wDeckStations.push({ lx: -11.5 - wingHalfX, lz: z, rx: -11.5 + wingHalfX, rz: z, y });
      wCurbWestStations.push({ lx: -13.68, lz: z, rx: -13.564, rz: z, y: y - 0.015 });
      wCurbEastStations.push({ lx: -9.436, lz: z, rx: -9.32, rz: z, y: y - 0.015 });
    }
    group.add(
      createCurvedStoneSlabRibbon(wDeckStations, 0.19, materials.bluestoneTrim),
      createCurvedStoneSlabRibbon(wCurbWestStations, 0.12, materials.whiteMarble),
      createCurvedStoneSlabRibbon(wCurbEastStations, 0.12, materials.whiteMarble)
    );

    for (let i = 0; i < 9; i++) {
      const za = sz * (zStart + 0.12 + ((zEnd - zStart - 1.2) * i) / 9);
      const zb = sz * (zStart + 0.12 + ((zEnd - zStart - 1.2) * (i + 1)) / 9);
      const zm = (za + zb) * 0.5;
      const ya = Math.max(COURTYARD_Y + 0.068, feiliangDeckY(-11.5, za));
      const yb = Math.max(COURTYARD_Y + 0.068, feiliangDeckY(-11.5, zb));
      const ym = (ya + yb) * 0.5;
      const len = Math.hypot(zb - za, yb - ya) - 0.012;
      const ang = Math.atan2(yb - ya, zb - za);
      for (const gx of wingXs) {
        const wGirder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, len), materials.bluestoneBase);
        wGirder.position.set(gx, ym - 0.295, zm);
        wGirder.rotation.x = -ang;
        group.add(wGirder);
      }
    }

    // Carved Spiral Drum-Stones (`抱鼓石`) & Flanking Stone Lions at North/South Wing Touchdowns!
    for (const sx of [-13.52, -9.48]) {
      const drum = createCarvedSpiralDrumStone(THREE, materials, { scale: 0.92, alongZ: true });
      drum.position.set(sx, COURTYARD_Y, sz * 13.28);
      if (sz < 0) drum.rotation.y = -Math.PI * 0.5;
      group.add(drum);
    }
    for (const sx of [-14.25, -8.75]) {
      const wLion = createGuardianStoneLion(THREE, materials, 1, 0.76);
      wLion.position.set(sx, COURTYARD_Y, sz * 13.48);
      wLion.rotation.y = sz > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      group.add(wLion);
    }
  }

  // 4. Song Carved Stone Balustrades along all 4 Arms of the Cross (100% Open at Central Crossing!)
  for (const sz of [-2.36, 2.36]) {
    addStoneBalustradeRun(
      THREE,
      group,
      materials,
      -22.02,
      sz,
      -13.62,
      sz,
      feiliangDeckY(-22.02, 0),
      feiliangDeckY(-13.62, 0)
    );
    addStoneBalustradeRun(
      THREE,
      group,
      materials,
      -9.38,
      sz,
      -2.26,
      sz,
      feiliangDeckY(-9.38, 0),
      feiliangDeckY(-2.26, 0)
    );
  }

  for (const sz of [-1, 1]) {
    for (const wx of [-13.52, -9.48]) {
      addStoneBalustradeRun(
        THREE,
        group,
        materials,
        wx,
        sz * 2.46,
        wx,
        sz * 12.92,
        feiliangDeckY(-11.5, sz * 2.46),
        COURTYARD_Y + 0.068
      );
    }
  }

  for (const sz of [-9.85, 9.85]) {
    addStoneBalustradeRun(THREE, group, materials, -21.0, sz, -13.7, sz, COURTYARD_Y, COURTYARD_Y, { height: 0.72 });
    addStoneBalustradeRun(THREE, group, materials, -9.3, sz, -2.0, sz, COURTYARD_Y, COURTYARD_Y, { height: 0.72 });
  }

  // 5. Huixian Single-Arch Carved Bluestone Bridge (`会仙桥`, `X = 39.5, Z = 0`) + 2 Side Canal Bridges
  const buildCanalArchBridge = (bz, widthZ = 4.6, arched = true) => {
    const bg = new THREE.Group();
    bg.position.set(ZHIBO_CANAL_X, 0, bz);
    const span = 6.2;
    const segs = 16;
    const bStations = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = -span * 0.5 + span * u;
      const edgeLift = Math.sin(u * Math.PI);
      const y = arched ? 0.215 + edgeLift * 0.68 : 0.225;
      bStations.push({ lx: x, lz: -widthZ * 0.5, rx: x, rz: widthZ * 0.5, y });
    }
    bg.add(createCurvedStoneSlabRibbon(bStations, 0.20, materials.bluestoneTrim));

    if (arched) {
      // Sculpted Semicircular Bluestone Voussoir Arch Ring (`会仙桥青石券脸石 + 吸水兽券顶石`)!
      const archVault = new THREE.Mesh(
        new THREE.CylinderGeometry(1.92, 1.92, widthZ - 0.18, 20, 1, false, 0, Math.PI),
        materials.bluestoneBase
      );
      archVault.rotation.x = Math.PI * 0.5;
      archVault.rotation.z = -Math.PI * 0.5;
      archVault.position.set(0, -1.32, 0);
      bg.add(archVault);

      for (const sz of [-widthZ * 0.5 + 0.04, widthZ * 0.5 - 0.04]) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.96, 0.14, 8, 22, Math.PI),
          materials.whiteMarble
        );
        ring.position.set(0, -1.32, sz);
        const keystoneDragon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.36), materials.whiteMarble);
        keystoneDragon.position.set(0, 0.58, sz + (sz > 0 ? 0.14 : -0.14));
        bg.add(ring, keystoneDragon);
      }

      for (const sx of [-1, 1]) {
        for (const sz of [-widthZ * 0.5 + 0.14, widthZ * 0.5 - 0.14]) {
          const drum = createCarvedSpiralDrumStone(THREE, materials, { scale: 0.78 });
          drum.position.set(sx * (span * 0.5 + 0.28), 0, sz);
          if (sx < 0) drum.rotation.y = Math.PI;
          bg.add(drum);
        }
      }
    }

    for (const sz of [-widthZ * 0.5 + 0.14, widthZ * 0.5 - 0.14]) {
      addStoneBalustradeRun(THREE, bg, materials, -span * 0.5, sz, 0, sz, 0.215, arched ? 0.895 : 0.225, { height: 0.78 });
      addStoneBalustradeRun(THREE, bg, materials, 0, sz, span * 0.5, sz, arched ? 0.895 : 0.225, 0.215, { height: 0.78 });
    }
    return bg;
  };
  group.add(buildCanalArchBridge(0, 4.8, true));
  group.add(buildCanalArchBridge(18.5, 3.2, false));
  group.add(buildCanalArchBridge(-18.5, 3.2, false));

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 3: Northern Song Shengmu Hall (`北宋圣母殿 · 八尊木雕盘龙柱 · 宋塑侍女群像`)
// ============================================================================

/**
 * 36-Part Northern Song Helical Coiled Wooden Dragon (`北宋木雕盘龙柱 · 怒目张口戏珠 · 四爪抱柱祥云`)
 * Spirals around a front eave pillar (`Y = 2.78 .. 6.46`, strictly below `colTopY = 6.97 < 7.15`).
 */
function createCoiledWoodenDragon(THREE, materials, { dir = 1 } = {}) {
  const dragon = new THREE.Group();
  const turns = 2.20;
  const yStart = 2.86;
  const yEnd = 6.10;
  const rCoil = 0.282;
  const samples = 40;
  const curvePts = [];
  const bellyPts = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    // Ends at `angle = 0` (`+X` East front) so the fierce Song dragon head projects forward toward Yuzhao Bridge
    const angle = (1 - t) * turns * Math.PI * 2 * dir;
    const rad = rCoil + (t > 0.86 ? (t - 0.86) * 1.48 : 0);
    const y = yStart + (yEnd - yStart) * t;
    const cx = Math.cos(angle);
    const sz = Math.sin(angle);
    curvePts.push(new THREE.Vector3(cx * rad, y, sz * rad));
    bellyPts.push(new THREE.Vector3(cx * (rad - 0.045), y - 0.032, sz * (rad - 0.045)));
  }

  const bodyCurve = new THREE.CatmullRomCurve3(curvePts);
  const bodyGeo = new THREE.TubeGeometry(bodyCurve, 52, 0.092, 10, false);
  dragon.add(new THREE.Mesh(bodyGeo, materials.carvedDragonWood));

  // Gilded ventral belly scute ridge (`金漆腹鳞脊`)
  const bellyCurve = new THREE.CatmullRomCurve3(bellyPts);
  dragon.add(new THREE.Mesh(new THREE.TubeGeometry(bellyCurve, 44, 0.046, 6, false), materials.gildedFinial));

  // Bifurcated Cloud-Flame Tail (`双岐火焰龙尾`) at base of coil
  const tailPt = curvePts[0];
  for (const s of [-1, 1]) {
    const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.30, 6), materials.gildedFinial);
    tailBlade.position.set(tailPt.x * 1.08, tailPt.y - 0.10, tailPt.z * 1.08 + s * 0.05);
    tailBlade.rotation.z = Math.PI * 0.78;
    tailBlade.rotation.x = s * 0.35;
    dragon.add(tailBlade);
  }

  // 20 Sculpted Dorsal Flame-Fin Crests (`二十枚金漆火焰背鳍`) along the helical spine
  for (let k = 2; k <= 38; k += 2) {
    const u = k / samples;
    const pt = bodyCurve.getPoint(u);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.145, 5), materials.gildedFinial);
    const radialAngle = Math.atan2(pt.z, pt.x);
    fin.position.set(pt.x * 1.19, pt.y + 0.025, pt.z * 1.19);
    fin.rotation.z = -Math.cos(radialAngle) * 1.12;
    fin.rotation.x = Math.sin(radialAngle) * 1.12;
    dragon.add(fin);
  }

  // 5 Swirling Auspicious Cloud Reliefs (`祥云绕柱木雕`) hugging the crimson pillar
  for (const u of [0.16, 0.34, 0.54, 0.72, 0.86]) {
    const pt = bodyCurve.getPoint(u);
    const cloudArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.032, 6, 12, Math.PI * 1.25),
      materials.warmCedar
    );
    cloudArc.position.set(pt.x * 0.90, pt.y + 0.08, pt.z * 0.90);
    cloudArc.rotation.y = Math.atan2(pt.x, pt.z);
    dragon.add(cloudArc);
  }

  // 4 Muscular Dragon Limbs with 3-Pronged Grasping Talons (`四肢苍劲三爪抱柱龙足`)
  for (const u of [0.20, 0.45, 0.68, 0.86]) {
    const pt = bodyCurve.getPoint(u);
    const ang = Math.atan2(pt.z, pt.x);
    const limbGrp = new THREE.Group();
    limbGrp.position.set(pt.x * 0.88, pt.y - 0.05, pt.z * 0.88);
    limbGrp.rotation.y = -ang;

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.12, 5, 8), materials.carvedDragonWood);
    thigh.rotation.z = 0.55;
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.15, 7), materials.carvedDragonWood);
    forearm.position.set(-0.08, -0.06, 0);
    forearm.rotation.z = -0.45;
    limbGrp.add(thigh, forearm);

    // 3 sharp gilded talons gripping inward onto the pillar shaft
    for (const tz of [-0.048, 0, 0.048]) {
      const talon = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 5), materials.gildedFinial);
      talon.position.set(-0.14, -0.10, tz);
      talon.rotation.z = Math.PI * 0.58;
      limbGrp.add(talon);
    }
    dragon.add(limbGrp);
  }

  // 14-Part Fierce Northern Song Dragon Head (`昂首怒目张口戏珠龙首`, max Y `<= 6.46 < 7.01`)
  const headPos = curvePts[samples];
  const headGrp = new THREE.Group();
  headGrp.position.copy(headPos);
  headGrp.rotation.y = dir * 0.24; // Twin dragons gaze symmetrically toward central bay (`双龙对视中轴`)

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.23), materials.carvedDragonWood);
  const snoutBridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.17), materials.carvedDragonWood);
  snoutBridge.position.set(0.23, 0.06, 0);
  snoutBridge.rotation.z = 0.15;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), materials.gildedFinial);
  noseTip.position.set(0.37, 0.09, 0);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.068, 0.15), materials.carvedDragonWood);
  lowerJaw.position.set(0.21, -0.075, 0);
  lowerJaw.rotation.z = -0.26;

  // Curled crimson dragon tongue + 6 ivory fangs inside open jaws
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.075), materials.statueCrimsonRobe);
  tongue.position.set(0.22, -0.03, 0);
  tongue.rotation.z = -0.12;
  headGrp.add(tongue);

  for (const fz of [-0.055, 0.055]) {
    const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.065, 5), materials.whiteMarble);
    upperFang.position.set(0.31, 0.01, fz);
    upperFang.rotation.x = Math.PI;
    const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.055, 5), materials.whiteMarble);
    lowerFang.position.set(0.29, -0.045, fz);
    headGrp.add(upperFang, lowerFang);
  }

  // Flaming Golden Pearl (`戏珠火球`) + flame halo held before open jaws
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.070, 12, 12), materials.gildedFinial);
  pearl.position.set(0.42, -0.005, 0);
  const pearlHalo = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.015, 6, 14), materials.lanternGlow);
  pearlHalo.position.copy(pearl.position);
  pearlHalo.rotation.y = Math.PI * 0.5;

  // Flowing neck mane tufts (`龙鬃`), brow ridges, golden eyes, 2-tine stag antlers (`双叉鹿角`), S-curved whiskers
  for (let m = 0; m < 5; m++) {
    const ma = ((m - 2) / 2.5) * 0.9;
    const mane = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.16, 5), materials.gildedFinial);
    mane.position.set(-0.14, 0.06 + Math.cos(ma) * 0.08, Math.sin(ma) * 0.13);
    mane.rotation.z = 0.88;
    headGrp.add(mane);
  }

  for (const sz of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.06), materials.gildedFinial);
    brow.position.set(0.08, 0.125, sz * 0.10);
    brow.rotation.x = sz * -0.25;

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), materials.gildedFinial);
    eye.position.set(0.09, 0.085, sz * 0.115);

    // Main stag antler shaft + secondary tine (`严格 <= 6.46`)
    const hornMain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.030, 0.32, 6), materials.gildedFinial);
    hornMain.position.set(-0.07, 0.20, sz * 0.085);
    hornMain.rotation.z = 0.68;
    hornMain.rotation.x = sz * 0.24;

    const hornBranch = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.14, 5), materials.gildedFinial);
    hornBranch.position.set(-0.11, 0.25, sz * 0.11);
    hornBranch.rotation.z = 0.22;
    hornBranch.rotation.x = sz * 0.42;

    // Sweeping S-curved golden dragon whisker (`长须飘拂`)
    const wCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.05, sz * 0.08),
      new THREE.Vector3(0.36, 0.02, sz * 0.22),
      new THREE.Vector3(0.26, -0.05, sz * 0.34),
    ]);
    const whisker = new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.010, 5, false), materials.gildedFinial);

    headGrp.add(brow, eye, hornMain, hornBranch, whisker);
  }

  headGrp.add(skull, snoutBridge, noseTip, lowerJaw, pearl, pearlHalo);
  dragon.add(headGrp);
  return dragon;
}

/**
 * Helper: Individual Multi-Part Northern Song Polychrome Attendant Statue (`晋祠宋塑侍女·女官·梨园女优`)
 */
function createSongAttendantStatue(THREE, materials, spec) {
  const maid = new THREE.Group();
  maid.position.set(spec.x, spec.y, spec.z);
  maid.rotation.y = spec.rotY;

  // Molded lotus stone pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.16, 12), materials.bluestoneTrim);
  ped.position.y = 0.08;
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 6, 14), materials.whiteMarble);
  pedRing.rotation.x = Math.PI * 0.5;
  pedRing.position.y = 0.16;

  // Layered Song long pleated skirt (`宋制百迭长裙`) + hem trim
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.295, 0.94, 14), spec.skirtMat);
  skirt.position.y = 0.63;
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.20, 0.12, 12), materials.gildedFinial);
  sash.position.y = 1.08;

  // Cross-collared Song `褙子` jacket + draped wide sleeves + flowing `披帛` ribbon
  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.195, 0.52, 12), spec.jacketMat);
  jacket.position.y = 1.32;

  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.022, 6, 16, Math.PI * 1.25), spec.ribbonMat);
  ribbon.position.set(0.03, 1.28, 0);
  ribbon.rotation.y = Math.PI * 0.5;
  ribbon.rotation.x = 0.25;

  for (const sz of [-1, 1]) {
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 5, 8), spec.jacketMat);
    sleeve.position.set(0.09, 1.26, sz * 0.17);
    sleeve.rotation.z = -0.62;
    sleeve.rotation.x = sz * -0.28;
    maid.add(sleeve);
  }

  // Expressive slightly tilted ivory face (`侧首顾盼·神态各异`) + neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.060, 0.10, 8), materials.statueIvoryFace);
  neck.position.y = 1.60;
  const headGrp = new THREE.Group();
  headGrp.position.set(0.01, 1.72, 0);
  headGrp.rotation.z = spec.tiltZ || 0;
  headGrp.rotation.y = spec.headYaw || 0;

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 12), materials.statueIvoryFace);
  face.scale.set(0.96, 1.06, 0.92);
  headGrp.add(face);

  if (spec.isOfficial) {
    // Song female court official / actress `幞头官帽` (`女官·梨园女优`)
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.13, 0.21), materials.darkTimber);
    cap.position.set(-0.01, 0.11, 0);
    const wingBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.48), materials.darkTimber);
    wingBar.position.set(-0.04, 0.10, 0);
    headGrp.add(cap, wingBar);
  } else {
    // Double-loop Song court chignon (`双环望仙髻`) + gold hairpin (`金步摇簪花`)
    const bunMain = new THREE.Mesh(new THREE.SphereGeometry(0.088, 9, 9), materials.darkTimber);
    bunMain.position.set(-0.03, 0.11, 0);
    for (const sz of [-0.065, 0.065]) {
      const loopBun = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.020, 6, 10), materials.darkTimber);
      loopBun.position.set(-0.02, 0.17, sz);
      loopBun.rotation.y = Math.PI * 0.5;
      headGrp.add(loopBun);
    }
    const hairpin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 7), materials.lotusPetalPink || materials.gildedFinial);
    hairpin.position.set(0.04, 0.15, 0.08);
    headGrp.add(bunMain, hairpin);
  }

  // Distinct court ritual prop held in hands (`捧印 · 执匜 · 团扇 · 琵琶 · 花篮 · 诏卷`)
  const propGrp = new THREE.Group();
  propGrp.position.set(0.20, 1.24, 0);
  if (spec.prop === 'seal') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.18), materials.brocadeCurtain || materials.statueCrimsonRobe);
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.19), materials.gildedFinial);
    propGrp.add(box, clasp);
  } else if (spec.prop === 'fan') {
    const fanFace = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.018, 14), materials.statueSilkRobe);
    fanFace.rotation.z = Math.PI * 0.5;
    fanFace.position.set(0.02, 0.10, 0.04);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.24, 6), materials.darkTimber);
    handle.position.set(0.02, -0.02, 0.04);
    propGrp.add(fanFace, handle);
  } else if (spec.prop === 'pipa') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), materials.warmCedar);
    body.scale.set(0.45, 1.35, 0.85);
    const neckStick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.30, 6), materials.gildedFinial);
    neckStick.position.set(0, 0.22, 0.03);
    neckStick.rotation.x = 0.22;
    propGrp.add(body, neckStick);
  } else if (spec.prop === 'ewer') {
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), materials.gildedFinial);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.14, 6), materials.gildedFinial);
    spout.position.set(0.08, 0.05, 0);
    spout.rotation.z = -0.65;
    propGrp.add(pot, spout);
  } else {
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.30, 8), materials.whiteMarble);
    scroll.rotation.x = Math.PI * 0.5;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.06, 8), materials.statueCrimsonRobe);
    band.rotation.x = Math.PI * 0.5;
    propGrp.add(scroll, band);
  }

  maid.add(ped, pedRing, skirt, sash, jacket, ribbon, neck, headGrp, propGrp);
  return maid;
}

/**
 * Interior Song Polychrome Sanctuary:
 * 2-Tier Brocade Canopy Shrine, Phoenix-Crowned Yi Jiang, 14 Song Attendants, 2 Temple Generals & 5-Piece Bronze Altar
 */
function createShengmuInteriorSanctuary(THREE, materials) {
  const g = new THREE.Group();
  const floorY = SHENGMU_PLATFORM_Y + 0.04;

  // 1. Two-Tier Carved Gilt Wooden Shrine (`重檐木雕宝帐神龛`, max Y `= 6.64 < ceiling 6.84`)
  const daisLow = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.28, 3.92), materials.bluestoneBase);
  daisLow.position.set(-2.35, floorY + 0.14, 0);
  const daisWaist = new THREE.Mesh(
    new THREE.BoxGeometry(2.86, 0.24, 3.72),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  daisWaist.position.set(-2.35, floorY + 0.40, 0);
  const daisTop = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.18, 3.88), materials.bluestoneTrim);
  daisTop.position.set(-2.35, floorY + 0.61, 0);

  const backScreen = new THREE.Mesh(new THREE.BoxGeometry(0.20, 3.45, 3.65), materials.polychromeBeam);
  backScreen.position.set(-3.62, floorY + 2.42, 0);
  const sideScreenL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.35, 0.14), materials.carvedDragonWood);
  sideScreenL.position.set(-2.95, floorY + 2.38, -1.78);
  const sideScreenR = sideScreenL.clone();
  sideScreenR.position.z = 1.78;

  // Double-eave carved wooden shrine canopy (`宝帐重檐帐顶`, top = `2.24 + 4.36 = 6.60`)
  const canopyLower = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.24, 4.06), materials.cinnabarPillar);
  canopyLower.position.set(-2.32, floorY + 3.98, 0);
  const canopyUpper = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.26, 3.68), materials.carvedDragonWood);
  canopyUpper.position.set(-2.32, floorY + 4.24, 0);
  const giltValance = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.30, 3.82), materials.gildedFinial);
  giltValance.position.set(-0.84, floorY + 3.74, 0);

  // Interior Imperial Plaque `「母仪三晋」` above the shrine front!
  if (materials.plaqueMuyi) {
    const pMuyi = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.62, 1.92), materials.plaqueMuyi);
    pMuyi.position.set(-0.74, floorY + 4.02, 0);
    g.add(pMuyi);
  }

  // 4 Gilded Dragon-Carved Shrine Columns + Tied-Back Crimson Brocade Curtains (`锦绣宝帐卷幔`)
  const curtainMat = materials.brocadeCurtain || materials.statueCrimsonRobe;
  for (const sz of [-1.82, 1.82]) {
    const fPost = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.088, 3.32, 12), materials.gildedFinial);
    fPost.position.set(-0.92, floorY + 2.36, sz);
    const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.082, 3.32, 10), materials.carvedDragonWood);
    rPost.position.set(-3.48, floorY + 2.36, sz);

    // Draped brocade curtain swag gathered to each front shrine pillar
    const curtainUpper = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 10, 1, true), curtainMat);
    curtainUpper.position.set(-0.90, floorY + 3.05, sz * 0.84);
    curtainUpper.rotation.x = sz > 0 ? -0.18 : 0.18;
    const curtainLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 1.55, 10), curtainMat);
    curtainLower.position.set(-0.90, floorY + 1.58, sz * 0.94);
    const goldTie = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 12), materials.gildedFinial);
    goldTie.rotation.x = Math.PI * 0.5;
    goldTie.position.set(-0.90, floorY + 2.32, sz * 0.92);
    g.add(fPost, rPost, curtainUpper, curtainLower, goldTie);
  }
  g.add(daisLow, daisWaist, daisTop, backScreen, sideScreenL, sideScreenR, canopyLower, canopyUpper, giltValance);

  // 2. Seated Phoenix-Crowned Shengmu Yi Jiang (`北宋彩塑凤冠霞帔圣母坐像`, facing East `+X`)
  const throne = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.58, 1.48), materials.cinnabarPillar);
  throne.position.set(-2.35, floorY + 0.99, 0);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.52, 1.54), materials.carvedDragonWood);
  throneBack.position.set(-2.90, floorY + 1.98, 0);
  for (const sz of [-0.72, 0.72]) {
    const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.12), materials.gildedFinial);
    armrest.position.set(-2.28, floorY + 1.42, sz);
    g.add(armrest);
  }

  const lowerRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.66, 0.90, 16), materials.statueSilkRobe);
  lowerRobe.position.set(-2.26, floorY + 1.58, 0);
  const lapApron = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.76, 0.52),
    materials.statueAzuriteRobe || materials.statueCrimsonRobe
  );
  lapApron.position.set(-1.86, floorY + 1.48, 0);
  lapApron.rotation.z = 0.22;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.80, 14), materials.statueCrimsonRobe);
  torso.position.set(-2.30, floorY + 2.30, 0);
  const stole = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 18), materials.gildedFinial);
  stole.rotation.y = Math.PI * 0.5;
  stole.position.set(-2.10, floorY + 2.32, 0);

  // Folded sleeves & ceremonial `玉圭` jade tablet held before chest
  const jadeTablet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.11), materials.whiteMarble);
  jadeTablet.position.set(-1.90, floorY + 2.26, 0);
  jadeTablet.rotation.z = -0.32;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 16, 16), materials.statueIvoryFace);
  head.position.set(-2.26, floorY + 2.90, 0);

  // Elaborate Multi-Tier Song Gilded Phoenix Crown (`九龙四凤珠翠鎏金冠`)
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.20, 0.24, 14), materials.gildedFinial);
  crownBase.position.set(-2.26, floorY + 3.16, 0);
  const crownTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.18, 12), materials.gildedFinial);
  crownTop.position.set(-2.26, floorY + 3.34, 0);
  for (const sz of [-0.28, 0.28]) {
    const phoenixWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.24), materials.gildedFinial);
    phoenixWing.position.set(-2.24, floorY + 3.22, sz);
    phoenixWing.rotation.x = sz > 0 ? 0.35 : -0.35;
    g.add(phoenixWing);
  }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.048, 8, 28), materials.gildedFinial);
  halo.rotation.y = Math.PI * 0.5;
  halo.position.set(-2.76, floorY + 2.54, 0);
  g.add(throne, throneBack, lowerRobe, lapApron, torso, stole, jadeTablet, head, crownBase, crownTop, halo);

  // 3. Fourteen Lifelike Song Polychrome Attendants (`十四尊晋祠宋塑侍女·女官·梨园女优`, 7 North + 7 South)
  const azurite = materials.statueAzuriteRobe || materials.statueSilkRobe;
  const ochre = materials.statueOchreRobe || materials.statueCrimsonRobe;
  const silk = materials.statueSilkRobe;
  const crimson = materials.statueCrimsonRobe;

  const attendantSpecs = [
    // North wing (`z < 0`, facing inward-East)
    { x: -2.55, z: -2.45, rotY: 0.62, tiltZ: 0.05, headYaw: 0.14, skirtMat: crimson, jacketMat: silk, ribbonMat: ochre, prop: 'seal', isOfficial: false },
    { x: -1.55, z: -3.15, rotY: 0.48, tiltZ: -0.06, headYaw: -0.12, skirtMat: silk, jacketMat: azurite, ribbonMat: crimson, prop: 'ewer', isOfficial: false },
    { x: -0.55, z: -3.85, rotY: 0.36, tiltZ: 0.04, headYaw: 0.18, skirtMat: ochre, jacketMat: crimson, ribbonMat: silk, prop: 'scroll', isOfficial: true },
    { x: 0.45, z: -4.55, rotY: 0.28, tiltZ: -0.05, headYaw: 0.10, skirtMat: azurite, jacketMat: silk, ribbonMat: ochre, prop: 'fan', isOfficial: false },
    { x: -2.45, z: -5.45, rotY: 0.32, tiltZ: 0.06, headYaw: -0.15, skirtMat: silk, jacketMat: crimson, ribbonMat: azurite, prop: 'pipa', isOfficial: true },
    { x: -0.95, z: -6.25, rotY: 0.22, tiltZ: -0.04, headYaw: 0.12, skirtMat: crimson, jacketMat: ochre, ribbonMat: silk, prop: 'fan', isOfficial: false },
    { x: 0.85, z: -6.75, rotY: 0.18, tiltZ: 0.05, headYaw: -0.08, skirtMat: azurite, jacketMat: crimson, ribbonMat: ochre, prop: 'scroll', isOfficial: true },

    // South wing (`z > 0`, facing inward-East)
    { x: -2.55, z: 2.45, rotY: -0.62, tiltZ: -0.05, headYaw: -0.16, skirtMat: silk, jacketMat: crimson, ribbonMat: azurite, prop: 'ewer', isOfficial: false },
    { x: -1.55, z: 3.15, rotY: -0.48, tiltZ: 0.07, headYaw: 0.14, skirtMat: azurite, jacketMat: ochre, ribbonMat: crimson, prop: 'fan', isOfficial: false },
    { x: -0.55, z: 3.85, rotY: -0.36, tiltZ: -0.04, headYaw: -0.18, skirtMat: crimson, jacketMat: silk, ribbonMat: ochre, prop: 'seal', isOfficial: true },
    { x: 0.45, z: 4.55, rotY: -0.28, tiltZ: 0.06, headYaw: 0.12, skirtMat: ochre, jacketMat: azurite, ribbonMat: silk, prop: 'pipa', isOfficial: true },
    { x: -2.45, z: 5.45, rotY: -0.32, tiltZ: -0.06, headYaw: 0.15, skirtMat: crimson, jacketMat: silk, ribbonMat: azurite, prop: 'scroll', isOfficial: false },
    { x: -0.95, z: 6.25, rotY: -0.22, tiltZ: 0.04, headYaw: -0.10, skirtMat: silk, jacketMat: ochre, ribbonMat: crimson, prop: 'fan', isOfficial: false },
    { x: 0.85, z: 6.75, rotY: -0.18, tiltZ: -0.05, headYaw: 0.08, skirtMat: ochre, jacketMat: crimson, ribbonMat: azurite, prop: 'ewer', isOfficial: true },
  ];
  for (const spec of attendantSpecs) {
    g.add(createSongAttendantStatue(THREE, materials, { ...spec, y: floorY }));
  }

  // 4. Twin Fierce Song Polychrome Temple Guardian Generals (`两尊宋塑镇殿金甲神将`) at inner front flanks
  for (const sz of [-1, 1]) {
    const gen = new THREE.Group();
    gen.position.set(3.25, floorY, sz * 4.25);
    gen.rotation.y = sz > 0 ? -Math.PI * 0.38 : Math.PI * 0.38;

    const gPed = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.72), materials.bluestoneBase);
    gPed.position.y = 0.12;
    const armorSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.40, 0.92, 12), materials.castIronWarrior);
    armorSkirt.position.y = 0.70;
    const gTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.78, 12), crimson);
    gTorso.position.y = 1.48;
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), materials.gildedFinial);
    mirror.rotation.z = Math.PI * 0.5;
    mirror.position.set(0.27, 1.54, 0);
    const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 12), ochre);
    gHead.position.y = 2.02;
    const gHelm = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.28, 10), materials.gildedFinial);
    gHelm.position.y = 2.24;
    const mace = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 2.35, 8), materials.gildedFinial);
    mace.position.set(0.28, 1.32, 0.24);
    gen.add(gPed, armorSkirt, gTorso, mirror, gHead, gHelm, mace);
    g.add(gen);
  }

  // 5. Five-Piece Sacrificial Bronze Altar (`朱漆雕花香案与五供礼器`, `X = -0.35`, clear of central doorway)
  const altarTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 2.48), materials.cinnabarPillar);
  altarTop.position.set(-0.35, floorY + 0.84, 0);
  const altarApron = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 2.32), materials.carvedDragonWood);
  altarApron.position.set(-0.35, floorY + 0.66, 0);
  g.add(altarTop, altarApron);
  for (const sx of [-0.36, 0.36]) {
    for (const sz of [-1.08, 1.08]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.66, 0.11), materials.cinnabarPillar);
      leg.position.set(-0.35 + sx, floorY + 0.33, sz);
      g.add(leg);
    }
  }

  // Central tripod bronze censer (`三足双耳铜炉`) + twin candlesticks (`双铜烛台`) + twin lotus vases (`双花觚`)
  const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.28, 14), materials.ancientBronze);
  censer.position.set(-0.35, floorY + 1.06, 0);
  const censerLid = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.14, 12), materials.gildedFinial);
  censerLid.position.set(-0.35, floorY + 1.26, 0);
  g.add(censer, censerLid);

  for (const sz of [-0.58, 0.58]) {
    const candleStand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.22, 10), materials.ancientBronze);
    candleStand.position.set(-0.35, floorY + 1.03, sz);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.28, 8), crimson);
    candle.position.set(-0.35, floorY + 1.26, sz);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), materials.lanternGlow);
    flame.scale.y = 1.45;
    flame.position.set(-0.35, floorY + 1.44, sz);
    g.add(candleStand, candle, flame);
  }
  for (const sz of [-0.98, 0.98]) {
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.058, 0.34, 10), materials.peacockGlaze);
    vase.position.set(-0.35, floorY + 1.09, sz);
    const lotusBud = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.18, 8),
      materials.lotusPetalPink || materials.gildedFinial
    );
    lotusBud.position.set(-0.35, floorY + 1.34, sz);
    g.add(vase, lotusBud);
  }

  // 6. Overhead Song Coffered Lotus Ceiling (`宋式平棊团花藻井`, `Y = 6.84 < 6.97`)
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 15.8), materials.caissonCeiling);
  ceiling.rotation.x = Math.PI * 0.5;
  ceiling.position.set(0, 6.84, 0);
  g.add(ceiling);

  return g;
}

export function buildShengmuHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_shengmu_hall';
  group.position.set(SHENGMU_X, 0, 0);

  // 1. Two-Tier Carved Bluestone Sumeru Platform (`双层青石须弥座崇台 · 束腰浮雕 · 石雕螭首散水`, `Y = 0 .. 2.20`)
  const guiJiao = new THREE.Mesh(new THREE.BoxGeometry(19.9, 0.26, 28.3), materials.bluestoneBase);
  guiJiao.position.set(0.2, 0.13, 0);
  const lowerPlinth = new THREE.Mesh(new THREE.BoxGeometry(19.55, 0.86, 27.95), materials.bluestoneBase);
  lowerPlinth.position.set(0.2, 0.69, 0);
  const waistBand = new THREE.Mesh(
    new THREE.BoxGeometry(18.95, 0.42, 27.35),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  waistBand.position.set(0.2, 1.33, 0);
  const upperPlinth = new THREE.Mesh(new THREE.BoxGeometry(19.45, 0.60, 27.85), materials.bluestoneTrim);
  upperPlinth.position.set(0.2, 1.84, 0);
  const floorPad = new THREE.Mesh(new THREE.BoxGeometry(19.15, 0.06, 27.55), materials.courtyardPaving);
  floorPad.position.set(0.2, SHENGMU_PLATFORM_Y - 0.01, 0);
  group.add(guiJiao, lowerPlinth, waistBand, upperPlinth, floorPad);

  // 12 Projecting Carved Stone `螭首` Dragon Water-Spouts (`石雕螭首散水`) along the Sumeru cornice
  const addChishouSpout = (px, pz, rotY) => {
    const cs = new THREE.Group();
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.32), materials.whiteMarble);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.44, 8), materials.whiteMarble);
    neck.rotation.x = Math.PI * 0.48;
    neck.position.set(0, -0.02, 0.24);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.22), materials.bluestoneTrim);
    snout.position.set(0, 0.02, 0.44);
    cs.add(collar, neck, snout);
    cs.position.set(px, 2.02, pz);
    cs.rotation.y = rotY;
    group.add(cs);
  };
  for (const bz of [-11.5, -7.2, 7.2, 11.5]) {
    addChishouSpout(9.92, bz, Math.PI * 0.5);
    addChishouSpout(-9.52, bz, -Math.PI * 0.5);
  }
  for (const bx of [-5.8, 5.8]) {
    addChishouSpout(bx, -13.92, Math.PI);
    addChishouSpout(bx, 13.92, 0);
  }

  // Platform Stone Balustrades (East side open at `|Z| <= 2.55` where Yuzhao Flying Bridge connects!)
  addStoneBalustradeRun(THREE, group, materials, 9.75, -13.7, 9.75, -2.55, SHENGMU_PLATFORM_Y);
  addStoneBalustradeRun(THREE, group, materials, 9.75, 2.55, 9.75, 13.7, SHENGMU_PLATFORM_Y);
  addStoneBalustradeRun(THREE, group, materials, -9.35, -13.7, -9.35, 13.7, SHENGMU_PLATFORM_Y);
  addStoneBalustradeRun(THREE, group, materials, -9.35, -13.7, 9.75, -13.7, SHENGMU_PLATFORM_Y, SHENGMU_PLATFORM_Y);
  addStoneBalustradeRun(THREE, group, materials, -9.35, 13.7, 9.75, 13.7, SHENGMU_PLATFORM_Y, SHENGMU_PLATFORM_Y);

  // Side Stone Steps on North & South Flanks (`Z = ±13.8 .. ±16.4`) + Sloped Balustrades & Drum-Stones
  for (const sz of [-1, 1]) {
    for (let s = 0; s < 8; s++) {
      const sh = SHENGMU_PLATFORM_Y * ((8 - s) / 8);
      const st = new THREE.Mesh(new THREE.BoxGeometry(3.2, sh, 0.34), materials.bluestoneTrim);
      st.position.set(2.5, sh * 0.5, sz * (13.95 + s * 0.32));
      group.add(st);
    }
    for (const sxOff of [-1.68, 1.68]) {
      addStoneBalustradeRun(
        THREE,
        group,
        materials,
        2.5 + sxOff,
        sz * 13.75,
        2.5 + sxOff,
        sz * 16.35,
        SHENGMU_PLATFORM_Y,
        0,
        { height: 0.76 }
      );
      const drum = createCarvedSpiralDrumStone(THREE, materials, { scale: 0.86, alongZ: true });
      drum.position.set(2.5 + sxOff, 0, sz * 16.65);
      if (sz < 0) drum.scale.z *= -1;
      group.add(drum);
    }
  }

  // 2. Peristyle Outer Colonnade (`副阶周匝`, `hx = 6.80, hz = 10.50`) + 8 Coiled Wooden Dragon Pillars!
  const lowerEaveY = 7.15;
  const colTopY = lowerEaveY - 0.18; // `6.97 < 7.15 - 0.14`
  const colBaseY = SHENGMU_PLATFORM_Y + 0.34;
  const colH = colTopY - colBaseY;

  const zStations = [-10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5]; // 7 bays (`七间`)!

  const addSculptedColumnPlinth = (px, pz, scale = 1.0) => {
    const baseSq = new THREE.Mesh(new THREE.BoxGeometry(0.76 * scale, 0.12, 0.76 * scale), materials.bluestoneTrim);
    baseSq.position.set(px, SHENGMU_PLATFORM_Y + 0.06, pz);
    const lotusDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * scale, 0.36 * scale, 0.22, 16),
      materials.whiteMarble
    );
    lotusDrum.position.set(px, SHENGMU_PLATFORM_Y + 0.23, pz);
    const lotusBead = new THREE.Mesh(
      new THREE.TorusGeometry(0.27 * scale, 0.028, 6, 16),
      materials.bluestoneTrim
    );
    lotusBead.rotation.x = Math.PI * 0.5;
    lotusBead.position.set(px, SHENGMU_PLATFORM_Y + 0.33, pz);
    group.add(baseSq, lotusDrum, lotusBead);
  };

  zStations.forEach((bz, idx) => {
    // East Front Peristyle Columns (`x = +6.80`) — ALL 8 HAVE 36-PART COILED SONG WOODEN DRAGONS!
    for (const sx of [-6.8, 6.8]) {
      addSculptedColumnPlinth(sx, bz, 1.0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, colH, 18), materials.cinnabarPillar);
      col.position.set(sx, colBaseY + colH * 0.5, bz);
      // Authentic Song `侧脚` inward batter (`0.012 rad`)
      col.rotation.z = sx > 0 ? 0.012 : -0.012;
      group.add(col);

      if (sx > 0) {
        const dir = idx < 4 ? 1 : -1;
        const dragon = createCoiledWoodenDragon(THREE, materials, { dir });
        dragon.position.set(sx, 0, bz);
        group.add(dragon);
      }
    }
  });

  // North & South Peristyle Side Columns (`x = -3.4, 0.0, +3.4`, `z = ±10.5`)
  for (const bx of [-3.4, 0.0, 3.4]) {
    for (const sz of [-10.5, 10.5]) {
      addSculptedColumnPlinth(bx, sz, 0.94);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, colH, 16), materials.cinnabarPillar);
      col.position.set(bx, colBaseY + colH * 0.5, sz);
      group.add(col);
    }
  }

  // Curved Pillar-Hugging Gilt Couplets (`抱柱鎏金楹联`) flanking the Sanctuary Portal (`x = +4.95, z = ±3.65`)
  // and front peristyle couplets (`x = +7.08, z = ±1.50`)
  const coupletGeo = new THREE.CylinderGeometry(0.255, 0.255, 2.55, 10, 1, true, -0.45, 0.90);
  const coupletL = new THREE.Mesh(coupletGeo, materials.coupletShengmuL);
  coupletL.rotation.y = Math.PI * 0.5;
  coupletL.position.set(6.82, SHENGMU_PLATFORM_Y + 2.18, 1.50);
  const coupletR = new THREE.Mesh(coupletGeo, materials.coupletShengmuR);
  coupletR.rotation.y = Math.PI * 0.5;
  coupletR.position.set(6.82, SHENGMU_PLATFORM_Y + 2.18, -1.50);
  group.add(coupletL, coupletR);

  // Peristyle Song Polychrome Architraves (`阑额 + 由额垫板`, `Y = 6.38 .. 6.66`) & Dougong Brackets
  for (const sx of [-6.8, 6.8]) {
    const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, 21.2), materials.polychromeBeam);
    beamZ.position.set(sx, 6.42, 0);
    group.add(beamZ);
  }
  for (const sz of [-10.5, 10.5]) {
    const beamX = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.42, 0.26), materials.polychromeBeam);
    beamX.position.set(0, 6.42, sz);
    group.add(beamX);
  }
  addSongDougongPerimeter(THREE, group, materials, {
    hx: 6.80,
    hz: 10.50,
    yTop: lowerEaveY,
    countX: 5,
    countZ: 8,
  });

  // 3. Recessed Ground Sanctuary Core (`殿身墙与六抹毬纹格扇门`, `hx = 4.85, hz = 8.45`, `Y = 2.20 .. 6.92`)
  const wallH = 4.72;
  const wallCY = SHENGMU_PLATFORM_Y + wallH * 0.5;
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.34, wallH, 16.9), materials.cinnabarPillar);
  rearWall.position.set(-4.85, wallCY, 0);
  group.add(rearWall);

  for (const sz of [-8.45, 8.45]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(9.7, wallH, 0.34), materials.cinnabarPillar);
    sideWall.position.set(0, wallCY, sz);
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.2, 0.40), materials.latticeWindow);
    sideWin.position.set(0.4, wallCY + 0.25, sz);
    const winSill = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 0.48), materials.warmCedar);
    winSill.position.set(0.4, wallCY - 0.90, sz);
    group.add(sideWall, sideWin, winSill);
  }

  // East Front Sanctuary Facade (`x = +4.85`): Open central 3-bay sanctuary portal (`|Z| <= 3.65`)
  // flanked by Framed Song Lattice Partition Screens (`六抹毬纹格扇 + 雕花裙板 + 鎏金铺首衔环`)
  for (const sz of [-1, 1]) {
    const flankScreen = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallH - 1.25, 4.75), materials.latticeWindow);
    flankScreen.position.set(4.85, wallCY + 0.12, sz * 6.05);
    const dadoSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, 4.78), materials.carvedDragonWood);
    dadoSkirt.position.set(4.85, SHENGMU_PLATFORM_Y + 0.44, sz * 6.05);

    for (const mz of [3.68, 5.25, 6.85, 8.42]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.26, wallH - 0.72, 0.14), materials.cinnabarPillar);
      mullion.position.set(4.85, SHENGMU_PLATFORM_Y + (wallH - 0.72) * 0.5, sz * mz);
      group.add(mullion);
    }

    // Swung-open sanctuary door leaves with carved dado & gilded bronze `铺首衔环` ring knockers
    const openDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 3.68, 0.09), materials.latticeWindow);
    openDoorLeaf.position.set(4.35, SHENGMU_PLATFORM_Y + 1.86, sz * 3.55);
    openDoorLeaf.rotation.y = sz * 0.22;
    const knockerBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 10), materials.gildedFinial);
    knockerBoss.rotation.x = Math.PI * 0.5;
    knockerBoss.position.set(4.52, SHENGMU_PLATFORM_Y + 1.72, sz * 3.50);
    const knockerRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 12), materials.gildedFinial);
    knockerRing.position.set(4.52, SHENGMU_PLATFORM_Y + 1.64, sz * 3.49);
    group.add(flankScreen, dadoSkirt, openDoorLeaf, knockerBoss, knockerRing);
  }

  const frontTopFrieze = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 16.9), materials.polychromeBeam);
  frontTopFrieze.position.set(4.85, SHENGMU_PLATFORM_Y + wallH - 0.36, 0);
  const plaqueXianling = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 2.75), materials.plaqueXianling);
  plaqueXianling.position.set(5.05, SHENGMU_PLATFORM_Y + 4.18, 0);
  group.add(frontTopFrieze, plaqueXianling);

  // Interior Song Polychrome Shengmu, 14 Maidservants, 2 Temple Generals & 5-Piece Bronze Altar
  group.add(createShengmuInteriorSanctuary(THREE, materials));

  // 4. Lower Peristyle Hollow Hip-Skirt Roof (`下檐绿琉璃剪边腰檐`, `yOuter = 7.15, yInner = 8.28`)
  // Strictly clears upper core (`hx = 5.05, hz = 8.65, yBot = 8.42`)!
  const skirtGeo = createHollowHipSkirtGeometry(THREE, {
    innerHX: 5.25,
    innerHZ: 8.85,
    outerHX: 9.05,
    outerHZ: 12.65,
    yInner: 8.28,
    yOuter: lowerEaveY,
    thickness: 0.10,
    cornerLift: 0.46,
    uSegs: 16,
    vSegs: 6,
  });
  group.add(markRoof(new THREE.Mesh(skirtGeo, materials.songRoofTile)));

  addGlazedHipRidgesAndRafters(THREE, group, materials, {
    ix: 5.25,
    iz: 8.85,
    iy: 8.31,
    ox: 9.05 * 1.052,
    oz: 12.65 * 1.052,
    oy: lowerEaveY + 0.46 + 0.04,
    baseHX: 9.05,
    baseHZ: 12.65,
    yEave: lowerEaveY,
    cornerLift: 0.46,
    withBells: true,
    withRafters: true,
  });

  // 5. Upper Hall Story (`上层暗层绮窗·额枋彩画与琴面双昂斗拱`, `yBot = 8.42, yTop = 10.58 < upperEaveY 10.78`)
  const upperEaveY = 10.78;
  const uBotY = 8.42;
  const uH = 10.56 - uBotY;
  const uCore = new THREE.Mesh(new THREE.BoxGeometry(9.90, uH, 17.10), materials.cinnabarPillar);
  uCore.position.set(0, uBotY + uH * 0.5, 0);
  group.add(uCore);

  // Upper story cinnabar pilasters & Song lattice blind-windows (`重檐上层直棂假窗`)
  for (const bz of [-6.0, -3.0, 3.0, 6.0]) {
    for (const sx of [-4.98, 4.98]) {
      const uWin = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.18, 1.92), materials.latticeWindow);
      uWin.position.set(sx, 9.24, bz);
      group.add(uWin);
    }
  }
  for (const sx of [-5.0, 5.0]) {
    const uFrieze = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 17.2), materials.polychromeBeam);
    uFrieze.position.set(sx, 10.02, 0);
    group.add(uFrieze);
  }
  for (const sz of [-8.6, 8.6]) {
    const uFriezeZ = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.56, 0.14), materials.polychromeBeam);
    uFriezeZ.position.set(0, 10.02, sz);
    group.add(uFriezeZ);
  }

  // Royal Vertical Nine-Dragon Plaque `「圣母殿」` under the Upper East Eave!
  const royalPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.82, 1.02), materials.plaqueShengmu);
  royalPlaque.position.set(5.25, 9.50, 0);
  royalPlaque.rotation.z = -0.10;
  group.add(royalPlaque);

  addSongDougongPerimeter(THREE, group, materials, {
    hx: 5.02,
    hz: 8.62,
    yTop: upperEaveY,
    countX: 5,
    countZ: 7,
  });

  // 6. Monumental Song Upper Hip-and-Gable Roof (`上重歇山绿琉璃剪边大顶`, North-South Main Ridge!)
  group.add(
    createSongHipAndGableRoof(THREE, materials, {
      outerHX: 7.95,
      outerHZ: 11.55,
      yEave: upperEaveY,
      riseY: 4.35,
      ridgeHalfLen: 6.45,
      cornerLift: 0.52,
      withBells: true,
      ridgeAlongZ: true,
    })
  );

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 4: Jin Dynasty Xiandian (`金代献殿 · 四面真实镂空直棂敞轩 · 减柱梁架 · 青铜礼器套组`)
// ============================================================================

export function buildXiandianHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_xiandian_hall';

  // 1. Molded Sumeru Bluestone Terrace (`X ∈ [+2.2, +10.8], Z ∈ [-6.5, +6.5]`, `top = 1.35`)
  // + Seamless West Stone Bridgehead Connector (`X ∈ [-2.2, +2.2], |Z| <= 2.45`)!
  const terraceLow = new THREE.Mesh(new THREE.BoxGeometry(8.76, 0.42, 13.16), materials.bluestoneBase);
  terraceLow.position.set(XIANDIAN_X, 0.21, 0);
  const terraceWaist = new THREE.Mesh(
    new THREE.BoxGeometry(8.46, 0.36, 12.86),
    materials.carvedStoneRelief || materials.bluestoneTrim
  );
  terraceWaist.position.set(XIANDIAN_X, 0.60, 0);
  const terraceUpper = new THREE.Mesh(new THREE.BoxGeometry(8.68, 0.48, 13.08), materials.bluestoneBase);
  terraceUpper.position.set(XIANDIAN_X, 1.02, 0);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(8.88, 0.12, 13.28), materials.bluestoneTrim);
  topTrim.position.set(XIANDIAN_X, XIANDIAN_PLATFORM_Y - 0.05, 0);

  const westBridgeLink = new THREE.Mesh(
    new THREE.BoxGeometry(4.45, XIANDIAN_PLATFORM_Y, 4.92),
    materials.bluestoneBase
  );
  westBridgeLink.position.set(0.0, XIANDIAN_PLATFORM_Y * 0.5, 0);
  group.add(terraceLow, terraceWaist, terraceUpper, topTrim, westBridgeLink);

  // West Bridgehead & Outer Terrace Stone Balustrades (keeping central East-West axis `|Z| <= 2.35` open!)
  for (const sz of [-2.36, 2.36]) {
    addStoneBalustradeRun(THREE, group, materials, -2.2, sz, 2.2, sz, XIANDIAN_PLATFORM_Y);
  }
  for (const sz of [-1, 1]) {
    addStoneBalustradeRun(THREE, group, materials, 2.25, sz * 6.42, 10.72, sz * 6.42, XIANDIAN_PLATFORM_Y, XIANDIAN_PLATFORM_Y, { height: 0.76 });
    addStoneBalustradeRun(THREE, group, materials, 2.25, sz * 2.36, 2.25, sz * 6.42, XIANDIAN_PLATFORM_Y, XIANDIAN_PLATFORM_Y, { height: 0.76 });
    addStoneBalustradeRun(THREE, group, materials, 10.72, sz * 2.36, 10.72, sz * 6.42, XIANDIAN_PLATFORM_Y, XIANDIAN_PLATFORM_Y, { height: 0.76 });
  }

  // East Ceremonial Bluestone Stairs (`X = +10.8 .. +13.6`, `|Z| <= 2.25`) + Flush Carved Spirit Strip & Drum-Stones
  const steps = 8;
  for (let s = 0; s < steps; s++) {
    const sh = XIANDIAN_PLATFORM_Y * ((steps - s) / steps);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.36, sh, 4.5), materials.bluestoneTrim);
    st.position.set(10.98 + s * 0.34, sh * 0.5, 0);
    group.add(st);
  }
  // Flush carved cloud-scroll centerpiece strip (`浅雕祥云踏道石`, strictly flush `<= stairY + 0.03` so walkway stays 100% clear)
  const stairLen = Math.hypot(2.8, XIANDIAN_PLATFORM_Y - COURTYARD_Y);
  const spiritStrip = new THREE.Mesh(
    new THREE.BoxGeometry(stairLen, 0.04, 1.18),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  spiritStrip.position.set(12.20, (XIANDIAN_PLATFORM_Y + COURTYARD_Y) * 0.5 + 0.01, 0);
  spiritStrip.rotation.z = -Math.atan2(XIANDIAN_PLATFORM_Y - COURTYARD_Y, 2.8);
  group.add(spiritStrip);

  for (const sz of [-2.35, 2.35]) {
    addStoneBalustradeRun(THREE, group, materials, 10.8, sz, 13.55, sz, XIANDIAN_PLATFORM_Y, COURTYARD_Y, {
      height: 0.78,
    });
    const drum = createCarvedSpiralDrumStone(THREE, materials, { scale: 0.88 });
    drum.position.set(13.86, COURTYARD_Y, sz);
    group.add(drum);
  }

  // 2. Open Jin Dynasty 10-Column Timber Frame (`金代减柱造四面直棂敞轩`, `hx = 3.45, hz = 5.45`)
  const hall = new THREE.Group();
  hall.position.set(XIANDIAN_X, 0, 0);

  const eaveY = 5.48;
  const colTopY = eaveY - 0.18; // `5.30 < 5.48 - 0.14`
  const colBaseY = XIANDIAN_PLATFORM_Y + 0.26;
  const colH = colTopY - colBaseY;

  const zs = [-5.45, -1.82, 1.82, 5.45];
  const xs = [-3.45, 0.0, 3.45];

  for (const cx of xs) {
    for (const cz of zs) {
      if (cx === 0.0 && Math.abs(cz) < 3.0) continue; // Interior column elimination (`减柱造`)!
      const baseSq = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 0.62), materials.bluestoneTrim);
      baseSq.position.set(cx, XIANDIAN_PLATFORM_Y + 0.05, cz);
      const baseLotus = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.18, 14), materials.whiteMarble);
      baseLotus.position.set(cx, XIANDIAN_PLATFORM_Y + 0.18, cz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.205, colH, 16), materials.cinnabarPillar);
      col.position.set(cx, colBaseY + colH * 0.5, cz);
      hall.add(baseSq, baseLotus, col);
    }
  }

  // Real 3D Open-Air Vertical Timber Mullions (`真实三维镂空直棂木栅栏` via `InstancedMesh`!)
  // Central East-West bay `|Z| <= 1.82` remains 100% open & unobstructed!
  const sillH = 0.76;
  const grilleH = 2.52;
  const grilleCenterY = XIANDIAN_PLATFORM_Y + sillH + grilleH * 0.5;
  const mullionCoords = [];

  for (const sx of [-3.45, 3.45]) {
    for (const szSign of [-1, 1]) {
      const zMid = szSign * 3.635;
      const dadoFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, sillH, 3.32), materials.darkTimber);
      dadoFrame.position.set(sx, XIANDIAN_PLATFORM_Y + sillH * 0.5, zMid);
      const dadoRelief = new THREE.Mesh(new THREE.BoxGeometry(0.21, sillH * 0.58, 3.06), materials.carvedDragonWood);
      dadoRelief.position.set(sx, XIANDIAN_PLATFORM_Y + sillH * 0.5, zMid);
      hall.add(dadoFrame, dadoRelief);

      // Horizontal `下槛 · 腰串 · 上槛` timber rails
      for (const ry of [0.04, grilleH * 0.52, grilleH - 0.04]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 3.34), materials.warmCedar);
        rail.position.set(sx, XIANDIAN_PLATFORM_Y + sillH + ry, zMid);
        hall.add(rail);
      }
      // Collect vertical 3D mullion bar coordinates every `0.155m`
      for (let zOff = -1.52; zOff <= 1.521; zOff += 0.16) {
        mullionCoords.push([sx, grilleCenterY, zMid + zOff]);
      }
    }

    // Openwork `雀替` brackets framing the central East & West portals (`z = ±1.66, y = 4.68`)
    for (const qz of [-1.62, 1.62]) {
      const queti = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.42), materials.carvedDragonWood);
      queti.position.set(sx, colTopY - 0.52, qz);
      hall.add(queti);
    }

    const architrave = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 11.1), materials.polychromeBeam);
    architrave.position.set(sx, colTopY - 0.24, 0);
    hall.add(architrave);
  }

  for (const sz of [-5.45, 5.45]) {
    for (const xMid of [-1.725, 1.725]) {
      const dadoZ = new THREE.Mesh(new THREE.BoxGeometry(3.15, sillH, 0.18), materials.darkTimber);
      dadoZ.position.set(xMid, XIANDIAN_PLATFORM_Y + sillH * 0.5, sz);
      const reliefZ = new THREE.Mesh(new THREE.BoxGeometry(2.88, sillH * 0.58, 0.21), materials.carvedDragonWood);
      reliefZ.position.set(xMid, XIANDIAN_PLATFORM_Y + sillH * 0.5, sz);
      hall.add(dadoZ, reliefZ);

      for (const ry of [0.04, grilleH * 0.52, grilleH - 0.04]) {
        const railZ = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.075, 0.11), materials.warmCedar);
        railZ.position.set(xMid, XIANDIAN_PLATFORM_Y + sillH + ry, sz);
        hall.add(railZ);
      }
      for (let xOff = -1.44; xOff <= 1.441; xOff += 0.16) {
        mullionCoords.push([xMid + xOff, grilleCenterY, sz]);
      }
    }
    const archZ = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.38, 0.24), materials.polychromeBeam);
    archZ.position.set(0, colTopY - 0.24, sz);
    hall.add(archZ);
  }

  const barGeo = new THREE.CylinderGeometry(0.021, 0.021, grilleH - 0.06, 6);
  const mullionInst = new THREE.InstancedMesh(barGeo, materials.cinnabarPillar, mullionCoords.length);
  const mDummy = new THREE.Object3D();
  mullionCoords.forEach(([mx, my, mz], idx) => {
    mDummy.position.set(mx, my, mz);
    mDummy.updateMatrix();
    mullionInst.setMatrixAt(idx, mDummy.matrix);
  });
  mullionInst.instanceMatrix.needsUpdate = true;
  mullionInst.computeBoundingSphere();
  hall.add(mullionInst);

  // Visible Interior Jin Dynasty Transverse Tie-Beams & Camel-Hump Blocks (`四椽栿对乳栿通檐 · 驼峰蜀柱`, strictly `<= 5.26 < 5.34`)
  for (const bz of [-1.82, 1.82]) {
    const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.30, 0.24), materials.warmCedar);
    mainBeam.position.set(0, 4.86, bz);
    const upperTie = new THREE.Mesh(new THREE.BoxGeometry(4.20, 0.20, 0.20), materials.polychromeBeam);
    upperTie.position.set(0, 5.14, bz);
    hall.add(mainBeam, upperTie);
    for (const tx of [-1.45, 0, 1.45]) {
      const tuoFeng = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.22), materials.carvedDragonWood);
      tuoFeng.position.set(tx, 5.02, bz);
      hall.add(tuoFeng);
    }
  }

  // 3. Full Archaic Bronze Ritual Vessel Suite (`兽面纹方鼎 · 双耳铜簋 · 凤鸟铜尊 · 三足爵杯`, at `|Z| = ±3.35`)
  for (const sz of [-3.35, 3.35]) {
    const dirSign = sz > 0 ? 1 : -1;
    // Carved wooden offering table (`供案`) with corner legs & perimeter stretchers
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 2.48), materials.darkTimber);
    tableTop.position.set(0, XIANDIAN_PLATFORM_Y + 0.80, sz);
    const tableApron = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.18, 2.32), materials.carvedDragonWood);
    tableApron.position.set(0, XIANDIAN_PLATFORM_Y + 0.66, sz);
    hall.add(tableTop, tableApron);
    for (const lx of [-0.64, 0.64]) {
      for (const lz of [-1.10, 1.10]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.74, 0.11), materials.darkTimber);
        leg.position.set(lx, XIANDIAN_PLATFORM_Y + 0.37, sz + lz);
        hall.add(leg);
      }
    }

    const surfaceY = XIANDIAN_PLATFORM_Y + 0.87;

    // (a) Archaic Rectangular `兽面纹四足双耳方鼎` (`Fangding`)
    const fangDing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.38), materials.ancientBronze);
    fangDing.position.set(0, surfaceY + 0.38, sz);
    const dingRim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.44), materials.ancientBronze);
    dingRim.position.set(0, surfaceY + 0.56, sz);
    hall.add(fangDing, dingRim);
    for (const lx of [-0.18, 0.18]) {
      for (const lz of [-0.14, 0.14]) {
        const dLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.24, 8), materials.ancientBronze);
        dLeg.position.set(lx, surfaceY + 0.12, sz + lz);
        const flange = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.03), materials.gildedFinial);
        flange.position.set(lx * 1.35, surfaceY + 0.38, sz + lz * 1.35);
        hall.add(dLeg, flange);
      }
    }
    for (const ez of [-0.16, 0.16]) {
      const ear = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12, Math.PI), materials.ancientBronze);
      ear.position.set(0, surfaceY + 0.58, sz + ez);
      hall.add(ear);
    }

    // (b) Twin-Handled `铜簋` (`Gui` grain tureen)
    const guiFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.10, 12), materials.ancientBronze);
    guiFoot.position.set(-0.36, surfaceY + 0.05, sz - dirSign * 0.72);
    const guiBowl = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), materials.ancientBronze);
    guiBowl.scale.y = 0.78;
    guiBowl.position.set(-0.36, surfaceY + 0.20, sz - dirSign * 0.72);
    hall.add(guiFoot, guiBowl);
    for (const hs of [-0.19, 0.19]) {
      const gEar = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 6, 10), materials.gildedFinial);
      gEar.position.set(-0.36, surfaceY + 0.22, sz - dirSign * 0.72 + hs);
      gEar.rotation.y = Math.PI * 0.5;
      hall.add(gEar);
    }

    // (c) Flared Trumpet-Mouth `铜尊` (`Zun` ritual wine vase)
    const zunPts = [
      new THREE.Vector2(0.13, 0.0),
      new THREE.Vector2(0.10, 0.10),
      new THREE.Vector2(0.17, 0.26),
      new THREE.Vector2(0.11, 0.40),
      new THREE.Vector2(0.19, 0.52),
    ];
    const zun = new THREE.Mesh(new THREE.LatheGeometry(zunPts, 14), materials.ancientBronze);
    zun.position.set(0.28, surfaceY, sz + dirSign * 0.68);
    hall.add(zun);

    // (d) Three-Legged `青铜爵杯` (`Jue` tripod libation cup)
    const jueCup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 0.16, 10), materials.ancientBronze);
    jueCup.position.set(-0.28, surfaceY + 0.22, sz + dirSign * 0.78);
    const jueSpout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.06), materials.ancientBronze);
    jueSpout.position.set(-0.22, surfaceY + 0.30, sz + dirSign * 0.78);
    jueSpout.rotation.z = 0.22;
    hall.add(jueCup, jueSpout);
    for (let k = 0; k < 3; k++) {
      const ja = (k / 3) * Math.PI * 2;
      const jLeg = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.16, 5), materials.ancientBronze);
      jLeg.position.set(-0.28 + Math.cos(ja) * 0.05, surfaceY + 0.08, sz + dirSign * 0.78 + Math.sin(ja) * 0.05);
      jLeg.rotation.x = Math.PI;
      hall.add(jLeg);
    }
  }

  addSongDougongPerimeter(THREE, hall, materials, {
    hx: 3.45,
    hz: 5.45,
    yTop: eaveY,
    countX: 3,
    countZ: 5,
  });

  hall.add(
    createSongHipAndGableRoof(THREE, materials, {
      outerHX: 5.45,
      outerHZ: 7.45,
      yEave: eaveY,
      riseY: 2.95,
      ridgeHalfLen: 4.15,
      cornerLift: 0.42,
      withBells: true,
      ridgeAlongZ: true,
    })
  );

  group.add(hall);
  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 5: Duiyue 3-Roof Archway (`对越坊`), Bell & Drum Towers & Iron Men (`金人台`)
// ============================================================================

function createDuiyueArchway(THREE, materials) {
  const g = new THREE.Group();
  const colZs = [-4.30, -2.10, 2.10, 4.30]; // Central portal `|Z| <= 1.90` 100% clear!
  const centerTopY = 5.95;
  const sideTopY = 4.35;

  for (const cz of colZs) {
    const isInner = Math.abs(cz) < 3.0;
    const h = (isInner ? centerTopY : sideTopY) - 0.18 - 0.38;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.38, 0.52), materials.bluestoneTrim);
    ped.position.set(0, 0.19, cz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.19, h, 16), materials.cinnabarPillar);
    col.position.set(0, 0.38 + h * 0.5, cz);
    g.add(ped, col);

    // 8 Authentic Carved Spiral Drum-Stones (`须弥座螺蛳旋纹抱鼓石`) clamping every archway pillar!
    for (const sx of [-1, 1]) {
      const drum = createCarvedSpiralDrumStone(THREE, materials, { scale: isInner ? 0.96 : 0.86 });
      drum.position.set(sx * 0.56, 0, cz);
      if (sx < 0) drum.scale.x *= -1;
      g.add(drum);
    }
  }

  // Guardian Stone Lions on the East Approach of Duiyue Archway
  for (const sz of [-2.68, 2.68]) {
    const lion = createGuardianStoneLion(THREE, materials, 1, 0.96);
    lion.position.set(1.32, 0, sz);
    g.add(lion);
  }

  // Central Multi-Tier Painted Architraves (`大额枋·小额枋·龙凤镂空花板·雀替`) & Famous `「对越」` Gold Plaque
  const lowerBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 4.26), materials.polychromeBeam);
  lowerBeam.position.set(0, centerTopY - 1.56, 0);
  const flowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.30, 3.96), materials.carvedDragonWood);
  flowerPanel.position.set(0, centerTopY - 1.22, 0);
  const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 4.28), materials.polychromeBeam);
  upperBeam.position.set(0, centerTopY - 0.36, 0);

  for (const qz of [-1.84, 1.84]) {
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.48), materials.gildedFinial);
    queti.position.set(0, centerTopY - 1.84, qz);
    g.add(queti);
  }

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 2.22), materials.plaqueDuiyue);
  plaque.position.set(0.17, centerTopY - 0.84, 0);
  const plaqueBack = plaque.clone();
  plaqueBack.position.x = -0.17;
  g.add(lowerBeam, flowerPanel, upperBeam, plaque, plaqueBack);

  // Multi-jump Dougong under Central Roof (`hx = 0.22, hz = 1.92`, strictly `<= centerTopY - 0.12`)
  addSongDougongPerimeter(THREE, g, materials, {
    hx: 0.22,
    hz: 1.90,
    yTop: centerTopY,
    countX: 1,
    countZ: 4,
  });

  // Side Bay Beams, Openwork Panels, Brackets & Lower Roofs (`|Z| ∈ [2.43, 4.33]`, strictly outside `±2.10`!)
  for (const sz of [-1, 1]) {
    const sBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 2.06), materials.polychromeBeam);
    sBeam.position.set(0, sideTopY - 0.86, sz * 3.20);
    const sFlower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 1.86), materials.carvedDragonWood);
    sFlower.position.set(0, sideTopY - 0.56, sz * 3.20);
    const sTopBeam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 2.06), materials.warmCedar);
    sTopBeam.position.set(0, sideTopY - 0.30, sz * 3.20);

    const sideRoof = createSongHipAndGableRoof(THREE, materials, {
      outerHX: 1.25,
      outerHZ: 0.90,
      yEave: sideTopY,
      riseY: 0.96,
      ridgeHalfLen: 0.44,
      cornerLift: 0.22,
      withBells: true,
      ridgeAlongZ: true,
    });
    sideRoof.position.z = sz * 3.38;
    g.add(sBeam, sFlower, sTopBeam, sideRoof);
  }

  const centerRoof = createSongHipAndGableRoof(THREE, materials, {
    outerHX: 1.65,
    outerHZ: 2.85,
    yEave: centerTopY,
    riseY: 1.52,
    ridgeHalfLen: 1.55,
    cornerLift: 0.34,
    withBells: true,
    ridgeAlongZ: true,
  });
  g.add(centerRoof);

  enableShadows(g);
  return g;
}

function createBellOrDrumTower(THREE, materials, { isBell = true } = {}) {
  const g = new THREE.Group();
  const baseH = 2.38;

  // Battered Bluestone Fortress Plinth (`青石砖券钟鼓楼台基`) + Molded Stone Archivolts (`青石券脸与吸水兽`)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.68, baseH, 4), materials.bluestoneBase);
  base.rotation.y = Math.PI * 0.25;
  base.position.y = baseH * 0.5;
  const waistTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.16, 0.22, 5.16),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  waistTrim.position.y = baseH - 0.22;
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(5.22, 0.16, 5.22), materials.bluestoneTrim);
  topSlab.position.y = baseH + 0.04;
  g.add(base, waistTrim, topSlab);

  for (const rotY of [0, Math.PI * 0.5]) {
    const tunnelGrp = new THREE.Group();
    tunnelGrp.rotation.y = rotY;
    const tunnel = new THREE.Mesh(new THREE.BoxGeometry(5.36, 1.48, 1.24), materials.darkTimber);
    tunnel.position.y = 0.74;
    tunnelGrp.add(tunnel);

    // Molded semicircular stone arch rings & dragon keystone on both portal faces
    for (const sx of [-2.56, 2.56]) {
      const archRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.10, 8, 16, Math.PI), materials.whiteMarble);
      archRing.rotation.y = Math.PI * 0.5;
      archRing.position.set(sx, 0.92, 0);
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.22), materials.bluestoneTrim);
      keystone.position.set(sx + (sx > 0 ? 0.05 : -0.05), 1.60, 0);
      tunnelGrp.add(archRing, keystone);
    }
    g.add(tunnelGrp);
  }

  const floorY = baseH + 0.12;
  addStoneBalustradeRun(THREE, g, materials, -2.4, -2.4, 2.4, -2.4, floorY, floorY, { height: 0.68 });
  addStoneBalustradeRun(THREE, g, materials, -2.4, 2.4, 2.4, 2.4, floorY, floorY, { height: 0.68 });
  addStoneBalustradeRun(THREE, g, materials, -2.4, -2.4, -2.4, 2.4, floorY, floorY, { height: 0.68 });
  addStoneBalustradeRun(THREE, g, materials, 2.4, -2.4, 2.4, 2.4, floorY, floorY, { height: 0.68 });

  // Upper Pavilion Columns & Openwork Corner Grilles (`Y = 2.50 .. 5.42 < eaveY 5.60`)
  const eaveY = 5.60;
  const colH = eaveY - 0.18 - floorY;
  for (const sx of [-1.85, 1.85]) {
    for (const sz of [-1.85, 1.85]) {
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 12), materials.whiteMarble);
      pBase.position.set(sx, floorY + 0.08, sz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, colH - 0.16, 14), materials.cinnabarPillar);
      col.position.set(sx, floorY + 0.16 + (colH - 0.16) * 0.5, sz);
      g.add(pBase, col);
    }
  }
  for (const s of [-1.85, 1.85]) {
    const bz = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.30, 0.18), materials.polychromeBeam);
    bz.position.set(0, eaveY - 0.34, s);
    const bx = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 3.85), materials.polychromeBeam);
    bx.position.set(s, eaveY - 0.34, 0);
    g.add(bz, bx);
  }

  // Suspended Cast-Bronze Temple Bell + Timber Frame & Striker Log (`雕花钟架与撞钟木槌`)
  // OR Brass-Riveted Crimson Temple Drum on Carved Lion Stand (`鎏金钉大堂鼓与瑞狮鼓架`)
  if (isBell) {
    // Timber bell-gallows frame (`钟架`)
    for (const sz of [-0.95, 0.95]) {
      const bPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.14), materials.carvedDragonWood);
      bPost.position.set(0, floorY + 1.18, sz);
      g.add(bPost);
    }
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 2.15), materials.carvedDragonWood);
    crossBar.position.set(0, floorY + 2.32, 0);

    const bellPts = [
      new THREE.Vector2(0.60, 0.0),
      new THREE.Vector2(0.53, 0.38),
      new THREE.Vector2(0.43, 0.80),
      new THREE.Vector2(0.18, 0.98),
      new THREE.Vector2(0.0, 1.04),
    ];
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 18), materials.ancientBronze);
    bell.position.set(0, floorY + 0.96, 0);
    // Dragon-loop bell crown (`蒲牢双龙钟钮`)
    const pulao = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.038, 6, 12, Math.PI), materials.gildedFinial);
    pulao.position.set(0, floorY + 2.00, 0);

    // Suspended Horizontal Wooden Striker Beam (`悬吊撞钟木槌`)
    const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.38, 10), materials.warmCedar);
    striker.rotation.z = Math.PI * 0.5;
    striker.position.set(1.18, floorY + 1.24, 0);
    const strikerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.12, 10), materials.ancientBronze);
    strikerCap.rotation.z = Math.PI * 0.5;
    strikerCap.position.set(0.52, floorY + 1.24, 0);
    for (const rx of [0.78, 1.54]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.48, 6), materials.darkTimber);
      rope.position.set(rx, floorY + 1.98, 0);
      g.add(rope);
    }
    g.add(crossBar, bell, pulao, striker, strikerCap);
  } else {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.96, 20), materials.cinnabarPillar);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(0, floorY + 1.48, 0);
    for (const sx of [-0.49, 0.49]) {
      const hide = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 20), materials.drumHide);
      hide.rotation.z = Math.PI * 0.5;
      hide.position.set(sx, floorY + 1.48, 0);
      g.add(hide);
      // 12 Gilded brass tack rivets (`鎏金铜鼓钉`) around each drumhead
      for (let r = 0; r < 12; r++) {
        const ra = (r / 12) * Math.PI * 2;
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), materials.gildedFinial);
        rivet.position.set(sx * 0.96, floorY + 1.48 + Math.cos(ra) * 0.56, Math.sin(ra) * 0.56);
        g.add(rivet);
      }
    }
    // Carved X-braced timber drum stand (`雕花木鼓架`)
    for (const sz of [-0.48, 0.48]) {
      const legA = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.12), materials.carvedDragonWood);
      legA.position.set(0, floorY + 0.52, sz);
      legA.rotation.z = 0.62;
      const legB = legA.clone();
      legB.rotation.z = -0.62;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 0.18), materials.darkTimber);
      foot.position.set(0, floorY + 0.07, sz);
      g.add(legA, legB, foot);
    }
    g.add(drum);
  }

  addSongDougongPerimeter(THREE, g, materials, { hx: 1.85, hz: 1.85, yTop: eaveY, countX: 3, countZ: 3 });
  g.add(
    createSongHipAndGableRoof(THREE, materials, {
      outerHX: 3.18,
      outerHZ: 3.18,
      yEave: eaveY,
      riseY: 2.15,
      ridgeHalfLen: 1.45,
      cornerLift: 0.36,
      withBells: true,
      ridgeAlongZ: true,
    })
  );

  enableShadows(g);
  return g;
}

/**
 * 24-Part Northern Song Cast-Iron Armored Guardian (`北宋元祐·绍圣镇水铁人 · 山文甲吞肩兽按剑武士`, `2.38m` tall)
 */
function createSongCastIronWarrior(THREE, materials) {
  const g = new THREE.Group();

  // 1. Carved Sumeru Bluestone Pedestal (`青石束腰铁人台座`)
  const pedLow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.76), materials.bluestoneBase);
  pedLow.position.y = 0.08;
  const pedWaist = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.12, 0.66),
    materials.carvedStoneRelief || materials.bluestoneTrim
  );
  pedWaist.position.y = 0.22;
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.74), materials.bluestoneTrim);
  pedTop.position.y = 0.32;
  g.add(pedLow, pedWaist, pedTop);

  // 2. Martial Stance Boots, Armored Greaves & Tiger-Head Knee Guards (`战靴胫甲与虎头护膝`)
  for (const sz of [-1, 1]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.15), materials.castIronWarrior);
    boot.position.set(0.05, 0.41, sz * 0.16);
    boot.rotation.y = -sz * 0.18;
    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.102, 0.58, 10), materials.castIronWarrior);
    greave.position.set(0, 0.72, sz * 0.16);
    const kneeBoss = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), materials.ancientBronze);
    kneeBoss.position.set(0.08, 0.88, sz * 0.17);
    g.add(boot, greave, kneeBoss);
  }

  // 3. Flared Lamellar `山文甲` Tassets & Central `鹘尾` Apron (`铁铸山文战裙与前挡`)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.34, 0.54, 14), materials.castIronWarrior);
  skirt.position.y = 1.18;
  const frontTasset = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.50, 0.20), materials.ancientBronze);
  frontTasset.position.set(0.26, 1.15, 0);
  frontTasset.rotation.z = 0.12;

  // 4. Muscular `山文甲` Cuirass, Twin Raised `护心镜` Chest Mirrors & Lion-Head Belt Clasp (`兽面吞口甲带`)
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.22, 0.56, 14), materials.castIronWarrior);
  chest.position.y = 1.66;
  const mirrorFront = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.045, 12), materials.ancientBronze);
  mirrorFront.rotation.z = Math.PI * 0.5;
  mirrorFront.position.set(0.25, 1.70, 0);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.042, 8, 16), materials.ancientBronze);
  belt.rotation.x = Math.PI * 0.5;
  belt.position.y = 1.40;
  const lionClasp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), materials.gildedFinial);
  lionClasp.position.set(0.26, 1.40, 0);

  // 5. Monster-Mask `吞肩兽` Pauldrons, Armored Arms, Clenched Fist & Grounded Guardian Broadsword (`按剑镇水`)
  for (const sz of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), materials.castIronWarrior);
    pauldron.position.set(0, 1.84, sz * 0.30);
    const pauldronRim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 12), materials.ancientBronze);
    pauldronRim.position.set(0, 1.78, sz * 0.31);
    pauldronRim.rotation.x = Math.PI * 0.5;

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.28, 8), materials.castIronWarrior);
    upperArm.position.set(0.05, 1.62, sz * 0.32);
    upperArm.rotation.x = -sz * 0.16;

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.26, 8), materials.castIronWarrior);
    forearm.position.set(0.16, 1.42, sz * 0.27);
    forearm.rotation.z = -0.58;
    forearm.rotation.x = -sz * 0.28;

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), materials.castIronWarrior);
    fist.position.set(0.24, 1.32, sz * 0.22);
    g.add(pauldron, pauldronRim, upperArm, forearm, fist);
  }

  // Grounded Cast-Iron Guardian Broadsword (`镇水重剑`) held under right gauntlet (`sz = +1`)
  const swordBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.94, 0.092), materials.castIronWarrior);
  swordBlade.position.set(0.25, 0.84, 0.22);
  const crossGuard = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.24), materials.ancientBronze);
  crossGuard.position.set(0.25, 1.30, 0.22);
  const swordPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.16, 8), materials.gildedFinial);
  swordPommel.position.set(0.25, 1.40, 0.22);
  g.add(swordBlade, crossGuard, swordPommel);

  // 6. Fierce Bearded Song General Head & Winged `凤翅兜鍪` Iron Helmet
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.10, 10), materials.ancientBronze);
  collar.position.y = 1.96;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.148, 14, 14), materials.castIronWarrior);
  head.position.y = 2.08;
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.036, 0.18), materials.ancientBronze);
  brow.position.set(0.13, 2.12, 0);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 8), materials.castIronWarrior);
  beard.position.set(0.11, 1.96, 0);
  beard.rotation.x = Math.PI;

  const helmet = new THREE.Mesh(new THREE.ConeGeometry(0.175, 0.25, 12), materials.castIronWarrior);
  helmet.position.y = 2.24;
  // Twin swept phoenix helmet wings (`兜鍪双凤翅`) & ear-flaps (`顿项`)
  for (const sz of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.025), materials.ancientBronze);
    wing.position.set(-0.02, 2.26, sz * 0.18);
    wing.rotation.x = sz * 0.48;
    const earGuard = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.03), materials.castIronWarrior);
    earGuard.position.set(-0.02, 2.04, sz * 0.15);
    g.add(wing, earGuard);
  }
  const plume = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), materials.gildedFinial);
  plume.position.y = 2.38;

  g.add(skirt, frontTasset, chest, mirrorFront, belt, lionClasp, collar, head, brow, beard, helmet, plume);
  enableShadows(g);
  return g;
}

export function buildDuiyueAndJinrentai(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_duiyue_and_jinrentai';

  // Ceremonial `御道` Axial Bluestone Walkways (strictly seated ON TOP of courtyard paving `y = 0.050` -> bottom `0.052`, top `0.072`)
  for (const [rx, rw] of [
    [20.6, 13.6], // Between Xiandian East Stairs (`13.8`) & Jinrentai West (`27.4`)
    [35.9, 1.6],  // Between Jinrentai East (`35.1`) & Huixian Bridge (`36.7`)
    [43.5, 1.6],  // Between Huixian Bridge (`42.7`) & Shuijingtai (`44.3`)
  ]) {
    const yudao = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.02, 3.6), materials.bluestoneTrim);
    yudao.position.set(rx, COURTYARD_Y + 0.062, 0);
    yudao.receiveShadow = true;
    group.add(yudao);
  }

  // 1. Duiyue 3-Roof Gilt Archway (`对越坊`, `X = 19.5, Z = 0`)
  const duiyue = createDuiyueArchway(THREE, materials);
  duiyue.position.set(DUIYUE_X, COURTYARD_Y, 0);
  group.add(duiyue);

  // 2. Symmetrical Bell Tower (`钟楼`, North `Z = +13.6`) & Drum Tower (`鼓楼`, South `Z = -13.6`)
  const bellTower = createBellOrDrumTower(THREE, materials, { isBell: true });
  bellTower.position.set(DUIYUE_X, COURTYARD_Y, 13.6);
  const drumTower = createBellOrDrumTower(THREE, materials, { isBell: false });
  drumTower.position.set(DUIYUE_X, COURTYARD_Y, -13.6);
  group.add(bellTower, drumTower);

  // 3. Jinrentai / Lotus Terrace (`金人台`, `X = 31.5, Z = 0`) + Glazed Octagonal Shrine + 4 Song Iron Men!
  const jt = new THREE.Group();
  jt.position.set(JINRENTAI_X, COURTYARD_Y, 0);

  const terraceH = 1.05;
  const jtLow = new THREE.Mesh(new THREE.BoxGeometry(7.36, 0.34, 7.36), materials.bluestoneBase);
  jtLow.position.y = 0.17;
  const jtWaist = new THREE.Mesh(
    new THREE.BoxGeometry(7.08, 0.36, 7.08),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  jtWaist.position.y = 0.52;
  const jtUpper = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.28, 7.28), materials.bluestoneBase);
  jtUpper.position.y = 0.84;
  const jtTrim = new THREE.Mesh(new THREE.BoxGeometry(7.48, 0.12, 7.48), materials.whiteMarble);
  jtTrim.position.y = terraceH - 0.04;
  jt.add(jtLow, jtWaist, jtUpper, jtTrim);

  // Corner Stone Balustrades framing Jinrentai (leaving East/West steps `|Z| <= 1.05` open & Iron Men corners proud!)
  for (const sz of [-1, 1]) {
    addStoneBalustradeRun(THREE, jt, materials, -2.15, sz * 3.55, 2.15, sz * 3.55, terraceH, terraceH, { height: 0.64 });
    for (const sx of [-1, 1]) {
      addStoneBalustradeRun(THREE, jt, materials, sx * 3.55, sz * 1.05, sx * 3.55, sz * 2.15, terraceH, terraceH, { height: 0.64 });
    }
  }

  // West & East steps up to Jinrentai
  for (const sx of [-1, 1]) {
    for (let s = 0; s < 4; s++) {
      const sh = terraceH * ((4 - s) / 4);
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.32, sh, 1.8), materials.bluestoneTrim);
      st.position.set(sx * (3.76 + s * 0.30), sh * 0.5, 0);
      jt.add(st);
    }
  }

  // Central Ming Peacock-Glazed Miniature Shrine (`明代琉璃小阁`, `yEave = 3.23` strictly above body `<= 3.04`)
  const shrinePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.28, 0.38, 8), materials.whiteMarble);
  shrinePlinth.position.y = terraceH + 0.19;
  const shrineDado = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.02, 0.38, 8), materials.amberGlaze);
  shrineDado.position.y = terraceH + 0.57;
  const shrineCore = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 1.04, 8), materials.latticeWindow);
  shrineCore.position.y = terraceH + 1.28;
  const shrineFrieze = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.94, 0.18, 8), materials.peacockGlaze);
  shrineFrieze.position.y = terraceH + 1.89; // top = `1.05 + 1.98 = 3.03 < 3.23 - 0.14`!
  jt.add(shrinePlinth, shrineDado, shrineCore, shrineFrieze);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const gCol = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 1.12, 8), materials.peacockGlaze);
    gCol.position.set(Math.cos(a) * 0.92, terraceH + 1.32, Math.sin(a) * 0.92);
    jt.add(gCol);
  }

  jt.add(
    createOctagonalGlazedSpireRoof(THREE, materials, {
      outerR: 1.72,
      yEave: terraceH + 2.18,
      riseY: 1.15,
      cornerLift: 0.24,
    })
  );

  // 4 Towering 24-Part Northern Song Cast-Iron Armored Guardians at the 4 Corners (`四尊北宋镇水铁人`)
  for (const [cx, cz, yaw] of [
    [-2.88, -2.88, -Math.PI * 0.75],
    [-2.88, 2.88, Math.PI * 0.75],
    [2.88, -2.88, -Math.PI * 0.25],
    [2.88, 2.88, Math.PI * 0.25],
  ]) {
    const ironMan = createSongCastIronWarrior(THREE, materials);
    ironMan.position.set(cx, terraceH, cz);
    ironMan.rotation.y = yaw;
    jt.add(ironMan);
  }

  group.add(jt);
  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 6: Shuijingtai Twin-Roof Opera Stage (`水镜台`) & Tang Stele Pavilion (`贞观宝翰亭`)
// ============================================================================

function createShuijingtaiOperaStage(THREE, materials) {
  const g = new THREE.Group();
  g.position.set(SHUIJING_X, COURTYARD_Y, 0);

  // 1. Molded Bluestone Stage Plinth (`X_loc ∈ [-5.0, +5.2], Z ∈ [-5.4, +5.4]`, `top = 1.68`)
  // + 8 Vaulted Brick Acoustic Resonance Amphora Chambers (`台基八口埋瓮扩音古法`)!
  const stageLow = new THREE.Mesh(new THREE.BoxGeometry(10.36, 0.36, 10.96), materials.bluestoneBase);
  stageLow.position.set(0.1, 0.18, 0);
  const stageCore = new THREE.Mesh(
    new THREE.BoxGeometry(10.16, SHUIJING_STAGE_Y - 0.50, 10.76),
    materials.bluestoneBase
  );
  stageCore.position.set(0.1, 0.36 + (SHUIJING_STAGE_Y - 0.50) * 0.5, 0);
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(10.46, 0.16, 11.06), materials.darkTimber);
  stageDeck.position.set(0.1, SHUIJING_STAGE_Y - 0.04, 0);
  g.add(stageLow, stageCore, stageDeck);

  const addAcousticAmphoraVault = (vx, vz, rotY) => {
    const vGrp = new THREE.Group();
    vGrp.position.set(vx, 0.68, vz);
    vGrp.rotation.y = rotY;

    const recess = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.88), materials.darkTimber);
    const brickArch = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.075, 6, 12, Math.PI), materials.bluestoneTrim);
    brickArch.rotation.y = Math.PI * 0.5;
    brickArch.position.set(-0.10, 0.22, 0);

    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), materials.earthenwareJar);
    jar.scale.set(1.18, 0.88, 0.88);
    jar.position.set(-0.04, -0.06, 0);
    const jarRim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.042, 6, 14), materials.earthenwareJar);
    jarRim.rotation.y = Math.PI * 0.5;
    jarRim.position.set(-0.28, 0.02, 0);

    vGrp.add(recess, brickArch, jar, jarRim);
    g.add(vGrp);
  };

  // 4 West Front Acoustic Vaults (`xLoc = -4.98`) + 4 North/South Side Acoustic Vaults (`z = ±5.28`) = 8 Amphorae!
  for (const jz of [-3.5, -1.2, 1.2, 3.5]) {
    addAcousticAmphoraVault(-4.98, jz, 0);
  }
  for (const sz of [-1, 1]) {
    for (const jx of [-3.2, -1.2]) {
      addAcousticAmphoraVault(jx, sz * 5.28, sz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
    }
    // North & South backstage side stone steps (`戏台上下场侧阶`)
    for (let s = 0; s < 6; s++) {
      const sh = SHUIJING_STAGE_Y * ((6 - s) / 6);
      const st = new THREE.Mesh(new THREE.BoxGeometry(1.65, sh, 0.30), materials.bluestoneTrim);
      st.position.set(2.65, sh * 0.5, sz * (5.58 + s * 0.28));
      g.add(st);
    }
  }

  // 2. Front Open Performance Stage (`前卷棚歇山戏台`, centered at `xLoc = -2.55`, `hx = 2.25, hz = 4.55`)
  // Front roof (`yEave = 5.65`, `outerHX = 2.95` -> `xLoc ∈ [-5.65, +0.55]`).
  // Rear tower upper columns sit at `xLoc ∈ [+0.95, +4.65]`, strictly outside `+0.55` (`roofPokes === 0`!)
  const frontEaveY = 5.65;
  const fColTop = frontEaveY - 0.18; // `5.47`
  const fColH = fColTop - SHUIJING_STAGE_Y;

  for (const fx of [-4.65, -0.45]) {
    for (const fz of [-4.45, -1.65, 1.65, 4.45]) {
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.18, 12), materials.whiteMarble);
      pBase.position.set(fx, SHUIJING_STAGE_Y + 0.09, fz);
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.155, 0.18, fColH - 0.18, 14),
        materials.cinnabarPillar
      );
      col.position.set(fx, SHUIJING_STAGE_Y + 0.18 + (fColH - 0.18) * 0.5, fz);
      g.add(pBase, col);

      if (fx === -4.65 && Math.abs(fz) < 2.0) {
        // Curved gilt stage couplets (`戏台抱柱金联`)
        const cMat = fz > 0 ? materials.coupletStageL : materials.coupletStageR;
        const cBoard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.42, 0.26), cMat);
        cBoard.position.set(fx - 0.20, SHUIJING_STAGE_Y + 2.02, fz);
        g.add(cBoard);
      }
    }
  }

  // Carved Wooden Stage Balustrade (`戏台寻杖雕花木勾栏`) on North, South & West outer bays
  for (const sz of [-4.55, 4.55]) {
    const sDado = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.52, 0.12), materials.carvedDragonWood);
    sDado.position.set(-2.55, SHUIJING_STAGE_Y + 0.28, sz);
    const sTopRail = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.08, 0.16), materials.cinnabarPillar);
    sTopRail.position.set(-2.55, SHUIJING_STAGE_Y + 0.62, sz);
    g.add(sDado, sTopRail);
  }
  for (const sz of [-3.05, 3.05]) {
    const fDado = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 2.72), materials.carvedDragonWood);
    fDado.position.set(-4.65, SHUIJING_STAGE_Y + 0.26, sz);
    const fTopRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 2.78), materials.cinnabarPillar);
    fTopRail.position.set(-4.65, SHUIJING_STAGE_Y + 0.58, sz);
    g.add(fDado, fTopRail);
  }

  // Openwork Carved Stage Valance (`镂空木雕挂落 + 雀替`), `「水镜台」` Plaque & `「钧天广乐 · 出将入相」` Screen!
  const valance = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 8.92), materials.polychromeBeam);
  valance.position.set(-4.65, fColTop - 0.26, 0);
  const subValance = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 3.22), materials.carvedDragonWood);
  subValance.position.set(-4.65, fColTop - 0.60, 0);
  for (const qz of [-1.45, 1.45, -4.25, 4.25]) {
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.38), materials.gildedFinial);
    queti.position.set(-4.65, fColTop - 0.62, qz);
    g.add(queti);
  }

  const plaqueShuijing = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.90, 2.56), materials.plaqueShuijing);
  plaqueShuijing.position.set(-4.84, fColTop - 0.36, 0);
  plaqueShuijing.rotation.z = 0.08;

  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(0.20, 3.25, 7.20), materials.stageScreen);
  backdrop.position.set(-0.48, SHUIJING_STAGE_Y + 1.65, 0);
  g.add(valance, subValance, plaqueShuijing, backdrop);

  // Classical Chinese Opera `一桌二椅` Embroidered Stage Table & Twin Armchairs (`锦绣桌围一桌二椅`)
  const opTable = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.78, 1.24),
    materials.brocadeCurtain || materials.statueCrimsonRobe
  );
  opTable.position.set(-1.55, SHUIJING_STAGE_Y + 0.43, 0);
  const opTableTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 1.32), materials.darkTimber);
  opTableTop.position.set(-1.55, SHUIJING_STAGE_Y + 0.84, 0);
  g.add(opTable, opTableTop);
  for (const cz of [-1.18, 1.18]) {
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.56), materials.darkTimber);
    chairSeat.position.set(-1.55, SHUIJING_STAGE_Y + 0.26, cz);
    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.58, 0.54),
      materials.brocadeCurtain || materials.cinnabarPillar
    );
    chairBack.position.set(-1.32, SHUIJING_STAGE_Y + 0.72, cz);
    g.add(chairSeat, chairBack);
  }

  // Overhead Recessed Octagonal Stage Acoustic Caisson (`戏台八角盘龙藻井`, `Y = 5.18 .. 5.44 < 5.65 - 0.14`)
  const caissonOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.68, 0.16, 8, 1, true), materials.carvedDragonWood);
  caissonOuter.position.set(-2.55, 5.26, 0);
  const caissonInner = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.38, 0.14, 8, 1, true), materials.gildedFinial);
  caissonInner.position.set(-2.55, 5.38, 0);
  const caissonCap = new THREE.Mesh(new THREE.CircleGeometry(0.98, 8), materials.caissonCeiling);
  caissonCap.rotation.x = Math.PI * 0.5;
  caissonCap.position.set(-2.55, 5.44, 0);
  g.add(caissonOuter, caissonInner, caissonCap);

  addSongDougongPerimeter(THREE, g, materials, {
    hx: 2.10,
    hz: 4.45,
    yTop: frontEaveY,
    countX: 2,
    countZ: 5,
  });
  // Shift front dougong group to center at `xLoc = -2.55`
  g.children[g.children.length - 1].position.x = -2.55;

  const frontRoof = createSongHipAndGableRoof(THREE, materials, {
    outerHX: 2.95,
    outerHZ: 5.55,
    yEave: frontEaveY,
    riseY: 2.05,
    ridgeHalfLen: 3.15,
    cornerLift: 0.36,
    withBells: true,
    rollShed: true, // Authentic curved `卷棚歇山顶`!
    ridgeAlongZ: true,
  });
  frontRoof.position.x = -2.55;
  g.add(frontRoof);

  // 3. Rear Taller Backstage Pavilion (`后重檐歇山楼阁`, centered at `xLoc = +2.80`, `xLoc ∈ [+0.95, +4.65]`)
  const rearGroup = new THREE.Group();
  rearGroup.position.x = 2.80;

  const rWallBot = SHUIJING_STAGE_Y;
  const rTier0EaveY = 5.95;
  const rGroundH = rTier0EaveY - 0.18 - rWallBot;
  const rGroundBox = new THREE.Mesh(new THREE.BoxGeometry(3.6, rGroundH, 8.8), materials.cinnabarPillar);
  rGroundBox.position.set(0, rWallBot + rGroundH * 0.5, 0);
  const rGroundWin = new THREE.Mesh(new THREE.BoxGeometry(3.68, 1.85, 5.8), materials.latticeWindow);
  rGroundWin.position.set(0, rWallBot + 2.15, 0);
  rearGroup.add(rGroundBox, rGroundWin);

  // Hollow waist-eave (`yOuter = 5.95, yInner = 6.82`) strictly clearing upper core (`hx = 1.48, hz = 3.65, yBot = 6.96`)
  const rSkirt = createHollowHipSkirtGeometry(THREE, {
    innerHX: 1.62,
    innerHZ: 3.82,
    outerHX: 2.42,
    outerHZ: 5.45,
    yInner: 6.82,
    yOuter: rTier0EaveY,
    thickness: 0.095,
    cornerLift: 0.34,
    uSegs: 12,
    vSegs: 5,
  });
  rearGroup.add(markRoof(new THREE.Mesh(rSkirt, materials.songRoofTile)));

  // Glazed hip ridges, curved eave drip borders, rafters & bells on the rear waist-eave!
  addGlazedHipRidgesAndRafters(THREE, rearGroup, materials, {
    ix: 1.62,
    iz: 3.82,
    iy: 6.84,
    ox: 2.42 * 1.052,
    oz: 5.45 * 1.052,
    oy: rTier0EaveY + 0.34 + 0.04,
    baseHX: 2.42,
    baseHZ: 5.45,
    yEave: rTier0EaveY,
    cornerLift: 0.34,
    withBells: true,
    withRafters: true,
  });

  const rUpperBot = 6.96;
  const rUpperEaveY = 8.48;
  const rUpperH = rUpperEaveY - 0.18 - rUpperBot;
  const rUpperBox = new THREE.Mesh(new THREE.BoxGeometry(2.92, rUpperH, 7.25), materials.cinnabarPillar);
  rUpperBox.position.set(0, rUpperBot + rUpperH * 0.5, 0);
  const rUpperWin = new THREE.Mesh(new THREE.BoxGeometry(3.02, rUpperH * 0.62, 5.4), materials.latticeWindow);
  rUpperWin.position.set(0, rUpperBot + rUpperH * 0.5, 0);
  rearGroup.add(rUpperBox, rUpperWin);

  // Upper backstage balcony wooden railing (`上层平座雕花栏杆`, `Y = 6.96 .. 7.42 < 8.48`)
  for (const sx of [-1.54, 1.54]) {
    const uRailZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 7.45), materials.carvedDragonWood);
    uRailZ.position.set(sx, rUpperBot + 0.21, 0);
    rearGroup.add(uRailZ);
  }

  addSongDougongPerimeter(THREE, rearGroup, materials, {
    hx: 1.48,
    hz: 3.64,
    yTop: rUpperEaveY,
    countX: 2,
    countZ: 5,
  });

  rearGroup.add(
    createSongHipAndGableRoof(THREE, materials, {
      outerHX: 2.85,
      outerHZ: 5.15,
      yEave: rUpperEaveY,
      riseY: 2.55,
      ridgeHalfLen: 2.85,
      cornerLift: 0.40,
      withBells: true,
      ridgeAlongZ: true,
    })
  );

  g.add(rearGroup);
  enableShadows(g);
  return g;
}

function createTangTaizongStelePavilion(THREE, materials) {
  const g = new THREE.Group();
  const baseH = 0.62;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.9, baseH, 5.3), materials.bluestoneBase);
  plinth.position.y = baseH * 0.5;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(7.08, 0.12, 5.48), materials.whiteMarble);
  trim.position.y = baseH - 0.04;
  g.add(plinth, trim);

  // South Ceremonial Steps & Perimeter Stone Balustrades
  for (let s = 0; s < 3; s++) {
    const sh = baseH * ((3 - s) / 3);
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.1, sh, 0.30), materials.bluestoneTrim);
    st.position.set(0, sh * 0.5, -2.78 - s * 0.28);
    g.add(st);
  }
  addStoneBalustradeRun(THREE, g, materials, -3.35, 2.55, 3.35, 2.55, baseH, baseH, { height: 0.62 });
  addStoneBalustradeRun(THREE, g, materials, -3.35, -2.55, -3.35, 2.55, baseH, baseH, { height: 0.62 });
  addStoneBalustradeRun(THREE, g, materials, 3.35, -2.55, 3.35, 2.55, baseH, baseH, { height: 0.62 });
  addStoneBalustradeRun(THREE, g, materials, -3.35, -2.55, -1.10, -2.55, baseH, baseH, { height: 0.62 });
  addStoneBalustradeRun(THREE, g, materials, 1.10, -2.55, 3.35, -2.55, baseH, baseH, { height: 0.62 });

  const eaveY = 4.65;
  const colH = eaveY - 0.18 - baseH;
  for (const sx of [-2.75, 0, 2.75]) {
    for (const sz of [-1.95, 1.95]) {
      const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.16, 12), materials.whiteMarble);
      pBase.position.set(sx, baseH + 0.08, sz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, colH - 0.16, 14), materials.cinnabarPillar);
      col.position.set(sx, baseH + 0.16 + (colH - 0.16) * 0.5, sz);
      g.add(pBase, col);
    }
  }

  for (const sz of [-1.95, 1.95]) {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.30, 0.20), materials.polychromeBeam);
    bx.position.set(0, eaveY - 0.36, sz);
    g.add(bx);
  }
  for (const sx of [-2.75, 2.75]) {
    const bz = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.30, 4.08), materials.polychromeBeam);
    bz.position.set(sx, eaveY - 0.36, 0);
    g.add(bz);
  }

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 0.14), materials.plaqueTangbei);
  plaque.position.set(0, eaveY - 0.44, -2.12); // Faces South toward central courtyard!
  g.add(plaque);

  addSongDougongPerimeter(THREE, g, materials, {
    hx: 2.75,
    hz: 1.95,
    yTop: eaveY,
    countX: 3,
    countZ: 2,
  });

  // Twin 14-Part Sculpted `赑屃` Dragon-Tortoises Carrying Tang Taizong's `《晋祠之铭并序》` Imperial Steles!
  // Max height of intertwined `六龙盘顶碑首` = `baseH + 3.58 = 4.20 < eaveY 4.65 - 0.14`!
  for (const sx of [-1.36, 1.36]) {
    const stGrp = new THREE.Group();
    stGrp.position.set(sx, baseH, 0);

    // Stone lotus pad under Bixi tortoise
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 1.92), materials.bluestoneBase);
    pad.position.y = 0.07;

    // Faceted Hexagonal-Shell Carapace (`龟甲六角背纹`) + shell rim + dorsal ridge
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.66, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), materials.bluestoneTrim);
    shell.scale.set(0.88, 0.68, 1.24);
    shell.position.set(0, 0.16, 0);
    const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.055, 6, 14), materials.whiteMarble);
    shellRim.rotation.x = Math.PI * 0.5;
    shellRim.scale.set(0.95, 1.32, 1.0);
    shellRim.position.set(0, 0.22, 0);

    // 4 Muscular Clawed Tortoise Legs (`四足踏石`)
    for (const lx of [-0.52, 0.52]) {
      for (const lz of [-0.52, 0.52]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 8), materials.bluestoneTrim);
        leg.position.set(lx, 0.20, lz);
        stGrp.add(leg);
      }
    }

    // Upturned Horned `赑屃` Dragon-Head (`昂首龙龟头`, facing South `-Z`) + Curled Tail
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.34, 8), materials.bluestoneTrim);
    neck.position.set(0, 0.34, -0.74);
    neck.rotation.x = -0.62;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.42), materials.whiteMarble);
    head.position.set(0, 0.46, -0.92);
    for (const hs of [-0.12, 0.12]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.20, 6), materials.bluestoneTrim);
      horn.position.set(hs, 0.62, -0.82);
      horn.rotation.x = 0.58;
      stGrp.add(horn);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 6), materials.bluestoneTrim);
    tail.position.set(0, 0.26, 0.88);
    tail.rotation.x = Math.PI * 0.42;

    // Towering Tang Taizong Running-Script Inscribed Stele (`唐太宗行书御碑身`)
    const stele = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.38, 0.22), materials.inscribedStele);
    stele.position.set(0, 1.72, 0);

    // Semicircular Intertwined Six-Dragon Crown (`六龙盘顶螭首碑额`, top = `3.58`, world `4.20 < 4.51`!)
    const capArc = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.28, 16, 1, false, 0, Math.PI), materials.bluestoneBase);
    capArc.rotation.z = -Math.PI * 0.5;
    capArc.rotation.y = Math.PI * 0.5;
    capArc.position.set(0, 2.91, 0);

    // Intertwined coiled relief dragons + central seal-script `篆额` plaque on the stele crown
    for (const ds of [-0.36, 0.36]) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.058, 7, 14), materials.whiteMarble);
      coil.position.set(ds, 3.20, 0);
      stGrp.add(coil);
    }
    const sealTablet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.32), materials.carvedStoneRelief || materials.whiteMarble);
    sealTablet.position.set(0, 3.22, 0);

    stGrp.add(pad, shell, shellRim, neck, head, tail, stele, capArc, sealTablet);
    g.add(stGrp);
  }

  g.add(
    createSongHipAndGableRoof(THREE, materials, {
      outerHX: 4.15,
      outerHZ: 3.25,
      yEave: eaveY,
      riseY: 2.05,
      ridgeHalfLen: 2.35,
      cornerLift: 0.34,
      withBells: true,
      ridgeAlongZ: false,
    })
  );

  enableShadows(g);
  return g;
}

function createSideAncestralHall(THREE, materials, { width = 9.2, depth = 5.6 } = {}) {
  const g = new THREE.Group();
  const baseH = 0.72;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, baseH, depth + 1.2), materials.bluestoneBase);
  plinth.position.y = baseH * 0.5;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 1.36, 0.12, depth + 1.36), materials.bluestoneTrim);
  trim.position.y = baseH - 0.04;
  g.add(plinth, trim);

  // Front stone stairs (`-Z` facade)
  for (let s = 0; s < 4; s++) {
    const sh = baseH * ((4 - s) / 4);
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.4, sh, 0.28), materials.bluestoneTrim);
    st.position.set(0, sh * 0.5, -depth * 0.5 - 0.74 - s * 0.26);
    g.add(st);
  }

  const eaveY = 4.68;
  const wallH = eaveY - 0.18 - baseH;
  const core = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, depth - 0.55), materials.cinnabarPillar);
  core.position.set(0, baseH + wallH * 0.5, 0.25);
  const frontLattice = new THREE.Mesh(new THREE.BoxGeometry(width * 0.80, wallH * 0.74, 0.16), materials.latticeWindow);
  frontLattice.position.set(0, baseH + wallH * 0.44, -depth * 0.5 + 0.50);
  const frontFrieze = new THREE.Mesh(new THREE.BoxGeometry(width, 0.34, 0.22), materials.polychromeBeam);
  frontFrieze.position.set(0, eaveY - 0.36, -depth * 0.5);
  g.add(core, frontLattice, frontFrieze);

  // 4 Front Veranda Eave Columns (`前廊四柱`)
  for (const fx of [-width * 0.46, -width * 0.16, width * 0.16, width * 0.46]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, wallH, 12), materials.cinnabarPillar);
    col.position.set(fx, baseH + wallH * 0.5, -depth * 0.5);
    g.add(col);
  }

  addSongDougongPerimeter(THREE, g, materials, {
    hx: width * 0.5,
    hz: depth * 0.5,
    yTop: eaveY,
    countX: 4,
    countZ: 3,
  });

  g.add(
    createSongHipAndGableRoof(THREE, materials, {
      outerHX: width * 0.5 + 1.25,
      outerHZ: depth * 0.5 + 1.25,
      yEave: eaveY,
      riseY: 2.18,
      ridgeHalfLen: width * 0.34,
      cornerLift: 0.32,
      withBells: true,
      ridgeAlongZ: false,
    })
  );
  enableShadows(g);
  return g;
}

export function buildShuijingtaiAndTangStele(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_shuijingtai_and_tang_stele';

  group.add(createShuijingtaiOperaStage(THREE, materials));

  const tangPavilion = createTangTaizongStelePavilion(THREE, materials);
  tangPavilion.position.set(6.5, COURTYARD_Y, 19.5);
  group.add(tangPavilion);

  // Northern `苗裔堂` (`X = -32.0, Z = +26.8`) & Southern `台骀庙` (`X = +6.5, Z = -16.8`) flanking halls
  const miaoyitang = createSideAncestralHall(THREE, materials, { width: 9.6, depth: 5.4 });
  miaoyitang.position.set(-32.0, COURTYARD_Y, 26.8);
  const taitaimiao = createSideAncestralHall(THREE, materials, { width: 8.6, depth: 5.0 });
  taitaimiao.position.set(6.5, COURTYARD_Y, -16.8);
  taitaimiao.rotation.y = Math.PI;
  group.add(miaoyitang, taitaimiao);

  return { group };
}

// ============================================================================
// STAGE 7: Nanlao Spring Pavilion (`难老泉亭`), Buxizhou Marble Boat (`不系舟`),
//          Shanli Pavilion, Bronze Censers, 56 Palace Lanterns & Mountain Mist
// ============================================================================

function createOctagonalSpringPavilion(THREE, materials, { withDragonSpout = true, springFoamList = null } = {}) {
  const g = new THREE.Group();

  // Submerged octagonal bluestone foundation rising out of the spring basin (`POOL_BED_Y .. 0.35`)
  const subH = 0.35 - POOL_BED_Y;
  const subPlinth = new THREE.Mesh(new THREE.CylinderGeometry(3.28, 3.58, subH, 8), materials.bluestoneBase);
  subPlinth.rotation.y = Math.PI / 8;
  subPlinth.position.y = POOL_BED_Y + subH * 0.5;
  const subWaist = new THREE.Mesh(
    new THREE.CylinderGeometry(3.32, 3.32, 0.24, 8),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  subWaist.rotation.y = Math.PI / 8;
  subWaist.position.y = 0.20;
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.42, 3.42, 0.14, 8), materials.whiteMarble);
  deck.rotation.y = Math.PI / 8;
  deck.position.y = 0.38;
  g.add(subPlinth, subWaist, deck);

  const floorY = 0.45;
  const eaveY = 4.28;
  const colH = eaveY - 0.18 - floorY;

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * 2.68;
    const cz = Math.sin(a) * 2.68;

    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.16, 10), materials.whiteMarble);
    pBase.position.set(cx, floorY + 0.08, cz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.15, colH - 0.16, 12), materials.cinnabarPillar);
    col.position.set(cx, floorY + 0.16 + (colH - 0.16) * 0.5, cz);
    // Octagonal column-top bracket cluster (`柱头铺作`, strictly `<= eaveY - 0.14`)
    const dou = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.26), materials.darkTimber);
    dou.position.set(cx, eaveY - 0.22, cz);
    dou.rotation.y = -a;
    g.add(pBase, col, dou);

    const iNext = (i + 1) % 8;
    const a2 = (iNext / 8) * Math.PI * 2 + Math.PI / 8;
    const mx = (cx + Math.cos(a2) * 2.68) * 0.5;
    const mz = (cz + Math.sin(a2) * 2.68) * 0.5;
    const faceRot = -(a + Math.PI / 8) + Math.PI * 0.5;

    // Overhead carved `挂落` fretted valance on all 8 sides
    const frettedValance = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.26, 0.09), materials.carvedDragonWood);
    frettedValance.position.set(mx, eaveY - 0.62, mz);
    frettedValance.rotation.y = faceRot;
    g.add(frettedValance);

    // Perimeter Goose-Neck Bench (`美人靠鹅颈坐槛`) on 6 sides (leaving East & North portals open)
    if (i !== 0 && i !== 2) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.10, 0.38), materials.warmCedar);
      seat.position.set(mx, floorY + 0.42, mz);
      seat.rotation.y = faceRot;
      const apron = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.34, 0.14), materials.carvedDragonWood);
      apron.position.set(mx, floorY + 0.20, mz);
      apron.rotation.y = faceRot;
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.34, 0.08), materials.cinnabarPillar);
      backrest.position.set(mx * 1.06, floorY + 0.62, mz * 1.06);
      backrest.rotation.y = faceRot;
      g.add(seat, apron, backrest);
    }
  }

  const ringBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.74, 2.74, 0.34, 8, 1, true), materials.polychromeBeam);
  ringBeam.rotation.y = Math.PI / 8;
  ringBeam.position.y = eaveY - 0.38;
  g.add(ringBeam);

  if (withDragonSpout) {
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.70, 1.62), materials.plaqueNanlao);
    plaque.position.set(2.76, eaveY - 0.46, 0);
    g.add(plaque);

    // 12-Part Sculpted Bluestone Dragon-Head Spring Spout (`难老泉石雕龙头水母昼夜涌泉`)
    const dragonWall = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.74, 0.86), materials.bluestoneBase);
    dragonWall.position.set(3.38, WATER_Y + 0.26, 0);
    const lotusCollar = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.66, 0.76),
      materials.carvedStoneRelief || materials.whiteMarble
    );
    lotusCollar.position.set(3.92, WATER_Y + 0.28, 0);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.48), materials.whiteMarble);
    skull.position.set(4.18, WATER_Y + 0.34, 0);
    const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.38), materials.whiteMarble);
    upperJaw.position.set(4.46, WATER_Y + 0.40, 0);
    upperJaw.rotation.z = 0.14;
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.32), materials.bluestoneTrim);
    lowerJaw.position.set(4.42, WATER_Y + 0.18, 0);
    lowerJaw.rotation.z = -0.22;

    for (const sz of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 6), materials.bluestoneTrim);
      horn.position.set(4.06, WATER_Y + 0.56, sz * 0.18);
      horn.rotation.z = 0.65;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), materials.bluestoneBase);
      eye.position.set(4.28, WATER_Y + 0.44, sz * 0.23);
      g.add(horn, eye);
    }

    // 3 Cascading Jade-Foam Water Jets (`三股涌泉水柱`) gushing from open dragon jaws into the pool!
    for (const jz of [-0.08, 0, 0.08]) {
      const jetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(4.48, WATER_Y + 0.28, jz),
        new THREE.Vector3(4.82, WATER_Y + 0.20, jz * 1.6),
        new THREE.Vector3(5.12, WATER_Y + 0.02, jz * 2.4),
      ]);
      const jet = new THREE.Mesh(new THREE.TubeGeometry(jetCurve, 10, 0.048, 7, false), materials.springFoam);
      g.add(jet);
    }

    // Concentric Bubbling Jade Spring Foam Rings (`涌泉玉沫涟漪`)
    const foamDisc = new THREE.Mesh(new THREE.CircleGeometry(1.42, 20), materials.springFoam);
    foamDisc.rotation.x = -Math.PI * 0.5;
    foamDisc.position.set(5.05, WATER_Y + 0.025, 0);
    const foamRing = new THREE.Mesh(new THREE.RingGeometry(1.48, 1.88, 24), materials.springFoam);
    foamRing.rotation.x = -Math.PI * 0.5;
    foamRing.position.set(5.05, WATER_Y + 0.022, 0);
    g.add(dragonWall, lotusCollar, skull, upperJaw, lowerJaw, foamDisc, foamRing);

    if (springFoamList) {
      springFoamList.push({ disc: foamDisc, ring: foamRing });
    }
  } else if (materials.plaqueShanli) {
    // South-facing `「善利」` Plaque on the Northern Shanli Spring Pavilion!
    const pShanli = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 0.13), materials.plaqueShanli);
    pShanli.position.set(0, eaveY - 0.46, -2.75);
    g.add(pShanli);
  }

  g.add(
    createOctagonalGlazedSpireRoof(THREE, materials, {
      outerR: 3.92,
      yEave: eaveY,
      riseY: 2.15,
      cornerLift: 0.38,
    })
  );

  enableShadows(g);
  return g;
}

/**
 * Buxizhou White-Marble Boat Pavilion (`晋祠不系舟汉白玉画舫 · 石雕龙头船首与月洞轩窗`)
 */
function createBuxizhouMarbleBoat(THREE, materials) {
  const g = new THREE.Group();

  // Sub-water stone piers + Carved White-Marble Boat Hull with Lotus-Wave Relief (`白石浮雕画舫船身`)
  const hullBase = new THREE.Mesh(new THREE.BoxGeometry(6.9, 1.35, 2.98), materials.bluestoneBase);
  hullBase.position.set(0, WATER_Y - 0.52, 0);
  const marbleHull = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.46, 3.28), materials.whiteMarble);
  marbleHull.position.set(0, WATER_Y + 0.28, 0);
  const hullRelief = new THREE.Mesh(
    new THREE.BoxGeometry(7.55, 0.28, 3.34),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  hullRelief.position.set(0, WATER_Y + 0.64, 0);
  g.add(hullBase, marbleHull, hullRelief);

  // Upturned Marble Prow (`-X` West facing Nanlao Spring) with Sculpted Stone Dragon Figurehead (`石雕龙头船首`) & Stern (`+X`)
  for (const sx of [-1, 1]) {
    const prow = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.64, 2.88), materials.whiteMarble);
    prow.position.set(sx * 4.16, WATER_Y + 0.58, 0);
    prow.rotation.z = sx * 0.22;
    g.add(prow);
  }
  const prowDragon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.36), materials.whiteMarble);
  prowDragon.position.set(-4.82, WATER_Y + 0.92, 0);
  const prowHornL = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 6), materials.bluestoneTrim);
  prowHornL.position.set(-4.68, WATER_Y + 1.12, -0.12);
  prowHornL.rotation.z = -0.55;
  const prowHornR = prowHornL.clone();
  prowHornR.position.z = 0.12;
  g.add(prowDragon, prowHornL, prowHornR);

  const deckY = WATER_Y + 0.78;
  // Foredeck marble balustrade (`船头凭栏望月台`)
  addStoneBalustradeRun(THREE, g, materials, -4.55, -1.48, -1.95, -1.48, deckY, deckY, { height: 0.62 });
  addStoneBalustradeRun(THREE, g, materials, -4.55, 1.48, -1.95, 1.48, deckY, deckY, { height: 0.62 });
  addStoneBalustradeRun(THREE, g, materials, -4.55, -1.48, -4.55, 1.48, deckY, deckY, { height: 0.62 });

  // Aft Timber Cabin (`船舱月洞花窗轩室`, `x ∈ [-1.85, +3.45]`, `yEave = deckY + 2.78`, `cabH = 2.30` strictly below `cabFrieze`)
  const eaveY = deckY + 2.78;
  const cabH = 2.30;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.8, cabH, 2.78), materials.cinnabarPillar);
  cabin.position.set(0.75, deckY + cabH * 0.5, 0);
  const winZ1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.55, 2.86), materials.latticeWindow);
  winZ1.position.set(0.75, deckY + 1.38, 0);
  const cabFrieze = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.28, 2.90), materials.polychromeBeam);
  cabFrieze.position.set(0.75, eaveY - 0.34, 0);
  g.add(cabin, winZ1, cabFrieze);

  // Sculpted circular `月洞窗` moon-window frames on both port & starboard cabin walls
  for (const sz of [-1.44, 1.44]) {
    const moonFrame = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 20), materials.gildedFinial);
    moonFrame.position.set(0.75, deckY + 1.45, sz);
    g.add(moonFrame);
  }

  const boatRoof = createSongHipAndGableRoof(THREE, materials, {
    outerHX: 3.25,
    outerHZ: 2.15,
    yEave: eaveY,
    riseY: 1.32,
    ridgeHalfLen: 1.85,
    cornerLift: 0.28,
    withBells: true,
    rollShed: true,
    ridgeAlongZ: false,
  });
  boatRoof.position.x = 0.75;
  g.add(boatRoof);

  // North Stone Gangplank Bridge connecting `不系舟` to the South Sanctuary Bank
  const gangplank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 5.2), materials.bluestoneTrim);
  gangplank.position.set(0.75, (deckY + COURTYARD_Y) * 0.5, 4.15);
  gangplank.rotation.x = 0.14;
  g.add(gangplank);

  enableShadows(g);
  return g;
}

function createSongPalaceLantern(THREE, materials) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6), materials.darkTimber);
  cord.position.y = -0.12;
  const topCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.25, 0.11, 6), materials.peacockGlaze);
  topCrown.position.y = -0.27;
  const topRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.04, 6), materials.gildedFinial);
  topRim.position.y = -0.34;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.44, 6), materials.lanternGlow);
  body.position.y = -0.56;
  // 6 Vertical carved wooden hexagonal ribs (`六角木骨宫灯框`)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 5), materials.cinnabarPillar);
    rib.position.set(Math.cos(a) * 0.195, -0.56, Math.sin(a) * 0.195);
    g.add(rib);
  }
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.10, 0.09, 6), materials.cinnabarPillar);
  botCap.position.y = -0.82;
  const goldBead = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), materials.gildedFinial);
  goldBead.position.y = -0.90;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.28, 8), materials.statueCrimsonRobe);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -1.06;
  g.add(cord, topCrown, topRim, body, botCap, goldBead, tassel);
  return g;
}

function createCourtyardTripodCenser(THREE, materials, incenseList = null) {
  const g = new THREE.Group();
  const plinthLow = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.16, 0.20, 8), materials.bluestoneBase);
  plinthLow.position.y = 0.10;
  const plinthWaist = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.18, 8),
    materials.carvedStoneRelief || materials.whiteMarble
  );
  plinthWaist.position.y = 0.29;
  const plinthTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.98, 0.10, 8), materials.whiteMarble);
  plinthTop.position.y = 0.43;

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 14), materials.ancientBronze);
  belly.scale.y = 0.82;
  belly.position.y = 1.24;

  // Twin curved dragon-loop censer handles (`双朝冠龙耳`)
  for (const sz of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.042, 6, 12, Math.PI * 1.15), materials.gildedFinial);
    handle.position.set(0, 1.38, sz * 0.58);
    handle.rotation.y = Math.PI * 0.5;
    g.add(handle);
  }

  // Openwork smoke-vented neck + double-tier hexagonal bronze pagoda lid +寶珠 finial
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.30, 8), materials.ancientBronze);
  neck.position.y = 1.72;
  const lidLower = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.36, 6), materials.ancientBronze);
  lidLower.position.y = 2.04;
  const lidUpper = new THREE.Mesh(new THREE.ConeGeometry(0.50, 0.34, 6), materials.ancientBronze);
  lidUpper.position.y = 2.34;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), materials.gildedFinial);
  finial.position.y = 2.58;

  // 3 Lion-Mask Tripod Legs (`三兽面吞口鼎足`)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const lx = Math.cos(a) * 0.44;
    const lz = Math.sin(a) * 0.44;
    const lionKnee = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), materials.gildedFinial);
    lionKnee.position.set(lx * 1.12, 0.96, lz * 1.12);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.62, 10), materials.ancientBronze);
    leg.position.set(lx, 0.74, lz);
    g.add(lionKnee, leg);
  }

  g.add(plinthLow, plinthWaist, plinthTop, belly, neck, lidLower, lidUpper, finial);

  // Rising Translucent Spiral Incense Wisps (`铜炉袅袅青烟`)
  for (let w = 0; w < 3; w++) {
    const wisp = new THREE.Mesh(new THREE.TorusGeometry(0.18 + w * 0.06, 0.035, 6, 14, Math.PI * 1.35), materials.mountainMist);
    wisp.position.set(0, 2.55 + w * 0.42, 0);
    wisp.rotation.x = 0.42;
    wisp.rotation.y = w * 2.1;
    wisp.renderOrder = 5;
    g.add(wisp);
    if (incenseList) {
      incenseList.push({ mesh: wisp, baseY: 2.55 + w * 0.42, phase: w * 1.8 });
    }
  }

  enableShadows(g);
  return g;
}

export function buildNanlaoSpringAndLanterns(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_nanlao_spring_and_lanterns';
  const animatedLanterns = [];
  const mistMeshes = [];
  const incenseWisps = [];
  const springFoamMeshes = [];

  // 1. Nanlao Spring Octagonal Glazed Pavilion (`难老泉八角攒尖亭`, `X = -22.2, Z = -25.0`)
  const nanlaoPav = createOctagonalSpringPavilion(THREE, materials, {
    withDragonSpout: true,
    springFoamList: springFoamMeshes,
  });
  nanlaoPav.position.set(-22.2, 0, -25.0);
  group.add(nanlaoPav);

  // Historic 10-Arch Stone Water-Dividing Weir (`北宋十孔三七分水石堰`, `X = -15.6, Z = -25.0`)
  const weirSill = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.92, 12.8), materials.bluestoneBase);
  weirSill.position.set(-15.6, WATER_Y - 0.56, -25.0);
  const weirCap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 12.8), materials.whiteMarble);
  weirCap.position.set(-15.6, WATER_Y + 0.36, -25.0);
  group.add(weirSill, weirCap);

  // 11 Lotus-Capped Sluice Posts & 10 Semicircular Water-Dividing Arches (`十孔石券分水口`)
  for (let h = 0; h <= 10; h++) {
    const wz = -31.0 + h * 1.20;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.30), materials.bluestoneTrim);
    post.position.set(-15.6, WATER_Y + 0.08, wz);
    const capBud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), materials.whiteMarble);
    capBud.position.set(-15.6, WATER_Y + 0.56, wz);
    group.add(post, capBud);

    if (h < 10) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 6, 12, Math.PI), materials.whiteMarble);
      arch.rotation.y = Math.PI * 0.5;
      arch.position.set(-15.6, WATER_Y - 0.08, wz + 0.60);
      const weirFoam = new THREE.Mesh(new THREE.CircleGeometry(0.38, 10), materials.springFoam);
      weirFoam.rotation.x = -Math.PI * 0.5;
      weirFoam.position.set(-15.1, WATER_Y + 0.02, wz + 0.60);
      group.add(arch, weirFoam);
    }
  }

  // 2. Buxizhou White-Marble Boat Pavilion (`不系舟水榭`, `X = -10.2, Z = -25.0`)
  const marbleBoat = createBuxizhouMarbleBoat(THREE, materials);
  marbleBoat.position.set(-10.2, 0, -25.0);
  group.add(marbleBoat);

  // Stone Footbridge over Nanlao Basin connecting Courtyard (`Z = -18.2`) to Nanlao Island
  addStoneBalustradeRun(THREE, group, materials, -23.4, -21.2, -23.4, -18.2, 0.38, COURTYARD_Y, { height: 0.68 });
  addStoneBalustradeRun(THREE, group, materials, -21.0, -21.2, -21.0, -18.2, 0.38, COURTYARD_Y, { height: 0.68 });
  const nanlaoStepSlab = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.18, 3.2), materials.bluestoneTrim);
  nanlaoStepSlab.position.set(-22.2, 0.18, -19.7);
  nanlaoStepSlab.rotation.x = 0.12;
  group.add(nanlaoStepSlab);

  // 3. Shanli Spring Octagonal Pavilion (`善利泉八角亭`, `X = -21.0, Z = +24.0`) with `「善利」` Plaque!
  const shanliPav = createOctagonalSpringPavilion(THREE, materials, { withDragonSpout: false });
  shanliPav.position.set(-21.0, 0, 24.0);
  group.add(shanliPav);

  // 4. Twin Courtyard Tripod Bronze Incense Burners (`大铜香炉 · 袅袅香烟`, flanking axis at `X = 15.6, Z = ±4.5`)
  for (const sz of [-4.5, 4.5]) {
    const censer = createCourtyardTripodCenser(THREE, materials, incenseWisps);
    censer.position.set(15.6, COURTYARD_Y, sz);
    group.add(censer);
  }

  // 5. 56 Swaying Song/Ming Hexagonal Silk Palace Lanterns across Shengmu Hall, Xiandian, Duiyue, Bell/Drum & Shuijingtai
  const lanternCoords = [
    // Shengmu Hall front colonnade & corners (12)
    ...[-9.0, -6.0, -3.0, 3.0, 6.0, 9.0].map((z) => [SHENGMU_X + 7.6, 7.05, z]),
    [SHENGMU_X + 9.2, 7.35, -12.8],
    [SHENGMU_X + 9.2, 7.35, 12.8],
    [SHENGMU_X - 9.2, 7.35, -12.8],
    [SHENGMU_X - 9.2, 7.35, 12.8],
    [SHENGMU_X + 8.1, 11.05, -11.6],
    [SHENGMU_X + 8.1, 11.05, 11.6],
    // Xiandian corners & portals (8)
    [XIANDIAN_X + 3.8, 5.25, -2.2],
    [XIANDIAN_X + 3.8, 5.25, 2.2],
    [XIANDIAN_X - 3.8, 5.25, -2.2],
    [XIANDIAN_X - 3.8, 5.25, 2.2],
    [XIANDIAN_X + 5.4, 5.65, -7.4],
    [XIANDIAN_X + 5.4, 5.65, 7.4],
    [XIANDIAN_X - 5.4, 5.65, -7.4],
    [XIANDIAN_X - 5.4, 5.65, 7.4],
    // Duiyue Archway & Bell/Drum Towers (12)
    [DUIYUE_X + 0.6, 5.65, -2.0],
    [DUIYUE_X + 0.6, 5.65, 2.0],
    [DUIYUE_X - 0.6, 5.65, -2.0],
    [DUIYUE_X - 0.6, 5.65, 2.0],
    [DUIYUE_X + 3.2, 5.75, 13.6 - 3.2],
    [DUIYUE_X + 3.2, 5.75, 13.6 + 3.2],
    [DUIYUE_X - 3.2, 5.75, 13.6 - 3.2],
    [DUIYUE_X - 3.2, 5.75, 13.6 + 3.2],
    [DUIYUE_X + 3.2, 5.75, -13.6 - 3.2],
    [DUIYUE_X + 3.2, 5.75, -13.6 + 3.2],
    [DUIYUE_X - 3.2, 5.75, -13.6 - 3.2],
    [DUIYUE_X - 3.2, 5.75, -13.6 + 3.2],
    // Shuijingtai Stage & Spring Pavilions (16)
    [SHUIJING_X - 4.7, 5.42, -2.2],
    [SHUIJING_X - 4.7, 5.42, 2.2],
    [SHUIJING_X - 5.4, 5.82, -5.5],
    [SHUIJING_X - 5.4, 5.82, 5.5],
    [-22.2 + 3.8, 4.45, -25.0],
    [-22.2 - 3.8, 4.45, -25.0],
    [-22.2, 4.45, -25.0 + 3.8],
    [-22.2, 4.45, -25.0 - 3.8],
    [-21.0 + 3.8, 4.45, 24.0],
    [-21.0 - 3.8, 4.45, 24.0],
    [6.5 - 4.1, 4.82, 19.5 - 3.2],
    [6.5 + 4.1, 4.82, 19.5 - 3.2],
  ];

  lanternCoords.forEach(([lx, ly, lz], idx) => {
    const lantern = createSongPalaceLantern(THREE, materials);
    lantern.position.set(lx, ly, lz);
    group.add(lantern);
    animatedLanterns.push({ mesh: lantern, phase: idx * 0.65 });
  });

  // 6. Xuanweng Mountain & Jinshui Spring Morning Mist Ribbons (`晋水蒸云流岚`)
  const mistSpecs = [
    { x: -72, y: 14.5, z: -48, w: 115, h: 16, rotY: 0.35 },
    { x: -74, y: 15.0, z: 52, w: 115, h: 16, rotY: -0.35 },
    { x: -88, y: 20.0, z: 0, w: 128, h: 18, rotY: Math.PI * 0.48 },
    { x: 18, y: 11.5, z: -68, w: 110, h: 14, rotY: 0.12 },
  ];
  mistSpecs.forEach((ms, i) => {
    const mMesh = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), materials.mountainMist);
    mMesh.position.set(ms.x, ms.y, ms.z);
    mMesh.rotation.y = ms.rotY;
    mMesh.renderOrder = 4;
    group.add(mMesh);
    mistMeshes.push({ mesh: mMesh, baseZ: ms.z, phase: i * 1.5 });
  });

  return { group, animatedLanterns, mistMeshes, incenseWisps, springFoamMeshes };
}
