/**
 * Dujiangyan Museum-Grade 7-Stage Progressive 3D Builders
 * (`四川都江堰 · 鱼嘴分水堤、飞沙堰、宝瓶口、安澜夫妻索桥、伏龙观、二王庙秦堰楼与南桥西街`)
 *
 * Pure procedural Three.js craftsmanship:
 *   - Focal-warped 210x210 sub-meter riverbank terrain + 480 instanced alluvial river cobbles
 *   - 28 fluted Minshan snow peaks & Qingcheng ridges + 300 3-tier organic Sichuan pines
 *   - Streamlined spline-curved Yuzui levee, 14 `竹笼杩槎`, curved gabion Feishayan & 16 sculpted Danxia sandstone cliffs
 *   - Authentic Chuanxi `大弯弓` Xieshan halls, Anlan bamboo-net suspension bridge, multi-pavilion Nanqiao & West Street teahouses
 */

import {
  WATER_Y,
  PLAIN_Y,
  smoothstep,
  anlanBridgeDeckY,
  dujiangyanTerrainHeightAt,
  dujiangyanHeightAt,
  enableShadows,
  createMinshanRidgePeak,
  createSculptedSandstoneCliffMass,
  createBatteredStoneBastion,
  createTaperedLimbGeometry,
  createOrganicCushionGeometry,
  createMultiTierPineCanopyGeometry,
  createCurvedSprayCardGeometry,
  createWeepingWillowTree,
  createAncientSichuanTree,
  createChuanxiBambooGrove,
  createChuanxiSweptRoof,
  createPolygonalSweptRoof,
  createChuanxiTempleHall,
  createMachaAndBambooGabionUnit,
  addStoneBalustrade,
} from './chuanxi_craft.js';

export { WATER_Y, dujiangyanHeightAt, anlanBridgeDeckY };

function collectSwayTargets(node, outList) {
  if (node?.userData?.swayTargets) {
    outList.push(...node.userData.swayTargets);
  }
}

/**
 * Ornate 6-Part Chuanxi Hexagonal Palace Lantern (`川西六方描金红绸宫灯`)
 */
function createHangingLantern(THREE, materials, seed = 0) {
  const pivot = new THREE.Group();

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), materials.darkTimber);
  cord.position.y = -0.13;
  cord.userData.isRoofOrnament = true;

  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.17, 0.08, 6), materials.gildedCarving);
  capTop.position.y = -0.28;
  capTop.userData.isRoofOrnament = true;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.36, 6), materials.lanternGlow);
  body.position.y = -0.49;
  body.userData.isRoofOrnament = true;

  const waistRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.014, 5, 6), materials.gildedCarving);
  waistRing.rotation.x = Math.PI * 0.5;
  waistRing.position.y = -0.49;
  waistRing.userData.isRoofOrnament = true;

  const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.06, 0.07, 6), materials.gildedCarving);
  capBot.position.y = -0.70;
  capBot.userData.isRoofOrnament = true;

  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.008, 0.24, 6), materials.vermilionColumn);
  tassel.position.y = -0.85;
  tassel.userData.isRoofOrnament = true;

  pivot.add(cord, capTop, body, waistRing, capBot, tassel);
  pivot.userData.phase = seed;
  pivot.userData.noShadow = true;
  return pivot;
}

/**
 * Carved Stone Guardian Lion on Moulded Pedestal (`川西青石守门瑞狮`)
 */
function createGuardianStoneLion(THREE, materials, facingSign = 1) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.86), materials.ashlarStone);
  ped.position.y = 0.28;
  const pedCap = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.12, 0.94), materials.carvedGranite);
  pedCap.position.y = 0.62;

  const torso = new THREE.Mesh(
    createOrganicCushionGeometry(THREE, 0.24, 0.34, 0.30, facingSign > 0 ? 1.2 : 2.8),
    materials.carvedGranite
  );
  torso.position.set(0, 0.96, -0.04);
  torso.rotation.x = -0.28;

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), materials.carvedGranite);
  chest.position.set(0, 1.12, 0.10);

  const head = new THREE.Mesh(
    createOrganicCushionGeometry(THREE, 0.23, 0.24, 0.24, 4.1),
    materials.carvedGranite
  );
  head.position.set(0, 1.38, 0.14);

  const pawL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.14), materials.carvedGranite);
  pawL.position.set(-0.14, 0.84, 0.24);
  const pawR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.14), materials.carvedGranite);
  pawR.position.set(0.14, 0.84, 0.24);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), materials.carvedGranite);
  orb.position.set(facingSign * 0.14, 0.77, 0.28);

  g.add(ped, pedCap, torso, chest, head, pawL, pawR, orb);
  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 1: Fluted Minshan Peaks, Sub-Meter Warped Gorge Terrain, Flowing Water, Cobbles & Botanicals
