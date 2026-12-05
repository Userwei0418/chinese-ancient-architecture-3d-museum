/**
 * Nanchang Tengwang Pavilion (`江西南昌 · 滕王阁 · 唐永徽四年 653 / 宋《营造法式》规制`)
 * Seven-Stage Progressive 3D Scene Builders & Spatial Elevation Query (`tengwangHeightAt`)
 */

import {
  createSongHipGableRoof,
  createSongSkirtEave,
  createSongBaoshaPortico,
  createSongDougongFrieze,
  createSongBayWallCore,
  createSongPingzuoBalcony,
  createMarbleBalustradeRun,
  createChishouWaterspoutArray,
  createGuardianStoneLion,
  createCeremonialDragonStair,
  createOctagonalDoubleEavePavilion,
  createFourPillarStonePaifang,
  createXishanMountainPeak,
  createWeepingWillowTree,
  createCamphorTree,
  createBambooClump,
  createGanjiangPleasureBoat,
  createTangSongPalaceLantern,
  createWildGoose,
  createBronzeTripodCenser,
  createBronzeImmortalCrane,
  createLushanScholarRockery,
} from './tengwang_craft.js';

export const WATER_Y = 0.0;
export const GROUND_Y = 1.60;
export const TIER1_Y = 7.60;
export const TIER2_Y = 13.60;

/**
 * Continuous surface elevation query used for grounding props and camera floor clamping.
 */
export function tengwangHeightAt(x, z) {
  // Upper Moon Terrace (`上层汉白玉月台`)
  if (Math.abs(x) <= 13.0 && Math.abs(z) <= 21.0) {
    return TIER2_Y;
  }
  // Upper East/West Ceremonial Stairs
  if (Math.abs(z) <= 4.8 && Math.abs(x) > 13.0 && Math.abs(x) <= 18.8) {
    const t = 1 - (Math.abs(x) - 13.0) / 5.8;
    return TIER1_Y + t * (TIER2_Y - TIER1_Y);
  }
  // Lower Fortress Terrace (`下层两层城垣高台`)
  if (Math.abs(x) <= 21.5 && Math.abs(z) <= 32.0) {
    return TIER1_Y;
  }
  // North/South Wing Bastions (`压江亭 / 挹翠亭高台与游廊`)
  if (x >= -19.5 && x <= -3.0 && Math.abs(z) > 32.0 && Math.abs(z) <= 63.5) {
    return TIER1_Y;
  }
  // Lower East/West Ceremonial Dragon Stairs
  if (Math.abs(z) <= 5.2 && Math.abs(x) > 21.5 && Math.abs(x) <= 29.9) {
    const t = 1 - (Math.abs(x) - 21.5) / 8.4;
    return GROUND_Y + t * (TIER1_Y - GROUND_Y);
  }
  // Ganjiang River West of Zhangjiangmen Embankment (`x < -36.0`)
  if (x < -36.0) {
    // Distant Xishan mountain shore (`x < -94`)
    if (x < -94.0) {
      const m = Math.min(1, (-94.0 - x) / 36.0);
      return -1.2 + m * 14.0;
    }
    return -1.65;
  }
  // Eastern Garden gentle rise
  if (x > 64.0) {
    const rise = Math.min(2.2, (x - 64.0) * 0.06) * (0.65 + 0.35 * Math.cos(z * 0.05));
    return GROUND_Y + Math.max(0, rise);
  }
  return GROUND_Y;
}

// -----------------------------------------------------------------------------
// Helper: Build a Song `永定柱造` Colonnade + Bay-by-Bay `格子门` Hall Story
// -----------------------------------------------------------------------------
function buildPavilionMainStory(THREE, materials, opts) {
  const {
    baseY,
    storyH,
    coreZ,
    coreX,
    colSpanZ,
    colSpanX,
    baysZ = 7,
    baysX = 5,
    colRadius = 0.28,
    dougongJumps = 3,
  } = opts;

  const grp = new THREE.Group();

  // 1. Bay-by-bay Song `格子门` Hall Core (`分间四扇格子门、石门枕连槛与间柱` — safely below concave eave)
  grp.add(
    createSongBayWallCore(THREE, materials, {
      coreZ,
      coreX,
      baseY,
      height: storyH - 0.24,
      baysZ,
      baysX,
    })
  );

  // 2. Perimeter Vermilion Entasis Columns (`朱漆梭柱`) + 2-Part Carved Lotus Bases (`覆盆莲花柱础`)
  const colPositions = [];
  const hz = colSpanZ * 0.5;
  const hx = colSpanX * 0.5;
  for (let i = 0; i <= baysZ; i++) {
    const z = -hz + (i / baysZ) * colSpanZ;
    colPositions.push([hx, z], [-hx, z]);
  }
  for (let j = 1; j < baysX; j++) {
    const x = -hx + (j / baysX) * colSpanX;
    colPositions.push([x, hz], [x, -hz]);
  }

  const plinthGeo = new THREE.BoxGeometry(colRadius * 3.1, 0.12, colRadius * 3.1);
  const lotusGeo = new THREE.CylinderGeometry(colRadius * 1.25, colRadius * 1.52, 0.22, 14);
  const colGeo = new THREE.CylinderGeometry(colRadius * 0.88, colRadius, storyH - 0.62, 16);

  const plinthInst = new THREE.InstancedMesh(plinthGeo, materials.whiteHanMarble, colPositions.length);
  const lotusInst = new THREE.InstancedMesh(lotusGeo, materials.whiteHanMarble, colPositions.length);
  const colsInst = new THREE.InstancedMesh(colGeo, materials.vermilionLacquer, colPositions.length);
  colsInst.castShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < colPositions.length; i++) {
    const [cx, cz] = colPositions[i];
    dummy.position.set(cx, baseY + 0.06, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(cx, baseY + 0.23, cz);
    dummy.updateMatrix();
    lotusInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(cx, baseY + 0.34 + (storyH - 0.62) * 0.5, cz);
    dummy.updateMatrix();
    colsInst.setMatrixAt(i, dummy.matrix);
  }
  for (const im of [plinthInst, lotusInst, colsInst]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    grp.add(im);
  }

  // 3. Gilded Openwork Song `雀替 / 绰幕兽` Brackets beneath Every Column Bay
  const quetiPlacements = [];
  for (let i = 0; i < baysZ; i++) {
    const mz = -hz + ((i + 0.5) / baysZ) * colSpanZ;
    const bayW = colSpanZ / baysZ;
    quetiPlacements.push({ x: hx, z: mz, rotY: 0, len: bayW * 0.58 });
    quetiPlacements.push({ x: -hx, z: mz, rotY: 0, len: bayW * 0.58 });
  }
  for (let j = 0; j < baysX; j++) {
    const mx = -hx + ((j + 0.5) / baysX) * colSpanX;
    const bayW = colSpanX / baysX;
    quetiPlacements.push({ x: mx, z: hz, rotY: Math.PI * 0.5, len: bayW * 0.58 });
    quetiPlacements.push({ x: mx, z: -hz, rotY: Math.PI * 0.5, len: bayW * 0.58 });
  }
  const quetiGeo = new THREE.BoxGeometry(0.14, 0.26, 1.0);
  const quetiInst = new THREE.InstancedMesh(quetiGeo, materials.imperialGildedGold, quetiPlacements.length);
  const quetiY = baseY + storyH - 0.82;
  for (let i = 0; i < quetiPlacements.length; i++) {
    const q = quetiPlacements[i];
    dummy.position.set(q.x, quetiY, q.z);
    dummy.rotation.set(0, q.rotY, 0);
    dummy.scale.set(1, 1, q.len);
    dummy.updateMatrix();
    quetiInst.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  quetiInst.instanceMatrix.needsUpdate = true;
  quetiInst.computeBoundingSphere();
  grp.add(quetiInst);

  // 4. Song `营造法式` Polychrome Architraves (`阑额与普拍枋`) — safely below concave roof!
  const beamY = baseY + storyH - 0.52;
  for (const sx of [-hx, hx]) {
    const beamZ = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.44, colSpanZ + 0.36),
      materials.songPolychromeBeam
    );
    beamZ.position.set(sx, beamY, 0);
    grp.add(beamZ);
  }
  for (const sz of [-hz, hz]) {
    const beamX = new THREE.Mesh(
      new THREE.BoxGeometry(colSpanX - 0.36, 0.44, 0.38),
      materials.songPolychromeBeam
    );
    beamX.position.set(0, beamY, sz);
    grp.add(beamX);
  }

  // 5. Multi-Jump Twin-`下昂` Song `铺作斗栱` Frieze
  grp.add(
    createSongDougongFrieze(THREE, materials, {
      spanZ: colSpanZ,
      spanX: colSpanX,
      y: baseY + storyH - 0.24,
      spacing: 1.32,
      jumps: dougongJumps,
    })
  );

  return grp;
}

