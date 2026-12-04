/**
 * Great Wall of China — Juyongguan & Badaling Pass (万里长城 · 居庸关与八达岭雄关)
 * Museum-Grade Procedural Architectural Geometry Builders
 *
 * Upgraded Architectural & Military Engineering Details (Zero Clipping / Zero Z-Fighting):
 *   1. Shared `yanshanHeightAt(x, z)` Mountain Terrain + Sculpted Granite Cliff Crag Outcrops (`燕山奇峰怪石`)
 *   2. Continuous Serpentine Great Wall (`盘龙城墙`) with:
 *      - Battered granite ashlar foundation & Ming brick curtain walls
 *      - Stepped flagstone rampart stairs (`好汉坡跺道石阶`) on steep mountain climbs
 *      - Detailed sawtooth merlons (`雉堞垛口`) with brick coping caps (`压顶砖`) & arrow loopholes (`射孔`)
 *      - Tactical transverse obstacle shield-walls (`挡马墙 / 障墙`) across steep ramparts
 *      - Carved stone drainage spouts (`吐水嘴`) & night-patrol fortress lanterns
 *   3. Complete Juyongguan Grand Pass Complex (`居庸关雄关与北瓮城双门体系`):
 *      - Main Vaulted Gatehouse (`天下第一雄关`) + Two-Tier Xieshan Watchtower with upper colonnade & exposed rafters
 *      - Twin Carved White Marble Guardian Lions (`汉白玉守门石狮`), `居庸叠翠` Imperial Stele Kiosk & Bronze Cauldron
 *      - Curved Horseshoe Northern Barbican (`半圆形北瓮城 / 月城`) + Outer `北门锁钥` Gatehouse + Twin Horse Ramps (`登城马道`)
 *   4. Yuan-Dynasty Cloud Platform of Juyongguan (`居庸关云台 · 1345 元代汉白玉过街塔基`) straddling the Guan-Gou Road
 *   5. Qi Jiguang Hollow Brick Watchtowers (`戚继光双层空心敌台`) with walkway portals (`骑墙券门`), cannons & shot pyramids
 *   6. Five-Hearth Frontier Beacon Complex (`孤峰主烽燧与五路烟墩`) + Distant Horizon Signal Fires (`烽火连绵`)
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

export function guanGouRoadCenterX(z) {
  return Math.sin(z * 0.014) * 9.0 * smoothstep(18, 95, Math.abs(z));
}

/**
 * Shared Yanshan Mountain Height Function (`燕山山脊高程场`).
 * Levels the Grand Pass + Northern Barbican (`z ∈ [-38, +15]`) cleanly at y = 10.0,
 * carves the Guan-Gou Pass Gorge (`关沟古道`), and flattens a clean terrace at z = 64 for Cloud Platform (`云台`).
 */
export function yanshanHeightAt(x, z) {
  let h = 10.0;

  // Dramatic West Ridge peaks
  h += gaussian2D(x, z, -56, -18, 42, 34, 24.5);
  h += gaussian2D(x, z, -108, 12, 46, 38, 35.5);
  h += gaussian2D(x, z, -162, -26, 56, 48, 42.0);
  h += gaussian2D(x, z, -96, -78, 52, 44, 34.0);

  // Dramatic East Ridge "Hero Slope" (`好汉坡` -> `北八楼`)
  h += gaussian2D(x, z, 38, -12, 32, 30, 17.5);
  h += gaussian2D(x, z, 76, -24, 38, 34, 35.5);
  h += gaussian2D(x, z, 118, -8, 36, 34, 26.5);
  h += gaussian2D(x, z, 158, -32, 48, 44, 42.5);

  // Independent Northern Beacon Peak (`孤峰烽火台`)
  h += gaussian2D(x, z, -34, -68, 28, 26, 31.5);

  // Distant outer Yanshan mountain ranges
  h += gaussian2D(x, z, 32, -138, 68, 46, 52.0);
  h += gaussian2D(x, z, -120, -142, 74, 52, 56.0);
  h += gaussian2D(x, z, 148, -124, 64, 48, 54.0);
  h += gaussian2D(x, z, -148, 96, 62, 50, 32.0);
  h += gaussian2D(x, z, 132, 92, 62, 48, 30.0);

  // Organic alpine ridge crag detail
  h +=
    Math.sin(x * 0.042 + z * 0.031) * 2.4 +
    Math.cos(x * 0.075 - z * 0.062) * 1.45 +
    Math.sin(x * 0.13 + z * 0.11) * 0.55;

  // Carve smooth Guan-Gou Valley Pass Road (`关沟古道`)
  const valleyCenterX = guanGouRoadCenterX(z);
  const valleyDist = Math.abs(x - valleyCenterX);
  const valleyMask = 1 - smoothstep(10.5, 34.0, valleyDist);
  const valleyFloorY = 10.0 - smoothstep(38, 155, z) * 3.0 - smoothstep(42, 155, -z) * 1.8;
  h = h * (1 - valleyMask * 0.95) + valleyFloorY * (valleyMask * 0.95);

  // Guarantee exact flat plaza under Grand Pass Forecourt + Gatehouse + Northern Horseshoe Barbican (`z ∈ [-35, +15]`)
  const passDist = Math.hypot(x / 20.5, (z + 10.0) / 31.0);
  const passFlat = 1 - smoothstep(0.84, 1.32, passDist);
  h = h * (1 - passFlat) + 10.0 * passFlat;

  // Guarantee clean flat pocket around Juyongguan Cloud Platform (`云台` at z = 64)
  const ytX = guanGouRoadCenterX(64.0);
  const ytTargetY = 10.0 - smoothstep(38, 155, 64.0) * 3.0;
  const ytDist = Math.hypot((x - ytX) / 11.0, (z - 64.0) / 10.5);
  const ytFlat = 1 - smoothstep(0.65, 1.30, ytDist);
  h = h * (1 - ytFlat) + ytTargetY * ytFlat;

  return Math.max(4.5, h);
}

/**
 * Custom Curved Ming Roof Geometry (`歇山/庑殿飞檐顶`)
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
 * Perimeter Lower Skirt Roof (`重檐下檐飞翼`)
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
 * Helper: Curved Hip Ridges, Marching Beasts, Upturned Tips & Wind-Bells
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

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.56, 6), mats.gildedBronze);
    tip.position.set(ox, yBottom + cornerLift + 0.34, oz);
    tip.rotation.z = -sx * 0.36;
    tip.rotation.x = sz * 0.36;
    parent.add(tip);

    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 6), mats.gildedBronze);
    bell.position.set(ox * 0.985, yBottom + cornerLift - 0.22, oz * 0.985);
    parent.add(bell);

    for (let b = 0; b < beastCount; b++) {
      const t = 0.92 - (b / Math.max(1, beastCount)) * 0.30;
      const pos = curve.getPoint(t);
      const tan = curve.getTangent(t);
      beastPositions.push({ pos, yaw: Math.atan2(tan.x, tan.z), sc: b === 0 ? 1.18 : 0.86 });
    }
  }

  if (beastPositions.length > 0) {
    const bGeo = new THREE.ConeGeometry(0.12, 0.38, 5);
    bGeo.translate(0, 0.19, 0);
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
 * Helper: Instanced 3D Dougong Brackets + Exposed Eave Rafter Tails (`檐椽飞椽`)
 * Strictly tucked below `eaveY` (`yBase + height * 0.68`) so zero rafters ever pierce roof tiles!
 */
function addMingDougongAndRafters(THREE, parent, mats, {
  width,
  depth,
  yBase,
  height = 0.72,
  overhang = 1.95,
  spacing = 1.75,
}) {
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

  const lowGeo = new THREE.BoxGeometry(0.34, height * 0.42, 0.68);
  const upGeo = new THREE.BoxGeometry(0.54, height * 0.34, 1.12);
  const lowInst = new THREE.InstancedMesh(lowGeo, mats.dougongJade, items.length);
  const upInst = new THREE.InstancedMesh(upGeo, mats.crimsonLacquer, items.length);
  const dummy = new THREE.Object3D();

  items.forEach(({ x, z, ry }, idx) => {
    const dx = Math.sin(ry);
    const dz = Math.cos(ry);
    dummy.position.set(x + dx * 0.24, yBase + height * 0.22, z + dz * 0.24);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lowInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x + dx * 0.52, yBase + height * 0.60, z + dz * 0.52);
    dummy.updateMatrix();
    upInst.setMatrixAt(idx, dummy.matrix);
  });

  lowInst.instanceMatrix.needsUpdate = true;
  upInst.instanceMatrix.needsUpdate = true;
  lowInst.computeBoundingSphere();
  upInst.computeBoundingSphere();
  parent.add(lowInst, upInst);

  // Exposed Eave Rafter Tails (`飞椽`)
  const rSpacing = Math.max(0.75, spacing * 0.44);
  const rnx = Math.max(8, Math.round((width + overhang) / rSpacing));
  const rnz = Math.max(6, Math.round((depth + overhang) / rSpacing));
  const rafters = [];

  for (let i = 0; i <= rnx; i++) {
    const x = -(hw + overhang * 0.36) + (i / rnx) * (width + overhang * 0.72);
    rafters.push({ x, z: hd + overhang * 0.38, ry: 0 });
    rafters.push({ x, z: -(hd + overhang * 0.38), ry: Math.PI });
  }
  for (let j = 1; j < rnz; j++) {
    const z = -(hd + overhang * 0.36) + (j / rnz) * (depth + overhang * 0.72);
    rafters.push({ x: hw + overhang * 0.38, z, ry: Math.PI * 0.5 });
    rafters.push({ x: -(hw + overhang * 0.38), z, ry: -Math.PI * 0.5 });
  }

  const rGeo = new THREE.BoxGeometry(0.13, 0.15, overhang * 0.78);
  const rInst = new THREE.InstancedMesh(rGeo, mats.rafterWood, rafters.length);
  rafters.forEach(({ x, z, ry }, idx) => {
    dummy.position.set(x, yBase + height * 0.68, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rInst.setMatrixAt(idx, dummy.matrix);
  });
  rInst.instanceMatrix.needsUpdate = true;
  rInst.computeBoundingSphere();
  parent.add(rInst);
}

/**
 * Helper: Cast-Iron Ming Fortress Cannon (`红夷大炮`) + Stacked Iron Shot Pyramid (`铁弹丸垛`)
 */
