/**
 * Museum-Grade Chinese Imperial Architectural Geometry Builders (紫禁城营造法式模块)
 *
 * Procedurally constructs authentic Ming/Qing palace architecture with fine multi-part
 * craftsmanship while preserving smooth framerate via `InstancedMesh` batching:
 *   1. Swept Curved Hip Roof (`庑殿顶`) & Double-Eave Skirt (`重檐下檐`) with concave pitch (举折)
 *      and upturned flying corners (翼角起翘)
 *   2. Sculpted Chiwen Dragon Ridge Finials (`正吻 / 螭吻`) & Instanced Mythical Roof Beasts (`仙人走兽`)
 *   3. Instanced 3D Stepped Dougong Bracket Clusters (`立体斗拱群`) & Exposed Eave Rafter Tails (`飞椽`)
 *   4. Imperial Bilingual Calligraphy Hall Plaques (`御笔满汉合璧匾额`) & Optional Interior Dragon Throne
 *   5. Iconic 3-Tier Cross-Gable Corner Watchtower (`紫禁城角楼: 九梁十八柱七十二条脊`)
 *   6. 4-Step Sumeru White Marble Terrace (`汉白玉须弥座`) with Cloud-Capped Posts & Instanced Dragon Spouts (`千龙吐水`)
 *   7. Stepped Marble Stairways (`石阶踏步`) + Carved Cloud-Dragon Bas-Relief Ramp (`丹陛云龙大石雕`)
 *   8. True Hollow-Arch Semicircular Golden Water Bridges (`单孔敞肩汉白玉金水桥`)
 */

/**
 * Generates a custom indexed BufferGeometry for a curved Chinese hip roof (庑殿顶)
 * with authentic concave sag (举折) and gracefully upturned corners (翼角起翘).
 */
export function createChineseHipRoofGeometry(THREE, {
  baseW = 30,
  baseD = 18,
  ridgeW = 14,
  height = 7.5,
  eaveFlare = 1.6,
  cornerLift = 1.15,
  sag = 0.24,
  segU = 16,
  segV = 9,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  const halfBW = baseW * 0.5;
  const halfBD = baseD * 0.5;
  const halfRW = Math.min(ridgeW * 0.5, halfBW - 0.6);

  function addSlopedFace(p00, p10, p01, p11, isLongFace) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const yCurve = Math.pow(v, 1.38 + sag);
      const flare = (1 - v) * (1 - v) * eaveFlare;

      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cornerFactor = Math.pow(Math.abs(u * 2 - 1), 2.4);
        const lift = (1 - v) * (1 - v) * cornerLift * cornerFactor;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const y = height * yCurve + lift;

        const rad = Math.hypot(x, z) || 1;
        x += (x / rad) * flare * (0.35 + 0.65 * cornerFactor);
        z += (z / rad) * flare * (0.35 + 0.65 * cornerFactor);

        positions.push(x, y, z);
        const uScale = isLongFace ? baseW / 10 : baseD / 10;
        uvs.push(u * uScale, v * (height / 5.0));
      }
    }

    const rowLen = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = vertOffset + iv * rowLen + iu;
        const b = a + 1;
        const c = a + rowLen;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
    vertOffset += (segV + 1) * rowLen;
  }

  addSlopedFace([-halfBW, 0, halfBD], [halfBW, 0, halfBD], [-halfRW, height, 0], [halfRW, height, 0], true);
  addSlopedFace([halfBW, 0, -halfBD], [-halfBW, 0, -halfBD], [halfRW, height, 0], [-halfRW, height, 0], true);
  addSlopedFace([halfBW, 0, halfBD], [halfBW, 0, -halfBD], [halfRW, height, 0], [halfRW, height, 0], false);
  addSlopedFace([-halfBW, 0, -halfBD], [-halfBW, 0, halfBD], [-halfRW, height, 0], [-halfRW, height, 0], false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a curved skirt eave (下檐) for double-eave Chinese halls (重檐).
 */
export function createLowerEaveSkirtGeometry(THREE, {
  outerW = 36,
  outerD = 22,
  innerW = 28,
  innerD = 15,
  height = 3.2,
  cornerLift = 0.95,
  segU = 16,
  segV = 6,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  const oW = outerW * 0.5;
  const oD = outerD * 0.5;
  const iW = innerW * 0.5;
  const iD = innerD * 0.5;

  function addBand(p00, p10, p01, p11, span) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const yCurve = Math.pow(v, 1.35);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cornerFactor = Math.pow(Math.abs(u * 2 - 1), 2.5);
        const lift = (1 - v) * (1 - v) * cornerLift * cornerFactor;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        const x = bx + (tx - bx) * v;
        const z = bz + (tz - bz) * v;
        const y = height * yCurve + lift;

        positions.push(x, y, z);
        uvs.push(u * (span / 9), v * 1.25);
      }
    }
    const rowLen = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = vertOffset + iv * rowLen + iu;
        const b = a + 1;
        const c = a + rowLen;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
    vertOffset += (segV + 1) * rowLen;
  }

  addBand([-oW, 0, oD], [oW, 0, oD], [-iW, height, iD], [iW, height, iD], outerW);
  addBand([oW, 0, -oD], [-oW, 0, -oD], [iW, height, -iD], [-iW, height, -iD], outerW);
  addBand([oW, 0, oD], [oW, 0, -oD], [iW, height, iD], [iW, height, -iD], outerD);
  addBand([-oW, 0, -oD], [-oW, 0, oD], [-iW, height, -iD], [-iW, height, iD], outerD);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a multi-part sculpted Imperial Dragon Ridge Finial (正吻 / 螭吻) gripping the main ridge.
 */
function buildSculptedChiwen(THREE, mats, { dir = 1, scale = 1.0 } = {}) {
  const g = new THREE.Group();

  // Jaw gripping the ridge (吻座龙口)
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.82), mats.goldRidge);
  jaw.position.set(0, 0.36, 0);

  // Curved dragon torso arching upward & inward toward the ridge center
  const shape = new THREE.Shape();
  shape.moveTo(-0.45, 0.2);
  shape.lineTo(0.45, 0.2);
  shape.quadraticCurveTo(0.68, 1.3, 0.22, 2.05);
  shape.quadraticCurveTo(-0.35, 2.35, -0.58, 1.65);
  shape.quadraticCurveTo(-0.28, 1.45, -0.25, 0.95);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -0.28);
  const body = new THREE.Mesh(bodyGeo, mats.goldRidge);
  body.castShadow = true;

  // Back-spine sword hilt & dorsal ridge crest (背兽与剑把)
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, 0.34), mats.gildedBronze);
  crest.position.set(0.46, 1.55, 0);
  crest.rotation.z = -0.32;

  g.add(jaw, body, crest);
  g.scale.set(dir * scale, scale, scale);
  return g;
}

/**
 * Adds a layered main ridge (正脊), sculpted Chiwen dragon finials (正吻),
 * four curved hip ridges (垂脊), and instanced mythical ridge beasts (仙人走兽).
 */
