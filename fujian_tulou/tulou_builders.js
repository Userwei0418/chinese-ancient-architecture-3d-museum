/**
 * Fujian Tulou — Yongding Chengqilou ("King of Tulou", 1709) & Shizelou Cluster
 * (福建土楼 · 永定高头乡“土楼王”承启楼与方圆聚落几何营造模块)
 *
 * Architectural Blueprint & Strict Zero-Clipping Coordinate System:
 *   - Chengqilou Center: `(0, BASE_Y = 8.000, 0)` on an exact `r <= 39.5m` level valley basin
 *   - Ring 1 (外环四层夯土主楼):
 *       Plinth `r ∈ [28.85, 32.10]`, Wall `rOuter = 31.60 -> 30.35`, `rInner = 29.00`
 *       Veranda `r ∈ [25.10, 29.00]` (4 stories), Roof `r ∈ [23.55, 33.80]`, Ridge `y = 15.15m`
 *       Pierced at `+Z` (`θ = 0`) by a walkable Bluestone Archway Portal (`承启楼青石券门`)
 *   - Outer Alley (`外环天街`): `r ∈ [20.90, 25.10]` (clear sky gap `21.85..23.55m`)
 *   - Ring 2 (二环两层书塾环楼):
 *       Wall & Veranda `r ∈ [16.75, 20.85]`, Roof `r ∈ [15.85, 21.85]`, Ridge `y = 7.45m`
 *   - Middle Alley (`中环巷道`): `r ∈ [13.55, 16.75]` (clear sky gap `14.35..15.85m`)
 *   - Ring 3 (三环单层议事环屋):
 *       Wall & Veranda `r ∈ [10.05, 13.50]`, Roof `r ∈ [9.25, 14.35]`, Ridge `y = 4.42m`
 *   - Ring 4 / Center (`八卦天井 · 世泽堂燕尾脊祖堂 · 日月双井`):
 *       Ancestral Hall max roof corner `r = 5.94m < 9.25m` (3.31m clear courtyard margin!)
 *   - Companion Square Tulou (`世泽方楼`):
 *       Centered at `(-58, 8.80, -14)` (`24.8m × 24.8m`, outer eave `±14.0m`, >11.7m clear plaza)
 *   - Minxi Landscape (`金丰溪 · 单孔青石拱桥 · 古法旋转竹木水车 · 茶山梯田 · 风水古榕`)
 */

export const TULOU_BASE_Y = 8.0;
export const SQUARE_TULOU_POS = { x: -60.0, y: 8.8, z: -14.0 };
export const STREAM_WATER_Y = 6.55;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function streamCenterZ(x) {
  return 54.5 + Math.sin(x * 0.026) * 4.2 + Math.cos(x * 0.048) * 1.9;
}

/**
 * Continuous deterministic Minxi mountain-valley heightfield:
 *   1. Exact `8.000m` flat basin for Chengqilou (`r <= 39.5m`)
 *   2. Exact `8.800m` flat terrace for Shizelou Square Tulou (`max(|dx|,|dz|) <= 17.2m`)
 *   3. Carved Jinfeng Stream channel (`z ≈ 54.5`, bed `y = 5.35m`, water `y = 6.55m`)
 *   4. Surrounding stepped Minxi tea & rice terraces rising into verdant hills
 */
export function tulouHeightAt(x, z) {
  const rMain = Math.hypot(x, z);
  const sqDist = Math.max(Math.abs(x - SQUARE_TULOU_POS.x), Math.abs(z - SQUARE_TULOU_POS.z));

  // Base undulating Minxi valley & surrounding hills
  const radialClimb = smoothstep(42.0, 185.0, rMain) * 32.0;
  const northBackdrop = smoothstep(-28.0, -155.0, z) * 18.5;
  const eastWestShoulders = smoothstep(55.0, 175.0, Math.abs(x)) * 11.0;
  const ridgeWaves =
    Math.sin(x * 0.032 + 0.6) * Math.cos(z * 0.029 - 0.4) * 3.8 +
    Math.sin(x * 0.068 - z * 0.054) * 1.65;

  let rawH = TULOU_BASE_Y + radialClimb + northBackdrop + eastWestShoulders + ridgeWaves * smoothstep(41.0, 68.0, rMain);

  // Authentic Hakka stepped hillside tea/rice terraces (`闽西层叠梯田`) on mid-slopes
  const terraceMask = smoothstep(46.0, 62.0, rMain) * (1.0 - smoothstep(138.0, 172.0, rMain));
  if (terraceMask > 0.001) {
    const stepH = 1.75;
    const rel = rawH - TULOU_BASE_Y;
    const idx = Math.floor(rel / stepH);
    const frac = rel / stepH - idx;
    // Flat bench over 72% of width, smooth sloped riser over 28%
    const terracedRel = (idx + smoothstep(0.72, 0.98, frac)) * stepH;
    rawH = rawH * (1 - terraceMask * 0.78) + (TULOU_BASE_Y + terracedRel) * (terraceMask * 0.78);
  }

  // Blend cleanly into Chengqilou main circular basin (`y = 8.000m` exact for `r <= 39.5m`)
  const mainBlend = 1.0 - smoothstep(39.5, 45.0, rMain);
  rawH = rawH * (1 - mainBlend) + TULOU_BASE_Y * mainBlend;

  // Blend cleanly into Shizelou Square Tulou flat terrace (`y = 8.800m` exact for `sqDist <= 16.5m`)
  const sqBlend = 1.0 - smoothstep(16.5, 20.8, sqDist);
  rawH = rawH * (1 - sqBlend) + SQUARE_TULOU_POS.y * sqBlend;

  // Grade level riverbank landings on both north & south approaches of the Stone Arch Bridge (`x = 12`)
  const sz = streamCenterZ(x);
  const dStream = Math.abs(z - sz);
  const bridgeXMask = 1.0 - smoothstep(3.4, 8.2, Math.abs(x - 12.0));
  const bridgeBankMask =
    bridgeXMask * smoothstep(5.8, 7.6, dStream) * (1.0 - smoothstep(10.8, 16.5, dStream));
  if (bridgeBankMask > 0.001) {
    rawH = rawH * (1 - bridgeBankMask) + 8.12 * bridgeBankMask;
  }

  // Carve Jinfeng Stream channel (`金丰溪`) south of the basin (`rMain > 40m`)
  const streamSafeMask = smoothstep(40.0, 44.5, rMain);
  if (dStream < 8.6 && streamSafeMask > 0.001) {
    const channelProfile = 1.0 - smoothstep(2.6, 8.2, dStream);
    const bedY = 5.35 + 0.18 * Math.sin(x * 0.12);
    const carved = rawH * (1 - channelProfile) + bedY * channelProfile;
    rawH = rawH * (1 - streamSafeMask) + carved * streamSafeMask;
  }

  return rawH;
}

// ============================================================================
// Solid Watertight Geometry Helpers (Zero Hollow Ends · Crisp Edge Normals)
// ============================================================================

function pushQuad(positions, uvs, indices, p0, p1, p2, p3, u0, u1, v0, v1) {
  const base = positions.length / 3;
  positions.push(
    p0[0], p0[1], p0[2],
    p1[0], p1[1], p1[2],
    p2[0], p2[1], p2[2],
    p3[0], p3[1], p3[2]
  );
  uvs.push(
    u0, v0,
    u1, v0,
    u1, v1,
    u0, v1
  );
  indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

/**
 * Builds a 100% closed watertight cylindrical/battered arc wall or plinth.
 * Angle `θ = 0` points along `+Z`, increasing counter-clockwise (`x = r*sin(θ), z = r*cos(θ)`).
 */
export function createSolidArcWallGeo(
  THREE,
  {
    rInBot,
    rOutBot,
    rInTop = rInBot,
    rOutTop = rOutBot,
    yBot,
    yTop,
    thetaStart = 0,
    thetaEnd = Math.PI * 2,
    segs = 64,
    capEnds = false,
    uScale = 0.08,
    vScale = 0.22,
  }
) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const span = thetaEnd - thetaStart;
  const rMid = 0.25 * (rInBot + rOutBot + rInTop + rOutTop);
  const h = Math.max(0.01, yTop - yBot);

  const pt = (r, y, th) => [r * Math.sin(th), y, r * Math.cos(th)];

  for (let i = 0; i < segs; i++) {
    const f0 = i / segs;
    const f1 = (i + 1) / segs;
    const t0 = thetaStart + span * f0;
    const t1 = thetaStart + span * f1;

    const u0 = f0 * Math.abs(span) * rMid * uScale;
    const u1 = f1 * Math.abs(span) * rMid * uScale;
    const v0 = 0;
    const v1 = h * vScale;

    const ob0 = pt(rOutBot, yBot, t0);
    const ob1 = pt(rOutBot, yBot, t1);
    const ot1 = pt(rOutTop, yTop, t1);
    const ot0 = pt(rOutTop, yTop, t0);

    const ib0 = pt(rInBot, yBot, t0);
    const ib1 = pt(rInBot, yBot, t1);
    const it1 = pt(rInTop, yTop, t1);
    const it0 = pt(rInTop, yTop, t0);

    // Outer face (+R normal)
    pushQuad(positions, uvs, indices, ob0, ob1, ot1, ot0, u0, u1, v0, v1);
    // Inner face (-R normal)
    pushQuad(positions, uvs, indices, ib1, ib0, it0, it1, u1, u0, v0, v1);
    // Top face (+Y normal)
    const wTop = Math.max(0.05, rOutTop - rInTop) * vScale;
    pushQuad(positions, uvs, indices, ot0, ot1, it1, it0, u0, u1, 0, wTop);
    // Bottom face (-Y normal)
    const wBot = Math.max(0.05, rOutBot - rInBot) * vScale;
    pushQuad(positions, uvs, indices, ib0, ib1, ob1, ob0, u0, u1, 0, wBot);
  }

  if (capEnds) {
    const wCap = Math.max(0.1, rOutBot - rInBot) * uScale;
    const v1 = h * vScale;
    // Start cap (-T_θ normal)
    pushQuad(
      positions,
      uvs,
      indices,
      pt(rInBot, yBot, thetaStart),
      pt(rOutBot, yBot, thetaStart),
      pt(rOutTop, yTop, thetaStart),
      pt(rInTop, yTop, thetaStart),
      0,
      wCap,
      0,
      v1
    );
    // End cap (+T_θ normal)
    pushQuad(
      positions,
      uvs,
      indices,
      pt(rOutBot, yBot, thetaEnd),
      pt(rInBot, yBot, thetaEnd),
      pt(rInTop, yTop, thetaEnd),
      pt(rOutTop, yTop, thetaEnd),
      0,
      wCap,
      0,
      v1
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a 100% solid watertight annular double-pitched curved Chinese tile roof (`双坡大出檐青瓦圆环顶`)
 * with concave `举折` roof curves, vertical eave fascias, and solid underside sheathing.
 */
export function createAnnularTileRoofGeo(
  THREE,
  {
    rOuterEave,
    yOuterEave,
    rRidge,
    yRidge,
    rInnerEave,
    yInnerEave,
    thickness = 0.28,
    sag = 0.26,
    segs = 72,
    slopeSteps = 5,
  }
) {
  const positions = [];
  const uvs = [];
  const indices = [];

  // Sample outer slope (from outer eave inward to ridge) and inner slope (from ridge inward to inner eave)
  const topProfile = [];
  for (let s = 0; s <= slopeSteps; s++) {
    const t = s / slopeSteps;
    const r = rOuterEave + (rRidge - rOuterEave) * t;
    const linY = yOuterEave + (yRidge - yOuterEave) * t;
    const curveY = linY - Math.sin(t * Math.PI) * sag;
    topProfile.push({ r, y: curveY, v: t * 0.5 });
  }
  for (let s = 1; s <= slopeSteps; s++) {
    const t = s / slopeSteps;
    const r = rRidge + (rInnerEave - rRidge) * t;
    const linY = yRidge + (yInnerEave - yRidge) * t;
    const curveY = linY - Math.sin(t * Math.PI) * (sag * 0.85);
    topProfile.push({ r, y: curveY, v: 0.5 + t * 0.5 });
  }

  const pt = (r, y, th) => [r * Math.sin(th), y, r * Math.cos(th)];

  for (let i = 0; i < segs; i++) {
    const u0 = i / segs;
    const u1 = (i + 1) / segs;
    const t0 = u0 * Math.PI * 2;
    const t1 = u1 * Math.PI * 2;

    // Top tiled slopes (+Y normal)
    for (let k = 0; k < topProfile.length - 1; k++) {
      const a = topProfile[k];
      const b = topProfile[k + 1];
      pushQuad(
        positions,
        uvs,
        indices,
        pt(a.r, a.y, t0),
        pt(a.r, a.y, t1),
        pt(b.r, b.y, t1),
        pt(b.r, b.y, t0),
        u0,
        u1,
        a.v,
        b.v
      );
      // Solid underside soffit (-Y normal)
      pushQuad(
        positions,
        uvs,
        indices,
        pt(b.r, b.y - thickness, t0),
        pt(b.r, b.y - thickness, t1),
        pt(a.r, a.y - thickness, t1),
        pt(a.r, a.y - thickness, t0),
        u0,
        u1,
        b.v,
        a.v
      );
    }

    // Outer drip fascia (+R normal)
    pushQuad(
      positions,
      uvs,
      indices,
      pt(rOuterEave, yOuterEave - thickness, t0),
      pt(rOuterEave, yOuterEave - thickness, t1),
      pt(rOuterEave, yOuterEave, t1),
      pt(rOuterEave, yOuterEave, t0),
      u0,
      u1,
      0,
      0.08
    );
    // Inner drip fascia (-R normal)
    pushQuad(
      positions,
      uvs,
      indices,
      pt(rInnerEave, yInnerEave - thickness, t1),
      pt(rInnerEave, yInnerEave - thickness, t0),
      pt(rInnerEave, yInnerEave, t0),
      pt(rInnerEave, yInnerEave, t1),
      u1,
      u0,
      0,
      0.08
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a composite Hakka red lantern (`客家红灯笼`: top cap + crimson silk body + bottom tassel).
 */
function buildLanternPrototype(THREE, materials) {
  const grp = new THREE.Group();
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.24, 6),
    materials.lanternCap
  );
  cord.position.y = -0.12;
  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.05, 10),
    materials.lanternCap
  );
  topCap.position.y = -0.25;
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 12, 10),
    materials.lanternGlow
  );
  body.scale.set(1.0, 1.15, 1.0);
  body.position.y = -0.45;
  const botCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.09, 0.05, 10),
    materials.lanternCap
  );
  botCap.position.y = -0.66;
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.04, 0.22, 6),
    materials.gildedBronze
  );
  tassel.rotation.x = Math.PI;
  tassel.position.y = -0.78;
  grp.add(cord, topCap, body, botCap, tassel);
  return grp;
}

/**
 * Builds a framed calligraphy plaque or vertical couplet (`带雕花边框匾额/楹联`)
 * where ONLY the front `+Z` face displays the calligraphy texture (zero side-edge stretching!),
 * framed by 4 raised border moldings. Rotate the returned Group on Y to face any direction.
 */
function createFramedPlaqueMesh(
  THREE,
  { width, height, depth = 0.09, plaqueMat, frameMat, trimMat = frameMat }
) {
  const grp = new THREE.Group();
  const faceMats = [frameMat, frameMat, frameMat, frameMat, plaqueMat, frameMat];
  const board = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), faceMats);
  board.castShadow = true;
  grp.add(board);

  const bThick = Math.min(0.055, Math.min(width, height) * 0.08);
  const bDepth = depth + 0.026;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + bThick * 1.4, bThick, bDepth), trimMat);
  topBar.position.set(0, height * 0.5 + bThick * 0.35, 0.006);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + bThick * 1.4, bThick, bDepth), trimMat);
  botBar.position.set(0, -height * 0.5 - bThick * 0.35, 0.006);
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(bThick, height, bDepth), trimMat);
  leftBar.position.set(-width * 0.5 - bThick * 0.35, 0, 0.006);
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(bThick, height, bDepth), trimMat);
  rightBar.position.set(width * 0.5 + bThick * 0.35, 0, 0.006);
  grp.add(topBar, botBar, leftBar, rightBar);

  return grp;
}