// =============================================================================
// STAGE 1: Ganjiang Confluence, Zhangjiangmen Ancient Wharf, Xishan Peaks & Willows
// =============================================================================
export function buildStage1RiverAndXishan(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage1_GanjiangAndXishan';
  const swayTargets = [];

  // 1. Vertex-Colored Riverbed & Eastern Parkland Terrain (`220m × 220m`)
  const seg = 88;
  const size = 220;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    let y = GROUND_Y;
    if (x < -36.0) {
      y = -1.75 + Math.sin(x * 0.08 + z * 0.06) * 0.18;
    } else if (x > 64.0) {
      y = GROUND_Y + Math.min(2.2, (x - 64.0) * 0.06) * (0.65 + 0.35 * Math.cos(z * 0.05));
    }
    pos.setY(i, y);

    if (x < -35.5) {
      colors[i * 3] = 0.14;
      colors[i * 3 + 1] = 0.24;
      colors[i * 3 + 2] = 0.22;
    } else if (x < 56.0 && Math.abs(z) < 74.0) {
      const n = 0.03 * Math.sin(x * 0.4) * Math.cos(z * 0.4);
      colors[i * 3] = 0.54 + n;
      colors[i * 3 + 1] = 0.52 + n;
      colors[i * 3 + 2] = 0.48 + n;
    } else {
      const gVar = 0.04 * Math.sin(x * 0.15 + z * 0.17);
      colors[i * 3] = 0.22 + gVar * 0.5;
      colors[i * 3 + 1] = 0.34 + gVar;
      colors[i * 3 + 2] = 0.21 + gVar * 0.4;
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, materials.terrainVertex);
  terrain.receiveShadow = true;
  group.add(terrain);

  // 2. Ceremonial Paved Axial & Riverside Stone Walkways (`y = GROUND_Y + 0.04` -> zero Z-fight!)
  const eastAxisWalk = new THREE.Mesh(
    new THREE.BoxGeometry(58.0, 0.08, 21.6),
    materials.terracePaving
  );
  eastAxisWalk.position.set(50.5, GROUND_Y + 0.04, 0);
  eastAxisWalk.receiveShadow = true;

  const riversidePromenade = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 0.08, 168.0),
    materials.terracePaving
  );
  riversidePromenade.position.set(-28.8, GROUND_Y + 0.04, 0);
  riversidePromenade.receiveShadow = true;
  group.add(eastAxisWalk, riversidePromenade);

  // 3. Expansive Flowing GLSL Ganjiang Autumn River (`浩渺赣江 · 秋水共长天一色`, `x = -620 .. -35.8`, `z = -520 .. +520`)
  const waterGeo = new THREE.PlaneGeometry(584.2, 1040, 128, 160);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.ganjiangWater);
  waterMesh.position.set(-327.9, WATER_Y, 0);
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // 3b. Seamless Eastern/Northern/Southern Horizon Plain Skirt (`远浦平芜烟水天际裙边` out to `r = 920m` — eliminates sharp 220m terrain cutoff!)
  const skirtGeo = new THREE.PlaneGeometry(1400, 1400, 64, 64);
  skirtGeo.rotateX(-Math.PI * 0.5);
  const sPos = skirtGeo.attributes.position;
  const sCol = new Float32Array(sPos.count * 3);
  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i);
    const sz = sPos.getZ(i);
    let sy = GROUND_Y - 0.14;
    if (sx < -35.8) {
      // Submerge cleanly beneath the expansive Ganjiang River on the west half
      sy = WATER_Y - 1.45;
    } else {
      const edgeDist = Math.max(0, Math.hypot(Math.max(0, sx - 60), Math.max(0, Math.abs(sz) - 60)));
      sy = GROUND_Y - 0.08 + Math.sin(sx * 0.018 + sz * 0.016) * Math.min(2.4, edgeDist * 0.012);
    }
    sPos.setY(i, sy);

    const dist = Math.hypot(sx, sz);
    const hazeBlend = Math.min(1, Math.max(0, (dist - 105) / 280));
    // Smoothly transition from eastern parkland moss-green to misty blue-celadon distant plain (`烟树远汀`)
    sCol[i * 3] = 0.22 * (1 - hazeBlend) + 0.34 * hazeBlend;
    sCol[i * 3 + 1] = 0.33 * (1 - hazeBlend) + 0.42 * hazeBlend;
    sCol[i * 3 + 2] = 0.22 * (1 - hazeBlend) + 0.43 * hazeBlend;
  }
  skirtGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  skirtGeo.computeVertexNormals();
  const horizonSkirt = new THREE.Mesh(skirtGeo, materials.terrainVertex);
  group.add(horizonSkirt);

  // 4. Granite Zhangjiangmen River Embankment, Cornice Coping & Stepped Ancient Ferry Piers
  const riverWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.55, 196.0),
    materials.fortressGranite
  );
  riverWall.position.set(-35.6, 0.42, 0);
  riverWall.castShadow = true;
  riverWall.receiveShadow = true;

  const riverCoping = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.22, 196.4),
    materials.whiteHanMarble
  );
  riverCoping.position.set(-35.65, GROUND_Y - 0.02, 0);
  group.add(riverWall, riverCoping);

  // Embankment Dragon Waterspouts (`驳岸镇水螭首`) facing West into Ganjiang River
  const bankSpouts = [];
  for (let sz = -72; sz <= 72; sz += 12) {
    if (Math.abs(Math.abs(sz) - 36) < 6) continue;
    bankSpouts.push({ x: -36.5, y: 1.05, z: sz, rotY: -Math.PI * 0.5 });
  }
  group.add(createChishouWaterspoutArray(THREE, materials, bankSpouts));

  // Riverside Stone Balustrades (`滨江望江石栏杆`, interrupted at `z = ±36` for ancient ferry steps)
  group.add(
    createMarbleBalustradeRun(THREE, materials, -35.2, -82.0, -35.2, -40.5, GROUND_Y + 0.08, 1.12),
    createMarbleBalustradeRun(THREE, materials, -35.2, -31.5, -35.2, 31.5, GROUND_Y + 0.08, 1.12),
    createMarbleBalustradeRun(THREE, materials, -35.2, 40.5, -35.2, 82.0, GROUND_Y + 0.08, 1.12)
  );

  // Two Stepped Stone Ferry Wharves (`南北双古渡亲水踏跺` + Carved Mooring Bollards & Cheek Walls)
  for (const pierZ of [-36.0, 36.0]) {
    for (let s = 0; s < 8; s++) {
      const stepSlab = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.24, 7.6),
        materials.fortressGranite
      );
      stepSlab.position.set(-36.4 - s * 0.78, GROUND_Y - 0.14 - s * 0.21, pierZ);
      group.add(stepSlab);
    }
    for (const bz of [pierZ - 4.0, pierZ + 4.0]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.95, 0.42),
        materials.whiteHanMarble
      );
      cheek.position.set(-39.1, 0.62, bz);
      cheek.rotation.z = 0.26;
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.26, 1.22, 10),
        materials.whiteHanMarble
      );
      bollard.position.set(-42.1, 0.48, bz);
      const lotusCap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), materials.imperialGildedGold);
      lotusCap.scale.set(1, 1.22, 1);
      lotusCap.position.set(-42.1, 1.18, bz);
      group.add(cheek, bollard, lotusCap);
    }
  }

  // 5. Distant Layered Xishan Mountain Range across the Broad Ganjiang (`西山叠翠 / 暮雨苍山`) + Far Horizon Silhouettes
  const peakSpecs = [
    { x: -195, z: -135, r: 52, h: 26, s: 1.1 },
    { x: -182, z: -72, r: 48, h: 30, s: 2.3 },
    { x: -205, z: -18, r: 58, h: 35, s: 3.7 },
    { x: -178, z: 32, r: 46, h: 27, s: 4.5 },
    { x: -198, z: 84, r: 54, h: 32, s: 5.9 },
    { x: -186, z: 142, r: 50, h: 25, s: 7.2 },
    { x: -248, z: -52, r: 72, h: 42, s: 8.4 },
    { x: -242, z: 48, r: 68, h: 40, s: 9.6 },
    { x: -265, z: -195, r: 74, h: 30, s: 10.8 },
    { x: -260, z: 198, r: 72, h: 29, s: 11.9 },
    // Soft distant misty Poyang / Lushan foothills on the far N / NE / E / SE horizon (`烟峦远黛`)
    { x: 285, z: -240, r: 72, h: 24, s: 13.1 },
    { x: 325, z: -115, r: 78, h: 27, s: 14.4 },
    { x: 345, z: 25, r: 82, h: 22, s: 15.7 },
    { x: 305, z: 175, r: 74, h: 25, s: 16.9 },
    { x: 175, z: -305, r: 70, h: 26, s: 18.2 },
    { x: 45, z: -340, r: 76, h: 29, s: 19.5 },
    { x: -85, z: -320, r: 68, h: 24, s: 20.8 },
    { x: 165, z: 300, r: 68, h: 22, s: 22.1 },
  ];
  for (const pk of peakSpecs) {
    const peakMesh = createXishanMountainPeak(THREE, materials, {
      radius: pk.r,
      height: pk.h,
      seed: pk.s,
    });
    peakMesh.position.set(pk.x, WATER_Y, pk.z);
    group.add(peakMesh);
  }

  // 6. Four Lushan Scholar-Rock Garden Parterres (`东苑庐山叠石奇峰花坛`)
  const rockeryCoords = [
    [34.5, -16.5],
    [34.5, 16.5],
    [60.5, -16.5],
    [60.5, 16.5],
  ];
  rockeryCoords.forEach(([rx, rz], idx) => {
    const rockery = createLushanScholarRockery(THREE, materials, idx * 1.7 + 0.8);
    rockery.position.set(rx, tengwangHeightAt(rx, rz), rz);
    group.add(rockery);
  });

  // 7. Catenary Weeping Willows (`赣江烟柳`), Ancient Camphors (`千年香樟`) & Bamboo Groves (`翠竹`)
  const willowZList = [-76, -64, -50, -24, -15, 15, 24, 50, 64, 76];
  willowZList.forEach((wz, idx) => {
    const wTree = createWeepingWillowTree(THREE, materials, {
      height: 7.4 + (idx % 3) * 0.55,
      leanX: -0.72,
      seed: idx * 1.37 + 0.5,
    });
    wTree.group.position.set(-33.6, GROUND_Y + 0.06, wz);
    group.add(wTree.group);
    swayTargets.push({ mesh: wTree.swayTarget, speed: 1.15 + (idx % 3) * 0.14, amp: 0.032, phase: idx * 0.9 });
  });

  const camphorCoords = [
    [28, -42], [32, -56], [46, -42], [58, -38], [68, -22], [72, -46],
    [28, 42], [32, 56], [46, 42], [58, 38], [68, 22], [72, 46],
    [62, -64], [62, 64],
  ];
  camphorCoords.forEach(([cx, cz], idx) => {
    const cTree = createCamphorTree(THREE, materials, {
      height: 8.2 + (idx % 3) * 0.7,
      seed: idx * 1.91,
    });
    cTree.group.position.set(cx, tengwangHeightAt(cx, cz), cz);
    group.add(cTree.group);
    swayTargets.push({ mesh: cTree.swayTarget, speed: 0.92 + (idx % 3) * 0.12, amp: 0.022, phase: idx * 1.1 });
  });

  const bambooCoords = [
    [24.5, -24], [24.5, 24], [43, -17], [43, 17], [54, -17], [54, 17],
    [-23.5, -68], [-23.5, 68], [26, -68], [26, 68], [48, -58], [48, 58],
  ];
  bambooCoords.forEach(([bx, bz], idx) => {
    const bam = createBambooClump(THREE, materials, {
      culms: 7,
      height: 5.4 + (idx % 3) * 0.5,
      seed: idx * 2.1,
    });
    bam.group.position.set(bx, tengwangHeightAt(bx, bz), bz);
    group.add(bam.group);
    swayTargets.push({ mesh: bam.swayTarget, speed: 1.45, amp: 0.026, phase: idx * 0.75 });
  });

  return { group, swayTargets };
}

