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
  createTangHall,
  createPagodaStory,
  createPagodaRoofAndFinial,
  createTangStoneBalustrade,
  createTangBronzeCenser,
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
 * Qujiang Reflecting Pool & Shared-Kit Ancient Tang Scholar Trees, Willows & Bamboo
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

  // Raised Imperial Axial Processional Walkway (`中轴青石御道`, running from South Square to North Hall)
  const axisWalk = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.12, 146), materials.bluestone);
  axisWalk.position.set(0, 0.06, 8);
  axisWalk.receiveShadow = true;
  group.add(axisWalk);

  // 3. Southern Qujiang Reflecting Lotus Canal (`曲江引水池`, framing the South Forecourt at `Z = +78`)
  const poolBasin = new THREE.Mesh(new THREE.BoxGeometry(82, 0.24, 11.5), materials.bluestoneDark);
  poolBasin.position.set(0, -0.18, 79);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(79, 9.6), materials.qujiangWater);
  poolWater.rotation.x = -Math.PI * 0.5;
  poolWater.position.set(0, 0.08, 79);
  group.add(poolBasin, poolWater);

  // Triple-span Stone Arch Bridge across the Qujiang Reflecting Pool (`曲江青石三孔平桥`)
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.38, 12.6), materials.bluestone);
  bridgeDeck.position.set(0, 0.34, 79);
  group.add(bridgeDeck);
  group.add(
    createTangStoneBalustrade(THREE, materials, { startX: -5.1, startZ: 73.2, endX: -5.1, endZ: 84.8, y: 0.52 }),
    createTangStoneBalustrade(THREE, materials, { startX: 5.1, startZ: 73.2, endX: 5.1, endZ: 84.8, y: 0.52 })
  );

  // 4. Shared Procedural Botanical Kit (`shared_assets/botanical_kit.js`):
  //    - Ancient Tang Scholar Trees (`千年古槐`) in the Pagoda Courtyard & Forecourt
  //    - Qujiang Weeping Willows (`曲江翠柳`) leaning gracefully over the southern canal
  //    - Monastery Bamboo Groves (`慈恩修竹`) flanking Xuanzang Sanzang Courtyard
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
  scholarTreeCoords.forEach(([tx, tz, sc], idx) => {
    const tree = createSharedBroadleafTree(THREE, materials, {
      scale: sc,
      seed: idx * 1.43 + 0.7,
    });
    tree.group.position.set(tx, 0.04, tz);
    group.add(tree.group);
    swayTargets.push(...tree.swayTargets);
  });

  // Qujiang Waterside Weeping Willows (`曲江翠柳`) using shared museum willow kit
  const willowCoords = [
    [-33.0, 73.0, 1.48, 0.25, 0.78],
    [-16.5, 73.2, 1.36, -0.18, 0.82],
    [16.5, 73.2, 1.40, 0.18, 0.82],
    [33.0, 73.0, 1.52, -0.25, 0.78],
    [-39.5, 84.5, 1.38, 0.22, -0.75],
    [39.5, 84.5, 1.42, -0.22, -0.75],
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
 * Stage 2: Monumental 4.2m Square Brick Plinth (`方形大砖台`), Four Axial Stone Staircases,
 * Tang Perimeter Balustrades & Twin Imperial `大唐三藏圣教序` Stele Shrines
 */
export function buildPagodaPlinthAndSteles(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_plinth_and_steles';

  // 1. Monumental Battered Square Brick Terrace (`47.6 m -> 45.6 m`, height `4.2 m`)
  const plinthGeo = createBatteredSquareFrustumGeometry(THREE, 47.6, 45.6, PLINTH_H, 0.16);
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.plinthBrick);
  group.add(plinthMesh);

  // Bluestone Xumi base apron & top terrace coping cornice (`台基青石压顶`)
  const baseSkirt = new THREE.Mesh(new THREE.BoxGeometry(48.6, 0.45, 48.6), materials.bluestoneDark);
  baseSkirt.position.y = 0.225;
  const topCoping = new THREE.Mesh(new THREE.BoxGeometry(46.2, 0.28, 46.2), materials.bluestone);
  topCoping.position.y = PLINTH_H - 0.06;
  group.add(baseSkirt, topCoping);

  // Inner raised Pagoda Footing Pad (`塔身青石承台`)
  const innerPad = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.32, 28.4), materials.bluestone);
  innerPad.position.y = PLINTH_H + 0.14;
  group.add(innerPad);

  // 2. Four Axial Stone Staircases (`四面青石大踏道`) ascending from `Y = 0` to `Y = 4.2 m`
  const stairW = 7.4;
  const stairRun = 7.6;
  const stepCount = 16;

  for (let side = 0; side < 4; side++) {
    const sg = new THREE.Group();
    sg.rotation.y = side * Math.PI * 0.5;
    for (let s = 0; s < stepCount; s++) {
      const f = (s + 0.5) / stepCount;
      const sh = PLINTH_H * (1 - s / stepCount);
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(stairW, sh, stairRun / stepCount + 0.12),
        materials.bluestone
      );
      step.position.set(0, sh * 0.5, 22.8 + f * stairRun);
      sg.add(step);
    }
    // Stepped stone cheek balustrades (`踏道垂带与石栏`)
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, PLINTH_H * 0.58, stairRun + 0.6),
        materials.bluestone
      );
      cheek.position.set(sx * (stairW * 0.5 + 0.32), PLINTH_H * 0.28, 22.8 + stairRun * 0.5);
      sg.add(cheek);

      const postBot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.35, 0.58), materials.bluestone);
      postBot.position.set(sx * (stairW * 0.5 + 0.32), 0.68, 22.8 + stairRun + 0.15);
      sg.add(postBot);
    }
    group.add(sg);
  }

  // 3. Tang Stone Perimeter Balustrades around the 45.6m Terrace Top (`砖台四周寻杖勾栏`)
  const edge = 22.4;
  const gap = stairW * 0.5 + 0.7;
  // South & North sides (split by central stair gap)
  for (const sz of [-1, 1]) {
    group.add(
      createTangStoneBalustrade(THREE, materials, { startX: -edge, startZ: sz * edge, endX: -gap, endZ: sz * edge, y: PLINTH_H + 0.08 }),
      createTangStoneBalustrade(THREE, materials, { startX: gap, startZ: sz * edge, endX: edge, endZ: sz * edge, y: PLINTH_H + 0.08 })
    );
  }
  // East & West sides
  for (const sx of [-1, 1]) {
    group.add(
      createTangStoneBalustrade(THREE, materials, { startX: sx * edge, startZ: -edge, endX: sx * edge, endZ: -gap, y: PLINTH_H + 0.08 }),
      createTangStoneBalustrade(THREE, materials, { startX: sx * edge, startZ: gap, endX: sx * edge, endZ: edge, y: PLINTH_H + 0.08 })
    );
  }

  // 4. Twin Imperial Stele Shrines (`大唐三藏圣教序 / 序记` 褚遂良双碑亭龛) flanking the 1F South Archway
  for (const side of [-1, 1]) {
    const shrine = new THREE.Group();
    shrine.position.set(side * 6.8, PLINTH_H + 0.28, 13.55);

    // Brick niche canopy (`砖雕碑龛`)
    const nicheBack = new THREE.Mesh(new THREE.BoxGeometry(2.65, 4.15, 0.95), materials.pagodaBrickTrim);
    nicheBack.position.set(0, 2.08, -0.35);
    const nicheRoof = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.36, 1.45), materials.tangTile);
    nicheRoof.position.set(0, 4.28, -0.15);
    shrine.add(nicheBack, nicheRoof);

    // Carved stone tortoise/lotus pedestal (`碑趺`)
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 0.85), materials.bluestone);
    base.position.set(0, 0.28, 0.02);

    // Polished Chu Suiliang Imperial Calligraphic Stele (`楷书石碑`)
    const stele = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 2.86, 0.28),
      side > 0 ? materials.steleOrderEast : materials.steleOrderWest
    );
    stele.position.set(0, 1.98, 0.14);

    // Intertwined dragon-crest stele crown (`螭首碑额`)
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.34, 10), materials.bluestoneDark);
    crown.rotation.x = Math.PI * 0.5;
    crown.position.set(0, 3.46, 0.12);
    shrine.add(base, stele, crown);
    group.add(shrine);
  }

  enableShadows(group);
  return { group };
}

