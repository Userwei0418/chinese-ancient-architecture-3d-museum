/**
 * Yellow Crane Tower Architectural Geometry Builders (黄鹤楼精工营造模块)
 *
 * Upgraded Museum-Grade Jiangnan Architectural Craftsmanship:
 *   1. Sweeping Jiangnan Flying-Eave Roofs (`江南翼角高翘琉璃顶`) + Curved Hexagonal Roof (`六角攒尖飞檐`)
 *      with dramatic upturned corner swoops, golden ridge beasts (`仙人走兽`), sculpted Chiwen finials (`正吻`),
 *      exposed instanced eave rafter tails (`飞椽`), and hanging bronze wind-bells (`风铎`)
 *   2. 5-Story Cruciform Yellow Crane Tower (`黄鹤楼五层主体 · 七十二柱 · 六十翘角`)
 *      — Every floor's 4 projecting cardinal wing pavilions (`四面抱厦`) are structurally supported by
 *        projecting timber/marble decks, crimson balustrades, twin outer crimson columns with marble lotus bases,
 *        Suzhou painted architraves, 3D dougong brackets, gilded gable bargeboards (`博风板`) & pendant lotus (`悬鱼`)!
 *      — Ground floor opens into a warm-lit triple-bay entrance revealing the `白云黄鹤` ceramic mural hall;
 *        Third floor proudly displays the monumental gilded `黄鹤楼` vertical plaque!
 *      — Top 5F transitions through an ornate clerestory frieze & dougong ring into the soaring pyramidal
 *        golden crown roof with 8-petal carved lotus collar & 7.5m gilded calabash spire (`鎏金葫芦宝顶`).
 *   3. Two-Tier Carved White Marble Sumeru Terrace with Instanced Dragon Water Spouts (`螭首`)
 *   4. Ceremonial Archway (`三楚一楼牌坊`) with Carved Marble Drum-Stones (`抱鼓石`) & 3D Dougong Beams
 *   5. Yuan Dynasty Shengxiang White Lama Stupa (`胜像宝塔`) with Carved Lotus Belt & Gilded Canopy Chains
 *   6. Bronze Yellow Crane Sculpture (`黄鹤归来铜雕`) with Layered Wing Feathers, Cloud Scrolls & Marble Ring
 *   7. Millennium Bell Pavilion (`千禧吉祥钟亭`) with Authentic Curved Hexagonal Flying Eaves (`六角起翘重檐`)
 *   8. Jiangnan White-Wall Grey-Tile Corridors & Wuhan Yangtze River Bridge (`武汉长江大桥`)
 */

/**
 * Custom Jiangnan curved hip/pyramidal roof geometry with extra-dramatic upturned flying eaves (翼角高翘).
 */
export function createJiangnanRoofGeometry(THREE, {
  baseW = 14,
  baseD = 14,
  ridgeW = 0.2,
  height = 4.6,
  eaveFlare = 1.75,
  cornerLift = 1.95,
  sag = 0.30,
  segU = 14,
  segV = 8,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  const halfBW = baseW * 0.5;
  const halfBD = baseD * 0.5;
  const halfRW = Math.min(ridgeW * 0.5, Math.max(0.05, halfBW - 0.5));

  function addSlopedFace(p00, p10, p01, p11, span) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const yCurve = Math.pow(v, 1.46 + sag);
      const flare = (1 - v) * (1 - v) * eaveFlare;

      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cornerFactor = Math.pow(Math.abs(u * 2 - 1), 2.1);
        const lift = Math.pow(1 - v, 1.8) * cornerLift * cornerFactor;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const y = height * yCurve + lift;

        const rad = Math.hypot(x, z) || 1;
        x += (x / rad) * flare * (0.26 + 0.74 * cornerFactor);
        z += (z / rad) * flare * (0.26 + 0.74 * cornerFactor);

        positions.push(x, y, z);
        uvs.push(u * (span / 6.5), v * (height / 3.4));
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

  addSlopedFace([-halfBW, 0, halfBD], [halfBW, 0, halfBD], [-halfRW, height, 0], [halfRW, height, 0], baseW);
  addSlopedFace([halfBW, 0, -halfBD], [-halfBW, 0, -halfBD], [halfRW, height, 0], [-halfRW, height, 0], baseW);
  addSlopedFace([halfBW, 0, halfBD], [halfBW, 0, -halfBD], [halfRW, height, 0], [halfRW, height, 0], baseD);
  addSlopedFace([-halfBW, 0, -halfBD], [-halfBW, 0, halfBD], [-halfRW, height, 0], [-halfRW, height, 0], baseD);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Custom Curved Hexagonal Flying-Eave Roof (`六角攒尖飞檐顶`) for the Millennium Bell Pavilion!
 * Replaces primitive straight cones with authentic concave curved slopes & 6 soaring upturned corners.
 */
export function createHexagonalFlyingRoofGeometry(THREE, {
  outerRadius = 7.4,
  innerRadius = 0.12,
  height = 3.4,
  cornerLift = 1.25,
  cornerFlare = 0.95,
  segU = 8,
  segV = 7,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  for (let side = 0; side < 6; side++) {
    const a0 = (side / 6) * Math.PI * 2;
    const a1 = ((side + 1) / 6) * Math.PI * 2;
    const p0x = Math.cos(a0) * outerRadius;
    const p0z = Math.sin(a0) * outerRadius;
    const p1x = Math.cos(a1) * outerRadius;
    const p1z = Math.sin(a1) * outerRadius;
    const t0x = Math.cos(a0) * innerRadius;
    const t0z = Math.sin(a0) * innerRadius;
    const t1x = Math.cos(a1) * innerRadius;
    const t1z = Math.sin(a1) * innerRadius;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const yCurve = Math.pow(v, 1.55);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cf = Math.pow(Math.abs(u * 2 - 1), 2.1);
        const lift = Math.pow(1 - v, 1.85) * cornerLift * cf;
        const flare = Math.pow(1 - v, 1.85) * cornerFlare * cf;

        const bx = p0x + (p1x - p0x) * u;
        const bz = p0z + (p1z - p0z) * u;
        const tx = t0x + (t1x - t0x) * u;
        const tz = t0z + (t1z - t0z) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const rad = Math.hypot(x, z) || 1;
        x += (x / rad) * flare;
        z += (z / rad) * flare;
        const y = height * yCurve + lift;

        positions.push(x, y, z);
        uvs.push(u * 1.4, v * 1.2);
      }
    }

    const rowLen = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = vertOffset + iv * rowLen + iu;
        const b = a + 1;
        const c = a + rowLen;
        const d = c + 1;
        indices.push(a, d, b, a, c, d);
      }
    }
    vertOffset += (segV + 1) * rowLen;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sweeping perimeter skirt eave (层间重檐飞翼) wrapping around each story of Yellow Crane Tower.
 */
export function createJiangnanSkirtEaveGeometry(THREE, {
  outerW = 28,
  outerD = 28,
  innerW = 21,
  innerD = 21,
  height = 2.6,
  cornerLift = 1.85,
  cornerFlare = 1.55,
  segU = 14,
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
      const yCurve = Math.pow(v, 1.45);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cornerFactor = Math.pow(Math.abs(u * 2 - 1), 2.1);
        const lift = Math.pow(1 - v, 1.8) * cornerLift * cornerFactor;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const y = height * yCurve + lift;

        const rad = Math.hypot(x, z) || 1;
        const flare = Math.pow(1 - v, 1.8) * cornerFlare * cornerFactor;
        x += (x / rad) * flare;
        z += (z / rad) * flare;

        positions.push(x, y, z);
        uvs.push(u * (span / 6.8), v * 1.15);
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
 * Helper: Sculpted Imperial Chiwen Dragon Finial (`正吻 / 螭吻`) gripping main ridge ends.
 */
function buildSculptedChiwen(THREE, mats, { dir = 1, scale = 0.65 } = {}) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.36, 0.0);
  shape.lineTo(0.36, 0.0);
  shape.quadraticCurveTo(0.55, 0.95, 0.16, 1.65);
  shape.quadraticCurveTo(-0.32, 1.88, -0.48, 1.25);
  shape.quadraticCurveTo(-0.22, 1.05, -0.18, 0.65);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.21);
  const body = new THREE.Mesh(geo, mats.goldRidge);
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.56, 0.24), mats.gildedBronze);
  crest.position.set(0.36, 1.18, 0);
  crest.rotation.z = -0.30;
  g.add(body, crest);
  g.scale.set(dir * scale, scale, scale);
  return g;
}

/**
 * Helper: Curved gilded diagonal hip ridges, marching mythical ridge beasts (`仙人走兽`),
 * upturned wing-tip dragon tails, and hanging bronze wind-bells (`风铎`) at all 4 corners.
 */