// ============================================================================
export function buildMinshanAndMinjiangLandscape(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage1_minshan_minjiang_landscape';

  // 1. Focal-Warped 210x210 High-Resolution Terrain (`中心水工区 ~0.81m 网格精度的岷江河谷地形`)
  const halfExtent = 190;
  const segs = 210;
  const terrainGeo = new THREE.PlaneGeometry(2, 2, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const uvs = terrainGeo.attributes.uv;
  const colors = new Float32Array(pos.count * 3);

  const cTmp = new THREE.Color();
  const cDeepBed = new THREE.Color(0x283a38);
  const cShallowCobble = new THREE.Color(0x6e736c);
  const cWetShore = new THREE.Color(0x83847b);
  const cSandstone = new THREE.Color(0x6f4338);
  const cMeadow = new THREE.Color(0x466b3d);
  const cPineForest = new THREE.Color(0x26472c);
  const cSlate = new THREE.Color(0x526063);
  const cSnow = new THREE.Color(0xe8f0f2);

  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i); // [-1, 1]
    const v = pos.getZ(i); // [-1, 1]
    const x = Math.sign(u) * (0.45 * Math.abs(u) + 0.55 * u * u) * halfExtent;
    const z = Math.sign(v) * (0.45 * Math.abs(v) + 0.55 * v * v) * halfExtent;
    const y = dujiangyanTerrainHeightAt(x, z);

    pos.setXYZ(i, x, y, z);
    uvs.setXY(i, (x + halfExtent) / (halfExtent * 2), (z + halfExtent) / (halfExtent * 2));

    const micro = 0.03 * Math.sin(x * 0.35 + z * 0.29) + 0.02 * Math.cos(x * 0.71 - z * 0.63);
    if (y < WATER_Y - 0.55) {
      cTmp.copy(cDeepBed).lerp(cShallowCobble, smoothstep(WATER_Y - 2.2, WATER_Y - 0.55, y));
    } else if (y < WATER_Y + 0.52) {
      cTmp.copy(cShallowCobble).lerp(cWetShore, smoothstep(WATER_Y - 0.55, WATER_Y + 0.45, y));
    } else if (x > -8.5 && x < 17.5 && z > 37.5 && z < 63.0 && y < 8.6) {
      cTmp.copy(cSandstone).lerp(cPineForest, smoothstep(5.8, 8.6, y) * 0.50);
    } else if (y > 24.0) {
      cTmp.copy(cPineForest).lerp(cSlate, smoothstep(24.0, 34.0, y));
      cTmp.lerp(cSnow, smoothstep(32.0, 44.0, y));
    } else if (y > 3.8) {
      cTmp.copy(cMeadow).lerp(cPineForest, smoothstep(3.8, 15.5, y));
    } else {
      cTmp.copy(cMeadow).offsetHSL(micro * 0.3, 0.04, micro * 0.45);
    }
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.terrain);
  terrainMesh.receiveShadow = true;
  g.add(terrainMesh);

  // 2. 28 Sculpted Fluted Minshan Snow Peaks & Qingcheng-Yulei Ridges (Zero Cones!)
  const ringCount = 22;
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * Math.PI * 2;
    const isPlainDir = Math.cos(a - 0.88) > 0.58; // Keep SE Chengdu Plain horizon open & breathable!
    const dist = 242 + (i % 3) * 26;
    const px = Math.cos(a) * dist;
    const pz = Math.sin(a) * dist;
    const hasSnow = !isPlainDir && pz < -52;
    const peakH = isPlainDir ? 13 + (i % 3) * 4 : 58 + (i % 5) * 19 + (hasSnow ? 26 : 0);
    const peakR = isPlainDir ? 52 : 68 + (i % 4) * 15;

    const peak = createMinshanRidgePeak(THREE, materials, {
      radius: peakR,
      height: peakH,
      hasSnow,
      seed: i * 1.37,
    });
    peak.position.set(px, -4.5, pz);
    peak.rotation.y = i * 0.7;
    g.add(peak);
  }

  // 6 Mid-Ground Emerald Qingcheng & Yulei Shoulder Ridges framing the Gorge
  const midRidges = [
    { x: -96, z: -92, r: 46, h: 48, snow: true, s: 2.1 },
    { x: 64, z: -104, r: 48, h: 52, snow: true, s: 3.4 },
    { x: 96, z: -28, r: 44, h: 42, snow: false, s: 4.8 },
    { x: 92, z: 32, r: 42, h: 36, snow: false, s: 6.1 },
    { x: -108, z: -24, r: 44, h: 38, snow: false, s: 7.5 },
    { x: -94, z: 36, r: 38, h: 26, snow: false, s: 8.9 },
  ];
  for (const mr of midRidges) {
    const mp = createMinshanRidgePeak(THREE, materials, {
      radius: mr.r,
      height: mr.h,
      hasSnow: mr.snow,
      seed: mr.s,
    });
    mp.position.set(mr.x, -2.5, mr.z);
    g.add(mp);
  }

  // 3. Subdivided 136x136 Flowing Minjiang Jade-Turquoise River Mesh (`GLSL 波浪与急流白沫着色`)
  const waterGeo = new THREE.PlaneGeometry(376, 376, 136, 136);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.minjiangWater);
  waterMesh.position.y = WATER_Y;
  waterMesh.receiveShadow = true;
  g.add(waterMesh);

  // 4. Multi-Stream Rapid Whitewater Foam Ribbons (`急流雪浪带`)
  const buildFoamRibbon = (pts, width, yOff = 0.032) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const segsU = 44;
    const verts = [];
    const rUvs = [];
    const idx = [];
    const p = new THREE.Vector3();
    const tan = new THREE.Vector3();
    for (let i = 0; i <= segsU; i++) {
      const t = i / segsU;
      curve.getPointAt(t, p);
      curve.getTangentAt(t, tan);
      const nx = -tan.z;
      const nz = tan.x;
      const w = width * (0.72 + 0.28 * Math.sin(t * Math.PI));
      verts.push(p.x - nx * w * 0.5, WATER_Y + yOff, p.z - nz * w * 0.5);
      verts.push(p.x + nx * w * 0.5, WATER_Y + yOff, p.z + nz * w * 0.5);
      rUvs.push(0, t * 6, 1, t * 6);
    }
    for (let i = 0; i < segsU; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUvs, 2));
    rGeo.setIndex(idx);
    rGeo.computeBoundingSphere();
    const m = new THREE.Mesh(rGeo, materials.rapidFoam);
    m.userData.noShadow = true;
    return m;
  };

  g.add(
    buildFoamRibbon(
      [
        new THREE.Vector3(-10.5, WATER_Y, -98),
        new THREE.Vector3(-6.4, WATER_Y, -54),
        new THREE.Vector3(-4.4, WATER_Y, -20),
      ],
      8.8,
      0.030
    ),
    // Yuzui West Bow-Wave -> Outer River Rapid
    buildFoamRibbon(
      [
        new THREE.Vector3(-5.2, WATER_Y, -18.5),
        new THREE.Vector3(-14.2, WATER_Y, -10.0),
        new THREE.Vector3(-19.5, WATER_Y, 14.0),
        new THREE.Vector3(-22.2, WATER_Y, 48.0),
        new THREE.Vector3(-26.8, WATER_Y, 96.0),
      ],
      7.2,
      0.034
    ),
    // Yuzui East Bow-Wave -> Inner River -> Baopingkou Throat -> Nanqiao Canal
    buildFoamRibbon(
      [
        new THREE.Vector3(-3.2, WATER_Y, -18.5),
        new THREE.Vector3(5.6, WATER_Y, -9.5),
        new THREE.Vector3(9.8, WATER_Y, 16.0),
        new THREE.Vector3(11.4, WATER_Y, 47.0),
        new THREE.Vector3(13.8, WATER_Y, 74.0),
        new THREE.Vector3(18.6, WATER_Y, 112.0),
      ],
      5.2,
      0.038
    ),
    // Feishayan Plunge-Pool Outflow Wake into Outer River
    buildFoamRibbon(
      [
        new THREE.Vector3(-8.5, WATER_Y, 28.5),
        new THREE.Vector3(-15.5, WATER_Y, 35.0),
        new THREE.Vector3(-21.5, WATER_Y, 46.5),
      ],
      6.4,
      0.042
    )
  );

  // 5. 480 Instanced Alluvial River Cobbles & Wet Mossy Shore Boulders (`岷江滩涂卵石群`)
  const cobbleCount = 480;
  const cobbleGeo = new THREE.DodecahedronGeometry(0.42, 1);
  const instCobbles = new THREE.InstancedMesh(cobbleGeo, materials.wetRiverBoulder, cobbleCount);
  const dummy = new THREE.Object3D();

  let cPlaced = 0;
  let cTry = 0;
  while (cPlaced < cobbleCount && cTry < 5200) {
    cTry++;
    const rx = -46 + ((cTry * 29.37) % 86);
    const rz = -72 + ((cTry * 43.19) % 176);
    // Keep Anlan Bridge piers and Nanqiao piers clear
    if (Math.abs(rz + 2.0) < 3.4) continue;
    if (Math.abs(rz - 67.8) < 4.2) continue;
    const gy = dujiangyanTerrainHeightAt(rx, rz);
    if (gy < WATER_Y - 0.22 || gy > WATER_Y + 0.58) continue;

    const sx = 0.52 + ((cPlaced * 7) % 9) * 0.13;
    const sy = 0.28 + ((cPlaced * 5) % 6) * 0.06;
    const sz = 0.48 + ((cPlaced * 11) % 8) * 0.13;
    dummy.position.set(rx, Math.max(WATER_Y - 0.10, gy) + sy * 0.18, rz);
    dummy.rotation.set(((cPlaced % 5) - 2) * 0.08, (cPlaced * 1.7) % 6.28, ((cPlaced % 3) - 1) * 0.08);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    instCobbles.setMatrixAt(cPlaced, dummy.matrix);

    const isMossy = cPlaced % 4 === 0;
    cTmp.setHex(isMossy ? 0x62735e : 0x8a8f88).offsetHSL(0, 0, ((cPlaced % 5) - 2) * 0.035);
    instCobbles.setColorAt(cPlaced, cTmp);
    cPlaced++;
  }
  instCobbles.count = cPlaced;
  instCobbles.instanceMatrix.needsUpdate = true;
  if (instCobbles.instanceColor) instCobbles.instanceColor.needsUpdate = true;
  instCobbles.computeBoundingSphere();
  instCobbles.castShadow = true;
  instCobbles.receiveShadow = true;
  g.add(instCobbles);

  // 6. 300 Multi-Tiered Organic Sichuan Pines (`三叠云片玉垒青城苍松`, replaces traffic-cone pines!)
  const pineCount = 300;
  const trunkGeo = createTaperedLimbGeometry(
    THREE,
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 1.1, -0.05),
      new THREE.Vector3(-0.06, 2.2, 0.06),
      new THREE.Vector3(0.02, 3.1, 0.0),
    ],
    0.22,
    0.09,
    8,
    7
  );
  const pineCrownGeo = createMultiTierPineCanopyGeometry(THREE);

  const instTrunks = new THREE.InstancedMesh(trunkGeo, materials.treeBark, pineCount);
  const instCrowns = new THREE.InstancedMesh(pineCrownGeo, materials.pineCanopy, pineCount);

  let pPlaced = 0;
  let pTry = 0;
  while (pPlaced < pineCount && pTry < 2800) {
    pTry++;
    const a = (pTry * 2.399963) % (Math.PI * 2);
    const r = 26 + ((pTry * 15.7) % 126);
    const px = Math.cos(a) * r;
    const pz = Math.sin(a) * r;

    // Keep central river channels, temples, Yulei Pass & West Street footprints clear,
    // while allowing pines on upper Yulei Mountain behind Erwang Temple (`px > 40`)!
    if (px > -36 && px < 40 && pz > -24 && pz < 92) continue;
    const gy = dujiangyanTerrainHeightAt(px, pz);
    if (gy < WATER_Y + 1.1 || gy > 34.0) continue;

    const sc = 0.76 + ((pPlaced * 7) % 10) * 0.08;
    dummy.position.set(px, gy - 0.14, pz);
    dummy.rotation.set(0, (pPlaced * 1.37) % 6.28, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    instTrunks.setMatrixAt(pPlaced, dummy.matrix);
    instCrowns.setMatrixAt(pPlaced, dummy.matrix);

    cTmp.setHex(0x254c30).offsetHSL(((pPlaced % 5) - 2) * 0.016, 0.04, ((pPlaced % 4) - 1.5) * 0.032);
    instCrowns.setColorAt(pPlaced, cTmp);
    pPlaced++;
  }
  instTrunks.count = pPlaced;
  instCrowns.count = pPlaced;
  instTrunks.instanceMatrix.needsUpdate = true;
  instCrowns.instanceMatrix.needsUpdate = true;
  if (instCrowns.instanceColor) instCrowns.instanceColor.needsUpdate = true;
  instTrunks.computeBoundingSphere();
  instCrowns.computeBoundingSphere();
  instCrowns.castShadow = true;
  instCrowns.receiveShadow = true;
  g.add(instTrunks, instCrowns);

  // 7. 9 Hero Ancient Sichuan Nanmu & Zhangsong Golden Ginkgo Trees (`千年张松银杏与古桢楠`)
  const heroTrees = [
    { x: -3.5, z: 51.8, ginkgo: true, scale: 0.74, seed: 1.1 },
    { x: 3.8, z: 60.2, ginkgo: true, scale: 0.80, seed: 2.4 },
    { x: 21.8, z: 1.5, ginkgo: true, scale: 0.78, seed: 2.9 },
    { x: 20.2, z: 5.2, ginkgo: false, scale: 0.92, seed: 3.2 },
    { x: 21.6, z: 27.2, ginkgo: false, scale: 0.90, seed: 4.5 },
    { x: 30.5, z: 3.8, ginkgo: false, scale: 0.96, seed: 5.1 },
    { x: 31.8, z: 26.8, ginkgo: false, scale: 0.94, seed: 5.6 },
    { x: -34.2, z: 6.8, ginkgo: false, scale: 0.95, seed: 6.2 },
    { x: -8.2, z: 66.5, ginkgo: true, scale: 0.84, seed: 6.9 },
  ];
  for (const ht of heroTrees) {
    const tTree = createAncientSichuanTree(THREE, materials, {
      foliageMat: ht.ginkgo ? materials.goldenGinkgo : materials.nanmuCanopy,
      sprayMat: ht.ginkgo ? materials.goldenGinkgoSpray : materials.nanmuSpray,
      scale: ht.scale,
      seed: ht.seed,
    });
    tTree.position.set(ht.x, dujiangyanHeightAt(ht.x, ht.z) - 0.06, ht.z);
    g.add(tTree);
    collectSwayTargets(tTree, animLists.swayTargets);
  }

  // 8. 16 Chuanxi Feathery Bamboo Groves (`川西慈竹林`)
  const bambooSpots = [
    [-33.5, -11.0],
    [-35.2, 15.5],
    [-31.8, 33.5],
    [-28.5, 50.0],
    [-11.5, 62.0],
    [-5.8, 76.5],
    [-4.2, 87.0],
    [18.2, -23.0],
    [19.0, -6.2],
    [20.6, 37.2],
    [24.8, 61.5],
    [28.5, 74.5],
    [29.5, 85.0],
    [32.2, 11.5],
    [33.8, 24.5],
    [35.5, -8.5],
  ];
  bambooSpots.forEach(([bx, bz], idx) => {
    const grove = createChuanxiBambooGrove(THREE, materials, 10 + (idx % 3), idx * 1.3);
    grove.position.set(bx, dujiangyanHeightAt(bx, bz) - 0.08, bz);
    grove.scale.setScalar(0.86 + (idx % 3) * 0.10);
    g.add(grove);
    collectSwayTargets(grove, animLists.swayTargets);
  });

  // 9. 12 Cascading Riverside Weeping Willows (`内外双江与西街河畔丝绦垂柳`)
  const willowSpots = [
    { x: 16.5, z: 8.4, lx: -0.36, lz: 0.10, scale: 0.94 },
    { x: 16.8, z: 23.6, lx: -0.36, lz: -0.10, scale: 0.90 },
    { x: 17.0, z: -8.5, lx: -0.34, lz: 0.12, scale: 0.88 },
    { x: 5.4, z: 61.2, lx: 0.36, lz: 0.14, scale: 0.95 },
    { x: 6.2, z: 71.2, lx: 0.38, lz: 0.06, scale: 0.96 },
    { x: 7.0, z: 81.2, lx: 0.36, lz: -0.08, scale: 0.92 },
    { x: 8.2, z: 90.5, lx: 0.34, lz: 0.08, scale: 0.90 },
    { x: 22.0, z: 61.8, lx: -0.36, lz: 0.12, scale: 0.95 },
    { x: 22.8, z: 71.4, lx: -0.36, lz: 0.04, scale: 0.92 },
    { x: 23.6, z: 82.0, lx: -0.34, lz: -0.06, scale: 0.90 },
    { x: -29.2, z: 22.5, lx: 0.35, lz: 0.10, scale: 0.92 },
    { x: -30.8, z: -12.5, lx: 0.34, lz: 0.12, scale: 0.88 },
  ];
  willowSpots.forEach((ws, idx) => {
    const willow = createWeepingWillowTree(THREE, materials, {
      scale: ws.scale,
      leanX: ws.lx,
      leanZ: ws.lz,
      seed: idx * 1.4,
    });
    willow.position.set(ws.x, dujiangyanHeightAt(ws.x, ws.z) - 0.05, ws.z);
    g.add(willow);
    collectSwayTargets(willow, animLists.swayTargets);
  });

  // 10. 22 Swimming Minjiang Cold-Water Fish (`岷江锦鳞`)
  const fishCenters = [
    [9.6, 8.0],
    [10.2, 22.0],
    [13.4, 62.5],
    [15.2, 76.0],
    [16.8, 86.0],
    [-19.0, 8.0],
    [-21.0, 32.0],
  ];
  for (let i = 0; i < 22; i++) {
    const [cx, cz] = fishCenters[i % fishCenters.length];
    const fishGroup = new THREE.Group();
    const mat = i % 2 === 0 ? materials.koiRed : materials.koiGold;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat);
    body.scale.set(0.65, 0.55, 2.1);
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.20);
    const tailFin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), mat);
    tailFin.rotation.x = -Math.PI * 0.5;
    tailFin.position.z = -0.08;
    tailPivot.add(tailFin);
    fishGroup.add(body, tailPivot);
    fishGroup.position.set(cx, WATER_Y - 0.15, cz);
    fishGroup.userData.noShadow = true;
    g.add(fishGroup);
    animLists.fishList.push({
      root: fishGroup,
      tailPivot,
      cx,
      cz,
      rx: 1.4 + (i % 3) * 0.55,
      rz: 2.2 + (i % 4) * 0.75,
      speed: 0.42 + (i % 5) * 0.08,
      phase: i * 1.15,
    });
  }

  return g;
}