// ============================================================================
// 1. Stage 1 — Minxi Tea-Terrace Valley, Jinfeng Stream, Banyan & Bamboo Groves
// ============================================================================

export function buildMinxiLandscape(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'minxiLandscape';

  // Terrain mesh (`360m × 360m`, high resolution around basin & stream)
  const size = 360;
  const segs = 168;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, tulouHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, materials.terrain);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Jinfeng Stream water ribbon (`金丰溪清澈溪流`)
  const waterSegsX = 96;
  const waterPositions = [];
  const waterUvs = [];
  const waterIndices = [];
  const xMin = -175;
  const xMax = 175;
  const halfStreamW = 6.2;
  for (let i = 0; i <= waterSegsX; i++) {
    const f = i / waterSegsX;
    const x = xMin + (xMax - xMin) * f;
    const cz = streamCenterZ(x);
    waterPositions.push(x, STREAM_WATER_Y, cz - halfStreamW);
    waterPositions.push(x, STREAM_WATER_Y, cz + halfStreamW);
    waterUvs.push(f * 10, 0, f * 10, 1);
    if (i < waterSegsX) {
      const b = i * 2;
      waterIndices.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
  }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(waterPositions, 3));
  waterGeo.setAttribute('uv', new THREE.Float32BufferAttribute(waterUvs, 2));
  waterGeo.setIndex(waterIndices);
  waterGeo.computeVertexNormals();
  const streamMesh = new THREE.Mesh(waterGeo, materials.streamWater);
  streamMesh.receiveShadow = true;
  group.add(streamMesh);

  // Stream bank river boulders (`溪畔卵石与礁石` — InstancedMesh)
  const boulderGeo = new THREE.DodecahedronGeometry(0.85, 1);
  const boulderCoords = [];
  for (let i = 0; i < 92; i++) {
    const x = -135 + (i / 91) * 270 + (hash2(i, 1.3) - 0.5) * 2.4;
    const side = i % 2 === 0 ? 1 : -1;
    // Leave clean clearance around the stone arch bridge at x ∈ [6, 18] and waterwheel at x ∈ [-23, -13]
    if ((x > 5 && x < 19) || (x > -24 && x < -12)) continue;
    const z = streamCenterZ(x) + side * (4.8 + hash2(i, 4.7) * 2.4);
    if (Math.hypot(x, z) < 41.0) continue;
    const y = tulouHeightAt(x, z);
    boulderCoords.push({ x, y, z, sx: 0.7 + hash2(i, 2.1) * 0.9, sy: 0.45 + hash2(i, 6.2) * 0.45, sz: 0.7 + hash2(i, 8.4) * 0.85, rot: hash2(i, 9.9) * Math.PI });
  }
  const boulderInst = new THREE.InstancedMesh(boulderGeo, materials.carvedGranite, boulderCoords.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  boulderCoords.forEach((b, idx) => {
    dummy.position.set(b.x, b.y - 0.12, b.z);
    dummy.rotation.set(0, b.rot, 0);
    dummy.scale.set(b.sx, b.sy, b.sz);
    dummy.updateMatrix();
    boulderInst.setMatrixAt(idx, dummy.matrix);
    const l = 0.78 + hash2(idx, 3.3) * 0.34;
    tint.setRGB(l, l * 0.99, l * 0.96);
    boulderInst.setColorAt(idx, tint);
  });
  boulderInst.instanceMatrix.needsUpdate = true;
  if (boulderInst.instanceColor) boulderInst.instanceColor.needsUpdate = true;
  boulderInst.computeBoundingSphere();
  boulderInst.receiveShadow = true;
  group.add(boulderInst);

  // Contour Tea Bush Hedgerows on the surrounding Minxi terraced slopes (`闽西高山茶垄`)
  const teaGeo = new THREE.SphereGeometry(0.95, 8, 6);
  teaGeo.scale(1.45, 0.68, 0.95);
  const teaRows = [];
  for (let ringR = 54; ringR <= 98; ringR += 8.5) {
    const count = Math.floor(ringR * 1.35);
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * Math.PI * 2;
      const x = Math.sin(ang) * ringR;
      const z = Math.cos(ang) * ringR;
      // Place tea terraces primarily on the sunny northern, eastern, and northeastern slopes
      if (z > 18) continue;
      const sqD = Math.max(Math.abs(x - SQUARE_TULOU_POS.x), Math.abs(z - SQUARE_TULOU_POS.z));
      if (sqD < 25.5) continue;
      if (Math.abs(z - streamCenterZ(x)) < 11.5) continue;
      const y = tulouHeightAt(x, z);
      teaRows.push({ x, y, z, rot: ang + Math.PI * 0.5, s: 0.88 + hash2(ringR, k) * 0.28 });
    }
  }
  const teaInst = new THREE.InstancedMesh(teaGeo, materials.teaBush, teaRows.length);
  teaRows.forEach((t, idx) => {
    dummy.position.set(t.x, t.y + 0.32, t.z);
    dummy.rotation.set(0, t.rot, 0);
    dummy.scale.setScalar(t.s);
    dummy.updateMatrix();
    teaInst.setMatrixAt(idx, dummy.matrix);
    const g = 0.86 + hash2(idx, 5.5) * 0.26;
    tint.setRGB(g * 0.85, g, g * 0.78);
    teaInst.setColorAt(idx, tint);
  });
  teaInst.instanceMatrix.needsUpdate = true;
  if (teaInst.instanceColor) teaInst.instanceColor.needsUpdate = true;
  teaInst.computeBoundingSphere();
  teaInst.castShadow = true;
  teaInst.receiveShadow = true;
  group.add(teaInst);

  // Ancient Fengshui Banyan Trees (`村口千年风水古榕`: multi-part trunk + root buttresses + layered crown)
  const banyanSpecs = [
    { x: 45.5, z: 24.0, s: 1.25 },
    { x: 52.0, z: -12.0, s: 1.12 },
    { x: -34.0, z: 36.5, s: 1.18 },
    { x: -84.0, z: 8.0, s: 1.22 },
    { x: -76.0, z: -42.0, s: 1.08 },
    { x: 32.0, z: -48.0, s: 1.15 },
    { x: -24.0, z: -54.0, s: 1.10 },
    { x: 64.0, z: 42.0, s: 1.20 },
    { x: -48.0, z: 68.0, s: 1.15 },
    { x: 28.0, z: 72.0, s: 1.18 },
  ];

  for (const sp of banyanSpecs) {
    if (Math.hypot(sp.x, sp.z) < 43.0) continue;
    if (Math.max(Math.abs(sp.x - SQUARE_TULOU_POS.x), Math.abs(sp.z - SQUARE_TULOU_POS.z)) < 21.5) continue;
    if (Math.abs(sp.z - streamCenterZ(sp.x)) < 9.2) continue;

    const tree = new THREE.Group();
    const gy = tulouHeightAt(sp.x, sp.z);
    tree.position.set(sp.x, gy - 0.35, sp.z);
    tree.scale.setScalar(sp.s);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 1.05, 4.6, 8),
      materials.banyanTrunk
    );
    trunk.position.y = 2.3;
    trunk.castShadow = true;
    tree.add(trunk);

    // Spreading aerial roots / main boughs (`盘根错节榕树枝干`)
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2 + 0.4;
      const limb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.38, 3.2, 6),
        materials.banyanTrunk
      );
      limb.position.set(Math.sin(ba) * 1.1, 4.4, Math.cos(ba) * 1.1);
      limb.rotation.z = -Math.sin(ba) * 0.58;
      limb.rotation.x = Math.cos(ba) * 0.58;
      limb.castShadow = true;
      tree.add(limb);
    }

    const crownOffsets = [
      [0, 6.4, 0, 3.8, 2.3],
      [2.2, 5.7, 1.2, 2.7, 1.8],
      [-2.1, 5.8, 1.3, 2.6, 1.75],
      [1.4, 5.6, -2.1, 2.6, 1.7],
      [-1.6, 5.9, -1.8, 2.5, 1.75],
    ];
    for (const [cx, cy, cz, rx, ry] of crownOffsets) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.0, 1),
        materials.banyanFoliage
      );
      puff.position.set(cx, cy, cz);
      puff.scale.set(rx, ry, rx);
      puff.castShadow = true;
      puff.receiveShadow = true;
      tree.add(puff);
    }
    group.add(tree);
  }

  // Emerald Hakka Bamboo Groves (`闽西翠竹林` — Instanced culms + foliage tufts)
  const bambooClusters = [
    [-42, -46], [-52, -44], [46, -34], [56, -28], [62, 12],
    [-86, -22], [-88, -10], [42, 68], [-12, 72], [-66, 44],
  ];
  const culmTransforms = [];
  const leafTransforms = [];
  bambooClusters.forEach(([bx, bz], cIdx) => {
    for (let k = 0; k < 11; k++) {
      const ox = bx + (hash2(cIdx, k * 2.1) - 0.5) * 6.5;
      const oz = bz + (hash2(cIdx + 7, k * 3.3) - 0.5) * 6.5;
      if (Math.hypot(ox, oz) < 42.5) continue;
      if (Math.abs(oz - streamCenterZ(ox)) < 8.5) continue;
      const gy = tulouHeightAt(ox, oz);
      const h = 6.2 + hash2(cIdx, k) * 3.4;
      const leanX = (hash2(k, cIdx) - 0.5) * 0.14;
      const leanZ = (hash2(k + 3, cIdx) - 0.5) * 0.14;
      culmTransforms.push({ x: ox, y: gy, z: oz, h, leanX, leanZ });
      leafTransforms.push({
        x: ox + leanZ * h * 0.45,
        y: gy + h * 0.86,
        z: oz - leanX * h * 0.45,
        s: 1.15 + hash2(cIdx + 2, k) * 0.45,
      });
    }
  });

  const culmGeo = new THREE.CylinderGeometry(0.065, 0.095, 1.0, 6);
  culmGeo.translate(0, 0.5, 0);
  const culmInst = new THREE.InstancedMesh(culmGeo, materials.bambooCulm, culmTransforms.length);
  culmTransforms.forEach((c, i) => {
    dummy.position.set(c.x, c.y - 0.15, c.z);
    dummy.rotation.set(c.leanX, 0, c.leanZ);
    dummy.scale.set(1, c.h, 1);
    dummy.updateMatrix();
    culmInst.setMatrixAt(i, dummy.matrix);
  });
  culmInst.instanceMatrix.needsUpdate = true;
  culmInst.computeBoundingSphere();
  culmInst.castShadow = true;
  group.add(culmInst);

  const leafGeo = new THREE.DodecahedronGeometry(1.0, 1);
  const leafInst = new THREE.InstancedMesh(leafGeo, materials.bambooLeaf, leafTransforms.length);
  leafTransforms.forEach((l, i) => {
    dummy.position.set(l.x, l.y, l.z);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.scale.set(l.s * 1.15, l.s * 0.72, l.s * 1.15);
    dummy.updateMatrix();
    leafInst.setMatrixAt(i, dummy.matrix);
  });
  leafInst.instanceMatrix.needsUpdate = true;
  leafInst.computeBoundingSphere();
  leafInst.castShadow = true;
  group.add(leafInst);

  return group;
}

// ============================================================================
// 2. Stage 2 — Chengqilou River-Boulder Plinth, 4F Rammed-Earth Wall & Stone Gate
// ============================================================================