function addRoofRidges(THREE, group, {
  ridgeW,
  height,
  baseW,
  baseD,
  eaveFlare = 1.6,
  cornerLift = 1.15,
  yOffset = 0,
  mats,
  isPyramidal = false,
  beastCount = 5,
}) {
  const halfR = isPyramidal ? 0.08 : ridgeW * 0.5;

  if (isPyramidal) {
    // Ornate multi-tier gilded finial (鎏金宝顶) for square pavilions (中和殿、交泰殿、角楼)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 0.55, 16), mats.goldRidge);
    collar.position.set(0, yOffset + height + 0.24, 0);
    const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.32, 0.55, 16), mats.gildedBronze);
    lotus.position.set(0, yOffset + height + 0.78, 0);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.86, 16, 12), mats.gildedBronze);
    orb.position.set(0, yOffset + height + 1.58, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.08, 8, 20), mats.goldRidge);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(0, yOffset + height + 1.58, 0);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.48, 12), mats.gildedBronze);
    spire.position.set(0, yOffset + height + 2.75, 0);
    orb.castShadow = spire.castShadow = true;
    group.add(collar, lotus, orb, ring, spire);
  } else {
    // Multi-layered Main Horizontal Ridge (正脊: 叠瓦垫层 + 雕龙正脊身 + 脊瓦盖)
    const ridgeLen = Math.max(1.2, ridgeW + 0.7);
    const ridgeLower = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen, 0.34, 0.82), mats.goldRidge);
    ridgeLower.position.set(0, yOffset + height + 0.14, 0);
    const ridgeCore = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen - 0.12, 0.44, 0.62), mats.gildedBronze);
    ridgeCore.position.set(0, yOffset + height + 0.50, 0);
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(ridgeLen + 0.18, 0.22, 0.88), mats.goldRidge);
    ridgeCap.position.set(0, yOffset + height + 0.78, 0);
    ridgeCore.castShadow = ridgeCap.castShadow = true;
    group.add(ridgeLower, ridgeCore, ridgeCap);

    // Pair of sculpted Chiwen Dragon Finials (正吻) at both ridge ends
    const chiwenScale = Math.max(0.65, Math.min(1.25, height / 7.5));
    for (const dir of [-1, 1]) {
      const chiwen = buildSculptedChiwen(THREE, mats, { dir, scale: chiwenScale });
      chiwen.position.set(dir * (halfR + 0.12), yOffset + height + 0.12, 0);
      group.add(chiwen);
    }
  }

  // Four curved diagonal hip ridges (垂脊) + Instanced Mythical Ridge Beasts (仙人走兽)
  const corners = [
    [-baseW * 0.5, baseD * 0.5, -halfR],
    [baseW * 0.5, baseD * 0.5, halfR],
    [baseW * 0.5, -baseD * 0.5, halfR],
    [-baseW * 0.5, -baseD * 0.5, -halfR],
  ];

  const beastTransforms = [];
  const dummy = new THREE.Object3D();

  for (const [cx, cz, rx] of corners) {
    const rad = Math.hypot(cx, cz) || 1;
    const ex = cx + (cx / rad) * eaveFlare;
    const ez = cz + (cz / rad) * eaveFlare;
    const p0 = new THREE.Vector3(rx, yOffset + height + 0.22, 0);
    const p1 = new THREE.Vector3(
      (rx + ex) * 0.5,
      yOffset + height * 0.40,
      ez * 0.5
    );
    const p2 = new THREE.Vector3(ex, yOffset + cornerLift + 0.16, ez);
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 12, 0.24, 6, false),
      mats.goldRidge
    );
    group.add(tube);

    // Marching Mythical Roof Beasts (骑凤仙人 + 走兽) near the upturned corner tip
    if (beastCount > 0) {
      const n = Math.min(11, Math.max(1, beastCount));
      for (let b = 0; b < n; b++) {
        // Place beasts along t ∈ [0.64 .. 0.96] of the hip ridge
        const t = 0.96 - (b / Math.max(1, n)) * 0.34;
        const pos = curve.getPoint(t);
        const tan = curve.getTangent(t);
        const yaw = Math.atan2(tan.x, tan.z);
        const isImmortal = b === 0;
        const sc = isImmortal ? 1.28 : 0.92 + (b / n) * 0.18;
        beastTransforms.push({ pos, yaw, sc });
      }
    }
  }

  if (beastTransforms.length > 0) {
    const beastGeo = new THREE.ConeGeometry(0.18, 0.54, 5);
    beastGeo.translate(0, 0.27, 0);
    const beastInst = new THREE.InstancedMesh(beastGeo, mats.gildedBronze, beastTransforms.length);
    beastTransforms.forEach(({ pos, yaw, sc }, idx) => {
      dummy.position.set(pos.x, pos.y + 0.16, pos.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sc, sc * 1.15, sc * 1.25);
      dummy.updateMatrix();
      beastInst.setMatrixAt(idx, dummy.matrix);
    });
    beastInst.instanceMatrix.needsUpdate = true;
    beastInst.computeBoundingSphere();
    group.add(beastInst);
  }
}

/**
 * Adds Instanced 3D Stepped Dougong Bracket Clusters (立体斗拱群) and Exposed Eave Rafter Tails (飞椽)
 * continuously around all 4 perimeter faces beneath an eave cornice.
 */
function addDougongAndRafters(THREE, parentGroup, {
  width,
  depth,
  yBase,
  tierH = 1.15,
  overhang = 2.0,
  mats,
  includeRafters = true,
  spacing = 2.2,
}) {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const dummy = new THREE.Object3D();

  // 1. Collect bracket cluster positions & outward normals around all 4 faces
  const clusters = [];
  const nx = Math.max(3, Math.round(width / spacing));
  const nz = Math.max(2, Math.round(depth / spacing));

  for (let i = 0; i <= nx; i++) {
    const x = -hw + (i / nx) * width;
    clusters.push({ x, z: hd + 0.18, rotY: 0 });
    clusters.push({ x, z: -hd - 0.18, rotY: Math.PI });
  }
  for (let j = 1; j < nz; j++) {
    const z = -hd + (j / nz) * depth;
    clusters.push({ x: hw + 0.18, z, rotY: Math.PI * 0.5 });
    clusters.push({ x: -hw - 0.18, z, rotY: -Math.PI * 0.5 });
  }

  // Lower cap block (坐斗) + Outward stepped bracket arms (翘/昂)
  const lowerArmGeo = new THREE.BoxGeometry(0.42, tierH * 0.42, 0.78);
  const upperArmGeo = new THREE.BoxGeometry(0.68, tierH * 0.36, 1.35);

  const lowerInst = new THREE.InstancedMesh(lowerArmGeo, mats.dougongBlueGreen, clusters.length);
  const upperInst = new THREE.InstancedMesh(upperArmGeo, mats.goldRidge, clusters.length);

  clusters.forEach(({ x, z, rotY }, idx) => {
    const dirX = Math.sin(rotY);
    const dirZ = Math.cos(rotY);

    dummy.position.set(x + dirX * 0.34, yBase + tierH * 0.22, z + dirZ * 0.34);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lowerInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x + dirX * 0.68, yBase + tierH * 0.64, z + dirZ * 0.68);
    dummy.updateMatrix();
    upperInst.setMatrixAt(idx, dummy.matrix);
  });

  lowerInst.instanceMatrix.needsUpdate = true;
  upperInst.instanceMatrix.needsUpdate = true;
  lowerInst.computeBoundingSphere();
  upperInst.computeBoundingSphere();
  parentGroup.add(lowerInst, upperInst);

  // 2. Exposed Eave Rafter Tails (檐椽 / 飞椽) protruding outward under the roof lip
  if (includeRafters) {
    const rSpacing = Math.max(0.75, spacing * 0.42);
    const rnx = Math.max(6, Math.round((width + overhang) / rSpacing));
    const rnz = Math.max(4, Math.round((depth + overhang) / rSpacing));
    const rafters = [];

    for (let i = 0; i <= rnx; i++) {
      const x = -(hw + overhang * 0.45) + (i / rnx) * (width + overhang * 0.9);
      rafters.push({ x, z: hd + overhang * 0.48, rotY: 0 });
      rafters.push({ x, z: -(hd + overhang * 0.48), rotY: Math.PI });
    }
    for (let j = 1; j < rnz; j++) {
      const z = -(hd + overhang * 0.45) + (j / rnz) * (depth + overhang * 0.9);
      rafters.push({ x: hw + overhang * 0.48, z, rotY: Math.PI * 0.5 });
      rafters.push({ x: -(hw + overhang * 0.48), z, rotY: -Math.PI * 0.5 });
    }

    const rafterGeo = new THREE.BoxGeometry(0.16, 0.22, overhang * 0.92);
    const rafterInst = new THREE.InstancedMesh(rafterGeo, mats.rafterWood, rafters.length);
    rafters.forEach(({ x, z, rotY }, idx) => {
      dummy.position.set(x, yBase + tierH * 0.96, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rafterInst.setMatrixAt(idx, dummy.matrix);
    });
    rafterInst.instanceMatrix.needsUpdate = true;
    rafterInst.computeBoundingSphere();
    parentGroup.add(rafterInst);
  }
}