// ============================================================================
// STAGE 2: Li Bing's 3 Hydraulic Wonders (`流线石砌鱼嘴 · 竹笼杩槎 · 飞沙堰竹笼溢洪 · 宝瓶口丹霞凿壁`)
// ============================================================================
export function buildYuzuiFeishayanAndBaopingkou(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage2_yuzui_feishayan_baopingkou';

  const makeSmoothShapeFromXZ = (ctrlPtsXZ, samples = 44) => {
    const curve = new THREE.CatmullRomCurve3(
      ctrlPtsXZ.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      true,
      'centripetal'
    );
    const pts = curve.getPoints(samples);
    const shape = new THREE.Shape();
    pts.forEach((p, idx) => {
      if (idx === 0) shape.moveTo(p.x, -p.z);
      else shape.lineTo(p.x, -p.z);
    });
    shape.closePath();
    return { shape, curve };
  };

  // 1. Streamlined Spline-Curved Yuzui Fish-Mouth Levee (`流线船首形卵石护坦与青石分水堤`)
  const apronCtrl = [
    [-4.2, -19.2],
    [-6.3, -14.0],
    [-7.8, -4.5],
    [-8.0, 9.5],
    [-6.8, 22.0],
    [-2.4, 24.8],
    [1.9, 22.0],
    [2.6, 8.0],
    [1.3, -5.5],
    [-1.4, -14.5],
  ];
  const { shape: apronShape, curve: apronCurve } = makeSmoothShapeFromXZ(apronCtrl, 48);
  const apronGeo = new THREE.ExtrudeGeometry(apronShape, {
    depth: 2.25,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.48,
    bevelSegments: 4,
  });
  apronGeo.rotateX(-Math.PI * 0.5);
  const apronMesh = new THREE.Mesh(apronGeo, materials.riverCobble);
  apronMesh.position.y = -1.75; // Smooth beveled cobble apron top at +0.78m
  g.add(apronMesh);

  // Woven Bamboo Gabion Wave-Breaking Toe Courses around Yuzui Prow (`鱼嘴竹笼护脚`)
  for (let i = 0; i < 14; i++) {
    const t = i < 7 ? (i / 18) * 0.28 : 1.0 - ((i - 6) / 18) * 0.28;
    const p = apronCurve.getPointAt(t % 1);
    const tan = apronCurve.getTangentAt(t % 1);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 2.3, 12), materials.bambooGabion);
    cage.rotation.z = Math.PI * 0.5;
    cage.rotation.y = Math.atan2(tan.x, tan.z) + Math.PI * 0.5;
    cage.position.set(p.x, WATER_Y + 0.10, p.z);
    g.add(cage);
  }

  // Upper Dressed Ashlar Granite Promenade (`鱼嘴条石堤面`, top at `Y = 1.65m`)
  const deckCtrl = [
    [-4.0, -17.0],
    [-5.6, -11.8],
    [-6.5, -3.2],
    [-6.5, 9.5],
    [-5.4, 20.6],
    [-2.4, 22.8],
    [0.7, 20.5],
    [1.2, 7.5],
    [0.2, -4.5],
    [-1.9, -12.8],
  ];
  const { shape: deckShape } = makeSmoothShapeFromXZ(deckCtrl, 44);
  const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: 1.08,
    bevelEnabled: true,
    bevelThickness: 0.10,
    bevelSize: 0.16,
    bevelSegments: 3,
  });
  deckGeo.rotateX(-Math.PI * 0.5);
  const deckMesh = new THREE.Mesh(deckGeo, materials.ashlarStone);
  deckMesh.position.y = 0.47; // Top at 0.47 + 1.08 + 0.10 = 1.65m!
  g.add(deckMesh);

  // Carved Granite Balustrades along Yuzui Prow & Flanks (leaving clear gap at Anlan Pier `Z ∈ [-4.5, +1.8]`)
  addStoneBalustrade(THREE, g, materials, -4.0, -16.4, -5.9, -5.2, 1.65, 1.65, { posts: 6 });
  addStoneBalustrade(THREE, g, materials, -4.0, -16.4, -0.4, -5.2, 1.65, 1.65, { posts: 6 });
  addStoneBalustrade(THREE, g, materials, -6.1, 2.2, -5.2, 20.2, 1.65, 1.65, { posts: 8 });
  addStoneBalustrade(THREE, g, materials, 0.9, 2.2, 0.4, 20.2, 1.65, 1.65, { posts: 8 });

  // Historic `鱼嘴` Engraved Monument Stele with Chuanxi Stone Eave Cap (`X = -3.7, Z = -13.2`)
  const steleGroup = new THREE.Group();
  steleGroup.position.set(-3.7, 1.65, -13.2);
  const tortoiseBase = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.36, 0.82), materials.carvedGranite);
  tortoiseBase.position.y = 0.18;
  const steleTablet = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.78, 0.24), materials.redSandstone);
  steleTablet.position.y = 0.36 + 0.89;
  const steleRoof = createChuanxiSweptRoof(THREE, materials, {
    width: 1.25,
    depth: 0.65,
    eaveY: 2.15,
    ridgeRise: 0.48,
    wingLift: 0.22,
    glazedEdge: false,
  });
  steleGroup.add(tortoiseBase, steleTablet, steleRoof);
  g.add(steleGroup);

  // Ancient Carved Stone Water-Calming Rhinoceros (`李冰镇水石犀`, `X = -3.9, Z = -15.2`)
  const rhinoGroup = new THREE.Group();
  rhinoGroup.position.set(-3.9, 1.65, -15.2);
  rhinoGroup.rotation.y = Math.PI; // Facing upstream into the rushing Minjiang!
  const rhPed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 1.55), materials.ashlarStone);
  rhPed.position.y = 0.12;
  const rhBody = new THREE.Mesh(createOrganicCushionGeometry(THREE, 0.34, 0.36, 0.62, 2.2), materials.carvedGranite);
  rhBody.position.set(0, 0.62, -0.05);
  const rhHead = new THREE.Mesh(createOrganicCushionGeometry(THREE, 0.24, 0.24, 0.32, 3.5), materials.carvedGranite);
  rhHead.position.set(0, 0.68, 0.56);
  const rhHorn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), materials.carvedGranite);
  rhHorn.rotation.x = 0.45;
  rhHorn.position.set(0, 0.88, 0.72);
  rhinoGroup.add(rhPed, rhBody, rhHead, rhHorn);
  for (const [lx, lz] of [
    [-0.20, -0.35],
    [0.20, -0.35],
    [-0.20, 0.32],
    [0.20, 0.32],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.38, 8), materials.carvedGranite);
    leg.position.set(lx, 0.38, lz);
    rhinoGroup.add(leg);
  }
  g.add(rhinoGroup);

  // 3 Historic Annual-Dredging Iron Bars (`岁修深淘滩三根卧铁`, `X = -1.1, Z = 15.6`)
  const ironPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 2.75), materials.carvedGranite);
  ironPlinth.position.set(-1.1, 1.65 + 0.12, 15.6);
  g.add(ironPlinth);
  for (let w = -1; w <= 1; w++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.35, 12), materials.castIronStatue);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(-1.1 + w * 0.44, 1.65 + 0.33, 15.6);
    g.add(bar);
  }

  // 2. 14 Authentic Li Bing `竹笼杩槎` (`三脚杉木杩槎与箍篾竹笼`)
  const machaCoords = [
    [-6.6, -19.8, 0.20, true],
    [-8.6, -15.4, 0.48, true],
    [-10.4, -10.2, 0.18, true],
    [-11.6, -5.2, 0.10, false],
    [0.6, -16.2, -0.32, true],
    [2.6, -11.0, -0.22, true],
    [3.8, -6.0, -0.15, false],
    [-7.2, 23.6, 0.42, true],
    [-4.4, 25.8, 0.12, true],
    [1.8, 24.6, -0.26, true],
    [3.2, 27.5, -0.18, false],
    [-0.4, 30.2, 0.08, true],
    [-0.2, 35.8, -0.08, true],
    [-6.4, 40.8, 0.35, true],
  ];
  for (const [mx, mz, mrot, hasTri] of machaCoords) {
    const unit = createMachaAndBambooGabionUnit(THREE, materials, { withTripod: hasTri });
    unit.position.set(mx, WATER_Y - 0.12, mz);
    unit.rotation.y = mrot;
    g.add(unit);
  }

  // 3. Curved Bamboo-Gabion Feishayan Spillway Weir (`飞沙堰低作堰竹笼滚水坝`, `Z ∈ [25.2, 41.2]`)
  for (let row = 0; row < 14; row++) {
    const t = row / 13;
    const fz = 25.4 + t * 15.6;
    const fx = -2.0 + Math.sin(t * Math.PI) * 1.65;
    const yaw = -0.14 + t * 0.28;

    // 3 overlapping horizontal woven-bamboo cobble cylinders forming authentic low gabion crest (`低作堰`)
    for (const [ox, oy] of [
      [-1.55, -0.44],
      [0.0, -0.28],
      [1.45, -0.36],
    ]) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 2.25, 14), materials.bambooGabion);
      log.rotation.x = Math.PI * 0.5;
      log.rotation.z = yaw;
      log.position.set(fx + ox, oy, fz);
      g.add(log);
    }
  }

  // Curved 3D Parabolic Whitewater Spillway Sheet (`飞沙堰漫顶泄洪排沙白浪`)
  const spillGeo = new THREE.PlaneGeometry(12.2, 15.0, 18, 14);
  spillGeo.rotateX(-Math.PI * 0.5);
  const spPos = spillGeo.attributes.position;
  for (let i = 0; i < spPos.count; i++) {
    const sx = spPos.getX(i); // -6.1 .. +6.1
    const sz = spPos.getZ(i);
    const u = (6.1 - sx) / 12.2;
    const archX = Math.sin(((sz + 7.5) / 15.0) * Math.PI) * 1.4;
    const dropY = -0.06 - 0.28 * Math.pow(smoothstep(0.10, 0.88, u), 1.35) + 0.025 * Math.sin(u * 12 + sz);
    spPos.setXYZ(i, sx + archX, dropY, sz);
  }
  spillGeo.computeVertexNormals();
  const spillSheet = new THREE.Mesh(spillGeo, materials.waterfallSheet);
  spillSheet.position.set(-5.8, 0, 33.2);
  spillSheet.userData.noShadow = true;
  g.add(spillSheet);
  animLists.waterfallSheets.push({ mesh: spillSheet, axis: 'x', speed: -0.62 });

  // 4. 16 Sculpted Stratified Red-Sandstone Cliffs for Baopingkou Gorge & Lidui Island (`宝瓶口火烧水浇丹霞绝壁`)
  for (let k = 0; k < 6; k++) {
    const cz = 40.8 + k * 2.95;
    const hWest = 9.85 - Math.abs(k - 2.5) * 0.35;
    const westCliff = createSculptedSandstoneCliffMass(THREE, materials, {
      rx: 2.35,
      height: hWest,
      rz: 2.45,
      flatTop: true,
      chiselSide: 1, // Steep hand-chiseled East face bordering Baopingkou throat!
      seed: k * 1.7 + 0.5,
    });
    westCliff.position.set(5.85 + (k % 2) * 0.18, -1.25, cz);
    g.add(westCliff);

    const hEast = 10.95 - Math.abs(k - 2.5) * 0.32;
    const eastCliff = createSculptedSandstoneCliffMass(THREE, materials, {
      rx: 2.55,
      height: hEast,
      rz: 2.50,
      flatTop: true,
      chiselSide: -1, // Steep hand-chiseled West face on Yulei side!
      seed: k * 2.1 + 3.4,
    });
    eastCliff.position.set(16.95 - (k % 2) * 0.18, -1.25, cz);
    g.add(eastCliff);
  }

  // 4 Additional Sculpted Red-Sandstone Bluff Crags wrapping Lidui Island's West & South Cliffs
  for (const [lx, lz, rx, h, rz, s] of [
    [-4.8, 46.5, 2.5, 9.2, 3.8, 5.1],
    [-5.2, 54.5, 2.6, 9.5, 4.2, 6.4],
    [-3.8, 61.5, 2.8, 8.8, 3.4, 7.8],
    [2.4, 62.5, 2.9, 8.9, 3.2, 9.1],
  ]) {
    const bluff = createSculptedSandstoneCliffMass(THREE, materials, { rx, height: h, rz, flatTop: true, seed: s });
    bluff.position.set(lx, -1.1, lz);
    g.add(bluff);
  }

  // Cliff-Clinging Bonsai Cypresses (`绝壁古崖柏`) jutting from Baopingkou Sandstone Ledges
  for (const [bx, by, bz, dir] of [
    [7.4, 5.8, 43.2, 1],
    [7.3, 6.4, 53.2, 1],
    [15.2, 6.2, 43.8, -1],
    [15.3, 6.8, 52.8, -1],
  ]) {
    const limb = new THREE.Mesh(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(bx, by, bz),
          new THREE.Vector3(bx + dir * 0.65, by + 0.25, bz + 0.15),
          new THREE.Vector3(bx + dir * 1.15, by + 0.58, bz - 0.10),
        ],
        0.09,
        0.03,
        7,
        6
      ),
      materials.treeBark
    );
    const pad = new THREE.Mesh(
      createOrganicCushionGeometry(THREE, 0.68, 0.34, 0.62, by),
      materials.pineCanopy
    );
    pad.position.set(bx + dir * 1.12, by + 0.66, bz - 0.08);
    g.add(limb, pad);
  }

  // Recessed Cliff Carvings (`宝 瓶 口` & `深淘滩 低作堰`) + 24-Notch `石刻水则` Water Gauge
  const bpFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.78, 3.32), materials.carvedGranite);
  bpFrame.position.set(7.68, 3.85, 46.5);
  const baopingPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.56, 3.08), materials.cliffBaoping);
  baopingPlaque.position.set(7.74, 3.85, 46.5);
  g.add(bpFrame, baopingPlaque);

  const mxFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.86, 3.84), materials.carvedGranite);
  mxFrame.position.set(14.96, 4.15, 47.2);
  const maximPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.64, 3.60), materials.cliffMaxim);
  maximPlaque.position.set(14.90, 4.15, 47.2);
  g.add(mxFrame, maximPlaque);

  const gaugeBacking = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.65, 0.66), materials.carvedGranite);
  gaugeBacking.position.set(7.68, 1.45, 50.8);
  g.add(gaugeBacking);
  for (let m = 0; m < 16; m++) {
    const isMajor = m % 4 === 0;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, isMajor ? 0.055 : 0.032, isMajor ? 0.46 : 0.30),
      materials.crimsonTempleWall
    );
    tick.position.set(7.72, -0.18 + m * 0.21, 50.8);
    g.add(tick);
  }

  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 3: Lidui Island, Fulongguan Dragon-Taming Temple & Guanlan Pavilion (`离堆 · 伏龙观与观澜亭`)
