/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * Complete 7-Stage Procedural Architectural & Landscape Builders
 *
 * Orientation & Elevations:
 *   - `-X`: Vast Dongting Lake (`八百里洞庭湖`) & distant Junshan Island (`青螺君山岛`)
 *   - `+X`: Baling Ancient City Park East Axis (`巴陵胜状牌坊` & `湖湘碑廊`)
 *   - `±Z`: North–South Baling Ancient City Wall (`巴陵古城墙`), Sanzui Pavilion (`-Z`) & Xianmei Pavilion (`+Z`)
 *   - `WATER_Y = 0.0`, Shore Plaza = `1.5m`, City Wall Deck = `8.4m`, Sumeru Plinth = `9.8m`,
 *     1F Eave = `14.8m`, 2F Eave = `19.2m`, 3F Ruyi-Dougong & Helmet Eave = `24.4m`, BaoDing Finial Tip = `31.4m`
 */

import {
  enableShadows,
  helmetProfileY,
  helmetBellyFlare,
  createHelmetRoofGeometry,
  createHollowEaveSkirtGeometry,
  addEmeraldEaveTrimBand,
  createSculptedChiwen,
  createBaoDingFinial,
  addBronzeWindBell,
  addRuyiDougongRing,
  addFourSideRafters,
  createHexagonalSpireRoof,
  createXieshanRoof,
  createPalaceLantern,
  createDongtingSailboat,
  createLakeGull,
  createAncientCamphor,
  createLakesideWillow,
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
  // Subtle shoreline curve along x ≈ -15
  const shoreX = -15.5 + Math.sin(z * 0.022) * 2.8;
  if (x < shoreX - 3.5) {
    // Lakebed plunging smoothly below WATER_Y
    const d = smoothstep(shoreX - 3.5, shoreX - 28.0, x);
    return -0.6 - d * 3.4;
  }
  const bankBlend = smoothstep(shoreX - 3.5, shoreX + 2.5, x);
  // Gentle rise toward eastern Baling bluff & park hillocks
  const eastPark = smoothstep(14, 72, x) * 2.4;
  const farEastHill = smoothstep(72, 165, x) * 14.0 + Math.sin(z * 0.04) * smoothstep(70, 150, x) * 3.2;
  const bluffY = SHORE_Y + eastPark + farEastHill;
  return -0.6 + bankBlend * (bluffY - -0.6);
}

export function yueyangHeightAt(x, z) {
  const g = yueyangTerrainHeightAt(x, z);
  // Baling City Wall rampart promenade
  if (Math.abs(x) <= 9.2 && Math.abs(z) <= 60.0) {
    return Math.max(g, WALL_TOP_Y);
  }
  return g;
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
  return group;
}

// ============================================================================
// STAGE 1: Dongting Lake, Baling Shoreline Embankment, Junshan Island & Flora
// ============================================================================

