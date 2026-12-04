/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Procedural Architectural Geometry Builders
 *
 * Engineered with Strict Mathematical Clearance (Zero Clipping & Zero Z-Fighting):
 *   1. Shared `yanshanHeightAt(x, z)` Mountain Terrain Function + Ridged Yanshan Peaks & Gorge
 *   2. Continuous Spline-Following Great Wall Curtain (`城墙主体`) — battered granite ashlar base,
 *      Ming grey-brick masonry walls, flagstone walkway with stepped climbs, crenellated battlements (`垛口`),
 *      inner parapet (`宇墙`), stone drainage spouts (`吐水嘴`), and night-patrol lanterns
 *   3. Monumental Grand Pass Gatehouse (`天下第一雄关 / 居庸关城楼`) — true open barrel-vaulted stone
 *      archway (`ExtrudeGeometry` tunnel), carved marble voussoir rings, open iron-studded timber gates,
 *      proud stone calligraphy plaques, and two-tier Ming Xieshan (`重檐歇山`) watchtower pavilion
 *   4. Multi-Story Qi Jiguang Hollow Brick Watchtowers (`空心敌台`) — arched embrasure windows (`券窗`),
 *      rooftop crenellations, curved-roof sentry kiosks (`铺房`), cast-iron Ming cannons, and banners
 *   5. Independent Peak Beacon Tower (`孤峰烽火台`) — stone firebox, animated flames & rising wolf-smoke
 *   6. Organic 3-Tier Alpine Pines & Northern Autumn Red-Maple Groves (`InstancedMesh`) + Valley Caravan Road
 */

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function gaussian2D(x, z, cx, cz, rx, rz, amp) {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  return amp * Math.exp(-(dx * dx + dz * dz));
}

/**
 * Shared Yanshan Mountain Height Function (`燕山山脊高程场`).
 * Carves a realistic flat-bottomed Guan-Gou Pass Gorge (`关沟峡谷`) at x ≈ 0, z ≈ 0 (y = 10.0)
 * flanked by dramatic Western & Eastern Ridges where the Great Wall winds over peaks and saddles,
 * plus the isolated Northern Beacon Crag at (-34, -68).
 */
export function yanshanHeightAt(x, z) {
  // Base undulation & mountain mass
  let h = 10.0;

  // Dramatic West Ridge peaks (supporting West Wall & Watchtowers)
  h += gaussian2D(x, z, -56, -18, 42, 34, 24.5);
  h += gaussian2D(x, z, -108, 12, 46, 38, 35.5);
  h += gaussian2D(x, z, -162, -26, 56, 48, 42.0);
  h += gaussian2D(x, z, -96, -78, 52, 44, 34.0);

  // Dramatic East Ridge "Hero Slope" (`好汉坡` -> `北八楼` -> Far East Peak)
  h += gaussian2D(x, z, 38, -12, 32, 30, 17.5);
  h += gaussian2D(x, z, 76, -24, 38, 34, 35.5);
  h += gaussian2D(x, z, 118, -8, 36, 34, 26.5);
  h += gaussian2D(x, z, 158, -32, 48, 44, 42.5);

  // Independent Northern Beacon Peak (`孤峰烽火台`)
  h += gaussian2D(x, z, -34, -68, 28, 26, 31.5);

  // Distant scenic outer mountain ranges framing the horizon
  h += gaussian2D(x, z, 32, -138, 68, 46, 52.0);
  h += gaussian2D(x, z, -120, -142, 74, 52, 56.0);
  h += gaussian2D(x, z, 148, -124, 64, 48, 54.0);
  h += gaussian2D(x, z, -148, 96, 62, 50, 32.0);
  h += gaussian2D(x, z, 132, 92, 62, 48, 30.0);

  // Organic alpine ridge crag detail
  const ridgeDetail =
    Math.sin(x * 0.042 + z * 0.031) * 2.4 +
    Math.cos(x * 0.075 - z * 0.062) * 1.45 +
    Math.sin(x * 0.13 + z * 0.11) * 0.55;
  h += ridgeDetail;

  // Carve smooth Guan-Gou Valley Pass Road (`关沟古道`) along x ≈ sin(z*0.015)*10 so Pass Gatehouse sits flat at y = 10.0
  const valleyCenterX = Math.sin(z * 0.014) * 9.0 * smoothstep(18, 95, Math.abs(z));
  const valleyDist = Math.abs(x - valleyCenterX);
  const valleyMask = 1 - smoothstep(10, 34, valleyDist);
  const valleyFloorY = 10.0 - smoothstep(24, 150, z) * 3.2 - smoothstep(24, 150, -z) * 1.8;
  h = h * (1 - valleyMask * 0.94) + valleyFloorY * (valleyMask * 0.94);

  // Guarantee exact flat plaza under Grand Pass Gatehouse (`x ∈ [-15, 15], z ∈ [-11, 11]`)
  const passDist = Math.hypot(x / 18, z / 13);
  const passFlat = 1 - smoothstep(0.65, 1.35, passDist);
  h = h * (1 - passFlat) + 10.0 * passFlat;

  return Math.max(4.5, h);
}

/**
 * Custom Curved Ming Roof Geometry (`歇山/庑殿飞檐顶`) with upturned flying corners & concave slope
 */
export function createMingRoofGeometry(THREE, {
  baseW = 14,
  baseD = 9,
  ridgeW = 7,
  height = 3.2,
  eaveFlare = 1.05,
  cornerLift = 1.05,
  sag = 0.24,
  segU = 12,
  segV = 6,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  const halfBW = baseW * 0.5;
  const halfBD = baseD * 0.5;
  const halfRW = Math.min(ridgeW * 0.5, Math.max(0.1, halfBW - 0.6));

  function addFace(p00, p10, p01, p11, span) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const yCurve = Math.pow(v, 1.44 + sag);
      const flare = (1 - v) * (1 - v) * eaveFlare;

      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cf = Math.pow(Math.abs(u * 2 - 1), 2.1);
        const lift = Math.pow(1 - v, 1.85) * cornerLift * cf;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const y = height * yCurve + lift;

        const rad = Math.hypot(x, z) || 1;
        x += (x / rad) * flare * (0.24 + 0.76 * cf);
        z += (z / rad) * flare * (0.24 + 0.76 * cf);

        positions.push(x, y, z);
        uvs.push(u * (span / 6.0), v * (height / 2.8));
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

  addFace([-halfBW, 0, halfBD], [halfBW, 0, halfBD], [-halfRW, height, 0], [halfRW, height, 0], baseW);
  addFace([halfBW, 0, -halfBD], [-halfBW, 0, -halfBD], [halfRW, height, 0], [-halfRW, height, 0], baseW);
  addFace([halfBW, 0, halfBD], [halfBW, 0, -halfBD], [halfRW, height, 0], [halfRW, height, 0], baseD);
  addFace([-halfBW, 0, -halfBD], [-halfBW, 0, halfBD], [-halfRW, height, 0], [-halfRW, height, 0], baseD);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Perimeter Lower Skirt Roof (`重檐下檐飞翼`) for the Two-Tier Grand Pass Gatehouse
 */
function createMingSkirtRoofGeometry(THREE, {
  outerW = 21.6,
  outerD = 13.4,
  innerW = 14.8,
  innerD = 7.6,
  height = 2.2,
  cornerLift = 0.92,
  cornerFlare = 0.95,
  segU = 12,
  segV = 5,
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
      const yCurve = Math.pow(v, 1.48);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cf = Math.pow(Math.abs(u * 2 - 1), 2.1);
        const lift = Math.pow(1 - v, 1.8) * cornerLift * cf;
        const flare = Math.pow(1 - v, 1.8) * cornerFlare * cf;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const y = height * yCurve + lift;

        const rad = Math.hypot(x, z) || 1;
        x += (x / rad) * flare;
        z += (z / rad) * flare;

        positions.push(x, y, z);
        uvs.push(u * (span / 6.2), v * 1.1);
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
 * Helper: Sculpted Ming Ridge Chiwen Finial (`正吻`)
 */
function buildChiwenFinial(THREE, mats, { dir = 1, scale = 0.56 } = {}) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 0);
  shape.lineTo(0.34, 0);
  shape.quadraticCurveTo(0.50, 0.90, 0.14, 1.55);
  shape.quadraticCurveTo(-0.30, 1.78, -0.44, 1.18);
  shape.quadraticCurveTo(-0.20, 0.96, -0.16, 0.58);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.18);
  const body = new THREE.Mesh(geo, mats.greyRidge);
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.22), mats.gildedBronze);
  crest.position.set(0.32, 1.10, 0);
  crest.rotation.z = -0.28;
  g.add(body, crest);
  g.scale.set(dir * scale, scale, scale);
  return g;
}