function addDiagonalRidgesAndBells(THREE, parent, mats, {
  outerW,
  outerD,
  innerW,
  innerD,
  yBottom,
  height,
  cornerLift,
  cornerFlare = 1.55,
  ridgeRadius = 0.19,
  beastCount = 5,
}) {
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const bellGeo = new THREE.ConeGeometry(0.16, 0.34, 6);
  const beastTransforms = [];
  const dummy = new THREE.Object3D();

  for (const [sx, sz] of corners) {
    const ox0 = sx * outerW * 0.5;
    const oz0 = sz * outerD * 0.5;
    const rad = Math.hypot(ox0, oz0) || 1;
    const ox = ox0 + (ox0 / rad) * cornerFlare;
    const oz = oz0 + (oz0 / rad) * cornerFlare;
    const ix = sx * innerW * 0.5;
    const iz = sz * innerD * 0.5;

    const p0 = new THREE.Vector3(ix, yBottom + height + 0.12, iz);
    const p1 = new THREE.Vector3((ix + ox) * 0.5, yBottom + height * 0.36, (iz + oz) * 0.5);
    const p2 = new THREE.Vector3(ox, yBottom + cornerLift + 0.12, oz);

    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, ridgeRadius, 6, false), mats.goldRidge);
    parent.add(tube);

    // Ornate upturned wing-tip finial + hanging bronze wind-bell
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.78, 6), mats.gildedBronze);
    tip.position.set(ox, yBottom + cornerLift + 0.44, oz);
    tip.rotation.z = -sx * 0.42;
    tip.rotation.x = sz * 0.42;
    parent.add(tip);

    const bell = new THREE.Mesh(bellGeo, mats.gildedBronze);
    bell.position.set(ox * 0.985, yBottom + cornerLift - 0.25, oz * 0.985);
    parent.add(bell);

    // Marching Mythical Roof Beasts (`骑凤仙人 + 走兽`) along the upturned lower third of each hip ridge
    if (beastCount > 0) {
      for (let b = 0; b < beastCount; b++) {
        const t = 0.94 - (b / Math.max(1, beastCount)) * 0.34;
        const pos = curve.getPoint(t);
        const tan = curve.getTangent(t);
        const yaw = Math.atan2(tan.x, tan.z);
        const sc = b === 0 ? 1.24 : 0.85 + (b / beastCount) * 0.16;
        beastTransforms.push({ pos, yaw, sc });
      }
    }
  }

  if (beastTransforms.length > 0) {
    const beastGeo = new THREE.ConeGeometry(0.15, 0.46, 5);
    beastGeo.translate(0, 0.23, 0);
    const beastInst = new THREE.InstancedMesh(beastGeo, mats.gildedBronze, beastTransforms.length);
    beastTransforms.forEach(({ pos, yaw, sc }, idx) => {
      dummy.position.set(pos.x, pos.y + 0.12, pos.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sc, sc * 1.12, sc * 1.22);
      dummy.updateMatrix();
      beastInst.setMatrixAt(idx, dummy.matrix);
    });
    beastInst.instanceMatrix.needsUpdate = true;
    beastInst.computeBoundingSphere();
    parent.add(beastInst);
  }
}

/**
 * Helper: Instanced 3D Stepped Dougong Brackets (`立体斗拱群`) + Exposed Eave Rafter Tails (`檐椽/飞椽`)
 */
function addDougongAndRafters(THREE, parent, mats, {
  width,
  depth,
  yBase,
  height = 0.85,
  overhang = 2.6,
  spacing = 1.85,
  wingClearHalf = 0,
}) {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const nx = Math.max(4, Math.round(width / spacing));
  const nz = Math.max(4, Math.round(depth / spacing));
  const items = [];

  for (let i = 0; i <= nx; i++) {
    const x = -hw + (i / nx) * width;
    if (wingClearHalf > 0 && Math.abs(x) < wingClearHalf) continue;
    items.push({ x, z: hd + 0.12, ry: 0 });
    items.push({ x, z: -hd - 0.12, ry: Math.PI });
  }
  for (let j = 1; j < nz; j++) {
    const z = -hd + (j / nz) * depth;
    if (wingClearHalf > 0 && Math.abs(z) < wingClearHalf) continue;
    items.push({ x: hw + 0.12, z, ry: Math.PI * 0.5 });
    items.push({ x: -hw - 0.12, z, ry: -Math.PI * 0.5 });
  }

  if (items.length > 0) {
    const lowerGeo = new THREE.BoxGeometry(0.38, height * 0.42, 0.72);
    const upperGeo = new THREE.BoxGeometry(0.60, height * 0.34, 1.24);
    const lowerInst = new THREE.InstancedMesh(lowerGeo, mats.dougongJade, items.length);
    const upperInst = new THREE.InstancedMesh(upperGeo, mats.goldRidge, items.length);
    const dummy = new THREE.Object3D();

    items.forEach(({ x, z, ry }, idx) => {
      const dx = Math.sin(ry);
      const dz = Math.cos(ry);
      dummy.position.set(x + dx * 0.28, yBase + height * 0.22, z + dz * 0.28);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lowerInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x + dx * 0.62, yBase + height * 0.60, z + dz * 0.62);
      dummy.updateMatrix();
      upperInst.setMatrixAt(idx, dummy.matrix);
    });

    lowerInst.instanceMatrix.needsUpdate = true;
    upperInst.instanceMatrix.needsUpdate = true;
    lowerInst.computeBoundingSphere();
    upperInst.computeBoundingSphere();
    parent.add(lowerInst, upperInst);
  }

  // Exposed Eave Rafter Tails (飞椽) tucked cleanly UNDER eaveY so zero rafter tips pierce roof tiles!
  const rSpacing = Math.max(0.76, spacing * 0.44);
  const rnx = Math.max(8, Math.round((width + overhang) / rSpacing));
  const rnz = Math.max(8, Math.round((depth + overhang) / rSpacing));
  const rafters = [];

  for (let i = 0; i <= rnx; i++) {
    const x = -(hw + overhang * 0.38) + (i / rnx) * (width + overhang * 0.76);
    if (wingClearHalf > 0 && Math.abs(x) < wingClearHalf + 0.12) continue;
    rafters.push({ x, z: hd + overhang * 0.40, ry: 0 });
    rafters.push({ x, z: -(hd + overhang * 0.40), ry: Math.PI });
  }
  for (let j = 1; j < rnz; j++) {
    const z = -(hd + overhang * 0.38) + (j / rnz) * (depth + overhang * 0.76);
    if (wingClearHalf > 0 && Math.abs(z) < wingClearHalf + 0.12) continue;
    rafters.push({ x: hw + overhang * 0.40, z, ry: Math.PI * 0.5 });
    rafters.push({ x: -(hw + overhang * 0.40), z, ry: -Math.PI * 0.5 });
  }

  if (rafters.length > 0) {
    const rafterGeo = new THREE.BoxGeometry(0.14, 0.16, overhang * 0.80);
    const rafterInst = new THREE.InstancedMesh(rafterGeo, mats.rafterWood, rafters.length);
    const dummy = new THREE.Object3D();
    rafters.forEach(({ x, z, ry }, idx) => {
      dummy.position.set(x, yBase + height * 0.68, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rafterInst.setMatrixAt(idx, dummy.matrix);
    });
    rafterInst.instanceMatrix.needsUpdate = true;
    rafterInst.computeBoundingSphere();
    parent.add(rafterInst);
  }
}

/**
 * Helper: Builds a single tier of the White Marble Sumeru Terrace with carved relief panels,
 * cloud-capped posts, and instanced Dragon-Head Water Spouts (`千龙吐水 · 螭首`).
 */