export function buildStage1DongtingAndShore(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_dongting_lake_and_shore';
  const swayTargets = [];

  // 1. Vertex-Colored Baling Lakeshore & Eastern Park Terrain
  const terrainGeo = new THREE.PlaneGeometry(460, 420, 140, 128);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);

  const colLakeBed = new THREE.Color(0x284044);
  const colSand = new THREE.Color(0x8a8272);
  const colPlaza = new THREE.Color(0x7e8382);
  const colGrass = new THREE.Color(0x3f6d3c);
  const colHill = new THREE.Color(0x2f5a38);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = yueyangTerrainHeightAt(vx, vz);
    pos.setY(i, vy);

    if (vy < -0.2) {
      tmp.copy(colLakeBed);
    } else if (vy < 0.85) {
      tmp.copy(colSand);
    } else if (vx > -14 && vx < 58 && Math.abs(vz) < 42) {
      const pBlend = smoothstep(42, 20, Math.abs(vz)) * smoothstep(58, 22, vx);
      tmp.copy(colGrass).lerp(colPlaza, pBlend * 0.62);
    } else if (vx > 75) {
      tmp.copy(colHill);
    } else {
      tmp.copy(colGrass);
    }
    const shade = 0.88 + 0.14 * Math.sin(vx * 0.045 + vz * 0.04);
    cols[i * 3] = tmp.r * shade;
    cols[i * 3 + 1] = tmp.g * shade;
    cols[i * 3 + 2] = tmp.b * shade;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.terrain);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Vast Animated Dongting Lake Water (`八百里洞庭烟波`)
  const waterGeo = new THREE.PlaneGeometry(520, 620, 64, 64);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.dongtingWater);
  waterMesh.position.set(-235, WATER_Y, 0);
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // 3. Baling Red-Sandstone & Granite Wave-Breaking Embankment + Ancient Ferry Steps (`巴陵古渡亲水石阶`)
  const embankment = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 148), materials.redSandstone);
  embankment.position.set(-14.6, 0.35, 0);
  embankment.receiveShadow = true;
  const coping = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 148.5), materials.bluestonePaving);
  coping.position.set(-14.6, SHORE_Y + 0.12, 0);
  coping.receiveShadow = true;
  group.add(embankment, coping);

  // Lakeside stone promenade & ancient ferry landing steps descending into Dongting Lake
  const ferrySteps = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.28 + (6 - i) * 0.22, 12.5),
      i % 2 === 0 ? materials.bluestonePaving : materials.redSandstone
    );
    step.position.set(-16.2 - i * 0.55, SHORE_Y - 0.15 - i * 0.24, 0);
    ferrySteps.add(step);
  }
  for (const sz of [-6.0, 6.0]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.95, 8), materials.whiteMarble);
    bollard.position.set(-19.4, 0.52, sz);
    ferrySteps.add(bollard);
  }
  enableShadows(ferrySteps);
  group.add(ferrySteps);

  // Stone lakeshore balustrade flanking the ferry dock
  for (const segZ of [-48, -28, 28, 48]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 16.0), materials.whiteMarble);
    rail.position.set(-16.0, SHORE_Y + 0.56, segZ);
    group.add(rail);
    for (const pOff of [-7.8, 0, 7.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.42), materials.whiteMarble);
      post.position.set(-16.0, SHORE_Y + 0.72, segZ + pOff);
      group.add(post);
    }
  }

  // 4. Distant Emerald Junshan Island (`白银盘里一青螺 · 君山岛`)
  group.add(createJunshanIsland(THREE, materials));

  // 5. Ancient Hunan Camphors, Lakeside Weeping Willows & Instanced Xiangfei Bamboo Groves
  const camphorCoords = [
    [20.5, -24.0, 1.18],
    [22.0, 26.5, 1.24],
    [34.0, -34.0, 1.12],
    [36.5, 34.5, 1.16],
    [48.0, -20.0, 1.28],
    [50.0, 22.0, 1.20],
    [-11.5, -48.0, 1.05],
    [-11.5, 48.0, 1.08],
  ];
  for (const [cx, cz, sc] of camphorCoords) {
    const tree = createAncientCamphor(THREE, materials, sc);
    tree.position.set(cx, yueyangTerrainHeightAt(cx, cz) - 0.15, cz);
    tree.rotation.y = hash2(cx, cz) * Math.PI * 2;
    group.add(tree);
    swayTargets.push({ mesh: tree, speed: 0.75 + hash2(cx, 2) * 0.4, amp: 0.012, phase: cx });
  }

  const willowCoords = [
    [-13.8, -16.0, 1.05],
    [-13.8, 17.5, 1.02],
    [-13.8, -36.5, 1.10],
    [-13.8, 38.0, 1.08],
    [-13.8, 56.0, 0.96],
    [-13.8, -56.0, 0.98],
  ];
  for (const [wx, wz, sc] of willowCoords) {
    const wTree = createLakesideWillow(THREE, materials, sc);
    wTree.position.set(wx, SHORE_Y + 0.05, wz);
    wTree.rotation.y = Math.PI;
    group.add(wTree);
    swayTargets.push({ mesh: wTree, speed: 1.15 + hash2(wz, 3) * 0.4, amp: 0.024, phase: wz });
  }

  // Instanced Xiangfei Bamboo Groves (`湘妃斑竹林`) along the park edges
  const bambooSpots = [
    [16, -40], [18, 42], [28, -46], [30, 48], [44, -36], [46, 38], [-12, -62], [-12, 62],
  ];
  const culmTotal = bambooSpots.length * 10;
  const culmGeo = new THREE.CylinderGeometry(0.055, 0.08, 6.8, 6);
  culmGeo.translate(0, 3.4, 0);
  const leafGeo = new THREE.ConeGeometry(1.1, 2.5, 6);
  leafGeo.translate(0, 6.1, 0);
  const culmInst = new THREE.InstancedMesh(culmGeo, materials.bambooCulm, culmTotal);
  const leafMat = materials.foliageCanopy.clone();
  const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, culmTotal);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  let bi = 0;
  for (const [sx, sz] of bambooSpots) {
    for (let k = 0; k < 10; k++) {
      const ox = sx + (hash2(sx + k, sz) - 0.5) * 4.2;
      const oz = sz + (hash2(sz, sx + k * 3) - 0.5) * 4.2;
      const gy = yueyangTerrainHeightAt(ox, oz) - 0.1;
      dummy.position.set(ox, gy, oz);
      dummy.rotation.set((hash2(k, ox) - 0.5) * 0.14, hash2(ox, k) * Math.PI * 2, (hash2(oz, k) - 0.5) * 0.14);
      dummy.scale.setScalar(0.82 + hash2(ox, oz) * 0.42);
      dummy.updateMatrix();
      culmInst.setMatrixAt(bi, dummy.matrix);
      leafInst.setMatrixAt(bi, dummy.matrix);
      cTmp.setHSL(0.28 + hash2(bi, 2.1) * 0.04, 0.44, 0.27 + hash2(bi, 5.4) * 0.09);
      leafInst.setColorAt(bi, cTmp);
      bi++;
    }
  }
  culmInst.instanceMatrix.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;
  if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
  culmInst.computeBoundingSphere();
  leafInst.computeBoundingSphere();
  culmInst.castShadow = true;
  leafInst.castShadow = true;
  group.add(culmInst, leafInst);

  return { group, swayTargets };
}

// ============================================================================
// STAGE 2: Baling Ancient City Wall, Yuezhou West Gate & White-Marble Plinth
// ============================================================================