function buildMingCannon(THREE, mats, { withShotPile = true } = {}) {
  const g = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.15, 10), mats.castIronCannon);
  barrel.rotation.x = Math.PI * 0.5;
  barrel.position.set(0, 0.68, 0.24);
  const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), mats.castIronCannon);
  muzzle.position.set(0, 0.68, 1.30);
  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 12), mats.gildedBronze);
  ringMid.position.set(0, 0.68, 0.15);
  const breech = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), mats.castIronCannon);
  breech.position.set(0, 0.68, -0.84);

  const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 1.32), mats.darkTimber);
  carriage.position.set(0, 0.34, -0.05);
  g.add(barrel, muzzle, ringMid, breech, carriage);

  for (const sx of [-0.37, 0.37]) {
    for (const sz of [-0.42, 0.36]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 10), mats.darkTimber);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(sx, 0.22, sz);
      g.add(wheel);
    }
  }

  if (withShotPile) {
    const ballGeo = new THREE.SphereGeometry(0.10, 8, 6);
    const offsets = [
      [-0.10, 0.10, -0.10],
      [0.10, 0.10, -0.10],
      [-0.10, 0.10, 0.10],
      [0.10, 0.10, 0.10],
      [0.0, 0.25, 0.0],
    ];
    for (const [bx, by, bz] of offsets) {
      const ball = new THREE.Mesh(ballGeo, mats.castIronCannon);
      ball.position.set(0.76 + bx, by, -0.15 + bz);
      g.add(ball);
    }
  }
  return g;
}

/**
 * Helper: Carved White Marble Guardian Lion (`汉白玉守门石狮`) on Sumeru Plinth
 */
function buildMarbleGuardianLion(THREE, mats, { side = 1 } = {}) {
  const g = new THREE.Group();
  // Carved Sumeru pedestal
  const plinthBot = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.38, 1.86), mats.graniteAshlar);
  plinthBot.position.y = 0.19;
  const plinthWaist = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.62, 1.62), mats.marbleRelief);
  plinthWaist.position.y = 0.69;
  const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.26, 1.82), mats.carvedMarble);
  plinthCap.position.y = 1.13;
  g.add(plinthBot, plinthWaist, plinthCap);

  // Seated muscular lion body, chest, mane head, curly tail & embroidered ball/cub
  const y0 = 1.26;
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mats.carvedMarble);
  haunch.scale.set(0.92, 1.15, 1.08);
  haunch.position.set(0, y0 + 0.46, -0.18);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.96, 10), mats.carvedMarble);
  chest.position.set(0, y0 + 0.78, 0.12);
  chest.rotation.x = -0.22;

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), mats.carvedMarble);
  head.position.set(0, y0 + 1.38, 0.26);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.34), mats.carvedMarble);
  snout.position.set(0, y0 + 1.30, 0.52);

  for (const lx of [-0.24, 0.24]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.88, 8), mats.carvedMarble);
    leg.position.set(lx, y0 + 0.44, 0.38);
    g.add(leg);
  }

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mats.marbleRelief);
  orb.position.set(side * 0.22, y0 + 0.18, 0.56);

  g.add(haunch, chest, head, snout, orb);
  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

/**
 * Helper: Fluttering Ming / Qi Military Banner (`明字 / 戚字帅旗`)
 */
function buildMilitaryBanner(THREE, mats, { height = 6.2, variant = 'ming' } = {}) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, height, 8), mats.darkTimber);
  pole.position.y = height * 0.5;
  const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.46, 6), mats.gildedBronze);
  spearTip.position.y = height + 0.22;

  const flagGeo = new THREE.PlaneGeometry(1.75, 2.35, 6, 2);
  flagGeo.translate(0.90, 0, 0);
  const flag = new THREE.Mesh(flagGeo, variant === 'qi' ? mats.bannerQi : mats.bannerMing);
  flag.position.set(0, height - 1.35, 0);
  flag.userData.isFlutterFlag = true;
  flag.userData.basePositions = new Float32Array(flagGeo.attributes.position.array);

  g.add(pole, spearTip, flag);
  return { group: g, flag };
}

/**
 * 1. Continuous Spline-Following Great Wall Builder (`盘龙长城 · 好汉坡石阶 · 雉堞射孔 · 挡马障墙`)
 */