export function buildMarbleTerraceTier(THREE, mats, {
  width = 40,
  depth = 40,
  height = 2.6,
  yBottom = 0,
  frontGap = 9.0,
  rearGap = 6.5,
  postSpacing = 3.0,
  includeDragonSpouts = true,
} = {}) {
  const group = new THREE.Group();
  const footH = Math.min(0.46, height * 0.18);
  const capH = Math.min(0.44, height * 0.17);
  const waistH = Math.max(0.4, height - footH - capH);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, footH, depth + 0.65), mats.marbleRelief);
  foot.position.y = yBottom + footH * 0.5;
  foot.receiveShadow = true;

  const waist = new THREE.Mesh(new THREE.BoxGeometry(width - 0.18, waistH, depth - 0.18), mats.whiteMarble);
  waist.position.y = yBottom + footH + waistH * 0.5;
  waist.castShadow = true;
  waist.receiveShadow = true;

  const lotusMolding = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, capH * 0.48, depth + 0.45), mats.marbleRelief);
  lotusMolding.position.y = yBottom + footH + waistH + capH * 0.24;

  const coping = new THREE.Mesh(new THREE.BoxGeometry(width + 0.78, capH * 0.52, depth + 0.78), mats.whiteMarble);
  coping.position.y = yBottom + height - capH * 0.26;
  coping.castShadow = true;
  coping.receiveShadow = true;

  group.add(foot, waist, lotusMolding, coping);

  const topY = yBottom + height;
  const railH = 1.04;
  const hw = width * 0.5 - 0.26;
  const hd = depth * 0.5 - 0.26;
  const posts = [];

  function addRail(x1, z1, x2, z2, outX, outZ) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.7) return;
    const ry = -Math.atan2(z2 - z1, x2 - x1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;

    const panel = new THREE.Mesh(new THREE.BoxGeometry(len, railH * 0.64, 0.22), mats.marbleRelief);
    panel.position.set(mx, topY + railH * 0.35, mz);
    panel.rotation.y = ry;
    panel.castShadow = true;

    const handrail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.19, 0.32), mats.whiteMarble);
    handrail.position.set(mx, topY + railH * 0.78, mz);
    handrail.rotation.y = ry;
    group.add(panel, handrail);

    const n = Math.max(1, Math.round(len / postSpacing));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      posts.push({ x: x1 + (x2 - x1) * t, z: z1 + (z2 - z1) * t, outX, outZ });
    }
  }

  const fg = frontGap * 0.5;
  if (frontGap > 0 && fg < hw - 0.8) {
    addRail(-hw, hd, -fg, hd, 0, 1);
    addRail(fg, hd, hw, hd, 0, 1);
  } else {
    addRail(-hw, hd, hw, hd, 0, 1);
  }

  const rg = rearGap * 0.5;
  if (rearGap > 0 && rg < hw - 0.8) {
    addRail(-hw, -hd, -rg, -hd, 0, -1);
    addRail(rg, -hd, hw, -hd, 0, -1);
  } else {
    addRail(-hw, -hd, hw, -hd, 0, -1);
  }

  addRail(-hw, -hd, -hw, hd, -1, 0);
  addRail(hw, -hd, hw, hd, 1, 0);

  const postGeo = new THREE.BoxGeometry(0.32, railH + 0.30, 0.32);
  const capGeo = new THREE.CylinderGeometry(0.10, 0.21, 0.34, 8);
  const postInst = new THREE.InstancedMesh(postGeo, mats.whiteMarble, posts.length);
  const capInst = new THREE.InstancedMesh(capGeo, mats.marbleRelief, posts.length);
  let spoutInst = null;
  if (includeDragonSpouts) {
    spoutInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.24, 0.92), mats.marbleRelief, posts.length);
  }
  const dummy = new THREE.Object3D();

  posts.forEach(({ x, z, outX, outZ }, idx) => {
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
 * Builds a sloped stone stairway with vertical-end sheared side parapets and solid masonry wedge.
 */
export function buildHillsideStairway(THREE, mats, {
  width = 8.4,
  zTop = 20.0,
  yTop = 18.6,
  zBottom = 30.0,
  yBottom = 14.0,
  stepCount = 16,
  hasCentralReliefRamp = true,
  foundationDepth = 6.0,
} = {}) {
  const group = new THREE.Group();
  const dz = zBottom - zTop;
  const dy = yTop - yBottom;
  const run = Math.abs(dz);
  const dirZ = Math.sign(dz) || 1;

  const shape = new THREE.Shape();
  shape.moveTo(0, -foundationDepth);
  shape.lineTo(run, -foundationDepth);
  shape.lineTo(run, 0);
  shape.lineTo(0, dy);
  shape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  wedgeGeo.translate(0, 0, -width * 0.5);
  wedgeGeo.rotateY(dirZ > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
  const wedge = new THREE.Mesh(wedgeGeo, mats.graniteStone);
  wedge.position.set(0, yBottom, zTop);
  wedge.castShadow = true;
  wedge.receiveShadow = true;
  group.add(wedge);

  const treadD = run / stepCount;
  const treadH = dy / stepCount;
  const treadGeo = new THREE.BoxGeometry(width - 0.85, treadH * 1.12, treadD * 1.15);
  const treadInst = new THREE.InstancedMesh(treadGeo, mats.whiteMarble, stepCount);
  treadInst.receiveShadow = true;
  const dummy = new THREE.Object3D();

  for (let i = 0; i < stepCount; i++) {
    const t = (i + 0.5) / stepCount;
    const z = zTop + dz * t;
    const y = yTop - dy * t;
    dummy.position.set(0, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    treadInst.setMatrixAt(i, dummy.matrix);
  }
  treadInst.instanceMatrix.needsUpdate = true;
  treadInst.computeBoundingSphere();
  group.add(treadInst);

  const railH = 1.08;
  const pShape = new THREE.Shape();
  pShape.moveTo(0, dy - 0.15);
  pShape.lineTo(run, -0.15);
  pShape.lineTo(run, railH);
  pShape.lineTo(0, dy + railH);
  pShape.closePath();

  const parapetGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.44, bevelEnabled: false });
  parapetGeo.translate(0, 0, -0.22);
  parapetGeo.rotateY(dirZ > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);

  for (const sx of [-1, 1]) {
    const pMesh = new THREE.Mesh(parapetGeo, mats.marbleRelief);
    pMesh.position.set(sx * (width * 0.5 - 0.24), yBottom, zTop);
    pMesh.castShadow = true;
    pMesh.receiveShadow = true;
    group.add(pMesh);

    for (const [py, pz] of [
      [yTop + railH * 0.65, zTop + dirZ * 0.18],
      [yBottom + railH * 0.65, zBottom - dirZ * 0.18],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.48, railH + 0.36, 0.48), mats.whiteMarble);
      post.position.set(sx * (width * 0.5 - 0.24), py, pz);
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 0.36, 8), mats.marbleRelief);
      finial.position.set(sx * (width * 0.5 - 0.24), py + railH * 0.65 + 0.24, pz);
      group.add(post, finial);
    }
  }

  if (hasCentralReliefRamp) {
    const rampW = Math.min(2.7, width * 0.28);
    const rShape = new THREE.Shape();
    rShape.moveTo(0, dy - 0.05);
    rShape.lineTo(run, -0.05);
    rShape.lineTo(run, 0.26);
    rShape.lineTo(0, dy + 0.26);
    rShape.closePath();
    const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: rampW, bevelEnabled: false });
    rGeo.translate(0, 0, -rampW * 0.5);
    rGeo.rotateY(dirZ > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
    const ramp = new THREE.Mesh(rGeo, mats.marbleRelief);
    ramp.position.set(0, yBottom, zTop);
    group.add(ramp);
  }

  return group;
}

/**
 * Helper: Builds ONE Story of the Cruciform Yellow Crane Tower with FULL Structural Wing Support!
 * Every projecting cardinal wing pavilion (`四面抱厦`) now includes:
 *   - Projecting floor deck + crimson balustrade
 *   - Twin outer crimson columns with marble lotus plinths
 *   - Suzhou painted architrave beam & dougong brackets beneath the wing eave
 *   - Carved gable pediment (`山花板`), gilded bargeboards (`博风板`), and pendant lotus (`悬鱼`)
 *   - Curved hip ridges, sculpted Chiwen finials (`正吻`), marching beasts & bronze wind-bells!
 */