export function buildStage2BalingCityWall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_baling_city_wall_and_plinth';

  // 1. Main Battered Baling Ancient City Wall (`巴陵古城墙`, z ∈ [-56, +56], top y = WALL_TOP_Y)
  const wallH = WALL_TOP_Y - SHORE_Y;

  // Red-sandstone battered base plinth along the entire wall
  const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(17.4, 1.8, 112.0), materials.redSandstone);
  baseFoot.position.set(0, SHORE_Y + 0.9, 0);
  group.add(baseFoot);

  // Split central city wall around the West Gate arched tunnel (`z ∈ [-3.1, +3.1]`)
  for (const sz of [-1, 1]) {
    const wingLen = 52.8;
    const wingZ = sz * (3.1 + wingLen * 0.5);
    const wingWall = new THREE.Mesh(
      new THREE.BoxGeometry(16.2, wallH - 1.4, wingLen),
      materials.balingCityBrick
    );
    wingWall.position.set(0, SHORE_Y + 1.4 + (wallH - 1.4) * 0.5, wingZ);
    group.add(wingWall);

    // Protruding City Wall Watch Bastions (`城墙马面敌台`) at z = ±24.5 (supporting Sanzui & Xianmei Pavilions!)
    const bastion = new THREE.Mesh(
      new THREE.BoxGeometry(18.8, wallH, 13.8),
      materials.balingCityBrick
    );
    bastion.position.set(-1.1, SHORE_Y + wallH * 0.5, sz * 24.5);
    group.add(bastion);

    // Terminal North & South Bastion Turrets at z = ±55
    const endBastion = new THREE.Mesh(
      new THREE.BoxGeometry(18.0, wallH + 0.4, 8.6),
      materials.balingCityBrick
    );
    endBastion.position.set(-0.5, SHORE_Y + (wallH + 0.4) * 0.5, sz * 55.0);
    group.add(endBastion);
  }

  // Central West Gate Bridge-Deck spanning over the arched tunnel (`岳州西门拱券城门洞`)
  const gateLintel = new THREE.Mesh(new THREE.BoxGeometry(17.8, 2.35, 6.4), materials.balingCityBrick);
  gateLintel.position.set(0, WALL_TOP_Y - 1.18, 0);
  group.add(gateLintel);

  // Red-sandstone semicircular arch voussoirs on West (-X) and East (+X) gate faces
  for (const sx of [-1, 1]) {
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.42, 8, 20, Math.PI),
      materials.redSandstone
    );
    archRing.rotation.y = Math.PI * 0.5;
    archRing.position.set(sx * 8.92, SHORE_Y + 2.75, 0);
    group.add(archRing);

    for (const sz of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.95, 0.85), materials.redSandstone);
      jamb.position.set(sx * 8.90, SHORE_Y + 1.45, sz * 3.05);
      group.add(jamb);
    }

    // Carved stone plaque above gate arch (`岳州西门`)
    const gatePlaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 3.2), materials.redSandstone);
    gatePlaqueFrame.position.set(sx * 9.02, WALL_TOP_Y - 1.12, 0);
    const gatePlaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 0.82), materials.plaqueWestGate);
    gatePlaqueFace.position.set(sx * 9.18, WALL_TOP_Y - 1.12, 0);
    gatePlaqueFace.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    group.add(gatePlaqueFrame, gatePlaqueFace);
  }

  // Open Bronze-Studded Crimson City Gate Doors inside the vaulted tunnel
  for (const sz of [-1, 1]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.2, 2.4), materials.crimsonPillar);
    door.position.set(-4.2, SHORE_Y + 2.1, sz * 2.85);
    door.rotation.y = sz * 1.18;
    group.add(door);
  }

  // Central Tower Bastion Wing Extension supporting Yueyang Tower
  const centerBastion = new THREE.Mesh(new THREE.BoxGeometry(20.6, wallH, 23.6), materials.balingCityBrick);
  centerBastion.position.set(-0.6, SHORE_Y + wallH * 0.5, 0);
  // Hollow out central tunnel look with recessed dark vault liner on west/east? Keep centerBastion flanking tunnel cleanly!
  // Instead of a solid box blocking the tunnel, place flanking buttress piers around z ∈ [-3.1, +3.1]:
  group.remove(centerBastion);
  for (const sz of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(20.6, wallH, 8.8), materials.balingCityBrick);
    pier.position.set(-0.6, SHORE_Y + wallH * 0.5, sz * 7.5);
    group.add(pier);
  }

  // Continuous Stone-Paved City Wall Top Deck (`城墙青石马道`)
  const wallDeck = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.32, 114.0), materials.bluestonePaving);
  wallDeck.position.set(0, WALL_TOP_Y - 0.14, 0);
  const centerDeck = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.34, 24.4), materials.bluestonePaving);
  centerDeck.position.set(-0.6, WALL_TOP_Y - 0.12, 0);
  group.add(wallDeck, centerDeck);

  // Crenellated Battlements (`巴陵古城雉堞垛口`) along the Western (Dongting Lake) parapet
  for (let z = -54; z <= 54; z += 3.0) {
    if (Math.abs(z) < 12.2 || Math.abs(Math.abs(z) - 24.5) < 6.8) continue;
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.18, 1.75), materials.balingCityBrick);
    merlon.position.set(-8.0, WALL_TOP_Y + 0.58, z);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 1.88), materials.bluestonePaving);
    cap.position.set(-8.0, WALL_TOP_Y + 1.22, z);
    group.add(merlon, cap);
  }
  // Low Eastern inner city-wall parapet wall
  for (const segZ of [-40, -16, 16, 40]) {
    const innerRail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 16.0), materials.balingCityBrick);
    innerRail.position.set(8.0, WALL_TOP_Y + 0.42, segZ);
    group.add(innerRail);
  }

  // Eastern Ceremonial Stone Staircases ascending from Baling Park up to the City Wall (`登城石阶`)
  for (const sz of [-1, 1]) {
    const stairSteps = 18;
    const totalRise = WALL_TOP_Y - SHORE_Y;
    for (let i = 0; i < stairSteps; i++) {
      const f = i / stairSteps;
      const st = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, totalRise * (1 - f) + 0.35, 3.6),
        i % 2 === 0 ? materials.bluestonePaving : materials.redSandstone
      );
      st.position.set(8.6 + i * 0.56, SHORE_Y + (totalRise * (1 - f)) * 0.5, sz * 15.2);
      group.add(st);
    }
  }

  // 2. White-Marble & Granite Sumeru Plinth (`岳阳楼须弥台基`, y = 8.4 -> 9.8)
  const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.52, 20.6), materials.whiteMarble);
  plinthBase.position.set(0, WALL_TOP_Y + 0.26, 0);
  const plinthWaist = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.46, 19.8), materials.redSandstone);
  plinthWaist.position.set(0, WALL_TOP_Y + 0.75, 0);
  const plinthTop = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.42, 20.4), materials.whiteMarble);
  plinthTop.position.set(0, WALL_TOP_Y + 1.19, 0);
  group.add(plinthBase, plinthWaist, plinthTop);

  // Carved White-Marble Balustrades around the Sumeru Plinth (`须弥座望柱栏杆`)
  const addBalustradeRun = (x0, z0, x1, z1, count) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const midX = (x0 + x1) * 0.5;
    const midZ = (z0 + z1) * 0.5;
    const ang = Math.atan2(x1 - x0, z1 - z0);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, len), materials.whiteMarble);
    panel.position.set(midX, PLINTH_TOP_Y + 0.42, midZ);
    panel.rotation.y = ang;
    group.add(panel);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const px = x0 + (x1 - x0) * t;
      const pz = z0 + (z1 - z0) * t;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.10, 0.30), materials.whiteMarble);
      post.position.set(px, PLINTH_TOP_Y + 0.55, pz);
      const lotusCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), materials.whiteMarble);
      lotusCap.position.set(px, PLINTH_TOP_Y + 1.14, pz);
      group.add(post, lotusCap);
    }
  };
  // West & East sides with central entrance gaps
  addBalustradeRun(-8.4, -9.9, -8.4, -2.2, 4);
  addBalustradeRun(-8.4, 2.2, -8.4, 9.9, 4);
  addBalustradeRun(8.4, -9.9, 8.4, -2.2, 4);
  addBalustradeRun(8.4, 2.2, 8.4, 9.9, 4);
  // North & South sides
  addBalustradeRun(-8.4, -9.9, 8.4, -9.9, 6);
  addBalustradeRun(-8.4, 9.9, 8.4, 9.9, 6);

  // Small marble entry steps on West and East plinth approaches
  for (const sx of [-1, 1]) {
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35 * (4 - s), 4.2), materials.whiteMarble);
      step.position.set(sx * (8.6 + s * 0.42), WALL_TOP_Y + 0.175 * (4 - s), 0);
      group.add(step);
    }
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 3: Four Sky-Piercing Nanmu Pillars, First-Floor Hall & First Waist Eave
// ============================================================================