/**
 * Helper: Curved Hip Ridges, Marching Beasts & Wind-Bells for Ming Pavilion Roofs
 */
function addMingHipRidges(THREE, parent, mats, {
  outerW,
  outerD,
  innerW,
  innerD,
  yBottom,
  height,
  cornerLift,
  cornerFlare,
  ridgeRadius = 0.16,
  beastCount = 4,
}) {
  const corners = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const beastPositions = [];
  const dummy = new THREE.Object3D();

  for (const [sx, sz] of corners) {
    const ox0 = sx * outerW * 0.5;
    const oz0 = sz * outerD * 0.5;
    const rad = Math.hypot(ox0, oz0) || 1;
    const ox = ox0 + (ox0 / rad) * cornerFlare;
    const oz = oz0 + (oz0 / rad) * cornerFlare;
    const ix = sx * innerW * 0.5;
    const iz = sz * innerD * 0.5;

    const p0 = new THREE.Vector3(ix, yBottom + height + 0.10, iz);
    const p1 = new THREE.Vector3((ix + ox) * 0.5, yBottom + height * 0.36, (iz + oz) * 0.5);
    const p2 = new THREE.Vector3(ox, yBottom + cornerLift + 0.10, oz);

    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, ridgeRadius, 6, false), mats.greyRidge));

    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 6), mats.gildedBronze);
    bell.position.set(ox * 0.985, yBottom + cornerLift - 0.22, oz * 0.985);
    parent.add(bell);

    for (let b = 0; b < beastCount; b++) {
      const t = 0.92 - (b / Math.max(1, beastCount)) * 0.30;
      const pos = curve.getPoint(t);
      const tan = curve.getTangent(t);
      beastPositions.push({ pos, yaw: Math.atan2(tan.x, tan.z), sc: b === 0 ? 1.15 : 0.85 });
    }
  }

  if (beastPositions.length > 0) {
    const bGeo = new THREE.ConeGeometry(0.12, 0.36, 5);
    bGeo.translate(0, 0.18, 0);
    const bInst = new THREE.InstancedMesh(bGeo, mats.greyRidge, beastPositions.length);
    beastPositions.forEach(({ pos, yaw, sc }, idx) => {
      dummy.position.set(pos.x, pos.y + 0.10, pos.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      bInst.setMatrixAt(idx, dummy.matrix);
    });
    bInst.instanceMatrix.needsUpdate = true;
    bInst.computeBoundingSphere();
    parent.add(bInst);
  }
}

/**
 * Helper: Instanced 3D Dougong Brackets cleanly beneath roof eave (`yBase + height < eaveY`)
 */
function addMingDougongRing(THREE, parent, mats, { width, depth, yBase, height = 0.72, spacing = 1.75 }) {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const nx = Math.max(4, Math.round(width / spacing));
  const nz = Math.max(3, Math.round(depth / spacing));
  const items = [];

  for (let i = 0; i <= nx; i++) {
    const x = -hw + (i / nx) * width;
    items.push({ x, z: hd + 0.10, ry: 0 });
    items.push({ x, z: -hd - 0.10, ry: Math.PI });
  }
  for (let j = 1; j < nz; j++) {
    const z = -hd + (j / nz) * depth;
    items.push({ x: hw + 0.10, z, ry: Math.PI * 0.5 });
    items.push({ x: -hw - 0.10, z, ry: -Math.PI * 0.5 });
  }

  const lowGeo = new THREE.BoxGeometry(0.34, height * 0.44, 0.68);
  const upGeo = new THREE.BoxGeometry(0.54, height * 0.34, 1.12);
  const lowInst = new THREE.InstancedMesh(lowGeo, mats.dougongJade, items.length);
  const upInst = new THREE.InstancedMesh(upGeo, mats.crimsonLacquer, items.length);
  const dummy = new THREE.Object3D();

  items.forEach(({ x, z, ry }, idx) => {
    const dx = Math.sin(ry);
    const dz = Math.cos(ry);
    dummy.position.set(x + dx * 0.24, yBase + height * 0.24, z + dz * 0.24);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lowInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x + dx * 0.52, yBase + height * 0.62, z + dz * 0.52);
    dummy.updateMatrix();
    upInst.setMatrixAt(idx, dummy.matrix);
  });

  lowInst.instanceMatrix.needsUpdate = true;
  upInst.instanceMatrix.needsUpdate = true;
  lowInst.computeBoundingSphere();
  upInst.computeBoundingSphere();
  parent.add(lowInst, upInst);
}

/**
 * Helper: Cast-Iron Ming Fortress Cannon (`红夷炮`) on Timber Gun Carriage
 */
function buildMingCannon(THREE, mats) {
  const g = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 2.05, 10), mats.castIronCannon);
  barrel.rotation.x = Math.PI * 0.5;
  barrel.position.set(0, 0.66, 0.22);
  const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), mats.castIronCannon);
  muzzle.position.set(0, 0.66, 1.24);
  const breech = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.castIronCannon);
  breech.position.set(0, 0.66, -0.82);

  const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.42, 1.28), mats.darkTimber);
  carriage.position.set(0, 0.34, -0.05);
  g.add(barrel, muzzle, breech, carriage);

  for (const sx of [-0.36, 0.36]) {
    for (const sz of [-0.42, 0.36]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 10), mats.darkTimber);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(sx, 0.22, sz);
      g.add(wheel);
    }
  }
  return g;
}

/**
 * Helper: Fluttering Ming Military Banner (`明字帅旗`)
 */
function buildMilitaryBanner(THREE, mats, { height = 6.2 } = {}) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, height, 8), mats.darkTimber);
  pole.position.y = height * 0.5;
  const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 6), mats.gildedBronze);
  spearTip.position.y = height + 0.22;

  const flagGeo = new THREE.PlaneGeometry(1.75, 2.35, 6, 2);
  flagGeo.translate(0.90, 0, 0);
  const flag = new THREE.Mesh(flagGeo, mats.bannerMing);
  flag.position.set(0, height - 1.35, 0);
  flag.userData.isFlutterFlag = true;
  flag.userData.basePositions = new Float32Array(flagGeo.attributes.position.array);

  g.add(pole, spearTip, flag);
  return { group: g, flag };
}

/**
 * 1. Continuous Spline-Following Great Wall Builder (`盘龙长城城墙与垛口马道`)
 * Extrudes a solid battered masonry wall cleanly along the 3D terrain ridge,
 * separating:
 *   - `wallBodyGroup`: Granite ashlar foundation skirt + Ming brick battered wall + flagstone walkway
 *   - `crenellationGroup`: Outer crenellated battlements (`垛口`), inner parapet (`宇墙`), stone spouts (`吐水嘴`)
 *   - `lanternGroup`: Warm glowing night-patrol lanterns mounted cleanly atop spaced parapet piers
 */