export function buildChengqilouOuterWall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'chengqilouOuterWall';
  group.position.y = TULOU_BASE_Y;

  // Cobblestone Sun-Drying & Entrance Apron (`门前鹅卵石晒谷坪`) — appears in Stage 2 with foundation!
  const plazaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(37.6, 38.0, 0.14, 72),
    materials.alleyCobble
  );
  plazaDisc.position.y = 0.01;
  plazaDisc.receiveShadow = true;
  group.add(plazaDisc);

  const gateHalfTheta = 0.076; // Leaves clean 4.6m opening at `+Z` (`θ = 0`) for the Bluestone Portal

  // River-boulder battered ring foundation (`溪石大卵石墙基`, rooted `-1.6m` into ground)
  const plinthGeo = createSolidArcWallGeo(THREE, {
    rInBot: 28.80,
    rOutBot: 32.15,
    rInTop: 28.92,
    rOutTop: 31.62,
    yBot: -1.6,
    yTop: 1.55,
    thetaStart: gateHalfTheta,
    thetaEnd: Math.PI * 2 - gateHalfTheta,
    segs: 84,
    capEnds: true,
    uScale: 0.09,
    vScale: 0.32,
  });
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.riverCobble);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  group.add(plinthMesh);

  // Lower battered rammed-earth wall (`1–2层无窗防卫夯土巨墙`, `y = 1.55..5.25m`, interrupted at gate)
  const lowerWallGeo = createSolidArcWallGeo(THREE, {
    rInBot: 29.0,
    rOutBot: 31.58,
    rInTop: 29.0,
    rOutTop: 31.15,
    yBot: 1.55,
    yTop: 5.25,
    thetaStart: gateHalfTheta,
    thetaEnd: Math.PI * 2 - gateHalfTheta,
    segs: 84,
    capEnds: true,
    uScale: 0.055,
    vScale: 0.16,
  });
  const lowerWallMesh = new THREE.Mesh(lowerWallGeo, materials.rammedEarth);
  lowerWallMesh.castShadow = true;
  lowerWallMesh.receiveShadow = true;
  group.add(lowerWallMesh);

  // Upper battered rammed-earth wall (`3–4层夯土外墙`, `y = 5.25..13.36m`, continuous full `360°` circle!)
  // Rises cleanly to `y = 13.36m` (`rOutTop = 30.22m`) so it meets the Stage 4 roof soffit (`13.41m`) with zero gap!
  const upperWallGeo = createSolidArcWallGeo(THREE, {
    rInBot: 29.0,
    rOutBot: 31.15,
    rInTop: 29.0,
    rOutTop: 30.22,
    yBot: 5.25,
    yTop: 13.36,
    thetaStart: 0,
    thetaEnd: Math.PI * 2,
    segs: 88,
    capEnds: false,
    uScale: 0.055,
    vScale: 0.16,
  });
  const upperWallMesh = new THREE.Mesh(upperWallGeo, materials.rammedEarth);
  upperWallMesh.castShadow = true;
  upperWallMesh.receiveShadow = true;
  group.add(upperWallMesh);

  // Subtle lime-mortar wall-head coping ring (`夯墙顶三合土护顶圈`, sits inside roof zone when Stage 4 arrives)
  const wallCopingGeo = createSolidArcWallGeo(THREE, {
    rInBot: 28.98,
    rOutBot: 30.25,
    rInTop: 28.98,
    rOutTop: 30.23,
    yBot: 13.36,
    yTop: 13.43,
    thetaStart: 0,
    thetaEnd: Math.PI * 2,
    segs: 88,
    capEnds: false,
    uScale: 0.12,
    vScale: 0.4,
  });
  const wallCoping = new THREE.Mesh(wallCopingGeo, materials.carvedGranite);
  group.add(wallCoping);

  // Monumental Walkable Bluestone Archway Portal (`承启楼青石拱券大门` at `+Z`, `x = 0, z ∈ [28.85, 31.94]`)
  const gateGroup = new THREE.Group();
  const outerW = 2.48;
  const archW = 1.52;
  const jambH = 2.68;
  const portalShape = new THREE.Shape();
  portalShape.moveTo(-outerW, -0.2);
  portalShape.lineTo(outerW, -0.2);
  portalShape.lineTo(outerW, 5.28);
  portalShape.lineTo(-outerW, 5.28);
  portalShape.closePath();

  const archHole = new THREE.Path();
  archHole.moveTo(-archW, -0.2);
  archHole.lineTo(-archW, jambH);
  archHole.absarc(0, jambH, archW, Math.PI, 0, true);
  archHole.lineTo(archW, -0.2);
  archHole.closePath();
  portalShape.holes.push(archHole);

  const portalDepth = 3.08;
  const portalGeo = new THREE.ExtrudeGeometry(portalShape, {
    depth: portalDepth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 24,
  });
  portalGeo.translate(0, 0, 28.86);
  const portalMesh = new THREE.Mesh(portalGeo, materials.bluestone);
  portalMesh.castShadow = true;
  portalMesh.receiveShadow = true;
  gateGroup.add(portalMesh);

  // Raised Bluestone Arch Voussoir Trim & Keystone (`拱券雕花眉石与镇门石` on front face)
  const archTrimShape = new THREE.Shape();
  archTrimShape.absarc(0, jambH, archW + 0.24, 0, Math.PI, false);
  archTrimShape.absarc(0, jambH, archW + 0.02, Math.PI, 0, true);
  archTrimShape.closePath();
  const archTrimGeo = new THREE.ExtrudeGeometry(archTrimShape, { depth: 0.08, bevelEnabled: false, curveSegments: 24 });
  archTrimGeo.translate(0, 0, 31.96);
  gateGroup.add(new THREE.Mesh(archTrimGeo, materials.carvedGranite));

  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.14), materials.carvedGranite);
  keystone.position.set(0, jambH + archW + 0.14, 32.0);
  gateGroup.add(keystone);

  // Projecting Carved Bluestone Cornice & Grey-Tile Gate Hood (`青石叠涩挑檐与滴水小青瓦门罩`)
  // Marries the `z = 31.98m` portal top seamlessly back into the `r = 31.14m` battered upper rammed-earth wall!
  const gateCornice1 = new THREE.Mesh(
    new THREE.BoxGeometry(5.32, 0.16, 1.42),
    materials.carvedGranite
  );
  gateCornice1.position.set(0, 5.38, 31.48);
  const gateCornice2 = new THREE.Mesh(
    new THREE.BoxGeometry(5.62, 0.14, 1.58),
    materials.bluestone
  );
  gateCornice2.position.set(0, 5.52, 31.54);
  const gateHoodSlope = new THREE.Mesh(
    new THREE.BoxGeometry(5.88, 0.16, 1.72),
    materials.hallRoofTile
  );
  gateHoodSlope.position.set(0, 5.76, 31.58);
  gateHoodSlope.rotation.x = 0.30;
  gateHoodSlope.castShadow = true;
  const gateHoodRidge = new THREE.Mesh(
    new THREE.BoxGeometry(5.96, 0.18, 0.24),
    materials.ridgeBrick
  );
  gateHoodRidge.position.set(0, 6.02, 30.88);
  // Subtle upturned swallowtail corner tips on the gate hood
  for (const sx of [-2.94, 2.94]) {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), materials.ridgeBrick);
    tip.position.set(sx, 5.72, 32.36);
    tip.rotation.z = -Math.sign(sx) * 0.48;
    tip.rotation.x = -0.35;
    gateGroup.add(tip);
  }
  gateGroup.add(gateCornice1, gateCornice2, gateHoodSlope, gateHoodRidge);

  // Granite threshold & gate drum-stones (`抱鼓石/门枕石`) flanking the portal
  const stepSlab = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.24, 3.65),
    materials.carvedGranite
  );
  stepSlab.position.set(0, 0.12, 30.58);
  stepSlab.receiveShadow = true;
  gateGroup.add(stepSlab);

  for (const sx of [-1.92, 1.92]) {
    const plinthBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.52, 0.88),
      materials.carvedGranite
    );
    plinthBlock.position.set(sx, 0.5, 32.22);
    plinthBlock.castShadow = true;

    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.36, 18),
      materials.carvedGranite
    );
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(sx, 1.0, 32.25);
    drum.castShadow = true;

    const spiral = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.03, 6, 14),
      materials.bluestone
    );
    spiral.rotation.y = Math.PI * 0.5;
    spiral.position.set(sx + Math.sign(sx) * 0.19, 1.0, 32.25);
    gateGroup.add(plinthBlock, drum, spiral);
  }

  // Framed Carved Stone Plaque `"承启楼"` & Vertical Couplets (zero side-edge text stretching!)
  const mainPlaque = createFramedPlaqueMesh(THREE, {
    width: 2.28,
    height: 0.68,
    depth: 0.10,
    plaqueMat: materials.getPlaqueMaterial('承启楼', { style: 'stone' }),
    frameMat: materials.carvedGranite,
  });
  mainPlaque.position.set(0, 4.78, 32.06);
  gateGroup.add(mainPlaque);

  // Interior Foyer Stone Plaque `"高四层楼四圈"` facing `-Z` toward courtyard
  const innerGatePlaque = createFramedPlaqueMesh(THREE, {
    width: 2.05,
    height: 0.56,
    depth: 0.08,
    plaqueMat: materials.getPlaqueMaterial('高四层楼四圈', { style: 'stone' }),
    frameMat: materials.carvedGranite,
  });
  innerGatePlaque.rotation.y = Math.PI;
  innerGatePlaque.position.set(0, 4.62, 28.78);
  gateGroup.add(innerGatePlaque);

  // Two traditional carved stone gate hairpins (`门簪`) below the plaque
  for (const hx of [-0.72, 0.72]) {
    const hairpin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.24, 8),
      materials.carvedGranite
    );
    hairpin.rotation.x = Math.PI * 0.5;
    hairpin.position.set(hx, 4.26, 32.07);
    gateGroup.add(hairpin);
  }

  const rightCouplet = createFramedPlaqueMesh(THREE, {
    width: 0.36,
    height: 2.32,
    depth: 0.05,
    plaqueMat: materials.getPlaqueMaterial('承前祖德勤和俭', { style: 'couplet', vertical: true }),
    frameMat: materials.darkBeam,
    trimMat: materials.gildedBronze,
  });
  rightCouplet.position.set(1.98, 2.45, 32.03);
  const leftCouplet = createFramedPlaqueMesh(THREE, {
    width: 0.36,
    height: 2.32,
    depth: 0.05,
    plaqueMat: materials.getPlaqueMaterial('启后孙谋读与耕', { style: 'couplet', vertical: true }),
    frameMat: materials.darkBeam,
    trimMat: materials.gildedBronze,
  });
  leftCouplet.position.set(-1.98, 2.45, 32.03);
  gateGroup.add(rightCouplet, leftCouplet);

  // Recessed Iron-Plated Double Fortress Gates (`铁皮包镶防火双扇木门` with iron nail studs, swung open inward)
  for (const side of [-1, 1]) {
    const leafPivot = new THREE.Group();
    leafPivot.position.set(side * 1.46, 0.24, 30.15);
    leafPivot.rotation.y = side * 1.08;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 3.55, 0.12),
      materials.ironGate
    );
    leaf.position.set(-side * 0.71, 1.78, 0);
    leaf.castShadow = true;
    // Bronze door ring (`铺首衔环`) & iron strap bands
    const boss = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.025, 8, 16),
      materials.gildedBronze
    );
    boss.position.set(-side * 1.12, 1.72, 0.08);
    leafPivot.add(leaf, boss);
    for (const sy of [0.65, 1.78, 2.92]) {
      const strap = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.07, 0.14),
        materials.gildedBronze
      );
      strap.position.set(-side * 0.71, sy, 0);
      leafPivot.add(strap);
    }
    gateGroup.add(leafPivot);
  }
  group.add(gateGroup);

  // 3rd & 4th Floor Exterior Granite Defense Windows (`三四层防火防盗青石直棂窗与石窗台`)
  const winCount = 36;
  const stoneFrameGeo = new THREE.BoxGeometry(0.82, 0.98, 0.22);
  const stoneSillGeo = new THREE.BoxGeometry(0.96, 0.10, 0.30);
  const darkSlotGeo = new THREE.BoxGeometry(0.56, 0.72, 0.20);
  const mullionGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.72, 6);

  const frameInst = new THREE.InstancedMesh(stoneFrameGeo, materials.carvedGranite, winCount * 2);
  const sillInst = new THREE.InstancedMesh(stoneSillGeo, materials.bluestone, winCount * 2);
  const slotInst = new THREE.InstancedMesh(darkSlotGeo, materials.ironGate, winCount * 2);
  const mullionInst = new THREE.InstancedMesh(mullionGeo, materials.carvedGranite, winCount * 4);
  const dummy = new THREE.Object3D();
  let wIdx = 0;
  let mIdx = 0;
  for (const [wy, rAtY] of [
    [7.45, 30.89],
    [10.35, 30.56],
  ]) {
    for (let i = 0; i < winCount; i++) {
      const th = (i / winCount) * Math.PI * 2;
      dummy.position.set(Math.sin(th) * rAtY, wy, Math.cos(th) * rAtY);
      dummy.rotation.set(0, th, 0);
      dummy.updateMatrix();
      frameInst.setMatrixAt(wIdx, dummy.matrix);

      dummy.position.set(Math.sin(th) * (rAtY + 0.05), wy - 0.50, Math.cos(th) * (rAtY + 0.05));
      dummy.updateMatrix();
      sillInst.setMatrixAt(wIdx, dummy.matrix);

      dummy.position.set(Math.sin(th) * (rAtY + 0.02), wy, Math.cos(th) * (rAtY + 0.02));
      dummy.updateMatrix();
      slotInst.setMatrixAt(wIdx, dummy.matrix);

      // Two vertical carved stone security mullions (`石窗直棂`) per window
      for (const mx of [-0.14, 0.14]) {
        const ox = Math.sin(th) * (rAtY + 0.09) + Math.cos(th) * mx;
        const oz = Math.cos(th) * (rAtY + 0.09) - Math.sin(th) * mx;
        dummy.position.set(ox, wy, oz);
        dummy.rotation.set(0, th, 0);
        dummy.updateMatrix();
        mullionInst.setMatrixAt(mIdx++, dummy.matrix);
      }
      wIdx++;
    }
  }
  frameInst.instanceMatrix.needsUpdate = true;
  sillInst.instanceMatrix.needsUpdate = true;
  slotInst.instanceMatrix.needsUpdate = true;
  mullionInst.instanceMatrix.needsUpdate = true;
  frameInst.computeBoundingSphere();
  sillInst.computeBoundingSphere();
  slotInst.computeBoundingSphere();
  mullionInst.computeBoundingSphere();
  group.add(frameInst, sillInst, slotInst, mullionInst);

  return group;
}

// ============================================================================
// 3. Stage 3 — 4-Story Chuandou Fir Verandas, 72 Bays, Open Stairwells & Lanterns
// ============================================================================