/**
 * Exact Historical 7-Story Tapered Proportions of Xi'an Giant Wild Goose Pagoda (Total 64.52 m)
 * Story heights & widths follow real architectural survey ratios (`底宽 25.5m`, `7层塔身收分明显`):
 */
const PAGODA_STORIES = [
  // Lower 3 stories (Stage 3): Y = 4.20 -> 32.50 m
  { storyNum: 1, baseY: 4.20, widthBottom: 25.50, widthTop: 23.40, height: 11.40, bays: 9, hasCarvedLintels: true },
  { storyNum: 2, baseY: 15.60, widthBottom: 22.80, widthTop: 21.10, height: 8.80, bays: 7, hasCarvedLintels: false },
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
 * Stage 4: Pagoda Upper 4 Stories (`四至七层`), 4-Slope Pyramid Roof & Gilded Lotus Finial (`Y = 32.5 m -> 64.52 m`)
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
    width: 14.90,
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
  });
  daxiongHall.position.set(0, 0, 36.5);
  group.add(daxiongHall);

  // 2. West Bell Tower (`钟楼 · 雁塔晨钟`, `X = -26.5, Z = +39.5`)
  const bellTower = createTangHall(THREE, materials, {
    spanX: 8.6,
    spanZ: 8.6,
    baysX: 3,
    baysZ: 3,
    colH: 4.2,
    platformH: 2.2,
    isDoubleEave: true,
    plaqueMat: materials.plaqueBell,
    hasFrontStairs: false,
    openGround: true,
  });
  bellTower.position.set(-26.5, 0, 39.5);
  // Suspended Tang Bronze Temple Bell (`铁铸大梵钟`) visible inside the open lower bay!
  const greatBell = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.96, 1.95, 14), materials.patinaBronze);
  greatBell.position.set(-26.5, 4.15, 39.5);
  const bellCrown = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), materials.patinaBronze);
  bellCrown.position.set(-26.5, 5.12, 39.5);
  group.add(bellTower, greatBell, bellCrown);

  // 3. East Drum Tower (`鼓楼 · 慈恩暮鼓`, `X = +26.5, Z = +39.5`)
  const drumTower = createTangHall(THREE, materials, {
    spanX: 8.6,
    spanZ: 8.6,
    baysX: 3,
    baysZ: 3,
    colH: 4.2,
    platformH: 2.2,
    isDoubleEave: true,
    plaqueMat: materials.plaqueDrum,
    hasFrontStairs: false,
    openGround: true,
  });
  drumTower.position.set(26.5, 0, 39.5);
  // Crimson Tang Ceremonial Temple Drum on timber stand (`朱漆大法鼓`)
  const greatDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.35, 16), materials.tangCrimson);
  greatDrum.rotation.z = Math.PI * 0.5;
  greatDrum.position.set(26.5, 3.85, 39.5);
  const drumHead = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 1.40, 16), materials.tangPlasterWall);
  drumHead.rotation.z = Math.PI * 0.5;
  drumHead.position.set(26.5, 3.85, 39.5);
  group.add(drumTower, greatDrum, drumHead);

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
 * & Vermilion-Ochre Monastery Perimeter Walls (`红墙青瓦`)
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
  });
  sanzangHall.position.set(0, 0, -40.5);
  group.add(sanzangHall);

  // 2. East & West Tang Cloister Corridors (`东西雁塔题名碑廊`, `X = ±33.5`, `Z = -26 -> +26`)
  const corrLen = 52.0;
  const corrW = 4.6;
  const corrH = 3.6;
  const colGeo = new THREE.CylinderGeometry(0.16, 0.18, corrH, 8);
  const colMats = [];
  const steleMats = [];
  const dummy = new THREE.Object3D();

  for (const side of [-1, 1]) {
    const cx = side * 33.5;

    // Platform & outer vermilion-ochre monastery wall (`红墙`)
    const base = new THREE.Mesh(new THREE.BoxGeometry(corrW + 0.6, 0.55, corrLen + 0.8), materials.bluestone);
    base.position.set(cx, 0.275, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.55, corrH + 0.2, corrLen), materials.monasteryWallOchre);
    backWall.position.set(cx + side * (corrW * 0.5 - 0.15), 0.55 + corrH * 0.5, 0);
    group.add(base, backWall);

    // Pitched Tang grey-tile corridor roof (`两坡青瓦廊顶`)
    const roofW = corrW + 1.9;
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(roofW * 0.55, 0.24, corrLen + 1.4), materials.tangTile);
    roofL.position.set(cx - roofW * 0.24, 0.55 + corrH + 0.68, 0);
    roofL.rotation.z = 0.34;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(roofW * 0.55, 0.24, corrLen + 1.4), materials.tangTile);
    roofR.position.set(cx + roofW * 0.24, 0.55 + corrH + 0.68, 0);
    roofR.rotation.z = -0.34;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, corrLen + 1.6), materials.tangRidgeGrey);
    ridge.position.set(cx, 0.55 + corrH + 1.25, 0);
    group.add(roofL, roofR, ridge);

    // Batched corridor crimson columns & `雁塔题名` Tang Jinshi Steles (`进士题名碑`)
    const bays = 12;
    for (let i = 0; i <= bays; i++) {
      const z = -corrLen * 0.5 + (i / bays) * corrLen;
      dummy.position.set(cx - side * (corrW * 0.5 - 0.35), 0.55 + corrH * 0.5, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      colMats.push(dummy.matrix.clone());

      // Place engraved Tang `雁塔题名碑` in alternate bays
      if (i < bays && i % 2 === 1) {
        dummy.position.set(cx + side * 0.65, 0.55 + 1.25, z + (corrLen / bays) * 0.5);
        dummy.rotation.set(0, side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0);
        dummy.scale.set(1.0, 1.0, 1.0);
        dummy.updateMatrix();
        steleMats.push(dummy.matrix.clone());
      }
    }
  }

  const colInst = new THREE.InstancedMesh(colGeo, materials.tangCrimson, colMats.length);
  colMats.forEach((m, i) => colInst.setMatrixAt(i, m));
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  group.add(colInst);

  const steleGeo = new THREE.BoxGeometry(1.05, 2.25, 0.24);
  const steleInst = new THREE.InstancedMesh(steleGeo, materials.steleOrderEast, steleMats.length);
  steleMats.forEach((m, i) => steleInst.setMatrixAt(i, m));
  steleInst.instanceMatrix.needsUpdate = true;
  steleInst.computeBoundingSphere();
  group.add(steleInst);

  // 3. Vermilion-Ochre Monastery Enclosure Walls (`红墙青瓦院墙`) wrapping the entire Jin-Chang Ward precinct
  const addWallSeg = (x, z, w, d, h = 4.1) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.monasteryWallOchre);
    wall.position.set(x, h * 0.5, z);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.36, d + 0.45), materials.tangTile);
    cap.position.set(x, h + 0.16, z);
    group.add(wall, cap);
  };

  // North back wall (`Z = -56`)
  addWallSeg(0, -56, 73, 0.85);
  // East & West side walls continuing south to the Main Gatehouse (`Z = -56 -> +57.5`)
  addWallSeg(-36.2, -41, 0.85, 31);
  addWallSeg(36.2, -41, 0.85, 31);
  addWallSeg(-36.2, 41.5, 0.85, 33);
  addWallSeg(36.2, 41.5, 0.85, 33);
  // Front South flank walls connecting to Gatehouse (`Z = +57.5`)
  addWallSeg(-22.5, 57.5, 28, 0.85);
  addWallSeg(22.5, 57.5, 28, 0.85);

  enableShadows(group);
  return { group };
}

