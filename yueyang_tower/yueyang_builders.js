/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * Flagship 7-Stage Procedural Architectural & Landscape Builders
 *
 * Orientation & Elevations:
 *   - `-X`: Vast Dongting Lake (`八百里洞庭湖`) & distant Junshan Island (`青螺君山岛`)
 *   - `+X`: Baling Ancient City Park East Axis (`巴陵胜状牌坊` & `湖湘诗碑长廊`)
 *   - `±Z`: North–South Baling Ancient City Wall (`巴陵古城墙`), Sanzui Pavilion (`-Z`) & Xianmei Pavilion (`+Z`)
 *   - `WATER_Y = 0.0`, Shore Plaza = `1.5m`, City Wall Deck = `8.4m`, Sumeru Plinth = `9.8m`,
 *     1F Eave = `14.8m`, 2F Eave = `19.2m`, 3F Ruyi-Dougong & Helmet Eave = `24.3m`, BaoDing Finial Tip = `32.1m`
 */

import {
  enableShadows,
  evalHelmetPoint,
  createHelmetRoofGeometry,
  addHelmetTileRibsAndEaveDetails,
  createHollowEaveSkirtGeometry,
  addSkirtTileRibsAndEaveDetails,
  addEmeraldEaveTrimBand,
  createSculptedChiwen,
  createRidgeBeast,
  createBaoDingFinial,
  addBronzeWindBell,
  addRuyiDougongRing,
  createLotusColumnBase,
  buildCarvedBayFacade,
  buildMeirenkaoRailing,
  buildQuetiAndGualuo,
  createOrnatePlaque,
  createCoupletBoard,
  buildOpenMarbleBalustrade,
  createBronzeIncenseBurner,
  createHexagonalSpireRoof,
  createXieshanRoof,
  createPalaceLantern,
  createDongtingSailboat,
  createLakeGull,
  createAncientCamphor,
  createLakesideWillow,
  createXiangfeiBambooGrove,
} from './yueyang_craft.js';

export const WATER_Y = 0.0;
export const SHORE_Y = 1.5;
export const WALL_TOP_Y = 8.4;
export const PLINTH_TOP_Y = 9.8;

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1e-6)));
  return t * t * (3 - 2 * t);
}

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function yueyangTerrainHeightAt(x, z) {
  const shoreX = -15.5 + Math.sin(z * 0.022) * 2.8;
  if (x < shoreX - 3.5) {
    const d = smoothstep(shoreX - 3.5, shoreX - 28.0, x);
    return -0.6 - d * 3.4;
  }
  const bankBlend = smoothstep(shoreX - 3.5, shoreX + 2.5, x);
  const eastPark = smoothstep(14, 72, x) * 2.4;
  const farEastHill = smoothstep(72, 165, x) * 14.0 + Math.sin(z * 0.04) * smoothstep(70, 150, x) * 3.2;
  const bluffY = SHORE_Y + eastPark + farEastHill;
  return -0.6 + bankBlend * (bluffY - -0.6);
}

export function yueyangHeightAt(x, z) {
  const g = yueyangTerrainHeightAt(x, z);
  if (Math.abs(x) <= 9.2 && Math.abs(z) <= 60.0) {
    return Math.max(g, WALL_TOP_Y);
  }
  return g;
}

/**
 * Helper to create a true battered trapezoidal masonry wall block (`收分城墙段`) running along Z.
 */
function createBatteredWallSegment(THREE, mat, { bottomW, topW, height, length }) {
  const shape = new THREE.Shape();
  shape.moveTo(-bottomW * 0.5, 0);
  shape.lineTo(bottomW * 0.5, 0);
  shape.lineTo(topW * 0.5, height);
  shape.lineTo(-topW * 0.5, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  geo.translate(0, 0, -length * 0.5);
  // Normalize UVs to world-meter scale so brick courses align cleanly across segments
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (ny > 0.7) {
      uv.setXY(i, x * 0.14, z * 0.14);
    } else if (nx > 0.65) {
      uv.setXY(i, z * 0.085, y * 0.14);
    } else {
      uv.setXY(i, x * 0.085, y * 0.14);
    }
  }
  geo.computeBoundingSphere();
  return new THREE.Mesh(geo, mat);
}

function createJunshanIsland(THREE, materials) {
  // "遥望洞庭山水翠，白银盘里一青螺" — iconic multi-hump emerald island across Dongting Lake
  const group = new THREE.Group();
  const humps = [
    { x: -176, z: -18, rx: 46, rz: 36, h: 17.5, seed: 1.2 },
    { x: -168, z: 22, rx: 38, rz: 32, h: 14.2, seed: 3.4 },
    { x: -188, z: -56, rx: 36, rz: 28, h: 12.8, seed: 5.1 },
    { x: -182, z: 58, rx: 34, rz: 26, h: 11.4, seed: 7.3 },
    { x: -206, z: 4, rx: 52, rz: 44, h: 20.5, seed: 9.6 },
  ];

  const cShore = new THREE.Color(0x526e58);
  const cMid = new THREE.Color(0x3a6a58);
  const cTop = new THREE.Color(0x4b7e68);
  const cMist = new THREE.Color(0x9bb7bc);
  const tmp = new THREE.Color();

  for (const hp of humps) {
    const geo = new THREE.SphereGeometry(1.0, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const undul = 1 + 0.14 * Math.sin(ang * 3 + hp.seed) + 0.08 * Math.cos(ang * 5 - hp.seed);
      const px = vx * hp.rx * undul;
      const pz = vz * hp.rz * undul;
      const py = Math.pow(Math.max(0, vy), 0.85) * hp.h * (0.92 + 0.12 * Math.sin(ang * 4 + hp.seed));
      pos.setXYZ(i, px, py - 0.6, pz);

      const hNorm = Math.max(0, Math.min(1, py / hp.h));
      tmp.copy(cShore).lerp(cMid, smoothstep(0.0, 0.55, hNorm)).lerp(cTop, smoothstep(0.55, 1.0, hNorm));
      tmp.lerp(cMist, 0.36 + (1 - hNorm) * 0.22);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    const mesh = new THREE.Mesh(geo, materials.junshanHill);
    mesh.position.set(hp.x, WATER_Y, hp.z);
    group.add(mesh);
  }

  // Distant miniature poetic silhouette of `朗吟亭` perched atop Junshan's primary peak
  const distPav = new THREE.Group();
  const dpBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 1.4, 6), materials.whiteMarble);
  const dpBody = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 2.6, 6), materials.crimsonPillar);
  dpBody.position.y = 2.0;
  const dpRoof1 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 2.2, 6), materials.goldenGlazedTile);
  dpRoof1.position.y = 4.2;
  const dpRoof2 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.0, 6), materials.goldenGlazedTile);
  dpRoof2.position.y = 5.8;
  distPav.add(dpBase, dpBody, dpRoof1, dpRoof2);
  distPav.position.set(-176, WATER_Y + 15.8, -18);
  group.add(distPav);

  return group;
}

// ============================================================================
// STAGE 1: Dongting Lake, Junshan Island, Baling Shore Bluff & Lakeside Flora
// ============================================================================