export function buildChengqilouVerandas(THREE, materials, animatedRefs) {
  const group = new THREE.Group();
  group.name = 'chengqilouVerandas';
  group.position.y = TULOU_BASE_Y;

  const floorHeights = [0.26, 3.22, 6.18, 9.14];
  const storyH = 2.96;
  const foyerHalfTheta = 0.082; // Open entrance vestibule on ground floor at `+Z`
  const colStep = (Math.PI * 2) / 36;
  // Base mid-bay angles for the 4 cardinal staircases (`东西南北四部木梯`), staggered by +1 bay per floor!
  const baseStairAngles = [2.5 * colStep, 9.5 * colStep, 18.5 * colStep, 27.5 * colStep];
  const stairWellHalfTheta = 0.049; // ~2.58m stairwell opening cleanly inside a single 4.55m column bay

  // Ground-floor stone veranda & room base (`一层走马廊石铺地`), interrupted at foyer
  const groundWalkGeo = createSolidArcWallGeo(THREE, {
    rInBot: 25.02,
    rOutBot: 29.02,
    rInTop: 25.02,
    rOutTop: 29.02,
    yBot: -0.2,
    yTop: floorHeights[0],
    thetaStart: foyerHalfTheta,
    thetaEnd: Math.PI * 2 - foyerHalfTheta,
    segs: 72,
    capEnds: true,
    uScale: 0.08,
    vScale: 0.25,
  });
  const groundWalk = new THREE.Mesh(groundWalkGeo, materials.bluestone);
  groundWalk.receiveShadow = true;
  group.add(groundWalk);

  // Ground-floor circular granite step curb (`走马廊石阶沿`)
  const groundStepCurb = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 24.94,
      rOutBot: 25.12,
      rInTop: 24.94,
      rOutTop: 25.12,
      yBot: 0.04,
      yTop: floorHeights[0] + 0.02,
      thetaStart: foyerHalfTheta,
      thetaEnd: Math.PI * 2 - foyerHalfTheta,
      segs: 72,
      capEnds: true,
    }),
    materials.carvedGranite
  );
  group.add(groundStepCurb);

  // Ground-floor 72-bay room partition wall (`一层灶间膳厅木隔扇`, `r = 27.15m`), interrupted at foyer
  const groundPartGeo = createSolidArcWallGeo(THREE, {
    rInBot: 27.08,
    rOutBot: 27.28,
    rInTop: 27.08,
    rOutTop: 27.28,
    yBot: floorHeights[0],
    yTop: floorHeights[1],
    thetaStart: foyerHalfTheta,
    thetaEnd: Math.PI * 2 - foyerHalfTheta,
    segs: 72,
    capEnds: true,
    uScale: 0.11,
    vScale: 0.34,
  });
  const groundPart = new THREE.Mesh(groundPartGeo, materials.outerPartition);
  groundPart.castShadow = true;
  groundPart.receiveShadow = true;
  group.add(groundPart);

  // Foyer side timber screens & ceiling coffer framing the walkable entrance passage (`门厅木屏墙与藻井顶板`)
  for (const side of [-1, 1]) {
    const th = side * foyerHalfTheta;
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, storyH, 3.95),
      materials.firTimber
    );
    screen.position.set(Math.sin(th) * 27.05, floorHeights[0] + storyH * 0.5, Math.cos(th) * 27.05);
    screen.rotation.y = th;
    group.add(screen);
  }

  // Upper 3 stories (`2层粮仓 · 3–4层卧房`):
  //   - Continuous room floor (`r ∈ [27.06, 29.02]`) & outer pass-by walkway (`r ∈ [24.98, 26.04]`)
  //   - Stairwell-slotted inner walkway (`r ∈ [26.04, 27.08]`) with 4 genuine open stairwell cutouts (`楼梯井`)!
  for (let tier = 1; tier <= 3; tier++) {
    const fy = floorHeights[tier];

    // 1. Continuous interior room floor ring (`r ∈ [27.06, 29.02]`)
    const roomDeck = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 27.06,
        rOutBot: 29.02,
        rInTop: 27.06,
        rOutTop: 29.02,
        yBot: fy - 0.18,
        yTop: fy,
        thetaStart: 0,
        thetaEnd: Math.PI * 2,
        segs: 72,
        capEnds: false,
        uScale: 0.1,
        vScale: 0.25,
      }),
      materials.corridorFloor
    );
    roomDeck.castShadow = true;
    roomDeck.receiveShadow = true;

    // 2. Continuous outer pass-by corridor strip (`r ∈ [24.98, 26.04]`) so residents walk 360° past every stair!
    const outerWalkStrip = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 24.98,
        rOutBot: 26.04,
        rInTop: 24.98,
        rOutTop: 26.04,
        yBot: fy - 0.18,
        yTop: fy,
        thetaStart: 0,
        thetaEnd: Math.PI * 2,
        segs: 72,
        capEnds: false,
        uScale: 0.1,
        vScale: 0.25,
      }),
      materials.corridorFloor
    );
    outerWalkStrip.castShadow = true;
    outerWalkStrip.receiveShadow = true;
    group.add(roomDeck, outerWalkStrip);

    // 3. Inner corridor strip (`r ∈ [26.04, 27.08]`) split into 4 arcs leaving real open stairwells!
    const holeCenters = baseStairAngles
      .map((a) => a + (tier - 1) * colStep)
      .sort((a, b) => a - b);

    for (let h = 0; h < 4; h++) {
      const segStart = holeCenters[h] + stairWellHalfTheta;
      const nextCenter = h < 3 ? holeCenters[h + 1] : holeCenters[0] + Math.PI * 2;
      const segEnd = nextCenter - stairWellHalfTheta;

      const slottedDeck = new THREE.Mesh(
        createSolidArcWallGeo(THREE, {
          rInBot: 26.04,
          rOutBot: 27.08,
          rInTop: 26.04,
          rOutTop: 27.08,
          yBot: fy - 0.18,
          yTop: fy,
          thetaStart: segStart,
          thetaEnd: segEnd,
          segs: 16,
          capEnds: true,
          uScale: 0.1,
          vScale: 0.25,
        }),
        materials.corridorFloor
      );
      slottedDeck.castShadow = true;
      slottedDeck.receiveShadow = true;
      group.add(slottedDeck);

      // L-shaped wooden stairwell safety balustrade (`楼梯井木护栏`) around each open cutout
      const hc = holeCenters[h];
      const wellSideRail = new THREE.Mesh(
        createSolidArcWallGeo(THREE, {
          rInBot: 25.97,
          rOutBot: 26.06,
          rInTop: 25.97,
          rOutTop: 26.06,
          yBot: fy,
          yTop: fy + 0.88,
          thetaStart: hc - stairWellHalfTheta,
          thetaEnd: hc + stairWellHalfTheta * 0.72,
          segs: 6,
          capEnds: true,
        }),
        materials.carvedRail
      );
      const backTh = hc - stairWellHalfTheta;
      const backEndGuard = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.90, 1.06),
        materials.darkBeam
      );
      backEndGuard.position.set(Math.sin(backTh) * 26.55, fy + 0.45, Math.cos(backTh) * 26.55);
      backEndGuard.rotation.y = backTh;
      group.add(wellSideRail, backEndGuard);
    }

    // Circular decorative corridor fascia beam (`走马廊挑梁檐枋`)
    const fasciaBeam = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 24.94,
        rOutBot: 25.10,
        rInTop: 24.94,
        rOutTop: 25.10,
        yBot: fy - 0.28,
        yTop: fy - 0.02,
        thetaStart: 0,
        thetaEnd: Math.PI * 2,
        segs: 72,
        capEnds: false,
      }),
      materials.darkBeam
    );
    group.add(fasciaBeam);

    // 72-bay wooden room facade (`木构隔扇门窗环`)
    const partGeo = createSolidArcWallGeo(THREE, {
      rInBot: 27.08,
      rOutBot: 27.28,
      rInTop: 27.08,
      rOutTop: 27.28,
      yBot: fy,
      yTop: fy + storyH,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 72,
      capEnds: false,
      uScale: 0.11,
      vScale: 0.34,
    });
    const partMesh = new THREE.Mesh(partGeo, materials.outerPartition);
    partMesh.castShadow = true;
    partMesh.receiveShadow = true;
    group.add(partMesh);

    // Continuous circular Zoumalang carved wooden waist-wall & handrail (`走马廊雕花绦环板栏杆`)
    const railPanelGeo = createSolidArcWallGeo(THREE, {
      rInBot: 25.12,
      rOutBot: 25.24,
      rInTop: 25.12,
      rOutTop: 25.24,
      yBot: fy + 0.04,
      yTop: fy + 0.84,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 72,
      capEnds: false,
      uScale: 0.16,
      vScale: 0.8,
    });
    const railPanel = new THREE.Mesh(railPanelGeo, materials.carvedRail);
    railPanel.castShadow = true;

    const topRailGeo = createSolidArcWallGeo(THREE, {
      rInBot: 25.06,
      rOutBot: 25.30,
      rInTop: 25.06,
      rOutTop: 25.30,
      yBot: fy + 0.84,
      yTop: fy + 0.95,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 72,
      capEnds: false,
      uScale: 0.15,
      vScale: 0.5,
    });
    const topRail = new THREE.Mesh(topRailGeo, materials.darkBeam);
    group.add(railPanel, topRail);
  }

  // 4th-Floor Eave Purlin Ring (`四层内廊承重圆檩`, `y = 12.02..12.22m`) & Attic Loft Wall (`阁楼木封板`, `y = 12.10..13.78m`)
  // Seals the entire 4th-floor veranda & room tops cleanly into the Stage 4 roof soffit with ZERO light leak!
  const topEavePurlin = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 25.08,
      rOutBot: 25.34,
      rInTop: 25.08,
      rOutTop: 25.34,
      yBot: 12.02,
      yTop: 12.22,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 72,
      capEnds: false,
    }),
    materials.darkBeam
  );
  const atticTransomRing = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 27.10,
      rOutBot: 27.28,
      rInTop: 27.10,
      rOutTop: 27.28,
      yBot: 12.10,
      yTop: 13.76,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 72,
      capEnds: false,
      uScale: 0.12,
      vScale: 0.35,
    }),
    materials.firTimber
  );
  group.add(topEavePurlin, atticTransomRing);

  // 36 Radial Chuandou Fir Columns (`三十六榀穿斗杉木通柱`), Column Corbel Brackets (`雀替`), & Loft Trusses (`瓜柱双步梁`)
  const colCount = 36;
  const colInstances = [];
  const beamInstances = [];
  const corbelInstances = [];
  const loftPostInstances = [];
  const loftBeamInstances = [];

  for (let i = 0; i < colCount; i++) {
    const th = (i / colCount) * Math.PI * 2;
    for (let tier = 0; tier <= 3; tier++) {
      if (i === 0 && tier === 0) continue;
      colInstances.push({
        x: Math.sin(th) * 25.22,
        y: floorHeights[tier] + storyH * 0.5,
        z: Math.cos(th) * 25.22,
        h: storyH,
      });
      beamInstances.push({
        x: Math.sin(th) * 27.05,
        y: floorHeights[tier] + storyH - 0.12,
        z: Math.cos(th) * 27.05,
        th,
      });
      corbelInstances.push({
        x: Math.sin(th) * 25.22,
        y: floorHeights[tier] + storyH - 0.24,
        z: Math.cos(th) * 25.22,
        th,
      });
    }
    // Authentic Chuandou roof queen-post (`瓜柱`) & upper tie-beam (`双步梁`) strictly below roof soffit!
    loftPostInstances.push({
      x: Math.sin(th) * 27.18,
      y: 12.88,
      z: Math.cos(th) * 27.18,
    });
    loftBeamInstances.push({
      x: Math.sin(th) * 28.08,
      y: 13.56,
      z: Math.cos(th) * 28.08,
      th,
    });
  }

  const dummy = new THREE.Object3D();
  const colGeo = new THREE.CylinderGeometry(0.13, 0.145, 1.0, 10);
  const colInst = new THREE.InstancedMesh(colGeo, materials.firTimber, colInstances.length);
  colInstances.forEach((c, idx) => {
    dummy.position.set(c.x, c.y, c.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, c.h, 1);
    dummy.updateMatrix();
    colInst.setMatrixAt(idx, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  colInst.castShadow = true;
  group.add(colInst);

  // Granite drum column bases (`青石柱础`) under the 35 ground-floor veranda columns
  const plinthDrumGeo = new THREE.CylinderGeometry(0.20, 0.24, 0.22, 10);
  const plinthDrumInst = new THREE.InstancedMesh(plinthDrumGeo, materials.carvedGranite, colCount - 1);
  let pdIdx = 0;
  for (let i = 1; i < colCount; i++) {
    const th = (i / colCount) * Math.PI * 2;
    dummy.position.set(Math.sin(th) * 25.22, floorHeights[0] + 0.08, Math.cos(th) * 25.22);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    plinthDrumInst.setMatrixAt(pdIdx++, dummy.matrix);
  }
  plinthDrumInst.instanceMatrix.needsUpdate = true;
  plinthDrumInst.computeBoundingSphere();
  group.add(plinthDrumInst);

  const beamGeo = new THREE.BoxGeometry(0.18, 0.22, 4.05);
  const beamInst = new THREE.InstancedMesh(beamGeo, materials.darkBeam, beamInstances.length);
  beamInstances.forEach((b, idx) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(0, b.th, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beamInst.setMatrixAt(idx, dummy.matrix);
  });
  beamInst.instanceMatrix.needsUpdate = true;
  beamInst.computeBoundingSphere();

  const corbelGeo = new THREE.BoxGeometry(0.86, 0.18, 0.14);
  const corbelInst = new THREE.InstancedMesh(corbelGeo, materials.firTimber, corbelInstances.length);
  corbelInstances.forEach((cb, idx) => {
    dummy.position.set(cb.x, cb.y, cb.z);
    dummy.rotation.set(0, cb.th, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    corbelInst.setMatrixAt(idx, dummy.matrix);
  });
  corbelInst.instanceMatrix.needsUpdate = true;
  corbelInst.computeBoundingSphere();

  const loftPostGeo = new THREE.CylinderGeometry(0.12, 0.13, 1.56, 8);
  const loftPostInst = new THREE.InstancedMesh(loftPostGeo, materials.firTimber, loftPostInstances.length);
  loftPostInstances.forEach((lp, idx) => {
    dummy.position.set(lp.x, lp.y, lp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    loftPostInst.setMatrixAt(idx, dummy.matrix);
  });
  loftPostInst.instanceMatrix.needsUpdate = true;
  loftPostInst.computeBoundingSphere();

  const loftBeamGeo = new THREE.BoxGeometry(0.18, 0.20, 1.88);
  const loftBeamInst = new THREE.InstancedMesh(loftBeamGeo, materials.darkBeam, loftBeamInstances.length);
  loftBeamInstances.forEach((lb, idx) => {
    dummy.position.set(lb.x, lb.y, lb.z);
    dummy.rotation.set(0, lb.th, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    loftBeamInst.setMatrixAt(idx, dummy.matrix);
  });
  loftBeamInst.instanceMatrix.needsUpdate = true;
  loftBeamInst.computeBoundingSphere();
  group.add(beamInst, corbelInst, loftPostInst, loftBeamInst);

  // 4 Cardinal Wooden Staircases (`东西南北四部开口贯通木梯` with twin sloped handrails & newel posts)
  for (const baseAng of baseStairAngles) {
    for (let tier = 0; tier < 3; tier++) {
      const stAngle = baseAng + tier * colStep;
      const stairGrp = new THREE.Group();
      const rStair = 26.54; // Aligns cleanly inside the `[26.04, 27.08]` stairwell opening!
      const y0 = floorHeights[tier];
      const y1 = floorHeights[tier + 1];
      const dy = y1 - y0;
      const run = 2.38;
      const steps = 11;
      const slopeLen = Math.hypot(run, dy);
      const slopeAng = Math.atan2(dy, run);

      stairGrp.position.set(Math.sin(stAngle) * rStair, y0, Math.cos(stAngle) * rStair);
      stairGrp.rotation.y = stAngle;

      // Twin sloped stringer beams (`双斜梁`)
      for (const sz of [-0.38, 0.38]) {
        const stringer = new THREE.Mesh(
          new THREE.BoxGeometry(slopeLen, 0.20, 0.08),
          materials.darkBeam
        );
        stringer.position.set(0, dy * 0.5 - 0.08, sz);
        stringer.rotation.z = slopeAng;
        stairGrp.add(stringer);

        // Sloped wooden handrail & newel posts (`木梯斜扶手与望柱`)
        const handrail = new THREE.Mesh(
          new THREE.BoxGeometry(slopeLen, 0.07, 0.07),
          materials.firTimber
        );
        handrail.position.set(0, dy * 0.5 + 0.78, sz);
        handrail.rotation.z = slopeAng;
        stairGrp.add(handrail);

        for (const [px, py] of [
          [-run * 0.5, 0.44],
          [0, dy * 0.5 + 0.40],
          [run * 0.5, dy + 0.42],
        ]) {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.04, 0.88, 6),
            materials.darkBeam
          );
          post.position.set(px, py, sz);
          stairGrp.add(post);
        }
      }

      for (let s = 0; s < steps; s++) {
        const f = (s + 0.5) / steps;
        const tread = new THREE.Mesh(
          new THREE.BoxGeometry(run / steps + 0.05, 0.08, 0.82),
          materials.corridorFloor
        );
        tread.position.set((f - 0.5) * run, f * dy, 0);
        stairGrp.add(tread);
      }
      group.add(stairGrp);
    }
  }

  // Hanging Hakka Red Lanterns (`四层环形走马廊大红灯笼`)
  const lanternProto = buildLanternPrototype(THREE, materials);
  const lanternRingGroup = new THREE.Group();
  const lanternCountPerTier = 18;
  for (let tier = 1; tier <= 3; tier++) {
    const hangY = floorHeights[tier] + storyH - 0.16;
    for (let i = 0; i < lanternCountPerTier; i++) {
      const th = ((i + (tier % 2) * 0.5) / lanternCountPerTier) * Math.PI * 2;
      const l = lanternProto.clone();
      l.position.set(Math.sin(th) * 24.92, hangY, Math.cos(th) * 24.92);
      l.userData.phase = i * 0.65 + tier * 1.1;
      lanternRingGroup.add(l);
      if (animatedRefs) animatedRefs.lanterns.push(l);
    }
  }
  group.add(lanternRingGroup);

  return group;
}

// ============================================================================
// 4. Stage 4 — Chengqilou Sweeping Annular Double-Pitched Grey-Tile Main Roof
// ============================================================================

export function buildChengqilouMainRoof(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'chengqilouMainRoof';
  group.position.y = TULOU_BASE_Y;

  // Solid watertight curved double-pitched grey-tile roof (`外环双坡大出檐青瓦圆顶`)
  // Spans `rOuterEave = 33.80m` (`y = 11.78m`) -> `rRidge = 28.35m` (`y = 15.18m`) -> `rInnerEave = 23.55m` (`y = 11.48m`)
  const roofGeo = createAnnularTileRoofGeo(THREE, {
    rOuterEave: 33.80,
    yOuterEave: 11.78,
    rRidge: 28.35,
    yRidge: 15.18,
    rInnerEave: 23.55,
    yInnerEave: 11.48,
    thickness: 0.30,
    sag: 0.34,
    segs: 88,
    slopeSteps: 6,
  });
  const roofMesh = new THREE.Mesh(roofGeo, materials.outerRoofTile);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  group.add(roofMesh);

  // Raised Circular Grey-Brick Main Ridge & Decorative Fretwork Cap (`青砖雕花圆环正脊`)
  const ridgeGeo = createSolidArcWallGeo(THREE, {
    rInBot: 28.12,
    rOutBot: 28.58,
    rInTop: 28.18,
    rOutTop: 28.52,
    yBot: 15.05,
    yTop: 15.52,
    thetaStart: 0,
    thetaEnd: Math.PI * 2,
    segs: 88,
    capEnds: false,
    uScale: 0.2,
    vScale: 0.4,
  });
  const ridgeMesh = new THREE.Mesh(ridgeGeo, materials.ridgeBrick);
  ridgeMesh.castShadow = true;

  const ridgeCapGeo = createSolidArcWallGeo(THREE, {
    rInBot: 28.08,
    rOutBot: 28.62,
    rInTop: 28.10,
    rOutTop: 28.60,
    yBot: 15.52,
    yTop: 15.62,
    thetaStart: 0,
    thetaEnd: Math.PI * 2,
    segs: 88,
    capEnds: false,
  });
  const ridgeCap = new THREE.Mesh(ridgeCapGeo, materials.carvedGranite);
  group.add(ridgeMesh, ridgeCap);

  // Outer & Inner Eave Wooden Drip Trim Rings (`内外檐封檐连珠瓦当木枋`)
  const outerEaveTrim = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 33.68,
      rOutBot: 33.84,
      rInTop: 33.68,
      rOutTop: 33.84,
      yBot: 11.42,
      yTop: 11.54,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 88,
      capEnds: false,
    }),
    materials.darkBeam
  );
  const innerEaveTrim = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 23.51,
      rOutBot: 23.66,
      rInTop: 23.51,
      rOutTop: 23.66,
      yBot: 11.12,
      yTop: 11.24,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 88,
      capEnds: false,
    }),
    materials.darkBeam
  );
  group.add(outerEaveTrim, innerEaveTrim);

  // 72 Radial Exterior & Interior Cantilever Rafters + Exterior Knee-Braces (`内外檐七十二攒挑檐飞椽与撑拱`)
  const rafterCount = 72;
  const rafterGeo = new THREE.BoxGeometry(0.14, 0.16, 3.65);
  const innerRafterGeo = new THREE.BoxGeometry(0.12, 0.14, 1.85);
  const strutGeo = new THREE.BoxGeometry(0.15, 0.15, 2.35);
  const rafterInst = new THREE.InstancedMesh(rafterGeo, materials.darkBeam, rafterCount);
  const innerRafterInst = new THREE.InstancedMesh(innerRafterGeo, materials.darkBeam, rafterCount);
  const strutInst = new THREE.InstancedMesh(strutGeo, materials.firTimber, rafterCount);
  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';

  for (let i = 0; i < rafterCount; i++) {
    const th = (i / rafterCount) * Math.PI * 2;
    // Outer overhang sloped rafter (`r = 30.2 -> 33.7m`, cleanly beneath roof underside!)
    dummy.position.set(Math.sin(th) * 31.95, 12.34, Math.cos(th) * 31.95);
    dummy.rotation.set(0.46, th, 0);
    dummy.updateMatrix();
    rafterInst.setMatrixAt(i, dummy.matrix);

    // Inner courtyard overhang sloped rafter (`r = 25.3 -> 23.6m`, cleanly beneath inner eave!)
    dummy.position.set(Math.sin(th) * 24.42, 11.68, Math.cos(th) * 24.42);
    dummy.rotation.set(-0.52, th, 0);
    dummy.updateMatrix();
    innerRafterInst.setMatrixAt(i, dummy.matrix);

    // Angled wooden knee-brace (`撑拱`) anchored on outer rammed-earth wall (`r ≈ 30.5m`) angling up-outward to eave
    dummy.position.set(Math.sin(th) * 31.38, 11.42, Math.cos(th) * 31.38);
    dummy.rotation.set(-0.54, th, 0);
    dummy.updateMatrix();
    strutInst.setMatrixAt(i, dummy.matrix);
  }
  rafterInst.instanceMatrix.needsUpdate = true;
  innerRafterInst.instanceMatrix.needsUpdate = true;
  strutInst.instanceMatrix.needsUpdate = true;
  rafterInst.computeBoundingSphere();
  innerRafterInst.computeBoundingSphere();
  strutInst.computeBoundingSphere();
  group.add(rafterInst, innerRafterInst, strutInst);

  // 4 Subtle Stepped Fire-Wall Roof Ribs (`四向防火封火脊线`, hugging the tiled slope cleanly!)
  for (let g = 0; g < 4; g++) {
    const th = (g + 0.5) * Math.PI * 0.5;
    const outerRib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 4.95), materials.ridgeBrick);
    outerRib.rotation.order = 'YXZ';
    outerRib.position.set(Math.sin(th) * 30.95, 13.48, Math.cos(th) * 30.95);
    outerRib.rotation.set(0.56, th, 0);

    const innerRib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 4.45), materials.ridgeBrick);
    innerRib.rotation.order = 'YXZ';
    innerRib.position.set(Math.sin(th) * 26.05, 13.32, Math.cos(th) * 26.05);
    innerRib.rotation.set(-0.65, th, 0);
    group.add(outerRib, innerRib);
  }

  return group;
}