export function buildStage3FourPillarsAndFirstFloor(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_four_pillars_and_first_floor';

  // 1. FOUR MONUMENTAL SKY-PIERCING GOLDEN-NANMU PILLARS (`四柱通天金丝楠木巨柱`)
  // Rising straight from PLINTH_TOP_Y (9.8m) all the way up to the Helmet Roof timber core (25.6m)!
  const mainPillarH = 15.8;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * 2.55;
      const pz = sz * 3.15;
      const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.36, 12), materials.whiteMarble);
      drumBase.position.set(px, PLINTH_TOP_Y + 0.18, pz);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, mainPillarH, 14),
        materials.nanmuPillar
      );
      pillar.position.set(px, PLINTH_TOP_Y + 0.36 + mainPillarH * 0.5, pz);
      group.add(drumBase, pillar);
    }
  }

  // 2. Interior Carved Rosewood Screen of Fan Zhongyan's `〈岳阳楼记〉` (`紫檀金字雕屏`)
  const screenBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 4.4), materials.crimsonPillar);
  screenBase.position.set(1.2, PLINTH_TOP_Y + 0.21, 0);
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, 4.1), materials.crimsonPillar);
  screenFrame.position.set(1.2, PLINTH_TOP_Y + 2.0, 0);
  const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 2.85), materials.yueyangLouJiScreen);
  screenFront.position.set(1.07, PLINTH_TOP_Y + 2.0, 0);
  screenFront.rotation.y = -Math.PI * 0.5;
  const screenBack = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 2.85), materials.yueyangLouJiScreen);
  screenBack.position.set(1.33, PLINTH_TOP_Y + 2.0, 0);
  screenBack.rotation.y = Math.PI * 0.5;
  group.add(screenBase, screenFrame, screenFront, screenBack);

  // 3. First-Floor 20 Perimeter Crimson Eave Columns (`一层外檐朱漆柱廊`)
  const f1H = 4.65;
  const hx1 = 6.95;
  const hz1 = 8.45;
  const colPositions1 = [];
  const xs1 = [-hx1, -hx1 * 0.5, 0, hx1 * 0.5, hx1];
  const zs1 = [-hz1, -hz1 * 0.58, -hz1 * 0.22, hz1 * 0.22, hz1 * 0.58, hz1];

  for (const x of xs1) {
    for (const z of [-hz1, hz1]) colPositions1.push([x, z]);
  }
  for (const z of zs1.slice(1, -1)) {
    for (const x of [-hx1, hx1]) colPositions1.push([x, z]);
  }
  for (const [cx, cz] of colPositions1) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.28, 10), materials.whiteMarble);
    base.position.set(cx, PLINTH_TOP_Y + 0.14, cz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, f1H, 10), materials.crimsonPillar);
    col.position.set(cx, PLINTH_TOP_Y + 0.28 + f1H * 0.5, cz);
    group.add(base, col);
  }

  // First-Floor Recessed Carved Lattice Core Wall (`一层明间格扇花窗`)
  const core1 = new THREE.Mesh(new THREE.BoxGeometry(10.6, f1H - 0.15, 13.4), materials.latticeWindow);
  core1.position.set(0, PLINTH_TOP_Y + (f1H - 0.15) * 0.5, 0);
  group.add(core1);

  // Polychrome Architrave Beams (`青绿旋子额枋`) along First-Floor Perimeter
  const beamY1 = PLINTH_TOP_Y + f1H - 0.12;
  for (const sz of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(hx1 * 2 + 0.4, 0.52, 0.34), materials.polychromeBeam);
    b.position.set(0, beamY1, sz * hz1);
    group.add(b);
  }
  for (const sx of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, hz1 * 2 + 0.4), materials.polychromeBeam);
    b.position.set(sx * hx1, beamY1, 0);
    group.add(b);
  }

  // First-Floor Crimson Swan-Neck Veranda Railings (`一层美人靠朱栏`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 6.2), materials.crimsonPillar);
      r.position.set(sx * hx1, PLINTH_TOP_Y + 0.52, sz * 5.2);
      group.add(r);
    }
  }
  for (const sz of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(hx1 * 2 - 0.4, 0.88, 0.16), materials.crimsonPillar);
    r.position.set(0, PLINTH_TOP_Y + 0.52, sz * hz1);
    group.add(r);
  }

  // First-Floor Ruyi-Dougong Brackets (`一层斗拱`) + Swept Golden-Glazed First Waist Eave (`一层重檐`)
  const yEave1 = 14.55;
  addRuyiDougongRing(THREE, group, materials, {
    hx: hx1,
    hz: hz1,
    yTop: yEave1 + 0.15,
    countX: 5,
    countZ: 6,
    deepCantilever: 0.82,
  });

  const eave1Geo = createHollowEaveSkirtGeometry(THREE, {
    innerHX: 5.75,
    innerHZ: 7.05,
    outerHX: 9.65,
    outerHZ: 11.45,
    yInner: 16.05,
    yOuter: yEave1,
    cornerLift: 0.78,
    thickness: 0.12,
  });
  group.add(new THREE.Mesh(eave1Geo, materials.goldenGlazedTile));
  addEmeraldEaveTrimBand(THREE, group, materials, {
    outerHX: 9.65,
    outerHZ: 11.45,
    yEave: yEave1,
    cornerLift: 0.78,
  });
  addFourSideRafters(THREE, group, materials, { outerHX: 9.45, outerHZ: 11.25, yEave: yEave1 });

  // Four diagonal golden hip ridges + wind bells on First Waist Eave
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 5.75, 16.10, sz * 7.05),
        new THREE.Vector3(sx * 8.15, 15.05, sz * 9.75),
        new THREE.Vector3(sx * 9.65 * 1.072, yEave1 + 0.82, sz * 11.45 * 1.072),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.085, 6, false), materials.goldRidgeGlaze));
      addBronzeWindBell(THREE, group, materials, sx * 9.65 * 1.04, yEave1 + 0.68, sz * 11.45 * 1.04);
    }
  }

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 4: Second & Third Stories, Golden `岳阳楼` Plaques & Layering Ruyi Dougong
// ============================================================================