function buildYellowCraneStory(THREE, mats, {
  floorIndex = 1,
  yBase = 18.6,
  storyH = 7.8,
  galleryW = 26.0,
  coreW = 19.6,
  bays = 5,
  eaveOverhang = 3.8,
  eaveH = 2.7,
  cornerLift = 1.95,
  plaqueMode = 'none', // 'horizontal_1f' | 'vertical_3f' | 'none'
  isTopFloor = false,
} = {}) {
  const group = new THREE.Group();
  group.name = `yellow_crane_floor_${floorIndex}`;

  const colH = storyH - 1.35;
  const hw = galleryW * 0.5;
  const cw = coreW * 0.5;
  const colR = Math.max(0.26, Math.min(0.46, galleryW / 58));

  // 1. Floor Gallery Slab & Crimson-Gold Timber Balustrade (凹凸外廊平坐与连续朱红栏杆)
  const wingW = galleryW * 0.44;
  const wingHalfOpening = wingW * 0.38;
  if (floorIndex > 1) {
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(galleryW + 0.8, 0.48, galleryW + 0.8),
      mats.whiteMarble
    );
    deck.position.y = yBase + 0.24;
    deck.receiveShadow = true;
    group.add(deck);

    // Split each main gallery rail cleanly around the projecting wing balcony opening (zero rail overlap!)
    const railH = 0.98;
    const outerSpanHalf = hw + 0.22;
    const segLen = Math.max(0.4, outerSpanHalf - wingHalfOpening);
    const segCenter = wingHalfOpening + segLen * 0.5;
    for (const sideSign of [-1, 1]) {
      for (const endSign of [-1, 1]) {
        // ±Z faces split left & right of wing opening
        const railZ = new THREE.Mesh(new THREE.BoxGeometry(segLen, railH * 0.58, 0.16), mats.crimsonLacquer);
        railZ.position.set(endSign * segCenter, yBase + 0.48 + railH * 0.32, sideSign * (hw + 0.16));
        const topZ = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.06, 0.15, 0.22), mats.goldRidge);
        topZ.position.set(endSign * segCenter, yBase + 0.48 + railH * 0.78, sideSign * (hw + 0.16));
        group.add(railZ, topZ);

        // ±X faces split front & rear of wing opening
        const railX = new THREE.Mesh(new THREE.BoxGeometry(0.16, railH * 0.58, segLen), mats.crimsonLacquer);
        railX.position.set(sideSign * (hw + 0.16), yBase + 0.48 + railH * 0.32, endSign * segCenter);
        const topX = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, segLen + 0.06), mats.goldRidge);
        topX.position.set(sideSign * (hw + 0.16), yBase + 0.48 + railH * 0.78, endSign * segCenter);
        group.add(railX, topX);
      }
    }
  }

  // 2. Inner Core Pavilion Body + 4-Sided Carved Lattice Windows (with open 1F Ceramic Mural Sanctuary!)
  if (floorIndex === 1) {
    // Ground floor opens its front central bay to reveal the warm golden `白云黄鹤` ceramic mural hall!
    const sideW = coreW * 0.34;
    for (const dir of [-1, 1]) {
      const sideCore = new THREE.Mesh(new THREE.BoxGeometry(sideW, colH, coreW), mats.vermilionWall);
      sideCore.position.set(dir * (cw - sideW * 0.5), yBase + colH * 0.5, 0);
      sideCore.castShadow = true;
      sideCore.receiveShadow = true;
      group.add(sideCore);

      const frontSideWin = new THREE.Mesh(new THREE.PlaneGeometry(sideW * 0.86, colH * 0.78), mats.latticeWindow);
      frontSideWin.position.set(dir * (cw - sideW * 0.5), yBase + colH * 0.42 + 0.2, cw + 0.08);
      group.add(frontSideWin);
    }

    // Recessed back sanctuary wall + glowing `白云黄鹤` Ceramic Mural inside 1F hall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.34, colH, 1.4), mats.vermilionWall);
    backWall.position.set(0, yBase + colH * 0.5, -cw + 0.7);
    const mural = new THREE.Mesh(new THREE.PlaneGeometry(coreW * 0.30, colH * 0.68), mats.ceramicMural);
    mural.position.set(0, yBase + colH * 0.44, -cw + 1.55);
    const transom = new THREE.Mesh(new THREE.BoxGeometry(coreW * 0.34, colH * 0.24, 0.6), mats.latticeWindow);
    transom.position.set(0, yBase + colH * 0.88, cw - 0.15);
    group.add(backWall, mural, transom);

    // Pair of open crimson carved folding doors flanking the 1F entrance
    for (const dir of [-1, 1]) {
      const ajar = new THREE.Mesh(new THREE.BoxGeometry(2.4, colH * 0.74, 0.22), mats.latticeWindow);
      ajar.position.set(dir * (coreW * 0.15 - 0.75), yBase + colH * 0.38, cw - 0.9);
      ajar.rotation.y = dir * 0.88;
      group.add(ajar);
    }

    // Rear, East & West Lattice Walls
    for (const [wx, wz, ry] of [
      [0, -cw - 0.08, Math.PI],
      [cw + 0.08, 0, Math.PI * 0.5],
      [-cw - 0.08, 0, -Math.PI * 0.5],
    ]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(coreW * 0.84, colH * 0.78), mats.latticeWindow);
      win.position.set(wx, yBase + colH * 0.42 + 0.2, wz);
      win.rotation.y = ry;
      group.add(win);
    }
  } else {
    const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(coreW, colH, coreW), mats.vermilionWall);
    coreMesh.position.y = yBase + colH * 0.5;
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    group.add(coreMesh);

    const winW = coreW * 0.84;
    const winH = colH * 0.78;
    for (const [wx, wz, ry] of [
      [0, cw + 0.08, 0],
      [0, -cw - 0.08, Math.PI],
      [cw + 0.08, 0, Math.PI * 0.5],
      [-cw - 0.08, 0, -Math.PI * 0.5],
    ]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), mats.latticeWindow);
      win.position.set(wx, yBase + winH * 0.52 + 0.25, wz);
      win.rotation.y = ry;
      group.add(win);
    }
  }

  // 3. Perimeter Crimson Lacquered Colonnade (朱红廊柱 + 双层汉白玉覆盆柱础)
  const colPts = [];
  for (let i = 0; i <= bays; i++) {
    const p = -hw + (i / bays) * galleryW;
    colPts.push([p, hw], [p, -hw]);
  }
  for (let j = 1; j < bays; j++) {
    const p = -hw + (j / bays) * galleryW;
    colPts.push([-hw, p], [hw, p]);
  }

  const colGeo = new THREE.CylinderGeometry(colR * 0.92, colR, colH, 12);
  const drumGeo = new THREE.CylinderGeometry(colR * 1.25, colR * 1.50, 0.34, 12);
  const plinthGeo = new THREE.BoxGeometry(colR * 3.0, 0.18, colR * 3.0);
  const colInst = new THREE.InstancedMesh(colGeo, mats.crimsonLacquer, colPts.length);
  const drumInst = new THREE.InstancedMesh(drumGeo, mats.marbleRelief, colPts.length);
  const plinthInst = new THREE.InstancedMesh(plinthGeo, mats.whiteMarble, colPts.length);
  colInst.castShadow = true;
  colInst.receiveShadow = true;
  const dummy = new THREE.Object3D();

  colPts.forEach(([cx, cz], idx) => {
    dummy.position.set(cx, yBase + colH * 0.5, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    colInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, yBase + 0.30, cz);
    dummy.updateMatrix();
    drumInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, yBase + 0.10, cz);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(idx, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  drumInst.instanceMatrix.needsUpdate = true;
  plinthInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  drumInst.computeBoundingSphere();
  plinthInst.computeBoundingSphere();
  group.add(colInst, drumInst, plinthInst);

  // 4. Suzhou Polychrome Painted Architrave + 3D Dougong Bracket Belt + Exposed Eave Rafter Tails
  const friezeH = Math.max(0.95, storyH * 0.16);
  const frieze = new THREE.Mesh(
    new THREE.BoxGeometry(galleryW + 0.58, friezeH, galleryW + 0.58),
    mats.suzhouFrieze
  );
  frieze.position.y = yBase + colH - friezeH * 0.12;
  frieze.castShadow = true;
  group.add(frieze);

  const dougongY = yBase + colH + friezeH * 0.32;
  const dougongH = Math.max(0.72, friezeH * 0.66);
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(galleryW + 1.02, dougongH * 0.78, galleryW + 1.02),
    mats.darkTimber
  );
  soffit.position.y = dougongY + dougongH * 0.39;
  group.add(soffit);

  addDougongAndRafters(THREE, group, mats, {
    width: galleryW + 0.9,
    depth: galleryW + 0.9,
    yBase: dougongY,
    height: dougongH,
    overhang: eaveOverhang * 0.80,
    spacing: Math.max(1.6, galleryW / (bays * 2.2)),
    wingClearHalf: wingW * 0.42,
  });

  // 5. Main Perimeter Golden Glazed Flying-Eave Roof Skirt (主体四面重檐飞翼)
  const eaveY = dougongY + dougongH * 0.85;
  const outerW = galleryW + eaveOverhang * 2;
  const innerW = isTopFloor ? galleryW * 0.80 : galleryW * 0.82;

  const skirtGeo = createJiangnanSkirtEaveGeometry(THREE, {
    outerW,
    outerD: outerW,
    innerW,
    innerD: innerW,
    height: eaveH,
    cornerLift,
    cornerFlare: 1.55,
  });
  const skirtMesh = new THREE.Mesh(skirtGeo, mats.goldTile);
  skirtMesh.position.y = eaveY;
  skirtMesh.castShadow = true;
  skirtMesh.receiveShadow = true;
  group.add(skirtMesh);

  addDiagonalRidgesAndBells(THREE, group, mats, {
    outerW,
    outerD: outerW,
    innerW,
    innerD: innerW,
    yBottom: eaveY,
    height: eaveH,
    cornerLift,
    cornerFlare: 1.55,
    ridgeRadius: 0.19,
    beastCount: 5,
  });

  // 6. Signature Yellow Crane Tower Feature: 4 Structurally Supported Projecting Cardinal Wing Pavilions (`四面抱厦`)
  const wingDepthSpan = eaveOverhang * 0.92;
  const wingRoofD = eaveOverhang * 1.48 + 1.4;
  const wingH = isTopFloor ? eaveH * 1.14 : eaveH * 1.08;
  const wingLift = cornerLift * 0.94;
  const wingFlare = 1.12;
  const wingRidgeW = wingW * 0.56;

  const wingGeo = createJiangnanRoofGeometry(THREE, {
    baseW: wingW,
    baseD: wingRoofD,
    ridgeW: wingRidgeW,
    height: wingH,
    eaveFlare: wingFlare,
    cornerLift: wingLift,
    sag: 0.26,
    segU: 10,
    segV: 6,
  });

  // Authentic Xieshan (`歇山`) upper side-end gable dormer (`山花板`) strictly matched to the ±X upper roof slope (v = 0.74 -> 1.0)!
  const halfWW = wingW * 0.5;
  const halfWD = wingRoofD * 0.5;
  const halfWRW = wingRidgeW * 0.5;
  const sideGableBase = wingRoofD * 0.25;
  const sideGableH = wingH * 0.41;
  const gableFaceX = halfWRW + (halfWW - halfWRW) * 0.26;
  const gableExtrudeDepth = Math.max(0.45, gableFaceX - halfWRW + 0.35);
  const gShape = new THREE.Shape();
  gShape.moveTo(-sideGableBase * 0.5, 0);
  gShape.lineTo(sideGableBase * 0.5, 0);
  gShape.lineTo(0, sideGableH);
  gShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gShape, { depth: gableExtrudeDepth, bevelEnabled: false });

  for (let side = 0; side < 4; side++) {
    const angle = side * Math.PI * 0.5;
    const wg = new THREE.Group();
    wg.rotation.y = angle;

    const projZ = hw + wingDepthSpan * 0.62;
    const roofZ = hw + eaveOverhang * 0.52;
    // Proud architectural lift above main skirt roof — crisp saddle intersection with ZERO coplanar Z-fighting!
    const wingRoofY = eaveY + 0.44;

    // A. Projecting Wing Floor Deck & Continuous Crimson Balustrade starting flush outside main deck
    if (floorIndex > 1) {
      const deckStartZ = hw + 0.40;
      const deckEndZ = projZ + 0.36;
      const deckLen = Math.max(0.4, deckEndZ - deckStartZ);
      const wDeck = new THREE.Mesh(
        new THREE.BoxGeometry(wingW * 0.78, 0.44, deckLen),
        mats.whiteMarble
      );
      wDeck.position.set(0, yBase + 0.22, deckStartZ + deckLen * 0.5);
      wg.add(wDeck);

      const frontRail = new THREE.Mesh(
        new THREE.BoxGeometry(wingW * 0.76 + 0.16, 0.56, 0.16),
        mats.crimsonLacquer
      );
      frontRail.position.set(0, yBase + 0.74, projZ + 0.22);
      const frontTop = new THREE.Mesh(
        new THREE.BoxGeometry(wingW * 0.76 + 0.24, 0.15, 0.22),
        mats.goldRidge
      );
      frontTop.position.set(0, yBase + 1.06, projZ + 0.22);
      wg.add(frontRail, frontTop);

      // Side return balustrades connecting cleanly into the split main gallery rail
      const sideRailStart = hw + 0.24;
      const sideRailLen = Math.max(0.3, projZ + 0.14 - sideRailStart);
      for (const dir of [-1, 1]) {
        const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, sideRailLen), mats.crimsonLacquer);
        sRail.position.set(dir * wingHalfOpening, yBase + 0.74, sideRailStart + sideRailLen * 0.5);
        const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, sideRailLen + 0.04), mats.goldRidge);
        sTop.position.set(dir * wingHalfOpening, yBase + 1.06, sideRailStart + sideRailLen * 0.5);
        wg.add(sRail, sTop);
      }
    }

    // B. Twin Outer Crimson Support Columns + Marble Lotus Bases on EVERY Floor (抱厦承重朱柱)
    for (const dir of [-1, 1]) {
      const cx = dir * wingW * 0.34;
      const wCol = new THREE.Mesh(
        new THREE.CylinderGeometry(colR * 0.86, colR * 0.94, colH, 10),
        mats.crimsonLacquer
      );
      wCol.position.set(cx, yBase + colH * 0.5, projZ);
      wCol.castShadow = true;

      const wDrum = new THREE.Mesh(
        new THREE.CylinderGeometry(colR * 1.18, colR * 1.42, 0.30, 10),
        mats.marbleRelief
      );
      wDrum.position.set(cx, yBase + 0.24, projZ);
      wg.add(wCol, wDrum);
    }

    // C. Continuous Suzhou Painted Wing Architrave & Dark Timber Soffit Box (flush top/bottom with main frieze!)
    const friezeStartZ = hw + 0.295;
    const friezeEndZ = projZ + 0.36;
    const friezeLen = Math.max(0.4, friezeEndZ - friezeStartZ);
    const wFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(wingW * 0.78, friezeH, friezeLen),
      mats.suzhouFrieze
    );
    wFrieze.position.set(0, yBase + colH - friezeH * 0.12, friezeStartZ + friezeLen * 0.5);

    const soffitStartZ = hw + 0.515;
    const soffitEndZ = projZ + 0.48;
    const soffitLen = Math.max(0.4, soffitEndZ - soffitStartZ);
    const wSoffit = new THREE.Mesh(
      new THREE.BoxGeometry(wingW * 0.78 + 0.28, dougongH * 0.78, soffitLen),
      mats.darkTimber
    );
    wSoffit.position.set(0, dougongY + dougongH * 0.39, soffitStartZ + soffitLen * 0.5);
    wg.add(wFrieze, wSoffit);

    // Dedicated front wing dougong brackets cleanly supporting the projecting wing eave
    const wBracketCount = Math.max(3, Math.round((wingW * 0.72) / 1.8));
    for (let bi = 0; bi <= wBracketCount; bi++) {
      const bx = -wingW * 0.34 + (bi / wBracketCount) * (wingW * 0.68);
      const bkLow = new THREE.Mesh(new THREE.BoxGeometry(0.34, dougongH * 0.38, 0.62), mats.dougongJade);
      bkLow.position.set(bx, dougongY + dougongH * 0.22, soffitEndZ + 0.24);
      const bkUp = new THREE.Mesh(new THREE.BoxGeometry(0.54, dougongH * 0.30, 1.04), mats.goldRidge);
      bkUp.position.set(bx, dougongY + dougongH * 0.58, soffitEndZ + 0.52);
      wg.add(bkLow, bkUp);
    }

    // D. Sweeping Wing Golden Glazed Roof + Main Ridge + Sculpted Chiwen Dragon Finials!
    const wRoof = new THREE.Mesh(wingGeo, mats.goldTile);
    wRoof.position.set(0, wingRoofY, roofZ);
    wRoof.castShadow = true;
    wRoof.receiveShadow = true;
    wg.add(wRoof);

    const wRidgeLen = wingRidgeW + 0.2;
    const wRidge = new THREE.Mesh(new THREE.BoxGeometry(wRidgeLen, 0.36, 0.36), mats.goldRidge);
    wRidge.position.set(0, wingRoofY + wingH + 0.16, roofZ);
    wg.add(wRidge);

    // Exact wing outer corner position matching createJiangnanRoofGeometry radial flare
    const cornerRad = Math.hypot(halfWW, halfWD) || 1;
    const tipXAbs = halfWW + (halfWW / cornerRad) * wingFlare;
    const tipZFront = roofZ + halfWD + (halfWD / cornerRad) * wingFlare;

    for (const dir of [-1, 1]) {
      const chiwen = buildSculptedChiwen(THREE, mats, {
        dir,
        scale: Math.max(0.32, 0.52 - floorIndex * 0.04),
      });
      chiwen.position.set(dir * (wRidgeLen * 0.48), wingRoofY + wingH + 0.18, roofZ);
      wg.add(chiwen);

      // Authentic ±X Xieshan Side Gable Screen (`山花板`) sealed strictly inside upper slope + Pendant Lotus (`悬鱼`)
      const gMesh = new THREE.Mesh(gableGeo, mats.suzhouFrieze);
      if (dir > 0) {
        // Extrusion runs +Z locally -> rotate -PI/2 puts extrusion inward along -X, outer face at +gableFaceX
        gMesh.rotation.y = -Math.PI * 0.5;
      } else {
        // Extrusion runs +Z locally -> rotate +PI/2 puts extrusion inward along +X, outer face at -gableFaceX
        gMesh.rotation.y = Math.PI * 0.5;
      }
      gMesh.position.set(dir * gableFaceX, wingRoofY + wingH * 0.60, roofZ);
      const xuanyu = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 0.48, 6), mats.gildedBronze);
      xuanyu.position.set(dir * (gableFaceX + 0.12), wingRoofY + wingH * 0.84, roofZ);
      wg.add(gMesh, xuanyu);

      // Upturned wing-corner dragon tips + hanging bronze wind-bells aligned precisely on wing corner tips
      const ox = dir * tipXAbs;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.60, 6), mats.gildedBronze);
      tip.position.set(ox, wingRoofY + wingLift + 0.32, tipZFront);
      tip.rotation.z = -dir * 0.36;
      tip.rotation.x = 0.36;
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 6), mats.gildedBronze);
      bell.position.set(ox * 0.985, wingRoofY + wingLift - 0.22, tipZFront - 0.08);
      wg.add(tip, bell);
    }

    // E. Hanging Hexagonal Palace Lanterns cleanly beneath wing eave overhang (clear of columns)
    for (const dir of [-1, 1]) {
      const lx = dir * wingW * 0.26;
      const lz = projZ + 0.72;
      const ly = eaveY - 0.66;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.66, 5), mats.gildedBronze);
      rod.position.set(lx, ly + 0.52, lz);
      const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.54, 6), mats.lanternGlow);
      lBody.position.set(lx, ly, lz);
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.20, 6), mats.gildedBronze);
      lCap.position.set(lx, ly + 0.33, lz);
      const lTassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.30, 5), mats.crimsonLacquer);
      lTassel.rotation.x = Math.PI;
      lTassel.position.set(lx, ly - 0.40, lz);
      wg.add(rod, lBody, lCap, lTassel);
    }

    // F. Imperial Gold-on-Lapis Plaques with STRICT mathematical clearance across full width & height!
    if (plaqueMode === 'horizontal_1f' && (side === 0 || side === 2)) {
      const pw = 4.2;
      const ph = 1.55;
      const pFrame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.28, ph + 0.28, 0.24), mats.gildedBronze);
      const pFace = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        mats.getPlaque(side === 0 ? '气吞云梦' : '楚天极目', { horizontal: true })
      );
      pFace.position.z = 0.135;
      const pGroup = new THREE.Group();
      pGroup.add(pFrame, pFace);
      pGroup.position.set(0, yBase + colH - friezeH * 0.92, projZ + 0.66);
      pGroup.rotation.x = 0.08;
      wg.add(pGroup);
    } else if (plaqueMode === 'vertical_3f' && (side === 0 || side === 2)) {
      // Exact outer front center Z of the wing roof lip at u = 0.5, v = 0:
      const wingFrontEaveCenterZ = roofZ + halfWD + wingFlare * 0.26;
      const pw = 2.45;
      const ph = 3.85;
      const tilt = 0.08;
      // Place plaque strictly proud of the flaring roof lip across ENTIRE frame width (+0.64m margin)!
      const plaqueZ = wingFrontEaveCenterZ + 0.64;
      const plaqueY = wingRoofY + 0.24;

      const pFrame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.28, ph + 0.28, 0.24), mats.gildedBronze);
      const pFace = new THREE.Mesh(
        new THREE.PlaneGeometry(pw, ph),
        mats.getPlaque('黄鹤楼', { horizontal: false })
      );
      pFace.position.z = 0.135;
      const pGroup = new THREE.Group();
      pGroup.add(pFrame, pFace);
      pGroup.position.set(0, plaqueY, plaqueZ);
      pGroup.rotation.x = tilt;
      wg.add(pGroup);

      // Clean Under-Eave Gilded Mounting Bracket: twin horizontal struts strictly BELOW wingRoofY + rear spine!
      // Zero mounting hardware ever pierces the golden glazed roof slope!
      const anchorZ = projZ + 0.32;
      const strutEndZ = plaqueZ - 0.14;
      const strutLen = Math.max(0.4, strutEndZ - anchorZ);
      for (const sx of [-0.52, 0.52]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, strutLen), mats.gildedBronze);
        strut.position.set(sx, wingRoofY - 0.26, anchorZ + strutLen * 0.5);
        wg.add(strut);
      }
      const rearSpine = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.14), mats.gildedBronze);
      rearSpine.position.set(0, wingRoofY - 0.26, strutEndZ);
      wg.add(rearSpine);
    }

    group.add(wg);
  }

  return { group, topY: eaveY + eaveH * 0.92, eaveY };
}