/**
 * Stage 7: Master Xuanzang Bronze Monument, Bronze Tripod Incense Censers,
 * Glowing Tang Palace Lanterns, Stone Sutra Lamp Pillars, Mist Veils & Circling Wild Geese
 */
export function buildTangAtmosphereProps(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_tang_atmosphere_props';

  const animatedLanterns = [];
  const smokeGroups = [];
  const mistPlanes = [];

  // 1. Master Xuanzang Bronze Monument on the Southern Forecourt Axis (`玄奘法师立像`, `Z = +68`)
  const xuanzang = createXuanzangBronzeMonument(THREE, materials);
  xuanzang.position.set(0, 0.08, 68.0);
  group.add(xuanzang);

  // 2. Two Tang Bronze Tripod Incense Censers (`青铜大香炉`) in Pagoda South Forecourt & Daxiong Forecourt
  const censer1 = createTangBronzeCenser(THREE, materials);
  censer1.group.position.set(0, 0.08, 49.2);
  const censer2 = createTangBronzeCenser(THREE, materials);
  censer2.group.position.set(0, PLINTH_H + 0.08, 18.8);
  group.add(censer1.group, censer2.group);
  smokeGroups.push({ group: censer1.smokeGroup, phase: 0.0 }, { group: censer2.smokeGroup, phase: 2.1 });

  // 3. Four Carved Tang Stone Lamp Pillars (`盛唐石灯幢`) framing the axial plaza
  for (const [lx, lz] of [
    [-7.8, 28.0],
    [7.8, 28.0],
    [-7.8, 50.5],
    [7.8, 50.5],
  ]) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0.08, lz);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.75, 8), materials.bluestone);
    shaft.position.y = 1.38;
    const lanternBox = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.68, 6), materials.latticeWindow);
    lanternBox.position.y = 3.05;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.56, 6), materials.bluestone);
    cap.position.y = 3.64;
    lamp.add(shaft, lanternBox, cap);
    group.add(lamp);
  }

  // 4. Glowing Tang Crimson Palace Lanterns along Cloisters & Halls
  const lanternCoords = [];
  for (let i = 0; i < 6; i++) {
    const z = -20 + i * 8;
    lanternCoords.push([-31.4, 4.05, z], [31.4, 4.05, z]);
  }
  for (const x of [-9.5, -4.8, 4.8, 9.5]) {
    lanternCoords.push([x, 7.1, 43.2], [x, 7.1, 29.8], [x, 6.2, -34.2]);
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

  // 6. Flock of 14 Orbiting Flapping Wild Geese (`大雁群飞绕塔`)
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
