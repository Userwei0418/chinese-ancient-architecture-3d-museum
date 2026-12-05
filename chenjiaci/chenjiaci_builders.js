/**
 * Guangzhou Chen Clan Ancestral Academy (`广东广州 · 陈家祠 / 陈氏书院 · 清光绪 1888–1894`)
 * Museum-Grade Seven-Stage Progressive Architectural & Historic Xiguan Contextual Builders
 * (`三进三路九堂两厢 · 十一条石湾陶塑鳌鱼脊 · 西关大屋街巷 · 荔湾单孔麻石拱桥 · 北望白云叠翠`)
 */

import {
  WATER_Y,
  PLAIN_Y,
  chenjiaciTerrainHeightAt,
  chenjiaciHeightAt,
  createTaperedLimbGeometry,
  createBaiyunMountainPeak,
  createSculptedCantoneseLion,
  createShiwanCeramicRidge,
  createLingnanHall,
  createLingnanGalleryCorridor,
  createImperialFlagstaff,
  createXiguanMansion,
  createLycheeArchBridge,
  createWatersideOctagonalPavilion,
  createLingnanBanyanTree,
  createCourtyardMagnoliaTree,
  createLingnanBambooGrove,
  createPorcelainLotusVat,
  createLycheeFlowerBoat,
  createCantoneseGlassLantern,
} from './lingnan_craft.js';

export { WATER_Y, PLAIN_Y, chenjiaciTerrainHeightAt, chenjiaciHeightAt };

/**
 * STAGE 1: Enlongli Historic Xiguan Neighborhood, Baiyun Mountains, Lychee Bay Canal & Arch Bridge,
 * Waterside Octagonal Pavilion, Twin Stone Flagstaffs, Aerial-Rooted Banyans & Feathered Bamboo Groves
 */
