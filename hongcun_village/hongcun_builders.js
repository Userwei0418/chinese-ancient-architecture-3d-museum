/**
 * Hongcun Ancient Village (`安徽徽州 · 宏村月沼南湖与承志堂马头墙古村落 · 1403–1855`)
 * 7-Stage Progressive Architectural, Hydraulic, Sculptural, Village-Life & Ink-Wash Mirror Builders
 */

import {
  VILLAGE_Y,
  WATER_Y,
  POND_BED_Y,
  SHORE_WALL_FOOT_Y,
  MOON_CHORD_Z,
  MOON_RADIUS,
  SOUTH_LAKE_X_HALF,
  SOUTH_LAKE_Z0,
  SOUTH_LAKE_Z1,
  PAINTED_BRIDGE_Z0,
  PAINTED_BRIDGE_Z1,
  smoothstep,
  paintedBridgeDeckY,
  hongcunTerrainHeightAt,
  hongcunHeightAt,
  enableShadows,
  createCurvedStoneRibbon,
  createHuizhouDrumStone,
  createMatouqiangGableWall,
  createHuizhouPitchedRoof,
  createSishuiGuitangSkywellRoof,
  createSkywellCisternAndVats,
  createHuizhouBrickCarvedGatehouse,
  createHuizhouPiercedWindowWall,
  createHuizhouCourtyardMansion,
  addHuizhouStoneBalustrade,
} from './huizhou_craft.js';

export { WATER_Y, hongcunHeightAt };

function markAsReflection(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.isReflection = true;
      obj.castShadow = false;
      obj.receiveShadow = false;
      obj.renderOrder = 1;
    }
  });
}

// ============================================================================
// STAGE 1: Leigang Mountain, Bionic Ox Water System, Ancient Fengshui Trees & Terraced Rapeseed Sea
// ============================================================================

/**
 * Smoothly Tapered Watertight Woody Limb / Trunk Geometry (`古木渐细苍劲枝干`)
 * Replaces uniform cylindrical hoses (`TubeGeometry`) with natural root-to-tip taper & bark UVs.
 */
function createTaperedLimbGeometry(
  THREE,
  points,
  rStart,
  rEnd,
  tubularSegs = 12,
  radialSegs = 8,
  rootFlute = 0
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    const pt = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const baseR = rStart * Math.pow(Math.max(0.08, rEnd / Math.max(0.001, rStart)), u);

    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const theta = v * Math.PI * 2;
      const flute =
        rootFlute > 0 && u < 0.35
          ? 1 + rootFlute * Math.pow(1 - u / 0.35, 2) * Math.cos(theta * 5)
          : 1;
      const r = baseR * flute;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const vx = pt.x + r * (cosT * N.x + sinT * B.x);
      const vy = pt.y + r * (cosT * N.y + sinT * B.y);
      const vz = pt.z + r * (cosT * N.z + sinT * B.z);
      positions.push(vx, vy, vz);
      uvs.push(v * 1.5, u * 2.5);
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

  // Tip cap
  const tipPt = curve.getPointAt(1);
  const tipCenterIdx = positions.length / 3;
  positions.push(tipPt.x, tipPt.y, tipPt.z);
  uvs.push(0.5, 1.0);
  const lastRing = tubularSegs * stride;
  for (let j = 0; j < radialSegs; j++) {
    indices.push(lastRing + j, tipCenterIdx, lastRing + j + 1);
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
 * Soft Multi-Lobed Botanical Canopy Cushion (`自然团簇树冠衬底`, eliminates geometric icosahedron facets)
 */
function createOrganicFoliageCushionGeometry(THREE, rx, ry, rz, seed = 1.0) {
  const geo = new THREE.SphereGeometry(1.0, 14, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const lobe =
      1.0 +
      0.16 * Math.sin(x * 3.7 + seed) * Math.cos(z * 3.3 - seed) +
      0.11 * Math.sin(y * 4.5 + z * 2.8 + seed * 1.7) +
      0.07 * Math.cos(x * 6.2 - y * 5.1);
    // Flatten underside slightly like real sunlit foliage tiers
    const yShape = y < 0 ? y * 0.62 : y * 0.96;
    pos.setXYZ(i, x * rx * lobe, yShape * ry * lobe, z * rz * lobe);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Curved 3D Alpha-Cutout Foliage Spray Card (`微拱立体枝叶簇面`, catches 3D directional light from every angle)
 */
function createCurvedSprayCardGeometry(THREE, width = 1.4, height = 1.4, bend = 0.22) {
  const geo = new THREE.PlaneGeometry(width, height, 4, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5);
    const ny = (y + height * 0.5) / height; // `0` at stem base, `1` at outer leaf tips
    const zArch = -bend * (nx * nx * 0.65 + ny * ny * 0.85);
    pos.setZ(i, zArch);
  }
  geo.translate(0, height * 0.42, 0);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Gently Cupped Wavy-Edged 3D Peltate Lotus Leaf (`卷边微凹荷叶盘`, 1:1 UV match with `lotusPadMap`)
 */
function createCuppedLotusPadGeometry(THREE, radius = 0.48, segs = 24) {
  const positions = [0, 0, 0];
  const uvs = [0.5, 0.5];
  const indices = [];

  const rings = 3;
  for (let r = 1; r <= rings; r++) {
    const rn = r / rings;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const rad = radius * rn;
      const cupY = 0.036 * rn * rn + 0.011 * rn * Math.sin(a * 9);
      const px = Math.cos(a) * rad;
      const pz = Math.sin(a) * rad;
      positions.push(px, cupY, pz);
      uvs.push(0.5 + 0.49 * rn * Math.cos(a), 0.5 + 0.49 * rn * Math.sin(a));
    }
  }

  const stride = segs + 1;
  for (let s = 0; s < segs; s++) {
    indices.push(0, 1 + s + 1, 1 + s);
  }
  for (let r = 0; r < rings - 1; r++) {
    const r0 = 1 + r * stride;
    const r1 = 1 + (r + 1) * stride;
    for (let s = 0; s < segs; s++) {
      indices.push(r0 + s, r0 + s + 1, r1 + s, r0 + s + 1, r1 + s + 1, r1 + s);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function createLeigangMountainPeak(THREE, materials, { radius, height, seed }) {
  const geo = new THREE.CylinderGeometry(radius * 0.14, radius, height, 44, 24, false);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cInkRock = new THREE.Color(0x465557);
  const cBambooSlope = new THREE.Color(0x2f523c);
  const cGraniteCrest = new THREE.Color(0x697876);
  const cRavineShadow = new THREE.Color(0x1f362b);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, vy / height));
    const ang = Math.atan2(vz, vx);
    const ridgeFold =
      0.17 * Math.sin(ang * 4 + seed) * (1 - hNorm * 0.22) +
      0.10 * Math.cos(ang * 7 - seed * 1.4 + hNorm * 1.8) +
      0.045 * Math.sin(ang * 13 + vy * 0.16);
    const flute = 1 + ridgeFold;
    if (vy > 0.05 && vy < height - 0.05) {
      vx *= flute;
      vz *= flute;
    } else if (vy >= height - 0.05) {
      vy =
        height -
        Math.hypot(vx, vz) * 0.20 +
        Math.sin(ang * 3 + seed) * 1.15 +
        Math.cos(ang * 6 - seed) * 0.55;
    }
    pos.setXYZ(i, vx, vy, vz);

    tmp.copy(cBambooSlope).lerp(cInkRock, smoothstep(0.24, 0.74, hNorm));
    if (ridgeFold < -0.05) {
      tmp.lerp(cRavineShadow, Math.min(0.55, (-ridgeFold - 0.05) * 2.6));
    }
    if (hNorm > 0.72) tmp.lerp(cGraniteCrest, (hNorm - 0.72) * 2.0);
    const ao = 0.72 + 0.28 * hNorm;
    colors[i * 3] = tmp.r * ao;
    colors[i * 3 + 1] = tmp.g * ao;
    colors[i * 3 + 2] = tmp.b * ao;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, materials.leigangMountain);
  m.userData.isTerrain = true;
  m.receiveShadow = true;
  return m;
}

/**
 * 500-Year-Old Village Entrance Ancient Fengshui Tree (`宏村村口古红杨 · 参天银杏“牛角”古树`)
 * Tapered fluted trunk + gnarled buttress roots + exposed multi-forked boughs + organic cushions + 40 alpha-cutout leaf sprays + fallen leaves!
 */
function createAncientEntranceTree(
  THREE,
  materials,
  { foliageMat, sprayMat, scale = 1.0, withStele = false }
) {
  const g = new THREE.Group();
  g.name = 'ancient_tree';

  // Carved octagonal Yixian bluestone tree-altar (`八角青石古树护坛`, stays 100% stationary!)
  const curbBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.82, 1.96, 0.36, 8),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  curbBase.position.y = 0.18;
  const curbLip = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.92, 0.09, 8), materials.carvedStone);
  curbLip.position.y = 0.405;
  const soilBed = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.74, 0.06, 8), materials.darkTimber);
  soilBed.position.y = 0.37;
  g.add(curbBase, curbLip, soilBed);

  // Scattered fallen red poplar / golden ginkgo leaves (`落红满坛 / 满地翻黄银杏叶`) inside the altar!
  for (let lf = 0; lf < 16; lf++) {
    const la = lf * 2.15;
    const lr = 0.65 + (lf % 5) * 0.22;
    const fallen = new THREE.Mesh(new THREE.CircleGeometry(0.08 + (lf % 3) * 0.025, 5), foliageMat);
    fallen.rotation.x = -Math.PI * 0.5;
    fallen.rotation.z = la;
    fallen.position.set(Math.cos(la) * lr, 0.408 + (lf % 4) * 0.002, Math.sin(la) * lr);
    g.add(fallen);
  }

  if (withStele) {
    const steleBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.42), materials.bluestoneTrim);
    steleBase.position.set(2.35, 0.11, 0.65);
    const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.18, 0.16), materials.carvedHuizhouBrick);
    steleSlab.position.set(2.35, 0.81, 0.65);
    const steleCap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.28), materials.darkTileRidge);
    steleCap.position.set(2.35, 1.46, 0.65);
    const stoneBench = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.42), materials.carvedStone);
    stoneBench.position.set(2.25, 0.42, -0.85);
    for (const bx of [1.75, 2.75]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.34), materials.bluestoneBase);
      leg.position.set(bx, 0.18, -0.85);
      g.add(leg);
    }
    g.add(steleBase, steleSlab, steleCap, stoneBench);
  }

  // 6 Sinuous Flared Buttress Roots (`盘根错节苍老板根`)
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + 0.25;
    const rootGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(a) * 0.28, 1.35, Math.sin(a) * 0.28),
        new THREE.Vector3(Math.cos(a + 0.12) * 0.82, 0.62, Math.sin(a + 0.12) * 0.82),
        new THREE.Vector3(Math.cos(a + 0.22) * 1.42, 0.38, Math.sin(a + 0.22) * 1.42),
      ],
      0.22,
      0.065,
      8,
      7
    );
    g.add(new THREE.Mesh(rootGeo, materials.treeBark));
  }

  // Main gnarled tapering ancient trunk (`r = 0.64 -> 0.28`, with fluted root base & ancient hollow knot!)
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0.32, 0),
      new THREE.Vector3(0.22, 2.25, 0.14),
      new THREE.Vector3(-0.18, 4.35, -0.10),
      new THREE.Vector3(0.08, 6.45, 0.06),
    ],
    0.64,
    0.26,
    16,
    10,
    0.16
  );
  g.add(new THREE.Mesh(trunkGeo, materials.treeBark));

  // Ancient weathered bark burl & dark hollow scar (`五百年古树沧桑树洞`)
  const burlCollar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.065, 6, 10), materials.treeBark);
  burlCollar.position.set(0.42, 2.35, 0.24);
  burlCollar.rotation.y = 0.55;
  const hollow = new THREE.Mesh(new THREE.CircleGeometry(0.15, 8), materials.darkTimber);
  hollow.position.set(0.44, 2.35, 0.26);
  hollow.rotation.y = 0.55;
  g.add(burlCollar, hollow);

  // Upper swaying canopy pivot (`crownSway`, so breeze moves foliage without rocking the stone altar!)
  const crownSway = new THREE.Group();
  crownSway.position.set(0, 5.6, 0);
  g.add(crownSway);

  const sprayCardGeo = createCurvedSprayCardGeometry(THREE, 2.05, 1.95, 0.28);
  const boughs = [
    [-2.65, 6.35, 1.15, 1.75, 0.92],
    [2.72, 6.55, -0.95, 1.70, 0.90],
    [-1.55, 7.45, -2.15, 1.65, 0.88],
    [1.75, 7.25, 2.05, 1.68, 0.90],
    [-2.45, 7.85, -0.45, 1.55, 0.86],
    [2.25, 8.05, 0.72, 1.58, 0.86],
    [-0.75, 8.65, 0.95, 1.62, 0.88],
    [0.35, 9.05, -0.35, 1.95, 1.02],
  ];

  boughs.forEach(([bx, by, bz, rx, ry], idx) => {
    // Primary tapered dark-bark limb anchored to trunk
    const limbGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(0, 4.15 + (idx % 3) * 0.55, 0),
        new THREE.Vector3(bx * 0.50, by - 1.10, bz * 0.50),
        new THREE.Vector3(bx * 0.92, by - 0.18, bz * 0.92),
      ],
      0.24 - idx * 0.012,
      0.065,
      10,
      7
    );
    g.add(new THREE.Mesh(limbGeo, materials.treeBark));

    // Forked secondary twig reaching out into outer leaves
    const subAngle = Math.atan2(bz, bx) + (idx % 2 === 0 ? 0.42 : -0.42);
    const subX = bx + Math.cos(subAngle) * 1.15;
    const subZ = bz + Math.sin(subAngle) * 1.15;
    const subLimbGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(bx * 0.65, by - 0.65, bz * 0.65),
        new THREE.Vector3(subX * 0.85, by - 0.15, subZ * 0.85),
        new THREE.Vector3(subX, by + 0.15, subZ),
      ],
      0.095,
      0.028,
      6,
      6
    );
    g.add(new THREE.Mesh(subLimbGeo, materials.treeBark));

    // Soft organic inner foliage cushion (in `crownSway` local coordinates: `y - 5.6`)
    const cushion = new THREE.Mesh(
      createOrganicFoliageCushionGeometry(THREE, rx * 0.86, ry * 0.82, rx * 0.84, idx * 2.3 + 1.1),
      foliageMat
    );
    cushion.position.set(bx, by - 5.6, bz);
    crownSway.add(cushion);

    // 5 Radiating Curved Alpha-Cutout Botanical Leaf Sprays (`扇形银杏叶 / 古红杨叶片`) breaking up every silhouette edge!
    if (sprayMat) {
      for (let sp = 0; sp < 5; sp++) {
        const sa = (sp / 5) * Math.PI * 2 + idx * 0.7;
        const card = new THREE.Mesh(sprayCardGeo, sprayMat);
        card.position.set(
          bx + Math.cos(sa) * (rx * 0.48),
          by - 5.6 - 0.35 + (sp % 2) * 0.28,
          bz + Math.sin(sa) * (rx * 0.48)
        );
        card.rotation.y = -sa + Math.PI * 0.5;
        card.rotation.x = 0.42 + (sp % 3) * 0.14;
        card.scale.setScalar(0.88 + ((idx + sp) % 3) * 0.12);
        crownSway.add(card);
      }
    }
  });

  g.scale.setScalar(scale);
  g.userData.swayTargets = [{ node: crownSway, amp: 0.016, speed: 0.72, phase: withStele ? 0.3 : 1.9 }];
  enableShadows(g);
  return g;
}

/**
 * Feathery Nodal Moso Bamboo Grove + Young Bamboo Shoots (`徽州粉节潇洒翠竹丛 · 破土春笋`)
 * Uses curved tapering bamboo culms + alpha-cutout `个`/`介` ink-leaf sprays (zero solid cones!).
 */
function createBambooGroveCluster(THREE, materials, culmCount = 11) {
  const g = new THREE.Group();
  g.name = 'bamboo_grove';
  const sprayGeo = createCurvedSprayCardGeometry(THREE, 1.38, 1.32, 0.20);
  const swayTargets = [];

  for (let i = 0; i < culmCount; i++) {
    const a = (i / culmCount) * Math.PI * 2 + (i % 3) * 0.26;
    const r = i === 0 ? 0.05 : 0.32 + (i % 4) * 0.28;
    const h = 4.6 + (i % 5) * 0.82;
    const archOut = 0.38 + (i % 4) * 0.18;
    const bx = Math.cos(a) * r;
    const bz = Math.sin(a) * r;
    const dx = Math.cos(a) * archOut;
    const dz = Math.sin(a) * archOut;

    // Gracefully arching tapered Moso bamboo culm
    const culmGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(bx, 0, bz),
        new THREE.Vector3(bx + dx * 0.22, h * 0.36, bz + dz * 0.22),
        new THREE.Vector3(bx + dx * 0.62, h * 0.72, bz + dz * 0.62),
        new THREE.Vector3(bx + dx, h, bz + dz),
      ],
      0.062,
      0.024,
      10,
      7
    );
    g.add(new THREE.Mesh(culmGeo, materials.bambooCulm));

    // Crisp bamboo node collars (`竹节环`)
    for (let k = 1; k <= 4; k++) {
      const u = k * 0.20;
      const nx = bx + dx * Math.pow(u, 1.35);
      const nz = bz + dz * Math.pow(u, 1.35);
      const node = new THREE.Mesh(
        new THREE.TorusGeometry(0.056 * (1 - u * 0.45), 0.008, 5, 8),
        materials.carvedStone
      );
      node.rotation.x = Math.PI * 0.5;
      node.position.set(nx, h * u, nz);
      g.add(node);
    }

    // Swaying upper feathery bamboo leaf-spray crown (`潇洒竹叶梢`)
    const tipPivot = new THREE.Group();
    tipPivot.position.set(bx + dx * 0.74, h * 0.76, bz + dz * 0.74);
    for (let t = 0; t < 4; t++) {
      const ta = a + (t - 1.5) * 0.85;
      const leafFan = new THREE.Mesh(sprayGeo, materials.bambooSpray || materials.bambooFoliage);
      leafFan.position.set(Math.cos(ta) * 0.12, (t - 1) * 0.28, Math.sin(ta) * 0.12);
      leafFan.rotation.y = -ta + Math.PI * 0.5;
      leafFan.rotation.x = 0.52 + (t % 2) * 0.22;
      leafFan.scale.setScalar(0.76 + (t % 3) * 0.12);
      tipPivot.add(leafFan);
    }
    g.add(tipPivot);
    if (i % 2 === 0) {
      swayTargets.push({ node: tipPivot, amp: 0.032, speed: 1.18 + (i % 3) * 0.15, phase: i * 0.9 });
    }
  }

  // 4 Conical Sheathed Young Bamboo Shoots (`破土春笋`) & Mossy Foothill Stone at Base!
  for (let s = 0; s < 4; s++) {
    const sa = s * 1.65 + 0.4;
    const sr = 0.46 + (s % 2) * 0.34;
    const shH = 0.28 + (s % 3) * 0.11;
    const shoot = new THREE.Mesh(new THREE.ConeGeometry(0.068, shH, 7), materials.bambooRaft);
    shoot.position.set(Math.cos(sa) * sr, shH * 0.5, Math.sin(sa) * sr);
    shoot.rotation.z = (s % 2 === 0 ? 1 : -1) * 0.08;
    const sheath = new THREE.Mesh(new THREE.ConeGeometry(0.074, shH * 0.55, 7), materials.darkTimber);
    sheath.position.set(Math.cos(sa) * sr, shH * 0.26, Math.sin(sa) * sr);
    g.add(shoot, sheath);
  }

  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return g;
}