/**
 * Builds the Imperial Golden Dragon Throne Sanctuary (太和殿金漆雕龙宝座与七扇屏风)
 * visible through the open central doors of Taihedian.
 */
function buildImperialThroneSanctuary(THREE, mats, baseY, wallHeight) {
  const g = new THREE.Group();
  g.name = 'imperial_dragon_throne_sanctuary';

  // Raised 3-step golden-lacquered dais (须弥座宝座台)
  const dais1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.65, 6.2), mats.whiteMarble);
  dais1.position.set(0, baseY + 0.325, 2.2);
  const dais2 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.65, 5.0), mats.gildedBronze);
  dais2.position.set(0, baseY + 0.96, 1.8);
  g.add(dais1, dais2);

  // Seven-Panel Carved Golden Dragon Folding Screen (七扇髹金雕龙屏风)
  const screenH = Math.min(4.8, wallHeight * 0.48);
  const screenPanel = new THREE.Mesh(new THREE.BoxGeometry(6.8, screenH, 0.32), mats.gildedBronze);
  screenPanel.position.set(0, baseY + 1.28 + screenH * 0.5, -0.2);
  g.add(screenPanel);

  // Side angled screen wings
  for (const dir of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9, screenH * 0.92, 0.28), mats.gildedBronze);
    wing.position.set(dir * 4.1, baseY + 1.28 + screenH * 0.46, 0.52);
    wing.rotation.y = -dir * 0.62;
    g.add(wing);
  }

  // Imperial Dragon Throne (九龙金漆宝座)
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 1.65), mats.gildedBronze);
  throneSeat.position.set(0, baseY + 1.82, 1.6);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 0.32), mats.gildedBronze);
  throneBack.position.set(0, baseY + 2.85, 0.86);
  g.add(throneSeat, throneBack);

  // Six Gilded Dragon Pillars (沥粉贴金盘龙大柱) flanking the throne
  const dragonPillarGeo = new THREE.CylinderGeometry(0.46, 0.50, wallHeight * 0.94, 12);
  for (const px of [-5.8, -3.6, 3.6, 5.8]) {
    const p = new THREE.Mesh(dragonPillarGeo, mats.gildedBronze);
    p.position.set(px, baseY + wallHeight * 0.47, 4.2);
    g.add(p);
  }

  return g;
}

/**
 * Builds a complete multi-part Chinese Imperial Hall (`THREE.Group`),
 * pivoted at bottom-center (y = 0 sits flush on its terrace).
 */