/**
 * Builds the Complete 5-Story Yellow Crane Tower (`黄鹤楼五层主体与鎏金宝顶`)
 */
export function buildYellowCraneMainTower(THREE, mats, { baseY = 18.6 } = {}) {
  const root = new THREE.Group();
  root.name = 'yellow_crane_main_tower';

  const lowerStoriesGroup = new THREE.Group();
  lowerStoriesGroup.name = 'tower_lower_stories';
  const upperStoriesGroup = new THREE.Group();
  upperStoriesGroup.name = 'tower_upper_stories';
  const crownSpireGroup = new THREE.Group();
  crownSpireGroup.name = 'tower_crown_spire';
  root.add(lowerStoriesGroup, upperStoriesGroup, crownSpireGroup);

  // Story 1 (26.4m gallery, open ceramic mural entrance, `气吞云梦` plaque, 12 soaring eaves)
  const f1 = buildYellowCraneStory(THREE, mats, {
    floorIndex: 1,
    yBase: baseY,
    storyH: 8.6,
    galleryW: 26.4,
    coreW: 19.6,
    bays: 5,
    eaveOverhang: 3.9,
    eaveH: 2.8,
    cornerLift: 2.05,
    plaqueMode: 'horizontal_1f',
    isTopFloor: false,
  });
  lowerStoriesGroup.add(f1.group);

  // Story 2 (22.2m gallery, 12 soaring eaves)
  const f2 = buildYellowCraneStory(THREE, mats, {
    floorIndex: 2,
    yBase: f1.topY - 0.18,
    storyH: 7.4,
    galleryW: 22.2,
    coreW: 16.4,
    bays: 5,
    eaveOverhang: 3.5,
    eaveH: 2.55,
    cornerLift: 1.92,
    plaqueMode: 'none',
    isTopFloor: false,
  });
  lowerStoriesGroup.add(f2.group);

  // Story 3 (18.4m gallery, iconic monumental vertical `黄鹤楼` gilded plaque, 12 soaring eaves)
  const f3 = buildYellowCraneStory(THREE, mats, {
    floorIndex: 3,
    yBase: f2.topY - 0.18,
    storyH: 6.8,
    galleryW: 18.4,
    coreW: 13.4,
    bays: 4,
    eaveOverhang: 3.2,
    eaveH: 2.35,
    cornerLift: 1.85,
    plaqueMode: 'vertical_3f',
    isTopFloor: false,
  });
  upperStoriesGroup.add(f3.group);

  // Story 4 (14.8m gallery, 12 soaring eaves)
  const f4 = buildYellowCraneStory(THREE, mats, {
    floorIndex: 4,
    yBase: f3.topY - 0.18,
    storyH: 6.3,
    galleryW: 14.8,
    coreW: 10.6,
    bays: 4,
    eaveOverhang: 2.9,
    eaveH: 2.2,
    cornerLift: 1.78,
    plaqueMode: 'none',
    isTopFloor: false,
  });
  upperStoriesGroup.add(f4.group);

  // Story 5 (11.6m gallery, full lower skirt eave + 4 projecting top wings!)
  const f5 = buildYellowCraneStory(THREE, mats, {
    floorIndex: 5,
    yBase: f4.topY - 0.18,
    storyH: 5.8,
    galleryW: 11.6,
    coreW: 8.2,
    bays: 3,
    eaveOverhang: 2.7,
    eaveH: 2.1,
    cornerLift: 1.82,
    plaqueMode: 'none',
    isTopFloor: true,
  });
  upperStoriesGroup.add(f5.group);

  // Crown Clerestory Frieze & Dougong Ring (顶层上檐明层与斗拱) supporting the soaring pyramidal crown roof!
  const clerestoryBaseY = f5.topY - 0.15;
  const clereW = 9.4;
  const clereH = 2.05;
  const clereFrieze = new THREE.Mesh(new THREE.BoxGeometry(clereW, clereH, clereW), mats.suzhouFrieze);
  clereFrieze.position.y = clerestoryBaseY + clereH * 0.5;
  clereFrieze.castShadow = true;
  crownSpireGroup.add(clereFrieze);

  addDougongAndRafters(THREE, crownSpireGroup, mats, {
    width: clereW + 0.4,
    depth: clereW + 0.4,
    yBase: clerestoryBaseY + clereH * 0.52,
    height: 0.78,
    overhang: 2.5,
    spacing: 1.5,
  });

  // Crown Pyramidal Golden Roof (顶层攒尖鎏金琉璃大顶 — sweeping 8.6m high crown!)
  const crownBaseY = clerestoryBaseY + clereH * 0.94;
  const crownBaseW = 15.8;
  const crownH = 8.6;
  const crownGeo = createJiangnanRoofGeometry(THREE, {
    baseW: crownBaseW,
    baseD: crownBaseW,
    ridgeW: 0.16,
    height: crownH,
    eaveFlare: 2.15,
    cornerLift: 2.55,
    sag: 0.36,
    segU: 16,
    segV: 10,
  });
  const crownRoof = new THREE.Mesh(crownGeo, mats.goldTile);
  crownRoof.position.y = crownBaseY;
  crownRoof.castShadow = true;
  crownRoof.receiveShadow = true;
  crownSpireGroup.add(crownRoof);

  addDiagonalRidgesAndBells(THREE, crownSpireGroup, mats, {
    outerW: crownBaseW,
    outerD: crownBaseW,
    innerW: 0.3,
    innerD: 0.3,
    yBottom: crownBaseY,
    height: crownH,
    cornerLift: 2.55,
    cornerFlare: 2.15,
    ridgeRadius: 0.25,
    beastCount: 7,
  });

  // Carved 8-Petal Gilded Lotus Collar + 7.5m Gilded Bronze Lotus-Calabash Spire (`鎏金葫芦宝顶`)
  const spireY = crownBaseY + crownH;
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), mats.gildedBronze);
    petal.scale.set(0.68, 1.35, 0.35);
    petal.position.set(Math.cos(a) * 1.18, spireY + 0.36, Math.sin(a) * 1.18);
    petal.rotation.y = -a + Math.PI * 0.5;
    petal.rotation.x = 0.28;
    crownSpireGroup.add(petal);
  }

  const spireProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(1.52, 0.0),
    new THREE.Vector2(1.26, 0.48),
    new THREE.Vector2(0.86, 0.90),
    new THREE.Vector2(1.18, 1.42),
    new THREE.Vector2(0.76, 1.95),
    new THREE.Vector2(1.30, 2.75),
    new THREE.Vector2(1.22, 3.35),
    new THREE.Vector2(0.56, 3.98),
    new THREE.Vector2(0.90, 4.58),
    new THREE.Vector2(0.70, 5.20),
    new THREE.Vector2(0.24, 5.85),
    new THREE.Vector2(0.10, 6.95),
    new THREE.Vector2(0.01, 7.55),
  ];
  const spireMesh = new THREE.Mesh(new THREE.LatheGeometry(spireProfile, 24), mats.gildedBronze);
  spireMesh.position.y = spireY - 0.12;
  spireMesh.castShadow = true;
  crownSpireGroup.add(spireMesh);

  for (const [ry, rad] of [[1.42, 1.28], [3.05, 1.36], [4.75, 0.98]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.088, 8, 24), mats.goldRidge);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = spireY + ry;
    crownSpireGroup.add(ring);
  }

  root.userData = {
    lowerStoriesGroup,
    upperStoriesGroup,
    crownSpireGroup,
    totalHeight: spireY + 7.55 - baseY,
  };
  return root;
}