/**
 * 10-Part Sculpted Swimming Koi Carp with Articulated Veil Tail (`月沼南湖红白锦鲤 · 燕尾摆水`)
 */
function createSwimmingCarp(THREE, materials, isGold = false) {
  const g = new THREE.Group();
  g.name = 'koi_carp';
  const mat = isGold ? materials.koiGold : materials.koiRed;

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.26, 6, 12), mat);
  body.rotation.x = Math.PI * 0.5;
  body.scale.set(0.86, 1.0, 1.04);

  // Classic `红白/丹顶` dorsal pattern saddle + dark bead eyes
  const saddle = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), materials.gooseWhite);
  saddle.scale.set(0.92, 0.55, 1.45);
  saddle.position.set(0, 0.042, 0.08);
  for (const sx of [-0.046, 0.046]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), materials.inkWashTrim || materials.darkTileRidge);
    eye.position.set(sx, 0.022, 0.175);
    g.add(eye);
  }

  // Articulated bifurcated veil-tail pivot (`燕尾鳍`, animated per frame!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.17);
  for (const sy of [-0.022, 0.024]) {
    const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.19, 5), materials.gooseWhite);
    lobe.rotation.x = -Math.PI * 0.5 + sy * 3.2;
    lobe.scale.set(0.24, 1.0, 1.0);
    lobe.position.set(0, sy, -0.09);
    tailPivot.add(lobe);
  }

  const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.068, 0.15), mat);
  dorsal.position.set(0, 0.068, -0.02);
  dorsal.rotation.x = -0.18;

  for (const sx of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 5), materials.gooseWhite);
    pec.scale.y = 0.22;
    pec.position.set(sx * 0.074, -0.016, 0.05);
    pec.rotation.z = sx * 1.18;
    pec.rotation.y = -sx * 0.36;
    g.add(pec);
  }

  g.add(body, saddle, tailPivot, dorsal);
  g.userData.tailPivot = tailPivot;
  return g;
}

/**
 * Multi-Layered South Lake Lotus Cluster (`南湖荷塘 · 卷边脉纹浮叶 · 擎天立叶 · 含苞芙蓉 · 盛放粉荷 · 金莲蓬`)
 */
function createBloomingLotusPad(THREE, materials, radius = 0.48, withFlower = true, withStandingLeaf = false) {
  const g = new THREE.Group();
  g.name = 'lotus_cluster';

  // Primary cupped, radially-veined notched lotus pad (`卷边碧荷`)
  const leaf = new THREE.Mesh(createCuppedLotusPadGeometry(THREE, radius, 22), materials.lotusLeaf);
  leaf.rotation.y = radius * 7.3;
  g.add(leaf);

  // Companion young floating lotus pad
  const subLeaf = new THREE.Mesh(createCuppedLotusPadGeometry(THREE, radius * 0.60, 18), materials.lotusLeaf);
  subLeaf.rotation.y = -radius * 5.1;
  subLeaf.position.set(-radius * 0.74, 0.005, radius * 0.46);
  g.add(subLeaf);

  // Tall standing cupped umbrella lotus leaf (`田田擎盖立叶`)
  if (withStandingLeaf) {
    const stalkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, -0.04, -0.10),
      new THREE.Vector3(-0.17, 0.24, -0.12),
      new THREE.Vector3(-0.15, 0.48, -0.09),
    ]);
    const stalk = new THREE.Mesh(new THREE.TubeGeometry(stalkCurve, 6, 0.015, 6, false), materials.bambooCulm);
    const umbrella = new THREE.Mesh(createCuppedLotusPadGeometry(THREE, radius * 0.72, 20), materials.lotusLeaf);
    umbrella.position.set(-0.15, 0.47, -0.09);
    umbrella.rotation.set(0.14, 1.2, -0.10);
    g.add(stalk, umbrella);

    // Pointed pink-tipped unopened lotus bud (`含苞待放花骨朵`) beside standing leaf!
    const budStem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.36, 6), materials.bambooCulm);
    budStem.position.set(-0.04, 0.18, -0.18);
    budStem.rotation.z = -0.10;
    const bud = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.15, 8), materials.lotusPetalPink);
    bud.position.set(-0.02, 0.40, -0.18);
    bud.rotation.z = -0.10;
    g.add(budStem, bud);
  }

  if (withFlower) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.30, 6), materials.bambooCulm);
    stem.position.set(0.08, 0.15, 0.06);
    g.add(stem);

    // Double whorl of 16 cupped pink lotus petals (`出水芙蓉十六瓣`) + flat-topped golden seedpod (`莲蓬`)
    for (let ring = 0; ring < 2; ring++) {
      const cnt = 8;
      for (let p = 0; p < cnt; p++) {
        const a = (p / cnt) * Math.PI * 2 + ring * 0.39;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.046 - ring * 0.006, 7, 6), materials.lotusPetalPink);
        petal.scale.set(0.62, 1.85, 0.28);
        const rad = 0.062 - ring * 0.020;
        petal.position.set(0.08 + Math.cos(a) * rad, 0.31 + ring * 0.022, 0.06 + Math.sin(a) * rad);
        const splay = 0.68 - ring * 0.28;
        petal.rotation.y = -a + Math.PI * 0.5;
        petal.rotation.x = splay;
        g.add(petal);
      }
    }
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.018, 0.058, 10), materials.rapeseedGold);
    pod.position.set(0.08, 0.315, 0.06);
    g.add(pod);
  }
  return g;
}

/**
 * Open 4-Pillar Huizhou Field Viewing Pavilion (`南湖春晓观稼草瓦亭`)
 */
function createRapeseedFieldPavilion(THREE, materials) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.32, 3.4),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  base.position.y = 0.16;
  g.add(base);

  const eaveY = 2.95;
  for (const sx of [-1.28, 1.28]) {
    for (const sz of [-1.28, 1.28]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, eaveY - 0.42, 10), materials.darkTimber);
      col.position.set(sx, 0.32 + (eaveY - 0.42) * 0.5, sz);
      g.add(col);
    }
  }
  for (const sx of [-1.28, 1.28]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 2.35), materials.warmCedar);
    bench.position.set(sx, 0.53, 0);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 2.35), materials.warmCedar);
    backrest.position.set(sx + Math.sign(sx) * 0.14, 0.86, 0);
    backrest.rotation.z = -Math.sign(sx) * 0.18;
    g.add(bench, backrest);
  }
  const pyrRoof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.55, 4), materials.greyClayTile);
  pyrRoof.rotation.y = Math.PI * 0.25;
  pyrRoof.position.y = eaveY + 0.72;
  pyrRoof.userData.isRoof = true;
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.38, 8), materials.darkTileRidge);
  finial.position.y = eaveY + 1.62;
  finial.userData.isRoofOrnament = true;
  g.add(pyrRoof, finial);

  enableShadows(g);
  return g;
}

export function buildLeigangAndOxWaterLandscape(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_leigang_and_ox_water_landscape';
  const animatedCarp = [];
  const swayTrees = [];

  // 1. Continuous 380m × 380m Huizhou Valley, Deepened Mirror Basins & Terraced Foothills
  const terrainGeo = new THREE.PlaneGeometry(380, 380, 160, 160);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cPondAbyss = new THREE.Color(0x142625);
  const cPondShelf = new THREE.Color(0x233b39);
  const cVillageEarth = new THREE.Color(0x7c817a);
  const cMeadowGreen = new THREE.Color(0x476841);
  const cRapeseedField = new THREE.Color(0x888932);
  const cMountainForest = new THREE.Color(0x2b4b37);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = hongcunTerrainHeightAt(vx, vz);
    pos.setY(i, vy);

    if (vy < -0.55) {
      tmp.copy(cPondShelf).lerp(cPondAbyss, smoothstep(-1.2, -3.4, vy));
    } else if (Math.abs(vx) < 42 && vz > -30 && vz < 50) {
      tmp.copy(cVillageEarth).lerp(cMeadowGreen, smoothstep(32, 44, Math.abs(vx)) * 0.65);
    } else if (vz >= 50 && Math.abs(vx) < 62) {
      tmp.copy(cMeadowGreen).lerp(cRapeseedField, smoothstep(50, 60, vz) * 0.78);
    } else if (vz < -34) {
      tmp.copy(cMeadowGreen).lerp(cMountainForest, smoothstep(2, 22, vy));
    } else {
      tmp.copy(cMeadowGreen);
    }
    const shade = 0.90 + 0.10 * Math.sin(vx * 0.05 + vz * 0.04);
    colors[i * 3] = tmp.r * shade;
    colors[i * 3 + 1] = tmp.g * shade;
    colors[i * 3 + 2] = tmp.b * shade;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();
  const terrainMesh = new THREE.Mesh(terrainGeo, materials.valleyTerrain);
  terrainMesh.userData.isTerrain = true;
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Bionic Ox Water Mirrors (`月沼半月碧水` + `南湖双镜碧水`, `renderOrder = 2` over underwater reflections!)
  const moonShape = new THREE.Shape();
  moonShape.moveTo(-MOON_RADIUS + 0.05, 0);
  moonShape.absarc(0, 0, MOON_RADIUS - 0.05, Math.PI, 0, true);
  moonShape.closePath();
  const moonWaterGeo = new THREE.ShapeGeometry(moonShape, 48);
  moonWaterGeo.rotateX(-Math.PI * 0.5);
  const moonWater = new THREE.Mesh(moonWaterGeo, materials.hongcunWater);
  moonWater.position.set(0, WATER_Y, MOON_CHORD_Z);
  moonWater.renderOrder = 2;
  moonWater.receiveShadow = true;
  group.add(moonWater);

  const lakeGeo = new THREE.PlaneGeometry(SOUTH_LAKE_X_HALF * 2 - 0.2, SOUTH_LAKE_Z1 - SOUTH_LAKE_Z0 - 0.1);
  lakeGeo.rotateX(-Math.PI * 0.5);
  const lakeWater = new THREE.Mesh(lakeGeo, materials.hongcunWater);
  lakeWater.position.set(0, WATER_Y, (SOUTH_LAKE_Z0 + SOUTH_LAKE_Z1) * 0.5);
  lakeWater.renderOrder = 2;
  lakeWater.receiveShadow = true;
  group.add(lakeWater);

  // 3. 7 Misty Leigang & Huangshan Foothill Peaks + 3-Tier Cantilevered Tabular Huangshan Cloud-Pines (`黄山迎客奇松`)!
  const peakSpecs = [
    { x: 0, z: -98, r: 38, h: 49, s: 1.2 },
    { x: -52, z: -106, r: 40, h: 55, s: 2.5 },
    { x: 54, z: -104, r: 38, h: 51, s: 3.8 },
    { x: -94, z: -88, r: 36, h: 45, s: 5.1 },
    { x: 96, z: -86, r: 36, h: 46, s: 6.4 },
    { x: -28, z: -138, r: 46, h: 64, s: 7.7 },
    { x: 34, z: -136, r: 44, h: 62, s: 9.0 },
  ];
  for (const pk of peakSpecs) {
    const pm = createLeigangMountainPeak(THREE, materials, { radius: pk.r, height: pk.h, seed: pk.s });
    pm.position.set(pk.x, hongcunTerrainHeightAt(pk.x, pk.z) - 5.5, pk.z);
    group.add(pm);
  }

  // Sculpted curved trunk + 3 asymmetric cantilevered tabular pine cloud-pads (`树干 + 下叠迎客枝 + 中叠平云盖 + 顶叠冠盖`, 185 trees!)
  const pineMax = 185;
  const pineTrunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, -1.9, 0),
      new THREE.Vector3(0.18, -0.3, 0.08),
      new THREE.Vector3(-0.14, 1.1, -0.06),
      new THREE.Vector3(0.08, 2.2, 0.04),
    ],
    0.26,
    0.10,
    9,
    7
  );
  const pinePadLowerGeo = createOrganicFoliageCushionGeometry(THREE, 2.05, 0.56, 1.72, 1.4);
  const pinePadMidGeo = createOrganicFoliageCushionGeometry(THREE, 1.65, 0.52, 1.48, 3.1);
  const pinePadUpperGeo = createOrganicFoliageCushionGeometry(THREE, 1.38, 0.58, 1.32, 5.2);

  const trunkInst = new THREE.InstancedMesh(pineTrunkGeo, materials.treeBark, pineMax);
  const lowerCrownInst = new THREE.InstancedMesh(pinePadLowerGeo, materials.pineCanopy, pineMax);
  const midCrownInst = new THREE.InstancedMesh(pinePadMidGeo, materials.pineCanopy, pineMax);
  const upperCrownInst = new THREE.InstancedMesh(pinePadUpperGeo, materials.pineCanopy, pineMax);
  const dummy = new THREE.Object3D();
  const cTint = new THREE.Color();
  let pCount = 0;
  for (let i = 0; i < 310 && pCount < pineMax; i++) {
    const a = i * 2.39996;
    const rad = 50 + (i % 21) * 4.5;
    const px = Math.cos(a) * rad * 1.15;
    const pz = -8 + Math.sin(a) * rad * 0.95;
    if (Math.abs(px) < 44 && pz > -34 && pz < 69) continue;
    const py = hongcunTerrainHeightAt(px, pz);
    if (py < VILLAGE_Y - 0.05) continue;
    const sc = 0.78 + (i % 6) * 0.12;
    const lean = ((i % 5) - 2) * 0.035;
    const ca = Math.cos(a);
    const sa = Math.sin(a);

    dummy.position.set(px, py + 1.85 * sc, pz);
    dummy.rotation.set(lean, a, -lean);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(pCount, dummy.matrix);

    // Cantilevered welcoming lower cloud-pad (`迎客探枝`)
    dummy.position.set(px + ca * 0.65 * sc, py + 2.85 * sc, pz + sa * 0.65 * sc);
    dummy.rotation.set(0, a + 0.4, 0);
    dummy.scale.set(sc * 1.08, sc * 0.88, sc * 1.0);
    dummy.updateMatrix();
    lowerCrownInst.setMatrixAt(pCount, dummy.matrix);

    // Counter-balanced middle cloud-pad
    dummy.position.set(px - ca * 0.48 * sc, py + 3.65 * sc, pz - sa * 0.48 * sc);
    dummy.rotation.set(0, a - 0.7, 0);
    dummy.scale.set(sc * 1.02, sc * 0.92, sc * 0.98);
    dummy.updateMatrix();
    midCrownInst.setMatrixAt(pCount, dummy.matrix);

    // Flat-topped crown cloud-pad
    dummy.position.set(px + 0.10 * sc, py + 4.38 * sc, pz - 0.08 * sc);
    dummy.rotation.set(0, a + 1.1, 0);
    dummy.scale.setScalar(sc * 0.98);
    dummy.updateMatrix();
    upperCrownInst.setMatrixAt(pCount, dummy.matrix);

    cTint.setHSL(0.35 + (i % 4) * 0.014, 0.38, 0.18 + (i % 5) * 0.022);
    lowerCrownInst.setColorAt(pCount, cTint);
    cTint.offsetHSL(0.008, 0.02, 0.024);
    midCrownInst.setColorAt(pCount, cTint);
    cTint.offsetHSL(0.008, 0.02, 0.028);
    upperCrownInst.setColorAt(pCount, cTint);
    pCount++;
  }
  for (const inst of [trunkInst, lowerCrownInst, midCrownInst, upperCrownInst]) {
    inst.count = pCount;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
  }
  trunkInst.name = 'pine_trunks';
  lowerCrownInst.name = 'pine_crowns_lower';
  midCrownInst.name = 'pine_crowns_mid';
  upperCrownInst.name = 'pine_crowns_upper';
  group.add(trunkInst, lowerCrownInst, midCrownInst, upperCrownInst);

  // 4. Dry-Stone Terraced Golden Rapeseed Flower Sea (`徽州青石田埂油菜花梯田` + `观稼草瓦亭`)!
  for (const tz of [51.2, 56.8, 62.5]) {
    for (const sx of [-1, 1]) {
      const curbStations = [];
      for (let s = 0; s <= 10; s++) {
        const x = sx * (3.2 + s * 3.4);
        const z = tz + Math.sin(x * 0.12) * 0.85;
        const y = hongcunTerrainHeightAt(x, z) + 0.22;
        curbStations.push({ lx: x, lz: z - 0.22, rx: x, rz: z + 0.22, y });
      }
      group.add(createCurvedStoneRibbon(THREE, curbStations, 0.34, materials.ashlarStoneWall || materials.bluestoneBase));
    }
  }

  const rapeMax = 520;
  const stemInst = new THREE.InstancedMesh(
    createOrganicFoliageCushionGeometry(THREE, 0.62, 0.28, 0.62, 2.2),
    materials.rapeseedStem || materials.bambooFoliage,
    rapeMax
  );
  const rapePanicleGeo = createOrganicFoliageCushionGeometry(THREE, 0.68, 0.26, 0.65, 4.7);
  const rapeInst = new THREE.InstancedMesh(rapePanicleGeo, materials.rapeseedGold, rapeMax);
  let rCount = 0;
  for (let gx = -38; gx <= 38 && rCount < rapeMax; gx += 2.05) {
    for (let gz = 51.6; gz <= 70.2 && rCount < rapeMax; gz += 1.45) {
      if (Math.abs(gx) < 2.9) continue;
      if (gx > 21.5 && gx < 27.5 && gz > 54.0 && gz < 59.5) continue;
      const rx = gx + Math.sin(gz * 1.9 + gx * 0.3) * 0.55;
      const rz = gz + Math.cos(gx * 1.5) * 0.42;
      const ry = hongcunTerrainHeightAt(rx, rz);

      dummy.position.set(rx, ry + 0.22, rz);
      dummy.rotation.set(0, rx + rz, 0);
      dummy.scale.set(1.06, 0.92, 1.04);
      dummy.updateMatrix();
      stemInst.setMatrixAt(rCount, dummy.matrix);

      dummy.position.set(rx, ry + 0.52 + (rCount % 3) * 0.05, rz);
      dummy.rotation.set(0, rx * 1.7, 0);
      dummy.scale.set(1.12, 0.95, 1.08);
      dummy.updateMatrix();
      rapeInst.setMatrixAt(rCount, dummy.matrix);
      cTint.setHSL(0.132 + ((rCount % 5) - 2) * 0.007, 0.86, 0.51 + (rCount % 4) * 0.028);
      rapeInst.setColorAt(rCount, cTint);
      rCount++;
    }
  }
  stemInst.count = rCount;
  rapeInst.count = rCount;
  stemInst.instanceMatrix.needsUpdate = true;
  rapeInst.instanceMatrix.needsUpdate = true;
  if (rapeInst.instanceColor) rapeInst.instanceColor.needsUpdate = true;
  stemInst.computeBoundingSphere();
  rapeInst.computeBoundingSphere();
  stemInst.name = 'rapeseed_stems';
  rapeInst.name = 'rapeseed_flowers';
  group.add(stemInst, rapeInst);

  const fieldPavilion = createRapeseedFieldPavilion(THREE, materials);
  fieldPavilion.position.set(24.5, hongcunTerrainHeightAt(24.5, 56.8), 56.8);
  group.add(fieldPavilion);

  // 5. Iconic 500-Year Entrance Fengshui Trees (`村口古红杨 · 参天银杏`) & 10 Feathery Bamboo Groves
  const redPoplar = createAncientEntranceTree(THREE, materials, {
    foliageMat: materials.autumnMaple,
    sprayMat: materials.autumnMapleSpray,
    scale: 1.14,
    withStele: true,
  });
  redPoplar.position.set(-41.8, VILLAGE_Y, 17.5);

  const goldenGinkgo = createAncientEntranceTree(THREE, materials, {
    foliageMat: materials.goldenGinkgo,
    sprayMat: materials.goldenGinkgoSpray,
    scale: 1.08,
    withStele: false,
  });
  goldenGinkgo.position.set(-41.5, VILLAGE_Y, 29.2);
  group.add(redPoplar, goldenGinkgo);
  swayTrees.push(redPoplar, goldenGinkgo);

  for (const [bx, bz] of [
    [-36.5, -20.5],
    [-21.0, -28.8],
    [22.5, -26.8],
    [37.8, -17.5],
    [40.2, 8.5],
    [-39.5, 6.5],
    [41.5, 24.0],
    [41.5, 40.5],
    [-41.5, 41.5],
    [-19.5, 50.2],
  ]) {
    const grove = createBambooGroveCluster(THREE, materials, 10);
    grove.position.set(bx, hongcunTerrainHeightAt(bx, bz), bz);
    group.add(grove);
    swayTrees.push(grove);
  }

  // Sculpted Lakeside Eroded Limestone Outcrops (`南湖岸畔青石矶头叠石`)
  for (const [rx, rz, rs] of [
    [36.8, 20.2, 1.1],
    [-36.8, 46.8, 1.2],
    [36.5, 46.5, 1.0],
  ]) {
    const rock = new THREE.Mesh(
      createOrganicFoliageCushionGeometry(THREE, 1.35 * rs, 0.62 * rs, 1.05 * rs, rx + rz),
      materials.taihuStone || materials.bluestoneBase
    );
    rock.position.set(rx, VILLAGE_Y + 0.16, rz);
    const companionRock = new THREE.Mesh(
      createOrganicFoliageCushionGeometry(THREE, 0.72 * rs, 0.45 * rs, 0.68 * rs, rx * 2),
      materials.taihuStone || materials.bluestoneBase
    );
    companionRock.position.set(rx - Math.sign(rx) * 0.95, VILLAGE_Y + 0.05, rz + (rz > 30 ? -0.65 : 0.65));
    group.add(rock, companionRock);
  }

  // 6. 24 Swimming Red & Gold Koi Carp + 26 Multi-Stage South Lake & Moon Pond Lotuses!
  for (let k = 0; k < 24; k++) {
    const inMoon = k < 10;
    const carp = createSwimmingCarp(THREE, materials, k % 2 === 1);
    group.add(carp);
    animatedCarp.push({
      mesh: carp,
      tailPivot: carp.userData.tailPivot || null,
      cx: inMoon ? (k % 2 === 0 ? -4.4 : 4.4) : (k % 2 === 0 ? -14.5 : 14.5),
      cz: inMoon ? 1.4 : 31.0 + ((k % 3) - 1) * 6.8,
      rx: inMoon ? 3.4 : 5.8,
      rz: inMoon ? 2.5 : 4.4,
      speed: 0.38 + (k % 4) * 0.07,
      phase: k * 0.78,
    });
  }

  const lotusCoords = [
    [-10.5, 22.8, 0.52, true, true],
    [-9.3, 23.7, 0.44, false, true],
    [-11.7, 24.1, 0.48, true, false],
    [-8.1, 22.3, 0.45, true, true],
    [-12.8, 23.0, 0.42, false, false],
    [-22.5, 42.5, 0.54, true, true],
    [-21.3, 43.4, 0.44, false, true],
    [-23.7, 43.9, 0.50, true, false],
    [-20.2, 42.0, 0.42, true, false],
    [10.2, 23.2, 0.52, true, true],
    [11.4, 24.1, 0.44, false, true],
    [9.0, 24.5, 0.48, true, false],
    [12.5, 22.6, 0.44, true, false],
    [18.5, 41.8, 0.54, true, true],
    [19.7, 42.7, 0.45, false, true],
    [17.3, 43.2, 0.50, true, false],
    [25.2, 28.5, 0.50, true, true],
    [26.3, 29.5, 0.42, false, false],
    [24.1, 29.8, 0.46, true, true],
    [-26.5, 30.2, 0.52, true, true],
    [-25.4, 31.2, 0.44, false, true],
    [-27.6, 29.4, 0.46, true, false],
    [-6.9, 3.9, 0.42, true, true],
    [-5.9, 4.5, 0.36, false, false],
    [7.2, 4.1, 0.44, true, true],
    [8.1, 4.7, 0.36, false, false],
  ];
  lotusCoords.forEach(([lx, lz, lr, fl, st], idx) => {
    const lotus = createBloomingLotusPad(THREE, materials, lr, fl, st);
    lotus.position.set(lx, WATER_Y + 0.016 + (idx % 6) * 0.003, lz);
    lotus.renderOrder = 3;
    group.add(lotus);
  });

  return { group, animatedCarp, swayTrees };
}