// ============================================================================
export function buildLiduiAndFulongguan(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage3_lidui_fulongguan';

  const topY = 8.82;

  // 1. Battered Sandstone Summit Bastion & Courtyard Paving (`离堆收分丹岩台基`, zero Z-fight!)
  const summitBastion = createBatteredStoneBastion(THREE, materials, {
    topW: 10.6,
    topD: 16.6,
    height: 2.8,
    batter: 0.68,
    mat: materials.redSandstone,
  });
  summitBastion.position.set(0.2, topY, 54.4);
  g.add(summitBastion);

  const courtyardPaving = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.16, 16.2), materials.ashlarStone);
  courtyardPaving.position.set(0.2, topY + 0.08, 54.4);
  g.add(courtyardPaving);

  // Winding Stepped Red-Sandstone Cliff Stairway (`离堆北坡石蹬道`, `Z = 40.6 -> 46.2`)
  const stairSteps = 18;
  for (let s = 0; s < stairSteps; s++) {
    const t = s / (stairSteps - 1);
    const sy = 1.65 + t * (topY - 1.65);
    const sz = 40.6 + t * 5.6;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.46, 0.48), materials.redSandstone);
    step.position.set(0.2, sy - 0.23, sz);
    g.add(step);
  }
  addStoneBalustrade(THREE, g, materials, -1.18, 40.6, -1.18, 46.2, 1.65, topY, { posts: 6 });
  addStoneBalustrade(THREE, g, materials, 1.58, 40.6, 1.58, 46.2, 1.65, topY, { posts: 6 });

  // Cliff-Trail Stone Gateway (`离堆北坡山门石坊`, `Z = 42.4`, `3.4m` clear headroom)
  const trailGate = new THREE.Group();
  trailGate.position.set(0.2, 3.65, 42.4);
  for (const sx of [-1.42, 1.42]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.55, 0.28), materials.carvedGranite);
    post.position.set(sx, 1.775, 0);
    trailGate.add(post);
  }
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.32, 0.30), materials.carvedGranite);
  gateBeam.position.set(0, 3.35, 0);
  trailGate.add(
    gateBeam,
    createChuanxiSweptRoof(THREE, materials, {
      width: 3.4,
      depth: 1.25,
      eaveY: 3.55,
      ridgeRise: 0.85,
      wingLift: 0.34,
    })
  );
  g.add(trailGate);

  // Crimson Courtyard Walls with Pierced Lattice Windows (`伏龙观红墙漏窗与小青瓦压顶`)
  for (const sx of [-1, 1]) {
    const wallX = 0.2 + sx * 4.88;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.28, 14.4), materials.crimsonTempleWall);
    wall.position.set(wallX, topY + 0.16 + 1.14, 54.6);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 14.6), materials.chuanxiTile);
    cap.position.set(wallX, topY + 0.16 + 2.37, 54.6);
    g.add(wall, cap);

    for (const wz of [50.8, 54.6, 58.4]) {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.82, 1.18), materials.carvedGranite);
      winFrame.position.set(wallX, topY + 1.38, wz);
      const winGrid = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.68, 1.02), materials.bambooNetCutout);
      winGrid.position.set(wallX, topY + 1.38, wz);
      g.add(winFrame, winGrid);
    }
  }

  // 2. Fulongguan Front Gate Hall (`伏龙观山门殿`, `Z = 47.8`, facing North toward Yuzui)
  const gateHall = createChuanxiTempleHall(THREE, materials, {
    width: 6.4,
    depth: 3.8,
    plinthH: 0.38,
    eaveY: 3.68,
    ridgeRise: 1.48,
    doubleEave: false,
    plaqueMat: materials.plaqueFulong,
  });
  gateHall.position.set(0.2, topY + 0.16, 47.8);
  gateHall.rotation.y = Math.PI;
  g.add(gateHall);

  // Courtyard Bronze Dragon Incense Tripod & Cast-Iron Water-Taming Ox (`铜香炉鼎与镇水铁牛`)
  const censorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.32, 8), materials.carvedGranite);
  censorBase.position.set(0.2, topY + 0.32, 52.2);
  const censorBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.38, 0.76, 12), materials.castIronStatue);
  censorBowl.position.set(0.2, topY + 0.86, 52.2);
  const censorRim = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.05, 6, 12), materials.gildedCarving);
  censorRim.rotation.x = Math.PI * 0.5;
  censorRim.position.set(0.2, topY + 1.24, 52.2);
  g.add(censorBase, censorBowl, censorRim);

  // 3. Fulongguan Double-Eave Main Hall (`伏龙观重檐大殿 · 东汉李冰石像殿`, `Z = 57.8`)
  const mainHall = createChuanxiTempleHall(THREE, materials, {
    width: 8.6,
    depth: 5.8,
    plinthH: 0.64,
    eaveY: 5.05,
    ridgeRise: 2.12,
    doubleEave: true,
    plaqueMat: materials.plaqueFulong,
  });
  mainHall.position.set(0.2, topY + 0.16, 57.8);
  mainHall.rotation.y = Math.PI;
  g.add(mainHall);

  // 4. Guanlanting Hexagonal Double-Eave Cliff Pavilion (`观澜亭 · 临崖挑台`, `X = 5.5, Z = 48.6`)
  const pavGroup = new THREE.Group();
  pavGroup.position.set(5.5, topY - 0.12, 48.6);

  const pavCorbel = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 1.85, 2.2, 6), materials.redSandstone);
  pavCorbel.position.y = -1.1;
  const pavPlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.60, 0.88, 6), materials.ashlarStone);
  pavPlinth.position.y = 0.44;
  pavGroup.add(pavCorbel, pavPlinth);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const aNext = ((i + 1) / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.0, 10), materials.vermilionColumn);
    col.position.set(Math.cos(a) * 1.88, 0.88 + 1.5, Math.sin(a) * 1.88);
    pavGroup.add(col);

    // Openwork Gilded `撑弓` under hexagonal eave
    const brace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.56), materials.gildedBraceCutout);
    brace.position.set(Math.cos(a) * 2.12, 3.48, Math.sin(a) * 2.12);
    brace.rotation.y = -a;
    pavGroup.add(brace);

    // `美人靠` wooden bench rail on 5 sides (leaving West entrance open toward Fulongguan!)
    if (i !== 2 && i !== 3) {
      const mx = (Math.cos(a) + Math.cos(aNext)) * 0.5 * 1.88;
      const mz = (Math.sin(a) + Math.sin(aNext)) * 0.5 * 1.88;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.48, 0.24), materials.warmCedar);
      bench.position.set(mx, 0.88 + 0.24, mz);
      bench.rotation.y = -(a + aNext) * 0.5 + Math.PI * 0.5;
      pavGroup.add(bench);
    }
  }
  pavGroup.add(
    createPolygonalSweptRoof(THREE, materials, { sides: 6, radius: 2.62, eaveY: 2.72, rise: 0.96, wingLift: 0.36 }),
    createPolygonalSweptRoof(THREE, materials, { sides: 6, radius: 2.28, eaveY: 3.98, rise: 1.62, wingLift: 0.45 })
  );
  g.add(pavGroup);

  // Exact 8 Palace Lanterns in Stage 3
  for (const [lx, ly, lz, seed] of [
    [-1.4, 7.0, 42.4, 0.2],
    [1.8, 7.0, 42.4, 0.9],
    [-2.4, topY + 3.65, 45.8, 1.6],
    [2.8, topY + 3.65, 45.8, 2.3],
    [-3.2, topY + 4.85, 54.6, 3.0],
    [3.6, topY + 4.85, 54.6, 3.7],
    [5.5 + 1.85, topY + 2.52, 48.6, 4.4],
    [5.5 - 1.85, topY + 2.52, 48.6, 5.1],
  ]) {
    const lan = createHangingLantern(THREE, materials, seed);
    lan.position.set(lx, ly, lz);
    g.add(lan);
    animLists.lanternPivots.push(lan);
  }

  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 4: Anlan "Couple's" Suspension Bridge (`安澜夫妻索桥 · 十缆悬链与竹篾护网`)