export function buildStage1DongtingAndShore(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_dongting_lake_and_shore';
  const swayTargets = [];

  // 1. Vast Dongting Lake Surface (`八百里洞庭烟波`)
  const waterGeo = new THREE.PlaneGeometry(460, 420, 72, 72);
  waterGeo.rotateX(-Math.PI * 0.5);
  const water = new THREE.Mesh(waterGeo, materials.dongtingWater);
  water.position.set(-115, WATER_Y, 0);
  water.receiveShadow = true;
  group.add(water);

  // 2. Sculpted Baling Bluff & Lakebed Terrain
  const tW = 240;
  const tD = 260;
  const terrainGeo = new THREE.PlaneGeometry(tW, tD, 96, 96);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cBed = new THREE.Color(0x3a4a47);
  const cStone = new THREE.Color(0x6e685c);
  const cGrass = new THREE.Color(0x456b43);
  const cHill = new THREE.Color(0x365b3a);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 46;
    const z = pos.getZ(i);
    const y = yueyangTerrainHeightAt(x, z);
    pos.setXYZ(i, x, y, z);

    const n = (hash2(x * 0.14, z * 0.14) - 0.5) * 0.08;
    if (y < WATER_Y + 0.1) {
      tmp.copy(cBed);
    } else if (x < 46 && Math.abs(z) < 52) {
      tmp.copy(cStone).lerp(cGrass, smoothstep(10, 44, x) * 0.55);
    } else {
      tmp.copy(cGrass).lerp(cHill, smoothstep(3.0, 14.0, y));
    }
    tmp.offsetHSL(0, 0, n);
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();

  const terrain = new THREE.Mesh(terrainGeo, materials.terrain);
  terrain.receiveShadow = true;
  group.add(terrain);

  // 3. Distant Emerald Junshan Island (`青螺君山岛`)
  group.add(createJunshanIsland(THREE, materials));

  // 4. Baling Ancient Lakefront Stone Embankment (`巴陵古渡红砂岩防浪驳岸`) & Promenade
  const embarkGroup = new THREE.Group();
  const quayWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 134), materials.redSandstone);
  quayWall.position.set(-14.6, SHORE_Y - 1.55, 0);
  const quayCoping = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.30, 135), materials.whiteMarble);
  quayCoping.position.set(-14.6, SHORE_Y + 0.10, 0);
  const promenade = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.24, 132), materials.bluestonePaving);
  promenade.position.set(-2.5, SHORE_Y + 0.02, 0);
  embarkGroup.add(quayWall, quayCoping, promenade);

  // Open-work white-marble lakeside safety railings along embankment (leaving gap at West Ferry Pier)
  buildOpenMarbleBalustrade(THREE, embarkGroup, materials, -17.3, -64, -17.3, -10.5, SHORE_Y + 0.22, {
    height: 0.86,
    postSpacing: 3.4,
  });
  buildOpenMarbleBalustrade(THREE, embarkGroup, materials, -17.3, 10.5, -17.3, 27.0, SHORE_Y + 0.22, {
    height: 0.86,
    postSpacing: 3.4,
  });
  buildOpenMarbleBalustrade(THREE, embarkGroup, materials, -17.3, 42.0, -17.3, 64.0, SHORE_Y + 0.22, {
    height: 0.86,
    postSpacing: 3.4,
  });

  // Baling Ancient Ferry Pier Steps (`巴陵古渡亲水石阶`) descending into Dongting Lake
  for (let s = 0; s < 8; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 15.6 - s * 0.25), materials.redSandstone);
    step.position.set(-17.4 - s * 0.84, SHORE_Y - 0.14 - s * 0.21, 0);
    embarkGroup.add(step);
  }
  for (const sz of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.35, 0.72), materials.whiteMarble);
    cheek.position.set(-20.4, SHORE_Y - 0.65, sz * 8.1);
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.25, 10), materials.whiteMarble);
    bollard.position.set(-23.8, SHORE_Y - 0.35, sz * 8.1);
    const lotusCap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), materials.whiteMarble);
    lotusCap.scale.set(1, 1.3, 1);
    lotusCap.position.set(-23.8, SHORE_Y + 0.36, sz * 8.1);
    embarkGroup.add(cheek, bollard, lotusCap);
  }

  // East ceremonial plaza paving leading to `巴陵胜状` Paifang
  const eastPlaza = new THREE.Mesh(new THREE.BoxGeometry(38.0, 0.22, 46.0), materials.bluestonePaving);
  eastPlaza.position.set(27.0, SHORE_Y + 0.65, 0);
  embarkGroup.add(eastPlaza);

  // Weathered Lakeside Dongting Limestone Boulders (`洞庭湖石`) along water's edge
  const rockSpots = [
    [-19.2, -26, 2.2], [-18.5, -34, 1.7], [-20.4, -48, 2.8],
    [-19.4, 22, 2.1], [-21.0, 32, 2.6], [-20.2, 40, 2.4], [-18.8, 52, 1.9],
  ];
  for (let i = 0; i < rockSpots.length; i++) {
    const [rx, rz, rs] = rockSpots[i];
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 1), materials.lakeRock);
    rock.scale.set(1.25, 0.68, 1.12);
    rock.position.set(rx, WATER_Y + rs * 0.22, rz);
    rock.rotation.set(i * 0.4, i * 1.1, i * 0.3);
    embarkGroup.add(rock);
  }
  group.add(embarkGroup);

  // 5. Lakeside Weeping Willows (`洞庭烟柳 · 万条垂下绿丝绦`) & Ancient Hu-Xiang Camphors (`古香樟`)
  const willowSpots = [
    [-15.2, -16.0, 1.08], [-15.8, -32.0, 1.18], [-15.4, -49.0, 1.04],
    [-15.2, 15.5, 1.12], [-16.0, 27.5, 0.98], [-15.6, 46.0, 1.15], [-16.2, 58.0, 1.06],
  ];
  willowSpots.forEach(([x, z, sc], i) => {
    const w = createLakesideWillow(THREE, materials, sc, i * 1.9, {
      leanX: -0.92 - (i % 3) * 0.18,
      leanZ: (i % 2 === 0 ? 1 : -1) * 0.24,
    });
    w.mesh.position.set(x, SHORE_Y + 0.08, z);
    group.add(w.mesh);
    if (w.swayTargets) swayTargets.push(...w.swayTargets);
  });

  const camphorSpots = [
    [16.0, -34.0, 1.25], [22.0, -48.0, 1.38], [38.0, -32.0, 1.30],
    [16.0, 34.0, 1.22], [22.0, 48.0, 1.34], [38.0, 32.0, 1.28],
    [48.0, -18.0, 1.18], [48.0, 18.0, 1.24], [54.0, 0.0, 1.35],
    [12.0, -64.0, 1.42], [12.0, 64.0, 1.40],
  ];
  camphorSpots.forEach(([x, z, sc], i) => {
    const c = createAncientCamphor(THREE, materials, sc, i * 2.3);
    c.mesh.position.set(x, yueyangTerrainHeightAt(x, z) - 0.12, z);
    group.add(c.mesh);
    if (c.swayTargets) swayTargets.push(...c.swayTargets);
  });

  // 6. Feathered Spotted Xiangfei Bamboo Groves (`湘妃斑竹林 · 个字竹叶`)
  const bambooSpots = [
    [-12.2, 22.0], [-11.5, 29.0], [-12.0, 41.0],
    [-12.2, -22.0], [-12.0, -40.0],
    [14.5, 19.5], [14.5, -19.5],
  ];
  bambooSpots.forEach(([gx, gz], gIdx) => {
    const gy = yueyangTerrainHeightAt(gx, gz);
    const grove = createXiangfeiBambooGrove(THREE, materials, {
      culmCount: 10,
      height: 5.4,
      radius: 1.75,
      seed: gIdx * 1.7 + 0.5,
    });
    grove.group.position.set(gx, gy - 0.06, gz);
    group.add(grove.group);
    if (grove.swayTargets) swayTargets.push(...grove.swayTargets);
  });

  enableShadows(group, { cast: true, receive: true });
  water.castShadow = false;
  terrain.castShadow = false;
  return { group, swayTargets };
}

// ============================================================================
// STAGE 2: Battered Baling Ancient City Wall (`收分巴陵古城墙`), Hollow Barrel-Vaulted
//          West Gate (`岳州西门`), Crenellations, Carved Sumeru Plinth & Bronze Censer
// ============================================================================