// ============================================================================
// STAGE 2: Moon Pond Shore (`月沼青石驳岸`), Washing Landings (`浣衣埠头`) & `九曲水圳` Network
// ============================================================================

function createWashingLandingProps(THREE, materials) {
  const g = new THREE.Group();
  // Grooved Yixian bluestone laundry rubbing slab (`青石搓衣板`)
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.38), materials.carvedStone);
  board.position.set(-0.46, 0.04, 0);
  board.rotation.x = 0.22;

  // Traditional wooden laundry tub (`徽式木箍洗衣盆`)
  const tubWall = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.18, 12), materials.warmCedar);
  tubWall.position.set(0.46, 0.09, -0.04);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 5, 12), materials.darkTimber);
  hoop.rotation.x = Math.PI * 0.5;
  hoop.position.set(0.46, 0.11, -0.04);

  // Woven bamboo basket (`竹编衣篓`)
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.22, 10), materials.wovenBamboo || materials.bambooRaft);
  basket.position.set(0.52, 0.11, -0.44);
  g.add(board, tubWall, hoop, basket);
  return g;
}

export function buildMoonPondShoreAndShuizhen(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_moon_pond_shore_and_shuizhen';

  // 1. Half-Moon Moon Pond Coursed Ashlar Retaining Wall & Moulded Bluestone Curb (`月沼北弧南弦驳岸`)
  const arcSegs = 40;
  const arcWallStations = [];
  const arcLipStations = [];
  for (let i = 0; i <= arcSegs; i++) {
    const a = Math.PI - (i / arcSegs) * Math.PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    arcWallStations.push({
      lx: ca * (MOON_RADIUS - 0.06),
      lz: MOON_CHORD_Z - sa * (MOON_RADIUS - 0.06),
      rx: ca * (MOON_RADIUS + 0.52),
      rz: MOON_CHORD_Z - sa * (MOON_RADIUS + 0.52),
      y: VILLAGE_Y + 0.08,
    });
    arcLipStations.push({
      lx: ca * (MOON_RADIUS - 0.14),
      lz: MOON_CHORD_Z - sa * (MOON_RADIUS - 0.14),
      rx: ca * (MOON_RADIUS + 0.60),
      rz: MOON_CHORD_Z - sa * (MOON_RADIUS + 0.60),
      y: VILLAGE_Y + 0.165,
    });
  }
  const shoreWallDepth = VILLAGE_Y + 0.08 - SHORE_WALL_FOOT_Y;
  group.add(
    createCurvedStoneRibbon(THREE, arcWallStations, shoreWallDepth, materials.ashlarStoneWall || materials.bluestoneBase),
    createCurvedStoneRibbon(THREE, arcLipStations, 0.08, materials.carvedStone)
  );

  // Straight Southern Chord Wall & Coping (`Z = +6.50 .. +7.08`)
  const chordWall = new THREE.Mesh(
    new THREE.BoxGeometry((MOON_RADIUS + 0.52) * 2, shoreWallDepth, 0.54),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  chordWall.position.set(0, SHORE_WALL_FOOT_Y + shoreWallDepth * 0.5, MOON_CHORD_Z + 0.28);
  const chordLip = new THREE.Mesh(
    new THREE.BoxGeometry((MOON_RADIUS + 0.60) * 2, 0.08, 0.64),
    materials.carvedStone
  );
  chordLip.position.set(0, VILLAGE_Y + 0.125, MOON_CHORD_Z + 0.30);
  group.add(chordWall, chordLip);

  // 4 Stepped Bluestone Washing Landings (`月沼浣衣汲水埠头`) + Authentic Laundry Slabs & Wooden Tubs!
  for (const angDeg of [35, 90, 145]) {
    const rad = (angDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uz = -Math.sin(rad);
    const stepGroup = new THREE.Group();
    stepGroup.position.set(ux * (MOON_RADIUS - 0.14), 0, MOON_CHORD_Z + uz * (MOON_RADIUS - 0.14));
    stepGroup.rotation.y = Math.atan2(-ux, -uz);
    for (let s = 0; s < 4; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.34), materials.bluestoneTrim);
      st.position.set(0, VILLAGE_Y - 0.06 - s * 0.16, 0.18 + s * 0.28);
      stepGroup.add(st);
    }
    if (angDeg !== 90) {
      const props = createWashingLandingProps(THREE, materials);
      props.position.set(0, VILLAGE_Y - 0.38, 0.74);
      stepGroup.add(props);
    }
    group.add(stepGroup);
  }
  for (let s = 0; s < 4; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.34), materials.bluestoneTrim);
    st.position.set(-5.6, VILLAGE_Y - 0.06 - s * 0.16, MOON_CHORD_Z - 0.16 - s * 0.28);
    group.add(st);
  }
  const southWashProps = createWashingLandingProps(THREE, materials);
  southWashProps.position.set(-5.6, VILLAGE_Y - 0.38, MOON_CHORD_Z - 0.72);
  southWashProps.rotation.y = Math.PI;
  group.add(southWashProps);

  // Lotus-Capped Bluestone Bollards (`池畔莲花青石望柱`) & Lakeside Stone Benches (`青石条凳`) around Moon Pond
  for (let b = 0; b <= 12; b++) {
    const a = Math.PI - (b / 12) * Math.PI;
    const bx = Math.cos(a) * (MOON_RADIUS + 0.34);
    const bz = MOON_CHORD_Z - Math.sin(a) * (MOON_RADIUS + 0.34);
    const bollard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), materials.bluestoneTrim);
    bollard.position.set(bx, VILLAGE_Y + 0.37, bz);
    const lotusCap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), materials.carvedStone);
    lotusCap.scale.y = 1.25;
    lotusCap.position.set(bx, VILLAGE_Y + 0.63, bz);
    group.add(bollard, lotusCap);
  }
  for (const bx of [-8.8, 8.8]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.11, 0.42), materials.carvedStone);
    bench.position.set(bx, VILLAGE_Y + 0.44, MOON_CHORD_Z + 0.44);
    for (const lx of [-0.62, 0.62]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.34), materials.bluestoneBase);
      leg.position.set(bx + lx, VILLAGE_Y + 0.22, MOON_CHORD_Z + 0.44);
      group.add(leg);
    }
    group.add(bench);
  }

  // 2. Non-Overlapping Radiating Bluestone Village Promenades & Alley Network (`topY = +0.05`, 100% disjoint in XZ!)
  const promStations = [];
  for (let i = 0; i <= arcSegs; i++) {
    const a = Math.PI - (i / arcSegs) * Math.PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    promStations.push({
      lx: ca * (MOON_RADIUS + 0.62),
      lz: MOON_CHORD_Z - sa * (MOON_RADIUS + 0.62),
      rx: ca * (MOON_RADIUS + 4.40),
      rz: MOON_CHORD_Z - sa * (MOON_RADIUS + 4.40),
      y: VILLAGE_Y + 0.05,
    });
  }
  group.add(createCurvedStoneRibbon(THREE, promStations, 0.05, materials.bluestonePaving, 0.28));

  const alleyPads = [
    // South-of-Moon-Pond Straight Street (`Z ∈ [7.12, 9.04], X ∈ [-38.0, +38.0]`)
    { x: 0.0, z: 8.08, w: 76.0, d: 1.92 },
    // South-of-Shuizhen Street West of Branch Canal (`Z ∈ [10.06, 18.36], X ∈ [-38.0, +14.06]`)
    { x: -11.97, z: 14.21, w: 52.06, d: 8.30 },
    // South-of-Shuizhen Street East of Branch Canal (`Z ∈ [10.06, 18.36], X ∈ [+15.14, +38.0]`)
    { x: 26.57, z: 14.21, w: 22.86, d: 8.30 },
    // Chengzhitang Eastern Precinct Paving (`X ∈ [+17.85, +38.0], Z ∈ [-18.5, +7.08]`)
    { x: 27.925, z: -5.71, w: 20.15, d: 25.58 },
    // Western Village Lane Paving West of West Intake Canal (`X ∈ [-38.0, -18.55], Z ∈ [-18.5, +7.08]`)
    { x: -28.275, z: -5.71, w: 19.45, d: 25.58 },
    // Northern Back-Alley Paving (`Z ∈ [-27.8, -18.6], X ∈ [-36.0, +36.0]`, strictly north of `promStations` `Z = -11.1`!)
    { x: 0.0, z: -23.2, w: 72.0, d: 9.2 },
  ];
  for (const p of alleyPads) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.05, p.d), materials.bluestonePaving);
    pad.position.set(p.x, VILLAGE_Y + 0.025, p.z);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // 3. Winding `九曲水圳` ("Ox Intestines" Canal Network: West Intake + Main East-West + South Branch) + 7 Stone Footbridges!
  // (a) Main East-West `九曲水圳` (`Z = 9.55, X ∈ [-38.0, +38.0]`)
  for (const sz of [-0.48, 0.48]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(76.0, 0.34, 0.16), materials.bluestoneTrim);
    curb.position.set(0, VILLAGE_Y - 0.05, 9.55 + sz);
    group.add(curb);
  }
  const shuizhenWater = new THREE.Mesh(new THREE.PlaneGeometry(75.8, 0.78), materials.hongcunWater);
  shuizhenWater.rotation.x = -Math.PI * 0.5;
  shuizhenWater.position.set(0, VILLAGE_Y - 0.14, 9.55);
  group.add(shuizhenWater);

  // (b) Western Intake Canal (`西溪引水圳`, `X = -18.05, Z ∈ [-18.4, +9.02]`) bringing spring water down the western lane!
  for (const sx of [-0.42, 0.42]) {
    const wCurb = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 27.42), materials.bluestoneTrim);
    wCurb.position.set(-18.05 + sx, VILLAGE_Y - 0.05, -4.69);
    group.add(wCurb);
  }
  const westCanalWater = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 27.42), materials.hongcunWater);
  westCanalWater.rotation.x = -Math.PI * 0.5;
  westCanalWater.position.set(-18.05, VILLAGE_Y - 0.13, -4.69);
  group.add(westCanalWater);

  // 3 Footbridges across Western Intake Canal (`Z = -8.5`, `Z = +1.2`, and `Z = +8.08` street junction)
  for (const bz of [-8.5, 1.2, 8.08]) {
    group.add(
      createCurvedStoneRibbon(
        THREE,
        [
          { lx: -18.62, lz: bz - 0.85, rx: -18.62, rz: bz + 0.85, y: 0.08 },
          { lx: -18.05, lz: bz - 0.85, rx: -18.05, rz: bz + 0.85, y: 0.17 },
          { lx: -17.48, lz: bz - 0.85, rx: -17.48, rz: bz + 0.85, y: 0.08 },
        ],
        0.075,
        materials.carvedStone
      )
    );
  }

  // (c) Eastern Southward Sluice linking `九曲水圳` (`Z = 10.02`) into `南湖` (`Z = 18.68`) along `X = +14.60`
  for (const sx of [-0.44, 0.44]) {
    const bCurb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 8.66), materials.bluestoneTrim);
    bCurb.position.set(14.60 + sx, VILLAGE_Y - 0.05, 14.35);
    group.add(bCurb);
  }
  const branchWater = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 8.66), materials.hongcunWater);
  branchWater.rotation.x = -Math.PI * 0.5;
  branchWater.position.set(14.60, VILLAGE_Y - 0.13, 14.35);
  group.add(branchWater);
  group.add(
    createCurvedStoneRibbon(
      THREE,
      [
        { lx: 14.02, lz: 13.55, rx: 14.02, rz: 15.15, y: 0.08 },
        { lx: 14.60, lz: 13.55, rx: 14.60, rz: 15.15, y: 0.17 },
        { lx: 15.18, lz: 13.55, rx: 15.18, rz: 15.15, y: 0.08 },
      ],
      0.075,
      materials.carvedStone
    )
  );

  // (d) 6 Cambered Bluestone Slab Footbridges (`水圳青石板小平桥`) across `九曲水圳`
  for (const bx of [-31.5, -21.5, -8.2, 0.0, 8.5, 22.2]) {
    const bWidth = bx === 0.0 ? 3.5 : 1.95;
    const fStations = [
      { lx: bx - bWidth * 0.5, lz: 8.84, rx: bx + bWidth * 0.5, rz: 8.84, y: 0.09 },
      { lx: bx - bWidth * 0.5, lz: 9.55, rx: bx + bWidth * 0.5, rz: 9.55, y: 0.19 },
      { lx: bx - bWidth * 0.5, lz: 10.26, rx: bx + bWidth * 0.5, rz: 10.26, y: 0.09 },
    ];
    group.add(createCurvedStoneRibbon(THREE, fStations, 0.085, materials.carvedStone));
  }

  // 4. South Lake Coursed Ashlar Stone Retaining Walls & Moulded Copings (`南湖青石驳岸`)
  const lakeWallH = VILLAGE_Y + 0.12 - SHORE_WALL_FOOT_Y;
  const lakeWallY = SHORE_WALL_FOOT_Y + lakeWallH * 0.5;
  for (const sz of [SOUTH_LAKE_Z0 - 0.25, SOUTH_LAKE_Z1 + 0.25]) {
    const wz = new THREE.Mesh(
      new THREE.BoxGeometry(SOUTH_LAKE_X_HALF * 2 + 1.0, lakeWallH, 0.52),
      materials.ashlarStoneWall || materials.bluestoneBase
    );
    wz.position.set(0, lakeWallY, sz);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(SOUTH_LAKE_X_HALF * 2 + 1.14, 0.085, 0.64), materials.carvedStone);
    lip.position.set(0, VILLAGE_Y + 0.16, sz);
    group.add(wz, lip);
  }
  for (const sx of [-SOUTH_LAKE_X_HALF - 0.25, SOUTH_LAKE_X_HALF + 0.25]) {
    const wx = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, lakeWallH, SOUTH_LAKE_Z1 - SOUTH_LAKE_Z0 - 0.16),
      materials.ashlarStoneWall || materials.bluestoneBase
    );
    wx.position.set(sx, lakeWallY, (SOUTH_LAKE_Z0 + SOUTH_LAKE_Z1) * 0.5);
    const lipX = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.085, SOUTH_LAKE_Z1 - SOUTH_LAKE_Z0 - 0.16),
      materials.carvedStone
    );
    lipX.position.set(sx, VILLAGE_Y + 0.16, (SOUTH_LAKE_Z0 + SOUTH_LAKE_Z1) * 0.5);
    group.add(wx, lipX);
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 3: Ming Dynasty Wang Clan Ancestral Hall (`汪氏宗祠 · 乐叙堂`) + Moon Pond Inverted Reflection!
// ============================================================================