export function buildImperialHall(THREE, mats, {
  name = 'imperial_hall',
  width = 48,
  depth = 26,
  wallHeight = 8.4,
  doubleEave = true,
  hipAndGable = false,
  pyramidal = false,
  baysX = 9,
  baysZ = 5,
  roofHeight = 8.2,
  roofMat = null,
  hasSubPlinth = true,
  plinthHeight = 1.4,
  includeLanterns = false,
  plaqueText = null,
  beastCount = 5,
  detailedDougong = true,
  hasImperialThrone = false,
} = {}) {
  const root = new THREE.Group();
  root.name = name;
  const activeRoofMat = roofMat || mats.goldTile;

  const plinthGroup = new THREE.Group();
  plinthGroup.name = `${name}_plinth`;
  const frameGroup = new THREE.Group();
  frameGroup.name = `${name}_frame`;
  const roofGroup = new THREE.Group();
  roofGroup.name = `${name}_roof`;
  root.add(plinthGroup, frameGroup, roofGroup);

  const baseY = hasSubPlinth ? plinthHeight : 0;

  // 1. Sculpted Stone Sub-Plinth with Sumeru Molding & Base Footing
  if (hasSubPlinth) {
    const plinthFoot = new THREE.Mesh(
      new THREE.BoxGeometry(width + 3.8, plinthHeight * 0.28, depth + 3.8),
      mats.stoneBase
    );
    plinthFoot.position.y = plinthHeight * 0.14;
    plinthFoot.receiveShadow = true;

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(width + 3.0, plinthHeight * 0.56, depth + 3.0),
      mats.whiteMarble
    );
    plinth.position.y = plinthHeight * 0.54;
    plinth.castShadow = true;
    plinth.receiveShadow = true;

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(width + 3.5, plinthHeight * 0.22, depth + 3.5),
      mats.marbleRelief
    );
    cap.position.y = plinthHeight * 0.90;
    plinthGroup.add(plinthFoot, plinth, cap);
  }

  // 2. Inner Core Sanctuary Wall + Carved Lattice Doors (隔扇门) + Threshold (门槛)
  const coreW = width - 2.8;
  const coreD = depth - 2.8;

  if (hasImperialThrone) {
    // Open-center front facade so the golden Dragon Throne sanctuary peeks through!
    const sideW = coreW * 0.36;
    for (const dir of [-1, 1]) {
      const sideCore = new THREE.Mesh(
        new THREE.BoxGeometry(sideW, wallHeight, coreD),
        mats.vermilionWall
      );
      sideCore.position.set(dir * (coreW * 0.5 - sideW * 0.5), baseY + wallHeight * 0.5, 0);
      sideCore.castShadow = true;
      sideCore.receiveShadow = true;
      frameGroup.add(sideCore);

      // Flanking lattice doors on east/west bays
      const doorSide = new THREE.Mesh(
        new THREE.PlaneGeometry(sideW * 0.88, wallHeight * 0.78),
        mats.latticeDoor
      );
      doorSide.position.set(dir * (coreW * 0.5 - sideW * 0.5), baseY + wallHeight * 0.40, coreD * 0.5 + 0.08);
      frameGroup.add(doorSide);
    }

    // Recessed back sanctuary wall & warm interior floor
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(coreW * 0.32, wallHeight, 1.4),
      mats.vermilionWall
    );
    backWall.position.set(0, baseY + wallHeight * 0.5, -coreD * 0.5 + 0.7);
    frameGroup.add(backWall);

    // Upper transom lintel above open throne doorway
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(coreW * 0.30, wallHeight * 0.24, 0.8),
      mats.latticeDoor
    );
    lintel.position.set(0, baseY + wallHeight * 0.88, coreD * 0.5 - 0.1);
    frameGroup.add(lintel);

    // Pair of ajar grand crimson folding doors flanking the throne entrance
    for (const dir of [-1, 1]) {
      const ajar = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, wallHeight * 0.74, 0.24),
        mats.latticeDoor
      );
      ajar.position.set(dir * (coreW * 0.14 - 1.1), baseY + wallHeight * 0.38, coreD * 0.5 - 1.1);
      ajar.rotation.y = dir * 0.82;
      frameGroup.add(ajar);
    }

    // Place the sculpted Imperial Dragon Throne & Golden Screen inside!
    const throneSanctuary = buildImperialThroneSanctuary(THREE, mats, baseY, wallHeight);
    frameGroup.add(throneSanctuary);
  } else {
    const coreBody = new THREE.Mesh(
      new THREE.BoxGeometry(coreW, wallHeight, coreD),
      mats.vermilionWall
    );
    coreBody.position.y = baseY + wallHeight * 0.5;
    coreBody.castShadow = true;
    coreBody.receiveShadow = true;
    frameGroup.add(coreBody);

    const doorW = coreW * 0.74;
    const doorH = wallHeight * 0.78;
    for (const zDir of [1, -1]) {
      const doorPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(doorW, doorH),
        mats.latticeDoor
      );
      doorPanel.position.set(0, baseY + doorH * 0.5 + 0.14, zDir * (coreD * 0.5 + 0.08));
      if (zDir < 0) doorPanel.rotation.y = Math.PI;
      frameGroup.add(doorPanel);
    }
  }

  // Timber door threshold beam (朱红门槛) along front edge
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(coreW * 0.76, 0.28, 0.36),
    mats.darkTimber
  );
  threshold.position.set(0, baseY + 0.14, coreD * 0.5 + 0.18);
  frameGroup.add(threshold);

  // 3. Perimeter Vermilion Lacquered Colonnade (朱红廊柱) + 2-Tier Carved Marble Column Bases (覆盆柱础)
  const colRadius = Math.max(0.28, Math.min(0.58, width / 92));
  const colGeo = new THREE.CylinderGeometry(colRadius * 0.93, colRadius, wallHeight, 12);
  const colDrumGeo = new THREE.CylinderGeometry(colRadius * 1.24, colRadius * 1.48, 0.38, 12);
  const colPlinthGeo = new THREE.BoxGeometry(colRadius * 3.1, 0.22, colRadius * 3.1);

  const colPositions = [];
  const xHalf = width * 0.5 - 0.65;
  const zHalf = depth * 0.5 - 0.65;
  for (let i = 0; i <= baysX; i++) {
    const x = -xHalf + (i / baysX) * (xHalf * 2);
    colPositions.push([x, zHalf], [x, -zHalf]);
  }
  for (let j = 1; j < baysZ; j++) {
    const z = -zHalf + (j / baysZ) * (zHalf * 2);
    colPositions.push([-xHalf, z], [xHalf, z]);
  }

  const colInst = new THREE.InstancedMesh(colGeo, mats.lacquerColumn, colPositions.length);
  const drumInst = new THREE.InstancedMesh(colDrumGeo, mats.marbleRelief, colPositions.length);
  const plinthInst = new THREE.InstancedMesh(colPlinthGeo, mats.whiteMarble, colPositions.length);
  colInst.castShadow = true;
  colInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  colPositions.forEach(([x, z], idx) => {
    dummy.position.set(x, baseY + wallHeight * 0.5, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    colInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x, baseY + 0.34, z);
    dummy.updateMatrix();
    drumInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x, baseY + 0.11, z);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(idx, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  drumInst.instanceMatrix.needsUpdate = true;
  plinthInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  drumInst.computeBoundingSphere();
  plinthInst.computeBoundingSphere();
  frameGroup.add(colInst, drumInst, plinthInst);

  // 4. Hexi Painted Architrave Frieze (金龙和玺彩画额枋) & Instanced 3D Dougong Bracket Clusters
  const friezeH = Math.max(1.3, wallHeight * 0.22);
  const frieze = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.7, friezeH, depth + 0.7),
    mats.hexiFrieze
  );
  frieze.position.y = baseY + wallHeight - friezeH * 0.26;
  frieze.castShadow = true;
  frameGroup.add(frieze);

  const dougongBandY = baseY + wallHeight + friezeH * 0.18;
  const dougongH = Math.max(0.85, friezeH * 0.62);

  // Recessed dark timber shadow soffit behind the 3D brackets
  const dougongCore = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.2, dougongH, depth + 1.2),
    mats.darkTimber
  );
  dougongCore.position.y = dougongBandY + dougongH * 0.5;
  frameGroup.add(dougongCore);

  if (detailedDougong) {
    addDougongAndRafters(THREE, frameGroup, {
      width: width + 1.0,
      depth: depth + 1.0,
      yBase: dougongBandY,
      tierH: dougongH,
      overhang: doubleEave ? 2.6 : 2.1,
      mats,
      includeRafters: width >= 18,
      spacing: Math.max(1.9, width / Math.max(8, baysX * 2)),
    });
  }

  // 5. Roof Assembly (Single-Eave or Double-Eave Curved Imperial Roof)
  const lowerEaveY = dougongBandY + dougongH * 0.92;
  let plaqueAnchorY = baseY + wallHeight - 0.15;
  let plaqueAnchorZ = depth * 0.5 + 0.78;

  if (doubleEave) {
    const skirtH = Math.max(2.3, roofHeight * 0.36);
    const skirtOuterW = width + 6.2;
    const skirtOuterD = depth + 5.8;
    const skirtInnerW = width * 0.84;
    const skirtInnerD = depth * 0.78;

    const skirtGeo = createLowerEaveSkirtGeometry(THREE, {
      outerW: skirtOuterW,
      outerD: skirtOuterD,
      innerW: skirtInnerW,
      innerD: skirtInnerD,
      height: skirtH,
      cornerLift: 0.95,
    });
    const skirtMesh = new THREE.Mesh(skirtGeo, activeRoofMat);
    skirtMesh.position.y = lowerEaveY;
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    roofGroup.add(skirtMesh);

    // Lower eave corner diagonal hip ridges (下檐岔脊)
    const lowerCorners = [
      [-skirtOuterW * 0.5, skirtOuterD * 0.5, -skirtInnerW * 0.5, skirtInnerD * 0.5],
      [skirtOuterW * 0.5, skirtOuterD * 0.5, skirtInnerW * 0.5, skirtInnerD * 0.5],
      [skirtOuterW * 0.5, -skirtOuterD * 0.5, skirtInnerW * 0.5, -skirtInnerD * 0.5],
      [-skirtOuterW * 0.5, -skirtOuterD * 0.5, -skirtInnerW * 0.5, -skirtInnerD * 0.5],
    ];
    for (const [ox, oz, ix, iz] of lowerCorners) {
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ix, lowerEaveY + skirtH + 0.08, iz),
        new THREE.Vector3((ix + ox) * 0.5, lowerEaveY + skirtH * 0.42, (iz + oz) * 0.5),
        new THREE.Vector3(ox, lowerEaveY + 1.02, oz)
      );
      roofGroup.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.19, 5, false), mats.goldRidge));
    }

    // Clerestory Upper Architrave (平坐层与上檐斗拱)
    const upperWallH = Math.max(1.9, wallHeight * 0.28);
    const upperCoreW = width * 0.82;
    const upperCoreD = depth * 0.76;
    const upperFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(upperCoreW, upperWallH, upperCoreD),
      mats.hexiFrieze
    );
    upperFrieze.position.y = lowerEaveY + skirtH + upperWallH * 0.44;
    upperFrieze.castShadow = true;
    roofGroup.add(upperFrieze);

    if (detailedDougong) {
      addDougongAndRafters(THREE, roofGroup, {
        width: upperCoreW + 0.4,
        depth: upperCoreD + 0.4,
        yBase: lowerEaveY + skirtH + upperWallH * 0.52,
        tierH: upperWallH * 0.48,
        overhang: 2.2,
        mats,
        includeRafters: width >= 26,
        spacing: Math.max(2.0, upperCoreW / Math.max(8, baysX * 2)),
      });
    }

    plaqueAnchorY = lowerEaveY + skirtH + upperWallH * 0.52;
    plaqueAnchorZ = upperCoreD * 0.5 + 0.46;

    const upperRoofY = lowerEaveY + skirtH + upperWallH * 0.94;
    const upperBaseW = width * 0.90;
    const upperBaseD = depth * 0.85;
    const ridgeW = pyramidal
      ? 0.2
      : hipAndGable
      ? upperBaseW * 0.62
      : upperBaseW * 0.56;

    const upperRoofGeo = createChineseHipRoofGeometry(THREE, {
      baseW: upperBaseW,
      baseD: upperBaseD,
      ridgeW,
      height: roofHeight,
      eaveFlare: 1.55,
      cornerLift: 1.2,
    });
    const upperRoof = new THREE.Mesh(upperRoofGeo, activeRoofMat);
    upperRoof.position.y = upperRoofY;
    upperRoof.castShadow = true;
    upperRoof.receiveShadow = true;
    roofGroup.add(upperRoof);

    // If Hip-and-Gable (歇山顶), add recessed ornate gable screens (山花板) + gilded bargeboards (博风板)
    if (hipAndGable && !pyramidal) {
      const gableW = upperBaseD * 0.46;
      const gableH = roofHeight * 0.54;
      const shape = new THREE.Shape();
      shape.moveTo(-gableW * 0.5, 0);
      shape.lineTo(gableW * 0.5, 0);
      shape.lineTo(0, gableH);
      shape.closePath();
      const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
      for (const dir of [-1, 1]) {
        const gMesh = new THREE.Mesh(gableGeo, mats.vermilionWall);
        gMesh.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        gMesh.position.set(dir * (ridgeW * 0.5 + 0.14), upperRoofY + roofHeight * 0.44, 0);
        roofGroup.add(gMesh);

        // Pendant lotus ornament (悬鱼) at gable apex
        const xuanyu = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.55), mats.gildedBronze);
        xuanyu.position.set(dir * (ridgeW * 0.5 + 0.62), upperRoofY + roofHeight * 0.84, 0);
        roofGroup.add(xuanyu);
      }
    }

    addRoofRidges(THREE, roofGroup, {
      ridgeW,
      height: roofHeight,
      baseW: upperBaseW,
      baseD: upperBaseD,
      eaveFlare: 1.55,
      cornerLift: 1.2,
      yOffset: upperRoofY,
      mats,
      isPyramidal: pyramidal,
      beastCount,
    });
  } else {
    const baseW = width + 4.6;
    const baseD = depth + 4.4;
    const ridgeW = pyramidal ? 0.2 : baseW * 0.58;
    const roofGeo = createChineseHipRoofGeometry(THREE, {
      baseW,
      baseD,
      ridgeW,
      height: roofHeight,
      eaveFlare: 1.3,
      cornerLift: 0.98,
    });
    const roofMesh = new THREE.Mesh(roofGeo, activeRoofMat);
    roofMesh.position.y = lowerEaveY;
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    roofGroup.add(roofMesh);

    if (hipAndGable && !pyramidal) {
      const gableW = baseD * 0.44;
      const gableH = roofHeight * 0.52;
      const shape = new THREE.Shape();
      shape.moveTo(-gableW * 0.5, 0);
      shape.lineTo(gableW * 0.5, 0);
      shape.lineTo(0, gableH);
      shape.closePath();
      const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false });
      for (const dir of [-1, 1]) {
        const gMesh = new THREE.Mesh(gableGeo, mats.vermilionWall);
        gMesh.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        gMesh.position.set(dir * (ridgeW * 0.5 + 0.12), lowerEaveY + roofHeight * 0.45, 0);
        roofGroup.add(gMesh);
      }
    }

    addRoofRidges(THREE, roofGroup, {
      ridgeW,
      height: roofHeight,
      baseW,
      baseD,
      eaveFlare: 1.3,
      cornerLift: 0.98,
      yOffset: lowerEaveY,
      mats,
      isPyramidal: pyramidal,
      beastCount,
    });
  }

  // 6. Imperial Bilingual Calligraphy Plaque (御笔蓝地金字满汉合璧匾额)
  if (plaqueText && mats.getPlaque) {
    const pw = Math.min(3.4, Math.max(1.7, width * 0.068));
    const ph = pw * 1.25;
    const plaqueGroup = new THREE.Group();
    const frameBack = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.28, ph + 0.28, 0.22), mats.gildedBronze);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mats.getPlaque(plaqueText));
    face.position.z = 0.125;
    plaqueGroup.add(frameBack, face);
    plaqueGroup.position.set(0, plaqueAnchorY, plaqueAnchorZ);
    plaqueGroup.rotation.x = 0.14; // Authentic slight downward tilt toward viewers below
    (doubleEave ? roofGroup : frameGroup).add(plaqueGroup);
  }

  // 7. Sculpted Multi-Part Palace Lanterns (六角宫灯) suspended beneath front eave
  if (includeLanterns) {
    const lGeo = new THREE.CylinderGeometry(0.36, 0.28, 0.78, 6);
    const capGeo = new THREE.ConeGeometry(0.46, 0.26, 6);
    const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.72, 5);
    const tasselGeo = new THREE.ConeGeometry(0.08, 0.42, 6);
    const offsets = [-width * 0.36, -width * 0.18, width * 0.18, width * 0.36];
    for (const lx of offsets) {
      const lz = depth * 0.5 + 0.85;
      const ly = baseY + wallHeight - 1.35;
      const rod = new THREE.Mesh(rodGeo, mats.gildedBronze);
      rod.position.set(lx, ly + 0.72, lz);
      const lantern = new THREE.Mesh(lGeo, mats.lanternPaper);
      lantern.position.set(lx, ly, lz);
      const cap = new THREE.Mesh(capGeo, mats.gildedBronze);
      cap.position.set(lx, ly + 0.48, lz);
      const baseCap = new THREE.Mesh(capGeo, mats.gildedBronze);
      baseCap.rotation.x = Math.PI;
      baseCap.position.set(lx, ly - 0.48, lz);
      const tassel = new THREE.Mesh(tasselGeo, mats.lacquerColumn);
      tassel.rotation.x = Math.PI;
      tassel.position.set(lx, ly - 0.80, lz);
      frameGroup.add(rod, lantern, cap, baseCap, tassel);
    }
  }

  root.userData = { plinthGroup, frameGroup, roofGroup };
  return root;
}