export function buildGreatWallBranch(THREE, mats, {
  controlPointsXZ = [],
  watchtowerZones = [],
  wallHeight = 8.6,
  baseWidth = 6.8,
  topWidth = 5.3,
  foundationDrop = 10.8,
  samples = 84,
  outerNormalSign = -1,
  includeStartCap = true,
  includeEndCap = true,
  includeObstacleWalls = true,
} = {}) {
  const wallBodyGroup = new THREE.Group();
  const crenellationGroup = new THREE.Group();
  const lanternGroup = new THREE.Group();
  // Kept visible during Stages 2–4 before Watchtowers appear (`step < 6.85`), then hidden inside watchtower footprints!
  const watchtowerCutoutStairGroup = new THREE.Group();
  const watchtowerCutoutCrenGroup = new THREE.Group();
  wallBodyGroup.add(watchtowerCutoutStairGroup);
  crenellationGroup.add(watchtowerCutoutCrenGroup);

  const pts3 = controlPointsXZ.map(([x, z]) => new THREE.Vector3(x, yanshanHeightAt(x, z), z));
  const curve = new THREE.CatmullRomCurve3(pts3, false, 'catmullrom', 0.35);

  const hTop = topWidth * 0.5;
  const hMid = (baseWidth + topWidth) * 0.25;
  const hBot = baseWidth * 0.5 + 0.55;

  const curveLen = curve.getLength();
  const frames = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const hLen = Math.hypot(tan.x, tan.z) || 1;
    const tx = tan.x / hLen;
    const tz = tan.z / hLen;
    const nx = -tz * outerNormalSign;
    const nz = tx * outerNormalSign;

    // Sample terrain across the FULL wall width so cross-slopes never poke into the brick face or rampart deck!
    const gCenter = yanshanHeightAt(p.x, p.z);
    const gOuter = yanshanHeightAt(p.x + nx * (hBot + 0.75), p.z + nz * (hBot + 0.75));
    const gInner = yanshanHeightAt(p.x - nx * (hBot + 0.75), p.z - nz * (hBot + 0.75));
    const groundMax = Math.max(gCenter, gOuter, gInner);
    const groundMin = Math.min(gCenter, gOuter, gInner);

    frames.push({
      t,
      dist: t * curveLen,
      x: p.x,
      z: p.z,
      groundY: gCenter,
      groundMax,
      groundMin,
      topY: groundMax + wallHeight,
      midY: groundMax + wallHeight * 0.42,
      botY: groundMin - foundationDrop,
      tx,
      tz,
      nx,
      nz,
      yaw: Math.atan2(tx, tz),
    });
  }

  for (let pass = 0; pass < 4; pass++) {
    for (let i = 1; i < frames.length - 1; i++) {
      const avg = (frames[i - 1].topY + frames[i].topY * 2 + frames[i + 1].topY) * 0.25;
      frames[i].topY = Math.max(frames[i].groundMax + wallHeight * 0.88, avg);
    }
  }
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    f.midY = Math.min(f.topY - 2.4, Math.max(f.groundMax + 1.85, f.topY - wallHeight * 0.56));
    f.botY = f.groundMin - foundationDrop;
  }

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

  // Exact 6-vertex solid cross-section end-wall cap (seals both start & end watertight — zero hollow shell!)
  function addCrossSectionCap(f, isStart) {
    const wantPlusT = !isStart;
    const flip = (outerNormalSign > 0) === wantPlusT;

    function buildTrapQuad(wBot, yBot, wTop, yTop, mat) {
      const p0 = [f.x - f.nx * wBot, yBot, f.z - f.nz * wBot];
      const p1 = [f.x + f.nx * wBot, yBot, f.z + f.nz * wBot];
      const p2 = [f.x + f.nx * wTop, yTop, f.z + f.nz * wTop];
      const p3 = [f.x - f.nx * wTop, yTop, f.z - f.nz * wTop];
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([...p0, ...p1, ...p2, ...p3], 3));
      const hSpan = Math.max(0.5, yTop - yBot);
      g.setAttribute(
        'uv',
        new THREE.Float32BufferAttribute(
          [0, 0, wBot * 0.32, 0, wTop * 0.32, hSpan * 0.24, 0, hSpan * 0.24],
          2
        )
      );
      g.setIndex(flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      wallBodyGroup.add(m);
    }

    buildTrapQuad(hBot, f.botY, hMid, f.midY, mats.graniteAshlar);
    buildTrapQuad(hMid, f.midY, hTop, f.topY, mats.mingBrick);
  }

  const outerBaseGeo = buildStripGeometry(
    (f) => [f.x + f.nx * hBot, f.botY, f.z + f.nz * hBot],
    (f) => [f.x + f.nx * hMid, f.midY, f.z + f.nz * hMid],
    0.12,
    0.18,
    outerNormalSign < 0
  );
  const innerBaseGeo = buildStripGeometry(
    (f) => [f.x - f.nx * hBot, f.botY, f.z - f.nz * hBot],
    (f) => [f.x - f.nx * hMid, f.midY, f.z - f.nz * hMid],
    0.12,
    0.18,
    outerNormalSign > 0
  );
  const outerBrickGeo = buildStripGeometry(
    (f) => [f.x + f.nx * hMid, f.midY, f.z + f.nz * hMid],
    (f) => [f.x + f.nx * hTop, f.topY, f.z + f.nz * hTop],
    0.16,
    0.26,
    outerNormalSign < 0
  );
  const innerBrickGeo = buildStripGeometry(
    (f) => [f.x - f.nx * hMid, f.midY, f.z - f.nz * hMid],
    (f) => [f.x - f.nx * hTop, f.topY, f.z - f.nz * hTop],
    0.16,
    0.26,
    outerNormalSign > 0
  );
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

  if (includeStartCap) addCrossSectionCap(frames[0], true);
  if (includeEndCap) addCrossSectionCap(frames[frames.length - 1], false);

  function sampleWallAt(tNorm) {
    const clamped = Math.max(0, Math.min(1, tNorm));
    const scaled = clamped * (frames.length - 1);
    const fIdx = Math.min(frames.length - 2, Math.floor(scaled));
    const frac = scaled - fIdx;
    const f0 = frames[fIdx];
    const f1 = frames[fIdx + 1];
    const nx = f0.nx + (f1.nx - f0.nx) * frac;
    const nz = f0.nz + (f1.nz - f0.nz) * frac;
    const nLen = Math.hypot(nx, nz) || 1;
    return {
      x: f0.x + (f1.x - f0.x) * frac,
      z: f0.z + (f1.z - f0.z) * frac,
      topY: f0.topY + (f1.topY - f0.topY) * frac,
      unx: nx / nLen,
      unz: nz / nLen,
      yaw: Math.atan2(f1.x - f0.x, f1.z - f0.z),
      slope: Math.atan2(f1.topY - f0.topY, Math.hypot(f1.x - f0.x, f1.z - f0.z) || 1),
    };
  }

  function isInsideWatchtowerFootprint(x, z, extraPad = 0) {
    for (const wt of watchtowerZones) {
      if (Math.hypot(x - wt.x, z - wt.z) < wt.halfSpan + extraPad) return true;
    }
    return false;
  }

  // Continuous Solid Overlapping Masonry Rampart Steps (`实心叠涩好汉坡石阶` — zero floating planks!)
  const mainStairs = [];
  const cutoutStairs = [];
  const treadSpacing = 0.58;
  const totalTreads = Math.max(8, Math.floor(curveLen / treadSpacing));
  for (let st = 0; st < totalTreads; st++) {
    const s0 = sampleWallAt(st / totalTreads);
    const s1 = sampleWallAt((st + 1) / totalTreads);
    const dy = s1.topY - s0.topY;
    if (Math.abs(dy) / treadSpacing < 0.072) continue;

    const cx = (s0.x + s1.x) * 0.5;
    const cz = (s0.z + s1.z) * 0.5;
    const stepTopY = Math.max(s0.topY, s1.topY) + 0.055;
    const stepBotY = Math.min(s0.topY, s1.topY) - 0.32;
    const stepH = stepTopY - stepBotY;
    const item = { x: cx, y: (stepTopY + stepBotY) * 0.5, z: cz, yaw: s0.yaw, sy: stepH };

    if (isInsideWatchtowerFootprint(cx, cz, 0)) {
      cutoutStairs.push(item);
    } else {
      mainStairs.push(item);
    }
  }

  const dummy = new THREE.Object3D();
  const unitStairGeo = new THREE.BoxGeometry(topWidth - 1.08, 1.0, treadSpacing * 1.08);
  function populateStairInstances(list, targetGroup) {
    if (list.length === 0) return;
    const inst = new THREE.InstancedMesh(unitStairGeo, mats.flagstoneDeck, list.length);
    inst.castShadow = true;
    inst.receiveShadow = true;
    list.forEach((tr, i) => {
      dummy.position.set(tr.x, tr.y, tr.z);
      dummy.rotation.set(0, tr.yaw, 0);
      dummy.scale.set(1, tr.sy, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    targetGroup.add(inst);
  }
  populateStairInstances(mainStairs, wallBodyGroup);
  populateStairInstances(cutoutStairs, watchtowerCutoutStairGroup);

  // Sawtooth Crenellations (`锯齿雉堞垛口`), Brick Copings (`压顶砖`), Recessed Loopholes (`射孔`), Spouts & Shield-Walls
  function createCrenBuckets() {
    return {
      parapetOuterLower: [],
      merlonTops: [],
      merlonCopings: [],
      arrowSlits: [],
      innerParapetBlocks: [],
      innerCopings: [],
      drainageSpouts: [],
      spoutGrooves: [],
    };
  }
  const mainCren = createCrenBuckets();
  const cutoutCren = createCrenBuckets();
  const lanternPositions = [];
  const obstacleWallFrames = [];

  const stepSpacing = 2.45;
  const totalSteps = Math.max(4, Math.floor(curveLen / stepSpacing));
  const obstacleTargets = new Set([
    Math.floor(totalSteps * 0.24),
    Math.floor(totalSteps * 0.62),
  ]);

  for (let s = 0; s < totalSteps; s++) {
    const sw = sampleWallAt((s + 0.5) / totalSteps);
    const { x, z, topY, unx, unz, yaw, slope } = sw;
    const inWatchtower = isInsideWatchtowerFootprint(x, z, 0);
    const b = inWatchtower ? cutoutCren : mainCren;

    const ox = x + unx * (hTop - 0.33);
    const oz = z + unz * (hTop - 0.33);
    // Tuck lower parapet 0.16m into deck so sloped walls never show bottom gaps!
    b.parapetOuterLower.push({ x: ox, y: topY + 0.28, z: oz, yaw, slope });
    // Distinct 1.24m tall sawtooth merlon pier with crisp open crenel between piers
    b.merlonTops.push({ x: ox, y: topY + 1.28, z: oz, yaw, slope });
    b.merlonCopings.push({ x: ox, y: topY + 1.95, z: oz, yaw, slope });
    b.arrowSlits.push({ x: ox, y: topY + 1.18, z: oz, yaw, slope });

    const ix = x - unx * (hTop - 0.30);
    const iz = z - unz * (hTop - 0.30);
    b.innerParapetBlocks.push({ x: ix, y: topY + 0.50, z: iz, yaw, slope });
    b.innerCopings.push({ x: ix, y: topY + 1.16, z: iz, yaw, slope });

    if (!inWatchtower && s % 4 === 2) {
      const spYaw = Math.atan2(unx, unz);
      b.drainageSpouts.push({
        x: x + unx * (hTop + 0.26),
        y: topY - 0.14,
        z: z + unz * (hTop + 0.26),
        yaw: spYaw,
      });
      b.spoutGrooves.push({
        x: x + unx * (hTop + 0.28),
        y: topY - 0.04,
        z: z + unz * (hTop + 0.28),
        yaw: spYaw,
      });
    }

    if (!inWatchtower && s % 7 === 3) {
      lanternPositions.push({ x: ix, y: topY + 1.22, z: iz });
    }

    if (includeObstacleWalls && obstacleTargets.has(s) && !isInsideWatchtowerFootprint(x, z, 6.5)) {
      obstacleWallFrames.push({ x, y: topY, z, yaw, slope });
    }
  }

  function addOrientedInstanced(list, geo, mat, parent, { castShadow = true, fixedPitch = null } = {}) {
    if (list.length === 0) return;
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    inst.castShadow = castShadow;
    inst.receiveShadow = true;
    list.forEach((item, i) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(fixedPitch !== null ? fixedPitch : -(item.slope || 0), item.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  const outerLowerGeo = new THREE.BoxGeometry(0.64, 0.86, stepSpacing * 1.08);
  const merlonGeo = new THREE.BoxGeometry(0.60, 1.26, stepSpacing * 0.56);
  const merlonCapGeo = new THREE.BoxGeometry(0.70, 0.15, stepSpacing * 0.60);
  const slitGeo = new THREE.BoxGeometry(0.66, 0.38, 0.18);
  const innerLowerGeo = new THREE.BoxGeometry(0.58, 1.26, stepSpacing * 1.08);
  const innerCapGeo = new THREE.BoxGeometry(0.68, 0.14, stepSpacing * 1.08);
  const spoutBodyGeo = new THREE.BoxGeometry(0.26, 0.20, 0.72);
  const spoutGrooveGeo = new THREE.BoxGeometry(0.12, 0.06, 0.68);

  function flushCrenBuckets(b, targetGroup) {
    addOrientedInstanced(b.parapetOuterLower, outerLowerGeo, mats.mingBrick, targetGroup);
    addOrientedInstanced(b.merlonTops, merlonGeo, mats.mingBrick, targetGroup);
    addOrientedInstanced(b.merlonCopings, merlonCapGeo, mats.copingBrick, targetGroup, { castShadow: false });
    addOrientedInstanced(b.arrowSlits, slitGeo, mats.darkArchInterior, targetGroup, { castShadow: false });
    addOrientedInstanced(b.innerParapetBlocks, innerLowerGeo, mats.mingBrick, targetGroup);
    addOrientedInstanced(b.innerCopings, innerCapGeo, mats.copingBrick, targetGroup, { castShadow: false });
    addOrientedInstanced(b.drainageSpouts, spoutBodyGeo, mats.stoneSpout || mats.graniteAshlar, targetGroup, {
      fixedPitch: 0.10,
    });
    addOrientedInstanced(b.spoutGrooves, spoutGrooveGeo, mats.darkArchInterior, targetGroup, {
      castShadow: false,
      fixedPitch: 0.10,
    });
  }
  flushCrenBuckets(mainCren, crenellationGroup);
  flushCrenBuckets(cutoutCren, watchtowerCutoutCrenGroup);

  // Authentic Vaulted Ming Brick Transverse Shield-Walls (`砖券圭门挡马障墙`) across steep rampart sections
  if (obstacleWallFrames.length > 0) {
    const shW = topWidth - 0.36;
    const shH = 2.68;
    const doorHalfW = 0.82;
    const doorSpringY = 1.42;
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(-shW * 0.5, -0.55);
    shieldShape.lineTo(-doorHalfW, -0.55);
    shieldShape.lineTo(-doorHalfW, doorSpringY);
    shieldShape.absarc(0, doorSpringY, doorHalfW, Math.PI, 0, true);
    shieldShape.lineTo(doorHalfW, -0.55);
    shieldShape.lineTo(shW * 0.5, -0.55);
    shieldShape.lineTo(shW * 0.5, shH);
    shieldShape.lineTo(-shW * 0.5, shH);
    shieldShape.closePath();

    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, { depth: 0.58, bevelEnabled: false, curveSegments: 14 });
    shieldGeo.translate(0, 0, -0.29);

    for (const ow of obstacleWallFrames) {
      const og = new THREE.Group();
      og.position.set(ow.x, ow.y, ow.z);
      og.rotation.y = ow.yaw;
      const wallMesh = new THREE.Mesh(shieldGeo, mats.mingBrick);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(shW + 0.18, 0.18, 0.70), mats.copingBrick);
      cap.position.set(0, shH + 0.09, 0);
      const archTrim = new THREE.Mesh(
        new THREE.TorusGeometry(doorHalfW + 0.08, 0.09, 6, 14, Math.PI),
        mats.carvedMarble
      );
      archTrim.position.set(0, doorSpringY, 0.28);
      const archTrimBack = archTrim.clone();
      archTrimBack.position.set(0, doorSpringY, -0.28);
      og.add(wallMesh, cap, archTrim, archTrimBack);
      crenellationGroup.add(og);
    }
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

  return {
    wallBodyGroup,
    crenellationGroup,
    lanternGroup,
    watchtowerCutoutStairGroup,
    watchtowerCutoutCrenGroup,
    frames,
    curve,
  };
}

/**
 * 2. Complete Juyongguan Grand Pass Complex (`居庸关雄关 · 北瓮城双门 · 登城马道 · 石狮御碑`)
 */
export function buildGrandPassFortress(THREE, mats, { baseY = 10.0 } = {}) {
  const root = new THREE.Group();
  root.name = 'grand_pass_fortress_complex';
  const flags = [];

  const bastionW = 27.6;
  const bastionD = 14.2;
  const bastionH = 11.2;
  const archHalfW = 3.2;
  const archSpringY = 3.5;

  // A. Deep Granite Sub-Foundation Plinth (split left/right of open road)
  for (const sx of [-1, 1]) {
    const subPier = new THREE.Mesh(
      new THREE.BoxGeometry(bastionW * 0.5 - archHalfW + 0.4, 7.0, bastionD + 1.2),
      mats.graniteAshlar
    );
    subPier.position.set(sx * (archHalfW + (bastionW * 0.5 - archHalfW) * 0.5), baseY - 3.5, 0);
    subPier.receiveShadow = true;
    root.add(subPier);
  }

  // B. Main Arched Bastion Wall (`ExtrudeGeometry` with open semicircular vaulted tunnel!)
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

  const ashlarH = 3.2;
  for (const sx of [-1, 1]) {
    const sideW = bastionW * 0.5 - archHalfW - 0.35;
    const band = new THREE.Mesh(new THREE.BoxGeometry(sideW, ashlarH, bastionD + 0.14), mats.graniteAshlar);
    band.position.set(sx * (archHalfW + 0.35 + sideW * 0.5), baseY + ashlarH * 0.5, 0);
    band.receiveShadow = true;
    root.add(band);
  }

  const deckY = baseY + bastionH;
  const deckSlab = new THREE.Mesh(
    new THREE.BoxGeometry(bastionW - 0.8, 0.42, bastionD + 0.55),
    mats.flagstoneDeck
  );
  deckSlab.position.y = deckY + 0.21;
  deckSlab.receiveShadow = true;
  root.add(deckSlab);

  // C. Carved White Marble Arch Voussoir Rings + Stone Plaques (`天下第一雄关` / `内门锁钥`)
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

    const pFrame = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.72, 0.28), mats.carvedMarble);
    pFrame.position.set(0, baseY + 8.92, sz * (bastionD * 0.5 + 0.16));
    const pFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.5, 1.44),
      mats.getPlaque(sz > 0 ? '天下第一雄关' : '居庸雄关', { style: 'stone' })
    );
    pFace.position.set(0, baseY + 8.92, sz * (bastionD * 0.5 + 0.315));
    if (sz < 0) pFace.rotation.y = Math.PI;
    root.add(pFrame, pFace);
  }

  for (const sx of [-1, 1]) {
    const gateLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.85, 5.2, 0.26), mats.fortressGate);
    gateLeaf.position.set(sx * (archHalfW - 0.42), baseY + 2.62, 1.25);
    gateLeaf.rotation.y = sx * 1.18;
    gateLeaf.castShadow = true;
    root.add(gateLeaf);
  }

  // Front Forecourt Ceremonial Props: Twin Marble Guardian Lions (`守门石狮`), `居庸叠翠` Stele Kiosk & Bronze Cauldron
  for (const sx of [-1, 1]) {
    const lion = buildMarbleGuardianLion(THREE, mats, { side: sx });
    lion.position.set(sx * 5.25, baseY, bastionD * 0.5 + 2.35);
    lion.rotation.y = sx * -0.14;
    root.add(lion);
  }

  // Qianlong `居庸叠翠` Stone Stele on Bixi Tortoise Plinth (`御碑`) at (+10.2, +10.2)
  const steleGroup = new THREE.Group();
  steleGroup.position.set(10.2, baseY, bastionD * 0.5 + 3.1);
  steleGroup.rotation.y = -0.24;
  const stelePlinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 1.5), mats.graniteAshlar);
  stelePlinth.position.y = 0.29;
  const tortoiseBase = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), mats.carvedMarble);
  tortoiseBase.scale.set(0.95, 0.48, 1.22);
  tortoiseBase.position.y = 0.78;
  const steleBody = new THREE.Mesh(new THREE.BoxGeometry(1.36, 3.15, 0.36), mats.carvedMarble);
  steleBody.position.y = 2.52;
  steleBody.castShadow = true;
  const steleFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.14, 2.75),
    mats.getPlaque('居庸叠翠', { style: 'stone', vertical: true })
  );
  steleFace.position.set(0, 2.52, 0.195);
  const steleCap = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.62, 0.48), mats.marbleRelief);
  steleCap.position.y = 4.34;
  steleGroup.add(stelePlinth, tortoiseBase, steleBody, steleFace, steleCap);
  root.add(steleGroup);

  // Garrison Bronze Tripod Cauldron (`青铜大鼎`) at (-10.2, +10.2)
  const cauldronGroup = new THREE.Group();
  cauldronGroup.position.set(-10.2, baseY, bastionD * 0.5 + 3.1);
  const cPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.42, 0.44, 8), mats.graniteAshlar);
  cPlinth.position.y = 0.22;
  const cBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.68, 1.15, 12), mats.agedBronze);
  cBowl.position.y = 1.38;
  cBowl.castShadow = true;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.92, 8), mats.agedBronze);
    leg.position.set(Math.cos(a) * 0.62, 0.68, Math.sin(a) * 0.62);
    cauldronGroup.add(leg);
  }
  for (const sx of [-0.96, 0.96]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 12, Math.PI), mats.gildedBronze);
    ear.position.set(sx, 1.95, 0);
    ear.rotation.y = Math.PI * 0.5;
    cauldronGroup.add(ear);
  }
  cauldronGroup.add(cPlinth, cBowl);
  root.add(cauldronGroup);

  // D. Perimeter Crenellated Battlements around Main Bastion Deck
  const battTopY = deckY + 0.42;
  // Front (+Z) full crenellation; Rear (-Z) leaves openings at ±9.6m for the Twin Horse Ramps (`登城马道`)!
  const bw = bastionW - 1.4;
  const frontBase = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.98, 0.58), mats.mingBrick);
  frontBase.position.set(0, battTopY + 0.49, bastionD * 0.5 - 0.12);
  root.add(frontBase);
  for (let i = 0; i < 11; i++) {
    const mx = -bw * 0.46 + (i / 10) * (bw * 0.92);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.82, 0.54), mats.mingBrick);
    m.position.set(mx, battTopY + 1.38, bastionD * 0.5 - 0.12);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.13, 0.64), mats.copingBrick);
    cap.position.set(mx, battTopY + 1.84, bastionD * 0.5 - 0.12);
    root.add(m, cap);
  }

  // Rear (-Z) center parapet between the twin horse-ramps (`x ∈ [-7.6, +7.6]`)
  const rearCenterBase = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.98, 0.58), mats.mingBrick);
  rearCenterBase.position.set(0, battTopY + 0.49, -bastionD * 0.5 + 0.12);
  root.add(rearCenterBase);
  for (let i = 0; i < 7; i++) {
    const mx = -6.4 + (i / 6) * 12.8;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.82, 0.54), mats.mingBrick);
    m.position.set(mx, battTopY + 1.38, -bastionD * 0.5 + 0.12);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.13, 0.64), mats.copingBrick);
    cap.position.set(mx, battTopY + 1.84, -bastionD * 0.5 + 0.12);
    root.add(m, cap);
  }

  // E. Two-Tier Ming Xieshan Watchtower Pavilion (`重檐歇山箭楼`) with Veranda Rail, Upper Colonnade & Exposed Rafters
  const pavBaseY = battTopY;
  const lW = 17.6;
  const lD = 9.4;
  const lColH = 4.6;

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

  // Lower veranda perimeter crimson balustrade (`下层回廊朱红栏杆`, split cleanly at center front/back entrance bay)
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const rSeg = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.62, 0.15), mats.crimsonLacquer);
      rSeg.position.set(sx * 5.8, pavBaseY + 0.42, sz * (lD * 0.5));
      const rTop = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.12, 0.22), mats.gildedBronze);
      rTop.position.set(sx * 5.8, pavBaseY + 0.78, sz * (lD * 0.5));
      root.add(rSeg, rTop);
    }
  }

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

  const lFriezeH = 0.88;
  const lFrieze = new THREE.Mesh(new THREE.BoxGeometry(lW + 0.54, lFriezeH, lD + 0.54), mats.xuanziFrieze);
  lFrieze.position.y = pavBaseY + lColH - 0.14;
  root.add(lFrieze);

  const lDougongY = pavBaseY + lColH + 0.28;
  const lDougongH = 0.68;
  const lSoffit = new THREE.Mesh(new THREE.BoxGeometry(lW + 0.9, lDougongH * 0.78, lD + 0.9), mats.darkTimber);
  lSoffit.position.y = lDougongY + lDougongH * 0.39;
  root.add(lSoffit);
  addMingDougongAndRafters(THREE, root, mats, {
    width: lW + 0.8,
    depth: lD + 0.8,
    yBase: lDougongY,
    height: lDougongH,
    overhang: 1.95,
  });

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

  // Upper Pavilion Story (`上层箭楼明层`) with Perimeter Crimson Columns & Waist Balustrade (`平坐栏杆`)
  const uBaseY = lowerEaveY + lowerRoofH - 0.08;
  const uColH = 3.55;
  const uCore = new THREE.Mesh(new THREE.BoxGeometry(uW - 1.1, uColH, uD - 1.0), mats.crimsonLacquer);
  uCore.position.y = uBaseY + uColH * 0.5;
  uCore.castShadow = true;
  root.add(uCore);

  for (const sz of [-1, 1]) {
    const uWin = new THREE.Mesh(new THREE.PlaneGeometry(uW - 1.9, uColH * 0.70), mats.latticeWindow);
    uWin.position.set(0, uBaseY + uColH * 0.48, sz * ((uD - 1.0) * 0.5 + 0.06));
    if (sz < 0) uWin.rotation.y = Math.PI;
    root.add(uWin);

    const uRail = new THREE.Mesh(new THREE.BoxGeometry(uW + 0.2, 0.54, 0.14), mats.crimsonLacquer);
    uRail.position.set(0, uBaseY + 0.34, sz * (uD * 0.5 + 0.12));
    const uRailTop = new THREE.Mesh(new THREE.BoxGeometry(uW + 0.3, 0.11, 0.20), mats.gildedBronze);
    uRailTop.position.set(0, uBaseY + 0.66, sz * (uD * 0.5 + 0.12));
    root.add(uRail, uRailTop);
  }

  // Upper perimeter columns
  const uCols = [];
  for (let i = 0; i <= 5; i++) {
    const cx = -uW * 0.5 + (i / 5) * uW;
    uCols.push([cx, uD * 0.5], [cx, -uD * 0.5]);
  }
  const uColInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.19, 0.21, uColH, 10), mats.crimsonLacquer, uCols.length);
  uCols.forEach(([cx, cz], idx) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(cx, uBaseY + uColH * 0.5, cz);
    dummy.updateMatrix();
    uColInst.setMatrixAt(idx, dummy.matrix);
  });
  uColInst.instanceMatrix.needsUpdate = true;
  uColInst.computeBoundingSphere();
  root.add(uColInst);

  const uFriezeH = 0.78;
  const uFrieze = new THREE.Mesh(new THREE.BoxGeometry(uW + 0.46, uFriezeH, uD + 0.46), mats.xuanziFrieze);
  uFrieze.position.y = uBaseY + uColH - 0.12;
  root.add(uFrieze);

  const uDougongY = uBaseY + uColH + 0.24;
  const uDougongH = 0.62;
  const uSoffit = new THREE.Mesh(new THREE.BoxGeometry(uW + 0.82, uDougongH * 0.78, uD + 0.82), mats.darkTimber);
  uSoffit.position.y = uDougongY + uDougongH * 0.39;
  root.add(uSoffit);
  addMingDougongAndRafters(THREE, root, mats, {
    width: uW + 0.7,
    depth: uD + 0.7,
    yBase: uDougongY,
    height: uDougongH,
    overhang: 2.0,
  });

  // Upper Imperial Plaque (`居庸关`) strictly below `upperEaveY` & proud of upper columns!
  for (const sz of [1, -1]) {
    const ipBack = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.32, 0.22), mats.gildedBronze);
    ipBack.position.set(0, uBaseY + uColH - 0.36, sz * (uD * 0.5 + 0.54));
    const ipFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.28, 1.08),
      mats.getPlaque('居庸关', { style: 'imperial' })
    );
    ipFace.position.set(0, uBaseY + uColH - 0.36, sz * (uD * 0.5 + 0.66));
    if (sz < 0) ipFace.rotation.y = Math.PI;
    root.add(ipBack, ipFace);
  }

  // Grand Upper Xieshan Grey-Tile Roof (`重檐歇山大顶`)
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
  const ridgeJewel = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mats.gildedBronze);
  ridgeJewel.position.y = upperEaveY + uRoofH + 0.64;
  root.add(mainRidge, ridgeJewel);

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

  for (const sx of [-11.8, 11.8]) {
    const b = buildMilitaryBanner(THREE, mats, { height: 6.4, variant: 'ming' });
    b.group.position.set(sx, battTopY, bastionD * 0.5 - 1.2);
    root.add(b.group);
    flags.push(b.flag);
  }

  // F. Authentic Curved Northern Horseshoe Barbican (`居庸关半圆形北瓮城 / 月城`) + Twin Inner Horse Ramps (`登城马道`)!
  // 0) Curved Horseshoe Barbican Inner Courtyard Flagstones (`瓮城演武青石地面` — belongs to Pass group so Stages 1–3 stay clean!)
  const courtShape = new THREE.Shape();
  courtShape.absellipse(0, 0, 12.6, 11.4, 0, Math.PI * 2, false, 0);
  const courtGeo = new THREE.ShapeGeometry(courtShape, 28);
  courtGeo.rotateX(-Math.PI * 0.5);
  const courtPos = courtGeo.attributes.position;
  const courtUv = new Float32Array(courtPos.count * 2);
  for (let i = 0; i < courtPos.count; i++) {
    courtUv[i * 2] = courtPos.getX(i) * 0.22;
    courtUv[i * 2 + 1] = courtPos.getZ(i) * 0.22;
  }
  courtGeo.setAttribute('uv', new THREE.BufferAttribute(courtUv, 2));
  const barbicanFloor = new THREE.Mesh(courtGeo, mats.flagstoneDeck);
  barbicanFloor.position.set(0, baseY + 0.05, -18.6);
  barbicanFloor.receiveShadow = true;
  root.add(barbicanFloor);

  // 1) Twin Solid-Stepped Brick Horse-Ramps (`慢道 / 登城马道`) hugging x = ±9.0 behind main bastion (`z = -19.8` -> `-7.1`)
  const rampRun = 12.7;
  const rampW = 2.85;
  const rampShape = new THREE.Shape();
  rampShape.moveTo(0, -1.5);
  rampShape.lineTo(rampRun, -1.5);
  rampShape.lineTo(rampRun, bastionH);
  rampShape.lineTo(0, 0);
  rampShape.closePath();
  const rampGeo = new THREE.ExtrudeGeometry(rampShape, { depth: rampW, bevelEnabled: false });
  rampGeo.translate(0, 0, -rampW * 0.5);
  rampGeo.rotateY(-Math.PI * 0.5);

  const parapetShape = new THREE.Shape();
  parapetShape.moveTo(0, 0);
  parapetShape.lineTo(rampRun, bastionH);
  parapetShape.lineTo(rampRun, bastionH + 1.05);
  parapetShape.lineTo(0, 1.05);
  parapetShape.closePath();
  const rampParapetGeo = new THREE.ExtrudeGeometry(parapetShape, { depth: 0.42, bevelEnabled: false });
  rampParapetGeo.translate(0, 0, -0.21);
  rampParapetGeo.rotateY(-Math.PI * 0.5);

  for (const sx of [-1, 1]) {
    const rMesh = new THREE.Mesh(rampGeo, mats.mingBrick);
    rMesh.position.set(sx * 9.0, baseY, -19.8);
    rMesh.castShadow = true;
    rMesh.receiveShadow = true;
    const pMesh = new THREE.Mesh(rampParapetGeo, mats.copingBrick);
    pMesh.position.set(sx * (9.0 - sx * (rampW * 0.5 - 0.21)), baseY, -19.8);
    root.add(rMesh, pMesh);

    // Continuous overlapping stone treads along each horse ramp (zero floating gaps!)
    const rSteps = 22;
    const stepLen = rampRun / rSteps;
    const stepRise = bastionH / rSteps;
    for (let i = 0; i < rSteps; i++) {
      const topStepY = baseY + stepRise * (i + 1) + 0.04;
      const botStepY = baseY + stepRise * i - 0.28;
      const sh = topStepY - botStepY;
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(rampW - 0.42, sh, stepLen * 1.08),
        mats.flagstoneDeck
      );
      tread.position.set(sx * 9.0, (topStepY + botStepY) * 0.5, -19.8 + stepLen * (i + 0.5));
      tread.receiveShadow = true;
      root.add(tread);
    }
  }

  // 2) Horseshoe Barbican Curved Walls (`东西半圆月城墙`) socketing cleanly inside Main Bastion (`±10.6, -6.5`) & Outer Gate (`±6.6, -30.6`)
  const westBarbican = buildGreatWallBranch(THREE, mats, {
    controlPointsXZ: [
      [-10.6, -6.5],
      [-14.2, -13.2],
      [-14.6, -20.8],
      [-11.6, -27.0],
      [-6.6, -30.6],
    ],
    wallHeight: 9.2,
    baseWidth: 5.0,
    topWidth: 4.0,
    foundationDrop: 5.0,
    samples: 28,
    outerNormalSign: 1,
    includeStartCap: true,
    includeEndCap: true,
    includeObstacleWalls: false,
  });
  const eastBarbican = buildGreatWallBranch(THREE, mats, {
    controlPointsXZ: [
      [10.6, -6.5],
      [14.2, -13.2],
      [14.6, -20.8],
      [11.6, -27.0],
      [6.6, -30.6],
    ],
    wallHeight: 9.2,
    baseWidth: 5.0,
    topWidth: 4.0,
    foundationDrop: 5.0,
    samples: 28,
    outerNormalSign: -1,
    includeStartCap: true,
    includeEndCap: true,
    includeObstacleWalls: false,
  });
  root.add(
    westBarbican.wallBodyGroup,
    westBarbican.crenellationGroup,
    eastBarbican.wallBodyGroup,
    eastBarbican.crenellationGroup
  );

  // 3) Outer Northern Barbican Gatehouse (`北门锁钥瓮城门与单檐谯楼`) at (0, baseY, -31.2)
  const outerGateZ = -31.2;
  const obW = 16.4;
  const obD = 8.4;
  const obH = 9.6;
  const obArchW = 3.05;
  const obArchSpring = 3.2;

  const obShape = new THREE.Shape();
  obShape.moveTo(-obW * 0.5, 0);
  obShape.lineTo(-obArchW, 0);
  obShape.lineTo(-obArchW, obArchSpring);
  obShape.absarc(0, obArchSpring, obArchW, Math.PI, 0, true);
  obShape.lineTo(obArchW, 0);
  obShape.lineTo(obW * 0.5, 0);
  obShape.lineTo(obW * 0.5 - 0.45, obH);
  obShape.lineTo(-(obW * 0.5 - 0.45), obH);
  obShape.closePath();

  const obGeo = new THREE.ExtrudeGeometry(obShape, { depth: obD, bevelEnabled: false, curveSegments: 18 });
  obGeo.translate(0, 0, -obD * 0.5);
  const obMesh = new THREE.Mesh(obGeo, mats.mingBrick);
  obMesh.position.set(0, baseY, outerGateZ);
  obMesh.castShadow = true;
  obMesh.receiveShadow = true;
  root.add(obMesh);

  const obDeck = new THREE.Mesh(new THREE.BoxGeometry(obW - 0.5, 0.36, obD + 0.4), mats.flagstoneDeck);
  obDeck.position.set(0, baseY + obH + 0.18, outerGateZ);
  root.add(obDeck);

  // Outer North Portal Marble Voussoir Ring & `北门锁钥` Carved Stone Plaque
  const obNorthFaceZ = outerGateZ - obD * 0.5;
  const obRing = new THREE.Mesh(archRingGeo, mats.carvedMarble);
  obRing.scale.set(0.95, 0.94, 1);
  obRing.position.set(0, baseY, obNorthFaceZ - 0.20);
  const obPFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.48, 0.26), mats.carvedMarble);
  obPFrame.position.set(0, baseY + 7.65, obNorthFaceZ - 0.15);
  const obPFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.86, 1.22),
    mats.getPlaque('北门锁钥', { style: 'stone' })
  );
  obPFace.position.set(0, baseY + 7.65, obNorthFaceZ - 0.30);
  obPFace.rotation.y = Math.PI;
  root.add(obRing, obPFrame, obPFace);

  // Single-Eave Ming Xieshan Gate Pavilion (`瓮城谯楼`) atop the Northern Outer Gatehouse
  const qiaoY = baseY + obH + 0.36;
  const qW = 10.6;
  const qD = 5.4;
  const qH = 3.4;
  const qCore = new THREE.Mesh(new THREE.BoxGeometry(qW, qH, qD), mats.crimsonLacquer);
  qCore.position.set(0, qiaoY + qH * 0.5, outerGateZ);
  qCore.castShadow = true;
  const qFrieze = new THREE.Mesh(new THREE.BoxGeometry(qW + 0.4, 0.66, qD + 0.4), mats.xuanziFrieze);
  qFrieze.position.set(0, qiaoY + qH - 0.14, outerGateZ);
  for (const sz of [-1, 1]) {
    const qw = new THREE.Mesh(new THREE.PlaneGeometry(qW - 1.4, qH * 0.68), mats.latticeWindow);
    qw.position.set(0, qiaoY + qH * 0.46, outerGateZ + sz * (qD * 0.5 + 0.06));
    if (sz < 0) qw.rotation.y = Math.PI;
    root.add(qw);
  }
  const qRoofY = qiaoY + qH + 0.22;
  const qRoof = new THREE.Mesh(
    createMingRoofGeometry(THREE, {
      baseW: qW + 3.6,
      baseD: qD + 3.4,
      ridgeW: qW * 0.62,
      height: 2.65,
      eaveFlare: 0.85,
      cornerLift: 0.88,
      segU: 10,
      segV: 6,
    }),
    mats.greyRoofTile
  );
  qRoof.position.set(0, qRoofY, outerGateZ);
  qRoof.castShadow = true;
  const qRidge = new THREE.Mesh(new THREE.BoxGeometry(qW * 0.62 + 0.3, 0.34, 0.34), mats.greyRidge);
  qRidge.position.set(0, qRoofY + 2.80, outerGateZ);
  root.add(qCore, qFrieze, qRoof, qRidge);

  for (const dir of [-1, 1]) {
    const cw = buildChiwenFinial(THREE, mats, { dir, scale: 0.46 });
    cw.position.set(dir * (qW * 0.31 + 0.08), qRoofY + 2.78, outerGateZ);
    root.add(cw);
  }

  return { group: root, flags, barbicanLanterns: [westBarbican.lanternGroup, eastBarbican.lanternGroup] };
}