function createHuizhouStoneLion(THREE, materials, { scale = 0.92, isFemale = false } = {}) {
  const g = new THREE.Group();
  // Moulded Sumeru pedestal (`须弥座石狮台`)
  const pedBot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.58), materials.ashlarStoneWall || materials.bluestoneBase);
  pedBot.position.y = 0.08;
  const pedWaist = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.48), materials.carvedHuizhouBrick);
  pedWaist.position.y = 0.24;
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.10, 0.56), materials.carvedStone);
  pedTop.position.y = 0.37;

  // Muscular haunches, arched spine & curly tail
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), materials.carvedStone);
  haunch.scale.set(0.95, 1.05, 1.15);
  haunch.position.set(0, 0.56, -0.08);

  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.24, 6, 10), materials.carvedStone);
  chest.position.set(0, 0.74, 0.04);
  chest.rotation.x = 0.38;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), materials.carvedStone);
  head.position.set(0, 1.00, 0.13);
  head.rotation.y = isFemale ? 0.16 : -0.16;

  // Curly mane bumps (`卷毛螺髻`)
  for (let m = 0; m < 7; m++) {
    const a = -0.9 + (m / 6) * 1.8;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), materials.bluestoneTrim);
    curl.position.set(Math.sin(a) * 0.18, 1.02 + Math.cos(a) * 0.08, 0.04);
    g.add(curl);
  }

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.13, 0.18), materials.bluestoneTrim);
  snout.position.set(0, 0.96, 0.29);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 6, 12), materials.gildedBronze);
  collar.rotation.x = Math.PI * 0.42;
  collar.position.set(0, 0.86, 0.10);

  // Either openwork brocade ball (`绣球`) or playful cub (`幼狮`) under front paw
  const orb = new THREE.Mesh(
    isFemale ? new THREE.CapsuleGeometry(0.06, 0.08, 5, 6) : new THREE.SphereGeometry(0.095, 8, 8),
    materials.bluestoneTrim
  );
  orb.position.set(isFemale ? -0.10 : 0.10, 0.51, 0.19);

  for (const sx of [-0.11, 0.11]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.36, 8), materials.carvedStone);
    leg.position.set(sx, 0.60, 0.15);
    g.add(leg);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.26, 6), materials.bluestoneTrim);
  tail.position.set(0, 0.68, -0.24);
  tail.rotation.x = -0.45;

  g.add(pedBot, pedWaist, pedTop, haunch, chest, head, snout, collar, orb, tail);
  g.scale.setScalar(scale);
  return g;
}

export function buildLexutangAncestralHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_lexutang_ancestral_hall';
  group.position.set(0, VILLAGE_Y, -16.8);

  const width = 16.4;
  const depth = 11.8;
  const hx = width * 0.5;
  const hz = depth * 0.5;
  const wallT = 0.30;
  const floorY = 0.32;

  // 1. Ceremonial Bluestone Forecourt Terrace (`宗祠月台`), Balustrades, Guardian Lions & `夹杆石` Flagpole Plinths
  const baseSlab = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.4, floorY, depth + 1.9),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  baseSlab.position.set(0, floorY * 0.5, 0.65);
  group.add(baseSlab);

  for (let s = 0; s < 3; s++) {
    const sh = floorY * ((3 - s) / 3);
    const st = new THREE.Mesh(new THREE.BoxGeometry(3.9, sh, 0.32), materials.carvedStone);
    st.position.set(0, sh * 0.5, hz + 1.74 + s * 0.30);
    group.add(st);
  }
  addHuizhouStoneBalustrade(THREE, group, materials, -hx, hz + 1.48, -2.15, hz + 1.48, floorY);
  addHuizhouStoneBalustrade(THREE, group, materials, 2.15, hz + 1.48, hx, hz + 1.48, floorY);

  for (const sx of [-2.52, 2.52]) {
    const lion = createHuizhouStoneLion(THREE, materials, { scale: 0.94, isFemale: sx > 0 });
    lion.position.set(sx, floorY, hz + 1.14);
    group.add(lion);
  }

  // Twin Ancestral Clan Stone Flagpole Holders (`徽州宗祠功名夹杆石`)
  for (const sx of [-6.4, 6.4]) {
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.72), materials.bluestoneBase);
    pBase.position.set(sx, floorY + 0.18, hz + 1.05);
    for (const sz of [-0.18, 0.18]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.35, 0.12), materials.carvedStone);
      cheek.position.set(sx, floorY + 0.85, hz + 1.05 + sz);
      group.add(cheek);
    }
    group.add(pBase);
  }

  // 2. Flanking 5-Tier `五岳朝天` `印斗式马头墙` (`eaveY = 6.35, ridgeY = 9.05`)
  const eaveY = 6.35;
  const ridgeRise = 2.70;
  for (const sx of [-1, 1]) {
    const matou = createMatouqiangGableWall(THREE, materials, {
      halfDepth: hz,
      eaveY,
      ridgeY: eaveY + ridgeRise,
      tiers: 5,
      wallThick: wallT,
      dadoH: 0.86,
    });
    matou.position.x = sx * (hx - wallT * 0.5);
    group.add(matou);
  }

  // 3. Rear Wall (`-Z`), South Flanking Wings (`+Z`), Black-Ink Eave Trim & 4-Pillar 3-Story `汪氏宗祠` Gatehouse!
  const inkH = 0.16;
  const wallH = eaveY - 0.20 - 0.86 - inkH;
  const innerW = width - wallT * 2 - 0.02;

  const rearDado = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.86, 0.28), materials.ashlarStoneWall || materials.bluestoneBase);
  rearDado.position.set(0, 0.43, -hz + 0.16);
  const rearWhite = new THREE.Mesh(new THREE.BoxGeometry(innerW, wallH, 0.26), materials.huizhouWhiteWall);
  rearWhite.position.set(0, 0.86 + wallH * 0.5, -hz + 0.16);
  const rearInk = new THREE.Mesh(new THREE.BoxGeometry(innerW, inkH, 0.27), materials.inkWashTrim);
  rearInk.position.set(0, eaveY - 0.20 - inkH * 0.5, -hz + 0.16);
  group.add(rearDado, rearWhite, rearInk);

  for (const sx of [-1, 1]) {
    const wWing = 5.05;
    const fDado = new THREE.Mesh(new THREE.BoxGeometry(wWing, 0.86, 0.28), materials.ashlarStoneWall || materials.bluestoneBase);
    fDado.position.set(sx * 5.34, 0.43, hz - 0.16);
    const fWhite = new THREE.Mesh(new THREE.BoxGeometry(wWing, wallH, 0.26), materials.huizhouWhiteWall);
    fWhite.position.set(sx * 5.34, 0.86 + wallH * 0.5, hz - 0.16);
    const fInk = new THREE.Mesh(new THREE.BoxGeometry(wWing, inkH, 0.27), materials.inkWashTrim);
    fInk.position.set(sx * 5.34, eaveY - 0.20 - inkH * 0.5, hz - 0.16);
    const fWin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.48, 0.34), materials.latticeWindow);
    fWin.position.set(sx * 5.34, 3.65, hz - 0.16);
    const fHood = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.10, 0.52), materials.greyClayTile);
    fHood.position.set(sx * 5.34, 4.48, hz + 0.04);
    fHood.rotation.x = 0.22;
    fHood.userData.isRoofOrnament = true;
    group.add(fDado, fWhite, fInk, fWin, fHood);
  }

  const gatehouse = createHuizhouBrickCarvedGatehouse(THREE, materials, {
    width: 5.6,
    plaqueMat: materials.plaqueZongci,
    threeBay: true,
  });
  gatehouse.position.set(0, floorY, hz - 0.08);
  group.add(gatehouse);

  // 4. `四水归堂` Skywell Roof (`z = +2.05`) + Rear `享堂` Main Hall Pitched Roof (`z = -3.85`)
  const roofHalfX = hx - wallT - 0.01;
  const skywellRoof = createSishuiGuitangSkywellRoof(THREE, materials, {
    outerHX: roofHalfX,
    outerHZ: 4.1,
    innerHX: 2.85,
    innerHZ: 1.55,
    yOuter: eaveY + 1.15,
    yInner: 5.20,
  });
  skywellRoof.position.z = 2.05;
  group.add(skywellRoof);

  const skyCistern = createSkywellCisternAndVats(THREE, materials, {
    innerHX: 2.55,
    innerHZ: 1.32,
    floorY,
  });
  skyCistern.position.z = 2.05;
  group.add(skyCistern);

  const mainHallRoof = createHuizhouPitchedRoof(THREE, materials, {
    halfSpanX: roofHalfX,
    halfSpanZ: 2.35,
    yEave: eaveY + 0.35,
    riseY: 2.18,
    withAoyu: true,
  });
  mainHallRoof.position.z = -3.85;
  group.add(mainHallRoof);

  // 5. Interior `梭柱` Columns on Drum-Mirror Stone Plinths, Crescent `冬瓜梁`, `「乐叙堂」` Plaque & Ancestral Tablet Shrine!
  const colH = eaveY - 0.24 - floorY;
  for (const cx of [-5.8, -2.9, 2.9, 5.8]) {
    for (const cz of [-5.1, -2.1, 0.45, 3.65]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.24, 14), materials.carvedStone);
      base.position.set(cx, floorY + 0.12, cz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, colH, 14), materials.darkTimber);
      col.position.set(cx, floorY + 0.24 + colH * 0.5, cz);
      group.add(base, col);
    }
  }
  for (const bz of [-2.1, 0.45]) {
    const melonBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 11.8, 12), materials.warmCedar);
    melonBeam.rotation.z = Math.PI * 0.5;
    melonBeam.position.set(0, 5.58, bz);
    group.add(melonBeam);
  }
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.94, 0.12), materials.plaqueLexutang);
  plaque.position.set(0, 5.36, -1.98);
  plaque.rotation.x = 0.12;
  group.add(plaque);

  for (const sx of [-2.50, 2.50]) {
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.30, 0.14), materials.gildedWoodcarving);
    queti.position.set(sx, 5.30, -2.1);
    group.add(queti);
  }

  // Ancestral Spirit-Tablet Shrine (`先祖牌位神龛`), Lacquer Altar, Bronze Tripod Censer & Candlesticks
  const screen = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.95, 0.22), materials.darkTimber);
  screen.position.set(0, floorY + 1.975, -4.88);
  const screenCarving = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.75, 0.26), materials.gildedWoodcarving);
  screenCarving.position.set(0, floorY + 2.22, -4.88);
  // 7 Stepped gilded ancestral spirit tablets (`历代祖宗牌位`)
  for (let t = -3; t <= 3; t++) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.08), materials.gildedBronze);
    tab.position.set(t * 0.32, floorY + 1.16, -4.42);
    group.add(tab);
  }
  const altarTable = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.88, 0.96), materials.crimsonLacquer);
  altarTable.position.set(0, floorY + 0.44, -4.15);
  const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.28, 12), materials.gildedBronze);
  censer.position.set(0, floorY + 1.02, -4.15);
  for (const cx of [-0.72, 0.72]) {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.36, 8), materials.crimsonLacquer);
    candle.position.set(cx, floorY + 1.06, -4.15);
    group.add(candle);
  }
  for (const sx of [-1.95, 1.95]) {
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.02, 0.58), materials.darkTimber);
    chair.position.set(sx, floorY + 0.51, -4.15);
    group.add(chair);
  }
  group.add(screen, screenCarving, altarTable, censer);

  enableShadows(group);

  // 6. Crisp Moon Pond Inverted Reflection Silhouette of `乐叙堂` (`月沼倒影五叠马头墙`, strictly inside Moon Pond!)
  // Local `z = +12.6 .. +18.2` corresponds to world `Z = -4.2 .. +1.4` inside Moon Pond (`R = 13.2`), `Y ∈ [-3.25, -0.82]`!
  if (materials.waterReflectionWall && materials.waterReflectionTile) {
    const refl = new THREE.Group();
    refl.position.set(0, WATER_Y - 0.16, 13.6); // world `Z = -3.2` inside Moon Pond!
    const rWall = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.85, 0.22), materials.waterReflectionWall);
    rWall.position.set(0, -1.05, 0);
    const rGate = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.45, 0.36), materials.waterReflectionTile);
    rGate.position.set(0, -0.88, 0.12);
    const rRoof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.55, 1.2), materials.waterReflectionTile);
    rRoof.position.set(0, -2.05, -0.35);
    refl.add(rWall, rGate, rRoof);
    for (const sx of [-7.35, 7.35]) {
      for (let st = 0; st < 3; st++) {
        const stepM = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.55 + st * 0.38, 1.15), materials.waterReflectionWall);
        stepM.position.set(sx, -(0.85 + st * 0.20), 0.9 - st * 1.05);
        const capM = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 1.25), materials.waterReflectionTile);
        capM.position.set(sx, -(1.68 + st * 0.38), 0.9 - st * 1.05);
        refl.add(stepM, capM);
      }
    }
    markAsReflection(refl);
    group.add(refl);
  }

  return { group };
}

// ============================================================================
// STAGE 4: Qing Dynasty `承志堂` ("Folk Forbidden City" `民间故宫 · 走马楼 · 吞云轩书院假山`)
// ============================================================================