/**
 * Builds the iconic Museum-Grade Forbidden City Corner Watchtower
 * (紫禁城角楼: 九梁十八柱七十二条脊) with battered stone bastion, white marble parapet,
 * perimeter vermilion colonnade, 4 projecting gable wings (抱厦), triple-tier cross roofs,
 * ridge beasts, and gilded lotus finial.
 */
export function buildCornerWatchtower(THREE, mats, { name = 'corner_watchtower' } = {}) {
  const group = new THREE.Group();
  group.name = name;

  // 1. Stone Foundation Plinth (条石基座) & Battered Vermilion Bastion (城台墩台)
  const stoneFoot = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.3, 20.6), mats.stoneBase);
  stoneFoot.position.y = 0.65;
  stoneFoot.receiveShadow = true;

  const bastion = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.8, 8.2, 4), mats.vermilionWall);
  bastion.rotation.y = Math.PI * 0.25;
  bastion.position.y = 5.4;
  bastion.castShadow = true;
  bastion.receiveShadow = true;
  group.add(stoneFoot, bastion);

  // White marble terrace platform + perimeter marble balustrade atop bastion
  const bastionTerrace = buildMarbleTerraceTier(THREE, mats, {
    width: 16.4,
    depth: 16.4,
    height: 1.0,
    yBottom: 9.5,
    balustradeSpacing: 2.6,
    frontGapWidth: 0,
    rearGapWidth: 0,
    includeDragonSpouts: true,
  });
  group.add(bastionTerrace);

  const baseY = 10.5;

  // 2. Cross-Shaped Timber Pavilion Core + Lattice Windows (十字脊主体与隔扇窗)
  const armA = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.4, 5.6), mats.vermilionWall);
  armA.position.y = baseY + 2.2;
  const armB = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 11.6), mats.vermilionWall);
  armB.position.y = baseY + 2.2;
  armA.castShadow = armB.castShadow = true;
  group.add(armA, armB);

  // Lattice windows on all 4 protruding wing faces
  for (const [wx, wz, ry] of [
    [0, 5.86, 0],
    [0, -5.86, Math.PI],
    [5.86, 0, Math.PI * 0.5],
    [-5.86, 0, -Math.PI * 0.5],
  ]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), mats.latticeDoor);
    win.position.set(wx, baseY + 2.0, wz);
    win.rotation.y = ry;
    group.add(win);
  }

  // Perimeter Vermilion Colonnade (十八柱)
  const colGeo = new THREE.CylinderGeometry(0.22, 0.25, 4.4, 8);
  const colPts = [
    [-6.0, -3.0], [-6.0, 0], [-6.0, 3.0],
    [6.0, -3.0], [6.0, 0], [6.0, 3.0],
    [-3.0, -6.0], [0, -6.0], [3.0, -6.0],
    [-3.0, 6.0], [0, 6.0], [3.0, 6.0],
    [-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2],
  ];
  const colInst = new THREE.InstancedMesh(colGeo, mats.lacquerColumn, colPts.length);
  const dummy = new THREE.Object3D();
  colPts.forEach(([cx, cz], i) => {
    dummy.position.set(cx, baseY + 2.2, cz);
    dummy.updateMatrix();
    colInst.setMatrixAt(i, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  group.add(colInst);

  // Hexi painted architrave + 3D dougong cornice under lower eaves
  const friezeA = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.95, 6.6), mats.hexiFrieze);
  friezeA.position.y = baseY + 4.35;
  const friezeB = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.95, 12.6), mats.hexiFrieze);
  friezeB.position.y = baseY + 4.35;
  group.add(friezeA, friezeB);

  addDougongAndRafters(THREE, group, {
    width: 12.4,
    depth: 6.4,
    yBase: baseY + 4.45,
    tierH: 0.65,
    overhang: 1.5,
    mats,
    includeRafters: false,
    spacing: 2.0,
  });
  addDougongAndRafters(THREE, group, {
    width: 6.4,
    depth: 12.4,
    yBase: baseY + 4.45,
    tierH: 0.65,
    overhang: 1.5,
    mats,
    includeRafters: false,
    spacing: 2.0,
  });

  // 3. Lower Intersecting Curved Golden Roofs (一层重檐十字脊)
  const roofLowerA = new THREE.Mesh(
    createChineseHipRoofGeometry(THREE, {
      baseW: 15.2,
      baseD: 8.6,
      ridgeW: 8.0,
      height: 2.8,
      eaveFlare: 1.0,
      cornerLift: 0.95,
      segU: 12,
      segV: 6,
    }),
    mats.goldTile
  );
  roofLowerA.position.y = baseY + 4.95;
  roofLowerA.castShadow = true;

  const roofLowerB = roofLowerA.clone();
  roofLowerB.rotation.y = Math.PI * 0.5;
  group.add(roofLowerA, roofLowerB);

  // 4. Second-Tier Clerestory & Intersecting Cross-Gable Roofs (二层重檐十字歇山顶)
  const upperCoreA = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.5, 4.4), mats.hexiFrieze);
  upperCoreA.position.y = baseY + 7.5;
  const upperCoreB = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 8.8), mats.hexiFrieze);
  upperCoreB.position.y = baseY + 7.5;
  group.add(upperCoreA, upperCoreB);

  const roofMidA = new THREE.Mesh(
    createChineseHipRoofGeometry(THREE, {
      baseW: 11.4,
      baseD: 6.2,
      ridgeW: 6.2,
      height: 3.1,
      eaveFlare: 0.98,
      cornerLift: 0.96,
      segU: 12,
      segV: 6,
    }),
    mats.goldTile
  );
  roofMidA.position.y = baseY + 8.6;
  roofMidA.castShadow = true;

  const roofMidB = roofMidA.clone();
  roofMidB.rotation.y = Math.PI * 0.5;
  group.add(roofMidA, roofMidB);

  // Cross-ridge moldings & miniature ridge finials on all 4 gable ends
  for (const rot of [0, Math.PI * 0.5]) {
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.42, 0.42), mats.goldRidge);
    rBar.position.y = baseY + 11.82;
    rBar.rotation.y = rot;
    group.add(rBar);

    for (const dir of [-1, 1]) {
      const miniChiwen = buildSculptedChiwen(THREE, mats, { dir, scale: 0.46 });
      if (rot === 0) {
        miniChiwen.position.set(dir * 3.3, baseY + 11.75, 0);
      } else {
        miniChiwen.position.set(0, baseY + 11.75, dir * 3.3);
        miniChiwen.rotation.y = Math.PI * 0.5;
      }
      group.add(miniChiwen);
    }
  }

  // 5. Third-Tier Crown Pavilion Roof + Gilded Lotus Spire (三重顶宝顶)
  const crownRoof = new THREE.Mesh(
    createChineseHipRoofGeometry(THREE, {
      baseW: 5.2,
      baseD: 5.2,
      ridgeW: 0.15,
      height: 2.3,
      eaveFlare: 0.55,
      cornerLift: 0.55,
      segU: 8,
      segV: 5,
    }),
    mats.goldTile
  );
  crownRoof.position.y = baseY + 11.45;
  group.add(crownRoof);

  const finialLotus = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 0.45, 12), mats.goldRidge);
  finialLotus.position.y = baseY + 13.85;
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mats.gildedBronze);
  finialOrb.position.y = baseY + 14.42;
  const finialSpire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 10), mats.gildedBronze);
  finialSpire.position.y = baseY + 15.22;
  group.add(finialLotus, finialOrb, finialSpire);

  return group;
}