// ============================================================================
// 5. Stage 5 — Concentric Ring 2 (2-Story) & Ring 3 (1-Story) + Cobblestone Alleys
// ============================================================================

export function buildInnerConcentricRings(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'innerConcentricRings';
  group.position.y = TULOU_BASE_Y;

  // Cobblestone inner alley pavement (`外环与中环鹅卵石天街巷道` + circular rainwater stone gutters!)
  const alleyBase = new THREE.Mesh(
    new THREE.CylinderGeometry(25.05, 25.05, 0.14, 72),
    materials.alleyCobble
  );
  alleyBase.position.y = 0.05;
  alleyBase.receiveShadow = true;
  group.add(alleyBase);

  // Circular granite rainwater drainage kerbs directly beneath Ring 1 (`r=23.55`) & Ring 2 (`r=15.85`) eaves
  for (const rGutter of [23.55, 15.85]) {
    const gutterGeo = createSolidArcWallGeo(THREE, {
      rInBot: rGutter - 0.28,
      rOutBot: rGutter + 0.28,
      rInTop: rGutter - 0.28,
      rOutTop: rGutter + 0.28,
      yBot: 0.06,
      yTop: 0.18,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
      uScale: 0.18,
      vScale: 0.5,
    });
    const gutter = new THREE.Mesh(gutterGeo, materials.bluestone);
    gutter.receiveShadow = true;
    group.add(gutter);
  }

  // -------------------------------------------------------------------------
  // Ring 2 — Second 2-Story Timber & Brick Ring (`二环两层书塾粮仓环楼`)
  // Radial footprint: Wall `r ∈ [18.25, 20.85]`, Veranda `r ∈ [16.75, 18.25]`
  // Roof `r ∈ [15.85, 21.85]` -> 1.70m clear sky gap inside Ring 1 (`23.55m`)!
  // 4 Cardinal Ground-Floor Open Passages (`θ = 0, π/2, π, 3π/2`)
  // -------------------------------------------------------------------------
  const r2PassHalf = 0.105; // ~4.0m wide cardinal passages
  for (let q = 0; q < 4; q++) {
    const tStart = q * Math.PI * 0.5 + r2PassHalf;
    const tEnd = (q + 1) * Math.PI * 0.5 - r2PassHalf;

    // Ground-floor quadrant plinth + brick/earth outer wall + timber inner partition (`y = 0.10..3.05m`)
    const qPlinth = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 16.72,
        rOutBot: 20.92,
        rInTop: 16.72,
        rOutTop: 20.88,
        yBot: 0.08,
        yTop: 0.34,
        thetaStart: tStart,
        thetaEnd: tEnd,
        segs: 14,
        capEnds: true,
      }),
      materials.bluestone
    );
    qPlinth.receiveShadow = true;

    const qWall1F = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 18.25,
        rOutBot: 20.85,
        rInTop: 18.25,
        rOutTop: 20.75,
        yBot: 0.34,
        yTop: 3.05,
        thetaStart: tStart,
        thetaEnd: tEnd,
        segs: 14,
        capEnds: true,
        uScale: 0.08,
        vScale: 0.25,
      }),
      materials.rammedEarthInner
    );
    qWall1F.castShadow = true;
    qWall1F.receiveShadow = true;

    const qPart1F = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 18.12,
        rOutBot: 18.26,
        rInTop: 18.12,
        rOutTop: 18.26,
        yBot: 0.34,
        yTop: 3.05,
        thetaStart: tStart,
        thetaEnd: tEnd,
        segs: 14,
        capEnds: true,
        uScale: 0.12,
        vScale: 0.34,
      }),
      materials.innerPartition
    );
    group.add(qPlinth, qWall1F, qPart1F);
  }

  // Ring 2 Second Floor (`y = 3.05..5.85m`): continuous full `360°` bridging cleanly over the 4 ground passages!
  const r2Deck = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 16.72,
      rOutBot: 20.78,
      rInTop: 16.72,
      rOutTop: 20.78,
      yBot: 2.90,
      yTop: 3.06,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
    }),
    materials.corridorFloor
  );
  const r2Wall2F = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 18.25,
      rOutBot: 20.75,
      rInTop: 18.25,
      rOutTop: 20.62,
      yBot: 3.06,
      yTop: 5.88,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
      uScale: 0.08,
      vScale: 0.25,
    }),
    materials.rammedEarthInner
  );
  r2Wall2F.castShadow = true;
  r2Wall2F.receiveShadow = true;

  const r2Part2F = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 18.12,
      rOutBot: 18.26,
      rInTop: 18.12,
      rOutTop: 18.26,
      yBot: 3.06,
      yTop: 5.82,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
      uScale: 0.12,
      vScale: 0.34,
    }),
    materials.innerPartition
  );

  // Ring 2 Attic Transom & Eave Purlin Rings (seals Ring 2 roof soffit with zero light leak!)
  const r2AtticRing = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 18.14,
      rOutBot: 18.30,
      rInTop: 18.14,
      rOutTop: 18.30,
      yBot: 5.82,
      yTop: 6.72,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
    }),
    materials.firTimber
  );
  const r2EavePurlin = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 16.76,
      rOutBot: 16.98,
      rInTop: 16.76,
      rOutTop: 16.98,
      yBot: 5.56,
      yTop: 5.74,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
    }),
    materials.darkBeam
  );

  const r2Rail = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 16.80,
      rOutBot: 16.92,
      rInTop: 16.80,
      rOutTop: 16.92,
      yBot: 3.08,
      yTop: 3.88,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
      uScale: 0.16,
      vScale: 0.8,
    }),
    materials.carvedRail
  );
  const r2RailCap = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 16.76,
      rOutBot: 16.96,
      rInTop: 16.76,
      rOutTop: 16.96,
      yBot: 3.88,
      yTop: 3.98,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 64,
      capEnds: false,
    }),
    materials.darkBeam
  );
  group.add(r2Deck, r2Wall2F, r2Part2F, r2AtticRing, r2EavePurlin, r2Rail, r2RailCap);

  // Ring 2 Exterior 2nd-Floor Carved Stone Windows (`二环外墙青石花窗`)
  const dummy = new THREE.Object3D();
  const r2WinCount = 24;
  const r2WinInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.68, 0.78, 0.18),
    materials.carvedGranite,
    r2WinCount
  );
  for (let i = 0; i < r2WinCount; i++) {
    const th = (i / r2WinCount) * Math.PI * 2;
    dummy.position.set(Math.sin(th) * 20.69, 4.46, Math.cos(th) * 20.69);
    dummy.rotation.set(0, th, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    r2WinInst.setMatrixAt(i, dummy.matrix);
  }
  r2WinInst.instanceMatrix.needsUpdate = true;
  r2WinInst.computeBoundingSphere();
  group.add(r2WinInst);

  // Ring 2 Veranda Columns (24 around circle, skipping cardinal passages on 1F)
  const r2Cols = [];
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * Math.PI * 2;
    const isCardinal = i % 6 === 0;
    if (!isCardinal) {
      r2Cols.push({ x: Math.sin(th) * 16.86, y: 1.66, z: Math.cos(th) * 16.86, h: 2.68 });
    }
    r2Cols.push({ x: Math.sin(th) * 16.86, y: 4.34, z: Math.cos(th) * 16.86, h: 2.56 });
  }
  const r2ColInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.125, 1.0, 8),
    materials.firTimber,
    r2Cols.length
  );
  r2Cols.forEach((c, idx) => {
    dummy.position.set(c.x, c.y, c.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, c.h, 1);
    dummy.updateMatrix();
    r2ColInst.setMatrixAt(idx, dummy.matrix);
  });
  r2ColInst.instanceMatrix.needsUpdate = true;
  r2ColInst.computeBoundingSphere();
  group.add(r2ColInst);

  // Ring 2 Annular Double-Pitched Tile Roof (`r ∈ [15.85, 21.85]`, ridge `y = 7.45m`)
  const r2Roof = new THREE.Mesh(
    createAnnularTileRoofGeo(THREE, {
      rOuterEave: 21.85,
      yOuterEave: 5.52,
      rRidge: 18.85,
      yRidge: 7.45,
      rInnerEave: 15.85,
      yInnerEave: 5.42,
      thickness: 0.24,
      sag: 0.22,
      segs: 68,
      slopeSteps: 5,
    }),
    materials.innerRoofTile
  );
  r2Roof.castShadow = true;
  r2Roof.receiveShadow = true;

  const r2Ridge = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 18.68,
      rOutBot: 19.02,
      rInTop: 18.72,
      rOutTop: 18.98,
      yBot: 7.36,
      yTop: 7.72,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 68,
      capEnds: false,
    }),
    materials.ridgeBrick
  );
  group.add(r2Roof, r2Ridge);

  // -------------------------------------------------------------------------
  // Ring 3 — Third 1-Story Ring (`三环单层宗族书斋环屋`)
  // Radial footprint: Wall `r ∈ [11.35, 13.50]`, Veranda `r ∈ [10.05, 11.35]`
  // Roof `r ∈ [9.25, 14.35]` -> 1.50m clear sky gap inside Ring 2 (`15.85m`)!
  // -------------------------------------------------------------------------
  const r3PassHalf = 0.145; // ~3.5m wide cardinal passages aligned with Ring 2
  for (let q = 0; q < 4; q++) {
    const tStart = q * Math.PI * 0.5 + r3PassHalf;
    const tEnd = (q + 1) * Math.PI * 0.5 - r3PassHalf;

    const qPlinth = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 10.02,
        rOutBot: 13.56,
        rInTop: 10.02,
        rOutTop: 13.54,
        yBot: 0.10,
        yTop: 0.32,
        thetaStart: tStart,
        thetaEnd: tEnd,
        segs: 12,
        capEnds: true,
      }),
      materials.bluestone
    );
    const qWall = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 11.35,
        rOutBot: 13.50,
        rInTop: 11.35,
        rOutTop: 13.44,
        yBot: 0.32,
        yTop: 3.16,
        thetaStart: tStart,
        thetaEnd: tEnd,
        segs: 12,
        capEnds: true,
        uScale: 0.1,
        vScale: 0.3,
      }),
      materials.rammedEarthInner
    );
    qWall.castShadow = true;
    qWall.receiveShadow = true;

    const qPart = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 11.22,
        rOutBot: 11.36,
        rInTop: 11.22,
        rOutTop: 11.36,
        yBot: 0.32,
        yTop: 3.16,
        thetaStart: tStart,
        thetaEnd: tEnd,
        segs: 12,
        capEnds: true,
        uScale: 0.14,
        vScale: 0.34,
      }),
      materials.innerPartition
    );
    group.add(qPlinth, qWall, qPart);
  }

  // Ring 3 Veranda Columns (20 columns skipping cardinal passages)
  const r3Cols = [];
  for (let i = 0; i < 20; i++) {
    if (i % 5 === 0) continue;
    const th = (i / 20) * Math.PI * 2;
    r3Cols.push({ x: Math.sin(th) * 10.18, y: 1.72, z: Math.cos(th) * 10.18 });
  }
  const r3ColInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.095, 0.11, 2.84, 8),
    materials.firTimber,
    r3Cols.length
  );
  r3Cols.forEach((c, idx) => {
    dummy.position.set(c.x, c.y, c.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    r3ColInst.setMatrixAt(idx, dummy.matrix);
  });
  r3ColInst.instanceMatrix.needsUpdate = true;
  r3ColInst.computeBoundingSphere();
  group.add(r3ColInst);

  // Continuous circular wooden lintel tie-ring & attic transom ring sealing Ring 3 soffit!
  const r3TieRing = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 10.10,
      rOutBot: 13.44,
      rInTop: 10.10,
      rOutTop: 13.44,
      yBot: 2.88,
      yTop: 3.16,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 56,
      capEnds: false,
    }),
    materials.darkBeam
  );
  const r3AtticRing = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 11.24,
      rOutBot: 11.40,
      rInTop: 11.24,
      rOutTop: 11.40,
      yBot: 3.16,
      yTop: 3.84,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 56,
      capEnds: false,
    }),
    materials.firTimber
  );
  group.add(r3TieRing, r3AtticRing);

  // Ring 3 Annular Double-Pitched Tile Roof (`r ∈ [9.25, 14.35]`, ridge `y = 4.42m`)
  const r3Roof = new THREE.Mesh(
    createAnnularTileRoofGeo(THREE, {
      rOuterEave: 14.35,
      yOuterEave: 2.98,
      rRidge: 11.78,
      yRidge: 4.42,
      rInnerEave: 9.25,
      yInnerEave: 2.92,
      thickness: 0.22,
      sag: 0.16,
      segs: 56,
      slopeSteps: 4,
    }),
    materials.innerRoofTile
  );
  r3Roof.castShadow = true;
  r3Roof.receiveShadow = true;

  const r3Ridge = new THREE.Mesh(
    createSolidArcWallGeo(THREE, {
      rInBot: 11.64,
      rOutBot: 11.92,
      rInTop: 11.68,
      rOutTop: 11.88,
      yBot: 4.34,
      yTop: 4.64,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: 56,
      capEnds: false,
    }),
    materials.ridgeBrick
  );
  group.add(r3Roof, r3Ridge);

  return group;
}