export function buildChengzhitangMansion(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_chengzhitang_mansion';
  group.position.set(24.8, VILLAGE_Y, -6.8);

  const mainW = 14.2;
  const mainD = 15.8;
  const hx = mainW * 0.5; // `7.1 -> world X ∈ [17.7, 31.9]`
  const hz = mainD * 0.5; // `7.9 -> world Z ∈ [-14.7, +1.1]`
  const wallT = 0.30;
  const floorY = 0.28;
  const eaveY = 7.25;
  const ridgeRise = 2.48;

  // 1. Raised Bluestone Plinth & Flanking 5-Tier `五岳朝天印斗式马头墙`
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(mainW, floorY, mainD),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  plinth.position.y = floorY * 0.5;
  group.add(plinth);

  for (const sx of [-1, 1]) {
    // Split west gable around `westGate` (`z = +3.8`)? `createMatouqiangGableWall` is continuous, so place `westGate` proud on `x = -hx - 0.18` with its dark foyer recess!
    const gable = createMatouqiangGableWall(THREE, materials, {
      halfDepth: hz,
      eaveY,
      ridgeY: eaveY + ridgeRise,
      tiers: 5,
      wallThick: wallT,
      dadoH: 0.92,
    });
    gable.position.x = sx * (hx - wallT * 0.5);
    group.add(gable);
  }

  // Central Transverse Firewall (`前后两进中封火山墙`, split around central `中门` passageway!)
  const midFirewall = createMatouqiangGableWall(THREE, materials, {
    halfDepth: hx - 0.1,
    eaveY: eaveY + 0.15,
    ridgeY: eaveY + ridgeRise + 0.25,
    tiers: 4,
    wallThick: 0.26,
    dadoH: 0.92,
  });
  midFirewall.rotation.y = Math.PI * 0.5;
  midFirewall.position.z = 0.0;
  group.add(midFirewall);

  // 2. Towering Snow-White Rear Wall (`-Z`) & Split Front Wall (`+Z`, open around `southGate`!) + Black-Ink Frieze
  const inkH = 0.16;
  const wallH = eaveY - 0.20 - 0.92 - inkH;
  const innerW = mainW - wallT * 2 - 0.02;

  // Rear facade (`-Z`)
  const zRear = -(hz - 0.16);
  const rDado = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.92, 0.28), materials.ashlarStoneWall || materials.bluestoneBase);
  rDado.position.set(0, 0.46, zRear);
  const rWhite = new THREE.Mesh(new THREE.BoxGeometry(innerW, wallH, 0.26), materials.huizhouWhiteWall);
  rWhite.position.set(0, 0.92 + wallH * 0.5, zRear);
  const rInk = new THREE.Mesh(new THREE.BoxGeometry(innerW, inkH, 0.27), materials.inkWashTrim);
  rInk.position.set(0, eaveY - 0.20 - inkH * 0.5, zRear);
  group.add(rDado, rWhite, rInk);

  // Front facade (`+Z`) split around `southGate` (`|x| > 1.05`)
  const zFront = hz - 0.16;
  const wingW = (innerW - 2.10) * 0.5;
  for (const sx of [-1, 1]) {
    const wx = sx * (1.05 + wingW * 0.5);
    const fDado = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.92, 0.28), materials.ashlarStoneWall || materials.bluestoneBase);
    fDado.position.set(wx, 0.46, zFront);
    const fWhite = new THREE.Mesh(new THREE.BoxGeometry(wingW, wallH, 0.26), materials.huizhouWhiteWall);
    fWhite.position.set(wx, 0.92 + wallH * 0.5, zFront);
    const fInk = new THREE.Mesh(new THREE.BoxGeometry(wingW, inkH, 0.27), materials.inkWashTrim);
    fInk.position.set(wx, eaveY - 0.20 - inkH * 0.5, zFront);
    group.add(fDado, fWhite, fInk);
  }
  const overGateH = eaveY - 0.20 - 3.20 - inkH;
  const overGateWhite = new THREE.Mesh(new THREE.BoxGeometry(2.14, overGateH, 0.26), materials.huizhouWhiteWall);
  overGateWhite.position.set(0, 3.20 + overGateH * 0.5, zFront);
  const overGateInk = new THREE.Mesh(new THREE.BoxGeometry(2.14, inkH, 0.27), materials.inkWashTrim);
  overGateInk.position.set(0, eaveY - 0.20 - inkH * 0.5, zFront);
  group.add(overGateWhite, overGateInk);

  // High carved stone security/ventilation windows (`徽商深宅高窗`)
  for (const szSign of [-1, 1]) {
    for (const wx of [-4.3, 4.3]) {
      const highWin = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.04, 0.36), materials.carvedHuizhouBrick);
      highWin.position.set(wx, 5.48, szSign * (hz - 0.16));
      const winHood = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.09, 0.46), materials.darkTileRidge);
      winHood.position.set(wx, 6.08, szSign * (hz + 0.04));
      winHood.userData.isRoofOrnament = true;
      group.add(highWin, winHood);
    }
  }

  // Ceremonial South & West `八字字牌青砖门楼` Gatehouses
  const southGate = createHuizhouBrickCarvedGatehouse(THREE, materials, {
    width: 5.0,
    plaqueMat: materials.plaqueChengzhitang,
    threeBay: true,
  });
  southGate.position.set(0, floorY, hz - 0.04);
  group.add(southGate);

  const westGate = createHuizhouBrickCarvedGatehouse(THREE, materials, {
    width: 3.9,
    plaqueMat: null,
    threeBay: false,
  });
  westGate.rotation.y = -Math.PI * 0.5;
  westGate.position.set(-hx - 0.14, floorY, 3.8);
  group.add(westGate);

  // 3. Twin `四水归堂` Skywell Roofs + Full 4-Sided 2-Story `走马楼` Timber Colonnades & `美人靠` Galleries!
  const roofHX = hx - wallT - 0.02;
  const colTopY = eaveY - 0.24;
  for (const [cz, isRear] of [
    [3.95, false],
    [-3.95, true],
  ]) {
    const skyRoof = createSishuiGuitangSkywellRoof(THREE, materials, {
      outerHX: roofHX,
      outerHZ: 3.75,
      innerHX: 2.55,
      innerHZ: 1.38,
      yOuter: eaveY + (isRear ? 1.38 : 1.08),
      yInner: 5.55,
    });
    skyRoof.position.z = cz;
    const cistern = createSkywellCisternAndVats(THREE, materials, {
      innerHX: 2.25,
      innerHZ: 1.15,
      floorY,
    });
    cistern.position.z = cz;
    group.add(skyRoof, cistern);

    // 4 Corner & Intermediate `走马楼` Timber Columns + 2nd-Story Wooden Floor Deck + 4-Sided Gilded Balustrades!
    for (const sx of [-2.65, 2.65]) {
      for (const sz of [-1.48, 1.48]) {
        const pStone = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.22, 12), materials.carvedStone);
        pStone.position.set(sx, floorY + 0.11, cz + sz);
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.17, colTopY - floorY - 0.22, 12),
          materials.darkTimber
        );
        col.position.set(sx, floorY + 0.22 + (colTopY - floorY - 0.22) * 0.5, cz + sz);
        group.add(pStone, col);
      }
      const railX = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 2.96), materials.gildedWoodcarving);
      railX.position.set(sx, 3.92, cz);
      const beamX = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 3.10), materials.warmCedar);
      beamX.position.set(sx, 3.48, cz);
      group.add(railX, beamX);
    }
    for (const sz of [-1.48, 1.48]) {
      const railZ = new THREE.Mesh(new THREE.BoxGeometry(5.30, 0.72, 0.10), materials.gildedWoodcarving);
      railZ.position.set(0, 3.92, cz + sz);
      const beamZ = new THREE.Mesh(new THREE.BoxGeometry(5.46, 0.20, 0.18), materials.warmCedar);
      beamZ.position.set(0, 3.48, cz + sz);
      group.add(railZ, beamZ);
    }
  }

  // 4. Sumptuous `百子闹元宵 · 唐肃宗宴官图` Gilded Beams, `狮象雀替`, 12-Panel `莲花门` & `「承志堂」` Plaque!
  for (const cz of [2.1, -5.8]) {
    const gBeam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.46, 0.28), materials.gildedWoodcarving);
    gBeam.position.set(0, 4.98, cz);
    const doors = new THREE.Mesh(new THREE.BoxGeometry(5.3, 3.05, 0.14), materials.gildedWoodcarving);
    doors.position.set(0, floorY + 1.525, cz - 0.46);
    for (const sx of [-2.25, 2.25]) {
      const queti = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.18), materials.gildedBronze);
      queti.position.set(sx, 4.66, cz);
      group.add(queti);
    }
    group.add(gBeam, doors);
  }
  const czPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.90, 0.12), materials.plaqueChengzhitang);
  czPlaque.position.set(0, 5.30, -5.52);
  czPlaque.rotation.x = 0.12;
  group.add(czPlaque);

  // 5. Eastern `吞云轩` Study Hall + Enclosed Scholar's Rockery Courtyard (`吞云轩书房假山竹石小园`)!
  const studyWing = createHuizhouCourtyardMansion(THREE, materials, {
    width: 4.6,
    depth: 9.2,
    eaveY: 5.65,
    ridgeRise: 1.75,
    tiers: 3,
    withSkywell: false,
    withFrontGate: true,
    withUpperWindows: true,
  });
  studyWing.position.set(hx + 2.38, 0, -2.8); // local `z ∈ [-7.4, +1.8]` -> let's place at `z = -3.1` (`z ∈ [-7.7, +1.5]`)
  studyWing.position.z = -3.1;
  group.add(studyWing);

  // Scholar's courtyard wall south of `吞云轩` (`local x ∈ [7.15, 11.75], z ∈ [1.6, 7.6]`) with `月洞门`, `太湖石` & stone table!
  const southGardenWall = createHuizhouPiercedWindowWall(THREE, materials, {
    length: 4.6,
    height: 2.95,
    withMoonGate: true,
  });
  southGardenWall.position.set(hx + 2.38, 0, 7.55);
  const eastGardenWall = createHuizhouPiercedWindowWall(THREE, materials, {
    length: 5.8,
    height: 2.95,
    withMoonGate: false,
    windowCount: 2,
  });
  eastGardenWall.rotation.y = Math.PI * 0.5;
  eastGardenWall.position.set(hx + 4.62, 0, 4.55);
  group.add(southGardenWall, eastGardenWall);

  // Sculpted Eroded Karst Taihu Rockery (`瘦皱漏透太湖石假山`), Scholar's Bamboo Cluster & Stone Chess Table + Stools!
  for (const [rx, ry, rz, sx, sy, sz, seed] of [
    [hx + 3.45, 0.78, 2.75, 0.68, 1.18, 0.62, 1.3],
    [hx + 3.92, 1.32, 2.48, 0.54, 1.26, 0.50, 3.7],
    [hx + 3.05, 0.48, 3.38, 0.52, 0.72, 0.48, 5.9],
    [hx + 3.75, 0.42, 3.18, 0.44, 0.58, 0.42, 7.4],
  ]) {
    const taihu = new THREE.Mesh(
      createOrganicFoliageCushionGeometry(THREE, sx, sy, sz, seed),
      materials.taihuStone || materials.carvedStone
    );
    taihu.position.set(rx, ry, rz);
    group.add(taihu);
  }
  const scholarBamboo = createBambooGroveCluster(THREE, materials, 5);
  scholarBamboo.scale.setScalar(0.68);
  scholarBamboo.position.set(hx + 3.85, 0.02, 6.25);
  group.add(scholarBamboo);

  const stoneTable = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.09, 12), materials.carvedStone);
  stoneTable.position.set(hx + 1.85, 0.68, 4.8);
  const tablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.64, 10), materials.bluestoneBase);
  tablePed.position.set(hx + 1.85, 0.32, 4.8);
  group.add(stoneTable, tablePed);
  for (const [stX, stZ] of [
    [hx + 1.12, 4.8],
    [hx + 2.58, 4.8],
    [hx + 1.85, 5.54],
  ]) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.38, 10), materials.carvedStone);
    stool.position.set(stX, 0.19, stZ);
    const stoolWaist = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.016, 5, 10), materials.bluestoneTrim);
    stoolWaist.rotation.x = Math.PI * 0.5;
    stoolWaist.position.set(stX, 0.28, stZ);
    group.add(stool, stoolWaist);
  }

  // 6. Northern Auxiliary Mansion (`保和堂 / 排山阁`, `local z = -12.4` -> world `Z = -19.2`, `1.4m` fire-alley behind `承志堂`!)
  const northAnnex = createHuizhouCourtyardMansion(THREE, materials, {
    width: 12.6,
    depth: 6.2,
    eaveY: 6.05,
    ridgeRise: 1.95,
    tiers: 4,
    withSkywell: false,
    withFrontGate: true,
    withUpperWindows: true,
  });
  northAnnex.position.set(0, 0, -12.4);
  group.add(northAnnex);

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 5: Dense Interlocking Moon Pond & Shuizhen Mansions (`十六座徽派古宅 · 漏窗冷巷 · 晒秋竹匾 · 月沼群宅倒影`)
// ============================================================================

/**
 * Authentic Huizhou `晒秋` Bamboo Drying Rack (`徽州农家晒秋竹匾架 · 辣椒串 · 金玉米穗 · 白南瓜圈`)
 */
function createHuizhouShaiqiuRack(THREE, materials) {
  const g = new THREE.Group();
  for (const sx of [-0.74, 0.74]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.58, 7), materials.bambooCulm);
    post.position.set(sx, 0.79, 0);
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.98, 6), materials.bambooCulm);
    legF.position.set(sx, 0.44, 0.27);
    legF.rotation.x = -0.46;
    g.add(post, legF);
  }
  const topBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 1.72, 7), materials.bambooRaft);
  topBeam.rotation.z = Math.PI * 0.5;
  topBeam.position.set(0, 1.52, 0.0);
  const bar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.68, 7), materials.bambooRaft);
  bar1.rotation.z = Math.PI * 0.5;
  bar1.position.set(0, 1.16, 0.09);
  const bar2 = bar1.clone();
  bar2.position.set(0, 0.72, 0.24);
  g.add(topBeam, bar1, bar2);

  // Hanging Braided Strings of Red Chilies & Golden Corn Cobs (`檐下挂晒红椒金玉米串`)!
  for (const [hx, isCorn] of [
    [-0.60, false],
    [0.60, true],
  ]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 5), materials.bambooRaft);
    cord.position.set(hx, 1.24, -0.02);
    g.add(cord);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.35;
      const item = new THREE.Mesh(
        isCorn ? new THREE.CapsuleGeometry(0.026, 0.085, 4, 6) : new THREE.ConeGeometry(0.022, 0.095, 5),
        isCorn ? materials.cornGold : materials.chiliRed
      );
      item.position.set(hx + Math.cos(a) * 0.028, 1.40 - k * 0.09, -0.02 + Math.sin(a) * 0.028);
      item.rotation.z = Math.cos(a) * 0.45;
      item.rotation.x = Math.sin(a) * 0.45;
      g.add(item);
    }
  }

  // 3 Round Woven Bamboo Trays (`竹编晒匾`) filled with Heaped Chilies, Corn Cobs & Dried Squash Slices!
  const trays = [
    [-0.39, 1.02, 0.14, 'chili'],
    [0.39, 1.02, 0.14, 'corn'],
    [0.0, 0.58, 0.28, 'squash'],
  ];
  for (const [tx, ty, tz, kind] of trays) {
    const trayGroup = new THREE.Group();
    trayGroup.position.set(tx, ty, tz);
    trayGroup.rotation.x = 0.34;

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.026, 6, 16), materials.bambooRaft);
    rim.rotation.x = Math.PI * 0.5;
    const matBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.345, 0.33, 0.024, 16),
      materials.wovenBamboo || materials.bambooRaft
    );
    trayGroup.add(rim, matBase);

    if (kind === 'chili') {
      const mound = new THREE.Mesh(
        createOrganicFoliageCushionGeometry(THREE, 0.29, 0.065, 0.29, 1.5),
        materials.chiliRed
      );
      mound.position.y = 0.025;
      trayGroup.add(mound);
      for (let c = 0; c < 9; c++) {
        const ca = (c / 9) * Math.PI * 2;
        const cr = 0.08 + (c % 3) * 0.075;
        const pepper = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.09, 5), materials.chiliRed);
        pepper.position.set(Math.cos(ca) * cr, 0.055, Math.sin(ca) * cr);
        pepper.rotation.set(Math.PI * 0.45, ca, 0.25);
        trayGroup.add(pepper);
      }
    } else if (kind === 'corn') {
      for (let c = 0; c < 8; c++) {
        const ca = (c / 8) * Math.PI * 2;
        const cob = new THREE.Mesh(new THREE.CapsuleGeometry(0.030, 0.12, 4, 6), materials.cornGold);
        cob.position.set(Math.cos(ca) * 0.15, 0.042, Math.sin(ca) * 0.15);
        cob.rotation.set(Math.PI * 0.5, 0, ca + 0.4);
        trayGroup.add(cob);
      }
      const centerCob = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.13, 4, 6), materials.cornGold);
      centerCob.position.y = 0.052;
      centerCob.rotation.x = Math.PI * 0.5;
      trayGroup.add(centerCob);
    } else {
      // Sun-dried pale squash rings & crimson chilies (`白南瓜圈拼红椒`)
      for (let s = 0; s < 7; s++) {
        const sa = (s / 7) * Math.PI * 2;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.052, 0.016, 5, 10),
          materials.squashCream || materials.carvedStone
        );
        ring.rotation.x = Math.PI * 0.5;
        ring.position.set(Math.cos(sa) * 0.17, 0.032, Math.sin(sa) * 0.17);
        trayGroup.add(ring);
      }
      const centerChili = new THREE.Mesh(
        createOrganicFoliageCushionGeometry(THREE, 0.11, 0.045, 0.11, 3.1),
        materials.chiliRed
      );
      centerChili.position.y = 0.035;
      trayGroup.add(centerChili);
    }
    g.add(trayGroup);
  }
  enableShadows(g);
  return g;
}

/**
 * Courtyard Osmanthus / Red Maple / Golden Ginkgo Tree Peeking Over White Alley Walls (`粉墙丹桂红枫出墙`)
 */
function createCourtyardTree(THREE, materials, foliageMat, sprayMat = null) {
  const g = new THREE.Group();
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 1.35, 0.04),
      new THREE.Vector3(-0.06, 2.55, -0.02),
      new THREE.Vector3(0.12, 3.35, 0.08),
    ],
    0.15,
    0.052,
    10,
    7
  );
  g.add(new THREE.Mesh(trunkGeo, materials.treeBark));

  const sprayCardGeo = createCurvedSprayCardGeometry(THREE, 1.45, 1.38, 0.22);
  const subBoughs = [
    [0.05, 3.58, 0.05, 0.92],
    [0.74, 3.24, 0.38, 0.72],
    [-0.64, 3.32, -0.34, 0.76],
    [0.24, 3.88, -0.42, 0.68],
  ];
  subBoughs.forEach(([cx, cy, cz, cr], idx) => {
    if (idx > 0) {
      const brGeo = createTaperedLimbGeometry(
        THREE,
        [new THREE.Vector3(-0.02, 2.35, 0), new THREE.Vector3(cx * 0.85, cy - 0.15, cz * 0.85)],
        0.068,
        0.024,
        6,
        6
      );
      g.add(new THREE.Mesh(brGeo, materials.treeBark));
    }
    const cushion = new THREE.Mesh(
      createOrganicFoliageCushionGeometry(THREE, cr * 0.92, cr * 0.66, cr * 0.88, idx * 1.9 + 0.7),
      foliageMat
    );
    cushion.position.set(cx, cy, cz);
    g.add(cushion);

    if (sprayMat) {
      for (let s = 0; s < 4; s++) {
        const sa = (s / 4) * Math.PI * 2 + idx * 0.8;
        const card = new THREE.Mesh(sprayCardGeo, sprayMat);
        card.position.set(cx + Math.cos(sa) * (cr * 0.45), cy - 0.25, cz + Math.sin(sa) * (cr * 0.45));
        card.rotation.y = -sa + Math.PI * 0.5;
        card.rotation.x = 0.46 + (s % 2) * 0.18;
        card.scale.setScalar(0.74 + ((idx + s) % 3) * 0.10);
        g.add(card);
      }
    }
  });
  enableShadows(g);
  return g;
}