/**
 * Builds a single tier of a Fangshan White Marble Sumeru Terrace (汉白玉须弥座台基)
 * with authentic 4-step Sumeru molding, carved balustrade panels (寻杖栏板),
 * cloud-capped posts (望柱头), and instanced Dragon-Head Water Spouts (千龙吐水 · 螭首).
 */
export function buildMarbleTerraceTier(THREE, mats, {
  width = 72,
  depth = 48,
  height = 2.6,
  yBottom = 0,
  balustradeSpacing = 4.0,
  frontGapWidth = 14,
  rearGapWidth = 10,
  includeDragonSpouts = true,
} = {}) {
  const group = new THREE.Group();

  // 1. 4-Step Authentic Sumeru Marble Molding Silhouette (圭角 · 束腰 · 仰莲 · 压面石)
  const footH = Math.min(0.48, height * 0.18);
  const capH = Math.min(0.42, height * 0.16);
  const waistH = Math.max(0.4, height - footH - capH);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(width + 0.55, footH, depth + 0.55), mats.marbleRelief);
  foot.position.y = yBottom + footH * 0.5;
  foot.receiveShadow = true;

  const waist = new THREE.Mesh(new THREE.BoxGeometry(width - 0.18, waistH, depth - 0.18), mats.whiteMarble);
  waist.position.y = yBottom + footH + waistH * 0.5;
  waist.castShadow = true;
  waist.receiveShadow = true;

  const upperLotus = new THREE.Mesh(new THREE.BoxGeometry(width + 0.42, capH * 0.52, depth + 0.42), mats.marbleRelief);
  upperLotus.position.y = yBottom + footH + waistH + capH * 0.26;

  const coping = new THREE.Mesh(new THREE.BoxGeometry(width + 0.72, capH * 0.48, depth + 0.72), mats.whiteMarble);
  coping.position.y = yBottom + height - capH * 0.24;
  coping.castShadow = true;
  coping.receiveShadow = true;

  group.add(foot, waist, upperLotus, coping);

  // 2. Perimeter Marble Balustrade Rails (栏板与寻杖扶手)
  const topY = yBottom + height;
  const railH = 0.98;
  const hw = width * 0.5 - 0.25;
  const hd = depth * 0.5 - 0.25;

  function addRailSegment(x1, z1, x2, z2) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.8) return;
    const rotY = -Math.atan2(z2 - z1, x2 - x1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;

    // Lower carved panel (华板)
    const panel = new THREE.Mesh(new THREE.BoxGeometry(len, railH * 0.64, 0.20), mats.whiteMarble);
    panel.position.set(mx, topY + railH * 0.36, mz);
    panel.rotation.y = rotY;
    panel.castShadow = true;

    // Upper handrail bar (寻杖)
    const handrail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.18, 0.30), mats.marbleRelief);
    handrail.position.set(mx, topY + railH * 0.78, mz);
    handrail.rotation.y = rotY;

    group.add(panel, handrail);
  }

  const fg = frontGapWidth * 0.5;
  if (frontGapWidth <= 0) {
    addRailSegment(-hw, hd, hw, hd);
  } else if (fg < hw - 1) {
    addRailSegment(-hw, hd, -fg, hd);
    addRailSegment(fg, hd, hw, hd);
  }

  const rg = rearGapWidth * 0.5;
  if (rearGapWidth <= 0) {
    addRailSegment(-hw, -hd, hw, -hd);
  } else if (rg < hw - 1) {
    addRailSegment(-hw, -hd, -rg, -hd);
    addRailSegment(rg, -hd, hw, -hd);
  }

  addRailSegment(-hw, -hd, -hw, hd);
  addRailSegment(hw, -hd, hw, hd);

  // 3. Instanced Cloud-Capped Balustrade Posts (望柱与望柱头) & Dragon Water Spouts (千龙吐水 · 螭首)
  const postItems = [];
  const pushEdge = (x1, z1, x2, z2, outX, outZ) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(1, Math.round(len / balustradeSpacing));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      postItems.push({
        x: x1 + (x2 - x1) * t,
        z: z1 + (z2 - z1) * t,
        outX,
        outZ,
      });
    }
  };

  if (frontGapWidth <= 0) {
    pushEdge(-hw, hd, hw, hd, 0, 1);
  } else if (fg < hw - 1) {
    pushEdge(-hw, hd, -fg, hd, 0, 1);
    pushEdge(fg, hd, hw, hd, 0, 1);
  }
  if (rearGapWidth <= 0) {
    pushEdge(-hw, -hd, hw, -hd, 0, -1);
  } else if (rg < hw - 1) {
    pushEdge(-hw, -hd, -rg, -hd, 0, -1);
    pushEdge(rg, -hd, hw, -hd, 0, -1);
  }
  pushEdge(-hw, -hd, -hw, hd, -1, 0);
  pushEdge(hw, -hd, hw, hd, 1, 0);

  const postGeo = new THREE.BoxGeometry(0.32, railH + 0.30, 0.32);
  const capGeo = new THREE.CylinderGeometry(0.11, 0.21, 0.34, 8);
  const postInst = new THREE.InstancedMesh(postGeo, mats.whiteMarble, postItems.length);
  const capInst = new THREE.InstancedMesh(capGeo, mats.marbleRelief, postItems.length);

  let spoutInst = null;
  if (includeDragonSpouts) {
    const spoutGeo = new THREE.BoxGeometry(0.24, 0.24, 0.92);
    spoutInst = new THREE.InstancedMesh(spoutGeo, mats.marbleRelief, postItems.length);
  }

  const dummy = new THREE.Object3D();
  postItems.forEach(({ x, z, outX, outZ }, idx) => {
    dummy.position.set(x, topY + (railH + 0.30) * 0.5, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x, topY + railH + 0.44, z);
    dummy.updateMatrix();
    capInst.setMatrixAt(idx, dummy.matrix);

    if (spoutInst) {
      const rotY = Math.atan2(outX, outZ);
      dummy.position.set(x + outX * 0.68, topY - 0.16, z + outZ * 0.68);
      dummy.rotation.set(0.08, rotY, 0);
      dummy.updateMatrix();
      spoutInst.setMatrixAt(idx, dummy.matrix);
    }
  });

  postInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  postInst.computeBoundingSphere();
  capInst.computeBoundingSphere();
  group.add(postInst, capInst);

  if (spoutInst) {
    spoutInst.instanceMatrix.needsUpdate = true;
    spoutInst.computeBoundingSphere();
    group.add(spoutInst);
  }

  return group;
}