// =============================================================================
// STAGE 2: Twelve-Meter Two-Tier Fortress Terrace, Sumeru Moldings, `螭首` & Portals
// =============================================================================
export function buildStage2TwoTierFortressTerrace(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage2_TwoTierFortressTerrace';

  const tier1H = TIER1_Y - GROUND_Y; // 6.0m
  const tier2H = TIER2_Y - TIER1_Y; // 6.0m

  // 1. Lower Fortress Bastion (`下层麻石城垣高台`: `43m (X) × 64m (Z)`)
  const lowerCore = new THREE.Mesh(
    new THREE.BoxGeometry(43.0, tier1H, 64.0),
    materials.fortressGranite
  );
  lowerCore.position.set(0, GROUND_Y + tier1H * 0.5, 0);
  lowerCore.castShadow = true;
  lowerCore.receiveShadow = true;
  group.add(lowerCore);

  // Stepped Sumeru Foot Plinths (`城垣须弥座圭角下枋`, top at `GROUND_Y + 0.64` -> zero Z-fight!)
  for (const sx of [-21.68, 21.68]) {
    for (const [zMid, zLen] of [[-18.8, 26.8], [18.8, 26.8]]) {
      const footZ = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, zLen), materials.whiteHanMarble);
      footZ.position.set(sx, GROUND_Y + 0.36, zMid);
      group.add(footZ);
    }
  }
  for (const sz of [-32.18, 32.18]) {
    const footX = new THREE.Mesh(new THREE.BoxGeometry(43.6, 0.56, 0.42), materials.whiteHanMarble);
    footX.position.set(0, GROUND_Y + 0.36, sz);
    group.add(footX);
  }

  // 4 Chamfered Marble Corner Quoin Pilasters (`城垣隅石包角柱`)
  for (const sx of [-21.48, 21.48]) {
    for (const sz of [-31.98, 31.98]) {
      const quoin = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, tier1H - 0.36, 0.85),
        materials.whiteHanMarble
      );
      quoin.position.set(sx, GROUND_Y + (tier1H - 0.36) * 0.5 + 0.08, sz);
      group.add(quoin);
    }
  }

  // Non-overlapping Paving Strips on Lower Terrace (`y = TIER1_Y + 0.04`) around Upper Terrace (`26m × 42m`)
  const pEast = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 63.8), materials.terracePaving);
  pEast.position.set(17.2, TIER1_Y + 0.04, 0);
  const pWest = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.08, 63.8), materials.terracePaving);
  pWest.position.set(-17.2, TIER1_Y + 0.04, 0);
  const pSouth = new THREE.Mesh(new THREE.BoxGeometry(26.0, 0.08, 10.9), materials.terracePaving);
  pSouth.position.set(0, TIER1_Y + 0.04, 26.45);
  const pNorth = new THREE.Mesh(new THREE.BoxGeometry(26.0, 0.08, 10.9), materials.terracePaving);
  pNorth.position.set(0, TIER1_Y + 0.04, -26.45);
  group.add(pEast, pWest, pSouth, pNorth);

  // Two-Course Molded White Marble Cornice Belt around Lower Fortress (`汉白玉枭混压阑石挑檐`)
  const lowerSubCornice = new THREE.Mesh(
    new THREE.BoxGeometry(43.4, 0.24, 64.4),
    materials.whiteHanMarble
  );
  lowerSubCornice.position.set(0, TIER1_Y - 0.40, 0);
  const lowerCornice = new THREE.Mesh(
    new THREE.BoxGeometry(43.8, 0.30, 64.8),
    materials.whiteHanMarble
  );
  lowerCornice.position.set(0, TIER1_Y - 0.14, 0);
  group.add(lowerSubCornice, lowerCornice);

  // 6 Grand Tang-Song Vaulted City-Gate Portals (`汉白玉券脸石拱门 + 九路鎏金铜钉朱漆城门`)
  const addVaultedFortressPortal = (px, pz, rotY) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, GROUND_Y + 0.08, pz);
    pGrp.rotation.y = rotY;

    // Marble jamb piers (`券脚石墩`)
    for (const sz of [-1.92, 1.92]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.55, 0.44), materials.whiteHanMarble);
      jamb.position.set(0, 1.275, sz);
      pGrp.add(jamb);
    }

    // Semicircular Voussoir Stone Arch Ring (`汉白玉券脸石拱圈` + Keystone `龙门石`)
    const archRing = new THREE.Mesh(
      new THREE.CylinderGeometry(2.12, 2.12, 0.46, 20, 1, false, 0, Math.PI),
      materials.whiteHanMarble
    );
    archRing.rotation.z = Math.PI * 0.5;
    archRing.rotation.y = Math.PI * 0.5;
    archRing.position.set(0, 2.55, 0);

    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.38), materials.imperialGildedGold);
    keystone.position.set(0, 4.62, 0);

    // Recessed Studded Crimson Tang-Song City Gate (`九路铜钉铺首双扇朱门`)
    const gateLeaves = new THREE.Mesh(
      new THREE.PlaneGeometry(3.40, 2.55),
      materials.fortressStuddedGate
    );
    gateLeaves.position.set(0.18, 1.28, 0);
    gateLeaves.rotation.y = Math.PI * 0.5;

    const gateArchLunette = new THREE.Mesh(
      new THREE.CylinderGeometry(1.70, 1.70, 0.34, 18, 1, false, 0, Math.PI),
      materials.crimsonTimber
    );
    gateArchLunette.rotation.z = Math.PI * 0.5;
    gateArchLunette.rotation.y = Math.PI * 0.5;
    gateArchLunette.position.set(0.02, 2.55, 0);

    pGrp.add(archRing, keystone, gateLeaves, gateArchLunette);
    group.add(pGrp);
  };

  for (const sz of [-18.5, 18.5]) {
    addVaultedFortressPortal(21.55, sz, 0);
    addVaultedFortressPortal(-21.55, sz, Math.PI);
  }
  addVaultedFortressPortal(5.5, 32.05, -Math.PI * 0.5);
  addVaultedFortressPortal(5.5, -32.05, Math.PI * 0.5);

  // Han Yu's `"瑰伟绝特"` Framed Marble Plaque above Lower East Terrace Brow
  const guiweiFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 1.56, 4.52),
    materials.whiteHanMarble
  );
  guiweiFrame.position.set(21.58, TIER1_Y - 1.22, 0);
  const guiweiPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 1.32, 4.20),
    materials.plaqueGuiwei
  );
  guiweiPlaque.position.set(21.66, TIER1_Y - 1.22, 0);
  group.add(guiweiFrame, guiweiPlaque);

  // Lower East (`+X`) & West (`-X`) Grand Ceremonial Dragon Staircases (`三出陛云龙御路`)
  const lowerStairEast = createCeremonialDragonStair(THREE, materials, {
    riseY: tier1H + 0.04,
    runX: 8.4,
    totalWidthZ: 9.6,
    rampWidthZ: 2.8,
    steps: 24,
  });
  lowerStairEast.position.set(21.5, GROUND_Y, 0);

  const lowerStairWest = createCeremonialDragonStair(THREE, materials, {
    riseY: tier1H + 0.04,
    runX: 8.4,
    totalWidthZ: 9.6,
    rampWidthZ: 2.8,
    steps: 24,
  });
  lowerStairWest.rotation.y = Math.PI;
  lowerStairWest.position.set(-21.5, GROUND_Y, 0);
  group.add(lowerStairEast, lowerStairWest);

  // 4 Sculpted 15-Part Guardian Stone Lions (`守门汉白玉瑞狮`) at East & West Stairway Feet
  for (const [lx, lz, rotY] of [
    [30.8, -5.8, Math.PI * 0.5],
    [30.8, 5.8, Math.PI * 0.5],
    [-30.8, -5.8, -Math.PI * 0.5],
    [-30.8, 5.8, -Math.PI * 0.5],
  ]) {
    const lion = createGuardianStoneLion(THREE, materials, 1.12);
    lion.position.set(lx, GROUND_Y + 0.04, lz);
    lion.rotation.y = rotY;
    group.add(lion);
  }

  // Lower Terrace Perimeter Marble Balustrades (leaving openings for East/West stairs & N/S Wing Galleries)
  const bY1 = TIER1_Y + 0.08;
  group.add(
    createMarbleBalustradeRun(THREE, materials, 21.2, -31.7, 21.2, -5.0, bY1),
    createMarbleBalustradeRun(THREE, materials, 21.2, 5.0, 21.2, 31.7, bY1),
    createMarbleBalustradeRun(THREE, materials, -21.2, -31.7, -21.2, -5.0, bY1),
    createMarbleBalustradeRun(THREE, materials, -21.2, 5.0, -21.2, 31.7, bY1),
    createMarbleBalustradeRun(THREE, materials, -21.2, 31.7, -11.5, 31.7, bY1),
    createMarbleBalustradeRun(THREE, materials, -2.5, 31.7, 21.2, 31.7, bY1),
    createMarbleBalustradeRun(THREE, materials, -21.2, -31.7, -11.5, -31.7, bY1),
    createMarbleBalustradeRun(THREE, materials, -2.5, -31.7, 21.2, -31.7, bY1)
  );

  // 2. Upper Moon Terrace (`上层汉白玉须弥座月台`: `26m (X) × 42m (Z)`)
  const upperCore = new THREE.Mesh(
    new THREE.BoxGeometry(26.0, tier2H - 0.08, 42.0),
    materials.fortressGranite
  );
  upperCore.position.set(0, TIER1_Y + 0.08 + (tier2H - 0.08) * 0.5, 0);
  upperCore.castShadow = true;
  upperCore.receiveShadow = true;
  group.add(upperCore);

  // Upper Terrace Stepped Marble Sumeru Foot Molding & Corner Pilasters
  for (const sx of [-13.16, 13.16]) {
    for (const [zMid, zLen] of [[-12.6, 16.4], [12.6, 16.4]]) {
      const uFootZ = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, zLen), materials.whiteHanMarble);
      uFootZ.position.set(sx, TIER1_Y + 0.34, zMid);
      group.add(uFootZ);
    }
  }
  for (const sz of [-21.16, 21.16]) {
    const uFootX = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.52, 0.36), materials.whiteHanMarble);
    uFootX.position.set(0, TIER1_Y + 0.34, sz);
    group.add(uFootX);
  }
  for (const sx of [-12.96, 12.96]) {
    for (const sz of [-20.96, 20.96]) {
      const uQuoin = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, tier2H - 0.42, 0.68),
        materials.whiteHanMarble
      );
      uQuoin.position.set(sx, TIER1_Y + 0.08 + (tier2H - 0.42) * 0.5, sz);
      group.add(uQuoin);
    }
  }

  const upperSubCornice = new THREE.Mesh(
    new THREE.BoxGeometry(26.4, 0.22, 42.4),
    materials.whiteHanMarble
  );
  upperSubCornice.position.set(0, TIER2_Y - 0.38, 0);
  const upperCornice = new THREE.Mesh(
    new THREE.BoxGeometry(26.8, 0.30, 42.8),
    materials.whiteHanMarble
  );
  upperCornice.position.set(0, TIER2_Y - 0.14, 0);
  group.add(upperSubCornice, upperCornice);

  // 3. 68 Sculpted 3D `汉白玉螭首` Horned Dragon Waterspout Gargoyles jutting from Both Terrace Cornices!
  const chishouPlacements = [];
  // Lower Terrace East & West (`x = ±21.75`)
  for (const zVal of [-29.0, -23.5, -18.0, -12.5, -7.0, 7.0, 12.5, 18.0, 23.5, 29.0]) {
    chishouPlacements.push({ x: 21.75, y: TIER1_Y - 0.22, z: zVal, rotY: Math.PI * 0.5 });
    chishouPlacements.push({ x: -21.75, y: TIER1_Y - 0.22, z: zVal, rotY: -Math.PI * 0.5 });
  }
  // Lower Terrace North & South (`z = ±32.25`, skipping N/S gallery link `-11.5 .. -2.5`)
  for (const xVal of [-19.0, -14.0, 0.0, 5.5, 11.0, 16.5, 20.0]) {
    chishouPlacements.push({ x: xVal, y: TIER1_Y - 0.22, z: 32.25, rotY: 0 });
    chishouPlacements.push({ x: xVal, y: TIER1_Y - 0.22, z: -32.25, rotY: Math.PI });
  }
  // Upper Moon Terrace East & West (`x = ±13.25`)
  for (const zVal of [-18.5, -13.5, -8.5, 8.5, 13.5, 18.5]) {
    chishouPlacements.push({ x: 13.25, y: TIER2_Y - 0.22, z: zVal, rotY: Math.PI * 0.5 });
    chishouPlacements.push({ x: -13.25, y: TIER2_Y - 0.22, z: zVal, rotY: -Math.PI * 0.5 });
  }
  // Upper Moon Terrace North & South (`z = ±21.25`)
  for (const xVal of [-10.5, -5.2, 0.0, 5.2, 10.5]) {
    chishouPlacements.push({ x: xVal, y: TIER2_Y - 0.22, z: 21.25, rotY: 0 });
    chishouPlacements.push({ x: xVal, y: TIER2_Y - 0.22, z: -21.25, rotY: Math.PI });
  }
  group.add(createChishouWaterspoutArray(THREE, materials, chishouPlacements));

  // Upper Terrace Paving Ring (`y = TIER2_Y + 0.04`) around Main Pavilion Stylobate (`18.4m × 24.4m`)
  const uEast = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.08, 41.8), materials.terracePaving);
  uEast.position.set(11.05, TIER2_Y + 0.04, 0);
  const uWest = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.08, 41.8), materials.terracePaving);
  uWest.position.set(-11.05, TIER2_Y + 0.04, 0);
  const uSouth = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.08, 8.7), materials.terracePaving);
  uSouth.position.set(0, TIER2_Y + 0.04, 16.55);
  const uNorth = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.08, 8.7), materials.terracePaving);
  uNorth.position.set(0, TIER2_Y + 0.04, -16.55);
  group.add(uEast, uWest, uSouth, uNorth);

  // Upper East & West Dragon Staircases (`x = ±13.0 -> ±18.6`)
  const upperStairEast = createCeremonialDragonStair(THREE, materials, {
    riseY: tier2H,
    runX: 5.6,
    totalWidthZ: 8.2,
    rampWidthZ: 2.4,
    steps: 20,
  });
  upperStairEast.position.set(13.0, TIER1_Y + 0.06, 0);

  const upperStairWest = createCeremonialDragonStair(THREE, materials, {
    riseY: tier2H,
    runX: 5.6,
    totalWidthZ: 8.2,
    rampWidthZ: 2.4,
    steps: 20,
  });
  upperStairWest.rotation.y = Math.PI;
  upperStairWest.position.set(-13.0, TIER1_Y + 0.06, 0);
  group.add(upperStairEast, upperStairWest);

  // Upper Moon Terrace Perimeter Marble Balustrades (`y = TIER2_Y + 0.08`)
  const bY2 = TIER2_Y + 0.08;
  group.add(
    createMarbleBalustradeRun(THREE, materials, 12.7, -20.7, 12.7, -4.3, bY2),
    createMarbleBalustradeRun(THREE, materials, 12.7, 4.3, 12.7, 20.7, bY2),
    createMarbleBalustradeRun(THREE, materials, -12.7, -20.7, -12.7, -4.3, bY2),
    createMarbleBalustradeRun(THREE, materials, -12.7, 4.3, -12.7, 20.7, bY2),
    createMarbleBalustradeRun(THREE, materials, -12.7, 20.7, 12.7, 20.7, bY2),
    createMarbleBalustradeRun(THREE, materials, -12.7, -20.7, 12.7, -20.7, bY2)
  );

  // Twin Patinated Bronze Tripod Censers (`月台青铜双耳三足大鼎`) + Twin Bronze Immortal Cranes (`龟鹤延年铜鹤`)
  for (const cz of [-15.2, 15.2]) {
    const censer = createBronzeTripodCenser(THREE, materials, 1.05);
    censer.position.set(9.8, TIER2_Y + 0.08, cz);
    group.add(censer);

    const westCenser = createBronzeTripodCenser(THREE, materials, 0.96);
    westCenser.position.set(-9.8, TIER2_Y + 0.08, cz);
    group.add(westCenser);
  }
  for (const [cx, cz, ry] of [
    [10.4, -6.2, Math.PI * 0.5],
    [10.4, 6.2, Math.PI * 0.5],
    [-10.4, -6.2, -Math.PI * 0.5],
    [-10.4, 6.2, -Math.PI * 0.5],
  ]) {
    const crane = createBronzeImmortalCrane(THREE, materials, 1.08);
    crane.position.set(cx, TIER2_Y + 0.08, cz);
    crane.rotation.y = ry;
    group.add(crane);
  }

  return { group };
}