export function buildMoonPondRingMansions(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_moon_pond_ring_mansions';

  // 16 Interlocking Huizhou Mansions forming a rich semicircular ring around Moon Pond & narrow `青石冷巷` canyons
  // Every single footprint is mathematically disjoint from Moon Pond, Stage 3, Stage 4, Stage 6, canals & walkways!
  const mansionSpecs = [
    // 1. `敬修堂` (NW shore of Moon Pond, facing SE across Moon Pond)
    { x: -14.8, z: -13.0, rotY: 0.62, w: 8.6, d: 7.4, eaveY: 5.75, tiers: 4, sky: true, gate: true, wing: null },
    // 2. `敬德堂` (NE shore between Lexutang `X=8.2` & Chengzhitang `X=17.7`, facing South onto Moon Pond!)
    { x: 12.95, z: -15.2, rotY: 0.0, w: 7.2, d: 6.8, eaveY: 5.60, tiers: 4, sky: false, gate: true, wing: null },
    // 3. `东松堂` (West Arc of Moon Pond, facing East `+X` onto Moon Pond)
    { x: -23.0, z: -2.0, rotY: Math.PI * 0.5, w: 9.0, d: 7.8, eaveY: 5.85, tiers: 4, sky: true, gate: true, wing: null },
    // 4. `树人堂` (NW Lane Mansion, west of West Intake Canal)
    { x: -26.4, z: -13.8, rotY: 0.0, w: 8.4, d: 7.4, eaveY: 5.40, tiers: 3, sky: true, gate: true, wing: 'left' },
    // 5. `三立堂` (West Shuizhen Street Mansion, facing South onto `九曲水圳`)
    { x: -23.6, z: 5.8, rotY: 0.0, w: 8.6, d: 4.4, eaveY: 5.20, tiers: 3, sky: false, gate: true, wing: null },
    // 6. `月沼南岸西宅` (South-Chord West Mansion, `X ∈ [-11.3, -3.5]`, facing North `-Z` across Moon Pond!)
    { x: -7.4, z: 13.5, rotY: Math.PI, w: 7.8, d: 5.6, eaveY: 5.50, tiers: 4, sky: false, gate: true, wing: null },
    // 7. `月沼南岸东宅` (South-Chord East Mansion, `X ∈ [3.8, 12.6]`, facing North `-Z` across Moon Pond!)
    { x: 8.2, z: 13.9, rotY: Math.PI, w: 8.8, d: 6.6, eaveY: 5.60, tiers: 4, sky: false, gate: true, wing: null },
    // 8. `桃源居` (SE Shuizhen Merchant House, `X ∈ [16.6, 26.2]`, facing North `-Z` onto `九曲水圳`)
    { x: 21.4, z: 14.1, rotY: Math.PI, w: 9.6, d: 7.0, eaveY: 5.80, tiers: 4, sky: true, gate: true, wing: null },
    // 9. `碧园` (Far-SE Shuizhen Residence, `X ∈ [27.7, 35.9]`, facing North `-Z`)
    { x: 31.8, z: 14.1, rotY: Math.PI, w: 8.2, d: 6.6, eaveY: 5.35, tiers: 3, sky: false, gate: true, wing: null },
    // 10. `承泽堂` (East of Moon Pond & South of `承志堂`, `X ∈ [19.2, 30.4], Z ∈ [3.0, 7.8]`, facing South onto `九曲水圳`!)
    { x: 24.8, z: 5.4, rotY: 0.0, w: 11.2, d: 4.8, eaveY: 5.55, tiers: 4, sky: false, gate: true, wing: null },
    // 11. `敦睦堂` (Far-East Alley Residence, `X ∈ [32.4, 37.6], Z ∈ [3.0, 7.8]`)
    { x: 35.0, z: 5.4, rotY: 0.0, w: 5.2, d: 4.8, eaveY: 5.05, tiers: 3, sky: false, gate: false, wing: null },
    // 12. `德义堂` (Far-West Shuizhen Entrance Mansion, `X ∈ [-37.4, -29.8], Z ∈ [2.2, 7.8]`, facing South)
    { x: -33.6, z: 5.0, rotY: 0.0, w: 7.6, d: 5.6, eaveY: 5.30, tiers: 3, sky: false, gate: true, wing: null },
    // 13. `怀德堂` (Far-West Mid-Lane Mansion, `X ∈ [-37.0, -30.2], Z ∈ [-8.2, -0.8]`, facing East)
    { x: -33.6, z: -4.5, rotY: Math.PI * 0.5, w: 7.4, d: 6.8, eaveY: 5.45, tiers: 3, sky: false, gate: true, wing: null },
    // 14. `乐彼园` (Northern Back-Alley West of Lexutang, `X ∈ [-18.8, -9.6], Z ∈ [-27.1, -20.1]`)
    { x: -14.2, z: -23.6, rotY: 0.0, w: 9.2, d: 7.0, eaveY: 5.55, tiers: 4, sky: false, gate: true, wing: null },
    // 15. `定贵别院` (Northern Back-Alley East of Lexutang, `X ∈ [9.4, 17.0], Z ∈ [-27.0, -20.2]`)
    { x: 13.2, z: -23.6, rotY: 0.0, w: 7.6, d: 6.8, eaveY: 5.40, tiers: 3, sky: false, gate: true, wing: null },
    // 16. `松鹤堂` (Far-NW Foothill Courtyard, `X ∈ [-30.7, -22.1], Z ∈ [-27.2, -20.4]`)
    { x: -26.4, z: -23.8, rotY: 0.0, w: 8.6, d: 6.8, eaveY: 5.30, tiers: 3, sky: false, gate: true, wing: null },
  ];

  for (const ms of mansionSpecs) {
    const m = createHuizhouCourtyardMansion(THREE, materials, {
      width: ms.w,
      depth: ms.d,
      eaveY: ms.eaveY,
      ridgeRise: 1.84,
      tiers: ms.tiers,
      withSkywell: ms.sky,
      withFrontGate: ms.gate,
      withUpperWindows: true,
      sideWing: ms.wing,
    });
    m.position.set(ms.x, VILLAGE_Y, ms.z);
    m.rotation.y = ms.rotY;
    group.add(m);
  }

  // Interlocking Huizhou Whitewashed Alley Walls with Pierced `漏窗` & Circular `月洞门` (`粉墙漏窗月洞门街巷`)
  const wallSpecs = [
    // Moon-gate alley portals east & west of Moon Pond (`X = ±16.4, Z = 5.2`)
    { x: -16.2, z: 5.2, rotY: Math.PI * 0.5, len: 5.4, h: 3.05, moon: true, wins: 0 },
    { x: 16.4, z: 5.2, rotY: Math.PI * 0.5, len: 5.4, h: 3.05, moon: true, wins: 0 },
    // Pierced-window screen walls framing the central North-South sightline alley (`X = ±3.25, Z = 13.5`)
    { x: -3.25, z: 13.5, rotY: Math.PI * 0.5, len: 5.2, h: 2.85, moon: false, wins: 2 },
    { x: 3.45, z: 13.9, rotY: Math.PI * 0.5, len: 6.0, h: 2.85, moon: false, wins: 2 },
    // Courtyard garden walls linking mansions along the east & west lanes
    { x: 15.8, z: -6.5, rotY: Math.PI * 0.5, len: 6.4, h: 3.10, moon: false, wins: 2 },
    { x: -19.2, z: -8.2, rotY: 0.0, len: 4.8, h: 2.95, moon: true, wins: 0 },
    { x: 26.95, z: 10.8, rotY: 0.0, len: 2.6, h: 2.85, moon: false, wins: 1 },
  ];
  for (const ws of wallSpecs) {
    const w = createHuizhouPiercedWindowWall(THREE, materials, {
      length: ws.len,
      height: ws.h,
      withMoonGate: ws.moon,
      windowCount: ws.wins,
    });
    w.position.set(ws.x, VILLAGE_Y, ws.z);
    w.rotation.y = ws.rotY;
    group.add(w);
  }

  // Courtyard Osmanthus, Maple & Golden Ginkgo Trees Peeking Gracefully Over White Courtyard Walls (`红杏丹桂出墙`)
  for (const [tx, tz, mat, spMat] of [
    [-17.2, 3.2, materials.osmanthusFoliage || materials.pineCanopy, materials.osmanthusSpray],
    [17.2, 2.2, materials.autumnMaple, materials.autumnMapleSpray],
    [-12.2, 16.8, materials.osmanthusFoliage || materials.pineCanopy, materials.osmanthusSpray],
    [13.1, 16.9, materials.goldenGinkgo, materials.goldenGinkgoSpray],
    [32.2, 2.0, materials.osmanthusFoliage || materials.pineCanopy, materials.osmanthusSpray],
  ]) {
    const ct = createCourtyardTree(THREE, materials, mat, spMat);
    ct.position.set(tx, VILLAGE_Y, tz);
    group.add(ct);
  }

  // Authentic Huizhou `晒秋` Bamboo Drying Racks in Sunny Courtyard Corners (`徽州农家晒秋`)
  for (const [sx, sz, sRot] of [
    [-19.6, 6.55, 0.12],
    [18.2, 6.55, -0.15],
    [27.0, 11.6, Math.PI],
  ]) {
    const rack = createHuizhouShaiqiuRack(THREE, materials);
    rack.position.set(sx, VILLAGE_Y + 0.05, sz);
    rack.rotation.y = sRot;
    group.add(rack);
  }

  // Subtle Moon Pond Underwater Ring Reflections (`月沼四周粉墙马头墙水中倒影`, strictly inside `R <= 12.2, Z <= 5.8`!)
  if (materials.waterReflectionWall && materials.waterReflectionTile) {
    const ringRefl = new THREE.Group();
    const reflBlocks = [
      // West & NW shore reflection inside Moon Pond
      { x: -9.6, z: 0.8, rotY: Math.PI * 0.5, w: 6.4, h: 1.55 },
      { x: -8.2, z: -2.6, rotY: 0.62, w: 5.8, h: 1.45 },
      // East & NE shore reflection inside Moon Pond
      { x: 8.6, z: -2.2, rotY: -0.52, w: 5.6, h: 1.45 },
      { x: 9.8, z: 1.8, rotY: -Math.PI * 0.5, w: 5.4, h: 1.35 },
      // South chord mansion reflections inside Moon Pond (`Z = +4.8`)
      { x: -6.8, z: 4.8, rotY: 0, w: 6.8, h: 1.45 },
      { x: 7.2, z: 4.8, rotY: 0, w: 7.0, h: 1.50 },
    ];
    for (const rb of reflBlocks) {
      const rw = new THREE.Mesh(new THREE.BoxGeometry(rb.w, rb.h, 0.18), materials.waterReflectionWall);
      rw.position.set(rb.x, WATER_Y - 0.22 - rb.h * 0.5, rb.z);
      rw.rotation.y = rb.rotY;
      const rt = new THREE.Mesh(new THREE.BoxGeometry(rb.w + 0.3, 0.22, 0.36), materials.waterReflectionTile);
      rt.position.set(rb.x, WATER_Y - 0.28 - rb.h, rb.z);
      rt.rotation.y = rb.rotY;
      ringRefl.add(rw, rt);
    }
    markAsReflection(ringRefl);
    group.add(ringRefl);
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 6: South Lake Painted Bridge (`南湖画桥 · 画桥满月`), Weeping Willows & `南湖书院 · 六院连芳`
// ============================================================================

/**
 * Curved 3D Parabolic Cascading Willow Curtain Sheet (`立体抛物垂柳丝绦帘`)
 * Top edge (`y = 0, uv.y = 1`) anchors to an upper willow bough; bottom (`y = -dropH, uv.y = 0`) flares into feathered tips!
 */
function createWillowCurtainGeometry(
  THREE,
  { widthTop = 0.72, flare = 0.38, dropH = 2.45, archOut = 0.42 } = {}
) {
  const geo = new THREE.PlaneGeometry(widthTop, dropH, 5, 8);
  geo.translate(0, -dropH * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, -y / dropH)); // `0` at bough attachment, `1` at hanging tips
    const nx = x / (widthTop * 0.5);
    x *= 1.0 + flare * t;
    const z = archOut * Math.sin(t * Math.PI * 0.66) - 0.11 * nx * nx;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Museum-Grade Jiangnan Weeping Willow (`南湖长堤烟柳 · 苍干虬枝 · 万条垂下绿丝绦`)
 * Eliminates solid green spheres & thick green hoses in favor of:
 *   1. Fluted root flare + gnarled leaning fissured trunk (`createTaperedLimbGeometry`)
 *   2. 6 primary arching dark-bark limbs + 12 slender golden-olive whip-branches
 *   3. Airy multi-angle alpha-cutout upper crown sprays (`willowCrownSpray`)
 *   4. 28 cascading 3D curved alpha-cutout `丝绦垂柳` frond curtains (`willowCurtain`) in independent breeze-sway tiers!
 */
function createWeepingWillowTree(
  THREE,
  materials,
  { scale = 1.0, leanX = 0.0, leanZ = 0.0, walkwaySideX = 0, seed = 0 } = {}
) {
  const g = new THREE.Group();
  g.name = 'weeping_willow';

  // 1. 4 Gnarled Surface Root Buttresses gripping the stone bastion/shore
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + 0.42 + seed;
    const rootGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(Math.cos(ra) * 0.08, 0.55, Math.sin(ra) * 0.08),
        new THREE.Vector3(Math.cos(ra) * 0.26, 0.16, Math.sin(ra) * 0.26),
        new THREE.Vector3(Math.cos(ra) * 0.44, 0.01, Math.sin(ra) * 0.44),
      ],
      0.095,
      0.032,
      6,
      6
    );
    g.add(new THREE.Mesh(rootGeo, materials.treeBark));
  }

  // 2. Sinuous Leaning Fissured Ancient Willow Trunk (`临水斜倚老柳干`)
  const topTrunkX = leanX * 0.36;
  const topTrunkZ = leanZ * 0.36;
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(topTrunkX * 0.38 + 0.06, 0.95, topTrunkZ * 0.38 - 0.04),
      new THREE.Vector3(topTrunkX * 0.78 - 0.04, 1.92, topTrunkZ * 0.78 + 0.05),
      new THREE.Vector3(topTrunkX, 2.72, topTrunkZ),
    ],
    0.23,
    0.115,
    14,
    9,
    0.14
  );
  g.add(new THREE.Mesh(trunkGeo, materials.treeBark));

  // Gnarled bark knot collar where main willow boughs fork (`老柳盘结树瘤`)
  const knotBurl = new THREE.Mesh(new THREE.SphereGeometry(0.145, 8, 7), materials.treeBark);
  knotBurl.scale.set(1.15, 0.82, 1.10);
  knotBurl.position.set(topTrunkX, 2.62, topTrunkZ);
  g.add(knotBurl);

  // 3. 6 Arching Primary Dark-Bark Boughs + 12 Drooping Golden-Olive Whip-Shoots (`苍枝垂拱`)
  const boughCount = 6;
  const boughTips = [];
  for (let b = 0; b < boughCount; b++) {
    const a = (b / boughCount) * Math.PI * 2 + 0.28 + seed * 0.5;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const towardsWalkway = walkwaySideX !== 0 && ca * walkwaySideX > 0.25;
    const reach = towardsWalkway ? 0.68 : 1.18 + (b % 3) * 0.16;
    const peakY = 3.68 + (b % 3) * 0.24;
    const tipX = topTrunkX + ca * reach;
    const tipZ = topTrunkZ + sa * reach;

    const limbGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(topTrunkX * 0.92, 2.48 + (b % 2) * 0.14, topTrunkZ * 0.92),
        new THREE.Vector3(topTrunkX + ca * reach * 0.48, peakY - 0.22, topTrunkZ + sa * reach * 0.48),
        new THREE.Vector3(tipX, peakY, tipZ),
        new THREE.Vector3(tipX + ca * 0.24, peakY - 0.26, tipZ + sa * 0.24),
      ],
      0.098,
      0.026,
      10,
      7
    );
    g.add(new THREE.Mesh(limbGeo, materials.treeBark));
    boughTips.push({ a, ca, sa, tipX, tipZ, peakY, towardsWalkway });

    // 2 Slender arching golden-olive whip-shoots per bough (`细长柳鞭`)
    for (const dAng of [-0.26, 0.26]) {
      const wa = a + dAng;
      const wReach = towardsWalkway ? 0.78 : reach + 0.34;
      const whipGeo = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(topTrunkX + ca * reach * 0.58, peakY - 0.12, topTrunkZ + sa * reach * 0.58),
          new THREE.Vector3(topTrunkX + Math.cos(wa) * wReach * 0.88, peakY + 0.18, topTrunkZ + Math.sin(wa) * wReach * 0.88),
          new THREE.Vector3(topTrunkX + Math.cos(wa) * wReach, peakY - 0.52, topTrunkZ + Math.sin(wa) * wReach),
        ],
        0.032,
        0.009,
        8,
        5
      );
      g.add(new THREE.Mesh(whipGeo, materials.bambooRaft));
    }
  }

  // 4. Swaying Upper Crown Sprays & Multi-Tier Cascading `丝绦垂柳` Frond Curtains!
  // Pivoted at `(topTrunkX, 3.75, topTrunkZ)` so breeze gently rocks the hanging curtains while the trunk stays rock-solid!
  const pivotY = 3.75;
  const innerSwayGroup = new THREE.Group();
  innerSwayGroup.position.set(topTrunkX, pivotY, topTrunkZ);
  const outerSwayGroup = new THREE.Group();
  outerSwayGroup.position.set(topTrunkX, pivotY, topTrunkZ);
  g.add(innerSwayGroup, outerSwayGroup);

  const crownCardGeo = createCurvedSprayCardGeometry(THREE, 1.52, 1.28, 0.26);
  const curtainLongGeo = createWillowCurtainGeometry(THREE, { widthTop: 0.86, flare: 0.42, dropH: 2.75, archOut: 0.44 });
  const curtainMedGeo = createWillowCurtainGeometry(THREE, { widthTop: 0.80, flare: 0.36, dropH: 2.15, archOut: 0.34 });
  const curtainHighClearGeo = createWillowCurtainGeometry(THREE, { widthTop: 0.72, flare: 0.24, dropH: 1.18, archOut: 0.18 });

  const crownMat = materials.willowCrownSpray || materials.willowFoliage;
  const curtainMat = materials.willowCurtain || materials.willowFoliage;

  // Airy upper dome sprays (`柳冠柔叶簇`, zero solid balls!)
  for (let c = 0; c < 18; c++) {
    const ca = (c / 18) * Math.PI * 2 + seed;
    const towardsWalkway = walkwaySideX !== 0 && Math.cos(ca) * walkwaySideX > 0.25;
    const rad = c < 6 ? 0.28 + (c % 2) * 0.18 : towardsWalkway ? 0.52 : 0.82 + (c % 3) * 0.18;
    const spray = new THREE.Mesh(crownCardGeo, crownMat);
    spray.position.set(
      Math.cos(ca) * rad,
      (c < 6 ? 0.48 : 0.12) + (c % 3) * 0.12,
      Math.sin(ca) * rad
    );
    spray.rotation.y = -ca + Math.PI * 0.5 + ((c % 2) - 0.5) * 0.35;
    spray.rotation.x = c < 6 ? 0.68 : 0.38;
    spray.scale.setScalar(0.86 + (c % 3) * 0.12);
    innerSwayGroup.add(spray);
  }

  // 28 Cascading 3D Curved `丝绦垂柳` Curtains in 2 Concentric Interleaved Rings!
  const totalCurtains = 28;
  for (let i = 0; i < totalCurtains; i++) {
    const isOuter = i >= 12;
    const ringIdx = isOuter ? i - 12 : i;
    const ringTotal = isOuter ? 16 : 12;
    const a = (ringIdx / ringTotal) * Math.PI * 2 + (isOuter ? 0.19 : 0.0) + seed * 0.7;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const towardsWalkway = walkwaySideX !== 0 && ca * walkwaySideX > 0.20;

    let geo;
    let rad;
    let yOff;
    if (towardsWalkway) {
      // High pedestrian clearance (`lowest tip >= 2.48m` & compact reach so causeway `|X|<=1.4` is 100% clear!)
      geo = curtainHighClearGeo;
      rad = isOuter ? 0.68 : 0.48;
      yOff = 0.05;
    } else if (isOuter) {
      // Long romantic waterside `拂水丝绦` curtains trailing gracefully toward South Lake!
      geo = i % 3 === 0 ? curtainMedGeo : curtainLongGeo;
      rad = 1.12 + (i % 4) * 0.14 + Math.max(0, ca * leanX + sa * leanZ) * 0.25;
      yOff = 0.08 + (i % 3) * 0.10;
    } else {
      // Inner layered depth curtains
      geo = curtainMedGeo;
      rad = 0.66 + (i % 3) * 0.12;
      yOff = 0.22 + (i % 2) * 0.12;
    }

    const curtain = new THREE.Mesh(geo, curtainMat);
    curtain.position.set(ca * rad, yOff, sa * rad);
    // Face outward along `(ca, sa)` with slight natural twist (`±16°`) so adjacent curtains interlock in 3D!
    curtain.rotation.y = Math.atan2(ca, sa) + ((i % 3) - 1) * 0.26;
    curtain.scale.set(0.92 + (i % 3) * 0.11, 0.90 + ((i * 7) % 4) * 0.07, 1.0);

    if (isOuter) {
      outerSwayGroup.add(curtain);
    } else {
      innerSwayGroup.add(curtain);
    }
  }

  g.scale.setScalar(scale);
  g.userData.swayTargets = [
    { node: innerSwayGroup, amp: 0.026, speed: 0.92, phase: seed * 1.7 },
    { node: outerSwayGroup, amp: 0.048, speed: 1.15, phase: seed * 1.7 + 0.65 },
  ];
  enableShadows(g);
  return g;
}

/**
 * Custom Watertight Arched Ashlar Stone Spandrel Wall (`南湖画桥实腹青石券脸墙`)
 * Bounded above by `paintedBridgeDeckY(z) - 0.20` and below by the semicircular arch barrel (`archR = 2.65`) or `POND_BED_Y`!
 */