export function buildGreatWallBranch(THREE, mats, {
  controlPointsXZ = [],
  watchtowerCentersXZ = [],
  wallHeight = 8.4,
  baseWidth = 6.6,
  topWidth = 5.2,
  foundationDrop = 10.5,
  samples = 84,
  outerNormalSign = -1, // -1 points toward North/outer frontier (-Z side), +1 opposite
} = {}) {
  const wallBodyGroup = new THREE.Group();
  const crenellationGroup = new THREE.Group();
  const lanternGroup = new THREE.Group();

  const pts3 = controlPointsXZ.map(([x, z]) => new THREE.Vector3(x, yanshanHeightAt(x, z), z));
  const curve = new THREE.CatmullRomCurve3(pts3, false, 'catmullrom', 0.35);

  const curveLen = curve.getLength();
  const frames = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPointAt(t);
    // Keep exact terrain elevation at every single sample so wall hugs ridge contours!
    const groundY = yanshanHeightAt(p.x, p.z);
    const tan = curve.getTangentAt(t);
    const hLen = Math.hypot(tan.x, tan.z) || 1;
    const tx = tan.x / hLen;
    const tz = tan.z / hLen;
    // Right-hand horizontal perpendicular in XZ
    const nx = -tz * outerNormalSign;
    const nz = tx * outerNormalSign;
    frames.push({
      t,
      dist: t * curveLen,
      x: p.x,
      z: p.z,
      groundY,
      topY: groundY + wallHeight,
      tx,
      tz,
      nx,
      nz,
      yaw: Math.atan2(tx, tz),
    });
  }

  // Smooth topY slightly along the ridge while guaranteeing topY >= groundY + wallHeight * 0.78
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < frames.length - 1; i++) {
      const avg = (frames[i - 1].topY + frames[i].topY * 2 + frames[i + 1].topY) * 0.25;
      frames[i].topY = Math.max(frames[i].groundY + wallHeight * 0.78, avg);
    }
  }

  // Helper to build a continuous quad-strip BufferGeometry between two cross-section rails
  function buildStripGeometry(railA, railB, uScale = 0.14, vScale = 0.22, flipWinding = false) {
    const pos = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i < frames.length; i++) {
      const a = railA(frames[i]);
      const b = railB(frames[i]);
      const u = frames[i].dist * uScale;
      const segSpan = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      uv.push(u, 0, u, segSpan * vScale);
    }
    for (let i = 0; i < frames.length - 1; i++) {
      const i0 = i * 2;
      const i1 = i0 + 1;
      const i2 = i0 + 2;
      const i3 = i0 + 3;
      if (flipWinding) {
        idx.push(i0, i1, i3, i0, i3, i2);
      } else {
        idx.push(i0, i3, i1, i0, i2, i3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const hTop = topWidth * 0.5;
  const hMid = (baseWidth + topWidth) * 0.25;
  const hBot = baseWidth * 0.5 + 0.55;

  // A. Lower Granite Ashlar Battered Foundation Skirt (embedded deeply into mountain ridge!)
  const outerBaseGeo = buildStripGeometry(
    (f) => [f.x + f.nx * hBot, f.groundY - foundationDrop, f.z + f.nz * hBot],
    (f) => [f.x + f.nx * hMid, f.topY - wallHeight * 0.58, f.z + f.nz * hMid],
    0.12,
    0.18,
    outerNormalSign < 0
  );
  const innerBaseGeo = buildStripGeometry(
    (f) => [f.x - f.nx * hBot, f.groundY - foundationDrop, f.z - f.nz * hBot],
    (f) => [f.x - f.nx * hMid, f.topY - wallHeight * 0.58, f.z - f.nz * hMid],
    0.12,
    0.18,
    outerNormalSign > 0
  );

  // B. Upper Ming Fired-Brick Battered Curtain Wall
  const outerBrickGeo = buildStripGeometry(
    (f) => [f.x + f.nx * hMid, f.topY - wallHeight * 0.58, f.z + f.nz * hMid],
    (f) => [f.x + f.nx * hTop, f.topY, f.z + f.nz * hTop],
    0.16,
    0.26,
    outerNormalSign < 0
  );
  const innerBrickGeo = buildStripGeometry(
    (f) => [f.x - f.nx * hMid, f.topY - wallHeight * 0.58, f.z - f.nz * hMid],
    (f) => [f.x - f.nx * hTop, f.topY, f.z - f.nz * hTop],
    0.16,
    0.26,
    outerNormalSign > 0
  );

  // C. Flagstone Rampart Walkway Deck (`城顶青石马道`)
  const deckGeo = buildStripGeometry(
    (f) => [f.x - f.nx * hTop, f.topY, f.z - f.nz * hTop],
    (f) => [f.x + f.nx * hTop, f.topY, f.z + f.nz * hTop],
    0.18,
    0.22,
    outerNormalSign < 0
  );

  for (const [geo, mat] of [
    [outerBaseGeo, mats.graniteAshlar],
    [innerBaseGeo, mats.graniteAshlar],
    [outerBrickGeo, mats.mingBrick],
    [innerBrickGeo, mats.mingBrick],
    [deckGeo, mats.flagstoneDeck],
  ]) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    wallBodyGroup.add(mesh);
  }

  // Cap the far outer end of the wall cleanly so no hollow cross-section is ever visible
  const lastF = frames[frames.length - 1];
  const endCap = new THREE.Mesh(new THREE.BoxGeometry(baseWidth, wallHeight + foundationDrop, 1.2), mats.graniteAshlar);
  endCap.position.set(lastF.x, lastF.topY - (wallHeight + foundationDrop) * 0.5, lastF.z);
  endCap.rotation.y = lastF.yaw;
  wallBodyGroup.add(endCap);

  // D. Crenellated Outer Battlements (`垛口`), Continuous Inner Parapet (`宇墙`), Stone Drainage Spouts & Night Lanterns
  function isNearWatchtower(x, z, clearance = 7.4) {
    for (const [wx, wz] of watchtowerCentersXZ) {
      if (Math.hypot(x - wx, z - wz) < clearance) return true;
    }
    return false;
  }

  const parapetOuterLower = [];
  const merlonTops = [];
  const innerParapetBlocks = [];
  const drainageSpouts = [];
  const lanternPositions = [];

  const stepSpacing = 2.4;
  const totalSteps = Math.max(4, Math.floor(curveLen / stepSpacing));
  for (let s = 1; s < totalSteps; s++) {
    const t = s / totalSteps;
    const fIdx = Math.min(frames.length - 2, Math.floor(t * (frames.length - 1)));
    const f0 = frames[fIdx];
    const f1 = frames[fIdx + 1];
    const frac = t * (frames.length - 1) - fIdx;

    const x = f0.x + (f1.x - f0.x) * frac;
    const z = f0.z + (f1.z - f0.z) * frac;
    const topY = f0.topY + (f1.topY - f0.topY) * frac;
    const nx = f0.nx + (f1.nx - f0.nx) * frac;
    const nz = f0.nz + (f1.nz - f0.nz) * frac;
    const nLen = Math.hypot(nx, nz) || 1;
    const unx = nx / nLen;
    const unz = nz / nLen;
    const yaw = Math.atan2(f1.x - f0.x, f1.z - f0.z);
    const slope = Math.atan2(f1.topY - f0.topY, Math.hypot(f1.x - f0.x, f1.z - f0.z) || 1);

    if (isNearWatchtower(x, z, 7.6)) continue;

    // Outer lower breastwork (`女墙底座`) + alternating raised merlon (`垛口`)
    const ox = x + unx * (hTop - 0.34);
    const oz = z + unz * (hTop - 0.34);
    parapetOuterLower.push({ x: ox, y: topY + 0.56, z: oz, yaw, slope });

    // Raised merlon teeth creating classic Great Wall sawtooth silhouette!
    merlonTops.push({ x: ox, y: topY + 1.50, z: oz, yaw, slope });

    // Continuous inner parapet wall (`宇墙`)
    const ix = x - unx * (hTop - 0.32);
    const iz = z - unz * (hTop - 0.32);
    innerParapetBlocks.push({ x: ix, y: topY + 0.62, z: iz, yaw, slope });

    // Stone drainage spouts (`吐水嘴`) every 4 bays along outer cornice
    if (s % 4 === 0) {
      drainageSpouts.push({
        x: x + unx * (hTop + 0.52),
        y: topY - 0.25,
        z: z + unz * (hTop + 0.52),
        yaw: Math.atan2(unx, unz),
      });
    }

    // Warm night-patrol fortress lantern mounted cleanly on top of every 7th inner parapet pier
    if (s % 7 === 3) {
      lanternPositions.push({ x: ix, y: topY + 1.24, z: iz });
    }
  }

  const dummy = new THREE.Object3D();

  function addOrientedInstanced(list, geo, mat, parent, { castShadow = true } = {}) {
    if (list.length === 0) return;
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    inst.castShadow = castShadow;
    inst.receiveShadow = true;
    list.forEach((item, i) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(-(item.slope || 0), item.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  addOrientedInstanced(
    parapetOuterLower,
    new THREE.BoxGeometry(0.64, 1.18, stepSpacing * 1.06),
    mats.mingBrick,
    crenellationGroup
  );
  addOrientedInstanced(
    merlonTops,
    new THREE.BoxGeometry(0.60, 0.84, stepSpacing * 0.64),
    mats.mingBrick,
    crenellationGroup
  );
  addOrientedInstanced(
    innerParapetBlocks,
    new THREE.BoxGeometry(0.58, 1.28, stepSpacing * 1.06),
    mats.mingBrick,
    crenellationGroup
  );

  // Stone Drainage Spouts (`吐水嘴`)
  if (drainageSpouts.length > 0) {
    const spoutGeo = new THREE.BoxGeometry(0.32, 0.26, 1.25);
    const spoutInst = new THREE.InstancedMesh(spoutGeo, mats.carvedMarble, drainageSpouts.length);
    drainageSpouts.forEach((sp, i) => {
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(0.12, sp.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      spoutInst.setMatrixAt(i, dummy.matrix);
    });
    spoutInst.instanceMatrix.needsUpdate = true;
    spoutInst.computeBoundingSphere();
    crenellationGroup.add(spoutInst);
  }

  // Night-Patrol Fortification Lanterns (`长城夜灯带`)
  if (lanternPositions.length > 0) {
    const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.45, 6);
    const bulbGeo = new THREE.CylinderGeometry(0.24, 0.20, 0.46, 6);
    const capGeo = new THREE.ConeGeometry(0.32, 0.20, 6);
    const postInst = new THREE.InstancedMesh(postGeo, mats.darkTimber, lanternPositions.length);
    const bulbInst = new THREE.InstancedMesh(bulbGeo, mats.lanternGlow, lanternPositions.length);
    const capInst = new THREE.InstancedMesh(capGeo, mats.greyRidge, lanternPositions.length);

    lanternPositions.forEach((lp, i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(lp.x, lp.y + 0.72, lp.z);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lp.x, lp.y + 1.56, lp.z);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lp.x, lp.y + 1.88, lp.z);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    postInst.computeBoundingSphere();
    bulbInst.computeBoundingSphere();
    capInst.computeBoundingSphere();
    lanternGroup.add(postInst, bulbInst, capInst);
  }

  return { wallBodyGroup, crenellationGroup, lanternGroup, frames, curve };
}

/**
 * 2. Monumental Grand Pass Fortress (`居庸关 · 天下第一雄关城楼`)
 * Features:
 *   - Real open barrel-vaulted stone archway (`ExtrudeGeometry` with subtracted semicircular arch!)
 *   - Carved white marble voussoir arch rings on both portals & open iron-studded crimson timber gates
 *   - Proud stone calligraphy plaques (`天下第一雄关` / `北门锁钥`) with zero overlap
 *   - Crenellated bastion battle deck + Two-Tier Ming Xieshan (`重檐歇山`) Watchtower Pavilion
 */
export function buildGrandPassFortress(THREE, mats, { baseY = 10.0 } = {}) {
  const root = new THREE.Group();
  root.name = 'grand_pass_fortress';

  const bastionW = 27.6;
  const bastionD = 14.2;
  const bastionH = 11.2;
  const archHalfW = 3.2;
  const archSpringY = 3.5;
  const archTopY = archSpringY + archHalfW; // 6.7m clear arch opening!

  // A. Deep Granite Sub-Foundation Plinth below valley floor (split left/right of road so archway stays 100% open!)
  for (const sx of [-1, 1]) {
    const subPier = new THREE.Mesh(
      new THREE.BoxGeometry(bastionW * 0.5 - archHalfW + 0.4, 7.0, bastionD + 1.2),
      mats.graniteAshlar
    );
    subPier.position.set(sx * (archHalfW + (bastionW * 0.5 - archHalfW) * 0.5), baseY - 3.5, 0);
    subPier.receiveShadow = true;
    root.add(subPier);
  }

  // B. Main Arched Bastion Wall (`ExtrudeGeometry` with real semicircular vaulted tunnel!)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-bastionW * 0.5, 0);
  wallShape.lineTo(-archHalfW, 0);
  wallShape.lineTo(-archHalfW, archSpringY);
  wallShape.absarc(0, archSpringY, archHalfW, Math.PI, 0, true);
  wallShape.lineTo(archHalfW, 0);
  wallShape.lineTo(bastionW * 0.5, 0);
  wallShape.lineTo(bastionW * 0.5 - 0.65, bastionH);
  wallShape.lineTo(-(bastionW * 0.5 - 0.65), bastionH);
  wallShape.closePath();

  const bastionGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: bastionD,
    bevelEnabled: false,
    curveSegments: 20,
  });
  bastionGeo.translate(0, 0, -bastionD * 0.5);
  const bastionMesh = new THREE.Mesh(bastionGeo, mats.mingBrick);
  bastionMesh.position.y = baseY;
  bastionMesh.castShadow = true;
  bastionMesh.receiveShadow = true;
  root.add(bastionMesh);

  // Lower Granite Ashlar Belt flanking archway cleanly on front & back faces (strictly proud +0.06m)
  const ashlarH = 3.2;
  for (const sx of [-1, 1]) {
    const sideW = bastionW * 0.5 - archHalfW - 0.35;
    const band = new THREE.Mesh(new THREE.BoxGeometry(sideW, ashlarH, bastionD + 0.14), mats.graniteAshlar);
    band.position.set(sx * (archHalfW + 0.35 + sideW * 0.5), baseY + ashlarH * 0.5, 0);
    band.receiveShadow = true;
    root.add(band);
  }

  // Top Stone Cornice Deck Slab (`墩台青石平台`)
  const deckY = baseY + bastionH;
  const deckSlab = new THREE.Mesh(
    new THREE.BoxGeometry(bastionW - 0.8, 0.42, bastionD + 0.55),
    mats.flagstoneDeck
  );
  deckSlab.position.y = deckY + 0.21;
  deckSlab.receiveShadow = true;
  root.add(deckSlab);

  // C. Carved White Marble Arch Voussoir Rings (`汉白玉券脸石`) + Stone Plaques (`天下第一雄关` / `北门锁钥`)
  const archRingShape = new THREE.Shape();
  archRingShape.moveTo(-(archHalfW + 0.55), 0);
  archRingShape.lineTo(-(archHalfW + 0.55), archSpringY);
  archRingShape.absarc(0, archSpringY, archHalfW + 0.55, Math.PI, 0, true);
  archRingShape.lineTo(archHalfW + 0.55, 0);
  archRingShape.lineTo(archHalfW - 0.02, 0);
  archRingShape.lineTo(archHalfW - 0.02, archSpringY);
  archRingShape.absarc(0, archSpringY, archHalfW - 0.02, 0, Math.PI, false);
  archRingShape.lineTo(-(archHalfW - 0.02), 0);
  archRingShape.closePath();

  const archRingGeo = new THREE.ExtrudeGeometry(archRingShape, {
    depth: 0.24,
    bevelEnabled: false,
    curveSegments: 20,
  });

  for (const sz of [1, -1]) {
    const ring = new THREE.Mesh(archRingGeo, mats.carvedMarble);
    ring.position.set(0, baseY, sz > 0 ? bastionD * 0.5 - 0.04 : -bastionD * 0.5 - 0.20);
    root.add(ring);

    // Carved Stone Gatehouse Plaque strictly above arch ring (`archTopY + 0.55 = 7.25 < 8.85 - 0.88`)
    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.72, 0.28), mats.carvedMarble);
    pFrame.position.set(0, baseY + 8.92, sz * (bastionD * 0.5 + 0.16));
    const pFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 1.44),
      mats.getPlaque(sz > 0 ? '天下第一雄关' : '北门锁钥', { style: 'stone' })
    );
    pFace.position.set(0, baseY + 8.92, sz * (bastionD * 0.5 + 0.315));
    if (sz < 0) pFace.rotation.y = Math.PI;
    root.add(pFrame, pFace);
  }

  // Open Heavy Iron-Studded Crimson Fortress Gate Leaves (`包铁铜钉朱红大门`) hinged cleanly inside vault
  for (const sx of [-1, 1]) {
    const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.85, 5.2, 0.26), mats.fortressGate);
    gateLeaf.position.set(sx * (archHalfW - 0.42), baseY + 2.62, 1.25);
    gateLeaf.rotation.y = sx * 1.18;
    gateLeaf.castShadow = true;
    root.add(gateLeaf);
  }

  // D. Perimeter Crenellated Battlements around Bastion Deck (with side openings for wall walkways!)
  const battTopY = deckY + 0.42;
  for (const sz of [-1, 1]) {
    const bw = bastionW - 1.4;
    const baseWall = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.98, 0.58), mats.mingBrick);
    baseWall.position.set(0, battTopY + 0.49, sz * (bastionD * 0.5 - 0.12));
    root.add(baseWall);

    const merlons = 11;
    for (let i = 0; i < merlons; i++) {
      const mx = -bw * 0.46 + (i / (merlons - 1)) * (bw * 0.92);
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.82, 0.54), mats.mingBrick);
      merlon.position.set(mx, battTopY + 1.38, sz * (bastionD * 0.5 - 0.12));
      merlon.castShadow = true;
      root.add(merlon);
    }
  }

  // E. Two-Tier Ming Xieshan Watchtower Pavilion (`重檐歇山城楼`)
  const pavBaseY = battTopY;
  const lW = 17.6;
  const lD = 9.4;
  const lColH = 4.6;

  // Lower tier brick-and-timber core with carved archery lattice windows
  const lCore = new THREE.Mesh(new THREE.BoxGeometry(lW - 1.8, lColH, lD - 1.6), mats.crimsonLacquer);
  lCore.position.y = pavBaseY + lColH * 0.5;
  lCore.castShadow = true;
  lCore.receiveShadow = true;
  root.add(lCore);

  for (const sz of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(lW - 2.6, lColH * 0.72), mats.latticeWindow);
    win.position.set(0, pavBaseY + lColH * 0.50, sz * ((lD - 1.6) * 0.5 + 0.06));
    if (sz < 0) win.rotation.y = Math.PI;
    root.add(win);
  }

  // Perimeter crimson columns for lower veranda
  const lCols = [];
  for (let i = 0; i <= 5; i++) {
    const cx = -lW * 0.5 + (i / 5) * lW;
    lCols.push([cx, lD * 0.5], [cx, -lD * 0.5]);
  }
  for (let j = 1; j < 3; j++) {
    const cz = -lD * 0.5 + (j / 3) * lD;
    lCols.push([-lW * 0.5, cz], [lW * 0.5, cz]);
  }
  const colGeo = new THREE.CylinderGeometry(0.24, 0.27, lColH, 10);
  const colInst = new THREE.InstancedMesh(colGeo, mats.crimsonLacquer, lCols.length);
  const plinthGeo = new THREE.CylinderGeometry(0.35, 0.42, 0.28, 10);
  const plinthInst = new THREE.InstancedMesh(plinthGeo, mats.carvedMarble, lCols.length);
  const dummy = new THREE.Object3D();
  lCols.forEach(([cx, cz], idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(cx, pavBaseY + lColH * 0.5, cz);
    dummy.updateMatrix();
    colInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, pavBaseY + 0.14, cz);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(idx, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  plinthInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  plinthInst.computeBoundingSphere();
  root.add(colInst, plinthInst);

  // Lower Xuanzi Painted Frieze & Dougong Ring (strictly below lowerEaveY!)
  const lFriezeH = 0.88;
  const lFrieze = new THREE.Mesh(new THREE.BoxGeometry(lW + 0.54, lFriezeH, lD + 0.54), mats.xuanziFrieze);
  lFrieze.position.y = pavBaseY + lColH - 0.14;
  root.add(lFrieze);

  const lDougongY = pavBaseY + lColH + 0.28;
  const lDougongH = 0.68;
  const lSoffit = new THREE.Mesh(new THREE.BoxGeometry(lW + 0.9, lDougongH * 0.78, lD + 0.9), mats.darkTimber);
  lSoffit.position.y = lDougongY + lDougongH * 0.39;
  root.add(lSoffit);
  addMingDougongRing(THREE, root, mats, { width: lW + 0.8, depth: lD + 0.8, yBase: lDougongY, height: lDougongH });

  // Lower Sweeping Grey-Tile Skirt Roof (`重檐下檐`)
  const lowerEaveY = lDougongY + lDougongH * 0.88;
  const lOuterW = lW + 4.4;
  const lOuterD = lD + 4.2;
  const uW = 14.2;
  const uD = 6.8;
  const lowerRoofH = 2.15;
  const lowerRoof = new THREE.Mesh(
    createMingSkirtRoofGeometry(THREE, {
      outerW: lOuterW,
      outerD: lOuterD,
      innerW: uW - 0.2,
      innerD: uD - 0.2,
      height: lowerRoofH,
      cornerLift: 0.92,
      cornerFlare: 0.95,
    }),
    mats.greyRoofTile
  );
  lowerRoof.position.y = lowerEaveY;
  lowerRoof.castShadow = true;
  lowerRoof.receiveShadow = true;
  root.add(lowerRoof);
  addMingHipRidges(THREE, root, mats, {
    outerW: lOuterW,
    outerD: lOuterD,
    innerW: uW - 0.2,
    innerD: uD - 0.2,
    yBottom: lowerEaveY,
    height: lowerRoofH,
    cornerLift: 0.92,
    cornerFlare: 0.95,
    beastCount: 4,
  });

  // Upper Pavilion Story (`上层箭楼明层`)
  const uBaseY = lowerEaveY + lowerRoofH - 0.08;
  const uColH = 3.55;
  const uCore = new THREE.Mesh(new THREE.BoxGeometry(uW, uColH, uD), mats.crimsonLacquer);
  uCore.position.y = uBaseY + uColH * 0.5;
  uCore.castShadow = true;
  root.add(uCore);

  for (const sz of [-1, 1]) {
    const uWin = new THREE.Mesh(new THREE.PlaneGeometry(uW - 1.2, uColH * 0.70), mats.latticeWindow);
    uWin.position.set(0, uBaseY + uColH * 0.48, sz * (uD * 0.5 + 0.06));
    if (sz < 0) uWin.rotation.y = Math.PI;
    root.add(uWin);
  }

  const uFriezeH = 0.78;
  const uFrieze = new THREE.Mesh(new THREE.BoxGeometry(uW + 0.46, uFriezeH, uD + 0.46), mats.xuanziFrieze);
  uFrieze.position.y = uBaseY + uColH - 0.12;
  root.add(uFrieze);

  const uDougongY = uBaseY + uColH + 0.24;
  const uDougongH = 0.62;
  const uSoffit = new THREE.Mesh(new THREE.BoxGeometry(uW + 0.82, uDougongH * 0.78, uD + 0.82), mats.darkTimber);
  uSoffit.position.y = uDougongY + uDougongH * 0.39;
  root.add(uSoffit);
  addMingDougongRing(THREE, root, mats, { width: uW + 0.7, depth: uD + 0.7, yBase: uDougongY, height: uDougongH });

  // Upper Imperial Plaque (`居庸关`) cleanly mounted beneath upper eave lip — ZERO roof clipping!
  for (const sz of [1, -1]) {
    const ipBack = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.32, 0.22), mats.gildedBronze);
    ipBack.position.set(0, uBaseY + uColH - 0.34, sz * (uD * 0.5 + 0.52));
    const ipFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.28, 1.08),
      mats.getPlaque('居庸关', { style: 'imperial' })
    );
    ipFace.position.set(0, uBaseY + uColH - 0.34, sz * (uD * 0.5 + 0.64));
    if (sz < 0) ipFace.rotation.y = Math.PI;
    root.add(ipBack, ipFace);
  }

  // Grand Upper Xieshan Grey-Tile Roof (`重檐歇山大顶`) + Main Ridge + Sculpted Chiwen Finials
  const upperEaveY = uDougongY + uDougongH * 0.88;
  const uRoofW = uW + 4.8;
  const uRoofD = uD + 4.4;
  const uRidgeW = uW * 0.68;
  const uRoofH = 3.85;
  const upperRoof = new THREE.Mesh(
    createMingRoofGeometry(THREE, {
      baseW: uRoofW,
      baseD: uRoofD,
      ridgeW: uRidgeW,
      height: uRoofH,
      eaveFlare: 1.08,
      cornerLift: 1.15,
      sag: 0.26,
      segU: 14,
      segV: 7,
    }),
    mats.greyRoofTile
  );
  upperRoof.position.y = upperEaveY;
  upperRoof.castShadow = true;
  upperRoof.receiveShadow = true;
  root.add(upperRoof);

  const mainRidge = new THREE.Mesh(new THREE.BoxGeometry(uRidgeW + 0.4, 0.44, 0.42), mats.greyRidge);
  mainRidge.position.y = upperEaveY + uRoofH + 0.18;
  root.add(mainRidge);

  addMingHipRidges(THREE, root, mats, {
    outerW: uRoofW,
    outerD: uRoofD,
    innerW: uRidgeW,
    innerD: 0.2,
    yBottom: upperEaveY,
    height: uRoofH,
    cornerLift: 1.15,
    cornerFlare: 1.08,
    ridgeRadius: 0.18,
    beastCount: 5,
  });

  // Authentic ±X Xieshan Side Gables (`歇山山花板`) strictly matched to upper roof slope
  const gBase = uRoofD * 0.25;
  const gH = uRoofH * 0.41;
  const gFaceX = uRidgeW * 0.5 + (uRoofW * 0.5 - uRidgeW * 0.5) * 0.26;
  const gDepth = Math.max(0.55, gFaceX - uRidgeW * 0.5 + 0.45);
  const gShape = new THREE.Shape();
  gShape.moveTo(-gBase * 0.5, 0);
  gShape.lineTo(gBase * 0.5, 0);
  gShape.lineTo(0, gH);
  gShape.closePath();
  const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: gDepth, bevelEnabled: false });

  for (const dir of [-1, 1]) {
    const cw = buildChiwenFinial(THREE, mats, { dir, scale: 0.62 });
    cw.position.set(dir * (uRidgeW * 0.5 + 0.08), upperEaveY + uRoofH + 0.18, 0);
    root.add(cw);

    const gMesh = new THREE.Mesh(gGeo, mats.xuanziFrieze);
    gMesh.rotation.y = dir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    gMesh.position.set(dir * gFaceX, upperEaveY + uRoofH * 0.60, 0);
    root.add(gMesh);
  }

  // Pair of warm palace lanterns flanking the Pass Gatehouse main portal
  for (const sx of [-4.6, 4.6]) {
    for (const sz of [-1, 1]) {
      const lY = baseY + 6.4;
      const lZ = sz * (bastionD * 0.5 + 0.55);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.65), mats.darkTimber);
      arm.position.set(sx, lY + 0.42, sz * (bastionD * 0.5 + 0.26));
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.62, 6), mats.lanternGlow);
      bulb.position.set(sx, lY, lZ);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 6), mats.greyRidge);
      cap.position.set(sx, lY + 0.36, lZ);
      root.add(arm, bulb, cap);
    }
  }

  // Twin Military Banners atop the Grand Pass Bastion flanks
  const flags = [];
  for (const sx of [-11.8, 11.8]) {
    const b = buildMilitaryBanner(THREE, mats, { height: 6.4 });
    b.group.position.set(sx, battTopY, bastionD * 0.5 - 1.2);
    root.add(b.group);
    flags.push(b.flag);
  }

  return { group: root, flags };
}