export function buildStage4UpperStoriesAndRuyiDougong(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_upper_stories_and_ruyi_dougong';

  // --- SECOND STORY (`二层明间与回廊`, y = 15.70 -> 19.35) ---
  const y2Base = 15.70;
  const f2H = 3.55;
  const hx2 = 5.65;
  const hz2 = 6.95;

  const floor2 = new THREE.Mesh(new THREE.BoxGeometry(hx2 * 2 + 0.5, 0.28, hz2 * 2 + 0.5), materials.crimsonPillar);
  floor2.position.set(0, y2Base, 0);
  group.add(floor2);

  const core2 = new THREE.Mesh(new THREE.BoxGeometry(8.5, f2H - 0.15, 11.0), materials.latticeWindow);
  core2.position.set(0, y2Base + (f2H - 0.15) * 0.5, 0);
  group.add(core2);

  // Second-floor crimson colonnade + viewing veranda railings
  const xs2 = [-hx2, -hx2 * 0.46, hx2 * 0.46, hx2];
  const zs2 = [-hz2, -hz2 * 0.52, 0, hz2 * 0.52, hz2];
  for (const x of xs2) {
    for (const z of [-hz2, hz2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, f2H, 10), materials.crimsonPillar);
      col.position.set(x, y2Base + f2H * 0.5, z);
      group.add(col);
    }
  }
  for (const z of zs2.slice(1, -1)) {
    for (const x of [-hx2, hx2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, f2H, 10), materials.crimsonPillar);
      col.position.set(x, y2Base + f2H * 0.5, z);
      group.add(col);
    }
  }
  for (const sx of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, hz2 * 2), materials.crimsonPillar);
    r.position.set(sx * hx2, y2Base + 0.52, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, hz2 * 2 + 0.3), materials.polychromeBeam);
    beam.position.set(sx * hx2, y2Base + f2H - 0.12, 0);
    group.add(r, beam);
  }
  for (const sz of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(hx2 * 2, 0.85, 0.14), materials.crimsonPillar);
    r.position.set(0, y2Base + 0.52, sz * hz2);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(hx2 * 2 + 0.3, 0.48, 0.32), materials.polychromeBeam);
    beam.position.set(0, y2Base + f2H - 0.12, sz * hz2);
    group.add(r, beam);
  }

  // Iconic Golden `岳阳楼` Plaques on Second-Floor West (Lake) & East (City) Fronts!
  for (const sx of [-1, 1]) {
    const plaqueBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.25, 3.65), materials.gildedBronze);
    plaqueBox.position.set(sx * (hx2 + 0.24), y2Base + f2H - 0.58, 0);
    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 1.08), materials.plaqueYueyang);
    plaqueFace.position.set(sx * (hx2 + 0.35), y2Base + f2H - 0.58, 0);
    plaqueFace.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    group.add(plaqueBox, plaqueFace);
  }

  // Second-Floor Ruyi Dougong + Second Swept Golden Waist Eave (`二层重檐`)
  const yEave2 = 19.15;
  addRuyiDougongRing(THREE, group, materials, {
    hx: hx2,
    hz: hz2,
    yTop: yEave2 + 0.14,
    countX: 4,
    countZ: 5,
    deepCantilever: 0.90,
  });

  const eave2Geo = createHollowEaveSkirtGeometry(THREE, {
    innerHX: 4.55,
    innerHZ: 5.75,
    outerHX: 8.45,
    outerHZ: 10.15,
    yInner: 20.68,
    yOuter: yEave2,
    cornerLift: 0.84,
    thickness: 0.12,
  });
  group.add(new THREE.Mesh(eave2Geo, materials.goldenGlazedTile));
  addEmeraldEaveTrimBand(THREE, group, materials, {
    outerHX: 8.45,
    outerHZ: 10.15,
    yEave: yEave2,
    cornerLift: 0.84,
  });
  addFourSideRafters(THREE, group, materials, { outerHX: 8.25, outerHZ: 9.95, yEave: yEave2 });

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 4.55, 20.72, sz * 5.75),
        new THREE.Vector3(sx * 7.00, 19.62, sz * 8.45),
        new THREE.Vector3(sx * 8.45 * 1.072, yEave2 + 0.88, sz * 10.15 * 1.072),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.082, 6, false), materials.goldRidgeGlaze));
      addBronzeWindBell(THREE, group, materials, sx * 8.45 * 1.04, yEave2 + 0.72, sz * 10.15 * 1.04);
    }
  }

  // --- THIRD STORY (`三层凌空观湖厅与层叠如意斗拱`, y = 20.42 -> 24.35) ---
  const y3Base = 20.42;
  const f3H = 3.72;
  const hx3 = 4.45;
  const hz3 = 5.65;

  const floor3 = new THREE.Mesh(new THREE.BoxGeometry(hx3 * 2 + 0.45, 0.28, hz3 * 2 + 0.45), materials.crimsonPillar);
  floor3.position.set(0, y3Base, 0);
  group.add(floor3);

  const core3 = new THREE.Mesh(new THREE.BoxGeometry(6.6, f3H - 0.15, 8.8), materials.latticeWindow);
  core3.position.set(0, y3Base + (f3H - 0.15) * 0.5, 0);
  group.add(core3);

  const xs3 = [-hx3, -hx3 * 0.38, hx3 * 0.38, hx3];
  const zs3 = [-hz3, -hz3 * 0.46, hz3 * 0.46, hz3];
  for (const x of xs3) {
    for (const z of [-hz3, hz3]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, f3H, 10), materials.crimsonPillar);
      col.position.set(x, y3Base + f3H * 0.5, z);
      group.add(col);
    }
  }
  for (const z of zs3.slice(1, -1)) {
    for (const x of [-hx3, hx3]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, f3H, 10), materials.crimsonPillar);
      col.position.set(x, y3Base + f3H * 0.5, z);
      group.add(col);
    }
  }

  for (const sx of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, hz3 * 2), materials.crimsonPillar);
    r.position.set(sx * hx3, y3Base + 0.52, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.46, hz3 * 2 + 0.25), materials.polychromeBeam);
    beam.position.set(sx * hx3, y3Base + f3H - 0.18, 0);
    group.add(r, beam);
  }
  for (const sz of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(hx3 * 2, 0.86, 0.14), materials.crimsonPillar);
    r.position.set(0, y3Base + 0.52, sz * hz3);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(hx3 * 2 + 0.25, 0.46, 0.30), materials.polychromeBeam);
    beam.position.set(0, y3Base + f3H - 0.18, sz * hz3);
    group.add(r, beam);
  }

  // Grand Signature Yueyang Third-Story Multi-Tier Ruyi Dougong (`三层重檐层叠如意斗拱`)
  addRuyiDougongRing(THREE, group, materials, {
    hx: hx3,
    hz: hz3,
    yTop: 24.18,
    countX: 5,
    countZ: 6,
    deepCantilever: 1.24,
  });

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 5: China's Only Authentic Ancient Wooden General's Helmet Roof (`将军盔顶`)
// ============================================================================