function createPaintedBridgeSpandrelMesh(THREE, materials, { halfW = 1.50, midZ = 33.4, archR = 2.65, archCenterY = -0.66 }) {
  const segs = 44;
  const positions = [];
  const uvs = [];

  const pushQuad = (p0, p1, p2, p3, outX, outY, outZ, u0, v0, u1, v1) => {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    const cx = ay * bz - az * by;
    const cy = az * bx - ax * bz;
    const cz = ax * by - ay * bx;
    if (cx * outX + cy * outY + cz * outZ >= 0) {
      positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    } else {
      positions.push(...p0, ...p2, ...p1, ...p0, ...p3, ...p2);
      uvs.push(u0, v0, u1, v1, u1, v0, u0, v0, u0, v1, u1, v1);
    }
  };

  const botAt = (z) => {
    const dz = z - midZ;
    if (Math.abs(dz) < archR - 0.001) {
      return archCenterY + Math.sqrt(Math.max(0, archR * archR - dz * dz));
    }
    return POND_BED_Y;
  };
  const topAt = (z) => paintedBridgeDeckY(z) - 0.20;

  for (let i = 0; i < segs; i++) {
    const z0 = PAINTED_BRIDGE_Z0 + ((PAINTED_BRIDGE_Z1 - PAINTED_BRIDGE_Z0) * i) / segs;
    const z1 = PAINTED_BRIDGE_Z0 + ((PAINTED_BRIDGE_Z1 - PAINTED_BRIDGE_Z0) * (i + 1)) / segs;
    const t0 = topAt(z0), t1 = topAt(z1);
    const b0 = botAt(z0), b1 = botAt(z1);

    // West (`-halfW`) & East (`+halfW`) ashlar spandrel faces
    for (const sx of [-1, 1]) {
      const x = sx * halfW;
      pushQuad(
        [x, b0, z0],
        [x, b1, z1],
        [x, t1, z1],
        [x, t0, z0],
        sx,
        0,
        0,
        (z0 - PAINTED_BRIDGE_Z0) * 0.28,
        b0 * 0.28,
        (z1 - PAINTED_BRIDGE_Z0) * 0.28,
        t1 * 0.28
      );
    }
    // Bottom arch soffit / abutment foot
    pushQuad(
      [-halfW, b0, z0],
      [halfW, b0, z0],
      [halfW, b1, z1],
      [-halfW, b1, z1],
      0,
      -1,
      0,
      0,
      z0 * 0.3,
      halfW * 0.6,
      z1 * 0.3
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, materials.ashlarStoneWall || materials.bluestoneBase);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createHexagonalAcademyPavilion(THREE, materials) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.55, 0.48, 6), materials.ashlarStoneWall || materials.bluestoneBase);
  base.position.y = 0.24;
  const baseLip = new THREE.Mesh(new THREE.CylinderGeometry(2.46, 2.46, 0.08, 6), materials.carvedStone);
  baseLip.position.y = 0.50;
  g.add(base, baseLip);

  const eaveY = 3.68;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const px = Math.cos(a) * 1.92;
    const pz = Math.sin(a) * 1.92;
    const pStone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.16, 8), materials.carvedStone);
    pStone.position.set(px, 0.62, pz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, eaveY - 0.78, 10), materials.darkTimber);
    col.position.set(px, 0.70 + (eaveY - 0.78) * 0.5, pz);
    g.add(pStone, col);

    if (i !== 1) {
      const aNext = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6;
      const nx = Math.cos(aNext) * 1.92;
      const nz = Math.sin(aNext) * 1.92;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.46, 0.16), materials.warmCedar);
      bench.position.set((px + nx) * 0.5, 0.78, (pz + nz) * 0.5);
      bench.rotation.y = -Math.atan2(nz - pz, nx - px);
      const valance = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.20, 0.06), materials.gildedWoodcarving);
      valance.position.set((px + nx) * 0.5, eaveY - 0.36, (pz + nz) * 0.5);
      valance.rotation.y = -Math.atan2(nz - pz, nx - px);
      g.add(bench, valance);
    }
  }
  const ringBeam = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.24, 6), materials.warmCedar);
  ringBeam.position.y = eaveY - 0.18;
  g.add(ringBeam);

  // Hexagonal Upturned Grey-Tile Spire Roof (`六角攒尖小青瓦顶 + 宝瓶刹`)
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.02, 1.98, 6), materials.greyClayTile);
  cone.position.y = eaveY + 0.98;
  cone.userData.isRoof = true;
  const finialBase = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), materials.carvedStone);
  finialBase.position.y = eaveY + 2.02;
  finialBase.userData.isRoofOrnament = true;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.52, 8), materials.darkTileRidge);
  finial.position.y = eaveY + 2.34;
  finial.userData.isRoofOrnament = true;
  g.add(cone, finialBase, finial);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const hip = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.LineCurve3(
          new THREE.Vector3(0, eaveY + 1.96, 0),
          new THREE.Vector3(Math.cos(a) * 2.98, eaveY + 0.04, Math.sin(a) * 2.98)
        ),
        4,
        0.045,
        6,
        false
      ),
      materials.darkTileRidge
    );
    hip.userData.isRoofOrnament = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 5), materials.darkTileRidge);
    tip.position.set(Math.cos(a) * 3.02, eaveY + 0.16, Math.sin(a) * 3.02);
    tip.rotation.z = -Math.cos(a) * 0.68;
    tip.rotation.x = Math.sin(a) * 0.68;
    tip.userData.isRoofOrnament = true;
    g.add(hip, tip);
  }

  enableShadows(g);
  return g;
}

export function buildSouthLakeBridgeAndAcademy(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_south_lake_bridge_and_academy';
  const swayWillows = [];

  // 1. South Lake Bluestone Willow Causeway (`南湖柳堤`, `X = 0, Z ∈ [19.05, 28.20]` & `[38.60, 47.95]`)
  const causewayH = 0.16 - POND_BED_Y;
  for (const [z0, z1] of [
    [SOUTH_LAKE_Z0 + 0.04, PAINTED_BRIDGE_Z0],
    [PAINTED_BRIDGE_Z1, SOUTH_LAKE_Z1 - 0.04],
  ]) {
    const len = z1 - z0;
    const zm = (z0 + z1) * 0.5;
    const dyke = new THREE.Mesh(
      new THREE.BoxGeometry(3.36, causewayH, len),
      materials.ashlarStoneWall || materials.bluestoneBase
    );
    dyke.position.set(0, POND_BED_Y + causewayH * 0.5, zm);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.08, len - 0.02), materials.bluestonePaving);
    deck.position.set(0, 0.12, zm);
    group.add(dyke, deck);

    for (const sx of [-1.68, 1.68]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, len - 0.02), materials.carvedStone);
      edge.position.set(sx, 0.145, zm);
      group.add(edge);
    }
  }

  // 10 Lush Jiangnan Weeping Willows along Causeway Bastions (`|X| = 2.22`, leaning over South Lake!) & Shores + Underwater Reflections!
  const willowSpecs = [
    // 4 Causeway bastion willows leaning outward over South Lake (`walkwaySideX` keeps central walkway `|X|<=1.4` 100% clear!)
    { wx: -2.22, wz: 21.8, sc: 0.98, leanX: -0.95, leanZ: 0.15, walkX: 1 },
    { wx: 2.22, wz: 24.8, sc: 1.02, leanX: 0.95, leanZ: -0.15, walkX: -1 },
    { wx: -2.22, wz: 41.4, sc: 1.00, leanX: -0.95, leanZ: -0.12, walkX: 1 },
    { wx: 2.22, wz: 44.6, sc: 0.96, leanX: 0.95, leanZ: 0.18, walkX: -1 },
    // 2 Southern lake-embankment willows leaning North (`-Z`) over South Lake
    { wx: -16.5, wz: 48.8, sc: 1.12, leanX: 0.18, leanZ: -0.92, walkX: 0 },
    { wx: 16.5, wz: 48.8, sc: 1.08, leanX: -0.18, leanZ: -0.92, walkX: 0 },
    // 4 Northern lakeside & Academy shore willows leaning South (`+Z`) over South Lake (`烟柳掩映南湖书院与望湖楼`)
    { wx: -3.6, wz: 18.45, sc: 0.96, leanX: 0.25, leanZ: 0.95, walkX: 0 },
    { wx: -30.6, wz: 18.45, sc: 1.02, leanX: -0.15, leanZ: 0.95, walkX: 0 },
    { wx: 21.8, wz: 18.45, sc: 1.04, leanX: -0.15, leanZ: 0.95, walkX: 0 },
    { wx: 34.8, wz: 18.45, sc: 1.00, leanX: -0.22, leanZ: 0.92, walkX: 0 },
  ];

  const willowReflGroup = new THREE.Group();
  willowSpecs.forEach((ws, idx) => {
    const inLake = ws.wz > SOUTH_LAKE_Z0 && ws.wz < SOUTH_LAKE_Z1;
    if (inLake) {
      const planter = new THREE.Mesh(
        new THREE.BoxGeometry(1.04, causewayH, 1.24),
        materials.ashlarStoneWall || materials.bluestoneBase
      );
      planter.position.set(ws.wx, POND_BED_Y + causewayH * 0.5, ws.wz);
      const pLip = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 1.36), materials.carvedStone);
      pLip.position.set(ws.wx, 0.16, ws.wz);
      group.add(planter, pLip);
    }
    const willow = createWeepingWillowTree(THREE, materials, {
      scale: ws.sc,
      leanX: ws.leanX,
      leanZ: ws.leanZ,
      walkwaySideX: ws.walkX,
      seed: idx * 1.37 + 0.5,
    });
    willow.position.set(ws.wx, inLake ? 0.18 : VILLAGE_Y + 0.16, ws.wz);
    group.add(willow);
    swayWillows.push(willow);

    // Soft jade-green underwater willow reflection (`绿柳倒影`) strictly inside South Lake basin!
    if (materials.waterReflectionWillow) {
      const rx = ws.wx + ws.leanX * 0.85;
      const rz = Math.max(SOUTH_LAKE_Z0 + 1.4, Math.min(SOUTH_LAKE_Z1 - 1.4, ws.wz + ws.leanZ * 1.15));
      for (let p = 0; p < 3; p++) {
        const reflVeil = new THREE.Mesh(new THREE.PlaneGeometry(2.35 * ws.sc, 1.65 * ws.sc), materials.waterReflectionWillow);
        reflVeil.position.set(rx, WATER_Y - 0.95, rz);
        reflVeil.rotation.y = (p / 3) * Math.PI + idx * 0.4;
        willowReflGroup.add(reflVeil);
      }
    }
  });
  if (willowReflGroup.children.length > 0) {
    markAsReflection(willowReflGroup);
    group.add(willowReflGroup);
  }

  // 2. Iconic High-Arched South Lake Painted Bridge (`南湖画桥`, `X = 0, Z ∈ [28.2, 38.6]`)
  const bSegs = 28;
  const deckStations = [];
  const curbWest = [];
  const curbEast = [];
  for (let i = 0; i <= bSegs; i++) {
    const z = PAINTED_BRIDGE_Z0 + ((PAINTED_BRIDGE_Z1 - PAINTED_BRIDGE_Z0) * i) / bSegs;
    const y = paintedBridgeDeckY(z);
    deckStations.push({ lx: -1.48, lz: z, rx: 1.48, rz: z, y });
    curbWest.push({ lx: -1.64, lz: z, rx: -1.484, rz: z, y: y - 0.015 });
    curbEast.push({ lx: 1.484, lz: z, rx: 1.64, rz: z, y: y - 0.015 });
  }
  const midZ = (PAINTED_BRIDGE_Z0 + PAINTED_BRIDGE_Z1) * 0.5; // `33.4`
  const archR = 2.65;
  const archCenterY = WATER_Y + 0.02;

  group.add(
    createCurvedStoneRibbon(THREE, deckStations, 0.22, materials.bluestonePaving),
    createCurvedStoneRibbon(THREE, curbWest, 0.15, materials.carvedStone),
    createCurvedStoneRibbon(THREE, curbEast, 0.15, materials.carvedStone),
    createPaintedBridgeSpandrelMesh(THREE, materials, { halfW: 1.50, midZ, archR, archCenterY })
  );

  // Carved Bluestone Bridge Stair Treads (`桥坡防滑青石条阶`, subtle raised granite nosings along both ramps)
  for (let s = 1; s <= 9; s++) {
    for (const dir of [-1, 1]) {
      const sz = midZ + dir * (0.95 + s * 0.42);
      if (sz <= PAINTED_BRIDGE_Z0 + 0.2 || sz >= PAINTED_BRIDGE_Z1 - 0.2) continue;
      const sy = paintedBridgeDeckY(sz);
      const tread = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.032, 0.26), materials.carvedStone);
      tread.position.set(0, sy + 0.012, sz);
      group.add(tread);
    }
  }

  // Carved Stone Archivolt Rings (`青石券脸石`), Dragon-Gate Keystone (`吸水兽龙门石`) & 4 Stone Dragon Water-Spouts!
  for (const sx of [-1.53, 1.53]) {
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(archR + 0.05, 0.15, 8, 30, Math.PI),
      materials.carvedStone
    );
    archRing.rotation.y = Math.PI * 0.5;
    archRing.position.set(sx, archCenterY, midZ);
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.36), materials.carvedStone);
    keystone.position.set(sx + Math.sign(sx) * 0.10, archCenterY + archR + 0.06, midZ);
    group.add(archRing, keystone);

    // Projecting carved stone drainage spouts (`石雕螭首排水口`) on spandrels
    for (const dz of [-3.1, 3.1]) {
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.34, 8), materials.carvedStone);
      spout.rotation.z = Math.PI * 0.5;
      spout.position.set(sx + Math.sign(sx) * 0.14, paintedBridgeDeckY(midZ + dz) - 0.12, midZ + dz);
      group.add(spout);
    }
  }

  // Carved `荷叶净瓶` Bluestone Bridge Balustrades & 4 Spiral `抱鼓石` Drum-Stones (keeping `|X| <= 1.35` 100% clear!)
  for (const sx of [-1.46, 1.46]) {
    addHuizhouStoneBalustrade(
      THREE,
      group,
      materials,
      sx,
      PAINTED_BRIDGE_Z0,
      sx,
      midZ,
      0.16,
      paintedBridgeDeckY(midZ),
      { height: 0.68 }
    );
    addHuizhouStoneBalustrade(
      THREE,
      group,
      materials,
      sx,
      midZ,
      sx,
      PAINTED_BRIDGE_Z1,
      paintedBridgeDeckY(midZ),
      0.16,
      { height: 0.68 }
    );
    for (const sz of [PAINTED_BRIDGE_Z0 - 0.32, PAINTED_BRIDGE_Z1 + 0.32]) {
      const drum = createHuizhouDrumStone(THREE, materials, { scale: 0.82, alongZ: true });
      drum.position.set(sx, 0.16, sz);
      if (sz < midZ) drum.scale.z *= -1;
      group.add(drum);
    }
  }

  // **`画桥满月` Underwater Full-Moon Arch Reflection** (`半圆石拱与水影合成满月`, strictly below `WATER_Y - 0.08`!)
  if (materials.waterReflectionStone) {
    const bridgeRefl = new THREE.Group();
    const invVault = new THREE.Mesh(
      new THREE.CylinderGeometry(archR, archR, 2.96, 26, 1, true, 0, Math.PI),
      materials.waterReflectionStone
    );
    invVault.rotation.z = Math.PI * 0.5;
    invVault.rotation.x = Math.PI;
    invVault.position.set(0, WATER_Y - 0.12, midZ);
    bridgeRefl.add(invVault);
    for (const sx of [-1.52, 1.52]) {
      const invRing = new THREE.Mesh(
        new THREE.TorusGeometry(archR + 0.04, 0.15, 8, 28, Math.PI),
        materials.waterReflectionWall || materials.waterReflectionStone
      );
      invRing.rotation.y = Math.PI * 0.5;
      invRing.rotation.z = Math.PI;
      invRing.position.set(sx, WATER_Y - 0.12, midZ);
      bridgeRefl.add(invRing);
    }
    markAsReflection(bridgeRefl);
    group.add(bridgeRefl);
  }

  // 3. Expanded `南湖书院 · 六院连芳` Lakeside Academy Compound (`X ∈ [-35.2, -5.0]`, North Shore of South Lake!)
  // (a) `志道堂` Central Lecture Hall (`X = -18.2, Z = 15.6`, facing South `+Z` over South Lake!)
  const zhidaoHall = createHuizhouCourtyardMansion(THREE, materials, {
    width: 9.8,
    depth: 5.6,
    eaveY: 5.45,
    ridgeRise: 1.88,
    tiers: 4,
    withSkywell: false,
    withFrontGate: true,
    withUpperWindows: false,
  });
  zhidaoHall.position.set(-18.2, VILLAGE_Y, 15.6);
  const nanhuPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.84, 0.12), materials.plaqueNanhu);
  nanhuPlaque.position.set(-18.2, 3.82, 18.66);
  const zhidaoPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.68, 0.10), materials.plaqueZhidao || materials.plaqueNanhu);
  zhidaoPlaque.position.set(-18.2, 4.78, 18.42);
  group.add(zhidaoHall, nanhuPlaque, zhidaoPlaque);

  // (b) `文昌阁 / 依湖书舍` Western Academy Hall (`X = -32.2, Z = 15.6`, `X ∈ [-36.1, -28.3]`, cleanly west of `启蒙阁`!)
  const wenchangHall = createHuizhouCourtyardMansion(THREE, materials, {
    width: 7.8,
    depth: 5.4,
    eaveY: 5.15,
    ridgeRise: 1.75,
    tiers: 3,
    withSkywell: false,
    withFrontGate: true,
    withUpperWindows: true,
  });
  wenchangHall.position.set(-32.2, VILLAGE_Y, 15.6);
  group.add(wenchangHall);

  // Continuous Whitewashed Lakeside Academy Wall with Pierced `漏窗` linking `文昌阁`, `启蒙阁`, `志道堂` & `望湖楼`!
  const acadWallEast = createHuizhouPiercedWindowWall(THREE, materials, {
    length: 2.4,
    height: 2.95,
    withMoonGate: false,
    windowCount: 1,
  });
  acadWallEast.position.set(-11.9, VILLAGE_Y, 18.45);
  group.add(acadWallEast);

  // (c) Two-Story Overhanging Lakeside `望湖楼` Viewing Pavilion (`X = -7.8, Z = +20.5`, on stone piers over South Lake!)
  const wanghu = new THREE.Group();
  wanghu.position.set(-7.8, 0, 20.5);
  for (const px of [-2.4, 0.0, 2.4]) {
    for (const pz of [-1.6, 1.6]) {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.35 - POND_BED_Y, 0.44),
        materials.ashlarStoneWall || materials.bluestoneBase
      );
      pier.position.set(px, (0.35 + POND_BED_Y) * 0.5, pz);
      wanghu.add(pier);
    }
  }
  const whDeck = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 4.2), materials.carvedStone);
  whDeck.position.y = 0.26;
  wanghu.add(whDeck);

  // Ground-level lakeside stone balustrades on `望湖楼` terrace
  addHuizhouStoneBalustrade(THREE, wanghu, materials, -2.75, 1.95, 2.75, 1.95, 0.38, 0.38, { height: 0.62 });

  const whEave1 = 3.45;
  const whEave2 = 6.28;
  for (const px of [-2.45, 0.0, 2.45]) {
    for (const pz of [-1.65, 1.65]) {
      if (px === 0.0 && pz < 0) continue;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, whEave2 - 0.55, 12), materials.darkTimber);
      col.position.set(px, 0.38 + (whEave2 - 0.55) * 0.5, pz);
      wanghu.add(col);
    }
  }
  const whUpperFloor = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.18, 3.75), materials.warmCedar);
  whUpperFloor.position.y = 3.36;
  const whBackWall = new THREE.Mesh(new THREE.BoxGeometry(4.85, 2.45, 0.18), materials.latticeWindow);
  whBackWall.position.set(0, 4.66, -1.55);
  // 3-sided overhanging carved `美人靠` lakeside viewing railings!
  const whRailSouth = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.68, 0.14), materials.gildedWoodcarving);
  whRailSouth.position.set(0, 3.78, 1.70);
  for (const sx of [-2.52, 2.52]) {
    const whRailSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 3.25), materials.gildedWoodcarving);
    whRailSide.position.set(sx, 3.78, 0.08);
    wanghu.add(whRailSide);
  }
  const whPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.68, 0.10), materials.plaqueWanghu);
  whPlaque.position.set(0, 5.76, 1.74);
  wanghu.add(whUpperFloor, whBackWall, whRailSouth, whPlaque);

  // Open hollow waist-eave (`腰檐`) outside column perimeter so ZERO columns pierce any roof!
  for (const sz of [-1, 1]) {
    const eaveStripZ = new THREE.Mesh(new THREE.BoxGeometry(6.48, 0.10, 0.74), materials.greyClayTile);
    eaveStripZ.position.set(0, whEave1, sz * 2.04);
    eaveStripZ.rotation.x = sz * 0.28;
    eaveStripZ.userData.isRoof = true;
    wanghu.add(eaveStripZ);
  }
  for (const sx of [-1, 1]) {
    const eaveStripX = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.10, 3.36), materials.greyClayTile);
    eaveStripX.position.set(sx * 2.86, whEave1, 0);
    eaveStripX.rotation.z = -sx * 0.28;
    eaveStripX.userData.isRoof = true;
    wanghu.add(eaveStripX);
  }
  wanghu.add(
    createHuizhouPitchedRoof(THREE, materials, {
      halfSpanX: 3.28,
      halfSpanZ: 2.48,
      yEave: whEave2,
      riseY: 1.58,
      withAoyu: true,
    })
  );
  group.add(wanghu);

  // (d) Hexagonal `启蒙阁` Pavilion jutting onto South Lake at `X = -26.4, Z = +20.4` (`0.9m` clear of `志道堂`!)
  const qimengPav = createHexagonalAcademyPavilion(THREE, materials);
  qimengPav.position.set(-26.4, 0.05, 20.4);
  group.add(qimengPav);

  // Underwater Lakeside Reflection of `南湖书院 · 志道堂 · 望湖楼` in South Lake (`Z ∈ [20.5, 24.5], Y <= WATER_Y - 0.16`)
  if (materials.waterReflectionWall && materials.waterReflectionTile) {
    const acadRefl = new THREE.Group();
    const zReflWall = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.65, 0.20), materials.waterReflectionWall);
    zReflWall.position.set(-18.2, WATER_Y - 1.05, 20.8);
    const zReflRoof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.35, 0.85), materials.waterReflectionTile);
    zReflRoof.position.set(-18.2, WATER_Y - 1.95, 21.1);
    const whRefl = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.85, 0.24), materials.waterReflectionTile);
    whRefl.position.set(-7.8, WATER_Y - 1.15, 22.4);
    acadRefl.add(zReflWall, zReflRoof, whRefl);
    markAsReflection(acadRefl);
    group.add(acadRefl);
  }

  enableShadows(group);
  return { group, swayWillows };
}