// =============================================================================
// STAGE 3: Lower Main Pavilion Stories (Tiers 1 & 2), Cross-Gable `抱厦` & `平坐`
// =============================================================================
export function buildStage3LowerPavilionAndBaosha(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage3_LowerPavilionAndBaosha';

  // Two-Step Carved White Marble Sumeru Stylobate (`主阁双层汉白玉须弥阶基`, embedded into `TIER2_Y` up to `14.12m`)
  const stylobateLower = new THREE.Mesh(
    new THREE.BoxGeometry(18.8, 0.28, 24.8),
    materials.whiteHanMarble
  );
  stylobateLower.position.set(0, TIER2_Y + 0.12, 0);
  stylobateLower.receiveShadow = true;
  const stylobateUpper = new THREE.Mesh(
    new THREE.BoxGeometry(18.4, 0.28, 24.4),
    materials.whiteHanMarble
  );
  stylobateUpper.position.set(0, TIER2_Y + 0.38, 0);
  stylobateUpper.receiveShadow = true;
  group.add(stylobateLower, stylobateUpper);

  // 1st Main Story (`一层明层`: `y = 14.12 .. 20.12m`)
  group.add(
    buildPavilionMainStory(THREE, materials, {
      baseY: 14.12,
      storyH: 6.00,
      coreZ: 20.0,
      coreX: 14.0,
      colSpanZ: 23.0,
      colSpanX: 17.0,
      baysZ: 7,
      baysX: 5,
      colRadius: 0.30,
      dougongJumps: 3,
    })
  );

  // Four Projecting Song `抱厦龟头屋` Cross-Gable Porticos (`东西南北四面十字勾连搭抱厦`)
  const eastBaosha = createSongBaoshaPortico(THREE, materials, {
    spanZ: 10.4,
    depthX: 3.6,
    colH: 5.35,
    roofRise: 2.55,
    plaqueMat: materials.plaqueJiangshan,
  });
  eastBaosha.position.set(8.5, 14.12, 0);

  const westBaosha = createSongBaoshaPortico(THREE, materials, {
    spanZ: 10.4,
    depthX: 3.6,
    colH: 5.35,
    roofRise: 2.55,
    plaqueMat: materials.plaqueChangjiang,
  });
  westBaosha.rotation.y = Math.PI;
  westBaosha.position.set(-8.5, 14.12, 0);

  const southBaosha = createSongBaoshaPortico(THREE, materials, {
    spanZ: 8.6,
    depthX: 3.2,
    colH: 5.35,
    roofRise: 2.35,
  });
  southBaosha.rotation.y = -Math.PI * 0.5;
  southBaosha.position.set(0, 14.12, 11.5);

  const northBaosha = createSongBaoshaPortico(THREE, materials, {
    spanZ: 8.6,
    depthX: 3.2,
    colH: 5.35,
    roofRise: 2.35,
  });
  northBaosha.rotation.y = Math.PI * 0.5;
  northBaosha.position.set(0, 14.12, -11.5);

  group.add(eastBaosha, westBaosha, southBaosha, northBaosha);

  // 1st Story Concave Emerald Skirt Eave (`一层腰檐披檐`, `y = 20.12m`)
  const eave1 = createSongSkirtEave(THREE, materials, {
    outerZ: 28.4,
    outerX: 22.4,
    innerZ: 20.2,
    innerX: 14.2,
    riseH: 2.05,
    cornerLift: 0.96,
    cornerFlare: 0.54,
    beastCount: 5,
  });
  eave1.position.y = 20.12;
  group.add(eave1);

  // 1st Dark Mezzanine, Multi-Jump `平坐斗栱` & Cantilevered `平坐` Platform (`y = 21.95 .. 25.42m`, top flush under Story 2 columns!)
  group.add(
    createSongPingzuoBalcony(THREE, materials, {
      outerZ: 23.2,
      outerX: 17.4,
      coreZ: 19.6,
      coreX: 13.6,
      bottomY: 21.95,
      topY: 25.42,
      baysZ: 7,
      baysX: 5,
      railH: 1.14,
    })
  );

  // 2nd Main Story (`二层明层`: `y = 25.42 .. 31.12m`)
  group.add(
    buildPavilionMainStory(THREE, materials, {
      baseY: 25.42,
      storyH: 5.70,
      coreZ: 18.4,
      coreX: 12.8,
      colSpanZ: 21.0,
      colSpanX: 15.2,
      baysZ: 7,
      baysX: 5,
      colRadius: 0.27,
      dougongJumps: 3,
    })
  );

  const eave2 = createSongSkirtEave(THREE, materials, {
    outerZ: 26.2,
    outerX: 20.4,
    innerZ: 18.4,
    innerX: 12.8,
    riseH: 1.95,
    cornerLift: 0.90,
    cornerFlare: 0.50,
    beastCount: 5,
  });
  eave2.position.y = 31.12;
  group.add(eave2);

  return { group };
}