export function buildStage2BalingCityWall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_baling_ancient_city_wall';

  const wallH = WALL_TOP_Y - SHORE_Y; // 6.9m tall fortress rampart
  const wallBottomW = 14.8;
  const wallTopW = 12.8;
  const wallCenterX = -1.1;

  // 1. North & South Battered Trapezoidal Brick Wall Wings (`收分青砖城垣`) + Sandstone Footings
  const addWallWing = (zCenter, len) => {
    const wing = createBatteredWallSegment(THREE, materials.balingCityBrick, {
      bottomW: wallBottomW,
      topW: wallTopW,
      height: wallH,
      length: len,
    });
    wing.position.set(wallCenterX, SHORE_Y, zCenter);
    group.add(wing);

    // Massive Red-Sandstone Ashlar Footing Course (`红砂岩条石基脚`)
    const footing = createBatteredWallSegment(THREE, materials.redSandstone, {
      bottomW: wallBottomW + 0.75,
      topW: wallBottomW + 0.15,
      height: 1.45,
      length: len + 0.1,
    });
    footing.position.set(wallCenterX, SHORE_Y - 0.15, zCenter);
    group.add(footing);

    // Projecting Stone Drip Stringcourse (`石腰线`) along West & East rampart faces
    const course = new THREE.Mesh(
      new THREE.BoxGeometry(wallTopW + 0.56, 0.24, len),
      materials.whiteMarble
    );
    course.position.set(wallCenterX, WALL_TOP_Y - 0.18, zCenter);
    group.add(course);
  };

  // Split around the central 5.4m wide hollow `岳州西门` arch passage (`z ∈ [-2.7, +2.7]`)
  addWallWing(-31.35, 57.3); // z = -60 .. -2.7
  addWallWing(31.35, 57.3);  // z = +2.7 .. +60

  // 2. Central Hollow Barrel-Vaulted `岳州西门` Arch Tunnel (`砖砌拱券门洞 + 铜钉朱漆大门`)
  const gateSpanZ = 5.4;
  const archR = 2.55;
  const archSpringY = 2.45; // relative to SHORE_Y
  const gateShape = new THREE.Shape();
  gateShape.moveTo(-gateSpanZ * 0.5, 0);
  gateShape.lineTo(-gateSpanZ * 0.5, wallH);
  gateShape.lineTo(gateSpanZ * 0.5, wallH);
  gateShape.lineTo(gateSpanZ * 0.5, 0);
  gateShape.lineTo(archR, 0);
  gateShape.lineTo(archR, archSpringY);
  gateShape.absarc(0, archSpringY, archR, 0, Math.PI, false);
  gateShape.lineTo(-archR, 0);
  gateShape.closePath();

  const gateExtrude = new THREE.ExtrudeGeometry(gateShape, { depth: wallBottomW - 0.6, bevelEnabled: false });
  gateExtrude.rotateY(Math.PI * 0.5); // depth runs along X!
  gateExtrude.translate(wallCenterX - (wallBottomW - 0.6) * 0.5, SHORE_Y, 0);
  const gateWall = new THREE.Mesh(gateExtrude, materials.balingCityBrick);
  group.add(gateWall);

  // Red-sandstone voussoir arch rings (`红砂岩拱券石环`) on both West (lake) & East (city) portals
  for (const sx of [-1, 1]) {
    const px = wallCenterX + sx * (wallBottomW * 0.5 - 0.34);
    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, archR + 0.52, 0, Math.PI, false);
    ringShape.lineTo(-archR, 0);
    ringShape.absarc(0, 0, archR, Math.PI, 0, true);
    ringShape.closePath();
    const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 0.42, bevelEnabled: false });
    ringGeo.rotateY(Math.PI * 0.5);
    const archRing = new THREE.Mesh(ringGeo, materials.redSandstone);
    archRing.position.set(px - 0.21, SHORE_Y + archSpringY, 0);
    group.add(archRing);

    // Side sandstone jamb piers supporting the arch
    for (const sz of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.46, archSpringY + 0.15, 0.56), materials.redSandstone);
      jamb.position.set(px, SHORE_Y + archSpringY * 0.5, sz * (archR + 0.26));
      group.add(jamb);
    }

    // Carved stone `岳州西门` portal lintel plaque above West & East arches
    const plaque = createOrnatePlaque(THREE, materials, materials.plaqueWestGate, 3.25, 0.92);
    plaque.position.set(px + sx * 0.12, SHORE_Y + archSpringY + archR + 0.92, 0);
    if (sx > 0) plaque.rotation.y = Math.PI;
    group.add(plaque);
  }

  // Slightly ajar Brass-Studded Crimson City Gate Leaves (`九行铜钉朱漆大门 + 铺首衔环`) inside tunnel!
  for (const sz of [-1, 1]) {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(wallCenterX - 3.6, SHORE_Y, sz * (archR - 0.08));
    doorPivot.rotation.y = sz * 0.48; // Welcomingly swung inward inside the barrel vault!
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.18, archSpringY + archR * 0.86, archR - 0.08), materials.bronzeGateDoor);
    leaf.position.set(0, (archSpringY + archR * 0.86) * 0.5, -sz * (archR - 0.08) * 0.5);
    doorPivot.add(leaf);
    group.add(doorPivot);
  }

  // 3. Flared Defensive Bastion Turrets (`马面敌台`) projecting toward Dongting Lake
  for (const bz of [-42.0, -14.5, 14.5, 42.0]) {
    const bastion = createBatteredWallSegment(THREE, materials.balingCityBrick, {
      bottomW: 4.8,
      topW: 3.9,
      height: wallH,
      length: 7.4,
    });
    bastion.position.set(wallCenterX - wallBottomW * 0.5 - 1.5, SHORE_Y, bz);
    const bFoot = createBatteredWallSegment(THREE, materials.redSandstone, {
      bottomW: 5.3,
      topW: 4.9,
      height: 1.45,
      length: 7.8,
    });
    bFoot.position.set(wallCenterX - wallBottomW * 0.5 - 1.5, SHORE_Y - 0.15, bz);
    const bCap = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.24, 7.6), materials.whiteMarble);
    bCap.position.set(wallCenterX - wallBottomW * 0.5 - 1.5, WALL_TOP_Y - 0.14, bz);
    group.add(bastion, bFoot, bCap);
  }

  // 4. Carved Stone Drainage Spouts (`石螭首吐水口`) projecting cleanly from the West rampart
  for (let z = -54; z <= 54; z += 9) {
    if (Math.abs(z) < 5) continue;
    const spout = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.28), materials.whiteMarble);
    spout.position.set(wallCenterX - wallTopW * 0.5 - 0.45, WALL_TOP_Y - 0.22, z);
    group.add(spout);
  }

  // 5. Bluestone Wall-Top Promenade Deck
  const wallDeck = new THREE.Mesh(new THREE.BoxGeometry(wallTopW - 0.1, 0.24, 120.2), materials.bluestonePaving);
  wallDeck.position.set(wallCenterX, WALL_TOP_Y - 0.08, 0);
  group.add(wallDeck);

  // 6. Detailed Crenellated Battlements (`雉堞垛口 + 射孔箭眼`) via batched InstancedMesh
  const westWallEdgeX = wallCenterX - wallTopW * 0.5 + 0.34;
  const eastWallEdgeX = wallCenterX + wallTopW * 0.5 - 0.34;

  // Lower solid parapet curb along West face & East face (leaving gaps for East stairs)
  const wParapet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 120.0), materials.balingCityBrick);
  wParapet.position.set(westWallEdgeX, WALL_TOP_Y + 0.36, 0);
  group.add(wParapet);

  for (const [z0, z1] of [[-59.5, -33.0], [-20.0, -7.0], [7.0, 20.0], [33.0, 59.5]]) {
    const eParapet = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, z1 - z0), materials.balingCityBrick);
    eParapet.position.set(eastWallEdgeX, WALL_TOP_Y + 0.46, (z0 + z1) * 0.5);
    const eCoping = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, z1 - z0 + 0.1), materials.whiteMarble);
    eCoping.position.set(eastWallEdgeX, WALL_TOP_Y + 0.96, (z0 + z1) * 0.5);
    group.add(eParapet, eCoping);
  }

  // West battlements: split left/right piers around recessed arrow-slit loophole + top stone cap
  const merlonSideMats = [];
  const merlonCapMats = [];
  const dummy = new THREE.Object3D();
  for (let z = -58.5; z <= 58.5; z += 2.35) {
    // Left & right merlon cheeks leaving central `射孔` arrow-slit opening
    for (const dz of [-0.50, 0.50]) {
      dummy.position.set(westWallEdgeX, WALL_TOP_Y + 1.04, z + dz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.64, 0.66, 0.56);
      dummy.updateMatrix();
      merlonSideMats.push(dummy.matrix.clone());
    }
    // Top lintel & white-marble rain cap spanning each merlon
    dummy.position.set(westWallEdgeX, WALL_TOP_Y + 1.46, z);
    dummy.scale.set(0.74, 0.22, 1.66);
    dummy.updateMatrix();
    merlonCapMats.push(dummy.matrix.clone());
  }
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const imSides = new THREE.InstancedMesh(unitBox, materials.balingCityBrick, merlonSideMats.length);
  merlonSideMats.forEach((m, i) => imSides.setMatrixAt(i, m));
  imSides.instanceMatrix.needsUpdate = true;
  imSides.computeBoundingSphere();
  imSides.castShadow = true;
  imSides.receiveShadow = true;

  const imCaps = new THREE.InstancedMesh(unitBox, materials.whiteMarble, merlonCapMats.length);
  merlonCapMats.forEach((m, i) => imCaps.setMatrixAt(i, m));
  imCaps.instanceMatrix.needsUpdate = true;
  imCaps.computeBoundingSphere();
  imCaps.castShadow = true;
  imCaps.receiveShadow = true;
  group.add(imSides, imCaps);

  // 7. North & South East-Side Rampart Staircases (`登城马道石阶`)
  for (const sz of [-1, 1]) {
    const steps = 20;
    for (let s = 0; s < steps; s++) {
      const f = s / (steps - 1);
      const sy = SHORE_Y + 0.5 + f * (WALL_TOP_Y - SHORE_Y - 0.6);
      const sx = 12.6 - f * 6.4;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 4.4), materials.redSandstone);
      st.position.set(sx, sy, sz * 26.5);
      group.add(st);
    }
    // Side parapet stringers flanking the staircases
    for (const dz of [-2.35, 2.35]) {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.35, 0.36), materials.balingCityBrick);
      stringer.position.set(9.4, SHORE_Y + wallH * 0.5 + 0.2, sz * 26.5 + dz);
      stringer.rotation.z = -0.68;
      group.add(stringer);
    }
  }

  // 8. Carved Multi-Tier White-Marble Sumeru Plinth (`汉白玉须弥座高台`) supporting Yueyang Tower
  const plinthH = PLINTH_TOP_Y - WALL_TOP_Y; // 1.40m
  const pHX = 8.45;
  const pHZ = 10.65;

  // Stepped lower footing (`下枋`), lotus-petal base (`下枭`), recessed carved waist (`束腰`), upper lip (`上枋`)
  const pFoot = new THREE.Mesh(new THREE.BoxGeometry(pHX * 2 + 0.85, 0.34, pHZ * 2 + 0.85), materials.whiteMarble);
  pFoot.position.set(0, WALL_TOP_Y + 0.17, 0);
  const pLowerBead = new THREE.Mesh(new THREE.BoxGeometry(pHX * 2 + 0.48, 0.20, pHZ * 2 + 0.48), materials.carvedMarbleRelief);
  pLowerBead.position.set(0, WALL_TOP_Y + 0.44, 0);
  const pWaist = new THREE.Mesh(new THREE.BoxGeometry(pHX * 2 - 0.12, 0.48, pHZ * 2 - 0.12), materials.carvedMarbleRelief);
  pWaist.position.set(0, WALL_TOP_Y + 0.78, 0);
  const pUpperLip = new THREE.Mesh(new THREE.BoxGeometry(pHX * 2 + 0.52, 0.26, pHZ * 2 + 0.52), materials.whiteMarble);
  pUpperLip.position.set(0, WALL_TOP_Y + 1.15, 0);
  const pDeck = new THREE.Mesh(new THREE.BoxGeometry(pHX * 2 + 0.24, 0.18, pHZ * 2 + 0.24), materials.bluestonePaving);
  pDeck.position.set(0, PLINTH_TOP_Y - 0.05, 0);
  group.add(pFoot, pLowerBead, pWaist, pUpperLip, pDeck);

  // Open-Work Carved White-Marble Balustrades (`汉白玉透雕栏板 + 莲花望柱`) around Sumeru Plinth
  const bHX = pHX + 0.08;
  const bHZ = pHZ + 0.08;
  const entryHalf = 2.45;
  buildOpenMarbleBalustrade(THREE, group, materials, -bHX, -bHZ, -bHX, -entryHalf, PLINTH_TOP_Y, { postSpacing: 2.1 });
  buildOpenMarbleBalustrade(THREE, group, materials, -bHX, entryHalf, -bHX, bHZ, PLINTH_TOP_Y, { postSpacing: 2.1 });
  buildOpenMarbleBalustrade(THREE, group, materials, bHX, -bHZ, bHX, -entryHalf, PLINTH_TOP_Y, { postSpacing: 2.1 });
  buildOpenMarbleBalustrade(THREE, group, materials, bHX, entryHalf, bHX, bHZ, PLINTH_TOP_Y, { postSpacing: 2.1 });
  buildOpenMarbleBalustrade(THREE, group, materials, -bHX, -bHZ, bHX, -bHZ, PLINTH_TOP_Y, { postSpacing: 2.1 });
  buildOpenMarbleBalustrade(THREE, group, materials, -bHX, bHZ, bHX, bHZ, PLINTH_TOP_Y, { postSpacing: 2.1 });

  // West & East Ceremonial Staircases with Carved `丹陛云龙御路` Imperial Stone Ramps!
  for (const sx of [-1, 1]) {
    for (let s = 0; s < 6; s++) {
      const f = s / 5;
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, entryHalf * 2 - 0.1), materials.whiteMarble);
      st.position.set(sx * (pHX + 0.42 + s * 0.36), PLINTH_TOP_Y - 0.12 - f * (plinthH - 0.24), 0);
      group.add(st);
    }
    // Central carved `丹陛云龙御路` sloped imperial relief ramp!
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 1.48), materials.imperialRamp);
    ramp.position.set(sx * (pHX + 1.32), WALL_TOP_Y + plinthH * 0.52, 0);
    ramp.rotation.z = sx * -0.52;
    group.add(ramp);

    // Stair cheek walls (`垂带石`)
    for (const sz of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.65, 0.34), materials.whiteMarble);
      cheek.position.set(sx * (pHX + 1.32), WALL_TOP_Y + plinthH * 0.45, sz * entryHalf);
      cheek.rotation.z = sx * -0.42;
      group.add(cheek);
    }
  }

  // 9. Sculpted Antique Bronze Tripod Incense Burner (`巴陵青铜宝鼎香炉`) on the East/West Terrace
  const censerEast = createBronzeIncenseBurner(THREE, materials, 1.05);
  censerEast.position.set(14.5, SHORE_Y + 0.72, 0);
  group.add(censerEast);

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 3: Four Sky-Piercing Golden Nanmu Pillars, 12 Catalpa & 24 Crimson Eave Columns,
//          Open-Bay 3D Lattice Facade, `〈岳阳楼记〉` Screen, Couplets & 1F Ribbed Eave
// ============================================================================