/**
 * Builds a ceremonial stairway with real instanced stepped marble treads (石阶踏步),
 * central carved Cloud-Dragon Bas-Relief Ramp (丹陛云龙御路石雕), and cloud-capped balustrades.
 */
export function buildImperialStairway(THREE, mats, {
  width = 14,
  height = 7.6,
  length = 16,
  hasDragonRamp = true,
} = {}) {
  const group = new THREE.Group();
  const slopeAngle = Math.atan2(height, length);
  const hyp = Math.hypot(height, length);

  // 1. Solid masonry supporting core beneath the stepped treads
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(length, 0);
  shape.lineTo(0, Math.max(0.2, height - 0.18));
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: width - 0.2, bevelEnabled: false });
  extrudeGeo.translate(0, 0, -(width - 0.2) * 0.5);
  extrudeGeo.rotateY(-Math.PI * 0.5);
  const wedge = new THREE.Mesh(extrudeGeo, mats.whiteMarble);
  wedge.castShadow = true;
  wedge.receiveShadow = true;
  group.add(wedge);

  // 2. Real Stepped Marble Treads (石阶踏步) via InstancedMesh
  const numSteps = Math.max(8, Math.round(height * 3.2));
  const stepRise = height / numSteps;
  const stepRun = length / numSteps;
  const dummy = new THREE.Object3D();

  const rampW = hasDragonRamp ? Math.min(width * 0.38, 4.6) : 0;

  if (hasDragonRamp) {
    const flankW = Math.max(1.2, (width - rampW - 1.4) * 0.5);
    const treadGeo = new THREE.BoxGeometry(flankW, stepRise * 1.15, stepRun * 1.15);
    const treadInst = new THREE.InstancedMesh(treadGeo, mats.whiteMarble, numSteps * 2);
    treadInst.receiveShadow = true;
    treadInst.castShadow = true;
    let idx = 0;
    for (let s = 0; s < numSteps; s++) {
      const sy = (s + 0.5) * stepRise;
      const sz = length - (s + 0.5) * stepRun;
      for (const dir of [-1, 1]) {
        dummy.position.set(dir * (rampW * 0.5 + 0.45 + flankW * 0.5), sy, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        treadInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    treadInst.instanceMatrix.needsUpdate = true;
    treadInst.computeBoundingSphere();
    group.add(treadInst);
  } else {
    const treadGeo = new THREE.BoxGeometry(width - 0.9, stepRise * 1.15, stepRun * 1.15);
    const treadInst = new THREE.InstancedMesh(treadGeo, mats.whiteMarble, numSteps);
    treadInst.receiveShadow = true;
    treadInst.castShadow = true;
    for (let s = 0; s < numSteps; s++) {
      dummy.position.set(0, (s + 0.5) * stepRise, length - (s + 0.5) * stepRun);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      treadInst.setMatrixAt(s, dummy.matrix);
    }
    treadInst.instanceMatrix.needsUpdate = true;
    treadInst.computeBoundingSphere();
    group.add(treadInst);
  }

  // 3. Outer Flanking Stepped Marble Balustrades + Cloud-Capped End Posts (望柱)
  const addSlopeRail = (xPos, thick = 0.52, railH = 1.08) => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(thick, railH, hyp + 0.2),
      mats.marbleRelief
    );
    wall.position.set(xPos, height * 0.5 + railH * 0.44, length * 0.5);
    wall.rotation.x = slopeAngle;
    wall.castShadow = true;
    group.add(wall);

    // Top & bottom carved cloud-capped marble end posts
    for (const [py, pz] of [
      [height + 0.65, 0.22],
      [0.65, length - 0.12],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(thick + 0.14, 1.38, thick + 0.14), mats.whiteMarble);
      post.position.set(xPos, py, pz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.42, 8), mats.marbleRelief);
      cap.position.set(xPos, py + 0.85, pz);
      group.add(post, cap);
    }
  };

  addSlopeRail(-(width * 0.5 - 0.25), 0.54, 1.08);
  addSlopeRail(width * 0.5 - 0.25, 0.54, 1.08);

  // 4. Central Carved Imperial Cloud-Dragon Bas-Relief Ramp (丹陛云龙大石雕)
  if (hasDragonRamp) {
    const rampBody = new THREE.Mesh(
      new THREE.BoxGeometry(rampW, 0.34, hyp + 0.18),
      mats.whiteMarble
    );
    rampBody.position.set(0, height * 0.5 + 0.16, length * 0.5);
    rampBody.rotation.x = slopeAngle;
    rampBody.castShadow = true;
    rampBody.receiveShadow = true;
    group.add(rampBody);

    // High-resolution carved dragon relief top plate
    const reliefPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(rampW - 0.14, hyp + 0.08),
      mats.dragonRampRelief || mats.marbleRelief
    );
    reliefPlane.position.set(0, height * 0.5 + 0.35, length * 0.5);
    reliefPlane.rotation.x = -Math.PI * 0.5 + slopeAngle;
    reliefPlane.receiveShadow = true;
    group.add(reliefPlane);

    // Inner dividing balustrades framing the Dragon Ramp
    addSlopeRail(-(rampW * 0.5 + 0.22), 0.36, 0.88);
    addSlopeRail(rampW * 0.5 + 0.22, 0.36, 0.88);
  }

  return group;
}