// =============================================================================
// STAGE 4: Upper Pavilion Stories (Tiers 3 & Top Attic) & `明三暗七` Sky Galleries
// =============================================================================
export function buildStage4UpperPavilionTiers(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage4_UpperPavilionTiers';

  // 2nd Dark Mezzanine, Multi-Jump `平坐斗栱` & Cantilevered `平坐` Platform (`y = 32.85 .. 36.20m`, top flush under Story 3 columns!)
  group.add(
    createSongPingzuoBalcony(THREE, materials, {
      outerZ: 21.2,
      outerX: 15.8,
      coreZ: 17.8,
      coreX: 12.2,
      bottomY: 32.85,
      topY: 36.20,
      baysZ: 5,
      baysX: 5,
      railH: 1.12,
    })
  );

  // 3rd Main Story (`三层明层`: `y = 36.20 .. 41.75m`)
  group.add(
    buildPavilionMainStory(THREE, materials, {
      baseY: 36.20,
      storyH: 5.55,
      coreZ: 16.6,
      coreX: 11.2,
      colSpanZ: 19.0,
      colSpanX: 13.6,
      baysZ: 5,
      baysX: 5,
      colRadius: 0.25,
      dougongJumps: 3,
    })
  );

  const eave3 = createSongSkirtEave(THREE, materials, {
    outerZ: 24.0,
    outerX: 18.6,
    innerZ: 16.6,
    innerX: 11.2,
    riseH: 1.85,
    cornerLift: 0.86,
    cornerFlare: 0.48,
    beastCount: 5,
  });
  eave3.position.y = 41.75;
  group.add(eave3);

  // 3rd-Story East & West Projecting Song `勾连搭出际歇山抱厦顶` + `"东引瓯越"` / `"西控蛮荆"` Plaques!
  for (const signX of [1, -1]) {
    const midGablet = createSongHipGableRoof(THREE, materials, {
      lengthZ: 4.8,
      spanX: 7.4,
      ridgeLenZ: 3.2,
      gableHalfX: 2.1,
      gableKneeH: 1.12,
      ridgeH: 2.05,
      cornerLift: 0.56,
      cornerFlare: 0.30,
      chiwenScale: 0.56,
    });
    midGablet.rotation.y = signX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    midGablet.position.set(signX * 7.2, 41.82, 0);
    group.add(midGablet);

    const midPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.96, 2.85),
      signX > 0 ? materials.plaqueDongyin : materials.plaqueXikong
    );
    midPlaque.position.set(signX * 7.15, 41.15, 0);
    midPlaque.rotation.z = signX * -0.07;
    midPlaque.userData.isRoofOrnament = true;
    group.add(midPlaque);
  }

  // 3rd Dark Mezzanine, Multi-Jump `平坐斗栱` & Cantilevered `平坐` Sky Platform (`y = 43.38 .. 46.72m`, top flush under Top Story columns!)
  group.add(
    createSongPingzuoBalcony(THREE, materials, {
      outerZ: 19.2,
      outerX: 14.2,
      coreZ: 16.0,
      coreX: 10.6,
      bottomY: 43.38,
      topY: 46.72,
      baysZ: 5,
      baysX: 3,
      railH: 1.10,
    })
  );

  // Supreme Top Attic Story (`最高明层 · 七铺作双杪双下昂斗栱`: `y = 46.72 .. 51.32m`)
  group.add(
    buildPavilionMainStory(THREE, materials, {
      baseY: 46.72,
      storyH: 4.60,
      coreZ: 14.6,
      coreX: 9.6,
      colSpanZ: 17.0,
      colSpanX: 12.0,
      baysZ: 5,
      baysX: 3,
      colRadius: 0.24,
      dougongJumps: 4,
    })
  );

  // Su Shi's Imperial Vertical Gold Plaques (`“滕王阁”九龙立匾`) on East & West Top Facades
  for (const signX of [1, -1]) {
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 2.55, 1.32),
      materials.plaqueMainVertical
    );
    plaque.position.set(signX * 6.32, 49.45, 0);
    plaque.rotation.z = signX * -0.08;
    plaque.userData.isRoofOrnament = true;
    group.add(plaque);
  }

  return { group };
}