// ============================================================================
// 6. Stage 6 — Central Bagua Courtyard, Swallowtail Ancestral Hall & Twin Wells
// ============================================================================

export function buildAncestralHallAndCourt(THREE, materials, animatedRefs) {
  const group = new THREE.Group();
  group.name = 'ancestralHallAndCourt';
  group.position.y = TULOU_BASE_Y;

  // Radial Bagua Pebble-Mosaic Central Courtyard (`八卦鹅卵石中心天井`, `r = 10.05m`, `y = 0.16m`)
  const courtDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(10.04, 10.04, 0.08, 64),
    materials.radialCourt
  );
  courtDisc.position.y = 0.14;
  courtDisc.receiveShadow = true;
  group.add(courtDisc);

  // -------------------------------------------------------------------------
  // Ring 4 — Central Ancestral Hall (`观音厅 / 世泽堂祖堂`)
  // Centered at `(0, 0, -0.55)`: max roof eave corner `hypot(4.25, 4.15) = 5.94m < 9.25m` Ring 3 eave!
  // -------------------------------------------------------------------------
  const hall = new THREE.Group();
  hall.position.set(0, 0.18, -0.55);

  // Carved bluestone Xumi plinth (`青石台基`, `7.1m × 6.0m`, `h = 0.54m`)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(7.1, 0.54, 6.0),
    materials.carvedGranite
  );
  plinth.position.y = 0.27;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  hall.add(plinth);

  // 3 Front Granite Steps (`前陛三级青石阶` at `+Z`)
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.18, 0.34),
      materials.carvedGranite
    );
    step.position.set(0, 0.09 + s * 0.18, 3.51 - s * 0.34);
    step.receiveShadow = true;
    hall.add(step);
  }

  // Rear & Gable Whitewashed Sanctuary Walls (`粉墙山墙与后壁`)
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 3.25, 0.32),
    materials.whitewashedWall
  );
  backWall.position.set(0, 0.54 + 1.625, -2.62);
  backWall.castShadow = true;
  hall.add(backWall);

  for (const sx of [-3.12, 3.12]) {
    // Lower side wall
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 3.25, 5.4),
      materials.whitewashedWall
    );
    sideWall.position.set(sx, 0.54 + 1.625, -0.08);
    sideWall.castShadow = true;
    hall.add(sideWall);

    // Triangular gable peak filling up to dual-pitched roof (`硬山山墙尖`)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-2.7, 0);
    gableShape.lineTo(2.7, 0);
    gableShape.lineTo(0, 1.58);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.28, bevelEnabled: false });
    gableGeo.rotateY(Math.PI * 0.5);
    gableGeo.translate(sx - 0.14, 3.79, -0.08);
    const gableMesh = new THREE.Mesh(gableGeo, materials.whitewashedWall);
    gableMesh.castShadow = true;
    hall.add(gableMesh);
  }

  // Open Front Portico (`前轩敞厅`): 2 Carved Granite Lotus/Dragon Front Pillars + 2 Crimson Inner Pillars
  for (const px of [-1.85, 1.85]) {
    const baseDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.26, 14),
      materials.carvedGranite
    );
    baseDrum.position.set(px, 0.67, 2.42);
    const stoneCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 2.95, 14),
      materials.carvedGranite
    );
    stoneCol.position.set(px, 0.54 + 1.60, 2.42);
    stoneCol.castShadow = true;
    // Carved relief spiral ring accents
    for (const ry of [1.4, 2.1, 2.8]) {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.185, 0.025, 6, 14),
        materials.carvedGranite
      );
      torus.rotation.x = Math.PI * 0.5;
      torus.position.set(px, ry, 2.42);
      hall.add(torus);
    }
    hall.add(baseDrum, stoneCol);

    const innerCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.16, 3.22, 12),
      materials.crimsonPillar
    );
    innerCol.position.set(px, 0.54 + 1.61, 0.45);
    innerCol.castShadow = true;
    hall.add(innerCol);
  }

  // Front Portico Tie-Beam, Carved Brackets & Framed Gilded Plaque `"世泽堂"` (cleanly below front eave!)
  const frontBeam = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.28, 0.26),
    materials.darkBeam
  );
  frontBeam.position.set(0, 3.58, 2.42);
  hall.add(frontBeam);

  for (const bx of [-1.85, 1.85]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.16), materials.gildedBronze);
    bracket.position.set(bx, 3.36, 2.42);
    hall.add(bracket);
  }

  const hallPlaque = createFramedPlaqueMesh(THREE, {
    width: 1.84,
    height: 0.58,
    depth: 0.08,
    plaqueMat: materials.getPlaqueMaterial('世泽堂', { style: 'lacquer' }),
    frameMat: materials.darkBeam,
    trimMat: materials.gildedBronze,
  });
  hallPlaque.position.set(0, 3.36, 2.60);
  hallPlaque.rotation.x = 0.08;
  hall.add(hallPlaque);

  // Flanking Crimson-and-Gold Ancestral Pillar Couplets (`世德源流远 · 泽恩木本长`)
  const hallRightCouplet = createFramedPlaqueMesh(THREE, {
    width: 0.28,
    height: 1.95,
    depth: 0.05,
    plaqueMat: materials.getPlaqueMaterial('世德源流远', { style: 'couplet', vertical: true }),
    frameMat: materials.darkBeam,
    trimMat: materials.gildedBronze,
  });
  hallRightCouplet.position.set(1.85, 2.02, 0.66);
  const hallLeftCouplet = createFramedPlaqueMesh(THREE, {
    width: 0.28,
    height: 1.95,
    depth: 0.05,
    plaqueMat: materials.getPlaqueMaterial('泽恩木本长', { style: 'couplet', vertical: true }),
    frameMat: materials.darkBeam,
    trimMat: materials.gildedBronze,
  });
  hallLeftCouplet.position.set(-1.85, 2.02, 0.66);
  hall.add(hallRightCouplet, hallLeftCouplet);

  // Interior Ancestral Altar Table, Spirit Tablets & Red Candles (`祖堂神龛牌位与红烛供案`)
  const shrineBack = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.45, 0.45),
    materials.crimsonPillar
  );
  shrineBack.position.set(0, 0.54 + 1.22, -2.18);
  const shrineCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(3.45, 0.22, 0.62),
    materials.gildedBronze
  );
  shrineCanopy.position.set(0, 0.54 + 2.48, -2.14);
  const altarTable = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.92, 0.95),
    materials.darkBeam
  );
  altarTable.position.set(0, 0.54 + 0.46, -1.35);
  const gildedCenserSmall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 0.22, 12),
    materials.gildedBronze
  );
  gildedCenserSmall.position.set(0, 0.54 + 1.03, -1.32);
  hall.add(shrineBack, shrineCanopy, altarTable, gildedCenserSmall);

  // Stepped Ancestral Spirit Tablets (`列祖列宗牌位`) & Red Altar Candlesticks (`红烛`)
  for (let tx = -2; tx <= 2; tx++) {
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.48, 0.08),
      tx === 0 ? materials.gildedBronze : materials.darkBeam
    );
    tablet.position.set(tx * 0.44, 0.54 + 1.52, -1.88);
    hall.add(tablet);
  }
  for (const cx of [-0.88, 0.88]) {
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.09, 0.24, 8),
      materials.gildedBronze
    );
    stand.position.set(cx, 0.54 + 1.04, -1.28);
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8),
      materials.lanternGlow
    );
    candle.position.set(cx, 0.54 + 1.28, -1.28);
    hall.add(stand, candle);
  }

  // Dual-Pitched Curved Roof with Iconic Minnan Swallowtail Ridge (`闽南双翘燕尾脊与剪瓷雕屋顶`)
  // Roof width `8.40m` (`±4.20m`), depth `6.90m` (`z ∈ [-3.53, +3.37]`)
  const roofW = 8.40;
  const halfSpanZ = 3.45;
  const eaveY = 3.66;
  const ridgeY = 5.38;
  const roofCenterZ = -0.08;

  for (const dirZ of [-1, 1]) {
    const slopeLen = Math.hypot(halfSpanZ, ridgeY - eaveY);
    const slopeAngle = Math.atan2(ridgeY - eaveY, halfSpanZ);
    const slopeSlab = new THREE.Mesh(
      new THREE.BoxGeometry(roofW, 0.22, slopeLen + 0.16),
      materials.hallRoofTile
    );
    slopeSlab.position.set(0, (eaveY + ridgeY) * 0.5, roofCenterZ + dirZ * halfSpanZ * 0.5);
    slopeSlab.rotation.x = dirZ * slopeAngle;
    slopeSlab.castShadow = true;
    slopeSlab.receiveShadow = true;
    hall.add(slopeSlab);

    // 2 Carved Gable Verge Ribs (`垂脊翘角`) on each slope
    for (const gx of [-4.08, 4.08]) {
      const vergeRib = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.18, slopeLen + 0.24),
        materials.swallowtailTrim
      );
      vergeRib.position.set(gx, (eaveY + ridgeY) * 0.5 + 0.12, roofCenterZ + dirZ * halfSpanZ * 0.5);
      vergeRib.rotation.x = dirZ * slopeAngle;
      const eaveCurl = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.42, 6),
        materials.swallowtailTrim
      );
      eaveCurl.position.set(gx, eaveY + 0.24, roofCenterZ + dirZ * (halfSpanZ + 0.12));
      eaveCurl.rotation.x = -dirZ * 0.48;
      hall.add(vergeRib, eaveCurl);
    }
  }

  // Curved Swallowtail Main Ridge (`双翘燕尾正脊` via ExtrudeGeometry + Minnan Porcelain-Inlay Band!)
  const ridgeShape = new THREE.Shape();
  ridgeShape.moveTo(-4.35, 0.12);
  ridgeShape.quadraticCurveTo(-2.2, -0.06, 0, -0.08);
  ridgeShape.quadraticCurveTo(2.2, -0.06, 4.35, 0.12);
  ridgeShape.lineTo(4.78, 0.88);
  ridgeShape.lineTo(4.42, 0.72);
  ridgeShape.lineTo(4.52, 0.44);
  ridgeShape.quadraticCurveTo(2.1, 0.16, 0, 0.16);
  ridgeShape.quadraticCurveTo(-2.1, 0.16, -4.52, 0.44);
  ridgeShape.lineTo(-4.42, 0.72);
  ridgeShape.lineTo(-4.78, 0.88);
  ridgeShape.closePath();

  const swallowGeo = new THREE.ExtrudeGeometry(ridgeShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  swallowGeo.translate(0, ridgeY, roofCenterZ - 0.12);
  const swallowMesh = new THREE.Mesh(swallowGeo, materials.swallowtailTrim);
  swallowMesh.castShadow = true;

  // Minnan Emerald-Teal Cut-Porcelain Inlay Fretwork Band (`剪瓷雕翠青脊饰`)
  const porcelainBand = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.14, 0.28),
    materials.porcelainRidge
  );
  porcelainBand.position.set(0, ridgeY + 0.09, roofCenterZ);
  hall.add(swallowMesh, porcelainBand);

  // Central Gilded Gourd Finial (`正脊中央鎏金宝葫芦`)
  const gourdBot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), materials.gildedBronze);
  gourdBot.position.set(0, ridgeY + 0.34, roofCenterZ);
  const gourdTop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), materials.gildedBronze);
  gourdTop.position.set(0, ridgeY + 0.56, roofCenterZ);
  const gourdTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 8), materials.gildedBronze);
  gourdTip.position.set(0, ridgeY + 0.72, roofCenterZ);
  hall.add(gourdBot, gourdTop, gourdTip);

  // Pair of Festive Hall Portico Lanterns
  const lanternProto = buildLanternPrototype(THREE, materials);
  for (const lx of [-2.45, 2.45]) {
    const hl = lanternProto.clone();
    hl.position.set(lx, 3.55, 2.65);
    hl.userData.phase = lx;
    hall.add(hl);
    if (animatedRefs) animatedRefs.lanterns.push(hl);
  }

  group.add(hall);

  // -------------------------------------------------------------------------
  // Courtyard Bronze Tripod Incense Burner (`天井青铜三足双耳香炉` + Rising Incense Wisps)
  // -------------------------------------------------------------------------
  const censerGroup = new THREE.Group();
  censerGroup.position.set(0, 0.18, 4.15);
  const censerPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.82, 0.16, 16),
    materials.carvedGranite
  );
  censerPad.position.y = 0.08;
  const censerBelly = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.36, 0.58, 16),
    materials.agedBronze
  );
  censerBelly.position.y = 0.68;
  censerBelly.castShadow = true;
  const censerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.05, 8, 18),
    materials.gildedBronze
  );
  censerRim.rotation.x = Math.PI * 0.5;
  censerRim.position.y = 0.96;
  censerGroup.add(censerPad, censerBelly, censerRim);

  for (let leg = 0; leg < 3; leg++) {
    const a = (leg / 3) * Math.PI * 2;
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.055, 0.42, 8),
      materials.agedBronze
    );
    foot.position.set(Math.sin(a) * 0.32, 0.34, Math.cos(a) * 0.32);
    censerGroup.add(foot);
  }
  for (const ex of [-0.54, 0.54]) {
    const ear = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.34, 0.22),
      materials.agedBronze
    );
    ear.position.set(ex, 1.06, 0);
    censerGroup.add(ear);
  }

  // Animated rising incense wisps (`袅袅香烟`)
  for (let w = 0; w < 5; w++) {
    const wisp = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.65),
      materials.incenseWisp
    );
    wisp.position.set(0, 1.2 + w * 0.45, 0);
    wisp.userData.idx = w;
    censerGroup.add(wisp);
    if (animatedRefs) animatedRefs.incenseWisps.push(wisp);
  }
  group.add(censerGroup);

  // -------------------------------------------------------------------------
  // Sun & Moon Twin Wells (`日月双井 / 阴阳古井` at `(±4.95, 0.18, +3.75)`, `r = 6.21m < 9.25m`)
  // -------------------------------------------------------------------------
  for (const [wx, isSun] of [
    [4.95, true],
    [-4.95, false],
  ]) {
    const well = new THREE.Group();
    well.position.set(wx, 0.18, 3.75);

    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.24, 0.10, isSun ? 24 : 8),
      materials.carvedGranite
    );
    apron.position.y = 0.05;

    const ringGeo = createSolidArcWallGeo(THREE, {
      rInBot: 0.56,
      rOutBot: 0.82,
      rInTop: 0.56,
      rOutTop: 0.78,
      yBot: 0.08,
      yTop: 0.68,
      thetaStart: 0,
      thetaEnd: Math.PI * 2,
      segs: isSun ? 24 : 8,
      capEnds: false,
    });
    const wellCurb = new THREE.Mesh(ringGeo, materials.bluestone);
    wellCurb.castShadow = true;

    const lipCollar = new THREE.Mesh(
      createSolidArcWallGeo(THREE, {
        rInBot: 0.54,
        rOutBot: 0.82,
        rInTop: 0.55,
        rOutTop: 0.81,
        yBot: 0.68,
        yTop: 0.76,
        thetaStart: 0,
        thetaEnd: Math.PI * 2,
        segs: isSun ? 24 : 8,
        capEnds: false,
      }),
      materials.carvedGranite
    );

    const waterDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 20),
      materials.wellWater
    );
    waterDisc.rotation.x = -Math.PI * 0.5;
    waterDisc.position.y = 0.38;

    well.add(apron, wellCurb, lipCollar, waterDisc);

    // Traditional Wooden Well Windlass & Fir Bucket (`汲水木轱辘架与木水桶`) on the Sun Well
    if (isSun) {
      for (const px of [-0.74, 0.74]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.065, 1.45, 8),
          materials.darkBeam
        );
        post.position.set(px, 0.82, 0);
        well.add(post);
      }
      const roller = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 1.62, 10),
        materials.firTimber
      );
      roller.rotation.z = Math.PI * 0.5;
      roller.position.set(0, 1.44, 0);
      const bucket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.13, 0.28, 10),
        materials.firTimber
      );
      bucket.position.set(0.96, 0.24, 0.35);
      well.add(roller, bucket);
    }

    group.add(well);
  }

  return group;
}