export function buildStage5GeneralHelmetRoof(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_general_helmet_roof';

  const ridgeHX = 0.48;
  const ridgeHZ = 2.85;
  const outerHX = 7.85;
  const outerHZ = 9.45;
  const yEave = 24.12;
  const riseY = 4.95;
  const cornerLift = 0.96;

  // 1. True S-Curve Double-Inflection Golden Glazed Helmet Roof (`反曲穹隆黄琉璃将军盔顶`)
  const helmetGeo = createHelmetRoofGeometry(THREE, {
    ridgeHX,
    ridgeHZ,
    outerHX,
    outerHZ,
    yEave,
    riseY,
    cornerLift,
    thickness: 0.14,
    uSegs: 18,
    vSegs: 16,
  });
  const helmetMesh = new THREE.Mesh(helmetGeo, materials.goldenGlazedTile);
  group.add(helmetMesh);

  // Emerald-Green Glazed Trim Ribbon (`翡翠绿琉璃剪边`) + Exposed Rafters
  addEmeraldEaveTrimBand(THREE, group, materials, {
    outerHX,
    outerHZ,
    yEave,
    cornerLift,
    bandWidth: 0.26,
  });
  addFourSideRafters(THREE, group, materials, { outerHX: outerHX - 0.2, outerHZ: outerHZ - 0.2, yEave });

  // 2. Four Sinuous S-Curved Helmet Hip Ridges (`四条反曲盔脊`) + Marching Imperial Ridge Beasts (`仙人走兽`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const v = i / steps;
        const belly = helmetBellyFlare(v);
        const cornerFlare = 1 + Math.pow(v, 2.0) * 0.082;
        const px = sx * (ridgeHX + (outerHX - ridgeHX) * v) * belly * cornerFlare;
        const pz = sz * (ridgeHZ + (outerHZ - ridgeHZ) * v) * belly * cornerFlare;
        const py = yEave + riseY * helmetProfileY(v) + Math.pow(v, 1.85) * cornerLift + 0.08;
        pts.push(new THREE.Vector3(px, py, pz));
      }
      const ridgeCurve = new THREE.CatmullRomCurve3(pts);
      const hipRidge = new THREE.Mesh(
        new THREE.TubeGeometry(ridgeCurve, 18, 0.115, 7, false),
        materials.goldRidgeGlaze
      );
      group.add(hipRidge);

      // Upturned ornamental corner dragon-horn tip (`翼角龙头翘尖`)
      const tip = pts[pts.length - 1];
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 6), materials.gildedBronze);
      horn.position.set(tip.x * 1.015, tip.y + 0.28, tip.z * 1.015);
      horn.rotation.z = -sx * 0.34;
      horn.rotation.x = sz * 0.34;
      group.add(horn);

      // March of 5 Imperial Ridge Beasts (`仙人走兽`) near the sweeping lower hip corner
      for (const bu of [0.68, 0.74, 0.80, 0.86, 0.92]) {
        const bp = ridgeCurve.getPoint(bu);
        const beast = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.24, 6), materials.gildedBronze);
        beast.position.set(bp.x, bp.y + 0.13, bp.z);
        group.add(beast);
      }

      addBronzeWindBell(THREE, group, materials, tip.x * 0.97, tip.y - 0.18, tip.z * 0.97);
    }
  }

  // 3. Crowning Main Ridge (`盔顶正脊`), Twin Sculpted Dragon-Fish Chiwen & Central Gilded BaoDing Finial
  const yRidge = yEave + riseY;
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, ridgeHZ * 2 + 0.45),
    materials.goldRidgeGlaze
  );
  mainRidge.position.set(0, yRidge + 0.20, 0);
  const ridgeTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.50, 0.12, ridgeHZ * 2 + 0.52),
    materials.greenRidgeGlaze
  );
  ridgeTrim.position.set(0, yRidge + 0.44, 0);
  group.add(mainRidge, ridgeTrim);

  for (const sz of [-1, 1]) {
    const cw = createSculptedChiwen(THREE, materials, sz, 0.92);
    cw.position.set(0, yRidge + 0.36, sz * (ridgeHZ + 0.18));
    group.add(cw);
  }

  const baoDing = createBaoDingFinial(THREE, materials, 1.05);
  baoDing.position.set(0, yRidge + 0.46, 0);
  group.add(baoDing);

  enableShadows(group);
  return { group };
}

// ============================================================================
// STAGE 6: Sanzui, Xianmei & Huaifu Pavilions + East `巴陵胜状` Archway & Corridors
// ============================================================================