/**
 * 3. Yuan-Dynasty Cloud Platform of Juyongguan (`居庸关云台 · 1345 元代汉白玉过街塔基`)
 * Straddles the Guan-Gou Caravan Road at z = 64.0 with an authentic semi-hexagonal carved Buddhist archway!
 */
export function buildJuyongguanCloudPlatform(THREE, mats, { z = 64.0 } = {}) {
  const root = new THREE.Group();
  root.name = 'juyongguan_cloud_platform';

  const x = guanGouRoadCenterX(z);
  const baseY = yanshanHeightAt(x, z);
  const dx = guanGouRoadCenterX(z + 1.0) - guanGouRoadCenterX(z - 1.0);
  const yaw = Math.atan2(dx, 2.0);
  root.position.set(x, baseY, z);
  root.rotation.y = yaw;

  const botW = 14.6;
  const topW = 12.6;
  const depth = 11.4;
  const height = 7.4;
  const archHalfW = 3.15; // strictly wider than roadHalfW = 2.65!
  const archShoulderY = 3.2;
  const archApexY = 5.35;

  // Sub-foundation piers flanking road
  for (const sx of [-1, 1]) {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry((botW * 0.5 - archHalfW) + 0.3, 4.0, depth + 0.6),
      mats.graniteAshlar
    );
    pier.position.set(sx * (archHalfW + (botW * 0.5 - archHalfW) * 0.5), -2.0, 0);
    root.add(pier);
  }

  // Authentic Yuan-Dynasty Semi-Hexagonal Archway (`六角券洞过街塔基`)
  const shape = new THREE.Shape();
  shape.moveTo(-botW * 0.5, 0);
  shape.lineTo(-archHalfW, 0);
  shape.lineTo(-archHalfW, archShoulderY);
  shape.lineTo(-archHalfW * 0.52, archApexY);
  shape.lineTo(archHalfW * 0.52, archApexY);
  shape.lineTo(archHalfW, archShoulderY);
  shape.lineTo(archHalfW, 0);
  shape.lineTo(botW * 0.5, 0);
  shape.lineTo(topW * 0.5, height);
  shape.lineTo(-topW * 0.5, height);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  bodyGeo.translate(0, 0, -depth * 0.5);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.carvedMarble);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // Carved Sumeru Relief Cornice Band (`须弥座束腰莲瓣浮雕`) & Semi-Hexagonal Mandala Spandrel Frame
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.56, 0.72, depth + 0.56), mats.marbleRelief);
  cornice.position.y = height - 0.28;
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.84, 0.34, depth + 0.84), mats.carvedMarble);
  topSlab.position.y = height + 0.17;
  root.add(cornice, topSlab);

  const ringShape = new THREE.Shape();
  ringShape.moveTo(-(archHalfW + 0.58), 0);
  ringShape.lineTo(-(archHalfW + 0.58), archShoulderY + 0.15);
  ringShape.lineTo(-archHalfW * 0.58, archApexY + 0.52);
  ringShape.lineTo(archHalfW * 0.58, archApexY + 0.52);
  ringShape.lineTo(archHalfW + 0.58, archShoulderY + 0.15);
  ringShape.lineTo(archHalfW + 0.58, 0);
  ringShape.lineTo(archHalfW - 0.02, 0);
  ringShape.lineTo(archHalfW - 0.02, archShoulderY);
  ringShape.lineTo(archHalfW * 0.52, archApexY);
  ringShape.lineTo(-archHalfW * 0.52, archApexY);
  ringShape.lineTo(-(archHalfW - 0.02), archShoulderY);
  ringShape.lineTo(-(archHalfW - 0.02), 0);
  ringShape.closePath();
  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 0.22, bevelEnabled: false });

  for (const sz of [1, -1]) {
    const rMesh = new THREE.Mesh(ringGeo, mats.marbleRelief);
    rMesh.position.set(0, 0, sz > 0 ? depth * 0.5 - 0.02 : -depth * 0.5 - 0.20);
    const yFrame = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.06, 0.20), mats.carvedMarble);
    yFrame.position.set(0, archApexY + 1.08, sz * (depth * 0.5 + 0.10));
    const yPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(2.60, 0.86),
      mats.getPlaque('居庸云台', { style: 'stone' })
    );
    yPlaque.position.set(0, archApexY + 1.08, sz * (depth * 0.5 + 0.215));
    if (sz < 0) yPlaque.rotation.y = Math.PI;
    root.add(rMesh, yFrame, yPlaque);
  }

  // Carved White Marble Balustrade + Lotus Posts + 4 Corner Dragon Water Spouts (`螭首`) on Cloud Platform Top!
  const deckTopY = height + 0.34;
  const rW = topW + 0.2;
  const rD = depth + 0.2;
  for (const [rx, rz, w, d] of [
    [0, rD * 0.5, rW, 0.22],
    [0, -rD * 0.5, rW, 0.22],
    [rW * 0.5, 0, 0.22, rD],
    [-rW * 0.5, 0, 0.22, rD],
  ]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.86, d), mats.marbleRelief);
    panel.position.set(rx, deckTopY + 0.43, rz);
    root.add(panel);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.28, 0.36), mats.carvedMarble);
      post.position.set(sx * rW * 0.5, deckTopY + 0.64, sz * rD * 0.5);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), mats.marbleRelief);
      finial.position.set(sx * rW * 0.5, deckTopY + 1.38, sz * rD * 0.5);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 1.05, 8), mats.carvedMarble);
      spout.rotation.z = -sx * Math.PI * 0.45;
      spout.rotation.y = sz * 0.65;
      spout.position.set(sx * (topW * 0.5 + 0.65), height + 0.08, sz * (depth * 0.5 + 0.65));
      root.add(post, finial, spout);
    }
  }

  // Historic Stone Pavilion Plinth & Lotus Base Relic centered atop Cloud Platform
  const altar = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.45, 0.72, 8), mats.marbleRelief);
  altar.position.y = deckTopY + 0.36;
  const stupaRelic = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 10), mats.carvedMarble);
  stupaRelic.scale.set(1, 0.85, 1);
  stupaRelic.position.y = deckTopY + 1.25;
  const relicSpire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.25, 8), mats.gildedBronze);
  relicSpire.position.y = deckTopY + 2.45;
  root.add(altar, stupaRelic, relicSpire);

  return root;
}