export function buildStage1SiteAndBanyans(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage1_XiguanSiteBridgeAndBanyans';
  const swayTargets = [];

  // 1.1 196×196 High-Resolution Vertex-Colored Lingnan Alluvial Terrain & Lychee Bay Canal Bed
  const sizeX = 196;
  const sizeZ = 196;
  const segs = 136;
  const terrainGeo = new THREE.PlaneGeometry(sizeX, sizeZ, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);
  terrainGeo.translate(0, 0, 12);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSilt = new THREE.Color(0x233630);
  const cBank = new THREE.Color(0x6c695e);
  const cGrass = new THREE.Color(0x385838);
  const cLush = new THREE.Color(0x2a4830);
  const cCompoundEarth = new THREE.Color(0x7c786e);
  const cStreetEarth = new THREE.Color(0x6f6c63);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = chenjiaciTerrainHeightAt(x, z);
    pos.setY(i, y);

    if (y < WATER_Y - 0.14) {
      tmpCol.copy(cSilt);
    } else if (y < PLAIN_Y - 0.04) {
      tmpCol.copy(cBank);
    } else if (Math.abs(x) < 31.5 && z > -27.5 && z < 44.0) {
      tmpCol.copy(cCompoundEarth);
    } else if (Math.abs(x) < 57.0 && z > -27.5 && z < 81.0) {
      tmpCol.copy(cStreetEarth);
    } else if (y > PLAIN_Y + 0.7) {
      tmpCol.copy(cLush);
    } else {
      tmpCol.copy(cGrass);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.lingnanTerrain);
  terrainMesh.receiveShadow = true;
  terrainMesh.userData.isTerrain = true;
  group.add(terrainMesh);

  // 1.2 Distant Multi-Harmonic Fluted Baiyun & Yuexiu Mountain Range (`北望白云山叠翠群峰`)
  const mountainSpecs = [
    { x: -68, z: -102, radius: 46, height: 27, seed: 1 },
    { x: -26, z: -116, radius: 52, height: 34, seed: 2 },
    { x: 18, z: -122, radius: 56, height: 38, seed: 3 },
    { x: 64, z: -106, radius: 48, height: 29, seed: 4 },
    { x: -2, z: -92, radius: 38, height: 21, seed: 5 },
  ];
  for (const ms of mountainSpecs) {
    const peak = createBaiyunMountainPeak(THREE, materials, {
      radius: ms.radius,
      height: ms.height,
      seed: ms.seed,
    });
    peak.position.set(ms.x, PLAIN_Y + 0.5, ms.z);
    group.add(peak);
  }

  // 1.3 Flowing GLSL Lychee Bay Canal (`西关荔枝湾涌碧水`, Z ∈ [44.3, 64.1])
  const waterGeo = new THREE.PlaneGeometry(190, 19.8, 84, 20);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.lycheeCanalWater);
  waterMesh.position.set(0, WATER_Y, 54.2);
  waterMesh.userData.isWater = true;
  group.add(waterMesh);

  // 1.4 Cantonese Granite Canal Quay Walls, Waterside Balustrades & Twin Ferry Landings (`麻石河埠驳岸与石栏`)
  for (const [qz, qh, topOff] of [
    [44.25, 1.38, 0.16],
    [64.15, 1.34, 0.14],
  ]) {
    const quay = new THREE.Mesh(
      new THREE.BoxGeometry(126, qh, 0.84),
      materials.cantoneseGranite
    );
    quay.position.set(0, PLAIN_Y + topOff - qh * 0.5, qz);
    quay.castShadow = true;
    quay.receiveShadow = true;
    group.add(quay);
  }

  // Carved granite quay bollards & low waterside balustrades along North & South banks (skipping landings & bridge)
  for (let bx = -52; bx <= 52; bx += 6.5) {
    const nearNorthGap =
      Math.abs(bx) < 3.6 || Math.abs(bx + 20.0) < 3.4 || Math.abs(bx + 38.5) < 3.6;
    if (!nearNorthGap) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.78, 0.22),
        materials.carvedGranite
      );
      post.position.set(bx, PLAIN_Y + 0.55, 44.25);
      post.castShadow = true;
      group.add(post);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        materials.carvedGranite
      );
      cap.position.set(bx, PLAIN_Y + 1.00, 44.25);
      group.add(cap);
    }

    const nearSouthGap = Math.abs(bx + 38.5) < 3.6 || Math.abs(bx - 34.5) < 3.8;
    if (!nearSouthGap) {
      const sPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.72, 0.20),
        materials.carvedGranite
      );
      sPost.position.set(bx, PLAIN_Y + 0.50, 64.15);
      sPost.castShadow = true;
      group.add(sPost);
    }
  }

  // Two Granite Water-Landing Staircases (`西关麻石水埠码头`) descending into Lychee Bay Canal
  for (const fx of [0, -20.0]) {
    for (let s = 0; s < 5; s++) {
      const sy = PLAIN_Y + 0.04 - s * 0.18;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.22, 0.48),
        materials.carvedGranite
      );
      step.position.set(fx, sy - 0.11, 44.78 + s * 0.46);
      step.receiveShadow = true;
      group.add(step);
    }
  }

  // 1.5 Cantonese Single-Arch Carved Granite Canal Bridge (`西关荔枝湾彩虹麻石拱桥`, X = -38.5, Z = 54.2)
  const archBridge = createLycheeArchBridge(THREE, materials, {
    spanZ: 20.6,
    widthX: 4.8,
  });
  archBridge.position.set(-38.5, WATER_Y + 0.12, 54.2);
  group.add(archBridge);

  // 1.6 Waterside Octagonal Glazed Lingnan Pavilion (`荔湾南岸八角重檐琉璃荷风亭`, X = 34.5, Z = 70.2)
  const watersidePavilion = createWatersideOctagonalPavilion(THREE, materials, {
    radius: 2.85,
  });
  watersidePavilion.position.set(34.5, PLAIN_Y + 0.07, 70.2);
  group.add(watersidePavilion);

  // 1.7 Enlongli Granite Street Lanes & Historic Xiguan Mansions (`西关恩龙里青砖大屋群`, zero Z-fights!)
  // East & West Enlongli cobblestone lanes (`topY = PLAIN_Y + 0.06 = 0.41`, outside forecourt `|X| <= 31.0`)
  for (const sx of [-1, 1]) {
    const lane = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.12, 66.0),
      materials.courtyardPaving
    );
    lane.position.set(sx * 35.2, PLAIN_Y, 8.5);
    lane.receiveShadow = true;
    group.add(lane);
  }

  // South Canal Waterfront Granite Promenade (`topY = PLAIN_Y + 0.07 = 0.42`, Z ∈ [64.7, 71.9])
  const southPromenade = new THREE.Mesh(
    new THREE.BoxGeometry(112.0, 0.14, 7.2),
    materials.courtyardPaving
  );
  southPromenade.position.set(0, PLAIN_Y, 68.3);
  southPromenade.receiveShadow = true;
  group.add(southPromenade);

  // Ten Authentic Qing-Dynasty Xiguan Brick Mansions (`十座西关青砖镬耳/金字大屋`)
  const xiguanSpecs = [
    // West Enlongli Row (`X = -49.5`, facing East across the garden lane)
    { x: -49.5, z: 27.5, w: 9.6, d: 8.2, eaveH: 5.5, ridgeH: 7.4, plinthH: 0.42, wok: true, rotY: Math.PI * 0.5 },
    { x: -49.5, z: 7.5, w: 10.2, d: 8.4, eaveH: 5.8, ridgeH: 7.8, plinthH: 0.46, wok: false, rotY: Math.PI * 0.5 },
    { x: -49.5, z: -12.5, w: 9.4, d: 8.0, eaveH: 5.4, ridgeH: 7.3, plinthH: 0.44, wok: true, rotY: Math.PI * 0.5 },
    // East Enlongli Row (`X = +48.5`, facing West)
    { x: 48.5, z: 27.5, w: 9.6, d: 8.2, eaveH: 5.5, ridgeH: 7.4, plinthH: 0.42, wok: true, rotY: -Math.PI * 0.5 },
    { x: 48.5, z: 7.5, w: 10.2, d: 8.4, eaveH: 5.8, ridgeH: 7.8, plinthH: 0.46, wok: true, rotY: -Math.PI * 0.5 },
    { x: 48.5, z: -12.5, w: 9.4, d: 8.0, eaveH: 5.4, ridgeH: 7.3, plinthH: 0.44, wok: false, rotY: -Math.PI * 0.5 },
    // South Lychee Bay Canal Row (`Z = 77.2`, facing North toward the canal & Academy)
    { x: -29.5, z: 77.2, w: 9.8, d: 7.8, eaveH: 5.5, ridgeH: 7.4, plinthH: 0.44, wok: true, rotY: Math.PI },
    { x: -12.5, z: 77.2, w: 10.4, d: 8.0, eaveH: 5.8, ridgeH: 7.7, plinthH: 0.48, wok: false, rotY: Math.PI },
    { x: 5.5, z: 77.2, w: 9.8, d: 7.8, eaveH: 5.4, ridgeH: 7.3, plinthH: 0.44, wok: true, rotY: Math.PI },
    { x: 21.8, z: 77.2, w: 9.2, d: 7.6, eaveH: 5.3, ridgeH: 7.1, plinthH: 0.48, wok: true, rotY: Math.PI },
  ];
  for (const xs of xiguanSpecs) {
    const mansion = createXiguanMansion(THREE, materials, {
      width: xs.w,
      depth: xs.d,
      eaveH: xs.eaveH,
      ridgeH: xs.ridgeH,
      plinthH: xs.plinthH,
      wokEar: xs.wok,
      rotY: xs.rotY,
    });
    mansion.position.set(xs.x, PLAIN_Y, xs.z);
    group.add(mansion);
  }

  // 1.8 Forecourt Granite Plaza (`陈家祠头门麻石前广场`, topY = PLAIN_Y + 0.10 = 0.45)
  const forecourt = new THREE.Mesh(
    new THREE.BoxGeometry(62.0, 0.20, 20.6),
    materials.courtyardPaving
  );
  forecourt.position.set(0, PLAIN_Y, 33.3);
  forecourt.receiveShadow = true;
  group.add(forecourt);

  // Twin Monumental Forecourt Guardian Lions on Sumpter Pedestals (`前广场水埠镇门大石狮`)
  for (const sx of [-1, 1]) {
    const pedGroup = new THREE.Group();
    pedGroup.position.set(sx * 5.8, PLAIN_Y + 0.10, 41.8);

    const pFoot = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.28, 1.38),
      materials.cantoneseGranite
    );
    pFoot.position.y = 0.14;
    pedGroup.add(pFoot);

    const pWaist = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.44, 1.18),
      materials.brickCarving
    );
    pWaist.position.y = 0.50;
    pedGroup.add(pWaist);

    const pCap = new THREE.Mesh(
      new THREE.BoxGeometry(1.14, 0.16, 1.34),
      materials.carvedGranite
    );
    pCap.position.y = 0.80;
    pedGroup.add(pCap);

    const grandLion = createSculptedCantoneseLion(THREE, materials, {
      scale: 1.32,
      mat: materials.carvedGranite,
      withBall: sx > 0,
    });
    grandLion.position.y = 0.88;
    pedGroup.add(grandLion);

    group.add(pedGroup);
  }

  // 1.9 Twin 11.8m Imperial Examination Stone Flagstaffs (`举人功名双石桅杆夹`)
  for (const sx of [-1, 1]) {
    const flagstaff = createImperialFlagstaff(THREE, materials, {
      baseY: PLAIN_Y + 0.10,
      height: 11.8,
    });
    flagstaff.position.set(sx * 13.6, PLAIN_Y + 0.10, 32.2);
    group.add(flagstaff);
  }

  // 1.10 Eight Hero Ancient Lingnan Small-Leaf Banyan Trees with Curved Aerial Roots (`百年垂根细叶古榕`)
  const banyanSpecs = [
    { x: -25.8, z: 36.2, scale: 1.14, seed: 1, baseY: PLAIN_Y + 0.10 },
    { x: 25.8, z: 36.2, scale: 1.10, seed: 2, baseY: PLAIN_Y + 0.10 },
    { x: -39.2, z: 36.5, scale: 1.18, seed: 3, baseY: PLAIN_Y },
    { x: 38.8, z: 36.5, scale: 1.16, seed: 4, baseY: PLAIN_Y },
    { x: -20.5, z: 68.2, scale: 1.20, seed: 5, baseY: PLAIN_Y + 0.07 },
    { x: 14.2, z: 68.2, scale: 1.15, seed: 6, baseY: PLAIN_Y + 0.07 },
    { x: -46.8, z: 69.5, scale: 1.22, seed: 7, baseY: PLAIN_Y + 0.07 },
    { x: 45.8, z: 69.5, scale: 1.18, seed: 8, baseY: PLAIN_Y + 0.07 },
  ];
  for (const sp of banyanSpecs) {
    const banyan = createLingnanBanyanTree(THREE, materials, {
      scale: sp.scale,
      seed: sp.seed,
      swayTargets,
    });
    banyan.position.set(sp.x, sp.baseY, sp.z);
    group.add(banyan);
  }

  // 1.11 Eight Fragrant Courtyard & Garden White Champaca / Magnolia Trees (`八株庭院白兰玉堂春`)
  const magnoliaSpecs = [
    { x: -6.85, z: 10.6, scale: 0.92, seed: 1, y: PLAIN_Y + 0.12, curb: true },
    { x: 6.85, z: 10.6, scale: 0.92, seed: 2, y: PLAIN_Y + 0.12, curb: true },
    { x: -6.85, z: -10.2, scale: 0.95, seed: 3, y: PLAIN_Y + 0.14, curb: true },
    { x: 6.85, z: -10.2, scale: 0.95, seed: 4, y: PLAIN_Y + 0.14, curb: true },
    { x: -21.2, z: 8.8, scale: 0.86, seed: 5, y: PLAIN_Y + 0.11, curb: true },
    { x: 21.2, z: 8.8, scale: 0.86, seed: 6, y: PLAIN_Y + 0.11, curb: true },
    { x: -32.2, z: -28.8, scale: 1.08, seed: 7, y: chenjiaciTerrainHeightAt(-32.2, -28.8), curb: false },
    { x: 32.2, z: -28.8, scale: 1.08, seed: 8, y: chenjiaciTerrainHeightAt(32.2, -28.8), curb: false },
  ];
  for (const ms of magnoliaSpecs) {
    const mag = createCourtyardMagnoliaTree(THREE, materials, {
      scale: ms.scale,
      seed: ms.seed,
      withCurb: ms.curb,
      swayTargets,
    });
    mag.position.set(ms.x, ms.y, ms.z);
    group.add(mag);
  }

  // 1.12 Eight Blue-and-White Porcelain Lotus & Goldfish Vats (`八尊庭院青花睡莲大瓷缸`)
  for (const [vx, vz, vy] of [
    [-4.8, 12.0, PLAIN_Y + 0.12],
    [4.8, 12.0, PLAIN_Y + 0.12],
    [-4.8, -8.4, PLAIN_Y + 0.14],
    [4.8, -8.4, PLAIN_Y + 0.14],
    [-21.2, -10.2, PLAIN_Y + 0.11],
    [21.2, -10.2, PLAIN_Y + 0.11],
    [-8.8, 22.8, PLAIN_Y + 0.10],
    [8.8, 22.8, PLAIN_Y + 0.10],
  ]) {
    const vat = createPorcelainLotusVat(THREE, materials);
    vat.position.set(vx, vy, vz);
    group.add(vat);
  }

  // 1.13 Eighteen Lush Feathered Lingnan Bamboo Groves (`十八丛孝顺竹/佛肚翠竹林` — curved culms + feathered leaves!)
  const bambooGroves = [
    { x: -31.8, z: 16.5, culms: 9, h: 5.4, spread: 1.1 },
    { x: -31.8, z: -2.0, culms: 9, h: 5.6, spread: 1.1 },
    { x: -31.8, z: -20.5, culms: 9, h: 5.5, spread: 1.1 },
    { x: 31.8, z: 16.5, culms: 9, h: 5.4, spread: 1.1 },
    { x: 31.8, z: -2.0, culms: 9, h: 5.6, spread: 1.1 },
    { x: 31.8, z: -20.5, culms: 9, h: 5.5, spread: 1.1 },
    { x: -22.0, z: -29.2, culms: 10, h: 6.0, spread: 1.35 },
    { x: -10.5, z: -29.5, culms: 10, h: 6.2, spread: 1.35 },
    { x: 0.0, z: -29.8, culms: 11, h: 6.4, spread: 1.45 },
    { x: 10.5, z: -29.5, culms: 10, h: 6.2, spread: 1.35 },
    { x: 22.0, z: -29.2, culms: 10, h: 6.0, spread: 1.35 },
    { x: -43.5, z: 41.2, culms: 9, h: 5.2, spread: 1.2 },
    { x: 42.5, z: 41.2, culms: 9, h: 5.2, spread: 1.2 },
    { x: -43.5, z: 66.2, culms: 9, h: 5.4, spread: 1.2 },
    { x: 40.5, z: 68.5, culms: 9, h: 5.4, spread: 1.2 },
    { x: -2.5, z: 67.2, culms: 8, h: 4.8, spread: 1.0 },
    { x: -43.5, z: -24.5, culms: 10, h: 5.8, spread: 1.3 },
    { x: 43.5, z: -24.5, culms: 10, h: 5.8, spread: 1.3 },
  ];
  bambooGroves.forEach((bg, idx) => {
    const grove = createLingnanBambooGrove(THREE, materials, {
      culmCount: bg.culms,
      height: bg.h,
      spread: bg.spread,
      seed: idx + 1,
      swayTargets,
    });
    grove.position.set(bg.x, chenjiaciTerrainHeightAt(bg.x, bg.z), bg.z);
    group.add(grove);
  });

  // 1.14 Canal Floating Lotus Pads (`荔枝湾荷叶团簇`, 120 pads + 44 pink lotus buds)
  const dummy = new THREE.Object3D();
  const padCount = 120;
  const padGeo = new THREE.CircleGeometry(0.44, 12, 0.12, Math.PI * 1.88);
  padGeo.rotateX(-Math.PI * 0.5);
  const padInst = new THREE.InstancedMesh(padGeo, materials.lotusPad, padCount);

  const budCount = 44;
  const budGeo = new THREE.ConeGeometry(0.085, 0.22, 7);
  const budInst = new THREE.InstancedMesh(budGeo, materials.lotusFlower, budCount);
  let budIdx = 0;

  for (let i = 0; i < padCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    let lx = -54 + ((i * 7.3) % 108);
    if (Math.abs(lx + 38.5) < 4.5) lx += 7.5;
    if (side < 0 && (Math.abs(lx) < 6.0 || Math.abs(lx + 20) < 5.5)) {
      lx += 9.5;
    }
    const lz = side > 0 ? 61.8 - (i % 4) * 0.62 : 46.2 + (i % 4) * 0.58;
    const ly = WATER_Y + 0.035 + (i % 3) * 0.004;

    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(0, (i * 1.9) % (Math.PI * 2), 0);
    const s = 0.74 + (i % 5) * 0.14;
    dummy.scale.set(s, 1, s);
    dummy.updateMatrix();
    padInst.setMatrixAt(i, dummy.matrix);

    if (i % 3 === 0 && budIdx < budCount) {
      dummy.position.set(lx + 0.08, ly + 0.11, lz + 0.05);
      dummy.rotation.set(0.08, i, -0.06);
      dummy.scale.setScalar(0.9 + (i % 3) * 0.15);
      dummy.updateMatrix();
      budInst.setMatrixAt(budIdx++, dummy.matrix);
    }
  }
  padInst.instanceMatrix.needsUpdate = true;
  padInst.computeBoundingSphere();
  group.add(padInst);

  budInst.count = budIdx;
  budInst.instanceMatrix.needsUpdate = true;
  budInst.computeBoundingSphere();
  group.add(budInst);

  return { group, swayTargets };
}