// ============================================================================
// 7. Stage 7 — Companion Square Tulou (`世泽方楼`), Stone Arch Bridge & Waterwheel
// ============================================================================

function createSquareRingRoofGeo(THREE, { rOut, yOut, rRidge, yRidge, rIn, yIn, thickness = 0.24 }) {
  const positions = [];
  const uvs = [];
  const indices = [];

  // 4 square corners in counter-clockwise order (`+Z+X`, `+Z-X`? Wait: match `(sin k, cos k)`!)
  // Let's use exact 4 corners `c(r)`: `[+r, +r], [+r, -r], [-r, -r], [-r, +r]`?
  // Check `(p1-p0) x (p3-p0)` for `[ -r, +r ] -> [ +r, +r ]` (+X along +Z south wall):
  // `p0 = (-rOut, yOut, +rOut)`, `p1 = (+rOut, yOut, +rOut)` (`p1-p0 = +2r X`).
  // `p3 = (-rRidge, yRidge, +rRidge)` (`p3-p0 = (+dX, +dY, -dZ)`).
  // `(+X) × (+dX, +dY, -dZ) = (0, +dZ, +dY)` -> points `+Y` (up) and `+Z` (outward)! Exact!
  const dirs = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];

  for (let side = 0; side < 4; side++) {
    const d0 = dirs[side];
    const d1 = dirs[(side + 1) % 4];

    const out0 = [d0[0] * rOut, yOut, d0[1] * rOut];
    const out1 = [d1[0] * rOut, yOut, d1[1] * rOut];
    const rdg0 = [d0[0] * rRidge, yRidge, d0[1] * rRidge];
    const rdg1 = [d1[0] * rRidge, yRidge, d1[1] * rRidge];
    const in0 = [d0[0] * rIn, yIn, d0[1] * rIn];
    const in1 = [d1[0] * rIn, yIn, d1[1] * rIn];

    // Outer slope (+Y/+outward)
    pushQuad(positions, uvs, indices, out0, out1, rdg1, rdg0, 0, 1, 0, 0.5);
    // Inner slope (+Y/+inward)
    pushQuad(positions, uvs, indices, rdg0, rdg1, in1, in0, 0, 1, 0.5, 1);

    // Solid underside soffit (-Y)
    const out0B = [out0[0], out0[1] - thickness, out0[2]];
    const out1B = [out1[0], out1[1] - thickness, out1[2]];
    const rdg0B = [rdg0[0], rdg0[1] - thickness, rdg0[2]];
    const rdg1B = [rdg1[0], rdg1[1] - thickness, rdg1[2]];
    const in0B = [in0[0], in0[1] - thickness, in0[2]];
    const in1B = [in1[0], in1[1] - thickness, in1[2]];

    pushQuad(positions, uvs, indices, rdg0B, rdg1B, out1B, out0B, 0, 1, 0.5, 0);
    pushQuad(positions, uvs, indices, in0B, in1B, rdg1B, rdg0B, 0, 1, 1, 0.5);

    // Outer & inner drip fascias
    pushQuad(positions, uvs, indices, out0B, out1B, out1, out0, 0, 1, 0, 0.08);
    pushQuad(positions, uvs, indices, in1B, in0B, in0, in1, 0, 1, 0, 0.08);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildClusterVillageAndWaterworks(THREE, materials, animatedRefs) {
  const group = new THREE.Group();
  group.name = 'clusterVillageAndWaterworks';

  // -------------------------------------------------------------------------
  // 1. Companion Square Tulou (`世泽方楼 · 天圆地方并峙`, 3-story square fortress)
  // -------------------------------------------------------------------------
  const sq = new THREE.Group();
  sq.position.set(SQUARE_TULOU_POS.x, SQUARE_TULOU_POS.y, SQUARE_TULOU_POS.z);

  // Cobblestone square apron
  const sqPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(31.5, 0.14, 31.5),
    materials.alleyCobble
  );
  sqPlaza.position.y = 0.02;
  sqPlaza.receiveShadow = true;
  sq.add(sqPlaza);

  // Square central open courtyard pavement (`方形鹅卵石天井`)
  const sqCourt = new THREE.Mesh(
    new THREE.BoxGeometry(15.2, 0.16, 15.2),
    materials.radialCourt
  );
  sqCourt.position.y = 0.08;
  sqCourt.receiveShadow = true;
  sq.add(sqCourt);

  // 4-sided river-boulder foundation & rammed-earth walls (zero corner Z-fighting & flush roof soffit!)
  const halfOut = 12.4;
  const wallT = 1.85;
  const wallH = 9.58; // `plinthH (1.35) + wallH (9.58) = 10.93m`, right inside `[10.84, 11.10]` roof soffit!
  const plinthH = 1.35;
  const sqInnerWallR = halfOut - wallT; // 10.55m

  // North & South span full width (`±12.4m`); West & East span strictly between `±10.55m` on both plinth & wall!
  const wallSides = [
    { x: 0, z: -halfOut + wallT * 0.5, w: halfOut * 2, d: wallT, bw: halfOut * 2 + 0.36, bd: wallT + 0.18 }, // North
    { x: 0, z: halfOut - wallT * 0.5, w: halfOut * 2, d: wallT, bw: halfOut * 2 + 0.36, bd: wallT + 0.18 },  // South
    { x: -halfOut + wallT * 0.5, z: 0, w: wallT, d: sqInnerWallR * 2, bw: wallT + 0.18, bd: (sqInnerWallR - 0.10) * 2 }, // West
  ];
  for (const ws of wallSides) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(ws.bw, plinthH + 1.4, ws.bd),
      materials.riverCobble
    );
    base.position.set(ws.x, (plinthH - 1.4) * 0.5, ws.z);
    base.castShadow = true;
    base.receiveShadow = true;

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(ws.w, wallH, ws.d),
      materials.rammedEarth
    );
    wall.position.set(ws.x, plinthH + wallH * 0.5, ws.z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    sq.add(base, wall);
  }

  // East wall (`+X`, facing Chengqilou!) split cleanly around `z ∈ [-1.95, +1.95]` for a walkable Bluestone Arch Gate!
  const gateHalfZ = 1.95;
  const segLen = sqInnerWallR - gateHalfZ;
  for (const sz of [-(gateHalfZ + segLen * 0.5), gateHalfZ + segLen * 0.5]) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(wallT + 0.18, plinthH + 1.4, segLen - 0.08),
      materials.riverCobble
    );
    base.position.set(halfOut - wallT * 0.5, (plinthH - 1.4) * 0.5, sz);
    const lowWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, 3.62, segLen),
      materials.rammedEarth
    );
    lowWall.position.set(halfOut - wallT * 0.5, plinthH + 1.81, sz);
    lowWall.castShadow = true;
    lowWall.receiveShadow = true;
    sq.add(base, lowWall);
  }
  const eastUpperWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallT, wallH - 3.62, sqInnerWallR * 2),
    materials.rammedEarth
  );
  eastUpperWall.position.set(halfOut - wallT * 0.5, plinthH + 3.62 + (wallH - 3.62) * 0.5, 0);
  eastUpperWall.castShadow = true;
  eastUpperWall.receiveShadow = true;
  sq.add(eastUpperWall);

  // Authentic Walkable Carved Bluestone Arched East Portal (`世泽方楼青石拱门` + Gate Hood + Framed Plaque)
  const sqPortalShape = new THREE.Shape();
  sqPortalShape.moveTo(-1.98, -0.15);
  sqPortalShape.lineTo(1.98, -0.15);
  sqPortalShape.lineTo(1.98, 4.98);
  sqPortalShape.lineTo(-1.98, 4.98);
  sqPortalShape.closePath();

  const sqArchHole = new THREE.Path();
  sqArchHole.moveTo(-1.25, -0.15);
  sqArchHole.lineTo(-1.25, 2.45);
  sqArchHole.absarc(0, 2.45, 1.25, Math.PI, 0, true);
  sqArchHole.lineTo(1.25, -0.15);
  sqArchHole.closePath();
  sqPortalShape.holes.push(sqArchHole);

  const sqPortalGeo = new THREE.ExtrudeGeometry(sqPortalShape, {
    depth: 2.18,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 20,
  });
  sqPortalGeo.rotateY(Math.PI * 0.5);
  sqPortalGeo.translate(halfOut - wallT - 0.05, 0, 0);
  const sqPortalMesh = new THREE.Mesh(sqPortalGeo, materials.bluestone);
  sqPortalMesh.castShadow = true;
  sqPortalMesh.receiveShadow = true;
  sq.add(sqPortalMesh);

  // Square Gate Threshold, Drum-Stones, Grey-Tile Gate Hood & `+X`-Facing Framed `"世泽楼"` Plaque
  const sqStep = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.20, 4.4), materials.carvedGranite);
  sqStep.position.set(halfOut - 0.65, 0.10, 0);
  const sqHood = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 4.45), materials.hallRoofTile);
  sqHood.position.set(halfOut + 0.25, 5.18, 0);
  sqHood.rotation.z = -0.28;
  sq.add(sqStep, sqHood);

  for (const dz of [-1.56, 1.56]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.30, 16), materials.carvedGranite);
    drum.rotation.x = Math.PI * 0.5;
    drum.position.set(halfOut + 0.42, 0.54, dz);
    sq.add(drum);
  }

  const sqPlaque = createFramedPlaqueMesh(THREE, {
    width: 1.92,
    height: 0.58,
    depth: 0.09,
    plaqueMat: materials.getPlaqueMaterial('世泽楼', { style: 'stone' }),
    frameMat: materials.carvedGranite,
  });
  sqPlaque.rotation.y = Math.PI * 0.5;
  sqPlaque.position.set(halfOut + 0.24, 4.38, 0);
  sq.add(sqPlaque);

  // Recessed half-open iron-plated doors inside Square Tulou East Gate
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.15, 1.18), materials.ironGate);
    leaf.position.set(halfOut - 0.95, 1.72, side * 0.85);
    leaf.rotation.y = -side * 0.72;
    sq.add(leaf);
  }

  // 3rd-Floor Exterior Carved Stone Windows around Square Tulou (`方楼三层外墙防卫石窗`)
  for (let w = -2; w <= 2; w++) {
    const offset = w * 4.2;
    for (const [wx, wz, rotY] of [
      [offset, -halfOut - 0.02, Math.PI],
      [offset, halfOut + 0.02, 0],
      [-halfOut - 0.02, offset, -Math.PI * 0.5],
      [halfOut + 0.02, offset, Math.PI * 0.5],
    ]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.84, 0.18), materials.carvedGranite);
      win.position.set(wx, 8.65, wz);
      win.rotation.y = rotY;
      sq.add(win);
    }
  }

  // 3-Story Square Inner Timber Verandas, Room Partitions & Balustrades (`方楼三层走马通廊与木隔扇`)
  const sqCorrR = 7.35;
  const sqPartR = 8.95;
  for (let tier = 0; tier <= 2; tier++) {
    const fy = 0.22 + tier * 3.16;
    if (tier >= 1) {
      const deckW = sqInnerWallR - sqCorrR;
      const midR = (sqInnerWallR + sqCorrR) * 0.5;
      for (const [dx, dz, bw, bd] of [
        [0, -midR, sqInnerWallR * 2, deckW],
        [0, midR, sqInnerWallR * 2, deckW],
        [-midR, 0, deckW, sqCorrR * 2],
        [midR, 0, deckW, sqCorrR * 2],
      ]) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.18, bd), materials.corridorFloor);
        slab.position.set(dx, fy, dz);
        sq.add(slab);
      }
      // Square inner balustrade + dark handrail cap around `±sqCorrR`
      for (const [rx, rz, rw, rd] of [
        [0, -sqCorrR, sqCorrR * 2, 0.12],
        [0, sqCorrR, sqCorrR * 2, 0.12],
        [-sqCorrR, 0, 0.12, sqCorrR * 2],
        [sqCorrR, 0, 0.12, sqCorrR * 2],
      ]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.78, rd), materials.carvedRail);
        rail.position.set(rx, fy + 0.44, rz);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.04, 0.09, rd + 0.04), materials.darkBeam);
        cap.position.set(rx, fy + 0.86, rz);
        sq.add(rail, cap);
      }
    }
    // Square inner wooden room facade (`方楼内院木隔扇门窗`, leaving East foyer open on ground floor)
    for (const [px, pz, pw, pd, isEast] of [
      [0, -sqPartR, sqPartR * 2, 0.16, false],
      [0, sqPartR, sqPartR * 2, 0.16, false],
      [-sqPartR, 0, 0.16, sqPartR * 2, false],
      [sqPartR, 0, 0.16, sqPartR * 2, true],
    ]) {
      if (isEast && tier === 0) continue;
      const pWall = new THREE.Mesh(new THREE.BoxGeometry(pw, 3.12, pd), materials.innerPartition);
      pWall.position.set(px, fy + 1.56, pz);
      sq.add(pWall);
    }
  }

  // 16 Square Inner Veranda Fir Columns + Top Square Eave Purlin Ring (`方楼檐檩圈`)
  for (let ix = -3; ix <= 3; ix += 2) {
    const posCoord = (ix / 3) * sqCorrR;
    for (const [cx, cz] of [
      [posCoord, -sqCorrR],
      [posCoord, sqCorrR],
      [-sqCorrR, posCoord],
      [sqCorrR, posCoord],
    ]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 9.75, 8),
        materials.firTimber
      );
      col.position.set(cx, 5.02, cz);
      sq.add(col);
    }
  }
  for (const [bx, bz, bw, bd] of [
    [0, -sqCorrR, sqCorrR * 2 + 0.3, 0.24],
    [0, sqCorrR, sqCorrR * 2 + 0.3, 0.24],
    [-sqCorrR, 0, 0.24, sqCorrR * 2 + 0.3],
    [sqCorrR, 0, 0.24, sqCorrR * 2 + 0.3],
  ]) {
    const eaveBeam = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.24, bd), materials.darkBeam);
    eaveBeam.position.set(bx, 9.95, bz);
    sq.add(eaveBeam);
  }

  // Compact Central Ancestral Hall Pavilion inside Square Tulou Courtyard (`世泽方楼中厅`, facing `+X` East Gate)
  const sqHall = new THREE.Group();
  sqHall.position.set(-1.35, 0.16, 0);
  const sqHallPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 5.2), materials.carvedGranite);
  sqHallPlinth.position.y = 0.18;
  const sqHallWalls = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.65, 4.6), materials.whitewashedWall);
  sqHallWalls.position.set(-0.2, 0.36 + 1.325, 0);
  for (const dirX of [-1, 1]) {
    const rSlab = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 5.8), materials.hallRoofTile);
    rSlab.position.set(dirX * 1.15, 3.45, 0);
    rSlab.rotation.z = -dirX * 0.42;
    sqHall.add(rSlab);
  }
  const sqHallRidge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 6.0), materials.swallowtailTrim);
  sqHallRidge.position.set(0, 3.98, 0);
  sqHall.add(sqHallPlinth, sqHallWalls, sqHallRidge);
  sq.add(sqHall);

  // 4-Sided Square-Ring Double-Pitched Grey-Tile Roof (`方楼四坡青瓦大屋顶`)
  const sqRoof = new THREE.Mesh(
    createSquareRingRoofGeo(THREE, {
      rOut: 14.05,
      yOut: 9.85,
      rRidge: 10.35,
      yRidge: 12.65,
      rIn: 6.45,
      yIn: 9.65,
      thickness: 0.26,
    }),
    materials.outerRoofTile
  );
  sqRoof.castShadow = true;
  sqRoof.receiveShadow = true;
  sq.add(sqRoof);

  // Raised square main ridge & 8 diagonal corner hip/valley ridges (`四角戗脊与内斜沟脊`)
  for (const [rx, rz, rw, rd] of [
    [0, -10.35, 20.85, 0.34],
    [0, 10.35, 20.85, 0.34],
    [-10.35, 0, 0.34, 20.85],
    [10.35, 0, 0.34, 20.85],
  ]) {
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.32, rd), materials.ridgeBrick);
    rBar.position.set(rx, 12.74, rz);
    sq.add(rBar);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const yaw = Math.atan2(sx, sz);
      const outerHipLen = Math.hypot((14.05 - 10.35) * Math.SQRT2, 12.65 - 9.85);
      const outerHip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, outerHipLen), materials.ridgeBrick);
      outerHip.rotation.order = 'YXZ';
      outerHip.position.set(sx * 12.20, 11.32, sz * 12.20);
      outerHip.rotation.set(Math.atan2(12.65 - 9.85, (14.05 - 10.35) * Math.SQRT2), yaw, 0);
      sq.add(outerHip);
    }
  }

  group.add(sq);

  // -------------------------------------------------------------------------
  // 2. Single-Arch Bluestone Stream Bridge (`金丰溪单孔青石石拱桥` at `x = 12`)
  // -------------------------------------------------------------------------
  const bridgeX = 12.0;
  const bridgeZ = streamCenterZ(bridgeX);
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(bridgeX, 0, bridgeZ);

  // Extrude authentic single-arch stone bridge profile along X (`width = 4.5m`)
  // Spans `zLocal ∈ [-8.8, +8.8]`, ends at `y = 8.18m` flush on our `8.12m` graded riverbanks!
  const bShape = new THREE.Shape();
  bShape.moveTo(-8.8, 5.1);
  bShape.lineTo(-3.8, 5.1);
  bShape.absarc(0, 5.35, 3.8, Math.PI, 0, true);
  bShape.lineTo(8.8, 5.1);
  bShape.lineTo(8.8, 8.18);
  bShape.lineTo(3.2, 9.65);
  bShape.lineTo(-3.2, 9.65);
  bShape.lineTo(-8.8, 8.18);
  bShape.closePath();

  const bWidth = 4.5;
  const bGeo = new THREE.ExtrudeGeometry(bShape, {
    depth: bWidth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 24,
  });
  bGeo.rotateY(Math.PI * 0.5);
  bGeo.translate(-bWidth * 0.5, 0, 0);
  const bridgeBody = new THREE.Mesh(bGeo, materials.bluestone);
  bridgeBody.castShadow = true;
  bridgeBody.receiveShadow = true;
  bridgeGroup.add(bridgeBody);

  // Projecting Carved Arch Voussoir Ring (`拱券雕花眉石`) & Relief Keystone on both East/West Spandrels
  const bTrimShape = new THREE.Shape();
  bTrimShape.absarc(0, 5.35, 4.12, 0, Math.PI, false);
  bTrimShape.absarc(0, 5.35, 3.80, Math.PI, 0, true);
  bTrimShape.closePath();
  const bTrimGeo = new THREE.ExtrudeGeometry(bTrimShape, { depth: bWidth + 0.22, bevelEnabled: false, curveSegments: 24 });
  bTrimGeo.rotateY(Math.PI * 0.5);
  bTrimGeo.translate(-(bWidth + 0.22) * 0.5, 0, 0);
  bridgeGroup.add(new THREE.Mesh(bTrimGeo, materials.carvedGranite));

  for (const sx of [-bWidth * 0.5 - 0.08, bWidth * 0.5 + 0.08]) {
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.36), materials.carvedGranite);
    key.position.set(sx, 9.32, 0);
    bridgeGroup.add(key);
  }

  // Stepped Bluestone Approach Treads (`南北桥坡十二级青石踏步`) & Crown Paving Slab
  const crownDeck = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.10, 6.4), materials.carvedGranite);
  crownDeck.position.set(0, 9.70, 0);
  crownDeck.receiveShadow = true;
  bridgeGroup.add(crownDeck);

  for (const dirZ of [-1, 1]) {
    const stepCount = 10;
    for (let s = 0; s < stepCount; s++) {
      const f = (s + 0.5) / stepCount;
      const sz = dirZ * (3.2 + f * 5.6);
      const sy = 9.65 - f * (9.65 - 8.18);
      const tread = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.14, 0.62), materials.carvedGranite);
      tread.position.set(0, sy + 0.04, sz);
      tread.receiveShadow = true;
      bridgeGroup.add(tread);
    }
  }

  // Stepped stone parapets & carved lotus-post望柱 on both flanks (`x = ±2.08m`)
  for (const px of [-2.08, 2.08]) {
    const centerRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.78, 6.4),
      materials.carvedGranite
    );
    centerRail.position.set(px, 10.04, 0);
    bridgeGroup.add(centerRail);

    for (const dirZ of [-1, 1]) {
      const rampRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.76, 5.8),
        materials.carvedGranite
      );
      rampRail.position.set(px, 9.30, dirZ * 6.0);
      rampRail.rotation.x = dirZ * Math.atan2(1.47, 5.6);
      bridgeGroup.add(rampRail);
    }

    for (const [pz, py] of [
      [-8.6, 8.68],
      [-3.2, 10.18],
      [0, 10.22],
      [3.2, 10.18],
      [8.6, 8.68],
    ]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 1.08, 0.36),
        materials.carvedGranite
      );
      post.position.set(px, py, pz);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 10, 8),
        materials.carvedGranite
      );
      cap.position.set(px, py + 0.62, pz);
      bridgeGroup.add(post, cap);
    }
  }
  group.add(bridgeGroup);

  // Stepping cobblestone path stones connecting Chengqilou south plaza (`z = 36`) across the bridge to south bank
  for (let s = 0; s <= 12; s++) {
    const f = s / 12;
    const sx = 12.0 * smoothstep(0, 1, f);
    const sz = 36.5 + (bridgeZ - 9.2 - 36.5) * f;
    const sy = tulouHeightAt(sx, sz);
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.75, 0.14, 12),
      materials.alleyCobble
    );
    slab.position.set(sx, sy + 0.03, sz);
    slab.receiveShadow = true;
    group.add(slab);
  }
  for (let s = 0; s <= 5; s++) {
    const f = s / 5;
    const sx = 12.0 + f * 4.5;
    const sz = bridgeZ + 9.4 + f * 9.5;
    const sy = tulouHeightAt(sx, sz);
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.65, 0.14, 12),
      materials.alleyCobble
    );
    slab.position.set(sx, sy + 0.03, sz);
    slab.receiveShadow = true;
    group.add(slab);
  }

  // Stepping cobblestone lane connecting Chengqilou west plaza (`(-35, -6)`) to Shizelou East Gate (`(-44, -14)`)
  for (let s = 0; s <= 7; s++) {
    const f = s / 7;
    const sx = -35.0 + (-43.2 - -35.0) * f;
    const sz = -6.0 + (-14.0 - -6.0) * f;
    const sy = tulouHeightAt(sx, sz);
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.65, 0.14, 12),
      materials.alleyCobble
    );
    slab.position.set(sx, sy + 0.03, sz);
    slab.receiveShadow = true;
    group.add(slab);
  }

  // -------------------------------------------------------------------------
  // 3. Animated Hakka Bamboo & Fir Stream Waterwheel (`古法竹木筒车` at `x = -18`)
  // -------------------------------------------------------------------------
  const wwX = -18.0;
  const wwZ = streamCenterZ(wwX) - 1.65;
  const wwGroup = new THREE.Group();
  wwGroup.position.set(wwX, STREAM_WATER_Y, wwZ);

  // Diagonal River-Boulder Diversion Weir (`拦水导流石陂`) guiding current into the waterwheel paddles
  for (let b = 0; b < 9; b++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 1), materials.riverCobble);
    rock.position.set(-2.6 + b * 0.72, -0.35, 1.6 + b * 0.34);
    rock.scale.set(1.25, 0.72, 1.05);
    rock.rotation.y = b * 0.8;
    wwGroup.add(rock);
  }

  // Masonry & timber A-frame pier rooted `-1.6m` into riverbed (`y = -1.6..+2.9m`)
  for (const dz of [-0.95, 0.95]) {
    const pierStone = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.9, 0.65),
      materials.riverCobble
    );
    pierStone.position.set(0, -0.65, dz);
    wwGroup.add(pierStone);

    for (const sideX of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.16, 3.45, 8),
        materials.darkBeam
      );
      leg.position.set(sideX * 0.68, 1.55, dz);
      leg.rotation.z = sideX * 0.22;
      wwGroup.add(leg);
    }
    const crossTie = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.14), materials.firTimber);
    crossTie.position.set(0, 1.65, dz);
    wwGroup.add(crossTie);
  }

  // Horizontal wooden axle (`木轴`)
  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.35, 12),
    materials.darkBeam
  );
  axle.rotation.x = Math.PI * 0.5;
  axle.position.y = 2.95;
  wwGroup.add(axle);

  // Rotating Bamboo-Wood Waterwheel Rotor (`radius = 3.45m`, bottom dips `0.5m` into stream!)
  const rotor = new THREE.Group();
  rotor.position.y = 2.95;
  const wheelR = 3.45;
  const spokeCount = 16;

  for (const rz of [-0.52, 0.52]) {
    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(wheelR, 0.09, 8, 36),
      materials.firTimber
    );
    outerRim.position.z = rz;
    const midRim = new THREE.Mesh(
      new THREE.TorusGeometry(wheelR * 0.68, 0.065, 6, 32),
      materials.firTimber
    );
    midRim.position.z = rz;
    rotor.add(outerRim, midRim);

    for (let s = 0; s < spokeCount; s++) {
      const ang = (s / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, wheelR * 2, 6),
        materials.firTimber
      );
      spoke.position.z = rz;
      spoke.rotation.z = ang;
      if (s < spokeCount / 2) rotor.add(spoke);
    }
  }

  // 16 woven paddles + tilted bamboo water-lifting tubes (`竹筒提水`)
  for (let s = 0; s < spokeCount; s++) {
    const ang = (s / spokeCount) * Math.PI * 2;
    const paddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.06, 0.98),
      materials.bambooTray
    );
    paddle.position.set(Math.cos(ang) * (wheelR - 0.18), Math.sin(ang) * (wheelR - 0.18), 0);
    paddle.rotation.z = ang;

    const bambooTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.96, 8),
      materials.bambooCulm
    );
    bambooTube.position.set(Math.cos(ang) * (wheelR - 0.05), Math.sin(ang) * (wheelR - 0.05), 0.12);
    bambooTube.rotation.set(Math.PI * 0.42, 0, ang + 0.35);
    rotor.add(paddle, bambooTube);
  }
  wwGroup.add(rotor);
  if (animatedRefs) animatedRefs.waterwheels.push(rotor);

  // Wooden Water-Receiving Splash Hopper (`接水木斗`) & Elevated Timber Irrigation Trough (`高架引水木渡槽`)
  const catchHopper = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.44, 1.15),
    materials.darkBeam
  );
  catchHopper.position.set(0.48, 5.82, -0.58);
  const trough = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.36, 6.8),
    materials.firTimber
  );
  trough.position.set(0.48, 5.72, -4.15);
  trough.rotation.x = 0.04;
  wwGroup.add(catchHopper, trough);

  for (const tz of [-0.6, -3.6, -6.8]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 5.65, 8),
      materials.darkBeam
    );
    post.position.set(0.48, 2.92, tz);
    wwGroup.add(post);
  }

  group.add(wwGroup);

  return group;
}