// ============================================================================
export function buildAnlanSuspensionBridge(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage4_anlan_suspension_bridge';

  const bridgeZ = -2.0;

  /**
   * Open-Portal Chuanxi Bridge Pavilion (`通透穿行式索桥亭`)
   * Preserves `> 3.15m` unobstructed vertical walkway headroom along `Z = -2.0`!
   */
  const buildOpenBridgePavilion = (
    cx,
    deckY,
    baseGroundY,
    { widthX = 4.2, depthZ = 4.2, doubleEave = false, plaque = null } = {}
  ) => {
    const pg = new THREE.Group();
    pg.position.set(cx, 0, bridgeZ);

    // Battered Stone Pier Bastion (`收分青石桥台`, top at `deckY - 0.16`, zero Z-fight with cedar threshold!)
    const pierH = Math.max(0.8, deckY - 0.16 - baseGroundY);
    const pier = createBatteredStoneBastion(THREE, materials, {
      topW: widthX + 0.85,
      topD: depthZ + 0.85,
      height: pierH,
      batter: 0.55,
      mat: materials.ashlarStone,
    });
    pier.position.y = deckY - 0.16;
    pg.add(pier);

    // Cedar Threshold Deck (`deckY - 0.05`, top at `deckY + 0.02`)
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(widthX + 0.45, 0.14, 2.90), materials.warmCedar);
    threshold.position.y = deckY - 0.05;
    pg.add(threshold);

    // Stone Capstan Cable-Tensioning Drums (`绞索石鼓`) outside walkway (`Z = ±1.74`)
    for (const sz of [-1, 1]) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.82, 12), materials.carvedGranite);
      drum.position.set(0, deckY + 0.41, sz * 1.74);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.10, 12), materials.darkTimber);
      cap.position.set(0, deckY + 0.85, sz * 1.74);
      pg.add(drum, cap);
    }

    const eaveY = deckY + 3.40;
    const colH = eaveY - deckY - 0.12;
    for (const sx of [-widthX * 0.5, 0, widthX * 0.5]) {
      for (const sz of [-depthZ * 0.5, depthZ * 0.5]) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.22, 10), materials.carvedGranite);
        base.position.set(sx, deckY + 0.11, sz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, colH, 12), materials.vermilionColumn);
        col.position.set(sx, deckY + colH * 0.5, sz);
        pg.add(base, col);

        if (sx !== 0) {
          const brace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.62), materials.gildedBraceCutout);
          brace.scale.x = sx > 0 ? -1 : 1;
          brace.position.set(sx + (sx > 0 ? -0.34 : 0.34), eaveY - 0.52, sz);
          pg.add(brace);
        }
      }
    }

    // High Polychrome Architrave Ring at `eaveY - 0.20` (`3.20m` above deck!)
    for (const sz of [-depthZ * 0.5, depthZ * 0.5]) {
      const beamX = new THREE.Mesh(new THREE.BoxGeometry(widthX + 0.32, 0.26, 0.22), materials.polychromeBeam);
      beamX.position.set(0, eaveY - 0.20, sz);
      pg.add(beamX);
    }
    for (const sx of [-widthX * 0.5, widthX * 0.5]) {
      const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, depthZ + 0.32), materials.polychromeBeam);
      beamZ.position.set(sx, eaveY - 0.20, 0);
      pg.add(beamZ);
    }

    if (doubleEave) {
      const lowerRoof = createChuanxiSweptRoof(THREE, materials, {
        width: widthX + 0.85,
        depth: depthZ + 0.85,
        eaveY: eaveY - 0.04,
        ridgeRise: 0.96,
        wingLift: 0.50,
      });
      const upperColH = 1.48;
      for (const sx of [-widthX * 0.36, widthX * 0.36]) {
        for (const sz of [-depthZ * 0.36, depthZ * 0.36]) {
          const uCol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, upperColH, 10), materials.vermilionColumn);
          uCol.position.set(sx, eaveY + 0.45 + upperColH * 0.5, sz);
          pg.add(uCol);
        }
      }
      const upperRoof = createChuanxiSweptRoof(THREE, materials, {
        width: widthX * 0.84,
        depth: depthZ * 0.84,
        eaveY: eaveY + 1.68,
        ridgeRise: 1.68,
        wingLift: 0.58,
      });
      pg.add(lowerRoof, upperRoof);
    } else {
      pg.add(
        createChuanxiSweptRoof(THREE, materials, {
          width: widthX + 0.45,
          depth: depthZ + 0.45,
          eaveY,
          ridgeRise: 1.78,
          wingLift: 0.58,
        })
      );
    }

    if (plaque) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 2.15), plaque);
      pl.position.set(widthX * 0.5 + 0.15, eaveY - 0.34, 0);
      pg.add(pl);
    }

    // 2 Palace Lanterns per pavilion (`3 × 2 = 6` total in Stage 4)
    for (const sz of [-1, 1]) {
      const lan = createHangingLantern(THREE, materials, cx * 0.2 + sz);
      lan.position.set(0, eaveY - 0.04, sz * (depthZ * 0.5 + 0.58));
      pg.add(lan);
      animLists.lanternPivots.push(lan);
    }

    return pg;
  };

  g.add(
    buildOpenBridgePavilion(-31.8, 3.15, PLAIN_Y - 0.4, { widthX: 4.0, depthZ: 4.2, doubleEave: false }),
    buildOpenBridgePavilion(-3.0, 3.25, 1.65, { widthX: 4.6, depthZ: 4.4, doubleEave: true, plaque: materials.plaqueAnlan }),
    buildOpenBridgePavilion(18.8, 3.45, 1.05, { widthX: 4.0, depthZ: 4.2, doubleEave: false, plaque: materials.plaqueAnlan })
  );

  // Stone Approach Steps on West Bank & Central Yuzui Pier
  for (let s = 0; s < 8; s++) {
    const t = s / 7;
    const stepW = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 2.85), materials.ashlarStone);
    stepW.position.set(-36.5 + t * 2.45, PLAIN_Y + t * (3.15 - PLAIN_Y) - 0.16, bridgeZ);
    g.add(stepW);
  }
  for (let s = 0; s < 6; s++) {
    const t = s / 5;
    const stepC = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 0.38), materials.ashlarStone);
    stepC.position.set(-3.0, 1.65 + (1 - t) * (3.25 - 1.65) - 0.14, 0.55 + t * 2.1);
    g.add(stepC);
  }

  // 2. Suspended Catenary Spans with 10 Bamboo Cables, Woven Bamboo Safety Nets & Timber Portal Bents
  const spanGroup = new THREE.Group();
  spanGroup.name = 'anlan_catenary_spans';
  g.add(spanGroup);
  animLists.bridgeSpanGroup = spanGroup;

  const buildSpan = (xStart, xEnd, samples = 34) => {
    // 6 Under-Deck Twisted Bamboo Load Cables (`六根底缆`)
    for (const oz of [-1.18, -0.72, -0.24, 0.24, 0.72, 1.18]) {
      const pts = [];
      for (let i = 0; i <= samples; i++) {
        const x = xStart + ((xEnd - xStart) * i) / samples;
        pts.push(new THREE.Vector3(x, anlanBridgeDeckY(x) - 0.10, bridgeZ + oz));
      }
      spanGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), samples, 0.052, 6, false),
          materials.suspensionCable
        )
      );
    }

    // 4 Side Bamboo Handrail Cables (`四根翼缆护栏`) + Catenary Woven-Bamboo Safety Net (`两侧竹篾编护网`)
    for (const sz of [-1.34, 1.34]) {
      for (const hOff of [0.54, 1.08]) {
        const pts = [];
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const x = xStart + (xEnd - xStart) * u;
          const railLift = 0.22 * Math.pow(Math.abs(u - 0.5) * 2, 2);
          pts.push(new THREE.Vector3(x, anlanBridgeDeckY(x) + hOff + railLift, bridgeZ + sz));
        }
        spanGroup.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), samples, 0.048, 6, false),
            materials.suspensionCable
          )
        );
      }

      // Continuous Catenary Alpha-Cutout Woven Bamboo Railing Net along `Z = bridgeZ ± 1.34`!
      const netVerts = [];
      const netUvs = [];
      const netIdx = [];
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = xStart + (xEnd - xStart) * u;
        const dy = anlanBridgeDeckY(x);
        const railLift = 0.22 * Math.pow(Math.abs(u - 0.5) * 2, 2);
        netVerts.push(x, dy + 0.04, bridgeZ + sz);
        netVerts.push(x, dy + 1.06 + railLift, bridgeZ + sz);
        netUvs.push(u, 0, u, 1);
      }
      for (let i = 0; i < samples; i++) {
        const a = i * 2;
        netIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const netGeo = new THREE.BufferGeometry();
      netGeo.setAttribute('position', new THREE.Float32BufferAttribute(netVerts, 3));
      netGeo.setAttribute('uv', new THREE.Float32BufferAttribute(netUvs, 2));
      netGeo.setIndex(netIdx);
      netGeo.computeVertexNormals();
      spanGroup.add(new THREE.Mesh(netGeo, materials.bambooNetCutout));
    }

    // Mid-Span Traditional Cedar Stiffening Portal Frame (`索桥抗风木排架门架`, `3.25m` clear headroom!)
    const midX = (xStart + xEnd) * 0.5;
    const midY = anlanBridgeDeckY(midX);
    for (const sz of [-1.42, 1.42]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 3.55, 8), materials.warmCedar);
      post.position.set(midX, midY + 1.65, bridgeZ + sz);
      spanGroup.add(post);
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 3.15), materials.warmCedar);
    crossBeam.position.set(midX, midY + 3.32, bridgeZ);
    const miniCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 3.35), materials.chuanxiTile);
    miniCap.position.set(midX, midY + 3.49, bridgeZ);
    spanGroup.add(crossBeam, miniCap);

    // Dense Individual Transverse Cedar Deck Planks (`横铺杉木桥板`) + Vertical Bamboo Hangers
    const plankCount = Math.floor((xEnd - xStart) / 0.42);
    const plankGeo = new THREE.BoxGeometry(0.34, 0.065, 2.68);
    const hangerGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.12, 5);
    for (let i = 1; i < plankCount; i++) {
      const x = xStart + ((xEnd - xStart) * i) / plankCount;
      const dy = anlanBridgeDeckY(x);
      const dx = 0.22;
      const slopeAng = Math.atan2(anlanBridgeDeckY(x + dx) - anlanBridgeDeckY(x - dx), dx * 2);

      const plank = new THREE.Mesh(plankGeo, materials.warmCedar);
      plank.position.set(x, dy, bridgeZ);
      plank.rotation.z = slopeAng;
      spanGroup.add(plank);

      if (i % 3 === 0) {
        for (const sz of [-1.34, 1.34]) {
          const hanger = new THREE.Mesh(hangerGeo, materials.bambooRaft);
          hanger.position.set(x, dy + 0.56, bridgeZ + sz);
          spanGroup.add(hanger);
        }
      }
    }
  };

  buildSpan(-29.6, -5.4, 36);
  buildSpan(-0.6, 16.6, 28);

  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 5: Yulei Mountain Erwang Temple, Qinyan Belvedere & Kuixing Pavilion (`二王庙 · 秦堰楼 · 魁星阁`)