/**
 * Builds the 3-Bay Ceremonial Marble & Glazed-Tile Archway (`三楚一楼 · 黄鹤楼牌坊`)
 * Upgraded with carved marble drum-stones (`抱鼓石`), 3D dougong brackets, Chiwen finials, and hanging lanterns!
 */
export function buildCeremonialArchway(THREE, mats, { text = '三楚一楼' } = {}) {
  const group = new THREE.Group();
  group.name = 'yellow_crane_archway';

  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(17.8, 2.8, 4.0), mats.graniteStone);
  baseSlab.position.y = -1.1;
  baseSlab.receiveShadow = true;
  group.add(baseSlab);

  const xs = [-6.8, -2.5, 2.5, 6.8];
  const heights = [6.3, 8.8, 8.8, 6.3];
  xs.forEach((px, idx) => {
    const h = heights[idx];
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.1, 1.85), mats.marbleRelief);
    plinth.position.set(px, 0.55, 0);
    plinth.castShadow = true;

    // Pair of authentic sculpted Marble Drum-Stones (`抱鼓石`) clamping front & back of every pillar!
    for (const sz of [-1, 1]) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 14), mats.whiteMarble);
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(px, 0.85, sz * 0.92);
      const lionCap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mats.marbleRelief);
      lionCap.position.set(px, 1.38, sz * 0.92);
      group.add(drum, lionCap);
    }

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, h, 12), mats.crimsonLacquer);
    pillar.position.set(px, 0.8 + h * 0.5, 0);
    pillar.castShadow = true;

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 12), mats.gildedBronze);
    collar.position.set(px, 0.8 + h - 0.12, 0);
    group.add(plinth, pillar, collar);
  });

  const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.15, 0.72), mats.suzhouFrieze);
  mainBeam.position.set(0, 7.6, 0);
  const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.9, 0.64), mats.suzhouFrieze);
  upperBeam.position.set(0, 9.2, 0);
  group.add(mainBeam, upperBeam);

  // Small 3D dougong brackets under center archway roof
  for (let i = -2; i <= 2; i++) {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 1.18), mats.dougongJade);
    bk.position.set(i * 1.05, 9.55, 0);
    group.add(bk);
  }

  for (const sx of [-1, 1]) {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 0.65), mats.suzhouFrieze);
    sideBeam.position.set(sx * 4.65, 6.5, 0);
    group.add(sideBeam);

    // Hanging glowing palace lantern centered in each side bay
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.64, 6), mats.lanternGlow);
    lan.position.set(sx * 4.65, 5.55, 0);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 6), mats.gildedBronze);
    lCap.position.set(sx * 4.65, 5.95, 0);
    group.add(lan, lCap);
  }

  // Double-Sided Horizontal Calligraphy Plaque (`三楚一楼`) cleanly straddling beams with zero Z-fighting
  const plaqueBack = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.56, 0.88), mats.gildedBronze);
  plaqueBack.position.set(0, 8.38, 0);
  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.58, 1.34),
    mats.getPlaque(text, { horizontal: true })
  );
  plaqueFace.position.set(0, 8.38, 0.455);
  const plaqueRear = plaqueFace.clone();
  plaqueRear.position.set(0, 8.38, -0.455);
  plaqueRear.rotation.y = Math.PI;
  group.add(plaqueBack, plaqueFace, plaqueRear);

  // 3 Upturned Golden Glazed Rooflets + Ridge Chiwen Finials (side roofs cleanly abutting inner tall pillars)
  const centerRoof = new THREE.Mesh(
    createJiangnanRoofGeometry(THREE, {
      baseW: 6.8,
      baseD: 3.1,
      ridgeW: 4.5,
      height: 2.25,
      eaveFlare: 0.82,
      cornerLift: 0.96,
      segU: 10,
      segV: 5,
    }),
    mats.goldTile
  );
  centerRoof.position.set(0, 9.75, 0);
  centerRoof.castShadow = true;
  const cRidge = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.34, 0.34), mats.goldRidge);
  cRidge.position.set(0, 12.12, 0);
  group.add(centerRoof, cRidge);
  for (const dir of [-1, 1]) {
    const cw = buildSculptedChiwen(THREE, mats, { dir, scale: 0.42 });
    cw.position.set(dir * 2.25, 12.05, 0);
    group.add(cw);
  }

  for (const sx of [-1, 1]) {
    const sideRoof = new THREE.Mesh(
      createJiangnanRoofGeometry(THREE, {
        baseW: 4.45,
        baseD: 2.6,
        ridgeW: 3.0,
        height: 1.72,
        eaveFlare: 0.62,
        cornerLift: 0.78,
        segU: 8,
        segV: 5,
      }),
      mats.goldTile
    );
    sideRoof.position.set(sx * 4.95, 7.12, 0);
    sideRoof.castShadow = true;
    const sRidge = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.28, 0.28), mats.goldRidge);
    sRidge.position.set(sx * 4.95, 8.96, 0);
    group.add(sideRoof, sRidge);
  }

  return group;
}