/**
 * STAGE 2: Rubbed Blue-Brick & Tactile 3D Oyster-Shell Perimeter Walls + 5-Bay Grand Entrance Hall
 * (`首进头门五间 · 千年斜砌生蚝壳外墙、螺璇抱鼓石与砖雕趟栊门`)
 */
export function buildStage2EntranceAndWalls(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage2_EntranceHallAndOysterWalls';

  // 2.1 Central 5-Bay Grand Entrance Hall (`首进头门五间 · 凹肚门廊、虾公梁、螺璇抱鼓石瑞狮、趟栊门与砖雕壁画`)
  const entranceHall = createLingnanHall(THREE, materials, {
    width: 22.0,
    depth: 8.4,
    baseY: PLAIN_Y,
    plinthH: 0.62,
    eaveH: 5.35,
    ridgeH: 7.85,
    bays: 5,
    frontStyle: 'recessedGate',
    twoStory: false,
    useOysterGable: false,
    plaqueMat: materials.plaqueShuyuan,
    withSteps: true,
  });
  entranceHall.position.set(0, PLAIN_Y, 18.0);
  group.add(entranceHall);

  // 2.2 East & West Perimeter Compound Walls with 3D Imbricated Oyster-Shell Courses (`水磨青砖框嵌立体斜砌生蚝壳墙`)
  const wallH = 4.65;
  for (const sx of [-1, 1]) {
    const wx = sx * 29.2;
    const wallGroup = new THREE.Group();
    wallGroup.position.set(wx, PLAIN_Y, -1.8);

    const dado = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.72, 48.2),
      materials.cantoneseGranite
    );
    dado.position.y = 0.36;
    wallGroup.add(dado);

    const segCount = 6;
    const segLen = 47.4 / segCount;
    for (let s = 0; s < segCount; s++) {
      const sz = -23.7 + (s + 0.5) * segLen;
      const isOyster = s <= 4; // Iconic Oyster-Shell masonry across middle & rear compound flanks!
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(0.40, wallH - 0.72, segLen - 0.42),
        isOyster ? materials.oysterShellWall : materials.rubbedBlueBrick
      );
      core.position.set(0, 0.72 + (wallH - 0.72) * 0.5, sz);
      wallGroup.add(core);

      // Tactile 3D 45-degree overhanging oyster-shell course ribs casting crisp sunlight shadows!
      if (isOyster) {
        for (let r = 0; r < 8; r++) {
          const ry = 1.02 + (r / 7) * (wallH - 1.38);
          const ledge = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.065, segLen - 0.56),
            materials.oysterShellWall
          );
          ledge.position.set(sx * 0.215, ry, sz);
          ledge.rotation.z = sx * 0.42;
          wallGroup.add(ledge);
        }
      }

      const pilaster = new THREE.Mesh(
        new THREE.BoxGeometry(0.50, wallH + 0.08, 0.48),
        materials.rubbedBlueBrick
      );
      pilaster.position.set(0, (wallH + 0.08) * 0.5, sz - segLen * 0.5);
      wallGroup.add(pilaster);
    }

    const limeBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.22, 48.4),
      materials.limeSculpture
    );
    limeBand.position.y = wallH + 0.11;
    wallGroup.add(limeBand);

    const tileCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.16, 48.6),
      materials.lingnanRoofTile
    );
    tileCap.position.y = wallH + 0.30;
    wallGroup.add(tileCap);

    group.add(wallGroup);
  }

  // 2.3 North Rear Monumental Oyster-Shell Enclosure Wall (`后进北侧千年蚝壳封火大墙`, Z = -25.8)
  const northWall = new THREE.Group();
  northWall.position.set(0, PLAIN_Y, -25.8);

  const nDado = new THREE.Mesh(
    new THREE.BoxGeometry(58.0, 0.76, 0.50),
    materials.cantoneseGranite
  );
  nDado.position.y = 0.38;
  northWall.add(nDado);

  const nOyster = new THREE.Mesh(
    new THREE.BoxGeometry(57.8, 4.35, 0.42),
    materials.oysterShellWall
  );
  nOyster.position.y = 0.76 + 4.35 * 0.5;
  northWall.add(nOyster);

  // 3D oyster-shell ribs & blue-brick pilasters along North wall
  for (let r = 0; r < 9; r++) {
    const ry = 1.08 + (r / 8) * 3.72;
    const nLedge = new THREE.Mesh(
      new THREE.BoxGeometry(57.2, 0.065, 0.055),
      materials.oysterShellWall
    );
    nLedge.position.set(0, ry, -0.225);
    nLedge.rotation.x = -0.42;
    northWall.add(nLedge);
  }
  for (let px = -24; px <= 24; px += 12) {
    const nPil = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 5.12, 0.52),
      materials.rubbedBlueBrick
    );
    nPil.position.set(px, 2.56, 0);
    northWall.add(nPil);
  }

  const nLime = new THREE.Mesh(
    new THREE.BoxGeometry(58.2, 0.24, 0.54),
    materials.limeSculpture
  );
  nLime.position.y = 5.23;
  northWall.add(nLime);

  const nCap = new THREE.Mesh(
    new THREE.BoxGeometry(58.4, 0.18, 0.68),
    materials.lingnanRoofTile
  );
  nCap.position.y = 5.44;
  northWall.add(nCap);

  group.add(northWall);

  // 2.4 South Flanking Rubbed Blue-Brick Screen Walls with Green-Glazed Ceramic Bamboo-Tube Windows (`绿琉璃竹节花窗墙`)
  for (const sx of [-1, 1]) {
    for (const [segX, segW] of [
      [sx * 12.15, 1.9],
      [sx * 15.65, 1.3],
      [sx * 28.4, 1.5],
    ]) {
      const sWall = new THREE.Group();
      sWall.position.set(segX, PLAIN_Y, 21.6);

      const lowerDado = new THREE.Mesh(
        new THREE.BoxGeometry(segW + 0.04, 0.52, 0.46),
        materials.cantoneseGranite
      );
      lowerDado.position.y = 0.26;
      sWall.add(lowerDado);

      const lower = new THREE.Mesh(
        new THREE.BoxGeometry(segW, 0.93, 0.42),
        materials.rubbedBlueBrick
      );
      lower.position.y = 0.52 + 0.465;
      sWall.add(lower);

      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(segW - 0.24, 0.12, 0.45),
        materials.whiteLimeTrim
      );
      winFrame.position.y = 1.51;
      sWall.add(winFrame);

      const winTop = winFrame.clone();
      winTop.position.y = 2.75;
      sWall.add(winTop);

      const tubeCount = Math.max(3, Math.floor((segW - 0.36) / 0.20));
      for (let t = 0; t < tubeCount; t++) {
        const tx =
          -(segW - 0.48) * 0.5 + (tubeCount === 1 ? 0 : (t / (tubeCount - 1)) * (segW - 0.48));
        const bambooTube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.036, 1.12, 8),
          materials.glazedEmerald
        );
        bambooTube.position.set(tx, 2.13, 0);
        sWall.add(bambooTube);

        for (const ny of [1.85, 2.13, 2.41]) {
          const nodeRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.048, 0.013, 6, 10),
            materials.glazedEmerald
          );
          nodeRing.rotation.x = Math.PI * 0.5;
          nodeRing.position.set(tx, ny, 0);
          sWall.add(nodeRing);
        }
      }

      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(segW, 1.35, 0.42),
        materials.brickCarving
      );
      upper.position.y = 3.48;
      sWall.add(upper);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(segW + 0.16, 0.16, 0.58),
        materials.lingnanRoofTile
      );
      cap.position.y = 4.24;
      sWall.add(cap);

      group.add(sWall);
    }
  }

  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  return { group };
}