function createSanzuiPavilion(THREE, materials) {
  // North Wing: Two-Story Xieshan Roof `三醉亭` (on northern city-wall bastion, y = WALL_TOP_Y)
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.65, 8.2), materials.whiteMarble);
  plinth.position.y = 0.325;
  g.add(plinth);

  // Lower tier colonnade & green-trimmed eave
  const f1H = 3.2;
  const r1 = 3.1;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, f1H, 8), materials.crimsonPillar);
      col.position.set(sx * r1, 0.65 + f1H * 0.5, sz * r1);
      g.add(col);
    }
  }
  const core1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, f1H - 0.1, 4.4), materials.latticeWindow);
  core1.position.y = 0.65 + (f1H - 0.1) * 0.5;
  g.add(core1);

  const skirtGeo = createHollowEaveSkirtGeometry(THREE, {
    innerHX: 2.6,
    innerHZ: 2.6,
    outerHX: 4.5,
    outerHZ: 4.5,
    yInner: 4.95,
    yOuter: 3.85,
    cornerLift: 0.45,
  });
  g.add(new THREE.Mesh(skirtGeo, materials.greenGlazedTile));

  // Upper tier + Xieshan roof + `三醉亭` plaque
  const f2H = 2.6;
  const r2 = 2.35;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, f2H, 8), materials.crimsonPillar);
      col.position.set(sx * r2, 4.85 + f2H * 0.5, sz * r2);
      g.add(col);
    }
  }
  const core2 = new THREE.Mesh(new THREE.BoxGeometry(3.4, f2H - 0.1, 3.4), materials.latticeWindow);
  core2.position.y = 4.85 + (f2H - 0.1) * 0.5;
  g.add(core2);

  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.72), materials.plaqueSanzui);
  plaque.position.set(-r2 - 0.16, 4.85 + f2H - 0.42, 0);
  plaque.rotation.y = -Math.PI * 0.5;
  g.add(plaque);

  g.add(
    createXieshanRoof(THREE, materials, {
      outerHX: 3.85,
      outerHZ: 3.85,
      yEave: 7.45,
      riseY: 2.45,
      ridgeHalfZ: 1.35,
      cornerLift: 0.46,
      tileMat: materials.goldenGlazedTile,
    })
  );
  enableShadows(g);
  return g;
}

function createHexPavilion(THREE, materials, { plaqueMat, tileMat, radius = 3.2, withStele = false }) {
  // Double-eave hexagonal spire pavilion for `仙梅亭` & `怀甫亭`
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.9, radius + 1.1, 0.65, 6), materials.whiteMarble);
  base.position.y = 0.325;
  g.add(base);

  const colH = 3.45;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, colH, 8), materials.crimsonPillar);
    col.position.set(Math.cos(a) * radius, 0.65 + colH * 0.5, Math.sin(a) * radius);
    g.add(col);
  }
  // Low stone-and-red bench railing between columns (leaving west/east open)
  for (let i = 0; i < 6; i++) {
    if (i === 0 || i === 3) continue;
    const a0 = (i / 6) * Math.PI * 2;
    const a1 = ((i + 1) / 6) * Math.PI * 2;
    const mx = (Math.cos(a0) + Math.cos(a1)) * 0.5 * radius;
    const mz = (Math.sin(a0) + Math.sin(a1)) * 0.5 * radius;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.92, 0.72, 0.16), materials.crimsonPillar);
    rail.position.set(mx, 1.05, mz);
    rail.rotation.y = -((a0 + a1) * 0.5) + Math.PI * 0.5;
    g.add(rail);
  }

  if (withStele) {
    // Commemorative stone poetry stele (`杜甫〈登岳阳楼〉石碑` / `仙梅枯梅石碑`)
    const steleBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 1.15), materials.whiteMarble);
    steleBase.position.set(0, 0.88, 0);
    const steleBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.05, 0.88), materials.bluestonePaving);
    steleBody.position.set(0, 2.05, 0);
    g.add(steleBase, steleBody);
  }

  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.68), plaqueMat);
  plaque.position.set(-radius * 0.88, 0.65 + colH - 0.35, 0);
  plaque.rotation.y = -Math.PI * 0.5;
  g.add(plaque);

  // Lower hexagonal eave ring + upper hexagonal spire roof
  g.add(
    createHexagonalSpireRoof(THREE, materials, {
      innerR: radius * 0.62,
      outerR: radius + 1.45,
      yEave: 4.05,
      riseY: 1.45,
      cornerLift: 0.42,
      tileMat: tileMat || materials.greenGlazedTile,
      withFinial: false,
    })
  );
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.60, 1.35, 6), materials.latticeWindow);
  drum.position.y = 5.65;
  g.add(drum);
  g.add(
    createHexagonalSpireRoof(THREE, materials, {
      innerR: 0.15,
      outerR: radius + 0.65,
      yEave: 6.28,
      riseY: 2.55,
      cornerLift: 0.46,
      tileMat: materials.goldenGlazedTile,
      withFinial: true,
    })
  );

  enableShadows(g);
  return g;
}

function createBalingPaifangArchway(THREE, materials) {
  // Four-pillar three-bay East-Axis Ceremonial Archway (`巴陵胜状牌坊`)
  const g = new THREE.Group();
  const zCols = [-6.4, -2.5, 2.5, 6.4];
  const hCols = [6.2, 7.6, 7.6, 6.2];

  for (let i = 0; i < 4; i++) {
    const z = zCols[i];
    const h = hCols[i];
    const drum = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.15, 0.72), materials.whiteMarble);
    drum.position.set(0, 0.58, z);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, h, 10), materials.crimsonPillar);
    col.position.set(0, h * 0.5, z);
    g.add(drum, col);
  }

  // Cross-lintels & central `巴陵胜状` gilded plaque
  const mainLintel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 5.2), materials.polychromeBeam);
  mainLintel.position.set(0, 6.1, 0);
  const topLintel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 5.2), materials.polychromeBeam);
  topLintel.position.set(0, 7.2, 0);
  g.add(mainLintel, topLintel);

  for (const sx of [-1, 1]) {
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.15), materials.plaqueBaling);
    pf.position.set(sx * 0.28, 6.65, 0);
    pf.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    g.add(pf);
  }

  // Side bay lintels
  for (const sz of [-1, 1]) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 3.9), materials.polychromeBeam);
    sl.position.set(0, 5.35, sz * 4.45);
    g.add(sl);
  }

  // Central high Xieshan roof + two lower side Xieshan roofs
  const centerRoof = createXieshanRoof(THREE, materials, {
    outerHX: 1.65,
    outerHZ: 3.35,
    yEave: 7.55,
    riseY: 1.85,
    ridgeHalfZ: 1.6,
    cornerLift: 0.36,
    tileMat: materials.goldenGlazedTile,
  });
  g.add(centerRoof);

  for (const sz of [-1, 1]) {
    const sideRoof = createXieshanRoof(THREE, materials, {
      outerHX: 1.42,
      outerHZ: 2.35,
      yEave: 6.05,
      riseY: 1.38,
      ridgeHalfZ: 1.1,
      cornerLift: 0.28,
      tileMat: materials.greenGlazedTile,
    });
    sideRoof.position.z = sz * 4.45;
    g.add(sideRoof);
  }

  enableShadows(g);
  return g;
}