/**
 * Builds the Authentic Yuan Dynasty Shengxiang White Lama Stupa (`元代胜像宝塔`, 1343)
 * Upgraded with carved octagonal lotus-petal collar, arched stone reliefs, and gilded canopy chains!
 */
export function buildShengxiangWhiteStupa(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'shengxiang_white_stupa';

  const subBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.3, 4.4, 8), mats.graniteStone);
  subBase.position.y = -1.7;
  subBase.receiveShadow = true;
  group.add(subBase);

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.0, 1.55, 8), mats.marbleRelief);
  tier1.position.y = 1.25;
  tier1.castShadow = true;
  tier1.receiveShadow = true;

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.85, 1.35, 8), mats.whiteMarble);
  tier2.position.y = 2.68;
  tier2.castShadow = true;
  group.add(tier1, tier2);

  // Carved 12-petal white marble lotus belt around the dome base
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), mats.marbleRelief);
    petal.scale.set(0.85, 1.2, 0.42);
    petal.position.set(Math.cos(a) * 2.68, 3.45, Math.sin(a) * 2.68);
    petal.rotation.y = -a + Math.PI * 0.5;
    group.add(petal);
  }

  const domePts = [
    new THREE.Vector2(2.62, 0.0),
    new THREE.Vector2(2.90, 0.65),
    new THREE.Vector2(3.22, 1.85),
    new THREE.Vector2(3.00, 3.25),
    new THREE.Vector2(2.28, 4.35),
    new THREE.Vector2(1.48, 4.95),
    new THREE.Vector2(1.34, 5.25),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 28), mats.stupaWhite);
  dome.position.y = 3.30;
  dome.castShadow = true;
  dome.receiveShadow = true;
  group.add(dome);

  // Ornate gilded doorway niche (`眼光门`) with flame-arch crest
  const nicheFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 0.42), mats.gildedBronze);
  nicheFrame.position.set(0, 5.35, 2.98);
  const nicheArch = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.85, 4), mats.gildedBronze);
  nicheArch.rotation.y = Math.PI * 0.25;
  nicheArch.position.set(0, 6.55, 2.98);
  group.add(nicheFrame, nicheArch);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.76, 1.82), mats.stupaWhite);
  neck.position.y = 8.82;
  group.add(neck);

  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const r = 1.12 * (1 - t * 0.60);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.90, r, 0.24, 18), mats.gildedBronze);
    ring.position.y = 9.35 + i * 0.27;
    ring.castShadow = true;
    group.add(ring);
  }

  const parasol = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.52, 0.24, 18), mats.gildedBronze);
  parasol.position.y = 12.45;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mats.gildedBronze);
  orb.position.y = 13.02;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 10), mats.gildedBronze);
  tip.position.y = 13.85;
  group.add(parasol, orb, tip);

  // 8 Gilded Canopy Pendant Tassels (`宝盖垂铃`)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pendant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.68, 6), mats.gildedBronze);
    pendant.position.set(Math.cos(a) * 1.38, 12.02, Math.sin(a) * 1.38);
    group.add(pendant);
  }

  return group;
}

/**
 * Builds the Iconic Bronze Yellow Crane Sculpture (`黄鹤归来铜雕`)
 * Upgraded with octagonal carved marble fence ring, bronze cloud scrolls, and layered soaring crane feathers!
 */
export function buildYellowCraneSculpture(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'bronze_yellow_crane_sculpture';

  const subBase = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 3.2, 8), mats.graniteStone);
  subBase.position.y = -1.3;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.15, 1.72, 8), mats.marbleRelief);
  plinth.position.y = 1.12;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  const lotusCap = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.45, 0.44, 8), mats.whiteMarble);
  lotusCap.position.y = 2.15;
  group.add(subBase, plinth, lotusCap);

  // Decorative 8-post carved marble surround ring around the pedestal
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.cos(a) * 4.55;
    const pz = Math.sin(a) * 4.55;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.28), mats.whiteMarble);
    post.position.set(px, 0.55, pz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.marbleRelief);
    cap.position.set(px, 1.18, pz);
    group.add(post, cap);
  }

  // Sculpted Bronze Tortoise + Coiled Snake + Rising Auspicious Cloud Scrolls
  const tortoise = new THREE.Mesh(new THREE.SphereGeometry(1.95, 18, 14), mats.agedBronze);
  tortoise.scale.set(1.06, 0.48, 1.28);
  tortoise.position.set(0, 2.80, 0);
  tortoise.castShadow = true;
  group.add(tortoise);

  const snakeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.45, 2.65, 0.85),
    new THREE.Vector3(-0.2, 3.35, 1.35),
    new THREE.Vector3(1.38, 3.12, 0.22),
    new THREE.Vector3(0.65, 3.55, -1.25),
    new THREE.Vector3(-0.95, 3.82, -0.62),
  ]);
  const snake = new THREE.Mesh(new THREE.TubeGeometry(snakeCurve, 22, 0.25, 8, false), mats.agedBronze);
  group.add(snake);

  // Sculpted Bronze Cloud Scrolls (`祥云托鹤`)
  for (const [cx, cy, cz, sc] of [
    [-1.2, 3.25, 0.85, 0.65],
    [1.25, 3.35, 0.72, 0.62],
    [0.0, 3.45, -1.15, 0.70],
  ]) {
    const cloud = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 8, 16, Math.PI * 1.4), mats.gildedBronze);
    cloud.position.set(cx, cy, cz);
    cloud.scale.setScalar(sc);
    group.add(cloud);
  }

  function buildCrane(scale = 1.0) {
    const crane = new THREE.Group();

    for (const lx of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.9, 6), mats.gildedBronze);
      leg.position.set(lx, 0.95, 0);
      crane.add(leg);
    }

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.70, 16, 12), mats.gildedBronze);
    body.scale.set(0.72, 0.82, 1.52);
    body.position.set(0, 2.08, 0.16);
    body.rotation.x = -0.34;
    body.castShadow = true;
    crane.add(body);

    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.38, 0.74),
      new THREE.Vector3(0, 3.22, 1.18),
      new THREE.Vector3(0, 4.05, 0.98),
      new THREE.Vector3(0, 4.46, 1.36),
    ]);
    const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 16, 0.14, 8, false), mats.gildedBronze);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), mats.gildedBronze);
    head.position.set(0, 4.48, 1.42);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mats.crimsonLacquer);
    crest.position.set(0, 4.66, 1.40);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.72, 6), mats.gildedBronze);
    beak.rotation.x = Math.PI * 0.48;
    beak.position.set(0, 4.46, 1.88);
    crane.add(neck, head, crest, beak);

    // Primary soaring wing + secondary layered feather plume for authentic sculptural silhouette!
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(1.25, 0.95, 2.95, 1.82);
    wingShape.quadraticCurveTo(2.65, 0.55, 1.82, -0.32);
    wingShape.quadraticCurveTo(0.82, -0.58, 0, -0.35);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    wingGeo.translate(0, 0, -0.06);

    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(wingGeo, mats.gildedBronze);
      wing.scale.x = side;
      wing.position.set(side * 0.36, 2.28, 0.2);
      wing.rotation.y = -side * 0.22;
      wing.rotation.z = side * 0.26;
      wing.castShadow = true;
      crane.add(wing);

      // Secondary trailing feather layer
      const subWing = new THREE.Mesh(wingGeo, mats.goldRidge);
      subWing.scale.set(side * 0.78, 0.72, 0.78);
      subWing.position.set(side * 0.34, 2.02, -0.05);
      subWing.rotation.y = -side * 0.30;
      subWing.rotation.z = side * 0.12;
      crane.add(subWing);
    }

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.42, 7), mats.gildedBronze);
    tail.position.set(0, 1.72, -1.20);
    tail.rotation.x = -Math.PI * 0.62;
    crane.add(tail);

    crane.scale.setScalar(scale);
    return crane;
  }

  const mainCrane = buildCrane(1.22);
  mainCrane.position.set(0, 3.18, 0.18);
  mainCrane.rotation.y = 0.16;

  const companionCrane = buildCrane(0.86);
  companionCrane.position.set(-1.22, 2.92, -0.58);
  companionCrane.rotation.y = -0.68;

  group.add(mainCrane, companionCrane);
  return group;
}

/**
 * Builds the Hexagonal Millennium Bell Pavilion (`千禧吉祥钟亭`)
 * Upgraded with authentic CURVED Hexagonal Flying-Eave Roofs (`六角攒尖重檐飞翼`),
 * hexagonal hip ridges, hanging bronze wind-bells, marble railing & decorative bell beam!
 */