/**
 * STAGE 3: Carved Stone & Foshan Cast-Iron Moon-Terrace + 7-Bay Juxiantang Grand Hall
 * (`中进聚贤堂七间 · 瑞狮望柱、佛山铁铸通花月台与立体云龙御路`)
 */
export function buildStage3JuxiantangAndTerrace(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage3_JuxiantangAndMoonTerrace';

  // 3.1 Front Courtyard Granite Paving (`首进大庭院麻石铺地`, topY = PLAIN_Y + 0.12 = 0.47)
  const frontCourt = new THREE.Mesh(
    new THREE.BoxGeometry(23.6, 0.24, 8.5),
    materials.courtyardPaving
  );
  frontCourt.position.set(0, PLAIN_Y, 9.25);
  group.add(frontCourt);

  // Raised Central Granite Spirit Path (`首进中轴麻石甬道`, topY = PLAIN_Y + 0.20 = 0.55)
  const spiritPath = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.20, 3.5),
    materials.cantoneseGranite
  );
  spiritPath.position.set(0, PLAIN_Y + 0.10, 11.75);
  group.add(spiritPath);

  // 3.2 Protruding Carved Granite & Foshan Cast-Iron Moon-Terrace (`聚贤堂石雕铁铸通花月台`, topY = PLAIN_Y + 0.72 = 1.07)
  const terraceW = 10.8;
  const terraceD = 4.3;
  const terraceH = 0.72;
  const terraceZ = 6.95;

  const terraceGroup = new THREE.Group();
  terraceGroup.position.set(0, PLAIN_Y, terraceZ);

  // Moulded Sumpter-Waist Granite Platform (`tBase` dy = 0.26 -> topY = 0.61, >= 0.06m above spiritPath 0.55!)
  const tBase = new THREE.Mesh(
    new THREE.BoxGeometry(terraceW + 0.26, 0.26, terraceD + 0.26),
    materials.cantoneseGranite
  );
  tBase.position.y = 0.13;
  terraceGroup.add(tBase);

  const tWaist = new THREE.Mesh(
    new THREE.BoxGeometry(terraceW - 0.08, terraceH - 0.40, terraceD - 0.08),
    materials.brickCarving
  );
  tWaist.position.y = 0.26 + (terraceH - 0.40) * 0.5;
  terraceGroup.add(tWaist);

  const tDeck = new THREE.Mesh(
    new THREE.BoxGeometry(terraceW + 0.18, 0.14, terraceD + 0.18),
    materials.carvedGranite
  );
  tDeck.position.y = terraceH - 0.07;
  terraceGroup.add(tDeck);

  const postY = terraceH;
  const postH = 0.96;

  const addBalustradeSpan = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const rotY = Math.atan2(dx, dz);

    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.16, len - 0.20),
      materials.carvedGranite
    );
    curb.position.set(mx, postY + 0.08, mz);
    curb.rotation.y = rotY;
    terraceGroup.add(curb);

    // Double-layered Foshan Cast-Iron Openwork Floral Panel (`佛山铁铸麒麟博古通花栏板`)
    const ironFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.60, len - 0.22),
      materials.castIronDark
    );
    ironFrame.position.set(mx, postY + 0.46, mz);
    ironFrame.rotation.y = rotY;
    terraceGroup.add(ironFrame);

    for (const off of [-0.032, 0.032]) {
      const ironPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(len - 0.26, 0.56),
        materials.castIronCutout
      );
      ironPanel.position.set(mx + Math.cos(rotY) * off, postY + 0.46, mz - Math.sin(rotY) * off);
      ironPanel.rotation.y = rotY + Math.PI * 0.5;
      terraceGroup.add(ironPanel);
    }

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.10, len - 0.16),
      materials.carvedGranite
    );
    cap.position.set(mx, postY + 0.81, mz);
    cap.rotation.y = rotY;
    terraceGroup.add(cap);
  };

  const addStonePost = (px, pz, withLion = false) => {
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, postH, 0.24),
      materials.carvedGranite
    );
    shaft.position.set(px, postY + postH * 0.5, pz);
    terraceGroup.add(shaft);

    if (withLion) {
      const lionCap = createSculptedCantoneseLion(THREE, materials, {
        scale: 0.34,
        mat: materials.carvedGranite,
        withBall: px > 0,
      });
      lionCap.position.set(px, postY + postH, pz);
      terraceGroup.add(lionCap);
    } else {
      const lotusNeck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.11, 0.08, 10),
        materials.carvedGranite
      );
      lotusNeck.position.set(px, postY + postH + 0.04, pz);
      terraceGroup.add(lotusNeck);

      const finial = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 10),
        materials.carvedGranite
      );
      finial.scale.set(0.95, 1.32, 0.95);
      finial.position.set(px, postY + postH + 0.18, pz);
      terraceGroup.add(finial);
    }
  };

  const hx = terraceW * 0.5 - 0.14;
  const hz = terraceD * 0.5 - 0.14;
  const gateHalfW = 1.85;

  for (const sx of [-1, 1]) {
    addStonePost(sx * hx, hz, true);
    addStonePost(sx * gateHalfW, hz, true);
    addBalustradeSpan(sx * hx, hz, sx * gateHalfW, hz);

    addStonePost(sx * hx, 0, false);
    addStonePost(sx * hx, -hz, true);
    addBalustradeSpan(sx * hx, hz, sx * hx, 0);
    addBalustradeSpan(sx * hx, 0, sx * hx, -hz);
  }

  // South Central Stairway + 3D Carved Granite Cloud-Dragon Imperial Ramp (`麻石镂雕云龙戏珠御路石`)
  for (let s = 0; s < 4; s++) {
    const sh = terraceH * ((4 - s) / 4);
    for (const sx of [-1, 1]) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.02, sh, 0.34),
        materials.carvedGranite
      );
      step.position.set(sx * 1.28, sh * 0.5, hz + 0.28 + s * 0.32);
      terraceGroup.add(step);
    }
  }

  const rampGroup = new THREE.Group();
  rampGroup.position.set(0, terraceH * 0.48, hz + 0.72);
  rampGroup.rotation.x = Math.atan2(terraceH, 1.42);

  const dragonRampSlab = new THREE.Mesh(
    new THREE.BoxGeometry(1.50, 0.18, 1.54),
    materials.brickCarving
  );
  rampGroup.add(dragonRampSlab);

  for (const sx of [-0.72, 0.72]) {
    const border = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.24, 1.56),
      materials.carvedGranite
    );
    border.position.x = sx;
    rampGroup.add(border);
  }

  // 3D Coiling Stone Dragon & Pearl Relief on the Imperial Ramp (`立体盘龙戏珠高浮雕`)
  const rampDragonPts = [
    new THREE.Vector3(-0.34, 0.12, 0.54),
    new THREE.Vector3(0.28, 0.15, 0.18),
    new THREE.Vector3(-0.26, 0.16, -0.22),
    new THREE.Vector3(0.0, 0.18, -0.50),
  ];
  const rampDragon = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, rampDragonPts, 0.08, 0.12, 12, 8, 0.09),
    materials.carvedGranite
  );
  rampGroup.add(rampDragon);

  const rampPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    materials.carvedGranite
  );
  rampPearl.position.set(0, 0.18, 0.0);
  rampGroup.add(rampPearl);

  terraceGroup.add(rampGroup);

  // Sculpted Bronze Tripod Ceremonial Censer (`聚贤堂月台双耳三足兽面宝鼎`)
  const censerGroup = new THREE.Group();
  censerGroup.position.set(0, postY, -0.15);

  const cPed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.50, 0.58, 0.24, 8),
    materials.carvedGranite
  );
  cPed.position.y = 0.12;
  censerGroup.add(cPed);

  for (let l = 0; l < 3; l++) {
    const la = (l / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.045, 0.42, 8),
      materials.castIronDark
    );
    leg.position.set(Math.cos(la) * 0.28, 0.42, Math.sin(la) * 0.28);
    leg.rotation.z = Math.cos(la) * 0.18;
    leg.rotation.x = -Math.sin(la) * 0.18;
    censerGroup.add(leg);
  }

  const cBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 14),
    materials.castIronDark
  );
  cBody.scale.set(1.06, 0.84, 1.06);
  cBody.position.y = 0.74;
  censerGroup.add(cBody);

  const cRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.055, 8, 20),
    materials.gildedLacquer
  );
  cRim.rotation.x = Math.PI * 0.5;
  cRim.position.y = 1.04;
  censerGroup.add(cRim);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.032, 6, 12, Math.PI * 1.25),
      materials.castIronDark
    );
    ear.position.set(sx * 0.44, 1.02, 0);
    ear.rotation.z = -sx * 0.45;
    censerGroup.add(ear);
  }

  const cDome = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.24, 10),
    materials.castIronDark
  );
  cDome.position.y = 1.18;
  censerGroup.add(cDome);

  const cLion = createSculptedCantoneseLion(THREE, materials, {
    scale: 0.28,
    mat: materials.gildedLacquer,
    withBall: true,
  });
  cLion.position.y = 1.28;
  censerGroup.add(cLion);

  terraceGroup.add(censerGroup);
  group.add(terraceGroup);

  // 3.3 Central 7-Bay Juxiantang Grand Assembly Hall (`中进聚贤堂七间 · 酸枝满洲窗与金漆木雕`)
  const juxiantang = createLingnanHall(THREE, materials, {
    width: 24.4,
    depth: 10.4,
    baseY: PLAIN_Y,
    plinthH: 0.78,
    eaveH: 5.95,
    ridgeH: 8.85,
    bays: 7,
    frontStyle: 'manchurianHall',
    twoStory: false,
    useOysterGable: false,
    plaqueMat: materials.plaqueJuxian,
    withSteps: false,
  });
  juxiantang.position.set(0, PLAIN_Y, -0.6);
  group.add(juxiantang);

  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  return { group };
}