// ============================================================================
export function buildErwangTempleAndQinyanTower(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage5_erwang_temple_qinyan_tower';

  // 1. Waterfront 4-Pillar 3-Bay Polychrome Glazed Paifang + Twin Guardian Stone Lions (`二王庙临江琉璃牌坊与石狮`)
  const paifang = new THREE.Group();
  paifang.position.set(18.2, 2.20, 15.6);
  paifang.rotation.y = -Math.PI * 0.5;

  for (const px of [-3.3, -1.32, 1.32, 3.3]) {
    const drum = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.82), materials.carvedGranite);
    drum.position.set(px, 0.31, 0);
    const colH = Math.abs(px) < 2.0 ? 4.55 : 3.72;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, colH, 12), materials.vermilionColumn);
    col.position.set(px, colH * 0.5, 0);
    paifang.add(drum, col);

    const brace = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), materials.gildedBraceCutout);
    brace.position.set(px + (px > 0 ? -0.35 : 0.35), 2.95, 0.02);
    brace.scale.x = px > 0 ? -1 : 1;
    paifang.add(brace);
  }

  const lintelLow = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.34, 0.32), materials.polychromeBeam);
  lintelLow.position.set(0, 3.25, 0);
  const lintelHigh = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.36, 0.34), materials.gildedCarving);
  lintelHigh.position.set(0, 4.18, 0);
  paifang.add(lintelLow, lintelHigh);

  const lwRoof = createChuanxiSweptRoof(THREE, materials, {
    width: 2.15,
    depth: 1.45,
    eaveY: 3.72,
    ridgeRise: 0.84,
    wingLift: 0.38,
  });
  lwRoof.position.x = -2.38;
  const rwRoof = createChuanxiSweptRoof(THREE, materials, {
    width: 2.15,
    depth: 1.45,
    eaveY: 3.72,
    ridgeRise: 0.84,
    wingLift: 0.38,
  });
  rwRoof.position.x = 2.38;
  paifang.add(
    createChuanxiSweptRoof(THREE, materials, { width: 3.25, depth: 1.65, eaveY: 4.55, ridgeRise: 1.12, wingLift: 0.46 }),
    lwRoof,
    rwRoof
  );

  const pfPlaque = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.72, 0.14), materials.plaqueErwang);
  pfPlaque.position.set(0, 3.76, 0.18);
  paifang.add(pfPlaque);

  for (const sx of [-2.05, 2.05]) {
    const lion = createGuardianStoneLion(THREE, materials, sx > 0 ? -1 : 1);
    lion.position.set(sx, 0, 1.05);
    paifang.add(lion);
  }
  g.add(paifang);

  // 2. Battered Stone Mountain Terraces & Dragon-Ramp Stairway (`依山收分青石台基与双龙御道`)
  const midY = 6.85;
  const upperY = 11.45;

  const midBastion = createBatteredStoneBastion(THREE, materials, {
    topW: 11.6,
    topD: 22.8,
    height: 6.4,
    batter: 0.95,
    mat: materials.ashlarStone,
  });
  midBastion.position.set(25.8, midY, 15.6);
  const midPaving = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.16, 22.4), materials.carvedGranite);
  midPaving.position.set(25.8, midY + 0.08, 15.6);
  g.add(midBastion, midPaving);

  addStoneBalustrade(THREE, g, materials, 20.2, 4.6, 20.2, 13.4, midY + 0.16, midY + 0.16, { posts: 6 });
  addStoneBalustrade(THREE, g, materials, 20.2, 17.8, 20.2, 26.6, midY + 0.16, midY + 0.16, { posts: 6 });

  // Grand Stepped Stairway with Central Carved Dragon Ramp (`御路石阶`)
  for (let s = 0; s < 14; s++) {
    const t = s / 13;
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 4.0), materials.redSandstone);
    st.position.set(18.5 + t * 1.75, 2.35 + t * (midY - 2.35), 15.6);
    g.add(st);
  }
  const stairDragon = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 1.15), materials.carvedGranite);
  stairDragon.position.set(19.38, (2.35 + midY) * 0.5 + 0.16, 15.6);
  stairDragon.rotation.z = Math.atan2(midY - 2.35, 1.75);
  g.add(stairDragon);
  addStoneBalustrade(THREE, g, materials, 18.5, 13.55, 20.25, 13.55, 2.35, midY + 0.16, { posts: 4 });
  addStoneBalustrade(THREE, g, materials, 18.5, 17.65, 20.25, 17.65, 2.35, midY + 0.16, { posts: 4 });

  // Erwang Double-Eave Main Hall (`二王庙重檐正殿`, `X = 26.8, Z = 15.6`, facing West)
  const erwangMain = createChuanxiTempleHall(THREE, materials, {
    width: 11.6,
    depth: 7.4,
    plinthH: 0.70,
    eaveY: 5.40,
    ridgeRise: 2.28,
    doubleEave: true,
    plaqueMat: materials.plaqueErwang,
  });
  erwangMain.position.set(26.8, midY + 0.16, 15.6);
  erwangMain.rotation.y = -Math.PI * 0.5;
  g.add(erwangMain);

  // North & South Side Halls (`南北配殿`)
  for (const [sz, rotY] of [
    [6.6, 0],
    [24.6, Math.PI],
  ]) {
    const wing = createChuanxiTempleHall(THREE, materials, {
      width: 6.8,
      depth: 4.2,
      plinthH: 0.42,
      eaveY: 3.88,
      ridgeRise: 1.58,
      doubleEave: false,
    });
    wing.position.set(24.2, midY + 0.16, sz);
    wing.rotation.y = rotY;
    g.add(wing);
  }

  // Upper Sanctuary Battered Terrace & Li Bing Hall (`后殿李冰殿`, `X = 35.4, Z = 15.6, Y = 11.45`)
  const upperBastion = createBatteredStoneBastion(THREE, materials, {
    topW: 9.8,
    topD: 16.8,
    height: 5.2,
    batter: 0.78,
    mat: materials.redSandstone,
  });
  upperBastion.position.set(35.2, upperY, 15.6);
  const upperPaving = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.16, 16.4), materials.ashlarStone);
  upperPaving.position.set(35.2, upperY + 0.08, 15.6);
  g.add(upperBastion, upperPaving);

  const libingHall = createChuanxiTempleHall(THREE, materials, {
    width: 9.8,
    depth: 6.2,
    plinthH: 0.58,
    eaveY: 4.92,
    ridgeRise: 2.02,
    doubleEave: true,
    plaqueMat: materials.plaqueErwang,
  });
  libingHall.position.set(35.4, upperY + 0.16, 15.6);
  libingHall.rotation.y = -Math.PI * 0.5;
  g.add(libingHall);

  // 3. Three-Story Qinyan Belvedere (`秦堰楼 · 三层重檐揽胜高阁`, `X = 23.2, Z = -14.2`)
  const qyBaseY = 5.65;
  const qyGroup = new THREE.Group();
  qyGroup.position.set(23.2, qyBaseY, -14.2);
  qyGroup.rotation.y = -Math.PI * 0.62;

  const qyBastion = createBatteredStoneBastion(THREE, materials, {
    topW: 10.6,
    topD: 9.6,
    height: 6.2,
    batter: 0.92,
    mat: materials.ashlarStone,
  });
  qyGroup.add(qyBastion);

  const qyPaving = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.16, 9.2), materials.carvedGranite);
  qyPaving.position.y = 0.08;
  qyGroup.add(qyPaving);

  const stories = [
    { w: 8.6, d: 7.4, y0: 0.16, h: 3.35, rise: 1.18 },
    { w: 7.2, d: 6.2, y0: 3.65, h: 2.95, rise: 1.08 },
    { w: 5.8, d: 5.0, y0: 6.75, h: 2.75, rise: 1.88 },
  ];
  stories.forEach((st, sIdx) => {
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(st.w - 1.5, st.h - 0.18, st.d - 1.5),
      sIdx === 0 ? materials.crimsonTempleWall : materials.latticeWindow
    );
    core.position.y = st.y0 + (st.h - 0.18) * 0.5;
    qyGroup.add(core);

    for (const sx of [-st.w * 0.5, 0, st.w * 0.5]) {
      for (const sz of [-st.d * 0.5, st.d * 0.5]) {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.14, st.h - 0.12, 10),
          materials.vermilionColumn
        );
        col.position.set(sx, st.y0 + (st.h - 0.12) * 0.5, sz);
        qyGroup.add(col);

        if (sx !== 0) {
          const brace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.54), materials.gildedBraceCutout);
          brace.scale.x = sx > 0 ? -1 : 1;
          brace.position.set(sx + (sx > 0 ? -0.32 : 0.32), st.y0 + st.h - 0.48, sz);
          qyGroup.add(brace);
        }
      }
    }

    // Perimeter `美人靠` Wooden Veranda Railings on Upper Stories (4 slim edge rails -> zero slab overlap!)
    if (sIdx > 0) {
      for (const sz of [-st.d * 0.5, st.d * 0.5]) {
        const rX = new THREE.Mesh(new THREE.BoxGeometry(st.w + 0.16, 0.52, 0.12), materials.warmCedar);
        rX.position.set(0, st.y0 + 0.28, sz);
        qyGroup.add(rX);
      }
      for (const sx of [-st.w * 0.5, st.w * 0.5]) {
        const rZ = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, st.d + 0.16), materials.warmCedar);
        rZ.position.set(sx, st.y0 + 0.28, 0);
        qyGroup.add(rZ);
      }
    }

    for (const sz of [-st.d * 0.5, st.d * 0.5]) {
      const bX = new THREE.Mesh(new THREE.BoxGeometry(st.w + 0.2, 0.24, 0.20), materials.polychromeBeam);
      bX.position.set(0, st.y0 + st.h - 0.22, sz);
      qyGroup.add(bX);
    }

    qyGroup.add(
      createChuanxiSweptRoof(THREE, materials, {
        width: st.w + 0.55,
        depth: st.d + 0.55,
        eaveY: st.y0 + st.h,
        ridgeRise: st.rise,
        wingLift: 0.56,
      })
    );
  });

  const qyPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.80, 0.14), materials.plaqueQinyan);
  qyPlaque.position.set(0, 9.15, 2.68);
  qyGroup.add(qyPlaque);
  g.add(qyGroup);

  // 4. Kuixing Octagonal Pavilion (`魁星阁`, `X = 22.8, Z = 31.4, Y = 6.6m`)
  const kxGroup = new THREE.Group();
  kxGroup.position.set(22.8, 6.6, 31.4);
  const kxBastion = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.85, 5.4, 8), materials.redSandstone);
  kxBastion.position.y = -2.7;
  const kxCap = new THREE.Mesh(new THREE.CylinderGeometry(3.32, 3.32, 0.24, 8), materials.carvedGranite);
  kxCap.position.y = -0.12;
  kxGroup.add(kxBastion, kxCap);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 10), materials.vermilionColumn);
    col.position.set(Math.cos(a) * 2.15, 1.6, Math.sin(a) * 2.15);
    const brace = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.52), materials.gildedBraceCutout);
    brace.position.set(Math.cos(a) * 2.38, 2.62, Math.sin(a) * 2.38);
    brace.rotation.y = -a;
    kxGroup.add(col, brace);
  }
  kxGroup.add(
    createPolygonalSweptRoof(THREE, materials, { sides: 8, radius: 2.95, eaveY: 2.92, rise: 1.02, wingLift: 0.38 }),
    createPolygonalSweptRoof(THREE, materials, { sides: 8, radius: 2.42, eaveY: 4.38, rise: 1.78, wingLift: 0.46 })
  );
  g.add(kxGroup);

  // Exact 14 Palace Lanterns in Stage 5
  for (const [lx, ly, lz, seed] of [
    [18.0, 5.75, 13.6, 0.5],
    [18.0, 5.75, 17.6, 1.2],
    [22.4, midY + 5.15, 11.2, 2.0],
    [22.4, midY + 5.15, 20.0, 2.8],
    [22.0, midY + 3.85, 8.8, 3.5],
    [22.0, midY + 3.85, 22.4, 4.2],
    [31.6, upperY + 4.75, 12.2, 4.9],
    [31.6, upperY + 4.75, 19.0, 5.6],
    [20.2, qyBaseY + 3.35, -16.8, 6.3],
    [20.2, qyBaseY + 3.35, -11.6, 7.0],
    [20.6, qyBaseY + 6.45, -16.2, 7.7],
    [20.6, qyBaseY + 6.45, -12.2, 8.4],
    [20.4, 6.6 + 2.82, 31.4, 9.1],
    [25.2, 6.6 + 2.82, 31.4, 9.8],
  ]) {
    const lan = createHangingLantern(THREE, materials, seed);
    lan.position.set(lx, ly, lz);
    g.add(lan);
    animLists.lanternPivots.push(lan);
  }

  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 6: Yulei Pass Archway Fortress, Multi-Pavilion Nanqiao & Guanxian West Street Teahouses