export function buildStage3FourPillarsAndFirstFloor(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_four_pillars_and_first_floor';

  const yBase = PLINTH_TOP_Y; // 9.8m
  const floor1H = 5.0; // eave top at 14.8m
  const pillarFullH = 14.9; // 9.8 -> 24.7m straight through all 3 stories!

  // 1. FOUR SKY-PIERCING GOLDEN NANMU PILLARS (`四柱通天金丝楠木巨柱`) on Lotus Marble Bases
  const innerFourX = 2.65;
  const innerFourZ = 3.15;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const base = createLotusColumnBase(THREE, materials, 0.38);
      base.position.set(sx * innerFourX, yBase, sz * innerFourZ);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, pillarFullH, 16), materials.nanmuPillar);
      col.position.set(sx * innerFourX, yBase + pillarFullH * 0.5 + 0.25, sz * innerFourZ);
      group.add(base, col);
    }
  }

  // Interior coffered ceiling & tie beams spanning the 4 sky-piercing Nanmu pillars on 1F
  const innerCeiling = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.26, 14.6), materials.darkEaveWood);
  innerCeiling.position.set(0, yBase + floor1H - 0.18, 0);
  group.add(innerCeiling);

  // 2. ILLUMINATED 12-PANEL ROSEWOOD `〈岳阳楼记〉` CARVED SCREEN (`紫檀金字雕屏`) in Center Hall
  const screenGroup = new THREE.Group();
  const scPed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 4.95), materials.darkEaveWood);
  scPed.position.y = 0.21;
  const scFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.05, 4.75), materials.gildedBronze);
  scFrame.position.y = 1.88;
  const scFace = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.86, 4.55), materials.yueyangLouJiScreen);
  scFace.position.y = 1.88;
  const scCrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 4.92), materials.gildedBronze);
  scCrest.position.y = 3.45;
  screenGroup.add(scPed, scFrame, scFace, scCrest);
  screenGroup.position.set(0.35, yBase + 0.02, 0);
  group.add(screenGroup);

  // 3. TWELVE INNER CATALPA COLUMNS (`十二梓柱`) supporting the 3D bay facade ring
  const c2X = [-5.0, 0, 5.0];
  const c2Z = [-6.2, -2.2, 2.2, 6.2];
  for (const x of c2X) {
    for (const z of c2Z) {
      if (x === 0 && Math.abs(z) < 5.0) continue;
      const base = createLotusColumnBase(THREE, materials, 0.26);
      base.position.set(x, yBase, z);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, floor1H + 4.4, 12), materials.nanmuPillar);
      col.position.set(x, yBase + (floor1H + 4.4) * 0.5 + 0.16, z);
      group.add(base, col);
    }
  }

  // 4. TWENTY-FOUR PERIMETER CRIMSON EAVE COLUMNS (`二十四朱漆檐柱`) on Carved Lotus Bases
  const col1X = [-7.0, -3.5, 0, 3.5, 7.0];
  const col1Z = [-8.6, -5.16, -1.72, 1.72, 5.16, 8.6];
  for (const x of col1X) {
    for (const z of col1Z) {
      if (Math.abs(x) < 6.9 && Math.abs(z) < 8.5) continue;
      const base = createLotusColumnBase(THREE, materials, 0.28);
      base.position.set(x, yBase, z);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, floor1H - 0.18, 12), materials.crimsonPillar);
      col.position.set(x, yBase + floor1H * 0.5 + 0.08, z);
      group.add(base, col);
    }
  }

  // 5. TRUE 3D OPEN-BAY `格扇门窗` FACADE (Wide-Open West & East Ceremonial Doors!)
  buildCarvedBayFacade(THREE, group, materials, {
    hx: 5.55,
    hz: 7.05,
    yBase: yBase + 0.04,
    height: floor1H - 0.45,
    baysX: 3,
    baysZ: 5,
    openCenterX: true,
  });

  // 6. OPEN-WORK `美人靠` SWAN-NECK VERANDA BALUSTRADES (gap at West & East central portals)
  buildMeirenkaoRailing(THREE, group, materials, {
    hx: 7.0,
    hz: 8.6,
    yBase: yBase + 0.04,
    height: 0.96,
    gapCenterX: 1.72,
  });

  // 7. CARVED FILIGREE `挂落` VALANCES & `雀替` SPARROW-BRACE BRACKETS under 1F Eave Beams
  buildQuetiAndGualuo(THREE, group, materials, {
    colX: col1X,
    colZ: col1Z,
    yBeam: yBase + floor1H - 0.56,
  });

  // 8. VERTICAL GILDED PILLAR COUPLETS (`洞庭天下水` / `岳阳天下楼`) on West-Facing Front Columns!
  const cplLeft = createCoupletBoard(THREE, materials, materials.coupletLeft, 0.44, 2.75);
  cplLeft.position.set(-7.26, yBase + 2.45, -1.72);
  const cplRight = createCoupletBoard(THREE, materials, materials.coupletRight, 0.44, 2.75);
  cplRight.position.set(-7.26, yBase + 2.45, 1.72);
  group.add(cplLeft, cplRight);

  // 9. STACKED MULTI-TIER POLYCHROME ARCHITRAVE (`大额枋 + 垫板 + 平板枋`)
  const addBeamRing = (hx, hz, yBeam, h, mat) => {
    const t = 0.36;
    const bW = new THREE.Mesh(new THREE.BoxGeometry(t, h, hz * 2 + t), mat);
    bW.position.set(-hx, yBeam, 0);
    const bE = new THREE.Mesh(new THREE.BoxGeometry(t, h, hz * 2 + t), mat);
    bE.position.set(hx, yBeam, 0);
    const bN = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + t, h, t), mat);
    bN.position.set(0, yBeam, -hz);
    const bS = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + t, h, t), mat);
    bS.position.set(0, yBeam, hz);
    group.add(bW, bE, bN, bS);
  };
  addBeamRing(7.0, 8.6, yBase + floor1H - 0.36, 0.48, materials.polychromeBeam);
  addBeamRing(7.08, 8.68, yBase + floor1H - 0.04, 0.16, materials.crimsonPillar);

  // 10. DENSE 1F BLOOMING PURE-TIMBER `如意斗拱` RING
  addRuyiDougongRing(THREE, group, materials, {
    hx: 7.05,
    hz: 8.65,
    yBase: yBase + floor1H + 0.02,
    countX: 7,
    countZ: 9,
    scale: 0.90,
    tiers: 3,
  });

  // 11. 1F CURVED GOLDEN GLAZED WAIST EAVE (`一层重檐飞檐`) + 3D INSTANCED TILE RIBS & `瓦当`/`滴水`
  const skirt1Cfg = {
    innerHX: 6.1,
    innerHZ: 7.5,
    outerHX: 9.75,
    outerHZ: 11.55,
    yInner: yBase + floor1H + 0.96,
    yOuter: yBase + floor1H - 0.04,
    sag: 0.24,
    cornerLift: 0.80,
    thickness: 0.15,
  };
  const skirt1 = new THREE.Mesh(createHollowEaveSkirtGeometry(THREE, skirt1Cfg), materials.goldenGlazedTile);
  group.add(skirt1);
  addSkirtTileRibsAndEaveDetails(THREE, group, materials, skirt1Cfg);
  addEmeraldEaveTrimBand(THREE, group, materials, {
    outerHX: skirt1Cfg.outerHX,
    outerHZ: skirt1Cfg.outerHZ,
    yOuter: skirt1Cfg.yOuter,
    cornerLift: skirt1Cfg.cornerLift,
    tubeRadius: 0.125,
  });

  // 1F Four Corner Bronze Wind Bells (`一层翼角铜铎`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBronzeWindBell(
        THREE,
        group,
        materials,
        sx * skirt1Cfg.outerHX * 1.06,
        skirt1Cfg.yOuter + skirt1Cfg.cornerLift - 0.06,
        sz * skirt1Cfg.outerHZ * 1.06
      );
    }
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 4: Second & Third Receding Timber Stories, Ornate `岳阳楼` Plaques,
//          2F 3D Tile-Ribbed Eave & Iconic 5-Tier Blooming 3F Ruyi Dougong
// ============================================================================