/**
 * Builds an authentic Hollow-Arch Semicircular White Marble Golden Water Bridge (单孔拱券汉白玉金水桥)
 * with open water clearance underneath the vault, carved arch keystone ring, curved deck,
 * relief parapets, and instanced lotus-capped balustrade posts.
 */
export function buildMarbleBridge(THREE, mats, {
  width = 7.2,
  span = 18.5,
  archRise = 2.25,
} = {}) {
  const group = new THREE.Group();
  const halfSpan = span * 0.5;
  const archR = Math.min(halfSpan * 0.46, 4.1);
  const deckBaseH = 0.65;

  // 1. Extruded Hollow-Arch Bridge Body (Side Spandrels + Open Semicircular Vault underneath!)
  const archShape = new THREE.Shape();
  archShape.moveTo(-halfSpan, -0.3);
  archShape.lineTo(-archR, -0.3);
  // Semicircular vault cutout opening over the Golden Water River
  const archSegs = 20;
  for (let i = 0; i <= archSegs; i++) {
    const ang = Math.PI - (i / archSegs) * Math.PI;
    const ax = Math.cos(ang) * archR;
    const ay = Math.sin(ang) * (archRise + 0.05);
    archShape.lineTo(ax, ay);
  }
  archShape.lineTo(halfSpan, -0.3);

  // Curved upper deck silhouette returning from +halfSpan to -halfSpan
  const topSegs = 20;
  for (let i = 0; i <= topSegs; i++) {
    const u = 1 - i / topSegs;
    const x = (u - 0.5) * span;
    const y = Math.sin(u * Math.PI) * archRise + deckBaseH;
    archShape.lineTo(x, y);
  }
  archShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: width,
    bevelEnabled: false,
  });
  // Rotate so span runs along Z and width runs along X
  bodyGeo.translate(0, 0, -width * 0.5);
  bodyGeo.rotateY(-Math.PI * 0.5);

  const bridgeBody = new THREE.Mesh(bodyGeo, mats.whiteMarble);
  bridgeBody.castShadow = true;
  bridgeBody.receiveShadow = true;
  group.add(bridgeBody);

  // 2. Sculpted Arch Voussoir Ring Trim (拱券边石) on both East & West bridge faces
  const ringCurvePts = [];
  for (let i = 0; i <= 16; i++) {
    const ang = Math.PI - (i / 16) * Math.PI;
    ringCurvePts.push(new THREE.Vector3(0, Math.sin(ang) * (archRise + 0.14), Math.cos(ang) * (archR + 0.08)));
  }
  const ringCurve = new THREE.CatmullRomCurve3(ringCurvePts);
  const ringGeo = new THREE.TubeGeometry(ringCurve, 18, 0.16, 6, false);
  for (const dir of [-1, 1]) {
    const ring = new THREE.Mesh(ringGeo, mats.marbleRelief);
    ring.position.x = dir * (width * 0.5 + 0.04);
    group.add(ring);
  }

  // 3. Curved Marble Relief Parapets & Instanced Lotus-Capped Posts (望柱栏板)
  const segments = 12;
  const segLen = span / segments;
  const postCoords = [];

  for (let i = 0; i < segments; i++) {
    const um = (i + 0.5) / segments;
    const z = (um - 0.5) * span;
    const y = Math.sin(um * Math.PI) * archRise + deckBaseH;
    const slope = Math.cos(um * Math.PI) * (archRise * Math.PI / span);

    for (const dir of [-1, 1]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.82, segLen + 0.12),
        mats.whiteMarble
      );
      rail.position.set(dir * (width * 0.5 - 0.16), y + 0.42, z);
      rail.rotation.x = -Math.atan(slope);
      rail.castShadow = true;

      const handrail = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.16, segLen + 0.14),
        mats.marbleRelief
      );
      handrail.position.set(dir * (width * 0.5 - 0.16), y + 0.86, z);
      handrail.rotation.x = -Math.atan(slope);
      group.add(rail, handrail);
    }
  }

  // Posts at every segment boundary on both sides
  for (let i = 0; i <= segments; i += 2) {
    const u = i / segments;
    const z = (u - 0.5) * span;
    const y = Math.sin(u * Math.PI) * archRise + deckBaseH;
    for (const dir of [-1, 1]) {
      postCoords.push([dir * (width * 0.5 - 0.16), y, z]);
    }
  }

  const postGeo = new THREE.BoxGeometry(0.32, 1.18, 0.32);
  const capGeo = new THREE.CylinderGeometry(0.10, 0.20, 0.34, 8);
  const postInst = new THREE.InstancedMesh(postGeo, mats.whiteMarble, postCoords.length);
  const capInst = new THREE.InstancedMesh(capGeo, mats.marbleRelief, postCoords.length);
  const dummy = new THREE.Object3D();

  postCoords.forEach(([px, py, pz], idx) => {
    dummy.position.set(px, py + 0.58, pz);
    dummy.updateMatrix();
    postInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px, py + 1.28, pz);
    dummy.updateMatrix();
    capInst.setMatrixAt(idx, dummy.matrix);
  });

  postInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  postInst.computeBoundingSphere();
  capInst.computeBoundingSphere();
  group.add(postInst, capInst);

  return group;
}