export function buildStage6FlankingPavilionsAndEastAxis(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_pavilions_and_east_axis';

  // 1. North City-Wall Bastion: Sanzui Pavilion (`三醉亭`)
  const sanzui = createSanzuiPavilion(THREE, materials);
  sanzui.position.set(-1.1, WALL_TOP_Y, -24.5);
  group.add(sanzui);

  // 2. South City-Wall Bastion: Xianmei Pavilion (`仙梅亭`)
  const xianmei = createHexPavilion(THREE, materials, {
    plaqueMat: materials.plaqueXianmei,
    tileMat: materials.greenGlazedTile,
    radius: 3.25,
    withStele: true,
  });
  xianmei.position.set(-1.1, WALL_TOP_Y, 24.5);
  group.add(xianmei);

  // 3. Southern Lakeside Bluff: Huaifu Pavilion (`怀甫亭`, honoring Du Fu's `登岳阳楼`)
  const huaifuPlatform = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 2.2, 8), materials.redSandstone);
  huaifuPlatform.position.set(-13.8, SHORE_Y + 0.9, 34.5);
  const huaifu = createHexPavilion(THREE, materials, {
    plaqueMat: materials.plaqueHuaifu,
    tileMat: materials.greenGlazedTile,
    radius: 2.95,
    withStele: true,
  });
  huaifu.position.set(-13.8, SHORE_Y + 1.98, 34.5);
  group.add(huaifuPlatform, huaifu);

  // 4. East Park Axis: Stone Ceremonial Promenade, `巴陵胜状` Archway & Flanking Hu-Xiang Stele Corridors
  const plazaY = yueyangTerrainHeightAt(32, 0);
  const axisWalk = new THREE.Mesh(new THREE.BoxGeometry(46.0, 0.28, 12.5), materials.bluestonePaving);
  axisWalk.position.set(31.0, plazaY - 0.12, 0);
  group.add(axisWalk);

  const paifang = createBalingPaifangArchway(THREE, materials);
  paifang.position.set(34.5, plazaY, 0);
  group.add(paifang);

  // North & South White-Wall Grey-Tile Hu-Xiang Stele Corridors (`湖湘诗碑长廊`)
  for (const sz of [-1, 1]) {
    const corr = new THREE.Group();
    const cy = yueyangTerrainHeightAt(24, sz * 18);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(22.0, 3.2, 0.42), materials.whitePlasterWall);
    backWall.position.set(0, 1.6, sz * 1.8);
    const base = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.45, 4.2), materials.bluestonePaving);
    base.position.set(0, 0.22, 0);
    corr.add(base, backWall);

    for (let i = -3; i <= 3; i++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8), materials.crimsonPillar);
      col.position.set(i * 3.4, 1.8, -sz * 1.65);
      corr.add(col);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.26, 4.9), materials.greyClayTile);
    roof.position.set(0, 3.52, 0);
    roof.rotation.x = sz * 0.14;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(23.8, 0.22, 0.28), materials.whitePlasterWall);
    ridge.position.set(0, 3.74, sz * 0.1);
    corr.add(roof, ridge);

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

  // Main Tower 3 Tiers (16 + 12 + 12 = 40 lanterns)
  for (const sx of [-1, 1]) {
    for (const z of [-9.2, -3.5, 3.5, 9.2]) addLanternAt(sx * 8.6, 14.35, z, 0.88, z * 0.4 + sx);
    for (const z of [-7.8, 0, 7.8]) addLanternAt(sx * 7.6, 18.95, z, 0.84, z * 0.5);
    for (const z of [-7.2, 0, 7.2]) addLanternAt(sx * 7.1, 23.95, z, 0.82, z * 0.6);
  }
  for (const sz of [-1, 1]) {
    for (const x of [-4.2, 4.2]) {
      addLanternAt(x, 14.35, sz * 10.2, 0.88, x * 0.4);
      addLanternAt(x * 0.85, 18.95, sz * 9.0, 0.84, x * 0.5);
      addLanternAt(x * 0.80, 23.95, sz * 8.4, 0.82, x * 0.6);
    }
  }

  // Sanzui & Xianmei Pavilions (12 lanterns) + Huaifu Pavilion (6 lanterns)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addLanternAt(-1.1 + sx * 3.9, WALL_TOP_Y + 3.75, -24.5 + sz * 3.9, 0.76, sx + sz);
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addLanternAt(-1.1 + Math.cos(a) * 4.2, WALL_TOP_Y + 3.95, 24.5 + Math.sin(a) * 4.2, 0.74, i);
    addLanternAt(-13.8 + Math.cos(a) * 3.8, SHORE_Y + 5.95, 34.5 + Math.sin(a) * 3.8, 0.72, i + 2);
  }

  // Baling City Wall West Battlement Lantern Posts (14 lanterns)
  for (const lz of [-48, -38, -14, -7, 7, 14, 38, 48]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.35, 6), materials.crimsonPillar);
    post.position.set(-7.6, WALL_TOP_Y + 1.15, lz);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), materials.crimsonPillar);
    arm.position.set(-7.95, WALL_TOP_Y + 2.25, lz);
    group.add(post, arm);
    addLanternAt(-8.28, WALL_TOP_Y + 2.22, lz, 0.76, lz * 0.3);
  }

  // East Plaza Paifang Lanterns (6 lanterns)
  const plazaY = yueyangTerrainHeightAt(34.5, 0);
  for (const lz of [-5.2, -2.0, 2.0, 5.2]) {
    addLanternAt(34.5, plazaY + 5.15, lz, 0.80, lz);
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