export function buildStage4UpperStoriesAndRuyiDougong(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_upper_stories_and_ruyi_dougong';

  const addBeamRing = (hx, hz, yBeam, h, mat) => {
    const t = 0.34;
    const bW = new THREE.Mesh(new THREE.BoxGeometry(t, h, hz * 2 + t), mat);
    bW.position.set(-hx, yBeam, 0);
    const bE = new THREE.Mesh(new THREE.BoxGeometry(t, h, hz * 2 + t), mat);
    bE.position.set(hx, yBeam, 0);
    const bN = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + t, h, t), mat);
    bN.position.set(0, yBeam, -hz);
    const bS = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + t, h, t), mat);
    bS.position.set(0, yBeam, hz);
    group.add(bW, bE, bN, bS);
  };

  // ==================== SECOND STORY (`二层观湖层`, y = 15.0 .. 19.35) ====================
  const y2 = 15.0;
  const h2 = 4.35;
  const hx2 = 6.0;
  const hz2 = 7.45;

  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(hx2 * 2 + 0.55, 0.30, hz2 * 2 + 0.55), materials.darkEaveWood);
  deck2.position.set(0, y2, 0);
  group.add(deck2);

  // 2F Perimeter Crimson Columns on Carved Bases
  const col2X = [-hx2, -2.0, 2.0, hx2];
  const col2Z = [-hz2, -3.72, 0, 3.72, hz2];
  for (const x of col2X) {
    for (const z of col2Z) {
      if (Math.abs(x) < hx2 - 0.1 && Math.abs(z) < hz2 - 0.1) continue;
      const base = createLotusColumnBase(THREE, materials, 0.24);
      base.position.set(x, y2 + 0.14, z);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, h2 - 0.20, 12), materials.crimsonPillar);
      col.position.set(x, y2 + h2 * 0.5 + 0.10, z);
      group.add(base, col);
    }
  }

  // 2F True 3D Open-Bay `格扇门窗`, Open-Work `美人靠` & Carved `挂落/雀替`
  buildCarvedBayFacade(THREE, group, materials, {
    hx: 4.85,
    hz: 6.15,
    yBase: y2 + 0.14,
    height: h2 - 0.52,
    baysX: 3,
    baysZ: 5,
    openCenterX: false,
  });
  buildMeirenkaoRailing(THREE, group, materials, {
    hx: hx2,
    hz: hz2,
    yBase: y2 + 0.15,
    height: 0.94,
    gapCenterX: 0,
  });
  buildQuetiAndGualuo(THREE, group, materials, {
    colX: col2X,
    colZ: col2Z,
    yBeam: y2 + h2 - 0.52,
  });

  // 2F Polychrome Architrave & Ornate Gilded `岳阳楼` Plaques (West & East)
  addBeamRing(hx2, hz2, y2 + h2 - 0.34, 0.44, materials.polychromeBeam);
  addBeamRing(hx2 + 0.08, hz2 + 0.08, y2 + h2 - 0.04, 0.15, materials.crimsonPillar);

  const plaqueW = createOrnatePlaque(THREE, materials, materials.plaqueYueyang, 3.65, 1.38);
  plaqueW.position.set(-hx2 - 0.36, y2 + h2 - 0.42, 0);
  plaqueW.rotation.z = -0.14; // Authentic slight downward tilt for ground/lake viewers
  const plaqueE = createOrnatePlaque(THREE, materials, materials.plaqueYueyang, 3.45, 1.28);
  plaqueE.position.set(hx2 + 0.36, y2 + h2 - 0.42, 0);
  plaqueE.rotation.y = Math.PI;
  plaqueE.rotation.z = 0.14;
  group.add(plaqueW, plaqueE);

  // 2F Dense Blooming Ruyi Dougong + 3D Tile-Ribbed Golden Waist Eave
  addRuyiDougongRing(THREE, group, materials, {
    hx: hx2 + 0.05,
    hz: hz2 + 0.05,
    yBase: y2 + h2 + 0.02,
    countX: 7,
    countZ: 9,
    scale: 0.92,
    tiers: 4,
  });

  const skirt2Cfg = {
    innerHX: 5.25,
    innerHZ: 6.45,
    outerHX: 8.75,
    outerHZ: 10.45,
    yInner: y2 + h2 + 0.94,
    yOuter: y2 + h2 - 0.02,
    sag: 0.24,
    cornerLift: 0.84,
    thickness: 0.15,
  };
  const skirt2 = new THREE.Mesh(createHollowEaveSkirtGeometry(THREE, skirt2Cfg), materials.goldenGlazedTile);
  group.add(skirt2);
  addSkirtTileRibsAndEaveDetails(THREE, group, materials, skirt2Cfg);
  addEmeraldEaveTrimBand(THREE, group, materials, {
    outerHX: skirt2Cfg.outerHX,
    outerHZ: skirt2Cfg.outerHZ,
    yOuter: skirt2Cfg.yOuter,
    cornerLift: skirt2Cfg.cornerLift,
    tubeRadius: 0.12,
  });

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBronzeWindBell(
        THREE,
        group,
        materials,
        sx * skirt2Cfg.outerHX * 1.06,
        skirt2Cfg.yOuter + skirt2Cfg.cornerLift - 0.06,
        sz * skirt2Cfg.outerHZ * 1.06
      );
    }
  }

  // ==================== THIRD STORY & SIGNATURE 5-TIER RUYI DOUGONG (`三层凌空阁`, y = 19.45 .. 24.30) ====================
  const y3 = 19.45;
  const h3 = 4.05;
  const hx3 = 5.20;
  const hz3 = 6.50;

  const deck3 = new THREE.Mesh(new THREE.BoxGeometry(hx3 * 2 + 0.48, 0.28, hz3 * 2 + 0.48), materials.darkEaveWood);
  deck3.position.set(0, y3, 0);
  group.add(deck3);

  const col3X = [-hx3, -1.75, 1.75, hx3];
  const col3Z = [-hz3, -3.25, 0, 3.25, hz3];
  for (const x of col3X) {
    for (const z of col3Z) {
      if (Math.abs(x) < hx3 - 0.1 && Math.abs(z) < hz3 - 0.1) continue;
      const base = createLotusColumnBase(THREE, materials, 0.22);
      base.position.set(x, y3 + 0.14, z);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, h3 - 0.20, 12), materials.crimsonPillar);
      col.position.set(x, y3 + h3 * 0.5 + 0.08, z);
      group.add(base, col);
    }
  }

  buildCarvedBayFacade(THREE, group, materials, {
    hx: 4.18,
    hz: 5.32,
    yBase: y3 + 0.14,
    height: h3 - 0.50,
    baysX: 3,
    baysZ: 5,
    openCenterX: false,
  });
  buildMeirenkaoRailing(THREE, group, materials, {
    hx: hx3,
    hz: hz3,
    yBase: y3 + 0.14,
    height: 0.90,
    gapCenterX: 0,
  });
  buildQuetiAndGualuo(THREE, group, materials, {
    colX: col3X,
    colZ: col3Z,
    yBeam: y3 + h3 - 0.50,
  });

  // Stacked Upper Architraves + Eave Purlin Belt
  addBeamRing(hx3, hz3, y3 + h3 - 0.34, 0.44, materials.polychromeBeam);
  addBeamRing(hx3 + 0.08, hz3 + 0.08, y3 + h3 - 0.02, 0.16, materials.crimsonPillar);

  // SIGNATURE 5-TIER BLOOMING PURE-TIMBER RUYI DOUGONG (`岳阳楼层叠绽放如意斗拱群`)
  addRuyiDougongRing(THREE, group, materials, {
    hx: hx3 + 0.06,
    hz: hz3 + 0.06,
    yBase: y3 + h3 + 0.02,
    countX: 8,
    countZ: 10,
    scale: 1.06,
    tiers: 5,
  });

  // Upper eave purlin (`挑檐枋`) resting atop the 5-tier blooming Ruyi brackets
  addBeamRing(hx3 + 1.15, hz3 + 1.15, y3 + h3 + 0.95, 0.26, materials.polychromeBeam);

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 5: China's Sole Surviving Ancient Pure-Timber General's Helmet Roof (`将军盔顶`)
//          with 3D Instanced Tile Ribs, Emerald Trim, 14-Part Chiwen & 24 Ridge Beasts
// ============================================================================