/**
 * STAGE 4: Two-Story Rear Ancestral Hall (`后进崇德堂`), Twin `青云巷` Cooling Alleys & Six East/West Side Halls
 * (`三进三路九堂合院 · 后进二层神龛堂、青云巷与东西六厅`)
 */
export function buildStage4RearHallAndNineHalls(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage4_NineHallsAndQingyunAlleys';

  // 4.1 Rear Central Courtyard Granite Paving (`后进庭院麻石铺地`, topY = PLAIN_Y + 0.14 = 0.49)
  const rearCourt = new THREE.Mesh(
    new THREE.BoxGeometry(23.6, 0.28, 8.1),
    materials.courtyardPaving
  );
  rearCourt.position.set(0, PLAIN_Y, -10.2);
  group.add(rearCourt);

  const rearPath = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.24, 7.6),
    materials.cantoneseGranite
  );
  rearPath.position.set(0, PLAIN_Y + 0.12, -10.2);
  group.add(rearPath);

  // 4.2 Central 7-Bay Two-Story Rear Ancestral Shrine Hall (`后进崇德堂 · 七间二层蚝壳镬耳神龛大楼`)
  const rearHall = createLingnanHall(THREE, materials, {
    width: 24.4,
    depth: 9.6,
    baseY: PLAIN_Y,
    plinthH: 0.84,
    eaveH: 6.85,
    ridgeH: 9.65,
    bays: 7,
    frontStyle: 'manchurianHall',
    twoStory: true,
    useOysterGable: true,
    plaqueMat: materials.plaqueChongde,
    withSteps: true,
  });
  rearHall.position.set(0, PLAIN_Y, -19.4);
  group.add(rearHall);

  // 4.3 Twin `青云巷` Cooling Breeze Alleys (`东西两条青云冷巷`, X = ±14.1, topY = PLAIN_Y + 0.08 = 0.43)
  for (const sx of [-1, 1]) {
    const ax = sx * 14.1;
    const alleySlab = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.16, 46.2),
      materials.cantoneseGranite
    );
    alleySlab.position.set(ax, PLAIN_Y, -1.6);
    group.add(alleySlab);

    // South & North `青云巷` Brick-Carved & Lime-Sculpture Gate Portals (`青云巷门楼`, >= 3.45m clear headroom!)
    for (const [gz, hasPlaque] of [
      [21.6, true],
      [-24.2, false],
    ]) {
      const portal = new THREE.Group();
      portal.position.set(ax, PLAIN_Y + 0.08, gz);

      for (const px of [-1.25, 1.25]) {
        const pierBase = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.65, 0.62),
          materials.cantoneseGranite
        );
        pierBase.position.set(px, 0.325, 0);
        portal.add(pierBase);

        const pier = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 3.55, 0.56),
          materials.rubbedBlueBrick
        );
        pier.position.set(px, 0.65 + 1.775, 0);
        portal.add(pier);
      }

      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(3.28, 0.72, 0.60),
        materials.brickCarving
      );
      lintel.position.set(0, 3.82, 0);
      portal.add(lintel);

      if (hasPlaque) {
        const qPlaque = new THREE.Mesh(
          new THREE.BoxGeometry(1.52, 0.54, 0.12),
          materials.plaqueQingyun
        );
        qPlaque.position.set(0, 3.79, 0.31);
        portal.add(qPlaque);
      }

      const limeCornice = new THREE.Mesh(
        new THREE.BoxGeometry(3.48, 0.14, 0.70),
        materials.whiteLimeTrim
      );
      limeCornice.position.set(0, 4.21, 0);
      limeCornice.userData.isRoof = true;
      portal.add(limeCornice);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(3.64, 0.20, 0.84),
        materials.lingnanRoofTile
      );
      cap.position.set(0, 4.34, 0);
      cap.userData.isRoof = true;
      portal.add(cap);

      group.add(portal);
    }
  }

  // 4.4 Six East & West Road Side Halls (`东西两路三进六厅 — 完成“三进三路九堂”规制`)
  const sideHallRows = [
    { z: 18.0, depth: 7.6, plinthH: 0.54, eaveH: 4.75, ridgeH: 6.95, oyster: false, style: 'recessedGate' },
    { z: -0.6, depth: 8.6, plinthH: 0.58, eaveH: 5.05, ridgeH: 7.35, oyster: true, style: 'manchurianHall' },
    { z: -19.4, depth: 8.2, plinthH: 0.60, eaveH: 5.15, ridgeH: 7.45, oyster: true, style: 'manchurianHall' },
  ];

  for (const sx of [-1, 1]) {
    const roadX = sx * 22.0;

    for (const row of sideHallRows) {
      const sideHall = createLingnanHall(THREE, materials, {
        width: 11.2,
        depth: row.depth,
        baseY: PLAIN_Y,
        plinthH: row.plinthH,
        eaveH: row.eaveH,
        ridgeH: row.ridgeH,
        bays: 3,
        frontStyle: row.style,
        twoStory: false,
        useOysterGable: row.oyster,
        plaqueMat: null,
        withSteps: true,
      });
      sideHall.position.set(roadX, PLAIN_Y, row.z);
      group.add(sideHall);
    }

    // Side-Road Sky-Well Courtyards (`东西路四座麻石天井`, topY = PLAIN_Y + 0.11 = 0.46)
    for (const cz of [8.8, -10.2]) {
      const skyWell = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 0.22, 7.2),
        materials.courtyardPaving
      );
      skyWell.position.set(roadX, PLAIN_Y, cz);
      group.add(skyWell);
    }
  }

  group.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  return { group };
}