/**
 * 3. Qi Jiguang Multi-Story Hollow Brick Watchtower (`明代双层空心敌台`)
 * Straddles the Great Wall ridge cleanly with:
 *   - Deep battered granite foundation skirt (never floats on steep peaks!)
 *   - Brick lower fortress chamber with arched arrow embrasures (`券窗`)
 *   - Upper crenellated battle terrace, curved grey-tile sentry kiosk (`铺房`), Ming cannons & banner
 */
export function buildHollowWatchtower(THREE, mats, {
  x = 76,
  z = -24,
  yaw = 0,
  width = 13.8,
  depth = 11.4,
  bodyH = 10.6,
  hasSentryPavilion = true,
  hasCannons = true,
  hasBanner = true,
} = {}) {
  const root = new THREE.Group();
  const groundY = yanshanHeightAt(x, z);
  root.position.set(x, groundY, z);
  root.rotation.y = yaw;

  // Deep battered granite foundation anchored solidly into peak slope (`-12m` to `+2.8m`)
  const subH = 14.8;
  const subFoundation = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.4, subH, depth + 1.4),
    mats.graniteAshlar
  );
  subFoundation.position.y = -subH * 0.5 + 2.8;
  subFoundation.receiveShadow = true;
  root.add(subFoundation);

  // Main Ming Brick Hollow Chamber (`空心敌台主墩`)
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, depth), mats.mingBrick);
  body.position.y = 2.8 + bodyH * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Carved Stone Cornice Belt around top of lower chamber
  const deckY = 2.8 + bodyH;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.56, 0.44, depth + 0.56), mats.carvedMarble);
  cornice.position.y = deckY + 0.22;
  root.add(cornice);

  // Arched Arrow Embrasure Windows (`券窗`) cleanly placed proud of brick faces (`+0.05m`, zero Z-fighting!)
  const archW = 1.28;
  const archH = 1.85;
  const winBackGeo = new THREE.BoxGeometry(archW, archH, 0.14);
  const winArcGeo = new THREE.CylinderGeometry(archW * 0.5, archW * 0.5, 0.14, 12);
  winArcGeo.rotateX(Math.PI * 0.5);
  const trimArchGeo = new THREE.TorusGeometry(archW * 0.5 + 0.08, 0.11, 6, 14, Math.PI);

  function addArchedWindow(wx, wy, wz, ry) {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = ry;
    const rect = new THREE.Mesh(winBackGeo, mats.darkArchInterior);
    const semi = new THREE.Mesh(winArcGeo, mats.darkArchInterior);
    semi.position.y = archH * 0.5;
    const sill = new THREE.Mesh(new THREE.BoxGeometry(archW + 0.34, 0.22, 0.26), mats.carvedMarble);
    sill.position.y = -archH * 0.5 - 0.08;
    const archTrim = new THREE.Mesh(trimArchGeo, mats.carvedMarble);
    archTrim.position.set(0, archH * 0.5, 0.05);
    wg.add(rect, semi, sill, archTrim);
    root.add(wg);
  }

  const winY = 2.8 + bodyH * 0.58;
  // 3 arched windows on each long face (±Z)
  for (const sz of [1, -1]) {
    for (const wx of [-width * 0.28, 0, width * 0.28]) {
      addArchedWindow(wx, winY, sz * (depth * 0.5 + 0.05), sz > 0 ? 0 : Math.PI);
    }
  }
  // 2 arched windows on each side face (±X)
  for (const sx of [1, -1]) {
    for (const wz of [-depth * 0.22, depth * 0.22]) {
      addArchedWindow(sx * (width * 0.5 + 0.05), winY, wz, sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
    }
  }

  // Upper Crenellated Rooftop Battle Terrace (`楼顶垛口平台`)
  const topFloorY = deckY + 0.44;
  function addCrenellatedEdge(cx, cz, span, isAlongX) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(isAlongX ? span : 0.56, 0.96, isAlongX ? 0.56 : span),
      mats.mingBrick
    );
    base.position.set(cx, topFloorY + 0.48, cz);
    root.add(base);

    const count = Math.max(4, Math.round(span / 2.2));
    for (let i = 0; i < count; i++) {
      const off = -span * 0.44 + (i / Math.max(1, count - 1)) * (span * 0.88);
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(isAlongX ? 1.24 : 0.54, 0.82, isAlongX ? 0.54 : 1.24),
        mats.mingBrick
      );
      m.position.set(isAlongX ? cx + off : cx, topFloorY + 1.36, isAlongX ? cz : cz + off);
      m.castShadow = true;
      root.add(m);
    }
  }
  addCrenellatedEdge(0, depth * 0.5 - 0.30, width - 0.4, true);
  addCrenellatedEdge(0, -depth * 0.5 + 0.30, width - 0.4, true);
  addCrenellatedEdge(width * 0.5 - 0.30, 0, depth - 1.2, false);
  addCrenellatedEdge(-width * 0.5 + 0.30, 0, depth - 1.2, false);

  // Optional Rooftop Ming Sentry Pavilion (`铺房`) with curved grey-tile hip roof!
  if (hasSentryPavilion) {
    const pW = width * 0.54;
    const pD = depth * 0.48;
    const pH = 3.2;
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(pW, pH, pD), mats.mingBrick);
    kiosk.position.set(0, topFloorY + pH * 0.5, 0);
    kiosk.castShadow = true;
    root.add(kiosk);

    const kFrieze = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.32, 0.52, pD + 0.32), mats.xuanziFrieze);
    kFrieze.position.set(0, topFloorY + pH - 0.16, 0);
    root.add(kFrieze);

    for (const sz of [-1, 1]) {
      const door = new THREE.Mesh(new THREE.PlaneGeometry(pW * 0.62, pH * 0.68), mats.latticeWindow);
      door.position.set(0, topFloorY + pH * 0.42, sz * (pD * 0.5 + 0.05));
      if (sz < 0) door.rotation.y = Math.PI;
      root.add(door);
    }

    const kRoofY = topFloorY + pH + 0.14;
    const kRoof = new THREE.Mesh(
      createMingRoofGeometry(THREE, {
        baseW: pW + 2.4,
        baseD: pD + 2.2,
        ridgeW: pW * 0.58,
        height: 2.05,
        eaveFlare: 0.65,
        cornerLift: 0.68,
        segU: 10,
        segV: 5,
      }),
      mats.greyRoofTile
    );
    kRoof.position.y = kRoofY;
    kRoof.castShadow = true;
    const kRidge = new THREE.Mesh(new THREE.BoxGeometry(pW * 0.58 + 0.3, 0.30, 0.30), mats.greyRidge);
    kRidge.position.y = kRoofY + 2.18;
    root.add(kRoof, kRidge);
  }

  // Ming Cast-Iron Cannons on Rooftop Terrace
  if (hasCannons) {
    const c1 = buildMingCannon(THREE, mats);
    c1.position.set(-width * 0.34, topFloorY, -depth * 0.28);
    c1.rotation.y = Math.PI;
    const c2 = buildMingCannon(THREE, mats);
    c2.position.set(width * 0.34, topFloorY, -depth * 0.28);
    c2.rotation.y = Math.PI;
    root.add(c1, c2);
  }

  // Fluttering Ming Banner
  let flag = null;
  if (hasBanner) {
    const b = buildMilitaryBanner(THREE, mats, { height: 5.8 });
    b.group.position.set(width * 0.38, topFloorY, depth * 0.34);
    root.add(b.group);
    flag = b.flag;
  }

  return { group: root, flag };
}