export function buildStage5GeneralHelmetRoof(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_general_helmet_roof';

  const cfg = {
    ridgeHX: 0.52,
    ridgeHZ: 3.25,
    outerHX: 9.55,
    outerHZ: 11.55,
    yEave: 24.30,
    riseY: 5.20,
    cornerLift: 1.04,
    thickness: 0.16,
    uSegs: 20,
    vSegs: 16,
  };

  // 1. Iconic S-Inflection Golden Glazed Helmet Roof Shell (`反曲穹隆黄琉璃将军盔顶`)
  const helmetGeo = createHelmetRoofGeometry(THREE, cfg);
  const helmetMesh = new THREE.Mesh(helmetGeo, materials.goldenGlazedTile);
  group.add(helmetMesh);

  // 2. 3D Instanced Cylindrical Tile Ribs, Emerald Eave Border, `瓦当`, `滴水` & Double-Tier Rafters
  addHelmetTileRibsAndEaveDetails(THREE, group, materials, cfg);

  // 3. Double-Beaded Emerald Glazed Eave Trim Band (`翡翠绿琉璃剪边`)
  addEmeraldEaveTrimBand(THREE, group, materials, {
    outerHX: cfg.outerHX,
    outerHZ: cfg.outerHZ,
    yOuter: cfg.yEave,
    cornerLift: cfg.cornerLift,
    flareScale: 0.086,
    tubeRadius: 0.14,
  });

  // 4. Sculpted Layered Main Ridge (`正脊`) with Emerald Floral Waist & Gilded Spine
  const ridgeTopY = cfg.yEave + cfg.riseY; // 29.50m
  const ridgeBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, cfg.ridgeHZ * 2.10), materials.greenRidgeGlaze);
  ridgeBase.position.set(0, ridgeTopY + 0.06, 0);
  const ridgeBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, cfg.ridgeHZ * 2.04), materials.goldRidgeGlaze);
  ridgeBody.position.set(0, ridgeTopY + 0.34, 0);
  const ridgeCrown = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, cfg.ridgeHZ * 1.98), materials.greenRidgeGlaze);
  ridgeCrown.position.set(0, ridgeTopY + 0.60, 0);
  const ridgeGoldLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, cfg.ridgeHZ * 1.96), materials.gildedBronze);
  ridgeGoldLine.position.set(0, ridgeTopY + 0.72, 0);
  group.add(ridgeBase, ridgeBody, ridgeCrown, ridgeGoldLine);

  // 5. Pair of 14-Part Sculpted Imperial `龙吻鸱尾` Dragon-Fish Finials at North & South Ridge Ends
  for (const sz of [-1, 1]) {
    const chiwen = createSculptedChiwen(THREE, materials, 1.08);
    chiwen.position.set(0, ridgeTopY + 0.48, sz * (cfg.ridgeHZ * 1.02));
    if (sz < 0) chiwen.rotation.y = Math.PI;
    group.add(chiwen);
  }

  // 6. Tiered Gilded `火焰宝瓶刹` Helmet Finial with Lotus-Petal Base & Flame Halo
  const finial = createBaoDingFinial(THREE, materials, 1.08);
  finial.position.set(0, ridgeTopY + 0.62, 0);
  group.add(finial);

  // 7. Four Sinuous S-Inflection Hip Ridges (`四条反曲垂脊`) + 24 Sculpted `骑凤仙人走兽`
  for (let sideIdx = 0; sideIdx < 4; sideIdx++) {
    const pts = [];
    const segs = 16;
    for (let i = 0; i <= segs; i++) {
      const [hx, hy, hz] = evalHelmetPoint(sideIdx, 0, i / segs, cfg);
      pts.push(new THREE.Vector3(hx, hy + 0.12, hz));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const hipRidge = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.165, 8, false), materials.greenRidgeGlaze);
    const hipGold = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.075, 6, false), materials.goldRidgeGlaze);
    hipGold.position.y = 0.11;
    group.add(hipRidge, hipGold);

    // Sculpted `骑凤仙人` + 5 mythical ridge beasts (`走兽`) marching down each flying helmet corner!
    const beastT = [0.95, 0.89, 0.83, 0.77, 0.71, 0.65];
    beastT.forEach((t, bIdx) => {
      const bp = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const isImmortal = bIdx === 0;
      const beast = createRidgeBeast(THREE, materials, isImmortal ? 0.96 : 0.78 - bIdx * 0.04, isImmortal);
      beast.position.set(bp.x, bp.y + 0.08, bp.z);
      beast.rotation.y = Math.atan2(tan.x, tan.z);
      group.add(beast);
    });

    // Corner bronze wind bell suspended from the soaring helmet tip
    const tip = pts[pts.length - 1];
    addBronzeWindBell(THREE, group, materials, tip.x * 1.01, tip.y - 0.14, tip.z * 1.01);
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 6: Flagship Flanking Pavilions (`三醉亭`, `仙梅亭`, `怀甫亭`),
//          East `巴陵胜状` Paifang & Hu-Xiang Curved-Roof Poetry Stele Corridors
// ============================================================================

