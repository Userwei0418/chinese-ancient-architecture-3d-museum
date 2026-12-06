/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺`)
 * 7-Stage Progressive Architectural Builders (100% Procedural Geometry + Shared Botanical Asset Kit)
 */

import {
  createSharedBroadleafTree,
  createSharedWeepingWillow,
  createSharedBambooGrove,
} from '../shared_assets/botanical_kit.js';

import {
  enableShadows,
  createBatteredSquareFrustumGeometry,
  createSlopedStaircase,
  createTangHall,
  createPagodaStory,
  createPagodaRoofAndFinial,
  createTangStoneBalustrade,
  createImperialSteleShrine,
  createQujiangArchBridge,
  createTangTempleBellAssembly,
  createTangCeremonialDrumAssembly,
  createTangBronzeCenser,
  createTangStoneLampPillar,
  createXuanzangBronzeMonument,
  createTangLantern,
  createWildGooseFlock,
} from './dayan_craft.js';

export const GROUND_Y = 0.0;
export const PLINTH_H = 4.2;
export const WATER_Y = -0.32;

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Exact Guanzhong Plain & Distant Qinling Foothills Elevation Field (`关中平原与终南远岫高程`)
 * Keeps the entire Da Ci'en Temple Precinct (`|X| <= 75, |Z| <= 95`) completely flat at `Y = 0`.
 */
export function dayanHeightAt(x, z) {
  const inPrecinct = Math.abs(x) < 76 && Math.abs(z) < 96;
  if (inPrecinct) return 0.0;

  const dist = Math.hypot(x, z);
  const plainBlend = smoothstep(82, 130, dist);
  let y =
    plainBlend *
    (Math.sin(x * 0.018) * 1.15 + Math.cos(z * 0.022) * 0.95 + Math.sin((x + z) * 0.012) * 0.8);

  // Majestic Distant Qinling Mountains (`终南山远黛`) rising along the far southern horizon (`Z > 155`)
  if (z > 140) {
    const qBlend = smoothstep(140, 235, z);
    const ridge1 = Math.abs(Math.sin(x * 0.014 + 0.6)) * 34 + Math.cos(x * 0.032 - 0.8) * 12;
    const ridge2 = Math.sin(x * 0.008 + z * 0.011) * 18 + 26;
    y += qBlend * (ridge1 + ridge2);
  }

  return Math.max(0.0, y);
}

/**
 * Stage 1: Guanzhong Site, Distant Qinling Silhouette, Chang'an Courtyard Paving,
 * Qujiang Reflecting Lotus Pool & Triple-Arch Stone Bridge, Stone Tree Curbs & Shared Botanical Kit
 */
export function buildGuanzhongSiteAndTrees(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_guanzhong_site';
  const swayTargets = [];

  // 1. Expansive Guanzhong Plain & Southern Qinling Foothills Terrain (`520m x 520m`)
  const terrainGeo = new THREE.PlaneGeometry(520, 520, 128, 128);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colEarth = new THREE.Color(0x6e6453);
  const colGrass = new THREE.Color(0x4f6343);
  const colLoess = new THREE.Color(0x88765c);
  const colQinling = new THREE.Color(0x4b5c62);
  const colQinlingMist = new THREE.Color(0x7c8f99);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = dayanHeightAt(vx, vz);
    pos.setY(i, vy);

    if (vy > 14) {
      tmp.copy(colQinling).lerp(colQinlingMist, smoothstep(14, 58, vy));
    } else if (Math.abs(vx) < 76 && Math.abs(vz) < 96) {
      tmp.copy(colEarth);
    } else {
      const grassMix = smoothstep(0.2, 0.8, Math.sin(vx * 0.035) * Math.cos(vz * 0.035) * 0.5 + 0.5);
      tmp.copy(colGrass).lerp(colLoess, grassMix * 0.52);
    }
    const shade = 0.90 + 0.14 * Math.sin(vx * 0.04 + vz * 0.03);
    colors[i * 3] = tmp.r * shade;
    colors[i * 3 + 1] = tmp.g * shade;
    colors[i * 3 + 2] = tmp.b * shade;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.guanzhongTerrain);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Chang'an Da Ci'en Temple Bluestone Precinct Plaza (`晋昌坊大慈恩寺青石中轴广场`)
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(108, 0.16, 154), materials.courtyardPaving);
  plaza.position.set(0, -0.02, 8);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Raised Imperial Axial Processional Walkway (`中轴青石御道`) with flanking stone curb borders (`牙石`)
  const axisWalk = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.12, 146), materials.bluestone);
  axisWalk.position.set(0, 0.06, 8);
  axisWalk.receiveShadow = true;
  group.add(axisWalk);
  for (const sx of [-4.86, 4.86]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 146), materials.bluestoneDark);
    curb.position.set(sx, 0.09, 8);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // 3. Southern Qujiang Reflecting Lotus Canal (`曲江引水池`, framing the South Forecourt at `Z = +79`)
  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(84, 0.28, 12.6), materials.bluestoneDark);
  poolBasin.position.set(0, -0.20, 79);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(80.6, 10.6), materials.qujiangWater);
  poolWater.rotation.x = -Math.PI * 0.5;
  poolWater.position.set(0, 0.08, 79);
  group.add(poolBasin, poolWater);

  // Stepped Bluestone Canal Coping Banks (`青石驳岸`)
  for (const sz of [73.4, 84.6]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(84.2, 0.34, 0.85), materials.bluestone);
    bank.position.set(0, 0.14, sz);
    bank.receiveShadow = true;
    group.add(bank);
  }
  for (const sx of [-41.8, 41.8]) {
    const endBank = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.34, 12.2), materials.bluestone);
    endBank.position.set(sx, 0.14, 79);
    endBank.receiveShadow = true;
    group.add(endBank);
  }

  // Floating Qujiang Lotus Leaves & Tang Pink Lotus Blossoms (`曲江荷叶莲花`, InstancedMesh)
  const padMats = [];
  const flowerMats = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 68; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lx = side * (7.2 + hash2(i, 3.7) * 31.0);
    const lz = 74.6 + hash2(i, 9.1) * 8.8;
    const sc = 0.42 + hash2(i, 14.3) * 0.48;
    dummy.position.set(lx, 0.105, lz);
    dummy.rotation.set(-Math.PI * 0.5, 0, hash2(i, 5.2) * Math.PI * 2);
    dummy.scale.set(sc, sc, 1);
    dummy.updateMatrix();
    padMats.push(dummy.matrix.clone());

    if (hash2(i, 22.1) > 0.62) {
      dummy.position.set(lx + 0.12, 0.24, lz - 0.08);
      dummy.rotation.set(0, hash2(i, 7.8) * Math.PI * 2, 0);
      dummy.scale.setScalar(0.55 + hash2(i, 11.4) * 0.45);
      dummy.updateMatrix();
      flowerMats.push(dummy.matrix.clone());
    }
  }
  const padGeo = new THREE.CircleGeometry(0.55, 10, 0.15, Math.PI * 1.85);
  const padInst = new THREE.InstancedMesh(padGeo, materials.lotusLeaf, padMats.length);
  padMats.forEach((m, i) => padInst.setMatrixAt(i, m));
  padInst.instanceMatrix.needsUpdate = true;
  padInst.computeBoundingSphere();
  group.add(padInst);

  if (flowerMats.length) {
    const flGeo = new THREE.ConeGeometry(0.18, 0.28, 7);
    flGeo.rotateX(Math.PI);
    const flInst = new THREE.InstancedMesh(flGeo, materials.lotusFlower, flowerMats.length);
    flowerMats.forEach((m, i) => flInst.setMatrixAt(i, m));
    flInst.instanceMatrix.needsUpdate = true;
    flInst.computeBoundingSphere();
    group.add(flInst);
  }

  // True Triple-Arch Tang Bluestone Bridge across the Qujiang Canal (`曲江三孔青石拱桥`)
  const bridge = createQujiangArchBridge(THREE, materials, { width: 10.6, length: 14.4 });
  bridge.position.set(0, 0.04, 79);
  group.add(bridge);

  // 4. Shared Procedural Botanical Kit (`shared_assets/botanical_kit.js`) + Carved Bluestone Tree Curbs (`青石树池`)
  const scholarTreeCoords = [
    [-25.5, 16.5, 1.18],
    [25.5, 16.5, 1.22],
    [-26.5, -18.5, 1.26],
    [26.5, -18.5, 1.15],
    [-44.0, 26.0, 1.32],
    [44.0, 26.0, 1.28],
    [-42.0, -24.0, 1.24],
    [42.0, -24.0, 1.30],
    [-24.0, 62.0, 1.18],
    [24.0, 62.0, 1.20],
  ];
  const curbRingGeo = new THREE.CylinderGeometry(2.15, 2.30, 0.42, 8);
  const soilGeo = new THREE.CylinderGeometry(1.88, 1.88, 0.44, 8);
  scholarTreeCoords.forEach(([tx, tz, sc], idx) => {
    const curb = new THREE.Mesh(curbRingGeo, materials.bluestone);
    curb.position.set(tx, 0.21, tz);
    curb.receiveShadow = true;
    curb.castShadow = true;
    const soil = new THREE.Mesh(soilGeo, materials.bluestoneDark);
    soil.position.set(tx, 0.22, tz);
    group.add(curb, soil);

    const tree = createSharedBroadleafTree(THREE, materials, {
      scale: sc,
      seed: idx * 1.43 + 0.7,
    });
    tree.group.position.set(tx, 0.28, tz);
    group.add(tree.group);
    swayTargets.push(...tree.swayTargets);
  });

  // Qujiang Waterside Weeping Willows (`曲江翠柳`)
  const willowCoords = [
    [-33.0, 72.5, 1.48, 0.25, 0.78],
    [-16.5, 72.6, 1.36, -0.18, 0.82],
    [16.5, 72.6, 1.40, 0.18, 0.82],
    [33.0, 72.5, 1.52, -0.25, 0.78],
    [-39.5, 85.4, 1.38, 0.22, -0.75],
    [39.5, 85.4, 1.42, -0.22, -0.75],
  ];
  willowCoords.forEach(([wx, wz, sc, lx, lz], idx) => {
    const w = createSharedWeepingWillow(THREE, materials, {
      scale: sc,
      leanX: lx,
      leanZ: lz,
      seed: idx * 1.91 + 0.4,
    });
    w.group.position.set(wx, 0.04, wz);
    group.add(w.group);
    swayTargets.push(...w.swayTargets);
  });

  // Monastery Bamboo Groves (`慈恩修竹`) flanking the quiet north Sanzang Courtyard
  const bambooCoords = [
    [-27.5, -31.0, 12, 6.2],
    [27.5, -31.0, 12, 6.4],
    [-28.5, -45.5, 10, 5.8],
    [28.5, -45.5, 10, 6.0],
    [-38.5, 4.0, 9, 5.4],
    [38.5, 4.0, 9, 5.4],
  ];
  bambooCoords.forEach(([bx, bz, count, h], idx) => {
    const grove = createSharedBambooGrove(THREE, materials, {
      culmCount: count,
      height: h,
      radius: 2.1,
      seed: idx * 2.13 + 1.1,
    });
    grove.group.position.set(bx, 0.04, bz);
    group.add(grove.group);
    swayTargets.push(...grove.swayTargets);
  });

  return { group, swayTargets };
}

/**
 * Stage 2: Monumental 4.2m Square Brick Plinth (`方形大砖台 + 须弥座压顶 + 排水螭首`),
 * Four Sloped Axial Stone Staircases (`四面青石大踏道` with South `丹陛石`),
 * Tang Perimeter Balustrades & Sculpted Twin Imperial `大唐三藏圣教序` Stele Shrines
 */
export function buildPagodaPlinthAndSteles(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_plinth_and_steles';

  // 1. Monumental Battered Square Brick Terrace (`47.6 m -> 45.6 m`, height `4.2 m`)
  const plinthGeo = createBatteredSquareFrustumGeometry(THREE, 47.6, 45.6, PLINTH_H, 0.16);
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.plinthBrick);
  group.add(plinthMesh);

  // Multi-tier Bluestone `须弥座` Base Apron (`圭脚`), Mid-Band & Stepped Coping Cornice (`台基青石压顶`)
  const baseApron = new THREE.Mesh(new THREE.BoxGeometry(49.2, 0.34, 49.2), materials.bluestoneDark);
  baseApron.position.y = 0.17;
  const baseBevel = new THREE.Mesh(new THREE.BoxGeometry(48.3, 0.28, 48.3), materials.bluestone);
  baseBevel.position.y = 0.48;
  const topFrieze = new THREE.Mesh(new THREE.BoxGeometry(46.0, 0.26, 46.0), materials.bluestoneDark);
  topFrieze.position.y = PLINTH_H - 0.30;
  const topCoping = new THREE.Mesh(new THREE.BoxGeometry(46.7, 0.26, 46.7), materials.bluestone);
  topCoping.position.y = PLINTH_H - 0.05;
  group.add(baseApron, baseBevel, topFrieze, topCoping);

  // Rhythmic Brick Retaining Pilasters (`砖台壁柱`) + Carved Bluestone Drainage Gargoyle Spouts (`排水石螭首`)
  const dummy = new THREE.Object3D();
  const buttressMats = [];
  const spoutMats = [];
  const plinthTilt = Math.atan(1.0 / PLINTH_H);

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    for (let k = -4; k <= 4; k++) {
      if (Math.abs(k) <= 1) continue; // clear of central staircase
      const lx = k * 4.8;
      const lz = 23.3;
      const wx = lx * cosR + lz * sinR;
      const wz = -lx * sinR + lz * cosR;
      dummy.position.set(wx, PLINTH_H * 0.5, wz);
      dummy.rotation.set(0, rotY, 0);
      dummy.rotateX(-plinthTilt);
      dummy.scale.set(0.54, PLINTH_H - 0.85, 0.34);
      dummy.updateMatrix();
      buttressMats.push(dummy.matrix.clone());

      // Stone drainage gargoyle spout near top cornice
      const slz = 23.58;
      dummy.position.set(lx * cosR + slz * sinR, PLINTH_H - 0.22, -lx * sinR + slz * cosR);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(0.24, 0.20, 0.82);
      dummy.updateMatrix();
      spoutMats.push(dummy.matrix.clone());
    }
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const buttInst = new THREE.InstancedMesh(unitBox, materials.pagodaBrickTrim, buttressMats.length);
  buttressMats.forEach((m, i) => buttInst.setMatrixAt(i, m));
  buttInst.instanceMatrix.needsUpdate = true;
  buttInst.computeBoundingSphere();

  const spoutInst = new THREE.InstancedMesh(unitBox, materials.bluestone, spoutMats.length);
  spoutMats.forEach((m, i) => spoutInst.setMatrixAt(i, m));
  spoutInst.instanceMatrix.needsUpdate = true;
  spoutInst.computeBoundingSphere();
  group.add(buttInst, spoutInst);

  // Two-Tier Inner Pagoda Footing Pad (`塔身双层青石承台`)
  const innerPad1 = new THREE.Mesh(new THREE.BoxGeometry(29.8, 0.22, 29.8), materials.bluestoneDark);
  innerPad1.position.y = PLINTH_H + 0.10;
  const innerPad2 = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.24, 28.2), materials.bluestone);
  innerPad2.position.y = PLINTH_H + 0.26;
  group.add(innerPad1, innerPad2);

  // 2. Four True Sloped Axial Stone Staircases (`四面青石大踏道 + 南面丹陛石`) ascending from `Y = 0` to `Y = 4.2 m`
  const stairW = 7.4;
  const stairRun = 8.2;
  for (let side = 0; side < 4; side++) {
    const sg = createSlopedStaircase(THREE, materials, {
      width: stairW,
      height: PLINTH_H + 0.08,
      run: stairRun,
      steps: 18,
      hasDanbi: side === 0, // Imperial Tang relief ramp on South axial staircase
      hasRail: true,
    });
    const wrap = new THREE.Group();
    wrap.rotation.y = side * Math.PI * 0.5;
    sg.position.set(0, 0, 22.85);
    wrap.add(sg);
    group.add(wrap);
  }

  // 3. Tang Stone Perimeter Balustrades around the 45.6m Terrace Top (`砖台四周莲瓣望柱勾栏`)
  const edge = 22.55;
  const gap = stairW * 0.5 + 0.68;
  for (const sz of [-1, 1]) {
    group.add(
      createTangStoneBalustrade(THREE, materials, { startX: -edge, startZ: sz * edge, endX: -gap, endZ: sz * edge, y: PLINTH_H + 0.08 }),
      createTangStoneBalustrade(THREE, materials, { startX: gap, startZ: sz * edge, endX: edge, endZ: sz * edge, y: PLINTH_H + 0.08 })
    );
  }
  for (const sx of [-1, 1]) {
    group.add(
      createTangStoneBalustrade(THREE, materials, { startX: sx * edge, startZ: -edge, endX: sx * edge, endZ: -gap, y: PLINTH_H + 0.08 }),
      createTangStoneBalustrade(THREE, materials, { startX: sx * edge, startZ: gap, endX: sx * edge, endZ: edge, y: PLINTH_H + 0.08 })
    );
  }

  // 4. Sculpted Twin Imperial Stele Pavilion Shrines (`大唐三藏圣教序 / 序记` 褚遂良双碑亭龛)
  for (const side of [-1, 1]) {
    const shrine = createImperialSteleShrine(
      THREE,
      materials,
      side > 0 ? materials.steleOrderEast : materials.steleOrderWest
    );
    shrine.position.set(side * 6.9, PLINTH_H + 0.34, 13.75);
    group.add(shrine);
  }

  enableShadows(group);
  return { group };
}

/**
 * Exact Historical 7-Story Tapered Proportions & Authentic 9-9-7-7-5-5-5 Bay Progression (Total 64.52 m)
 */
const PAGODA_STORIES = [
  // Lower 3 stories (Stage 3): Y = 4.20 -> 32.50 m
  { storyNum: 1, baseY: 4.20, widthBottom: 25.50, widthTop: 23.40, height: 11.40, bays: 9, hasCarvedLintels: true },
  { storyNum: 2, baseY: 15.60, widthBottom: 22.80, widthTop: 21.10, height: 8.80, bays: 9, hasCarvedLintels: false },
  { storyNum: 3, baseY: 24.40, widthBottom: 20.50, widthTop: 19.00, height: 8.10, bays: 7, hasCarvedLintels: false },
  // Upper 4 stories (Stage 4): Y = 32.50 -> 55.20 m
  { storyNum: 4, baseY: 32.50, widthBottom: 18.40, widthTop: 17.05, height: 6.50, bays: 7, hasCarvedLintels: false },
  { storyNum: 5, baseY: 39.00, widthBottom: 16.50, widthTop: 15.25, height: 5.90, bays: 5, hasCarvedLintels: false },
  { storyNum: 6, baseY: 44.90, widthBottom: 14.70, widthTop: 13.60, height: 5.30, bays: 5, hasCarvedLintels: false },
  { storyNum: 7, baseY: 50.20, widthBottom: 13.05, widthTop: 12.10, height: 5.00, bays: 5, hasCarvedLintels: false },
];

/**
 * Stage 3: Pagoda Lower 3 Stories (`一至三层砖砌仿木塔身`, `Y = 4.2 m -> 32.5 m`)
 */
export function buildPagodaLowerStories(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_pagoda_lower';
  const windBells = [];

  for (let i = 0; i < 3; i++) {
    const res = createPagodaStory(THREE, materials, PAGODA_STORIES[i]);
    group.add(res.group);
    windBells.push(...res.windBells);
  }
  return { group, windBells };
}

/**
 * Stage 4: Pagoda Upper 4 Stories (`四至七层`), Concave 4-Slope Pyramid Roof & Masterwork Finial (`Y = 32.5 m -> 64.52 m`)
 */
export function buildPagodaUpperStoriesAndFinial(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_pagoda_upper_and_finial';
  const windBells = [];

  for (let i = 3; i < 7; i++) {
    const res = createPagodaStory(THREE, materials, PAGODA_STORIES[i]);
    group.add(res.group);
    windBells.push(...res.windBells);
  }

  const roofAndFinial = createPagodaRoofAndFinial(THREE, materials, {
    baseY: 55.20,
    width: 14.95,
  });
  group.add(roofAndFinial);

  return { group, windBells };
}

/**
 * Stage 5: South-Axis Great Mercy Hall (`大雄宝殿`), Bell Tower (`雁塔晨钟`),
 * Drum Tower (`慈恩暮鼓`) & Da Ci'en Main Gatehouse (`大慈恩寺山门`)
 */
export function buildSouthHallAndBellDrumTowers(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_south_hall_bell_drum';

  // 1. Great Mercy Hall (`大雄宝殿`, double-eave High-Tang Wudian hall at `Z = +36.5`)
  const daxiongHall = createTangHall(THREE, materials, {
    spanX: 25.0,
    spanZ: 13.5,
    baysX: 5,
    baysZ: 3,
    colH: 5.5,
    platformH: 1.75,
    isDoubleEave: true,
    plaqueMat: materials.plaqueDaxiong,
    hasFrontStairs: true,
    hasBackStairs: true,
    hasDanbi: true,
    hasBalustrade: true,
  });
  daxiongHall.position.set(0, 0, 36.5);
  group.add(daxiongHall);

  // 2. West Bell Tower (`钟楼 · 雁塔晨钟`, `X = -26.5, Z = +39.5`)
  const bellTower = createTangHall(THREE, materials, {
    spanX: 8.6,
    spanZ: 8.6,
    baysX: 3,
    baysZ: 3,
    colH: 4.3,
    platformH: 2.2,
    isDoubleEave: true,
    plaqueMat: materials.plaqueBell,
    hasFrontStairs: false,
    hasBalustrade: true,
    openGround: true,
  });
  bellTower.position.set(-26.5, 0, 39.5);
  const bellAssembly = createTangTempleBellAssembly(THREE, materials);
  bellAssembly.position.set(-26.5, 2.36, 39.5);
  group.add(bellTower, bellAssembly);

  // 3. East Drum Tower (`鼓楼 · 慈恩暮鼓`, `X = +26.5, Z = +39.5`)
  const drumTower = createTangHall(THREE, materials, {
    spanX: 8.6,
    spanZ: 8.6,
    baysX: 3,
    baysZ: 3,
    colH: 4.3,
    platformH: 2.2,
    isDoubleEave: true,
    plaqueMat: materials.plaqueDrum,
    hasFrontStairs: false,
    hasBalustrade: true,
    openGround: true,
  });
  drumTower.position.set(26.5, 0, 39.5);
  const drumAssembly = createTangCeremonialDrumAssembly(THREE, materials);
  drumAssembly.position.set(26.5, 2.36, 39.5);
  group.add(drumTower, drumAssembly);

  // 4. Da Ci'en Temple South Gatehouse (`大慈恩寺山门`, `Z = +57.5`)
  const gateHall = createTangHall(THREE, materials, {
    spanX: 16.4,
    spanZ: 7.4,
    baysX: 3,
    baysZ: 2,
    colH: 4.4,
    platformH: 0.95,
    isDoubleEave: false,
    plaqueMat: materials.plaqueCien,
    hasFrontStairs: true,
    hasBackStairs: true,
    openGround: true,
  });
  gateHall.position.set(0, 0, 57.5);
  group.add(gateHall);

  enableShadows(group);
  return { group };
}

/**
 * Stage 6: Xuanzang Sanzang Courtyard (`大遍觉堂`), East & West `雁塔题名` Cloister Corridors
 * & Pitched-Tile Vermilion-Ochre Monastery Perimeter Walls (`红墙青瓦`)
 */
export function buildSanzangCourtAndCloisters(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_sanzang_and_cloisters';

  // 1. North Axis Xuanzang Sanzang Hall (`玄奘三藏院 · 大遍觉堂`, `Z = -40.5`)
  const sanzangHall = createTangHall(THREE, materials, {
    spanX: 23.0,
    spanZ: 12.2,
    baysX: 5,
    baysZ: 3,
    colH: 5.0,
    platformH: 1.5,
    isDoubleEave: false,
    plaqueMat: materials.plaqueSanzang,
    hasFrontStairs: true,
    hasBackStairs: false,
    hasDanbi: true,
    hasBalustrade: true,
  });
  sanzangHall.position.set(0, 0, -40.5);
  group.add(sanzangHall);

  // 2. East & West Tang Cloister Corridors (`东西雁塔题名碑廊`, `X = ±33.5`, `Z = -26 -> +26`)
  const corrLen = 52.0;
  const corrW = 4.8;
  const corrH = 3.7;
  const colGeo = new THREE.CylinderGeometry(0.16, 0.19, corrH, 10);
  const baseGeo = new THREE.CylinderGeometry(0.26, 0.32, 0.20, 10);
  const colMats = [];
  const baseMats = [];
  const steleMats = [];
  const stelePedMats = [];
  const steleCrownMats = [];
  const ribMats = [];
  const wadangMats = [];
  const dummy = new THREE.Object3D();

  for (const side of [-1, 1]) {
    const cx = side * 33.5;

    // Stepped bluestone platform + stone base curb + vermilion-ochre monastery wall (`红墙`)
    const base = new THREE.Mesh(new THREE.BoxGeometry(corrW + 0.8, 0.56, corrLen + 1.0), materials.bluestone);
    base.position.set(cx, 0.28, 0);
    const wallDado = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, corrLen), materials.bluestoneDark);
    wallDado.position.set(cx + side * (corrW * 0.5 - 0.15), 0.56 + 0.325, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.56, corrH + 0.2, corrLen), materials.monasteryWallOchre);
    backWall.position.set(cx + side * (corrW * 0.5 - 0.15), 0.56 + corrH * 0.5, 0);
    // Horizontal crimson architrave beam (`廊檐额枋`) & timber `美人靠` low railing
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, corrLen + 0.4), materials.tangCrimson);
    lintel.position.set(cx - side * (corrW * 0.5 - 0.35), 0.56 + corrH - 0.12, 0);
    const benchRail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, corrLen - 0.8), materials.tangTimberDark);
    benchRail.position.set(cx - side * (corrW * 0.5 - 0.35), 0.56 + 0.62, 0);
    group.add(base, wallDado, backWall, lintel, benchRail);

    // Pitched Tang grey-tile corridor roof (`两坡青瓦廊顶`) with ridge cap & gable end walls
    const roofW = corrW + 2.1;
    const roofSlopeW = roofW * 0.56;
    const roofY = 0.56 + corrH + 0.68;
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeW, 0.22, corrLen + 1.8), materials.tangTile);
    roofL.position.set(cx - roofW * 0.24, roofY, 0);
    roofL.rotation.z = 0.34;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeW, 0.22, corrLen + 1.8), materials.tangTile);
    roofR.position.set(cx + roofW * 0.24, roofY, 0);
    roofR.rotation.z = -0.34;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, corrLen + 2.0), materials.tangRidgeGrey);
    ridge.position.set(cx, 0.56 + corrH + 1.28, 0);
    group.add(roofL, roofR, ridge);

    // End gable cap beams (`山墙封顶`)
    for (const endZ of [-corrLen * 0.5 - 0.85, corrLen * 0.5 + 0.85]) {
      const capL = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeW + 0.14, 0.30, 0.24), materials.tangRidgeGrey);
      capL.position.set(cx - roofW * 0.24, roofY + 0.06, endZ);
      capL.rotation.z = 0.34;
      const capR = new THREE.Mesh(new THREE.BoxGeometry(roofSlopeW + 0.14, 0.30, 0.24), materials.tangRidgeGrey);
      capR.position.set(cx + roofW * 0.24, roofY + 0.06, endZ);
      capR.rotation.z = -0.34;
      group.add(capL, capR);
    }

    // 3D Corridor Roof Tile Ribs & Inner Courtyard `莲花瓦当` Discs
    const ribCount = 58;
    for (let r = 0; r <= ribCount; r++) {
      const rz = -corrLen * 0.5 - 0.7 + (r / ribCount) * (corrLen + 1.4);
      for (const sDir of [-1, 1]) {
        dummy.position.set(cx + sDir * roofW * 0.24, roofY + 0.13, rz);
        dummy.rotation.set(0, Math.PI * 0.5, -sDir * 0.34);
        dummy.scale.set(1, 1, roofSlopeW);
        dummy.updateMatrix();
        ribMats.push(dummy.matrix.clone());
      }
      // Inner courtyard-facing `瓦当` eave disc
      const innerSign = -side;
      dummy.position.set(cx + innerSign * (roofW * 0.51), roofY - 0.56, rz);
      dummy.rotation.set(0, innerSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());
    }

    // Batched corridor crimson columns, stone bases & `雁塔题名碑` Tang Jinshi Steles
    const bays = 12;
    for (let i = 0; i <= bays; i++) {
      const z = -corrLen * 0.5 + (i / bays) * corrLen;
      const colX = cx - side * (corrW * 0.5 - 0.35);
      dummy.position.set(colX, 0.56 + corrH * 0.5, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      colMats.push(dummy.matrix.clone());

      dummy.position.set(colX, 0.56 + 0.10, z);
      dummy.updateMatrix();
      baseMats.push(dummy.matrix.clone());

      // Engraved Tang `雁塔题名碑` with carved stone base & semicircular crown in alternate bays
      if (i < bays && i % 2 === 1) {
        const sx = cx + side * 0.78;
        const sz = z + (corrLen / bays) * 0.5;
        const sRot = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;

        dummy.position.set(sx, 0.56 + 0.20, sz);
        dummy.rotation.set(0, sRot, 0);
        dummy.scale.set(1.25, 0.40, 0.56);
        dummy.updateMatrix();
        stelePedMats.push(dummy.matrix.clone());

        dummy.position.set(sx, 0.56 + 1.45, sz);
        dummy.rotation.set(0, sRot, 0);
        dummy.scale.set(1.0, 1.0, 1.0);
        dummy.updateMatrix();
        steleMats.push(dummy.matrix.clone());

        dummy.position.set(sx, 0.56 + 2.58, sz);
        dummy.rotation.set(Math.PI * 0.5, 0, sRot);
        dummy.scale.set(0.52, 0.28, 0.52);
        dummy.updateMatrix();
        steleCrownMats.push(dummy.matrix.clone());
      }
    }
  }

  const colInst = new THREE.InstancedMesh(colGeo, materials.tangCrimson, colMats.length);
  colMats.forEach((m, i) => colInst.setMatrixAt(i, m));
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();

  const baseInst = new THREE.InstancedMesh(baseGeo, materials.bluestone, baseMats.length);
  baseMats.forEach((m, i) => baseInst.setMatrixAt(i, m));
  baseInst.instanceMatrix.needsUpdate = true;
  baseInst.computeBoundingSphere();

  const steleGeo = new THREE.BoxGeometry(1.06, 2.20, 0.22);
  const steleInst = new THREE.InstancedMesh(steleGeo, materials.steleOrderEast, steleMats.length);
  steleMats.forEach((m, i) => steleInst.setMatrixAt(i, m));
  steleInst.instanceMatrix.needsUpdate = true;
  steleInst.computeBoundingSphere();

  const pedInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), materials.bluestone, stelePedMats.length);
  stelePedMats.forEach((m, i) => pedInst.setMatrixAt(i, m));
  pedInst.instanceMatrix.needsUpdate = true;
  pedInst.computeBoundingSphere();

  const crownInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12), materials.bluestoneDark, steleCrownMats.length);
  steleCrownMats.forEach((m, i) => crownInst.setMatrixAt(i, m));
  crownInst.instanceMatrix.needsUpdate = true;
  crownInst.computeBoundingSphere();

  const cRibGeo = new THREE.CylinderGeometry(0.052, 0.052, 1.0, 5);
  cRibGeo.rotateX(Math.PI * 0.5);
  const cRibInst = new THREE.InstancedMesh(cRibGeo, materials.tangTileRib, ribMats.length);
  ribMats.forEach((m, i) => cRibInst.setMatrixAt(i, m));
  cRibInst.instanceMatrix.needsUpdate = true;
  cRibInst.computeBoundingSphere();

  const cWdGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.06, 8);
  cWdGeo.rotateX(Math.PI * 0.5);
  const cWdInst = new THREE.InstancedMesh(cWdGeo, materials.tangWadang, wadangMats.length);
  wadangMats.forEach((m, i) => cWdInst.setMatrixAt(i, m));
  cWdInst.instanceMatrix.needsUpdate = true;
  cWdInst.computeBoundingSphere();

  group.add(colInst, baseInst, steleInst, pedInst, crownInst, cRibInst, cWdInst);

  // 3. Vermilion-Ochre Monastery Enclosure Walls (`红墙青瓦两坡瓦顶院墙 + 青石勒脚 + 壁柱`)
  const addWallSeg = (x, z, w, d, h = 4.15) => {
    const isEastWest = w > d;
    // Bluestone lower wall plinth (`青石勒脚`)
    const dado = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.68, d + 0.16), materials.bluestoneDark);
    dado.position.set(x, 0.34, z);
    // Main vermilion-ochre monastery wall
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.monasteryWallOchre);
    wall.position.set(x, h * 0.5, z);
    // White lime under-eave frieze band (`白灰抹角`)
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.24, d + 0.08), materials.tangPlasterWall);
    frieze.position.set(x, h - 0.18, z);

    // True double-pitched Tang grey-tile wall coping (`两坡青瓦墙帽 + 正脊`)
    const capSpan = (isEastWest ? d : w) + 0.72;
    const capLen = (isEastWest ? w : d) + 0.24;
    const capGroup = new THREE.Group();
    capGroup.position.set(x, h + 0.20, z);
    if (!isEastWest) capGroup.rotation.y = Math.PI * 0.5;

    const slopeA = new THREE.Mesh(new THREE.BoxGeometry(capLen, 0.14, capSpan * 0.58), materials.tangTile);
    slopeA.position.set(0, 0.08, capSpan * 0.24);
    slopeA.rotation.x = 0.36;
    const slopeB = new THREE.Mesh(new THREE.BoxGeometry(capLen, 0.14, capSpan * 0.58), materials.tangTile);
    slopeB.position.set(0, 0.08, -capSpan * 0.24);
    slopeB.rotation.x = -0.36;
    const ridgeTop = new THREE.Mesh(new THREE.BoxGeometry(capLen + 0.1, 0.22, 0.22), materials.tangRidgeGrey);
    ridgeTop.position.set(0, 0.28, 0);
    capGroup.add(slopeA, slopeB, ridgeTop);

    // Rhythmic wall buttress pilasters (`壁柱`) every ~6.5m
    const len = isEastWest ? w : d;
    const piers = Math.max(2, Math.floor(len / 6.5));
    for (let i = 0; i <= piers; i++) {
      const t = -len * 0.5 + (i / piers) * len;
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(isEastWest ? 0.42 : w + 0.24, h - 0.1, isEastWest ? d + 0.24 : 0.42),
        materials.monasteryWallOchre
      );
      p.position.set(isEastWest ? x + t : x, h * 0.5, isEastWest ? z : z + t);
      group.add(p);
    }

    group.add(dado, wall, frieze, capGroup);
  };

  addWallSeg(0, -56, 73, 0.85);
  addWallSeg(-36.2, -41, 0.85, 31);
  addWallSeg(36.2, -41, 0.85, 31);
  addWallSeg(-36.2, 41.5, 0.85, 33);
  addWallSeg(36.2, 41.5, 0.85, 33);
  addWallSeg(-22.5, 57.5, 28, 0.85);
  addWallSeg(22.5, 57.5, 28, 0.85);

  enableShadows(group);
  return { group };
}

/**
 * Stage 7: Sculpted Master Xuanzang Bronze Monument, Tripod Bronze Incense Censers,
 * Carved Hexagonal Stone Lamp Pillars, Hexagonal Tang Palace Lanterns, Mist Veils & Wild Geese
 */
export function buildTangAtmosphereProps(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_tang_atmosphere_props';

  const animatedLanterns = [];
  const smokeGroups = [];
  const mistPlanes = [];

  // 1. Sculpted Master Xuanzang Bronze Monument on the Southern Forecourt Axis (`玄奘法师立像`, `Z = +68`)
  const xuanzang = createXuanzangBronzeMonument(THREE, materials);
  xuanzang.position.set(0, 0.08, 68.0);
  group.add(xuanzang);

  // 2. Two Sculpted Tang Bronze Tripod Incense Censers (`兽足双耳青铜大香炉`)
  const censer1 = createTangBronzeCenser(THREE, materials);
  censer1.group.position.set(0, 0.08, 49.2);
  const censer2 = createTangBronzeCenser(THREE, materials);
  censer2.group.position.set(0, PLINTH_H + 0.08, 18.8);
  group.add(censer1.group, censer2.group);
  smokeGroups.push({ group: censer1.smokeGroup, phase: 0.0 }, { group: censer2.smokeGroup, phase: 2.1 });

  // 3. Four Carved Tang Hexagonal Stone Lamp Pillars (`盛唐六角镂空石灯幢`) framing the axial plaza
  for (const [lx, lz] of [
    [-7.8, 28.0],
    [7.8, 28.0],
    [-7.8, 50.5],
    [7.8, 50.5],
  ]) {
    const lamp = createTangStoneLampPillar(THREE, materials);
    lamp.position.set(lx, 0.08, lz);
    group.add(lamp);
  }

  // 4. Glowing Hexagonal Tang Crimson Palace Lanterns along Cloisters & Halls
  const lanternCoords = [];
  for (let i = 0; i < 6; i++) {
    const z = -20 + i * 8;
    lanternCoords.push([-31.4, 4.15, z], [31.4, 4.15, z]);
  }
  for (const x of [-9.5, -4.8, 4.8, 9.5]) {
    lanternCoords.push([x, 7.25, 43.4], [x, 7.25, 29.6], [x, 6.35, -34.2]);
  }
  lanternCoords.forEach(([x, y, z], idx) => {
    const l = createTangLantern(THREE, materials, 1.0);
    l.position.set(x, y, z);
    group.add(l);
    animatedLanterns.push({ mesh: l, phase: idx * 0.73 });
  });

  // 5. Feathered Guanzhong Morning Mist Wisps floating gently around the monastery perimeter
  const mistSpecs = [
    { x: -64, y: 12, z: 32, w: 66, h: 24, rotY: 0.4, phase: 0.0 },
    { x: 66, y: 15, z: -18, w: 72, h: 26, rotY: -0.5, phase: 1.8 },
    { x: 0, y: 22, z: -88, w: 110, h: 32, rotY: 0.05, phase: 3.4 },
    { x: -42, y: 19, z: 108, w: 94, h: 28, rotY: 0.25, phase: 5.1 },
  ];
  for (const ms of mistSpecs) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), materials.incenseMist);
    plane.position.set(ms.x, ms.y, ms.z);
    plane.rotation.y = ms.rotY;
    group.add(plane);
    mistPlanes.push({ mesh: plane, baseX: ms.x, phase: ms.phase });
  }

  // 6. Flock of 14 Orbiting Sculpted Flapping Wild Geese (`大雁群飞绕塔`)
  const geese = createWildGooseFlock(THREE, materials, 14);
  group.add(geese.group);

  return {
    group,
    animatedLanterns,
    smokeGroups,
    mistPlanes,
    geese: geese.birds,
  };
}