/**
 * STAGE 5: Eight Covered Courtyard Cloister Galleries (`连廊穿插 · 灰塑绿琉璃竹节回廊与两厢通廊`)
 */
export function buildStage5CourtyardGalleries(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage5_CourtyardGalleries';

  for (const sx of [-1, 1]) {
    const frontGal = createLingnanGalleryCorridor(THREE, materials, {
      lengthZ: 7.7,
      widthX: 2.48,
      baseY: PLAIN_Y,
      deckH: 0.34,
      eaveH: 3.58,
      ridgeH: 4.48,
    });
    frontGal.position.set(sx * 10.4, PLAIN_Y, 9.2);
    group.add(frontGal);

    const rearGal = createLingnanGalleryCorridor(THREE, materials, {
      lengthZ: 7.5,
      widthX: 2.48,
      baseY: PLAIN_Y,
      deckH: 0.36,
      eaveH: 3.62,
      ridgeH: 4.52,
    });
    rearGal.position.set(sx * 10.4, PLAIN_Y, -10.2);
    group.add(rearGal);

    for (const gz of [8.8, -10.2]) {
      const sideGal = createLingnanGalleryCorridor(THREE, materials, {
        lengthZ: 7.0,
        widthX: 2.15,
        baseY: PLAIN_Y,
        deckH: 0.32,
        eaveH: 3.45,
        ridgeH: 4.30,
      });
      sideGal.position.set(sx * 26.2, PLAIN_Y, gz);
      group.add(sideGal);
    }
  }

  return { group };
}