/**
 * 4. Qi Jiguang Multi-Story Hollow Brick Watchtower (`明代双层空心敌台`)
 * Upgraded with battered base, stone stringcourses, `±X` walkway portals (`骑墙过洞券门`),
 * arched embrasure windows, exposed kiosk rafters, Ming cannons with iron shot pyramids, and `戚/明` banners!
 */
export function buildHollowWatchtower(THREE, mats, {
  x = 76,
  z = -24,
  yaw = 0,
  wallDeckWorldY = null,
  width = 13.8,
  depth = 11.4,
  bodyH = 10.6,
  hasSentryPavilion = true,
  hasCannons = true,
  hasBanner = true,
  bannerVariant = 'qi',
} = {}) {
  const root = new THREE.Group();
  const groundY = yanshanHeightAt(x, z);
  root.position.set(x, groundY, z);
  root.rotation.y = yaw;

  const localWallDeckY = wallDeckWorldY !== null ? wallDeckWorldY - groundY : 8.6;
  const deckY = Math.max(2.8 + bodyH, localWallDeckY + 5.6);
  const actualBodyH = deckY - 2.8;

  const subH = 16.0;
  const subFoundation = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.5, subH, depth + 1.5),
    mats.graniteAshlar
  );
  subFoundation.position.y = -subH * 0.5 + 2.8;
  subFoundation.receiveShadow = true;
  root.add(subFoundation);

  // Stone base plinth molding (`台明石条`)
  const baseCourse = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, 0.55, depth + 0.65), mats.graniteAshlar);
  baseCourse.position.y = 3.05;
  root.add(baseCourse);

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, actualBodyH, depth), mats.mingBrick);
  body.position.y = 2.8 + actualBodyH * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  const waistString = new THREE.Mesh(new THREE.BoxGeometry(width + 0.26, 0.24, depth + 0.26), mats.carvedMarble);
  waistString.position.y = Math.max(4.6, localWallDeckY - 0.14);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.58, 0.44, depth + 0.58), mats.carvedMarble);
  cornice.position.y = deckY + 0.22;
  root.add(waistString, cornice);

  // Corner Stone Drainage Gargoyles (`敌台四角石雕吐水嘴`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.76), mats.stoneSpout || mats.graniteAshlar);
      sp.position.set(sx * (width * 0.5 + 0.22), deckY + 0.08, sz * (depth * 0.5 + 0.22));
      sp.rotation.y = Math.atan2(sx, sz);
      root.add(sp);
    }
  }

  // Authentic `±X` Walkway Arch Portals (`骑墙过洞券门`) aligned FLUSH with incoming Great Wall deck (`localWallDeckY`)!
  const portalW = 2.20;
  const portalH = 2.30;
  const pBackGeo = new THREE.BoxGeometry(portalW, portalH, 0.16);
  const pArcGeo = new THREE.CylinderGeometry(portalW * 0.5, portalW * 0.5, 0.16, 14);
  pArcGeo.rotateX(Math.PI * 0.5);
  const pTrimGeo = new THREE.TorusGeometry(portalW * 0.5 + 0.10, 0.13, 6, 16, Math.PI);

  for (const sx of [-1, 1]) {
    const pg = new THREE.Group();
    pg.position.set(sx * (width * 0.5 + 0.06), localWallDeckY + portalH * 0.5, 0);
    pg.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    const pr = new THREE.Mesh(pBackGeo, mats.darkArchInterior);
    const pa = new THREE.Mesh(pArcGeo, mats.darkArchInterior);
    pa.position.y = portalH * 0.5;
    const pt = new THREE.Mesh(pTrimGeo, mats.carvedMarble);
    pt.position.set(0, portalH * 0.5, 0.05);
    pg.add(pr, pa, pt);
    root.add(pg);
  }

  // Arched Arrow Embrasure Windows (`券窗` — strictly above curtain wall merlons!)
  const archW = 1.24;
  const archH = 1.72;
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

  const winY = deckY - 2.15;
  for (const sz of [1, -1]) {
    for (const wx of [-width * 0.29, 0, width * 0.29]) {
      addArchedWindow(wx, winY, sz * (depth * 0.5 + 0.05), sz > 0 ? 0 : Math.PI);
    }
  }
  for (const sx of [1, -1]) {
    for (const wz of [-depth * 0.34, depth * 0.34]) {
      addArchedWindow(sx * (width * 0.5 + 0.05), winY, wz, sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
    }
  }

  // Upper Crenellated Rooftop Battle Terrace with Coping Brick Caps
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
      const mx = isAlongX ? cx + off : cx;
      const mz = isAlongX ? cz : cz + off;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(isAlongX ? 1.24 : 0.54, 0.82, isAlongX ? 0.54 : 1.24),
        mats.mingBrick
      );
      m.position.set(mx, topFloorY + 1.36, mz);
      m.castShadow = true;
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(isAlongX ? 1.34 : 0.64, 0.13, isAlongX ? 0.64 : 1.34),
        mats.copingBrick
      );
      cap.position.set(mx, topFloorY + 1.82, mz);
      root.add(m, cap);
    }
  }
  addCrenellatedEdge(0, depth * 0.5 - 0.30, width - 0.4, true);
  addCrenellatedEdge(0, -depth * 0.5 + 0.30, width - 0.4, true);
  addCrenellatedEdge(width * 0.5 - 0.30, 0, depth - 1.2, false);
  addCrenellatedEdge(-width * 0.5 + 0.30, 0, depth - 1.2, false);

  // Rooftop Ming Sentry Pavilion (`铺房`) with Dougong, Rafters & Chiwen Finials
  if (hasSentryPavilion) {
    const pW = width * 0.54;
    const pD = depth * 0.48;
    const pH = 3.25;
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(pW, pH, pD), mats.mingBrick);
    kiosk.position.set(0, topFloorY + pH * 0.5, 0);
    kiosk.castShadow = true;
    root.add(kiosk);

    const kFrieze = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.34, 0.54, pD + 0.34), mats.xuanziFrieze);
    kFrieze.position.set(0, topFloorY + pH - 0.18, 0);
    root.add(kFrieze);

    addMingDougongAndRafters(THREE, root, mats, {
      width: pW + 0.4,
      depth: pD + 0.4,
      yBase: topFloorY + pH - 0.02,
      height: 0.46,
      overhang: 1.25,
      spacing: 1.6,
    });

    for (const sz of [-1, 1]) {
      const door = new THREE.Mesh(new THREE.PlaneGeometry(pW * 0.62, pH * 0.68), mats.latticeWindow);
      door.position.set(0, topFloorY + pH * 0.42, sz * (pD * 0.5 + 0.05));
      if (sz < 0) door.rotation.y = Math.PI;
      root.add(door);
    }

    const kRoofY = topFloorY + pH + 0.38;
    const kRoof = new THREE.Mesh(
      createMingRoofGeometry(THREE, {
        baseW: pW + 2.5,
        baseD: pD + 2.3,
        ridgeW: pW * 0.58,
        height: 2.08,
        eaveFlare: 0.68,
        cornerLift: 0.72,
        segU: 10,
        segV: 5,
      }),
      mats.greyRoofTile
    );
    kRoof.position.y = kRoofY;
    kRoof.castShadow = true;
    const kRidge = new THREE.Mesh(new THREE.BoxGeometry(pW * 0.58 + 0.3, 0.30, 0.30), mats.greyRidge);
    kRidge.position.y = kRoofY + 2.20;
    root.add(kRoof, kRidge);
    for (const dir of [-1, 1]) {
      const cw = buildChiwenFinial(THREE, mats, { dir, scale: 0.38 });
      cw.position.set(dir * (pW * 0.29 + 0.08), kRoofY + 2.18, 0);
      root.add(cw);
    }
  }

  if (hasCannons) {
    const c1 = buildMingCannon(THREE, mats, { withShotPile: true });
    c1.position.set(-width * 0.34, topFloorY, -depth * 0.28);
    c1.rotation.y = Math.PI;
    const c2 = buildMingCannon(THREE, mats, { withShotPile: true });
    c2.position.set(width * 0.34, topFloorY, -depth * 0.28);
    c2.rotation.y = Math.PI;
    root.add(c1, c2);
  }

  let flag = null;
  if (hasBanner) {
    const b = buildMilitaryBanner(THREE, mats, { height: 5.8, variant: bannerVariant });
    b.group.position.set(width * 0.38, topFloorY, depth * 0.34);
    root.add(b.group);
    flag = b.flag;
  }

  return { group: root, flag };
}