// ============================================================================
export function buildYuleiPassAndNanqiaoStreet(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage6_yulei_pass_nanqiao_street';

  // 1. Yulei Pass Fortress with True Stone Barrel-Vaulted Archway (`玉垒雄关 · 半圆石券洞与重檐城楼`)
  const passY = 8.4;
  const passGroup = new THREE.Group();
  passGroup.position.set(24.8, passY, 46.5);
  passGroup.rotation.y = -0.22;

  for (const sx of [-3.6, 3.6]) {
    const flank = createBatteredStoneBastion(THREE, materials, {
      topW: 4.2,
      topD: 5.8,
      height: 5.8,
      batter: 0.65,
      mat: materials.ashlarStone,
    });
    flank.position.set(sx, 1.60, 0);
    passGroup.add(flank);
  }

  // Spandrel wall above barrel-vault arch (`城门券洞上方条石过梁`, `Y ∈ [-0.1, +1.60]`)
  const archSpandrel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.72, 5.8), materials.ashlarStone);
  archSpandrel.position.set(0, 0.74, 0);
  passGroup.add(archSpandrel);

  // Carved Stone Voussoir Arch Ring (`半圆条石拱券圈`) on Front & Rear Fortress Faces
  for (const sz of [-2.92, 2.92]) {
    const voussoirs = 9;
    for (let v = 0; v < voussoirs; v++) {
      const a = ((v + 0.5) / voussoirs) * Math.PI;
      const vx = Math.cos(a) * 1.42;
      const vy = -0.85 + Math.sin(a) * 1.42;
      const stone = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.24), materials.carvedGranite);
      stone.position.set(vx, vy, sz);
      stone.rotation.z = a - Math.PI * 0.5;
      passGroup.add(stone);
    }
  }

  // Recessed Studded Crimson Timber Fortress Gate Leaves (`朱漆铜钉城门`)
  const gateLeaves = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.6, 0.22), materials.crimsonTempleWall);
  gateLeaves.position.set(0, -1.2, 0);
  passGroup.add(gateLeaves);

  // Crenellated Battlements (`城垛雉堞`)
  for (let m = -5; m <= 5; m++) {
    for (const sz of [-2.75, 2.75]) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.34), materials.ashlarStone);
      merlon.position.set(m * 0.98, 1.92, sz);
      passGroup.add(merlon);
    }
  }

  // Winding Mountain Ramparts (`随山蜿蜒城垣`)
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(7.4, 3.6, 1.9), materials.ashlarStone);
  westWall.position.set(-8.3, -0.35, 0.4);
  westWall.rotation.z = 0.14;
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(9.8, 4.4, 1.9), materials.ashlarStone);
  eastWall.position.set(9.5, 1.65, -0.5);
  eastWall.rotation.z = 0.32;
  passGroup.add(westWall, eastWall);

  const gateTower = createChuanxiTempleHall(THREE, materials, {
    width: 7.8,
    depth: 4.6,
    plinthH: 0.32,
    eaveY: 3.98,
    ridgeRise: 1.78,
    doubleEave: true,
    plaqueMat: materials.plaqueYulei,
  });
  gateTower.position.set(0, 1.60, 0);
  passGroup.add(gateTower);
  g.add(passGroup);

  // 2. Nanqiao "Palace Over the Water" Multi-Pavilion Covered Bridge (`南桥 · 水上画楼`, `Z = 67.8`)
  // Preserves `> 3.15m` unobstructed walkway headroom along `Z = 67.8`!
  const nanqiaoGroup = new THREE.Group();
  nanqiaoGroup.position.set(14.0, 0, 67.8);
  const deckY = 2.05;

  // 4 Boat-Prow Cutwater Stone Piers (`分水尖青石桥墩`)
  for (const px of [-6.4, -2.1, 2.1, 6.4]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.18, 4.6, 5.5), materials.ashlarStone);
    pier.position.set(px, deckY - 2.48, 0);
    const prowUp = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.78, 4.5, 4), materials.ashlarStone);
    prowUp.position.set(px, deckY - 2.48, -3.05);
    const prowDown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 4.5, 4), materials.ashlarStone);
    prowDown.position.set(px, deckY - 2.48, 3.05);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 6.4), materials.carvedGranite);
    cap.position.set(px, deckY - 0.30, 0);
    nanqiaoGroup.add(pier, prowUp, prowDown, cap);
  }

  const nqDeck = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.34, 4.9), materials.ashlarStone);
  nqDeck.position.y = deckY - 0.17;
  nanqiaoGroup.add(nqDeck);

  // 5-Bay Vermilion Colonnade (`Z = ±2.15`, completely clear of walkway!) + Polychrome Beams + Openwork Gilded `撑弓`
  const nqEaveY = deckY + 3.28;
  for (let i = -4; i <= 4; i++) {
    const cx = i * 2.18;
    for (const sz of [-2.15, 2.15]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 10), materials.carvedGranite);
      base.position.set(cx, deckY + 0.11, sz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.16, 12), materials.vermilionColumn);
      col.position.set(cx, deckY + 1.58, sz);
      nanqiaoGroup.add(base, col);

      if (i < 4) {
        const brR = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.56), materials.gildedBraceCutout);
        brR.position.set(cx + 0.34, nqEaveY - 0.50, sz);
        nanqiaoGroup.add(brR);
      }
      if (i > -4) {
        const brL = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.56), materials.gildedBraceCutout);
        brL.scale.x = -1;
        brL.position.set(cx - 0.34, nqEaveY - 0.50, sz);
        nanqiaoGroup.add(brL);
      }
    }
  }

  for (const sz of [-2.15, 2.15]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.28, 0.22), materials.polychromeBeam);
    beam.position.set(0, nqEaveY - 0.22, sz);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.56, 0.34), materials.warmCedar);
    bench.position.set(0, deckY + 0.28, sz * 0.96);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.38, 0.08), materials.vermilionColumn);
    backrest.position.set(0, deckY + 0.72, sz * 1.04);
    backrest.rotation.x = sz > 0 ? 0.20 : -0.20;
    nanqiaoGroup.add(beam, bench, backrest);
  }

  // West & East Bridgehead Polychrome Portal Lintels (`东西桥头彩绘门楼额枋`, `deckY + 3.18` -> `3.18m` clear headroom!)
  for (const sx of [-8.72, 8.72]) {
    const endBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 4.55), materials.polychromeBeam);
    endBeam.position.set(sx, nqEaveY - 0.16, 0);
    nanqiaoGroup.add(endBeam);
  }

  // Triple-Pavilion Multi-Eave Swept Xieshan Roof Ensemble (`中央重檐天府源主阁 + 东西重檐翼亭 + 画廊长顶`)
  const westKioskRoof = createChuanxiSweptRoof(THREE, materials, {
    width: 4.4,
    depth: 5.2,
    eaveY: deckY + 4.18,
    ridgeRise: 1.38,
    wingLift: 0.54,
  });
  westKioskRoof.position.x = -6.4;
  const eastKioskRoof = createChuanxiSweptRoof(THREE, materials, {
    width: 4.4,
    depth: 5.2,
    eaveY: deckY + 4.18,
    ridgeRise: 1.38,
    wingLift: 0.54,
  });
  eastKioskRoof.position.x = 6.4;

  nanqiaoGroup.add(
    createChuanxiSweptRoof(THREE, materials, {
      width: 18.6,
      depth: 5.0,
      eaveY: nqEaveY,
      ridgeRise: 1.48,
      wingLift: 0.56,
    }),
    createChuanxiSweptRoof(THREE, materials, {
      width: 6.6,
      depth: 5.6,
      eaveY: deckY + 4.62,
      ridgeRise: 1.78,
      wingLift: 0.66,
    }),
    westKioskRoof,
    eastKioskRoof
  );

  for (const [sz, rotY] of [
    [-2.62, Math.PI],
    [2.62, 0],
  ]) {
    const nqPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.80, 0.14), materials.plaqueNanqiao);
    nqPlaque.position.set(0, deckY + 4.22, sz);
    nqPlaque.rotation.y = rotY;
    nanqiaoGroup.add(nqPlaque);
  }

  for (const sx of [-1, 1]) {
    for (let s = 0; s < 5; s++) {
      const t = s / 4;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 4.4), materials.ashlarStone);
      st.position.set(sx * (9.65 + t * 1.8), deckY - 0.18 - t * (deckY - PLAIN_Y - 0.18), 0);
      nanqiaoGroup.add(st);
    }
  }
  g.add(nanqiaoGroup);

  // 3. Guanxian West Street Riverside Promenade, 7 Chuanxi Stilted Teahouses & 6 Outdoor Gaiwan Tea Sets (`灌县西街吊脚茶肆与竹椅茶席`)
  for (const [bx, bz, bw, bd, rotY] of [
    [5.8, 80.5, 3.2, 22.0, 0.14],
    [23.2, 80.5, 3.2, 22.0, 0.14],
  ]) {
    const quay = createBatteredStoneBastion(THREE, materials, {
      topW: bw,
      topD: bd,
      height: 1.65,
      batter: 0.35,
      mat: materials.ashlarStone,
    });
    quay.position.set(bx, PLAIN_Y + 0.12, bz);
    quay.rotation.y = rotY;
    g.add(quay);
  }

  const buildChuanxiTeaHouse = (hx, hz, w, d, rotY, twoStory = false, yOff = 0) => {
    const th = new THREE.Group();
    th.position.set(hx, PLAIN_Y + yOff, hz);
    th.rotation.y = rotY;

    // Cedar stilts overhanging the canal bank (`临水杉木吊脚柱与斜撑`)
    for (const sx of [-w * 0.44, 0, w * 0.44]) {
      for (const sz of [-d * 0.42, d * 0.48]) {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.95 + yOff, 8), materials.darkTimber);
        stilt.position.set(sx, -0.18 - yOff * 0.5, sz);
        th.add(stilt);
      }
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.16, d + 1.05), materials.warmCedar);
    deck.position.y = 0.72;
    th.add(deck);

    const h1 = twoStory ? 4.85 : 2.95;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, h1, d - 0.4), materials.whitePlasterWall);
    body.position.y = 0.80 + h1 * 0.5;
    th.add(body);

    const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 1.68, 0.12), materials.latticeWindow);
    win.position.set(0, 2.18, d * 0.5 - 0.16);
    th.add(win);

    if (twoStory) {
      const win2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.48, 0.12), materials.latticeWindow);
      win2.position.set(0, 4.35, d * 0.5 - 0.16);
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.12, 0.85), materials.warmCedar);
      balcony.position.set(0, 3.42, d * 0.5 + 0.18);
      const balRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.52, 0.08), materials.darkTimber);
      balRail.position.set(0, 3.74, d * 0.5 + 0.56);
      th.add(win2, balcony, balRail);
    }

    // Chuanxi `穿斗式` exposed dark-timber wall columns & tie-beams
    for (let k = -2; k <= 2; k++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, h1 + 0.05, 0.12), materials.darkTimber);
      post.position.set((k * w) / 4.2, 0.80 + h1 * 0.5, d * 0.5 - 0.18);
      th.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.54, 0.10), materials.darkTimber);
    rail.position.set(0, 1.07, d * 0.5 + 0.42);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 0.10), materials.plaqueTea);
    sign.position.set(0, 3.22, d * 0.5 + 0.06);
    th.add(rail, sign);

    th.add(
      createChuanxiSweptRoof(THREE, materials, {
        width: w + 0.55,
        depth: d + 0.90,
        eaveY: 0.80 + h1,
        ridgeRise: 1.45,
        wingLift: 0.44,
        glazedEdge: false,
      })
    );
    return th;
  };

  const teaHouses = [
    [2.4, 73.2, 4.9, 4.2, Math.PI * 0.46, true, 0.0],
    [3.2, 79.2, 4.8, 4.0, Math.PI * 0.45, false, 0.24],
    [4.0, 85.0, 5.0, 4.2, Math.PI * 0.44, true, 0.08],
    [4.8, 90.8, 4.8, 4.0, Math.PI * 0.44, false, 0.30],
    [25.2, 74.0, 5.0, 4.2, -Math.PI * 0.54, true, 0.12],
    [26.0, 80.0, 4.8, 4.0, -Math.PI * 0.55, false, 0.34],
    [26.8, 86.0, 5.0, 4.2, -Math.PI * 0.55, true, 0.04],
  ];
  for (const [hx, hz, w, d, rotY, two, yOff] of teaHouses) {
    g.add(buildChuanxiTeaHouse(hx, hz, w, d, rotY, two, yOff));
  }

  // 6 Outdoor Riverside Sichuan Bamboo Tea Sets & Oil-Paper Umbrellas (`河畔竹椅方桌盖碗茶座`)
  const teaSets = [
    [5.9, 73.6],
    [6.5, 78.6],
    [7.2, 83.8],
    [7.8, 88.6],
    [22.4, 74.4],
    [23.2, 80.2],
  ];
  teaSets.forEach(([tx, tz], idx) => {
    const tg = new THREE.Group();
    tg.position.set(tx, PLAIN_Y + 0.14, tz);

    const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.76), materials.bambooRaft);
    tbl.position.y = 0.26;
    tg.add(tbl);

    for (const [cx, cz] of [
      [-0.58, 0],
      [0.58, 0],
      [0, -0.58],
      [0, 0.58],
    ]) {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), materials.warmCedar);
      chair.position.set(cx, 0.17, cz);
      tg.add(chair);
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.05, 6), materials.darkTimber);
    pole.position.y = 1.02;
    const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.36, 12), materials.whitePlasterWall);
    umbrella.position.y = 2.04;
    umbrella.rotation.z = idx % 2 === 0 ? 0.06 : -0.06;
    tg.add(pole, umbrella);
    g.add(tg);
  });

  // Exact 24 Palace Lanterns in Stage 6 (14 on Nanqiao + 2 on Yulei Pass + 8 along West Street Teahouses)
  for (let i = -3; i <= 3; i++) {
    for (const sz of [-2.58, 2.58]) {
      const lan = createHangingLantern(THREE, materials, i * 0.8 + sz);
      lan.position.set(14.0 + i * 2.4, deckY + 3.16, 67.8 + sz);
      g.add(lan);
      animLists.lanternPivots.push(lan);
    }
  }
  for (const [lx, ly, lz, s] of [
    [23.2, passY + 5.25, 49.0, 1.1],
    [26.4, passY + 5.25, 48.2, 1.8],
    [4.6, PLAIN_Y + 3.65, 73.2, 2.5],
    [5.2, PLAIN_Y + 3.65, 79.0, 3.2],
    [6.1, PLAIN_Y + 3.65, 84.6, 3.9],
    [6.8, PLAIN_Y + 3.65, 90.2, 4.6],
    [23.0, PLAIN_Y + 3.65, 74.0, 5.3],
    [23.8, PLAIN_Y + 3.65, 79.8, 6.0],
    [24.6, PLAIN_Y + 3.65, 85.6, 6.7],
    [14.0, deckY + 4.55, 64.9, 7.4],
  ]) {
    const lan = createHangingLantern(THREE, materials, s);
    lan.position.set(lx, ly, lz);
    g.add(lan);
    animLists.lanternPivots.push(lan);
  }

  enableShadows(g);
  return g;
}