export function buildStage6FlankingPavilionsAndEastAxis(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_pavilions_and_east_axis';

  // ==================== 1. NORTH WING: TWO-STORY `三醉亭` (Sanzui Pavilion, z = -24.5) ====================
  {
    const pav = new THREE.Group();
    const py = WALL_TOP_Y;

    // Stepped carved white-marble plinth + open-work balustrades
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.78, 8.6), materials.whiteMarble);
    plinth.position.y = 0.39;
    const plinthWaist = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.36, 8.15), materials.carvedMarbleRelief);
    plinthWaist.position.y = 0.38;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.95, 0.16, 8.75), materials.bluestonePaving);
    deck.position.y = 0.80;
    pav.add(plinth, plinthWaist, deck);

    buildOpenMarbleBalustrade(THREE, pav, materials, -3.9, -4.3, -3.9, 4.3, 0.86, { height: 0.78, postSpacing: 2.1 });
    buildOpenMarbleBalustrade(THREE, pav, materials, 3.9, -4.3, 3.9, -1.2, 0.86, { height: 0.78, postSpacing: 1.8 });
    buildOpenMarbleBalustrade(THREE, pav, materials, 3.9, 1.2, 3.9, 4.3, 0.86, { height: 0.78, postSpacing: 1.8 });
    buildOpenMarbleBalustrade(THREE, pav, materials, -3.9, -4.3, 3.9, -4.3, 0.86, { height: 0.78, postSpacing: 2.1 });
    buildOpenMarbleBalustrade(THREE, pav, materials, -3.9, 4.3, 3.9, 4.3, 0.86, { height: 0.78, postSpacing: 2.1 });

    // 1F Columns, 3D Open-Bay Lattice Facade, Open-Work `美人靠`, `挂落` & Mini Ruyi Dougong
    const c1X = [-2.9, 0, 2.9];
    const c1Z = [-3.3, 0, 3.3];
    for (const x of c1X) {
      for (const z of c1Z) {
        if (x === 0 && z === 0) continue;
        const b = createLotusColumnBase(THREE, materials, 0.20);
        b.position.set(x, 0.88, z);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.15, 10), materials.crimsonPillar);
        col.position.set(x, 2.52, z);
        pav.add(b, col);
      }
    }
    buildCarvedBayFacade(THREE, pav, materials, {
      hx: 2.2,
      hz: 2.55,
      yBase: 0.88,
      height: 2.95,
      baysX: 2,
      baysZ: 3,
      openCenterX: true,
    });
    buildMeirenkaoRailing(THREE, pav, materials, { hx: 2.9, hz: 3.3, yBase: 0.88, height: 0.80, gapCenterX: 1.1 });
    buildQuetiAndGualuo(THREE, pav, materials, { colX: c1X, colZ: c1Z, yBeam: 3.68 });
    addRuyiDougongRing(THREE, pav, materials, { hx: 2.92, hz: 3.32, yBase: 3.98, countX: 4, countZ: 5, scale: 0.62, tiers: 2 });

    // 1F 3D Tile-Ribbed Emerald Skirt Eave
    const s1Cfg = {
      innerHX: 2.65,
      innerHZ: 3.05,
      outerHX: 4.55,
      outerHZ: 5.05,
      yInner: 4.72,
      yOuter: 4.08,
      sag: 0.16,
      cornerLift: 0.42,
      thickness: 0.11,
    };
    pav.add(new THREE.Mesh(createHollowEaveSkirtGeometry(THREE, s1Cfg), materials.greenGlazedTile));
    addSkirtTileRibsAndEaveDetails(THREE, pav, materials, s1Cfg, {
      ribsPerLongSide: 18,
      ribsPerShortSide: 16,
      vSteps: 3,
      ribRadius: 0.052,
      rafterCountLong: 20,
      rafterCountShort: 16,
      isGreenRoof: true,
    });

    // Ornate `三醉亭` Plaque
    const pl = createOrnatePlaque(THREE, materials, materials.plaqueSanzui, 2.1, 0.82);
    pl.position.set(-3.12, 3.65, 0);
    pl.rotation.z = -0.10;
    pav.add(pl);

    // 2F Receding Story + 3D Tile-Ribbed Emerald Xieshan Roof (`重檐歇山顶`)
    const deck2 = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 5.9), materials.darkEaveWood);
    deck2.position.y = 4.76;
    pav.add(deck2);
    const c2X = [-2.25, 2.25];
    const c2Z = [-2.65, 0, 2.65];
    for (const x of c2X) {
      for (const z of c2Z) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 2.65, 10), materials.crimsonPillar);
        col.position.set(x, 6.15, z);
        pav.add(col);
      }
    }
    buildCarvedBayFacade(THREE, pav, materials, {
      hx: 1.85,
      hz: 2.25,
      yBase: 4.86,
      height: 2.45,
      baysX: 2,
      baysZ: 3,
      openCenterX: false,
    });
    buildMeirenkaoRailing(THREE, pav, materials, { hx: 2.25, hz: 2.65, yBase: 4.86, height: 0.78, gapCenterX: 0 });
    addRuyiDougongRing(THREE, pav, materials, { hx: 2.28, hz: 2.68, yBase: 7.42, countX: 4, countZ: 5, scale: 0.62, tiers: 3 });

    const topRoof = createXieshanRoof(THREE, materials, {
      hx: 3.95,
      hz: 4.55,
      height: 2.45,
      ridgeZ: 1.85,
      cornerLift: 0.48,
      roofMat: materials.greenGlazedTile,
      ridgeMat: materials.greenRidgeGlaze,
    });
    topRoof.position.y = 7.98;
    pav.add(topRoof);

    pav.position.set(-1.1, py, -24.5);
    group.add(pav);
  }

  // ==================== 2. SOUTH WING: DOUBLE-EAVE HEXAGONAL `仙梅亭` (Xianmei Pavilion, z = +24.5) ====================
  {
    const pav = new THREE.Group();
    const py = WALL_TOP_Y;

    // Stepped hexagonal carved marble plinth
    const hexBase1 = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.75, 0.45, 6), materials.whiteMarble);
    hexBase1.position.y = 0.225;
    const hexBase2 = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.35, 0.42, 6), materials.carvedMarbleRelief);
    hexBase2.position.y = 0.66;
    pav.add(hexBase1, hexBase2);

    // 6 Crimson Columns on Carved Lotus Bases + Hexagonal Open-Work `美人靠` & `挂落`
    const colR = 3.15;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const aNext = ((i + 1) / 6) * Math.PI * 2;
      const cx = Math.cos(a) * colR;
      const cz = Math.sin(a) * colR;
      const b = createLotusColumnBase(THREE, materials, 0.20);
      b.position.set(cx, 0.87, cz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.45, 10), materials.crimsonPillar);
      col.position.set(cx, 2.66, cz);
      pav.add(b, col);

      // Polychrome beam + filigree `挂落` + open-work marble bench balustrade on 5 of 6 sides (open West entry)
      const nx = Math.cos(aNext) * colR;
      const nz = Math.sin(aNext) * colR;
      const mx = (cx + nx) * 0.5;
      const mz = (cz + nz) * 0.5;
      const spanLen = Math.hypot(nx - cx, nz - cz);
      const yaw = Math.atan2(nx - cx, nz - cz);

      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, spanLen), materials.polychromeBeam);
      beam.position.set(mx, 4.18, mz);
      beam.rotation.y = yaw;
      const gualuo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, spanLen - 0.35), materials.ruyiDougongGold);
      gualuo.position.set(mx, 3.84, mz);
      gualuo.rotation.y = yaw;
      pav.add(beam, gualuo);

      if (i !== 2) {
        buildOpenMarbleBalustrade(THREE, pav, materials, cx * 1.18, cz * 1.18, nx * 1.18, nz * 1.18, 0.87, {
          height: 0.74,
          postSpacing: 1.9,
        });
      }
    }

    // Centerpiece: Ming-Era Fossilized Plum-Blossom Relic Stele (`仙梅枯梅石碑`) in Carved Rosewood Frame!
    const steleBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.44, 1.48), materials.whiteMarble);
    steleBase.position.y = 1.09;
    const steleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.15, 1.24), materials.darkEaveWood);
    steleFrame.position.y = 2.35;
    const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.92, 1.04), materials.xianmeiStone);
    steleSlab.position.y = 2.35;
    const steleCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 1.38), materials.gildedBronze);
    steleCap.position.y = 3.48;
    pav.add(steleBase, steleFrame, steleSlab, steleCap);

    // Ornate `仙梅亭` Plaque
    const pl = createOrnatePlaque(THREE, materials, materials.plaqueXianmei, 1.95, 0.76);
    pl.position.set(-3.18, 3.85, 0);
    pl.rotation.z = -0.10;
    pav.add(pl);

    // Double-Eave 3D Tile-Ribbed Hexagonal Spire Roofs (`六角重檐攒尖顶`)
    const lowerRoof = createHexagonalSpireRoof(THREE, materials, {
      radius: 4.85,
      height: 1.95,
      sag: 0.20,
      cornerLift: 0.44,
      roofMat: materials.greenGlazedTile,
      trimMat: materials.greenRidgeGlaze,
    });
    lowerRoof.position.y = 4.25;
    const upperDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 1.35, 6), materials.latticeWindow);
    upperDrum.position.y = 5.65;
    const upperRoof = createHexagonalSpireRoof(THREE, materials, {
      radius: 3.45,
      height: 2.75,
      sag: 0.24,
      cornerLift: 0.42,
      roofMat: materials.greenGlazedTile,
      trimMat: materials.greenRidgeGlaze,
    });
    upperRoof.position.y = 6.28;
    pav.add(lowerRoof, upperDrum, upperRoof);

    pav.position.set(-1.1, py, 24.5);
    group.add(pav);
  }

  // ==================== 3. LAKESIDE PROMONTORY: `怀甫亭` (Huaifu Pavilion, x = -13.8, z = +34.5) ====================
  {
    const pav = new THREE.Group();
    const baseRock = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.7, 2.15, 8), materials.redSandstone);
    baseRock.position.y = 1.05;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.65, 0.42, 6), materials.whiteMarble);
    deck.position.y = 2.32;
    pav.add(baseRock, deck);

    const colR = 2.95;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const aNext = ((i + 1) / 6) * Math.PI * 2;
      const cx = Math.cos(a) * colR;
      const cz = Math.sin(a) * colR;
      const b = createLotusColumnBase(THREE, materials, 0.18);
      b.position.set(cx, 2.53, cz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.25, 10), materials.crimsonPillar);
      col.position.set(cx, 4.22, cz);
      pav.add(b, col);

      const nx = Math.cos(aNext) * colR;
      const nz = Math.sin(aNext) * colR;
      const mx = (cx + nx) * 0.5;
      const mz = (cz + nz) * 0.5;
      const spanLen = Math.hypot(nx - cx, nz - cz);
      const yaw = Math.atan2(nx - cx, nz - cz);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, spanLen), materials.polychromeBeam);
      beam.position.set(mx, 5.68, mz);
      beam.rotation.y = yaw;
      pav.add(beam);

      if (i !== 0) {
        buildOpenMarbleBalustrade(THREE, pav, materials, cx * 1.24, cz * 1.24, nx * 1.24, nz * 1.24, 2.53, {
          height: 0.72,
          postSpacing: 1.8,
        });
      }
    }

    // Centerpiece: Engraved Du Fu `〈登岳阳楼〉` Calligraphy Stele (`诗圣杜甫碑`)
    const stelePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 1.38), materials.whiteMarble);
    stelePlinth.position.y = 2.74;
    const stele = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.25, 1.12), materials.dufuStele);
    stele.position.y = 4.02;
    const steleCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 1.28), materials.whiteMarble);
    steleCap.position.y = 5.22;
    pav.add(stelePlinth, stele, steleCap);

    const pl = createOrnatePlaque(THREE, materials, materials.plaqueHuaifu, 1.85, 0.72);
    pl.position.set(-2.98, 5.38, 0);
    pl.rotation.z = -0.10;
    pav.add(pl);

    const roof = createHexagonalSpireRoof(THREE, materials, {
      radius: 4.55,
      height: 2.85,
      sag: 0.26,
      cornerLift: 0.46,
      roofMat: materials.greenGlazedTile,
      trimMat: materials.greenRidgeGlaze,
    });
    roof.position.y = 5.82;
    pav.add(roof);

    pav.position.set(-13.8, SHORE_Y, 34.5);
    group.add(pav);
  }

  // ==================== 4. EAST CEREMONIAL AXIS: `巴陵胜状` FOUR-PILLAR SEVEN-EAVE PAIFANG ====================
  {
    const pf = new THREE.Group();
    const py = yueyangTerrainHeightAt(34.5, 0);

    // Raised bluestone ceremonial terrace
    const dais = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.48, 15.8), materials.whiteMarble);
    dais.position.y = 0.24;
    pf.add(dais);

    const zCols = [-6.2, -2.5, 2.5, 6.2];
    zCols.forEach((zc, idx) => {
      const h = idx === 1 || idx === 2 ? 7.6 : 6.0;
      // Sculpted white-marble `抱鼓石` drum-shaped stabilizing plinths clamping each pillar!
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.96), materials.whiteMarble);
      plinth.position.set(0, 0.80, zc);
      for (const sx of [-1, 1]) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12), materials.carvedMarbleRelief);
        drum.rotation.x = Math.PI * 0.5;
        drum.position.set(sx * 0.62, 1.05, zc);
        pf.add(drum);
      }
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, h, 12), materials.crimsonPillar);
      col.position.set(0, 0.48 + h * 0.5, zc);
      pf.add(plinth, col);
    });

    // Stacked polychrome lintels + filigree carved `花板` transoms + ornate `巴陵胜状` plaque
    const mainLintel1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 5.2), materials.polychromeBeam);
    mainLintel1.position.set(0, 5.35, 0);
    const mainLintel2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 5.2), materials.polychromeBeam);
    mainLintel2.position.set(0, 6.95, 0);
    const flowerBoard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, 4.6), materials.ruyiDougongGold);
    flowerBoard.position.set(0, 6.18, 0);
    pf.add(mainLintel1, mainLintel2, flowerBoard);

    for (const sx of [-1, 1]) {
      const pl = createOrnatePlaque(THREE, materials, materials.plaqueBaling, 3.85, 1.24);
      pl.position.set(sx * 0.34, 6.18, 0);
      if (sx > 0) pl.rotation.y = Math.PI;
      pf.add(pl);
    }

    for (const sz of [-1, 1]) {
      const sideLintel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.50, 3.8), materials.polychromeBeam);
      sideLintel.position.set(0, 4.78, sz * 4.35);
      const sideFlower = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.58, 3.2), materials.ruyiDougongGold);
      sideFlower.position.set(0, 5.36, sz * 4.35);
      pf.add(sideLintel, sideFlower);
    }

    // Mini Ruyi Dougong + 3D Tile-Ribbed Emerald `歇山顶` Main & Side Paifang Roofs
    addRuyiDougongRing(THREE, pf, materials, { hx: 0.42, hz: 2.55, yBase: 7.22, countX: 1, countZ: 4, scale: 0.55, tiers: 2 });
    const midRoof = createXieshanRoof(THREE, materials, {
      hx: 1.75,
      hz: 3.65,
      height: 1.75,
      ridgeZ: 2.15,
      cornerLift: 0.36,
      roofMat: materials.greenGlazedTile,
      ridgeMat: materials.greenRidgeGlaze,
    });
    midRoof.position.y = 7.72;
    pf.add(midRoof);

    for (const sz of [-1, 1]) {
      const sideRoof = createXieshanRoof(THREE, materials, {
        hx: 1.38,
        hz: 2.45,
        height: 1.28,
        ridgeZ: 1.25,
        cornerLift: 0.30,
        roofMat: materials.greenGlazedTile,
        ridgeMat: materials.greenRidgeGlaze,
      });
      sideRoof.position.set(0, 6.18, sz * 4.45);
      pf.add(sideRoof);
    }

    pf.position.set(34.5, py, 0);
    group.add(pf);
  }

  // ==================== 5. NORTH & SOUTH `湖湘诗碑长廊` (Curved-Roof Poetry Stele Corridors) ====================
  for (const sz of [-1, 1]) {
    const corr = new THREE.Group();
    const cy = yueyangTerrainHeightAt(24.0, sz * 18.5);
    const len = 23.0;

    const base = new THREE.Mesh(new THREE.BoxGeometry(len, 0.44, 4.2), materials.bluestonePaving);
    base.position.y = 0.22;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(len - 0.2, 3.25, 0.34), materials.whitePlasterWall);
    backWall.position.set(0, 1.85, sz * 1.78);
    corr.add(base, backWall);

    // 6 Mounted Engraved Ink-Black Hu-Xiang Calligraphy Steles (`历代咏岳阳楼诗碑`) per Corridor
    for (let i = 0; i < 6; i++) {
      const sx = -8.5 + i * 3.4;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.98, 0.14), materials.darkEaveWood);
      frame.position.set(sx, 1.82, sz * 1.56);
      const steleFace = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.80, 0.17), materials.corridorStele);
      steleFace.position.set(sx, 1.82, sz * 1.54);
      corr.add(frame, steleFace);
    }

    // Crimson front colonnade on stone bases + carved `美人靠` bench + polychrome lintel
    for (let i = -3; i <= 3; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.15, 10), materials.crimsonPillar);
      col.position.set(i * 3.4, 1.98, -sz * 1.65);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.24, 8), materials.whiteMarble);
      plinth.position.set(i * 3.4, 0.52, -sz * 1.65);
      corr.add(col, plinth);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(len - 0.6, 0.32, 0.26), materials.polychromeBeam);
    lintel.position.set(0, 3.45, -sz * 1.65);
    corr.add(lintel);

    // Proper Double-Slope Curved Grey-Tile Corridor Roof (`硬山小青瓦双坡顶`) + Upturned `马头墙` Gables
    for (const slopeSide of [-1, 1]) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(len + 1.2, 0.18, 2.75), materials.greyClayTile);
      slope.position.set(0, 3.92, slopeSide * 1.25);
      slope.rotation.x = slopeSide * 0.28;
      corr.add(slope);
    }
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(len + 1.3, 0.26, 0.30), materials.whitePlasterWall);
    ridge.position.set(0, 4.35, 0);
    corr.add(ridge);

    // Hu-Xiang White-Plaster Gable Walls with Grey Tile Coping (`马头墙山墙`) at both ends
    for (const ex of [-1, 1]) {
      const gable = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.25, 4.55), materials.whitePlasterWall);
      gable.position.set(ex * (len * 0.5 + 0.05), 2.35, 0);
      const gableCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 4.75), materials.greyClayTile);
      gableCap.position.set(ex * (len * 0.5 + 0.05), 4.52, 0);
      corr.add(gable, gableCap);
    }

    corr.position.set(24.0, cy, sz * 18.5);
    group.add(corr);
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 7: Dongting Sailboats, Soaring Lake Gulls, Carp, 72 Lanterns & Feathered Mist
// ============================================================================