// =============================================================================
// STAGE 5: Supreme Nine-Ridge Emerald Roof, Cross-Gable Dormers, `鸱吻` & Spire
// =============================================================================
export function buildStage5SupremeEmeraldCrown(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage5_SupremeEmeraldCrown';

  // Colossal Song Nine-Ridge Hip-and-Gable Roof (`九脊重檐歇山孔雀绿琉璃巨顶`, `y = 51.32 -> 57.75m`)
  const mainCrown = createSongHipGableRoof(THREE, materials, {
    lengthZ: 23.6,
    spanX: 18.4,
    ridgeLenZ: 12.0,
    gableHalfX: 4.4,
    gableKneeH: 3.48,
    ridgeH: 6.38,
    cornerLift: 1.25,
    cornerFlare: 0.64,
    chiwenScale: 1.36,
    addSpire: true,
  });
  mainCrown.position.y = 51.32;
  group.add(mainCrown);

  // Signature East & West `勾连搭出际山花抱厦顶` framing the `"滕王阁"` Vertical Gold Plaques!
  for (const signX of [1, -1]) {
    const dormer = createSongHipGableRoof(THREE, materials, {
      lengthZ: 5.4,
      spanX: 8.2,
      ridgeLenZ: 3.8,
      gableHalfX: 2.3,
      gableKneeH: 1.35,
      ridgeH: 2.45,
      cornerLift: 0.65,
      cornerFlare: 0.36,
      chiwenScale: 0.68,
    });
    dormer.rotation.y = signX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    dormer.position.set(signX * 6.8, 51.42, 0);
    group.add(dormer);
  }

  return { group };
}