// ============================================================================
// STAGE 7: Curved-Prow Awning Bamboo Rafts, Snow-White Egrets, Cliff Waterfalls & 68th Lantern Finale
// ============================================================================
export function buildRaftsEgretsWaterfallsAndLanterns(THREE, materials, animLists) {
  const g = new THREE.Group();
  g.name = 'stage7_rafts_egrets_waterfalls_lanterns';

  // 1. 5 Authentic Sichuan Curved-Prow Cizhu Bamboo Rafts with Woven Bamboo Sun-Awnings (`川西翘头竹篷慈竹筏`)
  const buildBambooRaft = (hasAwning = true) => {
    const rg = new THREE.Group();
    for (let b = -5; b <= 5; b++) {
      const pts = [
        new THREE.Vector3(b * 0.12, 0.04, -2.0),
        new THREE.Vector3(b * 0.12, 0.02, 0.45),
        new THREE.Vector3(b * 0.11, 0.14, 1.65),
        new THREE.Vector3(b * 0.10, 0.46, 2.28),
      ];
      rg.add(
        new THREE.Mesh(createTaperedLimbGeometry(THREE, pts, 0.056, 0.044, 9, 6), materials.bambooCulm)
      );
    }
    for (const cz of [-1.3, 0.0, 1.15]) {
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.38, 6), materials.bambooRaft);
      cross.rotation.z = Math.PI * 0.5;
      cross.position.set(0, 0.09, cz);
      rg.add(cross);
    }

    if (hasAwning) {
      // Traditional arched woven-bamboo sun/rain awning (`川西竹篾乌篷`)
      const awningGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.45, 12, 1, true, -Math.PI * 0.48, Math.PI * 0.96);
      awningGeo.rotateZ(Math.PI * 0.5);
      awningGeo.rotateY(Math.PI * 0.5);
      const awning = new THREE.Mesh(awningGeo, materials.bambooGabion);
      awning.material.side = THREE.DoubleSide;
      awning.position.set(0, 0.22, -0.25);
      rg.add(awning);
    }

    const creel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.42, 8), materials.bambooGabion);
    creel.position.set(-0.18, 0.28, -1.15);
    const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.020, 3.6, 6), materials.warmCedar);
    oar.rotation.x = Math.PI * 0.48;
    oar.rotation.z = 0.15;
    oar.position.set(0.36, 0.18, -0.2);
    rg.add(creel, oar);
    enableShadows(rg);
    return rg;
  };

  const raftSpecs = [
    { x: 9.8, z: 12.5, rotY: 0.12, phase: 0.0, awning: true },
    { x: 14.2, z: 59.8, rotY: 0.22, phase: 1.4, awning: true },
    { x: 15.8, z: 76.5, rotY: 0.28, phase: 2.7, awning: true },
    { x: 17.6, z: 86.2, rotY: 0.32, phase: 3.9, awning: false },
    { x: -19.2, z: 14.5, rotY: -0.15, phase: 5.1, awning: false },
  ];
  for (const rs of raftSpecs) {
    const raft = buildBambooRaft(rs.awning);
    raft.position.set(rs.x, WATER_Y + 0.03, rs.z);
    raft.rotation.y = rs.rotY;
    g.add(raft);
    animLists.rafts.push({ root: raft, baseY: WATER_Y + 0.03, baseX: rs.x, baseZ: rs.z, phase: rs.phase });
  }

  // 2. 12 Snow-White Minjiang Egrets (`白鹭展翼盘旋与栖石观澜`)
  const buildEgret = (inFlight = true) => {
    const eg = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 7), materials.egretWhite);
    torso.scale.set(0.75, 0.72, 1.88);
    eg.add(torso);

    const neckPts = inFlight
      ? [
          new THREE.Vector3(0, 0.04, 0.20),
          new THREE.Vector3(0, 0.16, 0.30),
          new THREE.Vector3(0, 0.14, 0.46),
        ]
      : [
          new THREE.Vector3(0, 0.08, 0.14),
          new THREE.Vector3(0, 0.34, 0.10),
          new THREE.Vector3(0, 0.54, 0.22),
        ];
    eg.add(new THREE.Mesh(createTaperedLimbGeometry(THREE, neckPts, 0.045, 0.028, 7, 6), materials.egretWhite));

    const headPos = neckPts[2];
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 6), materials.egretWhite);
    head.position.copy(headPos);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.21, 6), materials.egretBeakGold);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(headPos.x, headPos.y - 0.01, headPos.z + 0.12);
    eg.add(head, beak);

    if (inFlight) {
      const wingGeo = createCurvedSprayCardGeometry(THREE, 0.82, 0.36, 0.09);
      wingGeo.rotateX(Math.PI * 0.5);
      const wingLeftPivot = new THREE.Group();
      const wingRightPivot = new THREE.Group();
      const wl = new THREE.Mesh(wingGeo, materials.egretWhite);
      wl.material.side = THREE.DoubleSide;
      wl.position.set(-0.38, 0, 0);
      wl.rotation.z = 0.12;
      const wr = new THREE.Mesh(wingGeo, materials.egretWhite);
      wr.position.set(0.38, 0, 0);
      wr.rotation.z = -0.12;
      wingLeftPivot.add(wl);
      wingRightPivot.add(wr);
      eg.add(wingLeftPivot, wingRightPivot);
      eg.userData.wings = { left: wingLeftPivot, right: wingRightPivot };
    } else {
      for (const sx of [-0.045, 0.045]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.008, 0.44, 5), materials.darkTimber);
        leg.position.set(sx, -0.24, 0);
        eg.add(leg);
      }
    }
    return eg;
  };

  for (let i = 0; i < 5; i++) {
    const eg = buildEgret(true);
    eg.scale.setScalar(1.25);
    g.add(eg);
    animLists.flyingEgrets.push({
      root: eg,
      wingLeft: eg.userData.wings.left,
      wingRight: eg.userData.wings.right,
      cx: -2.0 + i * 2.4,
      cz: 6.0 + i * 9.5,
      rx: 15.0 + i * 2.8,
      rz: 20.0 + i * 3.2,
      baseY: 7.4 + i * 1.2,
      speed: 0.25 + i * 0.03,
      phase: i * 1.26,
    });
  }

  const perchCoords = [
    [-5.8, -16.8],
    [1.6, -8.5],
    [-4.8, 25.0],
    [-10.2, 34.0],
    [5.8, 37.5],
    [6.6, 58.8],
    [21.6, 60.2],
  ];
  perchCoords.forEach(([px, pz], idx) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), materials.wetRiverBoulder);
    rock.scale.set(1.3, 0.68, 1.1);
    rock.position.set(px, WATER_Y + 0.12, pz);
    const eg = buildEgret(false);
    eg.position.set(px, WATER_Y + 0.68, pz);
    eg.rotation.y = idx * 1.25;
    g.add(rock, eg);
  });

  // 3. Two Multi-Tier Yulei Cliff Waterfalls with Sculpted Sandstone Ledges & Misty Plunge Pools (`玉垒翠崖双叠飞瀑`)
  for (const [wx, wy, wz, wh, rotY, seed] of [
    [17.8, 4.2, -5.5, 9.4, -Math.PI * 0.48, 1.5],
    [17.0, 3.9, 35.8, 8.6, -Math.PI * 0.52, 3.8],
  ]) {
    const cragL = createSculptedSandstoneCliffMass(THREE, materials, { rx: 1.2, height: wh * 0.85, rz: 1.3, flatTop: false, seed });
    cragL.position.set(wx + 0.6, WATER_Y - 0.5, wz - 1.25);
    const cragR = createSculptedSandstoneCliffMass(THREE, materials, { rx: 1.2, height: wh * 0.85, rz: 1.3, flatTop: false, seed: seed + 1.2 });
    cragR.position.set(wx + 0.6, WATER_Y - 0.5, wz + 1.25);
    g.add(cragL, cragR);

    const wf = new THREE.Mesh(new THREE.PlaneGeometry(1.92, wh, 6, 10), materials.waterfallSheet);
    wf.position.set(wx, wy, wz);
    wf.rotation.y = rotY;
    wf.rotation.x = -0.16;
    wf.userData.noShadow = true;
    g.add(wf);
    animLists.waterfallSheets.push({ mesh: wf, axis: 'y', speed: 0.75 });

    const splash = new THREE.Mesh(new THREE.CircleGeometry(1.85, 16), materials.rapidFoam);
    splash.rotation.x = -Math.PI * 0.5;
    splash.position.set(wx - 0.85, WATER_Y + 0.04, wz);
    splash.userData.noShadow = true;
    g.add(splash);
  }

  // 4. Drifting Canyon Cloud-Mist Ribbons (`青城玉垒山岚轻雾`)
  for (const [mx, my, mz, mw, mh, rotY] of [
    [-8.0, 14.5, -48.0, 58, 9.5, 0.08],
    [38.0, 18.0, 20.0, 50, 8.8, -Math.PI * 0.45],
    [-38.0, 12.5, -18.0, 44, 7.8, 0.35],
    [28.0, 14.0, -34.0, 42, 7.5, -0.35],
  ]) {
    const mist = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), materials.mountainMist);
    mist.position.set(mx, my, mz);
    mist.rotation.y = rotY;
    mist.userData.noShadow = true;
    g.add(mist);
  }

  // 5. Exact 16 Riverside & Temple-Path Stone-Base Palace Lantern Posts (8 + 6 + 14 + 24 + 16 = Exact 68 Lanterns!)
  const extraLanternPosts = [
    [17.2, -10.5],
    [17.2, 5.8],
    [17.2, 13.6],
    [17.2, 21.4],
    [17.2, 29.2],
    [17.2, 36.8],
    [-33.8, -5.2],
    [-33.8, 1.2],
    [-6.2, 5.5],
    [-5.8, 14.5],
    [1.1, 5.5],
    [0.8, 14.5],
    [5.8, 62.5],
    [22.4, 62.5],
    [-1.4, 44.2],
    [1.8, 44.2],
  ];
  extraLanternPosts.forEach(([gx, lz], i) => {
    const gy = dujiangyanHeightAt(gx, lz);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.36), materials.carvedGranite);
    ped.position.set(gx, gy + 0.16, lz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 2.38, 8), materials.darkTimber);
    post.position.set(gx, gy + 1.28, lz);
    const dir = gx > 8 ? -1 : 1;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.08), materials.darkTimber);
    arm.position.set(gx + dir * 0.24, gy + 2.42, lz);
    const lan = createHangingLantern(THREE, materials, i * 0.77);
    lan.position.set(gx + dir * 0.46, gy + 2.40, lz);
    g.add(ped, post, arm, lan);
    animLists.lanternPivots.push(lan);
  });

  return g;
}