/**
 * 5. Five-Hearth Frontier Beacon Complex (`孤峰主烽燧与明代五路发火烟墩`)
 * Includes the main tapered Beacon Tower, 3 auxiliary stone smoke-kilns (`烟墩`), firewood stacks,
 * watch-ladder, blazing beacon flames & billowing wolf-smoke!
 */
export function buildBeaconTower(THREE, mats, { x = -34, z = -68 } = {}) {
  const root = new THREE.Group();
  root.name = 'great_wall_beacon_tower';
  const groundY = yanshanHeightAt(x, z);
  root.position.set(x, groundY, z);

  const foundation = new THREE.Mesh(new THREE.BoxGeometry(11.8, 14.0, 11.8), mats.graniteAshlar);
  foundation.position.y = -4.5;
  foundation.receiveShadow = true;
  root.add(foundation);

  const shaftH = 12.6;
  const shaftGeo = new THREE.CylinderGeometry(5.8, 7.2, shaftH, 4, 1);
  shaftGeo.rotateY(Math.PI * 0.25);
  const shaft = new THREE.Mesh(shaftGeo, mats.mingBrick);
  shaft.position.y = 2.5 + shaftH * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  root.add(shaft);

  // High-mounted sentry entry door + timber watch-ladder (`悬梯`) on south (+Z) face
  const highDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.18), mats.darkArchInterior);
  highDoor.position.set(0, 8.8, 4.68);
  root.add(highDoor);
  for (const lx of [-0.38, 0.38]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.2, 6), mats.darkTimber);
    rail.position.set(lx, 5.4, 5.05);
    rail.rotation.x = -0.09;
    root.add(rail);
  }
  for (let r = 0; r < 9; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 6), mats.darkTimber);
    rung.rotation.z = Math.PI * 0.5;
    rung.position.set(0, 2.8 + r * 0.65, 5.30 - r * 0.058);
    root.add(rung);
  }

  const deckY = 2.5 + shaftH;
  const topW = 8.4;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.6, 0.45, topW + 0.6), mats.carvedMarble);
  cornice.position.y = deckY + 0.22;
  root.add(cornice);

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
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 0.60), mats.copingBrick);
      cap.position.set(mx, floorY + 1.72, topW * 0.5 - 0.26);
      sg.add(m, cap);
    }
    root.add(sg);
  }

  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.25, 1.35, 8), mats.graniteAshlar);
  hearth.position.y = floorY + 0.68;
  root.add(hearth);

  // Stacked Firewood Pile (`干柴垛`) beside main hearth
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 3 - row; k++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.45, 6), mats.bark);
      log.rotation.z = Math.PI * 0.5;
      log.position.set(-2.35, floorY + 0.16 + row * 0.24, 2.15 + (k - (2 - row) * 0.5) * 0.28);
      root.add(log);
    }
  }

  const fireGroup = new THREE.Group();
  fireGroup.position.set(0, floorY + 1.32, 0);
  const mainFlame = new THREE.Mesh(new THREE.ConeGeometry(1.18, 3.5, 8), mats.beaconFire);
  mainFlame.position.y = 1.70;
  const flameL = new THREE.Mesh(new THREE.ConeGeometry(0.76, 2.4, 7), mats.beaconFire);
  flameL.position.set(-0.56, 1.18, 0.25);
  flameL.rotation.z = 0.22;
  const flameR = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.2, 7), mats.beaconFire);
  flameR.position.set(0.58, 1.08, -0.22);
  flameR.rotation.z = -0.18;
  fireGroup.add(mainFlame, flameL, flameR);
  root.add(fireGroup);

  const smokePuffs = [];
  const smokeGeo = new THREE.DodecahedronGeometry(1.42, 1);
  for (let i = 0; i < 10; i++) {
    const puff = new THREE.Mesh(smokeGeo, mats.wolfSmoke);
    puff.userData.phase = i / 10;
    puff.userData.baseY = floorY + 3.4;
    puff.userData.originX = 0;
    puff.userData.originZ = 0;
    root.add(puff);
    smokePuffs.push(puff);
  }

  // Auxiliary Ming Five-Route Smoke Kilns (`发火烟墩`) flanking the crag crest
  for (const [kx, kz, lit] of [
    [-9.2, -3.2, true],
    [-13.5, -5.8, false],
    [8.8, -2.6, true],
  ]) {
    const ky = yanshanHeightAt(x + kx, z + kz) - groundY;
    const kilnBase = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.75, 4.2, 8), mats.graniteAshlar);
    kilnBase.position.set(kx, ky + 0.4, kz);
    const kilnRim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.18, 6, 12), mats.mingBrick);
    kilnRim.rotation.x = Math.PI * 0.5;
    kilnRim.position.set(kx, ky + 2.52, kz);
    root.add(kilnBase, kilnRim);

    if (lit) {
      const kFlame = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.95, 7), mats.beaconFire);
      kFlame.position.set(kx, ky + 3.35, kz);
      root.add(kFlame);
      const sp = new THREE.Mesh(smokeGeo, mats.wolfSmoke);
      sp.userData.phase = (kx > 0 ? 0.35 : 0.72);
      sp.userData.baseY = ky + 4.4;
      sp.userData.originX = kx;
      sp.userData.originZ = kz;
      root.add(sp);
      smokePuffs.push(sp);
    }
  }

  return { group: root, fireGroup, smokePuffs, worldFirePos: new THREE.Vector3(x, groundY + floorY + 3.0, z) };
}