// =============================================================================
// STAGE 6: North/South Wings (`压江亭`, `挹翠亭`), Paifang, Stele Halls & `《滕王阁序》` Screen
// =============================================================================
export function buildStage6FlankingPavilionsAndGalleries(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage6_FlankingPavilionsAndGalleries';

  const wingH = TIER1_Y - GROUND_Y; // 6.0m

  for (const signZ of [1, -1]) {
    // 1. Elevated Stone Corridor Bastion (`z = ±32 .. ±51, x = -11 .. -3`)
    const corrWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.0, wingH, 19.0),
      materials.fortressGranite
    );
    corrWall.position.set(-7.0, GROUND_Y + wingH * 0.5, signZ * 41.5);
    corrWall.castShadow = true;
    corrWall.receiveShadow = true;

    const corrCornice = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 0.24, 19.2),
      materials.whiteHanMarble
    );
    corrCornice.position.set(-7.0, TIER1_Y - 0.14, signZ * 41.5);

    const corrPaving = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.08, 18.6),
      materials.terracePaving
    );
    corrPaving.position.set(-7.0, TIER1_Y + 0.04, signZ * 41.4);
    corrPaving.receiveShadow = true;
    group.add(corrWall, corrCornice, corrPaving);

    // 2. Covered Song Double-Colonnade Gallery (`九曲飞檐游廊` with `鹅颈美人靠` & `雀替`)
    const bays = 5;
    for (let i = 0; i <= bays; i++) {
      const gz = signZ * (33.0 + (i / bays) * 16.5);
      for (const gx of [-9.4, -4.6]) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 0.22, 10), materials.whiteHanMarble);
        base.position.set(gx, TIER1_Y + 0.19, gz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.65, 12), materials.vermilionLacquer);
        col.position.set(gx, TIER1_Y + 0.30 + 1.825, gz);
        col.castShadow = true;
        group.add(base, col);
      }
      if (i < bays) {
        const midGz = signZ * (33.0 + ((i + 0.5) / bays) * 16.5);
        for (const gx of [-9.4, -4.6]) {
          const queti = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 1.85), materials.imperialGildedGold);
          queti.position.set(gx, TIER1_Y + 3.55, midGz);
          const benchLeg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.22), materials.whiteHanMarble);
          benchLeg.position.set(gx, TIER1_Y + 0.25, midGz);
          group.add(queti, benchLeg);
        }
      }
    }

    for (const gx of [-9.4, -4.6]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 17.2), materials.songPolychromeBeam);
      beam.position.set(gx, TIER1_Y + 3.82, signZ * 41.25);
      const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 16.6), materials.crimsonTimber);
      benchSeat.position.set(gx, TIER1_Y + 0.48, signZ * 41.25);
      const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 16.6), materials.vermilionLacquer);
      benchBack.position.set(gx + (gx < -7 ? -0.18 : 0.18), TIER1_Y + 0.76, signZ * 41.25);
      benchBack.rotation.z = gx < -7 ? 0.16 : -0.16;
      group.add(beam, benchSeat, benchBack);
    }

    const galleryRoof = createSongHipGableRoof(THREE, materials, {
      lengthZ: 18.6,
      spanX: 6.8,
      ridgeLenZ: 15.6,
      gableHalfX: 1.8,
      gableKneeH: 0.95,
      ridgeH: 1.75,
      cornerLift: 0.48,
      cornerFlare: 0.28,
      chiwenScale: 0.52,
    });
    galleryRoof.position.set(-7.0, TIER1_Y + 3.98, signZ * 41.25);
    group.add(galleryRoof);

    // 3. Octagonal Riverfront Bastion + `压江亭` (+Z) / `挹翠亭` (-Z)
    // Preserve `TIER1_Y + 0.08` on `octTop` (`>= 0.04m` above `corrPaving` -> `slabZFights === 0`)
    const octBastion = new THREE.Mesh(
      new THREE.CylinderGeometry(7.8, 8.4, wingH, 8),
      materials.fortressGranite
    );
    octBastion.position.set(-11.2, GROUND_Y + wingH * 0.5, signZ * 56.5);
    octBastion.rotation.y = Math.PI / 8;
    octBastion.castShadow = true;

    const octCornice = new THREE.Mesh(
      new THREE.CylinderGeometry(8.05, 8.05, 0.26, 8),
      materials.whiteHanMarble
    );
    octCornice.position.set(-11.2, TIER1_Y - 0.12, signZ * 56.5);
    octCornice.rotation.y = Math.PI / 8;

    const octTop = new THREE.Mesh(
      new THREE.CylinderGeometry(7.7, 7.7, 0.08, 8),
      materials.terracePaving
    );
    octTop.position.set(-11.2, TIER1_Y + 0.08, signZ * 56.5);
    octTop.rotation.y = Math.PI / 8;
    group.add(octBastion, octCornice, octTop);

    // Perimeter Marble Balustrades on Octagonal Bastion (leaving NE/SE corridor link open)
    for (let k = 0; k < 8; k++) {
      if ((signZ > 0 && k === 6) || (signZ < 0 && k === 1)) continue;
      const a0 = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const a1 = ((k + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      group.add(
        createMarbleBalustradeRun(
          THREE,
          materials,
          -11.2 + Math.cos(a0) * 7.2,
          signZ * 56.5 + Math.sin(a0) * 7.2,
          -11.2 + Math.cos(a1) * 7.2,
          signZ * 56.5 + Math.sin(a1) * 7.2,
          TIER1_Y + 0.12,
          1.08
        )
      );
    }

    const pav = createOctagonalDoubleEavePavilion(THREE, materials, {
      radius: 4.3,
      colH: 4.3,
      plaqueMat: signZ > 0 ? materials.plaqueYajiang : materials.plaqueYicui,
      plaqueDirRotY: Math.PI, // Face West toward Ganjiang River
    });
    pav.position.set(-11.2, TIER1_Y + 0.12, signZ * 56.5);
    group.add(pav);

    // 4. Octagonal Calligraphy Stele Belvedere (`章江序碑亭` at `x = +58.5, z = ±28.5`)
    //    housing an Engraved Black-Jade & Gold `《滕王阁序》` Royal Stele on a paved stone court!
    const steleCourt = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 0.12, 8),
      materials.terracePaving
    );
    steleCourt.position.set(58.5, GROUND_Y + 0.02, signZ * 28.5);
    steleCourt.rotation.y = Math.PI / 8;
    steleCourt.receiveShadow = true;
    group.add(steleCourt);

    const stelePav = createOctagonalDoubleEavePavilion(THREE, materials, {
      radius: 3.4,
      colH: 3.8,
      plaqueMat: null,
      plaqueDirRotY: 0,
    });
    stelePav.position.set(58.5, GROUND_Y + 0.08, signZ * 28.5);
    group.add(stelePav);

    const steleMonument = new THREE.Group();
    steleMonument.position.set(58.5, GROUND_Y + 0.76, signZ * 28.5);
    const bixiBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 2.25), materials.whiteHanMarble);
    bixiBase.position.y = 0.24;
    const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.45, 1.82), materials.wangBoStele);
    steleSlab.position.y = 1.70;
    const steleCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.92, 8), materials.imperialGildedGold);
    steleCrown.rotation.x = Math.PI * 0.5;
    steleCrown.position.y = 3.04;
    steleMonument.add(bixiBase, steleSlab, steleCrown);
    group.add(steleMonument);
  }

  // 5. Eastern Plaza Four-Pillar Stone Memorial Archway (`东广场四柱三间冲天石牌坊`, `x = +50, z = 0`)
  const paifang = createFourPillarStonePaifang(THREE, materials, {
    plaqueMat: materials.plaquePaifang,
  });
  paifang.position.set(50.0, GROUND_Y + 0.08, 0);
  group.add(paifang);

  // 6. Grand `《滕王阁序》` Imperial Calligraphy Screen Wall (`汉白玉须弥座九脊翠瓦《滕王阁序》照壁`)
  //    Placed at `x = 76.5, z = 0` (embedded cleanly into sloped eastern ground)
  const screenWall = new THREE.Group();
  screenWall.position.set(76.5, tengwangHeightAt(76.5, 0), 0);

  const swBaseA = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.68, 14.4), materials.whiteHanMarble);
  swBaseA.position.y = 0.08;
  const swWaist = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.46, 13.6), materials.fortressGranite);
  swWaist.position.y = 0.65;
  const swBaseB = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.36, 14.1), materials.whiteHanMarble);
  swBaseB.position.y = 1.06;
  const swCore = new THREE.Mesh(new THREE.BoxGeometry(1.18, 3.85, 12.8), materials.crimsonTimber);
  swCore.position.y = 3.14;
  screenWall.add(swBaseA, swWaist, swBaseB, swCore);

  // Double-sided Engraved Black-Jade & Gold `《滕王阁序》` Mural Panels + Gilded Frame
  for (const sx of [-0.61, 0.61]) {
    const mural = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 3.15), materials.wangBoStele);
    mural.position.set(sx, 3.14, 0);
    mural.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    screenWall.add(mural);
  }
  for (const pz of [-6.3, 6.3]) {
    const endColBase = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 0.22, 12), materials.whiteHanMarble);
    endColBase.position.set(0, 1.33, pz);
    const endCol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 3.68, 12), materials.vermilionLacquer);
    endCol.position.set(0, 3.22, pz);
    screenWall.add(endColBase, endCol);
  }
  screenWall.add(
    createSongDougongFrieze(THREE, materials, {
      spanZ: 12.6,
      spanX: 1.35,
      y: 5.02,
      spacing: 1.35,
      jumps: 2,
    })
  );
  const swRoof = createSongHipGableRoof(THREE, materials, {
    lengthZ: 15.6,
    spanX: 3.9,
    ridgeLenZ: 12.2,
    gableHalfX: 1.05,
    gableKneeH: 0.72,
    ridgeH: 1.48,
    cornerLift: 0.52,
    cornerFlare: 0.28,
    chiwenScale: 0.58,
  });
  swRoof.position.y = 5.42;
  screenWall.add(swRoof);
  group.add(screenWall);

  // 7. 8 Tang-Song Carved Stone Sutra Lantern Pillars (`东轴礼制石经幢宫灯`, grounded flush on widened `eastAxisWalk`)
  for (const lx of [34.5, 41.5, 58.5, 65.5]) {
    for (const lz of [-9.2, 9.2]) {
      const pillar = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.48, 8), materials.whiteHanMarble);
      base.position.y = 0.12;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.85, 8), materials.whiteHanMarble);
      shaft.position.y = 1.28;
      const lotus = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.28, 0.24, 8), materials.whiteHanMarble);
      lotus.position.y = 2.32;
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.52, 8), materials.lanternGlow);
      lamp.position.y = 2.70;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.44, 8), materials.songEmeraldTile);
      cap.position.y = 3.18;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), materials.imperialGildedGold);
      tip.position.y = 3.46;
      pillar.add(base, shaft, lotus, lamp, cap, tip);
      pillar.position.set(lx, Math.max(GROUND_Y + 0.08, tengwangHeightAt(lx, lz)), lz);
      group.add(pillar);
    }
  }

  // 8. Flanking Gan-Song Courtyard Reception & Stele Halls (`南北仿宋碑廊礼轩` at `x = +39, z = ±28.5`)
  for (const sz of [-28.5, 28.5]) {
    const hallGrp = new THREE.Group();
    hallGrp.position.set(39.0, GROUND_Y, sz);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.66, 16.6), materials.fortressGranite);
    plinth.position.y = 0.23;
    plinth.receiveShadow = true;
    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 17.0), materials.whiteHanMarble);
    plinthTrim.position.y = 0.56;
    plinthTrim.receiveShadow = true;
    hallGrp.add(plinth, plinthTrim);

    // Stepped stone entrance stairs facing the central axis (`±Z` inward)
    const inDir = sz > 0 ? -1 : 1;
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.20, 0.34), materials.whiteHanMarble);
      step.position.set(0, 0.12 + (2 - s) * 0.18, inDir * (8.55 + s * 0.30));
      hallGrp.add(step);
    }

    hallGrp.add(
      createSongBayWallCore(THREE, materials, {
        coreZ: 13.2,
        coreX: 8.6,
        baseY: 0.64,
        height: 3.96,
        baysZ: 3,
        baysX: 2,
      })
    );

    for (const cx of [-4.8, 4.8]) {
      for (const cz of [-6.8, -2.3, 2.3, 6.8]) {
        const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.22, 10), materials.whiteHanMarble);
        cBase.position.set(cx, 0.75, cz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 3.82, 12), materials.vermilionLacquer);
        col.position.set(cx, 0.86 + 1.91, cz);
        col.castShadow = true;
        hallGrp.add(cBase, col);
      }
      const hBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 14.0), materials.songPolychromeBeam);
      hBeam.position.set(cx, 4.38, 0);
      hallGrp.add(hBeam);
    }
    for (const cz of [-6.8, 6.8]) {
      const zBeam = new THREE.Mesh(new THREE.BoxGeometry(9.88, 0.34, 0.28), materials.songPolychromeBeam);
      zBeam.position.set(0, 4.38, cz);
      hallGrp.add(zBeam);
    }

    hallGrp.add(
      createSongDougongFrieze(THREE, materials, {
        spanZ: 13.6,
        spanX: 9.6,
        y: 4.54,
        spacing: 1.45,
        jumps: 2,
      })
    );

    const roof = createSongHipGableRoof(THREE, materials, {
      lengthZ: 17.6,
      spanX: 12.6,
      ridgeLenZ: 10.4,
      gableHalfX: 3.1,
      gableKneeH: 1.65,
      ridgeH: 3.15,
      cornerLift: 0.68,
      cornerFlare: 0.36,
      tileMat: materials.greyJiangnanTile,
      chiwenScale: 0.65,
    });
    roof.position.y = 4.86;
    hallGrp.add(roof);
    group.add(hallGrp);
  }

  return { group };
}