export function buildMillenniumBellPavilion(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'millennium_bell_pavilion';

  const subPlinth = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 7.4, 5.4, 6), mats.graniteStone);
  subPlinth.position.y = -2.3;
  subPlinth.receiveShadow = true;
  const topPlinth = new THREE.Mesh(new THREE.CylinderGeometry(5.7, 6.1, 0.95, 6), mats.marbleRelief);
  topPlinth.position.y = 0.85;
  topPlinth.castShadow = true;
  topPlinth.receiveShadow = true;
  group.add(subPlinth, topPlinth);

  const floorY = 1.32;
  const colH = 5.4;
  const rad = 4.45;

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = Math.cos(a) * rad;
    const cz = Math.sin(a) * rad;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, colH, 12), mats.crimsonLacquer);
    col.position.set(cx, floorY + colH * 0.5, cz);
    col.castShadow = true;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.44, 0.32, 12), mats.marbleRelief);
    drum.position.set(cx, floorY + 0.16, cz);
    group.add(col, drum);

    // Decorative hexagonal low marble rail between columns (skip front entrance side 1)
    if (i !== 1) {
      const aNext = ((i + 1) / 6) * Math.PI * 2;
      const nx = Math.cos(aNext) * rad;
      const nz = Math.sin(aNext) * rad;
      const len = Math.hypot(nx - cx, nz - cz);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len - 0.5, 0.72, 0.18), mats.whiteMarble);
      rail.position.set((cx + nx) * 0.5, floorY + 0.38, (cz + nz) * 0.5);
      rail.rotation.y = -Math.atan2(nz - cz, nx - cx);
      group.add(rail);
    }
  }

  // Hexagonal Suzhou Painted Cornice Ring + Dougong Brackets
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.58, rad + 0.48, 0.98, 6), mats.suzhouFrieze);
  cornice.position.y = floorY + colH;
  group.add(cornice);

  // Hanging Cast-Bronze Millennium Bell (`千禧吉祥大铜钟`) + Striker Log (`撞钟木杵`)
  const bellProfile = [
    new THREE.Vector2(0.01, 2.45),
    new THREE.Vector2(0.46, 2.40),
    new THREE.Vector2(0.76, 2.02),
    new THREE.Vector2(0.88, 1.08),
    new THREE.Vector2(1.06, 0.24),
    new THREE.Vector2(1.16, 0.0),
    new THREE.Vector2(0.98, 0.0),
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile, 22), mats.agedBronze);
  bell.position.y = floorY + 1.55;
  bell.castShadow = true;
  const bellHanger = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.65, 8), mats.gildedBronze);
  bellHanger.position.y = floorY + 4.6;
  const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.6, 8), mats.crimsonLacquer);
  striker.rotation.z = Math.PI * 0.5;
  striker.position.set(2.35, floorY + 2.25, 0);
  group.add(bell, bellHanger, striker);

  // Authentic CURVED Hexagonal Double-Tier Golden Glazed Flying Roofs!
  const lowerRoofY = floorY + colH + 0.50;
  const lowerRoof = new THREE.Mesh(
    createHexagonalFlyingRoofGeometry(THREE, {
      outerRadius: 7.35,
      innerRadius: 3.15,
      height: 2.35,
      cornerLift: 1.15,
      cornerFlare: 0.85,
    }),
    mats.goldTile
  );
  lowerRoof.position.y = lowerRoofY;
  lowerRoof.castShadow = true;
  group.add(lowerRoof);

  const upperDrum = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.45, 1.2, 6), mats.suzhouFrieze);
  upperDrum.position.y = lowerRoofY + 2.65;
  group.add(upperDrum);

  const upperRoofY = lowerRoofY + 3.2;
  const upperRoof = new THREE.Mesh(
    createHexagonalFlyingRoofGeometry(THREE, {
      outerRadius: 5.45,
      innerRadius: 0.12,
      height: 3.45,
      cornerLift: 1.28,
      cornerFlare: 0.92,
    }),
    mats.goldTile
  );
  upperRoof.position.y = upperRoofY;
  upperRoof.castShadow = true;
  group.add(upperRoof);

  // Six Curved Golden Hip Ridges & Hanging Wind-Bells on Both Hexagonal Roof Tiers
  for (const [yB, oR, iR, h, lift, flare] of [
    [lowerRoofY, 7.35, 3.15, 2.35, 1.15, 0.85],
    [upperRoofY, 5.45, 0.12, 3.45, 1.28, 0.92],
  ]) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ox = Math.cos(a) * (oR + flare);
      const oz = Math.sin(a) * (oR + flare);
      const ix = Math.cos(a) * iR;
      const iz = Math.sin(a) * iR;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ix, yB + h + 0.1, iz),
        new THREE.Vector3((ix + ox) * 0.5, yB + h * 0.36, (iz + oz) * 0.5),
        new THREE.Vector3(ox, yB + lift + 0.1, oz)
      );
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.14, 6, false), mats.goldRidge));
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), mats.gildedBronze);
      bell.position.set(ox * 0.98, yB + lift - 0.18, oz * 0.98);
      group.add(bell);
    }
  }

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), mats.gildedBronze);
  finial.position.y = upperRoofY + 3.72;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1.15, 8), mats.gildedBronze);
  tip.position.y = upperRoofY + 4.55;
  group.add(finial, tip);

  return group;
}

/**
 * Builds a Jiangnan White-Wall Grey-Tile Garden Corridor (`江南白墙黛瓦游廊`)
 */
export function buildJiangnanCorridor(THREE, mats, { length = 22, width = 4.2, height = 3.8 } = {}) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(length + 0.6, 3.4, width + 0.6), mats.graniteStone);
  plinth.position.y = -1.4;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Whitewashed Jiangnan back wall with decorative recessed dark lattice window cutouts
  const wall = new THREE.Mesh(new THREE.BoxGeometry(length, height, 0.45), mats.jiangnanWhiteWall);
  wall.position.set(0, 0.3 + height * 0.5, -width * 0.42);
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);

  // Decorative Jiangnan circular flower-window frames (`漏窗`) along the white wall
  const winCount = Math.max(2, Math.floor(length / 6));
  for (let i = 0; i < winCount; i++) {
    const wx = -length * 0.36 + (i / Math.max(1, winCount - 1)) * (length * 0.72);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 8, 18), mats.darkTimber);
    frame.position.set(wx, 0.3 + height * 0.55, -width * 0.42 + 0.26);
    group.add(frame);
  }

  const bays = Math.max(3, Math.round(length / 3.4));
  const colGeo = new THREE.CylinderGeometry(0.15, 0.17, height, 8);
  const colInst = new THREE.InstancedMesh(colGeo, mats.crimsonLacquer, bays + 1);
  const dummy = new THREE.Object3D();
  for (let i = 0; i <= bays; i++) {
    const x = -length * 0.5 + (i / bays) * length;
    dummy.position.set(x, 0.3 + height * 0.5, width * 0.42);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    colInst.setMatrixAt(i, dummy.matrix);
  }
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  group.add(colInst);

  // Low crimson bench rail (`美人靠`) between columns
  const bench = new THREE.Mesh(new THREE.BoxGeometry(length - 0.5, 0.48, 0.42), mats.crimsonLacquer);
  bench.position.set(0, 0.3 + 0.55, width * 0.42);
  group.add(bench);

  const roof = new THREE.Mesh(
    createJiangnanRoofGeometry(THREE, {
      baseW: length + 1.8,
      baseD: width + 1.8,
      ridgeW: length + 0.4,
      height: 1.9,
      eaveFlare: 0.48,
      cornerLift: 0.54,
      segU: 10,
      segV: 5,
    }),
    mats.jiangnanGreyTile
  );
  roof.position.y = 0.3 + height;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  const lanternCount = Math.max(2, Math.floor(bays / 2));
  for (let i = 0; i < lanternCount; i++) {
    const lx = -length * 0.36 + (i / Math.max(1, lanternCount - 1)) * (length * 0.72);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.48, 6), mats.lanternGlow);
    lantern.position.set(lx, 0.3 + height - 0.58, width * 0.42);
    group.add(lantern);
  }

  return group;
}

/**
 * Builds the Iconic Distant Wuhan Yangtze River Bridge (`武汉长江大桥 · 一桥飞架南北`)
 * Featuring double-deck steel trusses, massive river piers, classic Chinese-pavilion Bridgehead Towers (`桥头堡`),
 * and warm glowing deck lamps along the span!
 */
export function buildWuhanYangtzeBridge(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'wuhan_yangtze_river_bridge';

  const spanLen = 280;
  const deckY = 15.0;

  // Upper Highway Deck & Lower Railway Deck
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 1.0, 6.8), mats.bridgeStone);
  upperDeck.position.y = deckY;
  const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.75, 6.2), mats.bridgeSteel);
  lowerDeck.position.y = deckY - 4.8;
  group.add(upperDeck, lowerDeck);

  // Instanced Diamond Steel Truss Webbing strictly enclosed between upper & lower decks (zero deck poking!)
  const trussCount = 34;
  const diagGeo = new THREE.BoxGeometry(0.28, 5.4, 0.28);
  const diagInst = new THREE.InstancedMesh(diagGeo, mats.bridgeSteel, trussCount * 4);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let i = 0; i < trussCount; i++) {
    const x = -spanLen * 0.47 + (i / (trussCount - 1)) * (spanLen * 0.94);
    for (const sz of [-3.1, 3.1]) {
      for (const tilt of [-0.62, 0.62]) {
        dummy.position.set(x, deckY - 2.4, sz);
        dummy.rotation.set(0, 0, tilt);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        diagInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
  }
  diagInst.instanceMatrix.needsUpdate = true;
  diagInst.computeBoundingSphere();
  group.add(diagInst);

  // Massive Masonry River Piers
  const pierXs = [-102, -34, 34, 102];
  for (const px of pierXs) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(5.6, 14.2, 10.2), mats.bridgeStone);
    pier.position.set(px, 4.4, 0);
    group.add(pier);
  }

  // Pair of Refined Wuhan Bridgehead Towers (`武汉长江大桥桥头堡`) with Stepped Cornices & Pavilion Roofs
  for (const bx of [-132, 132]) {
    for (const sz of [-4.6, 4.6]) {
      const bBase = new THREE.Mesh(new THREE.BoxGeometry(6.6, 15.0, 5.6), mats.graniteStone);
      bBase.position.set(bx, 6.2, sz);
      const bTower = new THREE.Mesh(new THREE.BoxGeometry(5.6, 9.2, 4.8), mats.bridgeStone);
      bTower.position.set(bx, 18.2, sz);
      const bCornice = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.9, 5.6), mats.whiteMarble);
      bCornice.position.set(bx, 22.8, sz);
      const bRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.8, 4), mats.jiangnanGreyTile);
      bRoof.rotation.y = Math.PI * 0.25;
      bRoof.position.set(bx, 24.6, sz);
      group.add(bBase, bTower, bCornice, bRoof);
    }
  }

  // Subtle Warm Bridge Lamps along the Highway Deck
  const lampCount = 20;
  const lampGeo = new THREE.SphereGeometry(0.36, 6, 6);
  const lampInst = new THREE.InstancedMesh(lampGeo, mats.lanternGlow, lampCount);
  for (let i = 0; i < lampCount; i++) {
    const x = -spanLen * 0.45 + (i / (lampCount - 1)) * (spanLen * 0.90);
    dummy.position.set(x, deckY + 1.9, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampInst.setMatrixAt(i, dummy.matrix);
  }
  lampInst.instanceMatrix.needsUpdate = true;
  lampInst.computeBoundingSphere();
  group.add(lampInst);

  return group;
}