export function buildStage7SailboatsGullsAndLanterns(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_sailboats_gulls_lanterns_mist';

  const animatedBoats = [];
  const animatedGulls = [];
  const animatedCarp = [];
  const animatedLanterns = [];
  const mistMeshes = [];

  // 1. Five Traditional Dongting Lake Ribbed-Sail Fishing Boats (`洞庭硬篷风帆渔舟`)
  const boatSpecs = [
    { x: -42.0, z: -26.0, rotY: 0.42, scale: 1.05, speed: 0.55, ampZ: 7.5, phase: 0.0 },
    { x: -58.0, z: 18.0, rotY: -0.35, scale: 1.15, speed: 0.48, ampZ: 9.0, phase: 1.6 },
    { x: -78.0, z: -8.0, rotY: 0.18, scale: 1.25, speed: 0.42, ampZ: 10.5, phase: 3.1 },
    { x: -48.0, z: 42.0, rotY: -0.62, scale: 0.98, speed: 0.60, ampZ: 6.5, phase: 4.4 },
    { x: -94.0, z: -44.0, rotY: 0.28, scale: 1.18, speed: 0.38, ampZ: 11.0, phase: 5.2 },
  ];
  for (const bs of boatSpecs) {
    const boat = createDongtingSailboat(THREE, materials, bs.scale);
    boat.position.set(bs.x, WATER_Y + 0.05, bs.z);
    boat.rotation.y = bs.rotY;
    group.add(boat);
    animatedBoats.push({
      mesh: boat,
      baseY: WATER_Y + 0.05,
      baseZ: bs.z,
      speed: bs.speed,
      ampZ: bs.ampZ,
      phase: bs.phase,
    });
  }

  // 2. Sixteen Soaring Dongting Lake Gulls (`沙鸥翔集`)
  for (let i = 0; i < 16; i++) {
    const gull = createLakeGull(THREE, materials);
    const orbitR = 26 + (i % 5) * 9.5;
    const baseY = 14.5 + (i % 6) * 3.8;
    const phase = (i / 16) * Math.PI * 2;
    gull.mesh.position.set(-32, baseY, 0);
    group.add(gull.mesh);
    animatedGulls.push({
      mesh: gull.mesh,
      wings: gull.wings,
      centerX: -36 - (i % 3) * 14,
      centerZ: (i % 2 === 0 ? -1 : 1) * 10,
      orbitR,
      baseY,
      speed: 0.24 + (i % 4) * 0.045,
      phase,
    });
  }

  // 3. Twelve Swimming Brocade Carp near Baling Ancient Ferry Steps (`锦鳞游泳`)
  for (let i = 0; i < 12; i++) {
    const carp = new THREE.Group();
    const mat = i % 2 === 0 ? materials.carpOrange : materials.carpGold;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 4, 6), mat);
    body.rotation.x = Math.PI * 0.5;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), mat);
    tail.rotation.x = -Math.PI * 0.5;
    tail.position.z = -0.26;
    carp.add(body, tail);
    carp.position.set(-22, WATER_Y - 0.14, 0);
    group.add(carp);
    animatedCarp.push({
      mesh: carp,
      cx: -23.5 - (i % 3) * 2.2,
      cz: -8 + (i % 5) * 4.0,
      r: 2.2 + (i % 3) * 0.9,
      speed: 0.55 + (i % 4) * 0.12,
      phase: i * 0.78,
    });
  }

  // 4. Seventy-Two Warm Palace & City-Wall Lanterns (`巴陵七十二盏宫灯`)
  const addLanternAt = (x, y, z, scale = 0.85, phase = 0) => {
    const l = createPalaceLantern(THREE, materials, scale);
    l.position.set(x, y, z);
    group.add(l);
    animatedLanterns.push({ mesh: l, phase });
  };

  // Main Tower 3 Tiers (40 lanterns)
  for (const sx of [-1, 1]) {
    for (const z of [-9.2, -3.5, 3.5, 9.2]) addLanternAt(sx * 8.65, 14.35, z, 0.88, z * 0.4 + sx);
    for (const z of [-7.8, 0, 7.8]) addLanternAt(sx * 7.65, 18.95, z, 0.84, z * 0.5);
    for (const z of [-7.2, 0, 7.2]) addLanternAt(sx * 7.15, 23.95, z, 0.82, z * 0.6);
  }
  for (const sz of [-1, 1]) {
    for (const x of [-4.2, 4.2]) {
      addLanternAt(x, 14.35, sz * 10.25, 0.88, x * 0.4);
      addLanternAt(x * 0.85, 18.95, sz * 9.05, 0.84, x * 0.5);
      addLanternAt(x * 0.80, 23.95, sz * 8.45, 0.82, x * 0.6);
    }
  }

  // Sanzui, Xianmei & Huaifu Pavilions (16 lanterns)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addLanternAt(-1.1 + sx * 3.9, WALL_TOP_Y + 3.88, -24.5 + sz * 3.9, 0.76, sx + sz);
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addLanternAt(-1.1 + Math.cos(a) * 4.25, WALL_TOP_Y + 4.05, 24.5 + Math.sin(a) * 4.25, 0.74, i);
    addLanternAt(-13.8 + Math.cos(a) * 3.95, SHORE_Y + 5.75, 34.5 + Math.sin(a) * 3.95, 0.72, i + 2);
  }

  // Baling City Wall West Battlement Lantern Posts (8 sculpted posts)
  for (const lz of [-48, -38, -14, -7, 7, 14, 38, 48]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.45, 8), materials.crimsonPillar);
    post.position.set(-7.2, WALL_TOP_Y + 1.22, lz);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.06), materials.gildedBronze);
    arm.position.set(-7.6, WALL_TOP_Y + 2.38, lz);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), materials.gildedBronze);
    finial.position.set(-7.2, WALL_TOP_Y + 2.50, lz);
    group.add(post, arm, finial);
    addLanternAt(-7.98, WALL_TOP_Y + 2.35, lz, 0.78, lz * 0.3);
  }

  // East Plaza Paifang Lanterns
  const plazaY = yueyangTerrainHeightAt(34.5, 0);
  for (const lz of [-5.2, -2.0, 2.0, 5.2]) {
    addLanternAt(34.5, plazaY + 5.25, lz, 0.82, lz);
  }

  // 5. Soft Feathered Dongting Lake Mist Ribbons (`洞庭烟波云岚`, feathered alphaMap)
  const mistSpecs = [
    { x: -136, y: 10.5, z: -48, w: 150, h: 24, rotY: 1.48 },
    { x: -144, y: 12.0, z: 32, w: 162, h: 26, rotY: 1.62 },
    { x: -128, y: 9.5, z: 104, w: 145, h: 22, rotY: 1.38 },
    { x: -132, y: 11.0, z: -112, w: 148, h: 24, rotY: 1.72 },
  ];
  mistSpecs.forEach((ms, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), materials.lakeMist);
    m.position.set(ms.x, ms.y, ms.z);
    m.rotation.y = ms.rotY;
    m.renderOrder = 4;
    group.add(m);
    mistMeshes.push({ mesh: m, baseZ: ms.z, phase: i * 1.5 });
  });

  return { group, animatedBoats, animatedGulls, animatedCarp, animatedLanterns, mistMeshes };
}