// =============================================================================
// STAGE 7: Soaring Wild Geese (`孤鹜齐飞`), Pleasure Boats (`赣江画舫`) & 88 Lanterns
// =============================================================================
export function buildStage7SunsetGeeseBoatsAndLanterns(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'Stage7_SunsetGeeseBoatsAndLanterns';

  const animatedBoats = [];
  const animatedGeese = [];
  const animatedCarp = [];
  const animatedLanterns = [];

  // 1. 4 Sculpted Two-Deck Tang-Song Ganjiang Pleasure Boats (`赣江重檐龙首画舫楼船`)
  const boatSpecs = [
    { x: -50.0, z: -22.0, rotY: 0.12, scale: 1.05, speed: 0.52, ampZ: 5.5, phase: 0.2 },
    { x: -64.0, z: 18.0, rotY: Math.PI - 0.15, scale: 1.12, speed: 0.44, ampZ: 6.2, phase: 1.9 },
    { x: -54.0, z: 48.0, rotY: -0.08, scale: 0.96, speed: 0.48, ampZ: 4.8, phase: 3.4 },
    { x: -74.0, z: -52.0, rotY: 0.18, scale: 1.00, speed: 0.40, ampZ: 5.8, phase: 4.7 },
  ];
  for (const bs of boatSpecs) {
    const boat = createGanjiangPleasureBoat(THREE, materials, bs.scale);
    boat.position.set(bs.x, WATER_Y + 0.04, bs.z);
    boat.rotation.y = bs.rotY;
    group.add(boat);
    animatedBoats.push({
      mesh: boat,
      baseZ: bs.z,
      baseY: WATER_Y + 0.04,
      speed: bs.speed,
      ampZ: bs.ampZ,
      phase: bs.phase,
    });
  }

  // 2. 18 Soaring Wild Geese (`落霞与孤鹜齐飞`) wheeling across the Ganjiang Sunset Sky
  for (let i = 0; i < 18; i++) {
    const goose = createWildGoose(THREE, materials, 1.15 + (i % 3) * 0.14);
    const cx = -56.0 - (i % 3) * 12.0;
    const cz = (i - 9) * 5.2;
    const by = 27.0 + (i % 5) * 4.4;
    goose.mesh.position.set(cx, by, cz);
    group.add(goose.mesh);
    animatedGeese.push({
      mesh: goose.mesh,
      wings: goose.wings,
      centerX: -58.0 - (i % 2) * 14.0,
      centerZ: (i % 3 - 1) * 18.0,
      orbitR: 22.0 + (i % 4) * 6.5,
      baseY: by,
      speed: 0.14 + (i % 4) * 0.018,
      phase: (i / 18) * Math.PI * 2,
    });
  }

  // 3. 24 Swimming Ganjiang Red & Golden Carp (`古渡锦鳞`)
  const carpGeo = new THREE.ConeGeometry(0.08, 0.44, 6);
  carpGeo.rotateX(Math.PI * 0.5);
  for (let i = 0; i < 24; i++) {
    const mat = i % 2 === 0 ? materials.riverCarpRed : materials.riverCarpGold;
    const carp = new THREE.Mesh(carpGeo, mat);
    const cx = -44.0 - (i % 3) * 2.5;
    const cz = i < 12 ? -36.0 : 36.0;
    carp.position.set(cx, WATER_Y - 0.14, cz);
    group.add(carp);
    animatedCarp.push({
      mesh: carp,
      cx,
      cz,
      r: 1.6 + (i % 4) * 0.65,
      speed: 0.65 + (i % 3) * 0.18,
      phase: i * 0.85,
    });
  }

  // 4. 88 Tang-Song Hexagonal Silk Palace Lanterns (`八十八盏唐宋描金宫灯`)
  const lanternCoords = [];

  // Main Pavilion 4 Roof Tiers (4 corners + 4 mid-eaves per tier = 32 lanterns)
  const tierEaveSpecs = [
    { x: 11.4, z: 14.4, y: 20.65 },
    { x: 10.4, z: 13.3, y: 31.60 },
    { x: 9.5, z: 12.2, y: 42.20 },
    { x: 9.4, z: 12.0, y: 51.95 },
  ];
  for (const ts of tierEaveSpecs) {
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        lanternCoords.push([sx * ts.x, ts.y, sz * ts.z, 1.12]);
      }
    }
    lanternCoords.push(
      [ts.x * 0.96, ts.y - 0.45, 0, 1.0],
      [-ts.x * 0.96, ts.y - 0.45, 0, 1.0],
      [0, ts.y - 0.45, ts.z * 0.96, 1.0],
      [0, ts.y - 0.45, -ts.z * 0.96, 1.0]
    );
  }

  // 4 First-Tier `抱厦` Portico Corners (16 lanterns)
  for (const [bx, bz] of [
    [12.4, -5.8], [12.4, -2.2], [12.4, 2.2], [12.4, 5.8],
    [-12.4, -5.8], [-12.4, -2.2], [-12.4, 2.2], [-12.4, 5.8],
    [-4.6, 15.2], [-1.8, 15.2], [1.8, 15.2], [4.6, 15.2],
    [-4.6, -15.2], [-1.8, -15.2], [1.8, -15.2], [4.6, -15.2],
  ]) {
    lanternCoords.push([bx, 19.85, bz, 0.98]);
  }

  // `压江亭` & `挹翠亭` Octagonal Eaves (16 lanterns)
  for (const sz of [-56.5, 56.5]) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      lanternCoords.push([
        -11.2 + Math.cos(a) * 5.85,
        TIER1_Y + 5.25,
        sz + Math.sin(a) * 5.85,
        0.92,
      ]);
    }
  }

  // `九曲游廊` Galleries (16 lanterns) + Stone Paifang & Side Halls (8 lanterns) = 88 Total!
  for (const sz of [-1, 1]) {
    for (const gz of [35.0, 39.2, 43.4, 47.6]) {
      lanternCoords.push([-10.2, TIER1_Y + 4.10, sz * gz, 0.86]);
      lanternCoords.push([-3.8, TIER1_Y + 4.10, sz * gz, 0.86]);
    }
  }
  for (const pz of [-4.4, -2.0, 2.0, 4.4]) {
    lanternCoords.push([50.8, GROUND_Y + 5.65, pz, 0.90]);
  }
  for (const sz of [-28.5, 28.5]) {
    lanternCoords.push([33.2, GROUND_Y + 4.85, sz - 4.2, 0.90]);
    lanternCoords.push([33.2, GROUND_Y + 4.85, sz + 4.2, 0.90]);
  }

  lanternCoords.forEach(([lx, ly, lz, sc], idx) => {
    const lantern = createTangSongPalaceLantern(THREE, materials, sc);
    lantern.position.set(lx, ly, lz);
    group.add(lantern);
    animatedLanterns.push({ mesh: lantern, phase: idx * 0.43 });
  });

  return {
    group,
    animatedBoats,
    animatedGeese,
    animatedCarp,
    animatedLanterns,
  };
}