/**
 * 4. Independent Peak Beacon Signal Tower (`孤峰烽火台与狼烟`)
 * Tall tapered stone-and-brick lookout tower with blazing firebox & animated drifting wolf-smoke plumes!
 */
export function buildBeaconTower(THREE, mats, { x = -34, z = -68 } = {}) {
  const root = new THREE.Group();
  root.name = 'great_wall_beacon_tower';
  const groundY = yanshanHeightAt(x, z);
  root.position.set(x, groundY, z);

  // Deep granite foundation pedestal
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(11.6, 14.0, 11.6), mats.graniteAshlar);
  foundation.position.y = -4.5;
  foundation.receiveShadow = true;
  root.add(foundation);

  // Tapered square brick shaft (4-sided frustum rotated 45° so faces align to ±X / ±Z)
  const shaftH = 12.6;
  const shaftGeo = new THREE.CylinderGeometry(5.8, 7.2, shaftH, 4, 1);
  shaftGeo.rotateY(Math.PI * 0.25);
  const shaft = new THREE.Mesh(shaftGeo, mats.mingBrick);
  shaft.position.y = 2.5 + shaftH * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  root.add(shaft);

  const deckY = 2.5 + shaftH;
  const topW = 8.4;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.6, 0.45, topW + 0.6), mats.carvedMarble);
  cornice.position.y = deckY + 0.22;
  root.add(cornice);

  // Rooftop crenellations
  const floorY = deckY + 0.45;
  for (let side = 0; side < 4; side++) {
    const sg = new THREE.Group();
    sg.rotation.y = side * Math.PI * 0.5;
    const base = new THREE.Mesh(new THREE.BoxGeometry(topW, 0.92, 0.52), mats.mingBrick);
    base.position.set(0, floorY + 0.46, topW * 0.5 - 0.26);
    sg.add(base);
    for (let i = 0; i < 4; i++) {
      const mx = -topW * 0.36 + (i / 3) * (topW * 0.72);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.78, 0.50), mats.mingBrick);
      m.position.set(mx, floorY + 1.28, topW * 0.5 - 0.26);
      sg.add(m);
    }
    root.add(sg);
  }

  // Stone Firebox Hearth (`烟灶`) + Stacked Timber + Layered Glowing Flame Core (`烽火`)
  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.25, 1.35, 8), mats.graniteAshlar);
  hearth.position.y = floorY + 0.68;
  root.add(hearth);

  const fireGroup = new THREE.Group();
  fireGroup.position.set(0, floorY + 1.32, 0);
  const mainFlame = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.4, 8), mats.beaconFire);
  mainFlame.position.y = 1.65;
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.35, 7), mats.beaconFire);
  flameL.position.set(-0.55, 1.15, 0.25);
  flameL.rotation.z = 0.22;
  const flameR = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.15, 7), mats.beaconFire);
  flameR.position.set(0.58, 1.05, -0.22);
  flameR.rotation.z = -0.18;
  fireGroup.add(mainFlame, flameL, flameR);
  root.add(fireGroup);

  // Rising Billowing Wolf-Smoke Plumes (`千里狼烟`) animated smoothly in wall_model.js
  const smokePuffs = [];
  const smokeGeo = new THREE.DodecahedronGeometry(1.4, 1);
  for (let i = 0; i < 9; i++) {
    const puff = new THREE.Mesh(smokeGeo, mats.wolfSmoke);
    puff.userData.phase = i / 9;
    puff.userData.baseY = floorY + 3.4;
    root.add(puff);
    smokePuffs.push(puff);
  }

  return { group: root, fireGroup, smokePuffs, worldFirePos: new THREE.Vector3(x, groundY + floorY + 3.0, z) };
}