// ============================================================================
// 8. Stage 8 — Hakka Autumn Harvest Drying (`晒秋`), Gate Lanterns & Mountain Mist
// ============================================================================

export function buildFinaleAtmosphere(THREE, materials, animatedRefs) {
  const group = new THREE.Group();
  group.name = 'finaleAtmosphere';

  // Ceremonial Large Red Silk Lanterns flanking Chengqilou Main Bluestone Gate (`大门大红宫灯`)
  const lanternProto = buildLanternPrototype(THREE, materials);
  for (const gx of [-2.18, 2.18]) {
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.65),
      materials.darkBeam
    );
    bracket.position.set(gx, TULOU_BASE_Y + 4.15, 32.25);
    group.add(bracket);

    const bigLantern = lanternProto.clone();
    bigLantern.scale.setScalar(1.45);
    bigLantern.position.set(gx, TULOU_BASE_Y + 4.10, 32.52);
    bigLantern.userData.phase = gx * 1.5;
    group.add(bigLantern);
    if (animatedRefs) animatedRefs.lanterns.push(bigLantern);
  }

  // Hakka Sun-Drying Bamboo Winnowing Trays (`客家晒谷坪晒秋竹匾`: red chilies, golden corn, Minxi tea)
  // Placed cleanly on the flat `y = 8.000m` outer cobblestone apron (`r ≈ 35.2m <= 37.6m`)
  const harvestMats = [materials.chiliHarvest, materials.cornHarvest, materials.teaHarvest];
  const rackPositions = [
    { x: 13.5, z: 32.8, rot: -0.35 },
    { x: 17.8, z: 30.6, rot: -0.52 },
    { x: -13.8, z: 32.6, rot: 0.38 },
  ];
  rackPositions.forEach((rp, rIdx) => {
    const rack = new THREE.Group();
    rack.position.set(rp.x, TULOU_BASE_Y + 0.08, rp.z);
    rack.rotation.y = rp.rot;

    // Low fir trestle frame (`晒架`)
    for (const lx of [-1.6, 1.6]) {
      for (const lz of [-0.55, 0.55]) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.06, 0.68, 6),
          materials.firTimber
        );
        leg.position.set(lx, 0.34, lz);
        rack.add(leg);
      }
    }
    for (const bz of [-0.45, 0.45]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 3.8, 6),
        materials.bambooCulm
      );
      bar.rotation.z = Math.PI * 0.5;
      bar.position.set(0, 0.66, bz);
      rack.add(bar);
    }

    // 3 round bamboo trays (`竹匾`) per rack
    for (let t = 0; t < 3; t++) {
      const tx = (t - 1) * 1.18;
      const trayRim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.48, 0.08, 18),
        materials.bambooTray
      );
      trayRim.position.set(tx, 0.72, 0);
      trayRim.rotation.x = 0.12;
      const crop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.06, 16),
        harvestMats[(rIdx + t) % harvestMats.length]
      );
      crop.position.set(tx, 0.75, 0.01);
      crop.rotation.x = 0.12;
      rack.add(trayRim, crop);
    }
    group.add(rack);
  });

  // Drifting Minxi Mountain Cloud-Mist Ribbons (`闽西山岚云雾`, high & distant around valley peaks)
  const mistSpecs = [
    { x: -65, y: 31, z: -92, sx: 46, sy: 12 },
    { x: 58, y: 34, z: -88, sx: 52, sy: 14 },
    { x: 96, y: 29, z: -24, sx: 42, sy: 11 },
    { x: -102, y: 30, z: 18, sx: 44, sy: 12 },
  ];
  mistSpecs.forEach((ms, idx) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materials.cloudMist);
    plane.position.set(ms.x, ms.y, ms.z);
    plane.scale.set(ms.sx, ms.sy, 1);
    plane.lookAt(0, 18, 0);
    plane.userData = { baseX: ms.x, baseY: ms.y, phase: idx * 1.6 };
    group.add(plane);
    if (animatedRefs) animatedRefs.mistClouds.push(plane);
  });

  return group;
}