/**
 * Lightweight Distant Mountain-Peak Horizon Beacon (`远山烽燧连绵`)
 */
export function buildDistantHorizonBeacon(THREE, mats, { x, z }) {
  const g = new THREE.Group();
  const gy = yanshanHeightAt(x, z);
  g.position.set(x, gy, z);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(7.2, 11.0, 7.2), mats.mingBrick);
  tower.position.y = 3.2;
  const flame = new THREE.Mesh(new THREE.ConeGeometry(1.55, 4.6, 7), mats.beaconFire);
  flame.position.y = 10.6;
  g.add(tower, flame);
  return { group: g, flame };
}

/**
 * 6. Yanshan Mountain Range, Sculpted Granite Crags, Caravan Road & Autumn Groves (`燕山奇峰秋林与关沟古道`)
 */
export function buildYanshanLandscape(THREE, mats, { wallCurves = [] } = {}) {
  const group = new THREE.Group();
  group.name = 'yanshan_mountain_landscape';

  const size = 440;
  const segs = 140;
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

    const hx = yanshanHeightAt(x + 2.5, z);
    const hz = yanshanHeightAt(x, z + 2.5);
    const slope = Math.hypot(hx - y, hz - y) / 2.5;

    const n1 = Math.sin(x * 0.06 + z * 0.05) * 0.5 + 0.5;
    const n2 = Math.cos(x * 0.11 - z * 0.09) * 0.5 + 0.5;

    if (slope > 0.60) {
      col.setRGB(0.47 + n1 * 0.10, 0.45 + n1 * 0.09, 0.41 + n1 * 0.08);
    } else if (y > 40) {
      col.setRGB(0.42 + n2 * 0.10, 0.43 + n1 * 0.08, 0.35 + n1 * 0.07);
    } else if (n1 > 0.64 && y > 15) {
      col.setRGB(0.52 + n2 * 0.14, 0.34 + n1 * 0.08, 0.20 + n2 * 0.04);
    } else {
      col.setRGB(0.24 + n1 * 0.08, 0.35 + n2 * 0.10, 0.21 + n1 * 0.05);
    }

    const valleyX = guanGouRoadCenterX(z);
    const roadMask = 1 - smoothstep(3.5, 9.5, Math.abs(x - valleyX));
    if (roadMask > 0.01) {
      col.lerp(new THREE.Color(0.56, 0.52, 0.45), roadMask * 0.68);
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

  // Winding Cobblestone Guan-Gou Caravan Pass Road (`关沟古道`) threading through Cloud Platform, Pass Gatehouse & Barbican!
  const roadPts = [];
  for (let i = 0; i <= 48; i++) {
    const z = -132 + (i / 48) * 264;
    const x = guanGouRoadCenterX(z);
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
    roadUv.push(0, i * 0.65, 1, i * 0.65);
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

  // Dense wall-curve clearance sampling so trees & crag boulders never crowd or clip into the Great Wall
  const wallSamples = [];
  for (const c of wallCurves) {
    for (let i = 0; i <= 160; i++) {
      wallSamples.push(c.getPointAt(i / 160));
    }
  }

  function isClearForScatter(x, z, wallPad = 12.8) {
    // Keep Grand Pass + Northern Barbican + Forecourt clear
    if (Math.abs(x) < 23.5 && z > -41.0 && z < 19.5) return false;
    // Keep Cloud Platform (`云台` at z = 64) clear
    const ytX = guanGouRoadCenterX(64.0);
    if (Math.hypot(x - ytX, z - 64.0) < 13.5) return false;
    // Keep Guan-Gou road clear
    const valleyX = guanGouRoadCenterX(z);
    if (Math.abs(x - valleyX) < 8.6) return false;
    // Keep Beacon complex & distant beacons clear
    if (Math.hypot(x - -34, z - -68) < 19.0) return false;
    if (Math.hypot(x - -120, z - -142) < 12.5) return false;
    if (Math.hypot(x - 32, z - -138) < 12.5) return false;
    if (Math.hypot(x - 148, z - -124) < 12.5) return false;
    for (let i = 0; i < wallSamples.length; i++) {
      const wp = wallSamples[i];
      if (Math.hypot(x - wp.x, z - wp.z) < wallPad) return false;
    }
    return true;
  }

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();

  // Sculpted Yanshan Granite Cliff Crags & Boulders (`燕山奇峰怪石`) along steep rocky slopes
  const cragList = [];
  for (let i = 0; i < 240; i++) {
    const r1 = Math.sin(i * 41.31 + 2.7) * 43758.5453;
    const r2 = Math.sin(i * 93.17 + 5.1) * 43758.5453;
    const r3 = Math.sin(i * 19.83 + 8.4) * 43758.5453;
    const u1 = r1 - Math.floor(r1);
    const u2 = r2 - Math.floor(r2);
    const u3 = r3 - Math.floor(r3);
    const x = (u1 - 0.5) * 330;
    const z = (u2 - 0.5) * 290;
    if (!isClearForScatter(x, z, 10.6)) continue;
    const y = yanshanHeightAt(x, z);
    const slope = Math.hypot(yanshanHeightAt(x + 2.5, z) - y, yanshanHeightAt(x, z + 2.5) - y) / 2.5;
    if (slope < 0.36 && y < 32) continue;
    cragList.push({ x, y, z, sx: 1.4 + u3 * 2.8, sy: 1.1 + u1 * 2.4, sz: 1.3 + u2 * 2.5, yaw: u3 * Math.PI * 2, tint: u2 });
  }
  if (cragList.length > 0) {
    const cragGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const cragInst = new THREE.InstancedMesh(cragGeo, mats.cliffRock, cragList.length);
    cragInst.castShadow = true;
    cragInst.receiveShadow = true;
    cragList.forEach((cr, idx) => {
      dummy.position.set(cr.x, cr.y + cr.sy * 0.25, cr.z);
      dummy.rotation.set(0.18 * Math.sin(idx), cr.yaw, 0.14 * Math.cos(idx));
      dummy.scale.set(cr.sx, cr.sy, cr.sz);
      dummy.updateMatrix();
      cragInst.setMatrixAt(idx, dummy.matrix);
      cTmp.setRGB(0.84 + cr.tint * 0.18, 0.83 + cr.tint * 0.16, 0.80 + cr.tint * 0.15);
      cragInst.setColorAt(idx, cTmp);
    });
    cragInst.instanceMatrix.needsUpdate = true;
    if (cragInst.instanceColor) cragInst.instanceColor.needsUpdate = true;
    cragInst.computeBoundingSphere();
    group.add(cragInst);
  }

  // Organic 3-Tier Alpine Pines & Faceted Autumn Red-Maple Groves (`八达岭漫山苍松与黄栌红叶`)
  const pineList = [];
  const autumnList = [];
  for (let i = 0; i < 460; i++) {
    const r1 = Math.sin(i * 12.9898 + 4.14) * 43758.5453;
    const r2 = Math.sin(i * 78.233 + 1.91) * 43758.5453;
    const r3 = Math.sin(i * 39.425 + 7.23) * 43758.5453;
    const u1 = r1 - Math.floor(r1);
    const u2 = r2 - Math.floor(r2);
    const u3 = r3 - Math.floor(r3);

    const x = (u1 - 0.5) * 320;
    const z = (u2 - 0.5) * 280;
    if (!isClearForScatter(x, z, 12.8)) continue;

    const y = yanshanHeightAt(x, z);
    const scale = 0.72 + u3 * 0.76;
    const yaw = u1 * Math.PI * 2;
    if (u3 > 0.60) {
      autumnList.push({ x, y, z, scale, yaw, tint: u2 });
    } else {
      pineList.push({ x, y, z, scale, yaw, tint: u2 });
    }
  }

  if (pineList.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 3.0, 6);
    const crownLowGeo = new THREE.DodecahedronGeometry(2.10, 0);
    const crownMidGeo = new THREE.DodecahedronGeometry(1.58, 0);
    const crownTopGeo = new THREE.DodecahedronGeometry(0.98, 0);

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

      dummy.scale.set(p.scale * 1.12, p.scale * 0.66, p.scale * 1.12);
      dummy.position.set(p.x, p.y + 2.85 * p.scale, p.z);
      dummy.updateMatrix();
      lInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(0.08, p.yaw + 1.1, 0);
      dummy.scale.set(p.scale * 1.02, p.scale * 0.68, p.scale * 1.02);
      dummy.position.set(p.x, p.y + 4.25 * p.scale, p.z);
      dummy.updateMatrix();
      mInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(-0.06, p.yaw + 2.3, 0);
      dummy.scale.set(p.scale * 0.88, p.scale * 0.74, p.scale * 0.88);
      dummy.position.set(p.x, p.y + 5.45 * p.scale, p.z);
      dummy.updateMatrix();
      uInst.setMatrixAt(idx, dummy.matrix);

      cTmp.setHSL(0.32 + p.tint * 0.05, 0.34, 0.22 + p.tint * 0.09);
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

  if (autumnList.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.30, 2.6, 6);
    const canopyGeo = new THREE.DodecahedronGeometry(1.85, 0);
    const subCanopyGeo = new THREE.DodecahedronGeometry(1.38, 0);
    const sideCanopyGeo = new THREE.DodecahedronGeometry(1.18, 0);

    const tInst = new THREE.InstancedMesh(trunkGeo, mats.bark, autumnList.length);
    const cInst = new THREE.InstancedMesh(canopyGeo, mats.autumnFoliage, autumnList.length);
    const sInst = new THREE.InstancedMesh(subCanopyGeo, mats.autumnFoliage, autumnList.length);
    const kInst = new THREE.InstancedMesh(sideCanopyGeo, mats.autumnFoliage, autumnList.length);

    autumnList.forEach((a, idx) => {
      dummy.rotation.set(0, a.yaw, 0);
      dummy.scale.set(a.scale, a.scale, a.scale);
      dummy.position.set(a.x, a.y + 1.15 * a.scale, a.z);
      dummy.updateMatrix();
      tInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(0.12, a.yaw + 0.5, -0.08);
      dummy.scale.set(a.scale * 1.14, a.scale * 0.72, a.scale * 1.08);
      dummy.position.set(a.x, a.y + 3.05 * a.scale, a.z);
      dummy.updateMatrix();
      cInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(-0.14, a.yaw + 1.9, 0.11);
      dummy.position.set(
        a.x + Math.cos(a.yaw) * 0.82 * a.scale,
        a.y + 3.95 * a.scale,
        a.z + Math.sin(a.yaw) * 0.82 * a.scale
      );
      dummy.scale.set(a.scale * 0.94, a.scale * 0.68, a.scale * 0.94);
      dummy.updateMatrix();
      sInst.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.set(0.09, a.yaw + 3.4, -0.12);
      dummy.position.set(
        a.x - Math.cos(a.yaw + 0.7) * 0.78 * a.scale,
        a.y + 3.45 * a.scale,
        a.z - Math.sin(a.yaw + 0.7) * 0.78 * a.scale
      );
      dummy.scale.set(a.scale * 0.88, a.scale * 0.64, a.scale * 0.88);
      dummy.updateMatrix();
      kInst.setMatrixAt(idx, dummy.matrix);

      cTmp.setHSL(0.018 + a.tint * 0.082, 0.56, 0.30 + a.tint * 0.13);
      cInst.setColorAt(idx, cTmp);
      sInst.setColorAt(idx, cTmp);
      kInst.setColorAt(idx, cTmp);
    });

    for (const inst of [tInst, cInst, sInst, kInst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      inst.castShadow = true;
      group.add(inst);
    }
  }

  // Drifting Yanshan Mountain Valley Clouds (`群峰流云雾海`)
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