/**
 * 5. Yanshan Mountain Range, Valley Caravan Road, Alpine Pine & Autumn Red-Maple Groves (`燕山秋林与关沟古道`)
 */
export function buildYanshanLandscape(THREE, mats, { wallCurves = [] } = {}) {
  const group = new THREE.Group();
  group.name = 'yanshan_mountain_landscape';

  // A. Sculpted Yanshan Mountain Terrain Mesh (`440m × 440m`) with rich alpine vertex colors
  const size = 440;
  const segs = 136;
  const tGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  tGeo.rotateX(-Math.PI * 0.5);

  const pos = tGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const col = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = yanshanHeightAt(x, z);
    pos.setY(i, y);

    // Estimate local steepness for realistic exposed granite crags vs lush autumn/pine slopes
    const hx = yanshanHeightAt(x + 2.5, z);
    const hz = yanshanHeightAt(x, z + 2.5);
    const slope = Math.hypot(hx - y, hz - y) / 2.5;

    const n1 = Math.sin(x * 0.06 + z * 0.05) * 0.5 + 0.5;
    const n2 = Math.cos(x * 0.11 - z * 0.09) * 0.5 + 0.5;

    if (slope > 0.62) {
      // Steep weathered Yanshan granite cliff face
      col.setRGB(0.46 + n1 * 0.10, 0.44 + n1 * 0.09, 0.40 + n1 * 0.08);
    } else if (y > 40) {
      // High rocky windswept ridge crest
      col.setRGB(0.42 + n2 * 0.10, 0.43 + n1 * 0.08, 0.35 + n1 * 0.07);
    } else if (n1 > 0.66 && y > 15) {
      // Iconic Badaling Northern Autumn sumac/amber hillsides (`八达岭秋红`)
      col.setRGB(0.50 + n2 * 0.14, 0.34 + n1 * 0.08, 0.20 + n2 * 0.04);
    } else {
      // Deep mountain pine-green & olive alpine scrub
      col.setRGB(0.24 + n1 * 0.08, 0.35 + n2 * 0.10, 0.21 + n1 * 0.05);
    }

    // Subtle dusty ochre earth along the Guan-Gou Pass road floor
    const valleyX = Math.sin(z * 0.014) * 9.0 * smoothstep(18, 95, Math.abs(z));
    const roadMask = 1 - smoothstep(3.5, 9.5, Math.abs(x - valleyX));
    if (roadMask > 0.01) {
      col.lerp(new THREE.Color(0.56, 0.52, 0.45), roadMask * 0.65);
    }

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  tGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  tGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(tGeo, mats.mountainTerrain);
  terrain.receiveShadow = true;
  group.add(terrain);

  // B. Winding Cobblestone Guan-Gou Caravan Pass Road (`关沟古道`) threading cleanly through the vaulted Pass Archway!
  const roadPts = [];
  for (let i = 0; i <= 40; i++) {
    const z = -125 + (i / 40) * 250;
    const x = Math.sin(z * 0.014) * 9.0 * smoothstep(18, 95, Math.abs(z));
    const y = yanshanHeightAt(x, z) + 0.12;
    roadPts.push(new THREE.Vector3(x, y, z));
  }
  const roadPos = [];
  const roadUv = [];
  const roadIdx = [];
  const roadHalfW = 2.65;
  for (let i = 0; i < roadPts.length; i++) {
    const p = roadPts[i];
    const pNext = roadPts[Math.min(roadPts.length - 1, i + 1)];
    const pPrev = roadPts[Math.max(0, i - 1)];
    const tx = pNext.x - pPrev.x;
    const tz = pNext.z - pPrev.z;
    const len = Math.hypot(tx, tz) || 1;
    const nx = -tz / len;
    const nz = tx / len;
    roadPos.push(
      p.x - nx * roadHalfW, p.y, p.z - nz * roadHalfW,
      p.x + nx * roadHalfW, p.y, p.z + nz * roadHalfW
    );
    roadUv.push(0, i * 0.6, 1, i * 0.6);
    if (i < roadPts.length - 1) {
      const a = i * 2;
      roadIdx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUv, 2));
  roadGeo.setIndex(roadIdx);
  roadGeo.computeVertexNormals();
  const roadMesh = new THREE.Mesh(roadGeo, mats.cobbleRoad);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // C. Organic 3-Tier Alpine Pines & Vivid Autumn Red-Maple Groves (`InstancedMesh`, never clipping wall or road!)
  const wallSamples = [];
  for (const c of wallCurves) {
    for (let i = 0; i <= 50; i++) {
      wallSamples.push(c.getPointAt(i / 50));
    }
  }

  function isClearForTree(x, z) {
    // Keep Grand Pass plaza & archway road clear
    if (Math.abs(x) < 22 && Math.abs(z) < 22) return false;
    const valleyX = Math.sin(z * 0.014) * 9.0 * smoothstep(18, 95, Math.abs(z));
    if (Math.abs(x - valleyX) < 7.8) return false;
    // Keep beacon tower peak top clear
    if (Math.hypot(x - -34, z - -68) < 11.5) return false;
    // Keep Great Wall spline corridor strictly clear
    for (let i = 0; i < wallSamples.length; i++) {
      const wp = wallSamples[i];
      if (Math.hypot(x - wp.x, z - wp.z) < 9.5) return false;
    }
    return true;
  }

  const pineList = [];
  const autumnList = [];
  for (let i = 0; i < 420; i++) {
    const r1 = Math.sin(i * 12.9898 + 4.14) * 43758.5453;
    const r2 = Math.sin(i * 78.233 + 1.91) * 43758.5453;
    const r3 = Math.sin(i * 39.425 + 7.23) * 43758.5453;
    const u1 = r1 - Math.floor(r1);
    const u2 = r2 - Math.floor(r2);
    const u3 = r3 - Math.floor(r3);

    const x = (u1 - 0.5) * 320;
    const z = (u2 - 0.5) * 280;
    if (!isClearForTree(x, z)) continue;

    const y = yanshanHeightAt(x, z);
    const scale = 0.72 + u3 * 0.78;
    const yaw = u1 * Math.PI * 2;
    if (u3 > 0.64) {
      autumnList.push({ x, y, z, scale, yaw, tint: u2 });
    } else {
      pineList.push({ x, y, z, scale, yaw, tint: u2 });
    }
  }

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();

  // 3-Tier Organic Alpine Pines (trunk + 3 organic irregular foliage crowns)
  if (pineList.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 3.0, 6);
    const crownLowGeo = new THREE.DodecahedronGeometry(2.15, 0);
    const crownMidGeo = new THREE.DodecahedronGeometry(1.62, 0);
    const crownTopGeo = new THREE.DodecahedronGeometry(1.02, 0);

    const tInst = new THREE.InstancedMesh(trunkGeo, mats.bark, pineList.length);
    const lInst = new THREE.InstancedMesh(crownLowGeo, mats.pineFoliage, pineList.length);
    const mInst = new THREE.InstancedMesh(crownMidGeo, mats.pineFoliage, pineList.length);
    const uInst = new THREE.InstancedMesh(crownTopGeo, mats.pineFoliage, pineList.length);

    pineList.forEach((p, idx) => {
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.position.set(p.x, p.y + 1.3 * p.scale, p.z);
      dummy.updateMatrix();
      tInst.setMatrixAt(idx, dummy.matrix);

      dummy.scale.set(p.scale * 1.12, p.scale * 0.68, p.scale * 1.12);
      dummy.position.set(p.x, p.y + 2.9 * p.scale, p.z);
      dummy.updateMatrix();
      lInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(0.08, p.yaw + 1.1, 0);
      dummy.scale.set(p.scale * 1.04, p.scale * 0.70, p.scale * 1.04);
      dummy.position.set(p.x, p.y + 4.4 * p.scale, p.z);
      dummy.updateMatrix();
      mInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(-0.06, p.yaw + 2.3, 0);
      dummy.scale.set(p.scale * 0.92, p.scale * 0.78, p.scale * 0.92);
      dummy.position.set(p.x, p.y + 5.7 * p.scale, p.z);
      dummy.updateMatrix();
      uInst.setMatrixAt(idx, dummy.matrix);

      cTmp.setHSL(0.34 + p.tint * 0.05, 0.30, 0.22 + p.tint * 0.10);
      lInst.setColorAt(idx, cTmp);
      mInst.setColorAt(idx, cTmp);
      uInst.setColorAt(idx, cTmp);
    });

    for (const inst of [tInst, lInst, mInst, uInst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.castShadow = true;
      group.add(inst);
    }
  }

  // Vivid Northern Autumn Red-Maple & Golden Sumac Trees (`八达岭秋红叶`)
  if (autumnList.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.30, 2.6, 6);
    const canopyGeo = new THREE.DodecahedronGeometry(2.05, 1);
    const subCanopyGeo = new THREE.DodecahedronGeometry(1.42, 1);

    const tInst = new THREE.InstancedMesh(trunkGeo, mats.bark, autumnList.length);
    const cInst = new THREE.InstancedMesh(canopyGeo, mats.autumnFoliage, autumnList.length);
    const sInst = new THREE.InstancedMesh(subCanopyGeo, mats.autumnFoliage, autumnList.length);

    autumnList.forEach((a, idx) => {
      dummy.rotation.set(0, a.yaw, 0);
      dummy.scale.set(a.scale, a.scale, a.scale);
      dummy.position.set(a.x, a.y + 1.15 * a.scale, a.z);
      dummy.updateMatrix();
      tInst.setMatrixAt(idx, dummy.matrix);

      dummy.scale.set(a.scale * 1.15, a.scale * 0.76, a.scale * 1.12);
      dummy.position.set(a.x, a.y + 3.2 * a.scale, a.z);
      dummy.updateMatrix();
      cInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(a.x + Math.cos(a.yaw) * 0.75 * a.scale, a.y + 4.15 * a.scale, a.z + Math.sin(a.yaw) * 0.75 * a.scale);
      dummy.scale.set(a.scale * 0.96, a.scale * 0.72, a.scale * 0.96);
      dummy.updateMatrix();
      sInst.setMatrixAt(idx, dummy.matrix);

      // Crimson-russet to golden-ochre northern autumn leaf variation
      cTmp.setHSL(0.03 + a.tint * 0.08, 0.62, 0.38 + a.tint * 0.14);
      cInst.setColorAt(idx, cTmp);
      sInst.setColorAt(idx, cTmp);
    });

    for (const inst of [tInst, cInst, sInst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.castShadow = true;
      group.add(inst);
    }
  }

  // D. Drifting Yanshan Mountain Valley Clouds (`群峰流云雾海`)
  const cloudGroup = new THREE.Group();
  const cloudGeo = new THREE.DodecahedronGeometry(14, 1);
  const clouds = [];
  for (let i = 0; i < 14; i++) {
    const cg = new THREE.Mesh(cloudGeo, mats.cloudMist);
    const sx = 1.6 + (i % 3) * 0.55;
    const sy = 0.24 + (i % 2) * 0.08;
    const sz = 1.2 + (i % 4) * 0.32;
    cg.scale.set(sx, sy, sz);
    const baseX = -150 + (i / 13) * 300;
    const baseZ = -110 + ((i * 57) % 190);
    const baseY = 26 + (i % 5) * 7.5;
    cg.position.set(baseX, baseY, baseZ);
    cg.userData = { baseX, baseY, baseZ, speed: 0.9 + (i % 4) * 0.35 };
    cloudGroup.add(cg);
    clouds.push(cg);
  }
  group.add(cloudGroup);

  return { group, clouds, cloudGroup };
}