/**
 * STAGE 6: Eleven Monumental 5-Tier Polychrome Shiwan Ceramic Roof Ridges
 * (`十一条石湾文如璧陶塑双龙戏珠鳌鱼人物花鸟瓦脊登顶`)
 */
export function buildStage6ShiwanCeramicRidges(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage6_ShiwanCeramicRidges';

  // 1. Entrance Hall 21m Shiwan Ceramic Ridge (`头门陶塑双龙鳌鱼花脊`)
  const r1 = createShiwanCeramicRidge(THREE, materials, {
    spanX: 20.6,
    ridgeY: PLAIN_Y + 0.62 + 7.90,
    heightScale: 1.06,
    withCentralPearl: true,
  });
  r1.position.z = 18.0;
  group.add(r1);

  // 2. Juxiantang 27m-Class Masterpiece Ridge (`聚贤堂二十七米级镇馆陶塑双龙戏珠鳌鱼花脊`)
  const r2 = createShiwanCeramicRidge(THREE, materials, {
    spanX: 23.0,
    ridgeY: PLAIN_Y + 0.78 + 8.90,
    heightScale: 1.24,
    withCentralPearl: true,
  });
  r2.position.z = -0.6;
  group.add(r2);

  // 3. Rear Chongdetang Two-Story Ancestral Hall Ridge (`后进崇德堂陶塑双龙花脊`)
  const r3 = createShiwanCeramicRidge(THREE, materials, {
    spanX: 23.0,
    ridgeY: PLAIN_Y + 0.84 + 9.70,
    heightScale: 1.14,
    withCentralPearl: true,
  });
  r3.position.z = -19.4;
  group.add(r3);

  // 4–9. Six East & West Road Side Hall Ceramic Ridges (`东西两路六厅石湾鳌鱼瓦脊`)
  const sideRidgeRows = [
    { z: 18.0, y: PLAIN_Y + 0.54 + 7.00 },
    { z: -0.6, y: PLAIN_Y + 0.58 + 7.40 },
    { z: -19.4, y: PLAIN_Y + 0.60 + 7.50 },
  ];
  for (const sx of [-1, 1]) {
    for (const sr of sideRidgeRows) {
      const sideR = createShiwanCeramicRidge(THREE, materials, {
        spanX: 9.8,
        ridgeY: sr.y,
        heightScale: 0.85,
        withCentralPearl: false,
      });
      sideR.position.set(sx * 22.0, sr.y, sr.z);
      group.add(sideR);
    }

    // 10–11. Twin South `青云巷` Portal Ceramic Ridges (`东西青云门楼陶塑鳌鱼小脊`)
    const portalY = PLAIN_Y + 0.08 + 4.38;
    const portalR = createShiwanCeramicRidge(THREE, materials, {
      spanX: 3.3,
      ridgeY: portalY,
      heightScale: 0.62,
      withCentralPearl: false,
    });
    portalR.position.set(sx * 14.1, portalY, 21.6);
    group.add(portalR);
  }

  return { group };
}

/**
 * STAGE 7: Lychee Bay Flower-Boats, Pearl River Egrets, Canal Koi & 72 Cantonese Stained-Glass Palace Lanterns
 * (`西关风华 · 荔湾满洲窗红艇、珠水白鹭与广东七十二县六角玻璃宫灯`)
 */