// ============================================================================
// STAGE 7: Woven-Canopy Bamboo Rafts + Cormorants, Geese + Wake Rings, 72 Palace Lanterns & Underwater Glows
// ============================================================================

function createPerchedCormorant(THREE, materials, { dryingWings = false } = {}) {
  const g = new THREE.Group();
  const featherMat = materials.cormorantFeather || materials.darkTileRidge;

  // Webbed legs gripping bamboo prow
  for (const sx of [-0.032, 0.032]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.09, 5), materials.gooseOrange);
    leg.position.set(sx, 0.045, 0.01);
    g.add(leg);
  }

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.21, 6, 10), featherMat);
  body.rotation.x = -0.34;
  body.scale.set(0.92, 1.0, 0.88);
  body.position.y = 0.18;

  // S-curved sleek fishing neck
  const neckGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0.26, 0.03),
      new THREE.Vector3(0, 0.35, 0.02),
      new THREE.Vector3(0, 0.43, 0.07),
    ],
    0.036,
    0.024,
    7,
    6
  );
  const neck = new THREE.Mesh(neckGeo, featherMat);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.040, 8, 8), featherMat);
  head.scale.set(0.88, 0.92, 1.22);
  head.position.set(0, 0.44, 0.08);

  // Hooked ivory-ochre fisherman's beak + emerald-jade eyes (`翠目钩喙鱼鹰`)
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.12, 6), materials.squashCream || materials.bambooRaft);
  beak.rotation.x = Math.PI * 0.53;
  beak.position.set(0, 0.435, 0.17);
  const hook = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.028, 5), materials.squashCream || materials.bambooRaft);
  hook.rotation.x = Math.PI * 0.92;
  hook.position.set(0, 0.422, 0.222);
  for (const sx of [-0.028, 0.028]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), materials.lotusLeaf);
    eye.position.set(sx, 0.448, 0.105);
    g.add(eye);
  }

  // Iconic sun-drying spread wings (`鱼鹰展翅晾羽`) or sleek folded wings!
  for (const sx of [-1, 1]) {
    if (dryingWings) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.30, 5), featherMat);
      wing.scale.set(0.22, 1.0, 1.0);
      wing.position.set(sx * 0.15, 0.23, -0.02);
      wing.rotation.z = -sx * 1.15;
      wing.rotation.y = -sx * 0.32;
      g.add(wing);
    } else {
      const folded = new THREE.Mesh(new THREE.SphereGeometry(0.062, 7, 6), featherMat);
      folded.scale.set(0.36, 1.55, 0.85);
      folded.position.set(sx * 0.056, 0.18, -0.01);
      folded.rotation.x = -0.34;
      g.add(folded);
    }
  }

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.17), featherMat);
  tail.position.set(0, 0.07, -0.11);
  tail.rotation.x = -0.48;
  g.add(body, neck, head, beak, hook, tail);
  return g;
}

function createHuizhouBambooRaft(THREE, materials, withCanopy = true) {
  const g = new THREE.Group();
  g.name = 'bamboo_raft';

  // 9 Tapered Moso Bamboo Culms with upturned prow (`九竿毛竹排`)
  for (let i = 0; i < 9; i++) {
    const xOff = -0.60 + i * 0.15;
    const culmGeo = createTaperedLimbGeometry(
      THREE,
      [
        new THREE.Vector3(xOff, 0.04, -2.15),
        new THREE.Vector3(xOff, 0.02, 0.85),
        new THREE.Vector3(xOff, 0.26, 2.30),
      ],
      0.072,
      0.054,
      12,
      7
    );
    g.add(new THREE.Mesh(culmGeo, materials.bambooRaft));
  }
  for (const cz of [-1.45, -0.35, 0.75, 1.55]) {
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.38, 6), materials.darkTimber);
    cross.rotation.z = Math.PI * 0.5;
    cross.position.set(0, 0.10, cz);
    g.add(cross);
  }

  if (withCanopy) {
    // Arched Woven-Bamboo `乌篷` Awning (`wovenBamboo` PBR herringbone mat!) + Wooden Stool, Bamboo Hat (`斗笠`) & Fish Creel (`竹鱼篓`)
    const canopy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.72, 14, 1, true, 0, Math.PI),
      materials.wovenBamboo || materials.warmCedar
    );
    canopy.rotation.x = Math.PI * 0.5;
    canopy.rotation.z = Math.PI * 0.5;
    canopy.position.set(0, 0.14, -0.22);
    canopy.userData.isRoofOrnament = true;
    for (const az of [-1.06, -0.22, 0.62]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.685, 0.022, 6, 14, Math.PI), materials.darkTimber);
      rib.position.set(0, 0.14, az);
      rib.userData.isRoofOrnament = true;
      g.add(rib);
    }
    const creel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.28, 10), materials.wovenBamboo || materials.bambooRaft);
    creel.position.set(-0.34, 0.24, 1.05);
    const douliHat = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.11, 12), materials.wovenBamboo || materials.bambooRaft);
    douliHat.position.set(0.28, 0.18, -1.35);
    douliHat.rotation.z = -0.15;
    g.add(canopy, creel, douliHat);
  }

  // Perched Huizhou Fishing Cormorants (`南湖竹筏鱼鹰 · 展翅晾羽`) on prow & stern!
  const bird1 = createPerchedCormorant(THREE, materials, { dryingWings: !withCanopy });
  bird1.position.set(-0.36, 0.22, 2.02);
  bird1.rotation.y = 0.28;
  g.add(bird1);
  if (!withCanopy) {
    const bird2 = createPerchedCormorant(THREE, materials, { dryingWings: false });
    bird2.position.set(0.32, 0.10, -1.25);
    bird2.rotation.y = -2.4;
    g.add(bird2);
  }

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.025, 3.9, 6), materials.bambooCulm);
  pole.rotation.x = 1.40;
  pole.rotation.z = 0.15;
  pole.position.set(0.40, 0.34, 0.2);

  // Prow lantern post + glowing red silk lantern
  const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.58, 6), materials.darkTimber);
  lPost.position.set(0, 0.48, 2.12);
  lPost.rotation.x = 0.24;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.20, 6), materials.lanternGlow);
  lantern.position.set(0, 0.62, 2.22);
  g.add(pole, lPost, lantern);

  enableShadows(g);
  return g;
}

/**
 * 16-Part Sculpted Swimming White Goose + Double Concentric Water Wake Ripples (`红掌白鹅浮绿水 · 双圈微澜`)
 */
function createSwimmingWhiteGoose(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'white_goose';

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), materials.gooseWhite);
  body.scale.set(0.84, 0.70, 1.40);
  body.position.y = 0.06;

  // Upturned plumed tail + layered folded primary wing feathers (`叠羽白翅`)
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.28, 7), materials.gooseWhite);
  tail.position.set(0, 0.15, -0.30);
  tail.rotation.x = -0.92;

  for (const sx of [-1, 1]) {
    const wingCovert = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), materials.gooseWhite);
    wingCovert.scale.set(0.34, 0.62, 1.18);
    wingCovert.position.set(sx * 0.158, 0.115, -0.01);
    const wingTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.24, 6), materials.gooseWhite);
    wingTip.scale.set(0.35, 1.0, 0.85);
    wingTip.position.set(sx * 0.12, 0.145, -0.22);
    wingTip.rotation.x = -1.18;
    wingTip.rotation.z = sx * 0.12;
    g.add(wingCovert, wingTip);
  }

  // Submerged red-orange webbed paddles (`红掌拨清波`)
  for (const sx of [-0.10, 0.10]) {
    const web = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.13, 4), materials.gooseOrange);
    web.scale.y = 0.24;
    web.rotation.x = -Math.PI * 0.42;
    web.position.set(sx, -0.08, -0.12);
    g.add(web);
  }

  // Graceful S-curved tapered swan-goose neck (`曲项向天歌`)
  const neckGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0.09, 0.19),
      new THREE.Vector3(0, 0.24, 0.30),
      new THREE.Vector3(0, 0.40, 0.25),
      new THREE.Vector3(0, 0.52, 0.23),
    ],
    0.056,
    0.040,
    10,
    8
  );
  const neck = new THREE.Mesh(neckGeo, materials.gooseWhite);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 8), materials.gooseWhite);
  head.scale.set(0.88, 0.94, 1.15);
  head.position.set(0, 0.53, 0.25);

  for (const sx of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.010, 6, 6), materials.inkWashTrim || materials.darkTileRidge);
    eye.position.set(sx, 0.545, 0.28);
    g.add(eye);
  }

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), materials.gooseOrange);
  knob.position.set(0, 0.58, 0.30);
  const bill = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.125, 7), materials.gooseOrange);
  bill.rotation.x = Math.PI * 0.52;
  bill.scale.set(1.05, 1.0, 0.72);
  bill.position.set(0, 0.52, 0.36);

  // Double concentric V-trailing water wake ripple rings (`水面双圈微澜`, `depthWrite: false`)
  if (materials.waterWakeRing) {
    for (const [rIn, rOut, zOff, scZ] of [
      [0.26, 0.32, -0.04, 1.32],
      [0.40, 0.45, -0.14, 1.52],
    ]) {
      const wake = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 20), materials.waterWakeRing);
      wake.rotation.x = -Math.PI * 0.5;
      wake.scale.set(0.95, scZ, 1.0);
      wake.position.set(0, 0.018, zOff);
      wake.renderOrder = 3;
      wake.userData.isReflection = true;
      g.add(wake);
    }
  }

  g.add(body, tail, neck, head, knob, bill);
  return g;
}

/**
 * 9-Part Carved Hexagonal Huizhou Palace Silk Lantern (`徽式雕花六角宫灯`)
 */
function createHuizhouHexagonalLantern(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'huizhou_lantern';
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5), materials.darkTimber);
  cord.position.y = -0.11;
  const topRoof = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.11, 6), materials.darkTimber);
  topRoof.position.y = -0.24;
  const topCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.05, 6), materials.gildedBronze);
  topCollar.position.y = -0.31;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.38, 6), materials.lanternGlow);
  body.position.y = -0.50;

  // 3 Crossed wooden frame ribs around the silk body
  for (let r = 0; r < 3; r++) {
    const a = (r / 3) * Math.PI;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.39, 0.018), materials.darkTimber);
    rib.position.y = -0.50;
    rib.rotation.y = a;
    g.add(rib);
  }

  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.075, 0.08, 6), materials.darkTimber);
  botCap.position.y = -0.72;
  const goldBead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), materials.gildedBronze);
  goldBead.position.y = -0.78;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.26, 7), materials.crimsonLacquer);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -0.93;
  g.add(cord, topRoof, topCollar, body, botCap, goldBead, tassel);
  return g;
}

export function buildRaftsGeeseAndLanterns(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_rafts_geese_and_lanterns';
  const animatedRafts = [];
  const animatedGeese = [];
  const animatedLanterns = [];
  const smokeWisps = [];
  const mistMeshes = [];

  // 1. 4 Floating Woven-Canopy Bamboo Rafts (`南湖乌篷毛竹渔排与鱼鹰`)
  const raftSpecs = [
    { x: -13.5, z: 33.5, rotY: 0.42, canopy: true },
    { x: 14.8, z: 30.2, rotY: -0.65, canopy: true },
    { x: 7.8, z: 39.8, rotY: 2.35, canopy: false },
    { x: -24.5, z: 36.2, rotY: 1.15, canopy: true },
  ];
  raftSpecs.forEach((rs, idx) => {
    const raft = createHuizhouBambooRaft(THREE, materials, rs.canopy);
    raft.position.set(rs.x, WATER_Y, rs.z);
    raft.rotation.y = rs.rotY;
    group.add(raft);
    animatedRafts.push({ mesh: raft, baseX: rs.x, baseZ: rs.z, baseRot: rs.rotY, phase: idx * 1.9 });
  });

  // 2. 10 Swimming White Geese (`红掌白鹅戏水`: 4 in Moon Pond, 6 in South Lake)
  for (let i = 0; i < 10; i++) {
    const inMoon = i < 4;
    const goose = createSwimmingWhiteGoose(THREE, materials);
    group.add(goose);
    animatedGeese.push({
      mesh: goose,
      cx: inMoon ? (i - 1.5) * 3.1 : (i % 2 === 0 ? -16.5 : 16.5),
      cz: inMoon ? 1.7 : 28.5 + (i - 4) * 2.5,
      rx: inMoon ? 2.3 : 4.4,
      rz: inMoon ? 1.7 : 3.5,
      speed: 0.23 + (i % 3) * 0.05,
      phase: i * 1.25,
    });
  }

  // 3. 72 Swaying Huizhou Hexagonal Palace Lanterns + Underwater Red Lantern Reflections (`月沼南湖红灯映水`)!
  const lanternCoords = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI - (i / 12) * Math.PI;
    lanternCoords.push([
      Math.cos(a) * (MOON_RADIUS + 3.8),
      3.85,
      MOON_CHORD_Z - Math.sin(a) * (MOON_RADIUS + 3.8),
    ]);
  }
  for (const lx of [-11.2, -7.2, -3.5, 3.5, 7.2, 11.2]) {
    lanternCoords.push([lx, 3.95, 10.2]);
  }
  // Lexutang Ancestral Hall & Gatehouse (10)
  for (const lx of [-6.8, -4.2, -1.6, 1.6, 4.2, 6.8]) {
    lanternCoords.push([lx, 5.85, -10.8]);
  }
  for (const lx of [-2.8, 2.8]) {
    lanternCoords.push([lx, 5.15, -14.8], [lx, 5.45, -18.8]);
  }
  // Chengzhitang Portals & Skywells (12)
  for (const lx of [20.8, 23.2, 26.4, 28.8]) {
    lanternCoords.push([lx, 5.45, 1.2], [lx, 5.45, -2.8], [lx, 5.45, -10.8]);
  }
  // South Lake Academy, Wenchang Hall, Wanghu Pavilion, Qimeng Pavilion, Painted Bridge & Shuizhen Lanes (25)
  for (const lx of [-34.6, -29.8, -21.8, -19.5, -16.9, -14.6]) {
    lanternCoords.push([lx, 5.10, 18.6]);
  }
  lanternCoords.push(
    [-10.2, 3.35, 22.5],
    [-5.4, 3.35, 22.5],
    [-10.2, 6.15, 22.5],
    [-5.4, 6.15, 22.5],
    [-26.4, 3.55, 22.6],
    [-24.4, 3.55, 19.4],
    [-28.4, 3.55, 19.4],
    [16.8, 4.85, -3.0],
    [-17.2, 4.85, -2.0],
    [18.2, 5.25, 10.3],
    [24.6, 5.25, 10.3],
    [30.2, 5.10, 10.3],
    [21.6, 4.95, 7.9],
    [28.0, 4.95, 7.9],
    [-26.2, 4.95, 7.9],
    [-31.4, 4.95, 7.9],
    [-1.65, 2.55, 33.4],
    [1.65, 2.55, 33.4]
  );

  lanternCoords.forEach(([lx, ly, lz], idx) => {
    const lan = createHuizhouHexagonalLantern(THREE, materials);
    lan.position.set(lx, ly, lz);
    group.add(lan);
    animatedLanterns.push({ mesh: lan, phase: idx * 0.62 });
  });

  // Underwater Glowing Red Lantern Reflections inside Moon Pond & South Lake (`水中红灯影`)!
  if (materials.waterReflectionLantern) {
    const lanternReflGroup = new THREE.Group();
    const reflSpots = [];
    // 11 Reflected lantern glows around Moon Pond inner rim (`R = 11.4`) + south chord (`Z = 5.4`)
    for (let i = 1; i <= 9; i++) {
      const a = Math.PI - (i / 10) * Math.PI;
      reflSpots.push([Math.cos(a) * 11.4, MOON_CHORD_Z - Math.sin(a) * 11.4]);
    }
    for (const rx of [-9.5, -5.8, -2.8, 2.8, 5.8, 9.5]) {
      reflSpots.push([rx, 5.4]);
    }
    // South Lake Academy, Wanghu Pavilion & Painted Bridge reflected lantern glows!
    for (const rx of [-32.0, -26.4, -20.5, -16.0, -10.2, -5.4]) {
      reflSpots.push([rx, 21.6]);
    }
    reflSpots.push([-2.2, 33.4], [2.2, 33.4]);

    for (const [rx, rz] of reflSpots) {
      const orb = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.45, 6), materials.waterReflectionLantern);
      orb.position.set(rx, WATER_Y - 0.42, rz);
      lanternReflGroup.add(orb);
    }
    markAsReflection(lanternReflGroup);
    group.add(lanternReflGroup);
  }

  // 4. Rising Huizhou Hearth Smoke Wisps (`粉墙黛瓦袅袅炊烟`)
  for (const [sx, sy, sz] of [
    [-19.5, 7.6, -13.5],
    [28.5, 9.6, -9.5],
    [23.5, 7.5, 15.2],
    [-26.4, 7.2, -14.2],
  ]) {
    for (let w = 0; w < 3; w++) {
      const wisp = new THREE.Mesh(
        new THREE.TorusGeometry(0.22 + w * 0.08, 0.042, 6, 12, Math.PI * 1.3),
        materials.mountainMist
      );
      wisp.position.set(sx, sy + w * 0.55, sz);
      wisp.rotation.x = 0.45;
      wisp.renderOrder = 5;
      wisp.name = 'hearth_mist';
      group.add(wisp);
      smokeWisps.push({ mesh: wisp, baseY: sy + w * 0.55, phase: w * 1.7 });
    }
  }

  // 5. Drifting Huangshan Ink-Wash Morning Mist Ribbons (`黄山雷岗水墨流岚`)
  for (const [mx, my, mz, mw, mh] of [
    [-28, 15, -68, 92, 16],
    [32, 18, -76, 96, 18],
    [0, 24, -105, 128, 22],
  ]) {
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), materials.mountainMist);
    mist.position.set(mx, my, mz);
    mist.renderOrder = 4;
    mist.name = 'mountain_mist_ribbon';
    group.add(mist);
    mistMeshes.push({ mesh: mist, baseX: mx, phase: mx * 0.1 });
  }

  return { group, animatedRafts, animatedGeese, animatedLanterns, smokeWisps, mistMeshes };
}