export function buildStage7LivelyLingnanAndLanterns(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage7_LycheeBoatsEgretsAnd72Lanterns';

  const animatedBoats = [];
  const animatedEgrets = [];
  const animatedKoi = [];
  const animatedLanterns = [];

  const placeLantern = (parent, x, y, z, scale = 0.92, phase = 0) => {
    const l = createCantoneseGlassLantern(THREE, materials, { scale });
    l.position.set(x, y, z);
    parent.add(l);
    animatedLanterns.push({ mesh: l, phase });
  };

  // 7.1 Three Cantonese Painted Lychee Bay Sampan Flower-Boats (`三艘西关荔枝湾满洲窗画舫红艇`, 3 × 2 = 6 lanterns!)
  const boatSpecs = [
    { x: -12.0, z: 51.4, rotY: 0.08, scale: 1.05, speed: 0.52, ampX: 3.4, phase: 0.0 },
    { x: 14.5, z: 55.6, rotY: Math.PI - 0.06, scale: 1.02, speed: 0.44, ampX: 3.8, phase: 2.1 },
    { x: -25.5, z: 58.2, rotY: 0.04, scale: 0.96, speed: 0.48, ampX: 2.8, phase: 4.2 },
  ];
  boatSpecs.forEach((bs, idx) => {
    const boat = createLycheeFlowerBoat(THREE, materials, { scale: bs.scale });
    boat.position.set(bs.x, WATER_Y + 0.16, bs.z);
    boat.rotation.y = bs.rotY;
    placeLantern(boat, -2.02, 1.46, 0, 0.72, idx * 1.1);
    placeLantern(boat, 2.02, 1.46, 0, 0.72, idx * 1.1 + 0.8);
    group.add(boat);
    animatedBoats.push({ mesh: boat, ...bs, baseY: WATER_Y + 0.16 });
  });

  // 7.2 Remaining 66 Cantonese Stained-Glass Palace Lanterns across the Nine-Hall Compound -> Exact 72 Total!
  // A) Entrance Hall South & North eaves (6 + 6 = 12)
  for (let i = 0; i < 6; i++) {
    const lx = -9.6 + i * 3.84;
    placeLantern(group, lx, PLAIN_Y + 5.68, 22.42, 0.94, i * 0.5);
    placeLantern(group, lx, PLAIN_Y + 5.68, 13.58, 0.90, i * 0.5 + 0.4);
  }

  // B) Juxiantang South & North eaves + Moon-Terrace corners (8 + 8 + 4 = 20)
  for (let i = 0; i < 8; i++) {
    const lx = -10.8 + i * (21.6 / 7);
    placeLantern(group, lx, PLAIN_Y + 6.45, 4.82, 0.98, i * 0.45);
    placeLantern(group, lx, PLAIN_Y + 6.45, -6.02, 0.92, i * 0.45 + 0.3);
  }
  for (const [tx, tz] of [
    [-4.6, 8.8],
    [4.6, 8.8],
    [-4.6, 5.2],
    [4.6, 5.2],
  ]) {
    placeLantern(group, tx, PLAIN_Y + 2.62, tz, 0.82, tx * 0.2);
  }

  // C) Rear Chongdetang Two-Story Ancestral Hall South eaves (8)
  for (let i = 0; i < 8; i++) {
    const lx = -10.8 + i * (21.6 / 7);
    placeLantern(group, lx, PLAIN_Y + 7.38, -14.38, 0.96, i * 0.52);
  }

  // D) Six East & West Road Side Halls front eaves (6 × 2 = 12)
  for (const sx of [-1, 1]) {
    for (const [hz, hy] of [
      [22.02, PLAIN_Y + 5.05],
      [3.92, PLAIN_Y + 5.38],
      [-15.08, PLAIN_Y + 5.50],
    ]) {
      placeLantern(group, sx * 22.0 - 2.6, hy, hz, 0.86, hz * 0.1);
      placeLantern(group, sx * 22.0 + 2.6, hy, hz, 0.86, hz * 0.1 + 0.6);
    }
  }

  // E) Four Central Courtyard Cloister Galleries (4 × 3 = 12)
  for (const sx of [-1, 1]) {
    for (const gz of [6.6, 9.2, 11.8]) {
      placeLantern(group, sx * 9.20, PLAIN_Y + 3.48, gz, 0.76, gz * 0.3);
    }
    for (const gz of [-12.6, -10.2, -7.8]) {
      placeLantern(group, sx * 9.20, PLAIN_Y + 3.52, gz, 0.76, gz * 0.3);
    }
  }

  // F) Twin South `青云巷` Portals (2 × 1 = 2, hung at `PLAIN_Y + 4.02` so clear headroom >= 3.1m!) -> 6 + 12 + 20 + 8 + 12 + 12 + 2 = 72!
  for (const sx of [-1, 1]) {
    placeLantern(group, sx * 14.1, PLAIN_Y + 4.02, 22.12, 0.78, sx);
  }

  // 7.3 Eight Pearl River White Egrets (`八只珠水白鹭`: 5 soaring + 3 wading/perched)
  const buildEgret = (flying = true) => {
    const bird = new THREE.Group();
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.34, 6, 8),
      materials.egretFeather
    );
    torso.rotation.x = Math.PI * 0.5;
    bird.add(torso);

    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.22, 6),
      materials.egretFeather
    );
    tail.rotation.x = -Math.PI * 0.5;
    tail.position.set(0, 0.01, -0.26);
    bird.add(tail);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.044, 0.30, 6),
      materials.egretFeather
    );
    neck.position.set(0, 0.15, 0.20);
    neck.rotation.x = 0.42;
    bird.add(neck);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      materials.egretFeather
    );
    head.position.set(0, 0.27, 0.26);
    bird.add(head);

    const beak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.022, 0.19, 6),
      materials.glazedAmber
    );
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.26, 0.38);
    bird.add(beak);

    const wings = [];
    if (flying) {
      for (const sx of [-1, 1]) {
        const wPivot = new THREE.Group();
        wPivot.position.set(sx * 0.06, 0.04, 0.02);
        const innerWing = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.024, 0.24),
          materials.egretFeather
        );
        innerWing.position.x = sx * 0.19;
        wPivot.add(innerWing);

        const outerWing = new THREE.Mesh(
          new THREE.ConeGeometry(0.12, 0.34, 5),
          materials.egretFeather
        );
        outerWing.scale.set(1.0, 1.0, 0.22);
        outerWing.rotation.z = -sx * Math.PI * 0.5;
        outerWing.position.set(sx * 0.52, 0, -0.02);
        wPivot.add(outerWing);

        bird.add(wPivot);
        wings.push({ pivot: wPivot, sign: sx });
      }
    } else {
      for (const sx of [-0.045, 0.045]) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.01, 0.01, 0.30, 5),
          materials.castIronDark
        );
        leg.position.set(sx, -0.18, 0.0);
        bird.add(leg);
      }
    }
    return { bird, wings };
  };

  for (let e = 0; e < 5; e++) {
    const { bird, wings } = buildEgret(true);
    const orbitR = 16 + e * 4.5;
    const baseY = 14.8 + (e % 3) * 2.4;
    group.add(bird);
    animatedEgrets.push({
      mesh: bird,
      wings,
      centerX: (e - 2) * 5.0,
      centerZ: 34.0 + (e % 2) * 14.0,
      orbitR,
      baseY,
      speed: 0.26 + e * 0.03,
      phase: (e / 5) * Math.PI * 2,
    });
  }

  for (const [px, py, pz, ry] of [
    [2.6, PLAIN_Y + 0.65, 44.25, -0.4],
    [-17.4, PLAIN_Y + 0.65, 44.25, 0.5],
    [13.0, PLAIN_Y + 0.62, 64.15, 2.8],
  ]) {
    const { bird } = buildEgret(false);
    bird.position.set(px, py + 0.24, pz);
    bird.rotation.y = ry;
    group.add(bird);
  }

  // 7.4 Twenty-Four Sculpted Swimming Lychee Bay Koi (`二十四尾荔湾游弋锦鲤`)
  for (let k = 0; k < 24; k++) {
    const fish = new THREE.Group();
    const koiMat = k % 3 === 0 ? materials.glazedAmber : materials.koiGold;

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.20, 5, 8),
      koiMat
    );
    body.rotation.x = Math.PI * 0.5;
    fish.add(body);

    const tailFin = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.14, 5),
      koiMat
    );
    tailFin.scale.set(0.35, 1.0, 1.0);
    tailFin.rotation.x = Math.PI * 0.5;
    tailFin.position.z = -0.18;
    fish.add(tailFin);

    const cx = -32 + ((k * 11.7) % 66);
    const cz = 48.0 + (k % 5) * 3.0;
    fish.position.set(cx, WATER_Y - 0.12, cz);
    group.add(fish);
    animatedKoi.push({
      mesh: fish,
      cx,
      cz,
      r: 1.4 + (k % 4) * 0.55,
      speed: 0.65 + (k % 5) * 0.12,
      phase: k * 0.85,
    });
  }

  return {
    group,
    animatedBoats,
    animatedEgrets,
    animatedKoi,
    animatedLanterns,
  };
}
