/**
 * Hangzhou Leifeng Pagoda & West Lake Sunset (`浙江杭州 · 雷峰塔与西湖夕照 · 吴越流派`)
 * 7 Progressive Historical & Architectural Builders + Flicker-Free Lakebed Elevation Query (v2)
 */

import {
  octCorner,
  octFaceMid,
  createPolygonalConcaveRoof,
  createOctagonalDougongRing,
  createPolygonalBalustrade,
  createPagodaStory,
  createGildedSpire,
  createImperialTortoiseStele,
  createJiangnanPaifang,
  createStoneArchBridge,
  createStoneGardenLantern,
  createOrganicWestLakeHorizon,
  createStoneStaircase,
  createCalligraphyPlaque,
  createHangingLantern,
  createBronzeCenser,
  createTaihuRockCluster,
  createWestLakeBoat,
} from './leifeng_craft.js';

import {
  createSharedWeepingWillow,
  createSharedBlossomTree,
  createSharedBroadleafTree,
  createSharedAncientCypress,
  createSharedBambooGrove,
  createSharedStoneTreeCurb,
} from '../shared_assets/botanical_kit.js';

function enableShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Flicker-Free Continuous Terrain Elevation Query (`夕照山与西湖湖床`).
 * Lakebed outside the island & Nanping south shore stays strictly at `Y = -3.4`
 * (never coplanar with West Lake water surface `Y = 0.0`), 100% eliminating Z-fighting!
 */
export function leifengHeightAt(x, z) {
  const LAKEBED = -3.4;
  const r = Math.hypot(x, z);

  // 1. Main Sunset Hill (`夕照山`) centered at (0, 0), flat summit plateau at Y = 12.0 (`r <= 19.0`)
  const summitFactor = 1.0 - smoothstep(19.0, 41.0, r);
  let y = LAKEBED + summitFactor * (12.0 - LAKEBED);

  // 2. Scenic northeastern knoll (`康熙御碑亭台地`, x = 22.5, z = -14.5 -> Y = 9.2)
  const dStele = Math.hypot(x - 22.5, z + 14.5);
  if (dStele < 16.5) {
    const f = 1.0 - smoothstep(5.4, 16.5, dStele);
    y = Math.max(y, LAKEBED + f * (9.2 - LAKEBED));
  }

  // 3. Southern Nanping Hill shoulder (`南屏晚钟亭台地`, x = -21.5, z = 18.0 -> Y = 9.4)
  const dBell = Math.hypot(x + 21.5, z - 18.0);
  if (dBell < 18.5) {
    const f = 1.0 - smoothstep(6.2, 18.5, dBell);
    y = Math.max(y, LAKEBED + f * (9.4 - LAKEBED));
  }

  // 4. Broad southern Nanping mountain backdrop (`z > 14`)
  if (z > 14) {
    const sFactor = smoothstep(14, 68, z) * (1.0 - smoothstep(46, 132, Math.abs(x)));
    if (sFactor > 0.001) {
      const targetH = 8.4 + Math.sin(x * 0.05) * 2.0 + Math.cos(z * 0.04) * 1.6;
      y = Math.max(y, LAKEBED + sFactor * (targetH - LAKEBED));
    }
  }

  // 5. North lakeside promenade terrace (`北岸观湖广场`, centered at x = 0, z = -37.5 -> Y = 1.25)
  const dNorthPlaza = Math.hypot(x * 0.72, z + 37.5);
  if (dNorthPlaza < 12.6) {
    const f = 1.0 - smoothstep(7.4, 12.6, dNorthPlaza);
    y = Math.max(y, LAKEBED + f * (1.25 - LAKEBED));
  }

  // Subtle organic hillock undulation ONLY on dry slopes well above waterline
  const isFlatPad =
    r <= 19.2 || dStele < 5.6 || dBell < 6.4 || dNorthPlaza < 8.4 || (Math.abs(x) < 4.6 && z < -18 && z > -42);
  if (!isFlatPad && y > 0.65) {
    y += (Math.sin(x * 0.095) * Math.cos(z * 0.095) + Math.sin((x + z) * 0.065)) * 0.36;
  }

  if (r <= 18.8) return 12.0;
  return y;
}

// ============================================================================
// STAGE 1: SUNSET HILL TERRAIN, FLICKER-FREE WEST LAKE & ORGANIC HORIZON
// ============================================================================

export function buildStage1WestLakeTerrain(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage1_westlake_terrain';

  // 1. High-Res Vertex-Colored Sunset Hill (`夕照山`) Terrain Mesh
  const terrainGeo = new THREE.PlaneGeometry(340, 340, 144, 144);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cLakebed = new THREE.Color(0x283634);
  const cShoreRock = new THREE.Color(0x525747);
  const cLushSlope = new THREE.Color(0x4f683c);
  const cSunlitMoss = new THREE.Color(0x647846);
  const cSummitEarth = new THREE.Color(0x737658);
  const tmpC = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = leifengHeightAt(vx, vz);
    pos.setY(i, vy);

    // Painterly height & subtle micro-noise vertex tinting
    const n = Math.sin(vx * 0.14) * Math.cos(vz * 0.14) * 0.5 + 0.5;
    if (vy < 0.0) {
      tmpC.copy(cLakebed);
    } else if (vy < 1.6) {
      tmpC.copy(cShoreRock).lerp(cLushSlope, vy / 1.6);
    } else if (vy < 9.5) {
      tmpC.copy(cLushSlope).lerp(cSunlitMoss, (vy - 1.6) / 7.9 * 0.65 + n * 0.35);
    } else {
      tmpC.copy(cSunlitMoss).lerp(cSummitEarth, Math.min(1, (vy - 9.5) / 2.5));
    }
    colors[i * 3] = tmpC.r;
    colors[i * 3 + 1] = tmpC.g;
    colors[i * 3 + 2] = tmpC.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  const terrainMesh = new THREE.Mesh(terrainGeo, materials.sunsetHillTerrain);
  terrainMesh.receiveShadow = true;
  g.add(terrainMesh);

  // 2. Smooth Flicker-Free West Lake Water Plane (`西湖水面`, Y = 0.0, cleanly 3.4m above lakebed!)
  const waterGeo = new THREE.CircleGeometry(460, 72);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.westLakeWater);
  waterMesh.position.y = 0.0;
  waterMesh.receiveShadow = true;
  g.add(waterMesh);

  // 3. Curved West Lake Stone Embankment Coping (`青石砌岸`) — Split Cleanly Around North Plaza (ZERO Overlap!)
  const buildShoreArc = (aStart, aEnd, segs) => {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = aStart + (i / segs) * (aEnd - aStart);
      const rad = 38.6 + Math.sin(a * 5.0) * 1.1;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, 0.72, Math.sin(a) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, segs * 2, 1.08, 6, false);
    geo.scale(1.0, 0.85, 1.0);
    return new THREE.Mesh(geo, materials.bluestone);
  };
  // East shore arc up to east edge of north plaza, and West shore arc from west edge of north plaza
  g.add(buildShoreArc(0.14, -Math.PI * 0.5 + 0.30, 22));
  g.add(buildShoreArc(-Math.PI * 0.5 - 0.30, -Math.PI - 0.16, 22));

  // North lakeside octagonal stone viewing plaza (`北岸青石观湖广场`) cleanly rimmed with marble coping
  const northPad = new THREE.Mesh(new THREE.CylinderGeometry(11.0, 12.2, 2.2, 16), materials.bluestone);
  northPad.position.set(0, 0.28, -37.8);
  g.add(northPad);

  const northCoping = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.2, 0.24, 16), materials.whiteMarble);
  northCoping.position.set(0, 1.38, -37.8);
  g.add(northCoping);

  // 4. Grand Continuous North Mountain Stone Stairway (`北麓登山青石御道`) with Sloped Marble Balustrades & Stone Lanterns!
  const stairGroup = new THREE.Group();
  const zStart = -32.2;
  const zEnd = -20.2;
  const yStart = 1.48;
  const yEnd = 12.0;
  const numSteps = 28;
  const dz = (zEnd - zStart) / numSteps;

  for (let i = 0; i < numSteps; i++) {
    const t = (i + 0.5) / numSteps;
    const sz = zStart + t * (zEnd - zStart);
    const sy = yStart + smoothstep(0.0, 1.0, t) * (yEnd - yStart);
    const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.85, dz + 0.18), materials.bluestone);
    stepMesh.position.set(0, sy - 0.42, sz);
    stairGroup.add(stepMesh);
  }

  // Continuous smooth sloped white-marble balustrades & carved posts flanking the mountain stair
  for (const side of [-1, 1]) {
    const bx = side * 3.05;
    const railPts = [];
    const basePts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const sz = zStart + t * (zEnd - zStart);
      const sy = yStart + smoothstep(0.0, 1.0, t) * (yEnd - yStart);
      railPts.push(new THREE.Vector3(bx, sy + 0.96, sz));
      basePts.push(new THREE.Vector3(bx, sy + 0.26, sz));
      if (i % 2 === 0) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 0.28), materials.whiteMarble);
        post.position.set(bx, sy + 0.55, sz);
        stairGroup.add(post);
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), materials.whiteMarble);
        bud.scale.set(1, 1.32, 1);
        bud.position.set(bx, sy + 1.22, sz);
        stairGroup.add(bud);
      }
    }
    stairGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 24, 0.10, 6, false), materials.whiteMarble)
    );
    stairGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(basePts), 24, 0.18, 6, false), materials.whiteMarble)
    );
  }

  // 6 Carved Jiangnan Hexagonal Stone Pathway Lanterns (`石灯笼`) lining the approach & lakeside plaza
  const lanternSpots = [
    [-4.2, -31.8],
    [4.2, -31.8],
    [-4.2, -24.8],
    [4.2, -24.8],
    [-8.6, -40.8],
    [8.6, -40.8],
  ];
  for (const [lx, lz] of lanternSpots) {
    const lan = createStoneGardenLantern(THREE, materials, { scale: 0.95 });
    const ly = lz < -35 ? 1.48 : leifengHeightAt(lx, lz);
    lan.position.set(lx, ly - 0.05, lz);
    stairGroup.add(lan);
  }
  g.add(stairGroup);

  // 5. Scenic Taihu Rockery Clusters anchoring the hillside slopes
  const rockCoords = [
    [-16.5, -24.0, 1.45, 1.1],
    [16.8, -23.5, 1.35, 2.4],
    [-25.5, -14.5, 1.55, 3.7],
    [27.5, -6.0, 1.40, 4.9],
    [-12.5, -31.5, 1.15, 5.2],
    [12.5, -31.0, 1.22, 6.4],
  ];
  for (const [rx, rz, sc, seed] of rockCoords) {
    const rc = createTaihuRockCluster(THREE, materials, { scale: sc, seed });
    rc.position.set(rx, leifengHeightAt(rx, rz) - 0.35, rz);
    g.add(rc);
  }

  // 6. Smooth Painterly Rolling West Lake Horizon Mountain Rings + Distant Baochu Pagoda Silhouette
  g.add(createOrganicWestLakeHorizon(THREE, materials));

  // 7. Soft Radial-Feathered Atmospheric Lake Mist Veils (ZERO hard edges!)
  const mistGeo = new THREE.PlaneGeometry(110, 28);
  const mistSpecs = [
    [-85, 8.5, -135, 0.32],
    [76, 9.5, -140, -0.35],
    [-135, 7.5, -38, 1.25],
    [125, 9.0, -28, -1.20],
  ];
  for (const [mx, my, mz, ry] of mistSpecs) {
    const mist = new THREE.Mesh(mistGeo, materials.lakeMist);
    mist.position.set(mx, my, mz);
    mist.rotation.y = ry;
    mist.renderOrder = 4;
    g.add(mist);
  }

  return enableShadows(g);
}

// ============================================================================
// STAGE 2: DOUBLE-TIER OCTAGONAL SUMERU PODIUM & SONG DYNASTY RUIN CHAMBER
// ============================================================================

export function buildStage2SongRuinsPodium(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage2_song_ruins_podium';

  // 1. Lower Octagonal Bluestone Sumeru Terrace (`下层八角须弥座台基`, Y = 12.0 -> 14.85)
  const guiJiao = new THREE.Mesh(new THREE.CylinderGeometry(18.0, 18.4, 0.55, 8), materials.bluestoneDark);
  guiJiao.rotation.y = Math.PI / 8;
  guiJiao.position.y = 12.28;
  g.add(guiJiao);

  const lowerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.8, 2.35, 8), materials.bluestone);
  lowerPlinth.rotation.y = Math.PI / 8;
  lowerPlinth.position.y = 13.62;
  g.add(lowerPlinth);

  const waistBand = new THREE.Mesh(new THREE.CylinderGeometry(17.28, 17.35, 0.68, 8), materials.bluestoneDark);
  waistBand.rotation.y = Math.PI / 8;
  waistBand.position.y = 13.48;
  g.add(waistBand);

  const upperCoping = new THREE.Mesh(new THREE.CylinderGeometry(17.95, 17.65, 0.38, 8), materials.whiteMarble);
  upperCoping.rotation.y = Math.PI / 8;
  upperCoping.position.y = 14.74;
  g.add(upperCoping);

  // Carved White-Marble Solid-Panel Balustrade (`海棠池汉白玉须弥石栏`)
  g.add(
    createPolygonalBalustrade(THREE, materials, {
      sides: 8,
      radius: 17.38,
      y: 14.88,
      height: 1.18,
      mat: materials.whiteMarble,
      railMat: materials.whiteMarble,
      finialMat: materials.whiteMarble,
      openCardinalFaces: true,
      openWidthRatio: 0.36,
      solidPanels: true,
    })
  );

  // Four Grand Cardinal Staircases (North approach includes carved central `丹陛御路石`!)
  const apothemLower = 17.5 * Math.cos(Math.PI / 8);
  for (const dir of [
    { angle: Math.PI, danbi: true },
    { angle: 0, danbi: false },
    { angle: Math.PI * 0.5, danbi: false },
    { angle: -Math.PI * 0.5, danbi: false },
  ]) {
    const st = createStoneStaircase(THREE, materials, {
      width: 4.6,
      run: 4.5,
      rise: 2.88,
      steps: 12,
      stepMat: materials.bluestone,
      cheekMat: materials.whiteMarble,
      addDanbi: dir.danbi,
    });
    st.position.set(
      Math.sin(dir.angle) * (apothemLower - 0.1),
      12.0,
      Math.cos(dir.angle) * (apothemLower - 0.1)
    );
    st.rotation.y = dir.angle;
    g.add(st);
  }

  // 2. Upper Song-Ruin Protective Gallery (`二层宋塔遗址保护大厅`, Y = 14.88 -> 18.45)
  const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(13.9, 14.1, 0.44, 8), materials.bluestone);
  upperDeck.rotation.y = Math.PI / 8;
  upperDeck.position.y = 18.22;
  g.add(upperDeck);

  const upperRim = new THREE.Mesh(new THREE.CylinderGeometry(14.18, 13.95, 0.26, 8), materials.castBronze);
  upperRim.rotation.y = Math.PI / 8;
  upperRim.position.y = 18.42;
  g.add(upperRim);

  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(13.25, 13.25, 3.25, 8, 1, true),
    materials.ruinGlass
  );
  glassWall.rotation.y = Math.PI / 8;
  glassWall.position.y = 16.48;
  g.add(glassWall);

  for (let i = 0; i < 8; i++) {
    const c0 = octCorner(13.55, i, 8);
    const c1 = octCorner(13.55, i + 1, 8);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.74, 3.45, 0.74), materials.castBronze);
    pier.position.set(c0.x, 16.52, c0.z);
    pier.rotation.y = Math.PI / 8;
    g.add(pier);

    const mx = (c0.x + c1.x) * 0.5;
    const mz = (c0.z + c1.z) * 0.5;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.35, 0.36), materials.darkBronzeTrim);
    mullion.position.set(mx, 16.48, mz);
    g.add(mullion);
  }

  // 3. Song-Era Octagonal Brick Ruin Core (`公元977宋塔残砖遗址`) + Glowing King Asoka Gold Stupa
  const ruinGroup = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const mid = octFaceMid(8.6, i, 8);
    const ruinH = 1.72 + ((i * 7) % 4) * 0.36;
    const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(5.8, ruinH, 1.58), materials.songRuinBrick);
    wallSeg.position.set(mid.x, 14.88 + ruinH * 0.5, mid.z);
    wallSeg.rotation.y = -mid.angle + Math.PI * 0.5;
    ruinGroup.add(wallSeg);

    // Stepped ancient corner buttresses
    const c = octCorner(9.4, i, 8);
    const butt = new THREE.Mesh(new THREE.BoxGeometry(1.15, ruinH * 0.82, 1.15), materials.songRuinBrick);
    butt.position.set(c.x, 14.88 + ruinH * 0.41, c.z);
    butt.rotation.y = Math.PI / 8;
    ruinGroup.add(butt);
  }

  const pitRim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.28, 8, 8), materials.bluestoneDark);
  pitRim.rotation.x = Math.PI * 0.5;
  pitRim.rotation.z = Math.PI / 8;
  pitRim.position.y = 14.98;
  ruinGroup.add(pitRim);

  const asokaBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.94, 1.18), materials.relicGlow);
  asokaBase.position.y = 15.52;
  ruinGroup.add(asokaBase);

  for (let c = 0; c < 4; c++) {
    const ca = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.70, 4), materials.relicGlow);
    ear.position.set(Math.cos(ca) * 0.56, 16.20, Math.sin(ca) * 0.56);
    ruinGroup.add(ear);
  }
  const asokaSpire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.22, 8), materials.relicGlow);
  asokaSpire.position.y = 16.52;
  ruinGroup.add(asokaSpire);

  g.add(ruinGroup);

  // 4. Upper Viewing Deck Bronze Balustrade + North/South Secondary Stair Flights
  g.add(
    createPolygonalBalustrade(THREE, materials, {
      sides: 8,
      radius: 13.75,
      y: 18.54,
      height: 1.08,
      mat: materials.castBronze,
      railMat: materials.darkBronzeTrim,
      finialMat: materials.gildedGold,
      openCardinalFaces: true,
      openWidthRatio: 0.26,
    })
  );

  const apothemUpper = 13.9 * Math.cos(Math.PI / 8);
  for (const ang of [Math.PI, 0]) {
    const st2 = createStoneStaircase(THREE, materials, {
      width: 3.1,
      run: 3.1,
      rise: 3.65,
      steps: 12,
      stepMat: materials.bluestone,
      cheekMat: materials.whiteMarble,
    });
    st2.position.set(Math.sin(ang) * (apothemUpper - 0.1), 14.88, Math.cos(ang) * (apothemUpper - 0.1));
    st2.rotation.y = ang;
    g.add(st2);
  }

  return enableShadows(g);
}

// ============================================================================
// STAGE 3: GROUND PERISTYLE VERANDA (`副阶周匝 · 底层重檐铜构回廊`)
// ============================================================================

export function buildStage3GroundVeranda(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage3_ground_veranda';

  const baseY = 18.54;
  const verandaH = 5.65;
  const outerColR = 11.45;
  const innerCoreR = 8.95;

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(outerColR + 0.65, outerColR + 0.85, 0.36, 8),
    materials.whiteMarble
  );
  plinth.rotation.y = Math.PI / 8;
  plinth.position.y = baseY + 0.18;
  g.add(plinth);

  const coreWall = new THREE.Mesh(
    new THREE.CylinderGeometry(innerCoreR, innerCoreR + 0.12, verandaH, 8),
    materials.castBronze
  );
  coreWall.rotation.y = Math.PI / 8;
  coreWall.position.y = baseY + 0.36 + verandaH * 0.5;
  g.add(coreWall);

  const colGeo = new THREE.CylinderGeometry(0.28, 0.31, verandaH - 0.45, 12);
  const stoneBaseGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.34, 10);
  const quetiGeo = new THREE.BoxGeometry(0.95, 0.30, 0.22);
  const colMats = [];
  const baseMats = [];
  const quetiMats = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 8; i++) {
    const c0 = octCorner(outerColR, i, 8);
    const c1 = octCorner(outerColR, i + 1, 8);
    const mid = octFaceMid(outerColR, i, 8);
    const innerMid = octFaceMid(innerCoreR, i, 8);
    const faceLen = Math.hypot(c1.x - c0.x, c1.z - c0.z);
    const faceYaw = -mid.angle + Math.PI * 0.5;

    for (const frac of [0.0, 0.34, 0.66]) {
      const px = c0.x + (c1.x - c0.x) * frac;
      const pz = c0.z + (c1.z - c0.z) * frac;
      dummy.position.set(px, baseY + 0.36 + (verandaH - 0.45) * 0.5, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(frac === 0 ? 1.05 : 0.88);
      dummy.updateMatrix();
      colMats.push(dummy.matrix.clone());

      dummy.position.set(px, baseY + 0.52, pz);
      dummy.scale.setScalar(frac === 0 ? 1.0 : 0.86);
      dummy.updateMatrix();
      baseMats.push(dummy.matrix.clone());

      if (frac > 0) {
        dummy.position.set(px, baseY + verandaH - 0.66, pz);
        dummy.rotation.set(0, faceYaw, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        quetiMats.push(dummy.matrix.clone());
      }
    }

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(faceLen * 0.98, 0.64, 0.36),
      materials.suStyleArchitrave
    );
    beam.position.set(mid.x, baseY + verandaH - 0.25, mid.z);
    beam.rotation.y = faceYaw;
    g.add(beam);

    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(faceLen * 0.40, verandaH * 0.72, 0.22),
      materials.darkBronzeTrim
    );
    doorFrame.position.set(
      innerMid.x + Math.cos(innerMid.angle) * 0.06,
      baseY + 0.36 + verandaH * 0.38,
      innerMid.z + Math.sin(innerMid.angle) * 0.06
    );
    doorFrame.rotation.y = faceYaw;
    g.add(doorFrame);

    const doorPane = new THREE.Mesh(
      new THREE.PlaneGeometry(faceLen * 0.36, verandaH * 0.68),
      materials.latticeWindow
    );
    doorPane.position.set(
      innerMid.x + Math.cos(innerMid.angle) * 0.19,
      baseY + 0.36 + verandaH * 0.38,
      innerMid.z + Math.sin(innerMid.angle) * 0.19
    );
    doorPane.rotation.y = faceYaw;
    g.add(doorPane);
  }

  const colIM = new THREE.InstancedMesh(colGeo, materials.crimsonLacquer, colMats.length);
  colMats.forEach((m, idx) => colIM.setMatrixAt(idx, m));
  colIM.instanceMatrix.needsUpdate = true;
  colIM.computeBoundingSphere();
  g.add(colIM);

  const baseIM = new THREE.InstancedMesh(stoneBaseGeo, materials.whiteMarble, baseMats.length);
  baseMats.forEach((m, idx) => baseIM.setMatrixAt(idx, m));
  baseIM.instanceMatrix.needsUpdate = true;
  baseIM.computeBoundingSphere();
  g.add(baseIM);

  const quetiIM = new THREE.InstancedMesh(quetiGeo, materials.gildedGold, quetiMats.length);
  quetiMats.forEach((m, idx) => quetiIM.setMatrixAt(idx, m));
  quetiIM.instanceMatrix.needsUpdate = true;
  quetiIM.computeBoundingSphere();
  g.add(quetiIM);

  g.add(
    createOctagonalDougongRing(THREE, materials, {
      sides: 8,
      radius: outerColR + 0.12,
      y: baseY + verandaH - 0.08,
      setsPerFace: 6,
      scale: 1.06,
      mat: materials.castBronze,
      beamMat: materials.darkBronzeTrim,
    })
  );

  const roofRes = createPolygonalConcaveRoof(THREE, materials, {
    sides: 8,
    innerRadius: innerCoreR - 0.4,
    outerRadius: 14.35,
    height: 2.65,
    sag: 0.56,
    cornerLift: 0.76,
    roofMat: materials.bronzeRoofTile,
    ridgeMat: materials.castBronze,
    rafterMat: materials.darkBronzeTrim,
    bellMat: materials.gildedGold,
    tileRibsPerFace: 12,
    addWindBells: true,
    addBeasts: true,
  });
  roofRes.group.position.y = baseY + verandaH + 0.32;
  g.add(roofRes.group);

  const apothemVeranda = outerColR * Math.cos(Math.PI / 8);
  const northPlaque = createCalligraphyPlaque(THREE, materials, materials.plaqueMain, {
    width: 3.45,
    height: 1.24,
  });
  northPlaque.position.set(0, baseY + verandaH - 0.65, -(apothemVeranda + 0.34));
  northPlaque.rotation.y = Math.PI;
  g.add(northPlaque);

  const southPlaque = createCalligraphyPlaque(THREE, materials, materials.plaqueSunset, {
    width: 3.45,
    height: 1.24,
  });
  southPlaque.position.set(0, baseY + verandaH - 0.65, apothemVeranda + 0.34);
  g.add(southPlaque);

  return { group: enableShadows(g), windBells: roofRes.windBells };
}

// ============================================================================
// STAGE 4 & 5: UPPER OCTAGONAL STORIES, PYRAMIDAL BRONZE ROOF & GILDED SPIRE
// ============================================================================

export function buildStage4TowerStories(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage4_tower_stories';
  const windBells = [];

  const storySpecs = [
    { baseY: 25.0, storyHeight: 6.2, coreRadius: 8.35, balconyRadius: 9.85, eaveOuterRadius: 12.65, eaveHeight: 2.55 },
    { baseY: 31.2, storyHeight: 6.0, coreRadius: 7.75, balconyRadius: 9.20, eaveOuterRadius: 11.90, eaveHeight: 2.48 },
    { baseY: 37.2, storyHeight: 5.85, coreRadius: 7.18, balconyRadius: 8.58, eaveOuterRadius: 11.20, eaveHeight: 2.42 },
  ];

  for (const spec of storySpecs) {
    const res = createPagodaStory(THREE, materials, spec);
    g.add(res.group);
    windBells.push(...res.windBells);
  }

  return { group: enableShadows(g), windBells };
}

export function buildStage5CrownAndSpire(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage5_crown_and_spire';

  const topRes = createPagodaStory(THREE, materials, {
    baseY: 43.05,
    storyHeight: 6.15,
    coreRadius: 6.62,
    balconyRadius: 7.98,
    eaveOuterRadius: 10.85,
    eaveHeight: 5.55,
    addRoof: true,
    isTopStory: true,
  });
  g.add(topRes.group);

  g.add(
    createGildedSpire(THREE, materials, {
      baseY: 54.05,
      roofCornerY: 49.4,
      roofCornerR: 10.65,
    })
  );

  return { group: enableShadows(g), windBells: topRes.windBells };
}

// ============================================================================
// STAGE 6: REFINED KANGXI STELE PAVILION, NANPING BELL PAVILION, ARCHWAY & ARCH BRIDGE
// ============================================================================

export function buildStage6WestLakeEnsemble(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage6_westlake_ensemble';
  const windBells = [];

  // -------------------------------------------------------------------------
  // A. Upgraded Kangxi "雷峰夕照" Imperial Stele Pavilion (`康熙御碑亭`, x = 22.5, z = -14.5)
  // -------------------------------------------------------------------------
  const stelePav = new THREE.Group();
  const sx = 22.5;
  const sz = -14.5;
  const sy = leifengHeightAt(sx, sz);
  stelePav.position.set(sx, sy, sz);

  // Octagonal tiered stone base + north/south approach steps
  const spBase = new THREE.Mesh(new THREE.CylinderGeometry(4.75, 5.15, 0.78, 8), materials.bluestone);
  spBase.rotation.y = Math.PI / 8;
  spBase.position.y = 0.39;
  stelePav.add(spBase);

  const spStep = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.35, 0.38, 8), materials.whiteMarble);
  spStep.rotation.y = Math.PI / 8;
  spStep.position.y = 0.94;
  stelePav.add(spStep);

  for (const ang of [Math.PI, 0]) {
    const stp = createStoneStaircase(THREE, materials, {
      width: 2.1,
      run: 1.5,
      rise: 1.12,
      steps: 4,
      stepMat: materials.bluestone,
      cheekMat: materials.whiteMarble,
    });
    stp.position.set(Math.sin(ang) * 4.2, 0.0, Math.cos(ang) * 4.2);
    stp.rotation.y = ang;
    stelePav.add(stp);
  }

  // 8 Crimson Columns with Carved Drum Stone Bases, `雀替` Brackets & Su-Style Painted Architraves
  const pavColR = 3.32;
  for (let i = 0; i < 8; i++) {
    const c = octCorner(pavColR, i, 8);
    const colBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 10), materials.whiteMarble);
    colBase.position.set(c.x, 1.24, c.z);
    stelePav.add(colBase);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.65, 10), materials.crimsonLacquer);
    col.position.set(c.x, 3.12, c.z);
    stelePav.add(col);

    const mid = octFaceMid(pavColR, i, 8);
    const faceYaw = -mid.angle + Math.PI * 0.5;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.42, 0.24), materials.suStyleArchitrave);
    lintel.position.set(mid.x, 4.72, mid.z);
    lintel.rotation.y = faceYaw;
    stelePav.add(lintel);

    // Carved gilded `挂落` fretwork valance bar under lintel
    const valance = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.16, 0.12), materials.gildedGold);
    valance.position.set(mid.x, 4.38, mid.z);
    valance.rotation.y = faceYaw;
    stelePav.add(valance);
  }

  // Lower Eave Octagonal `斗栱` Bracket Ring
  stelePav.add(
    createOctagonalDougongRing(THREE, materials, {
      sides: 8,
      radius: pavColR + 0.06,
      y: 4.86,
      setsPerFace: 3,
      scale: 0.68,
      mat: materials.castBronze,
      beamMat: materials.darkTimber,
    })
  );

  // Richly Sculpted Kangxi Tortoise Stele (`康熙御笔赑屃驮碑`) seated on marble floor!
  const tortoiseStele = createImperialTortoiseStele(THREE, materials);
  tortoiseStele.position.y = 1.12;
  stelePav.add(tortoiseStele);

  // Double-eave Jiangnan dark-tile concave roofs + upper `斗栱` + LatheGeometry gilded lotus finial
  const spRoof1 = createPolygonalConcaveRoof(THREE, materials, {
    sides: 8,
    innerRadius: 2.38,
    outerRadius: 5.15,
    height: 1.52,
    sag: 0.30,
    cornerLift: 0.58,
    roofMat: materials.jiangnanTile,
    ridgeMat: materials.bluestoneDark,
    rafterMat: materials.darkTimber,
    bellMat: materials.gildedGold,
    tileRibsPerFace: 7,
    addWindBells: true,
    addBeasts: true,
  });
  spRoof1.group.position.y = 5.18;
  stelePav.add(spRoof1.group);
  windBells.push(...spRoof1.windBells);

  const spUpperDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.24, 2.38, 1.08, 8), materials.crimsonLacquer);
  spUpperDrum.rotation.y = Math.PI / 8;
  spUpperDrum.position.y = 6.72;
  stelePav.add(spUpperDrum);

  stelePav.add(
    createOctagonalDougongRing(THREE, materials, {
      sides: 8,
      radius: 2.28,
      y: 7.12,
      setsPerFace: 2,
      scale: 0.56,
      mat: materials.castBronze,
      beamMat: materials.darkTimber,
    })
  );

  const spRoof2 = createPolygonalConcaveRoof(THREE, materials, {
    sides: 8,
    innerRadius: 0.16,
    outerRadius: 3.78,
    height: 2.52,
    sag: 0.48,
    cornerLift: 0.60,
    roofMat: materials.jiangnanTile,
    ridgeMat: materials.bluestoneDark,
    rafterMat: materials.darkTimber,
    bellMat: materials.gildedGold,
    tileRibsPerFace: 6,
    addWindBells: false,
    addBeasts: true,
    isPyramidal: true,
  });
  spRoof2.group.position.y = 7.36;
  stelePav.add(spRoof2.group);

  // Precision LatheGeometry gilded lotus spire finial (`鎏金莲花宝顶`)
  const finPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.42, 0.06),
    new THREE.Vector2(0.24, 0.34),
    new THREE.Vector2(0.36, 0.58),
    new THREE.Vector2(0.18, 0.88),
    new THREE.Vector2(0.26, 1.12),
    new THREE.Vector2(0.02, 1.48),
  ];
  const spFinial = new THREE.Mesh(new THREE.LatheGeometry(finPts, 16), materials.gildedGold);
  spFinial.position.y = 9.75;
  stelePav.add(spFinial);

  const spPlaque = createCalligraphyPlaque(THREE, materials, materials.plaqueSunset, {
    width: 1.95,
    height: 0.74,
  });
  spPlaque.position.set(0, 4.55, -3.28);
  spPlaque.rotation.y = Math.PI;
  stelePav.add(spPlaque);

  g.add(stelePav);

  // -------------------------------------------------------------------------
  // B. Upgraded Nanping Evening Bell Pavilion (`南屏晚钟重檐钟亭`, x = -21.5, z = 18.0)
  // -------------------------------------------------------------------------
  const bellPav = new THREE.Group();
  const bx = -21.5;
  const bz = 18.0;
  const by = leifengHeightAt(bx, bz);
  bellPav.position.set(bx, by, bz);

  const bpPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.15, 8.4), materials.bluestone);
  bpPlinth.position.y = 0.58;
  bellPav.add(bpPlinth);

  bellPav.add(
    createPolygonalBalustrade(THREE, materials, {
      sides: 4,
      radius: 5.55,
      y: 1.15,
      height: 0.96,
      mat: materials.whiteMarble,
      railMat: materials.whiteMarble,
      finialMat: materials.whiteMarble,
      solidPanels: true,
    })
  );

  for (const [cx, cz] of [
    [-2.75, -2.75],
    [2.75, -2.75],
    [-2.75, 2.75],
    [2.75, 2.75],
  ]) {
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.30, 10), materials.whiteMarble);
    cBase.position.set(cx, 1.30, cz);
    bellPav.add(cBase);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.2, 10), materials.crimsonLacquer);
    col.position.set(cx, 3.35, cz);
    bellPav.add(col);
  }

  for (const [lx, lz, ry] of [
    [0, -2.75, 0],
    [0, 2.75, 0],
    [-2.75, 0, Math.PI * 0.5],
    [2.75, 0, Math.PI * 0.5],
  ]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.44, 0.28), materials.suStyleArchitrave);
    beam.position.set(lx, 5.18, lz);
    beam.rotation.y = ry;
    bellPav.add(beam);
  }

  bellPav.add(
    createOctagonalDougongRing(THREE, materials, {
      sides: 4,
      radius: 4.02,
      y: 5.32,
      setsPerFace: 4,
      scale: 0.78,
      mat: materials.castBronze,
      beamMat: materials.darkTimber,
    })
  );

  // Suspended Cast-Bronze Nanping Ancient Bell (`南屏古铜梵钟`) + Horizontal Timber Striking Beam (`撞钟木杵`)
  const bellPts = [
    new THREE.Vector2(0.05, 0.0),
    new THREE.Vector2(0.56, 0.06),
    new THREE.Vector2(0.74, 0.42),
    new THREE.Vector2(0.86, 1.25),
    new THREE.Vector2(1.10, 1.92),
    new THREE.Vector2(0.98, 1.98),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 20);
  bellGeo.rotateX(Math.PI);
  const bellMesh = new THREE.Mesh(bellGeo, materials.verdigrisBronze);
  bellMesh.position.set(0, 4.68, 0);
  bellPav.add(bellMesh);

  const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.4, 8), materials.crimsonLacquer);
  striker.rotation.x = Math.PI * 0.5;
  striker.position.set(0, 2.95, 2.25);
  bellPav.add(striker);

  const bpRoof1 = createPolygonalConcaveRoof(THREE, materials, {
    sides: 4,
    innerRadius: 3.1,
    outerRadius: 6.55,
    height: 1.68,
    sag: 0.38,
    cornerLift: 0.66,
    roofMat: materials.jiangnanTile,
    ridgeMat: materials.bluestoneDark,
    rafterMat: materials.darkTimber,
    bellMat: materials.gildedGold,
    tileRibsPerFace: 10,
    addWindBells: true,
    addBeasts: true,
  });
  bpRoof1.group.position.y = 5.65;
  bellPav.add(bpRoof1.group);
  windBells.push(...bpRoof1.windBells);

  const bpUpper = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.15, 3.8), materials.crimsonLacquer);
  bpUpper.position.y = 7.42;
  bellPav.add(bpUpper);

  const bpRoof2 = createPolygonalConcaveRoof(THREE, materials, {
    sides: 4,
    innerRadius: 0.18,
    outerRadius: 4.65,
    height: 2.72,
    sag: 0.54,
    cornerLift: 0.68,
    roofMat: materials.jiangnanTile,
    ridgeMat: materials.bluestoneDark,
    rafterMat: materials.darkTimber,
    bellMat: materials.gildedGold,
    tileRibsPerFace: 8,
    addWindBells: false,
    addBeasts: true,
    isPyramidal: true,
  });
  bpRoof2.group.position.y = 7.92;
  bellPav.add(bpRoof2.group);

  const bpPlaque = createCalligraphyPlaque(THREE, materials, materials.plaqueBell, {
    width: 2.4,
    height: 0.84,
  });
  bpPlaque.position.set(0, 4.92, 3.05);
  bellPav.add(bpPlaque);

  g.add(bellPav);

  // -------------------------------------------------------------------------
  // C. Authentic 4-Pillar 3-Bay 3-Roof Jiangnan Memorial Archway (`夕照胜境牌坊`, x = 0, z = -34.0)
  // -------------------------------------------------------------------------
  const archway = createJiangnanPaifang(THREE, materials);
  archway.position.set(0, 1.48, -33.2);
  g.add(archway);

  // -------------------------------------------------------------------------
  // D. Cleanly Aligned West Lake Stone Arch Bridge, Zigzag Gallery Bridge & Overwater Xie!
  //    Starts right at the north waterfront rim of northPad (`z = -48.6`), ZERO overlap with plaza!
  // -------------------------------------------------------------------------
  const waterEnsemble = new THREE.Group();

  // 1. Single-Span Jiangnan Stone Arch Bridge (`映波石拱桥`) bridging smoothly from northPad edge (`z = -48.4`) to open water (`z = -60.0`)
  const archBridge = createStoneArchBridge(THREE, materials, {
    length: 11.8,
    width: 3.1,
    archRise: 1.95,
    deckBaseY: 1.38,
  });
  archBridge.position.set(0, 0, -54.0);
  waterEnsemble.add(archBridge);

  // 2. Post-and-Baluster Zigzag Timber Boardwalk (`九曲朱栏栈桥`) connecting stone bridge north landing (`0, -59.8`)
  //    west to the Overwater Pavilion (`-11.5, -59.5`) and east toward the lotus cove (`13.5, -56.5 -> 16.5, -45.5`)
  const zigzagPaths = [
    [
      [0.0, -59.8],
      [-6.8, -60.5],
      [-11.5, -57.2],
    ],
    [
      [0.0, -59.8],
      [8.5, -60.2],
      [14.5, -54.5],
      [13.5, -46.2],
    ],
  ];

  for (const chain of zigzagPaths) {
    for (let i = 0; i < chain.length - 1; i++) {
      const [x0, z0] = chain[i];
      const [x1, z1] = chain[i + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const yaw = Math.atan2(x1 - x0, z1 - z0);
      const mx = (x0 + x1) * 0.5;
      const mz = (z0 + z1) * 0.5;
      const deckY = 1.32;

      // Bluestone plank deck + dark timber stringer frame
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, len + 0.35), materials.bluestone);
      deck.position.set(mx, deckY, mz);
      deck.rotation.y = yaw;
      waterEnsemble.add(deck);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.14, len + 0.35), materials.darkTimber);
      trim.position.set(mx, deckY - 0.14, mz);
      trim.rotation.y = yaw;
      waterEnsemble.add(trim);

      // Stone-and-timber water piers seated down to lakebed (-3.4)
      const pierCount = Math.max(2, Math.round(len / 3.4));
      for (let p = 0; p <= pierCount; p++) {
        const frac = p / pierCount;
        const px = x0 + (x1 - x0) * frac;
        const pz = z0 + (z1 - z0) * frac;
        const nx = Math.cos(yaw);
        const nz = -Math.sin(yaw);

        for (const s of [-0.95, 0.95]) {
          const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, deckY + 3.5, 8), materials.bluestoneDark);
          pile.position.set(px + nx * s, (deckY - 3.5) * 0.5, pz + nz * s);
          waterEnsemble.add(pile);

          // Matching vertical crimson railing post + gilded ball finial!
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.94, 0.12), materials.crimsonLacquer);
          post.position.set(px + nx * (s * 1.15), deckY + 0.48, pz + nz * (s * 1.15));
          post.rotation.y = yaw;
          waterEnsemble.add(post);

          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), materials.gildedGold);
          knob.position.set(px + nx * (s * 1.15), deckY + 1.0, pz + nz * (s * 1.15));
          waterEnsemble.add(knob);
        }
      }

      // Continuous Top & Mid Crimson Rails with Vertical Balusters (NO floating chopsticks!)
      const nx = Math.cos(yaw);
      const nz = -Math.sin(yaw);
      for (const s of [-1.10, 1.10]) {
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, len), materials.crimsonLacquer);
        topRail.position.set(mx + nx * s, deckY + 0.88, mz + nz * s);
        topRail.rotation.y = yaw;
        waterEnsemble.add(topRail);

        const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, len), materials.crimsonLacquer);
        midRail.position.set(mx + nx * s, deckY + 0.44, mz + nz * s);
        midRail.rotation.y = yaw;
        waterEnsemble.add(midRail);
      }
    }
  }

  // 3. Overwater Hexagonal Viewing Pavilion (`西湖夕照水榭`, centered at x = -11.5, z = -57.2)
  const xie = new THREE.Group();
  xie.position.set(-11.5, 0.0, -57.2);

  // Submerged stone foundation pier + cantilevered viewing deck
  const xiePier = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.7, 4.6, 6), materials.bluestoneDark);
  xiePier.position.y = -1.2;
  xie.add(xiePier);

  const xieDeck = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 4.9, 0.44, 6), materials.whiteMarble);
  xieDeck.position.y = 1.24;
  xie.add(xieDeck);

  // 6 Vermilion Columns + Drum Stone Bases + `美人靠` Curved Waterside Benches + Painted Lintels
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const cx = Math.cos(a) * 3.85;
    const cz = Math.sin(a) * 3.85;
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 8), materials.whiteMarble);
    cBase.position.set(cx, 1.56, cz);
    xie.add(cBase);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.45, 8), materials.crimsonLacquer);
    col.position.set(cx, 3.32, cz);
    xie.add(col);

    const aNext = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6;
    const midA = (a + aNext) * 0.5;
    const ap = 3.85 * Math.cos(Math.PI / 6);
    const fx = Math.cos(midA) * ap;
    const fz = Math.sin(midA) * ap;
    const fYaw = -midA + Math.PI * 0.5;

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.36, 0.22), materials.suStyleArchitrave);
    lintel.position.set(fx, 4.86, fz);
    lintel.rotation.y = fYaw;
    xie.add(lintel);

    // `美人靠` traditional Jiangnan curved waterside bench on 5 lake-facing sides (skip eastern bridge entrance)
    if (i !== 5) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.56), materials.crimsonLacquer);
      seat.position.set(fx, 1.98, fz);
      seat.rotation.y = fYaw;
      xie.add(seat);

      const backRest = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.62, 0.10), materials.crimsonLacquer);
      backRest.position.set(fx + Math.cos(midA) * 0.28, 2.34, fz + Math.sin(midA) * 0.28);
      backRest.rotation.y = fYaw;
      backRest.rotation.x = 0.24;
      xie.add(backRest);
    }
  }

  const xieRoof = createPolygonalConcaveRoof(THREE, materials, {
    sides: 6,
    innerRadius: 0.15,
    outerRadius: 5.95,
    height: 2.55,
    sag: 0.46,
    cornerLift: 0.64,
    roofMat: materials.jiangnanTile,
    ridgeMat: materials.bluestoneDark,
    rafterMat: materials.darkTimber,
    bellMat: materials.gildedGold,
    tileRibsPerFace: 8,
    addWindBells: true,
    addBeasts: true,
    isPyramidal: true,
  });
  xieRoof.group.position.y = 5.02;
  xie.add(xieRoof.group);
  windBells.push(...xieRoof.windBells);

  const xieFinPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.36, 0.05),
    new THREE.Vector2(0.22, 0.32),
    new THREE.Vector2(0.28, 0.62),
    new THREE.Vector2(0.02, 1.08),
  ];
  const xieFinial = new THREE.Mesh(new THREE.LatheGeometry(xieFinPts, 14), materials.gildedGold);
  xieFinial.position.y = 7.45;
  xie.add(xieFinial);

  waterEnsemble.add(xie);
  g.add(waterEnsemble);

  return { group: enableShadows(g), windBells };
}

// ============================================================================
// STAGE 7: LIVING WEST LAKE — WILLOWS, PEACH BLOSSOMS, LOTUS, BOATS & BIRDS
// ============================================================================

export function buildStage7LivingWestLake(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage7_living_westlake';

  const swayTargets = [];
  const lanternNodes = [];
  const incenseWisps = [];
  const boats = [];
  const birds = [];

  // 1. Waterside Weeping Willows (`西湖垂柳`) & Blooming Peach Trees (`间株杨柳间株桃`)
  const willowCoords = [
    [-16.5, -36.5, 1.38, -0.65, -0.55, 1.1],
    [-27.5, -28.0, 1.32, -0.55, -0.45, 2.3],
    [-35.0, -14.5, 1.42, -0.70, -0.25, 3.7],
    [16.5, -35.8, 1.36, 0.55, -0.55, 4.9],
    [29.5, -26.0, 1.34, 0.65, -0.45, 6.2],
    [36.5, -10.5, 1.44, 0.70, -0.20, 7.5],
  ];
  for (const [wx, wz, sc, lx, lz, seed] of willowCoords) {
    const wy = Math.max(0.25, leifengHeightAt(wx, wz));
    const w = createSharedWeepingWillow(THREE, materials, { scale: sc, leanX: lx, leanZ: lz, seed });
    w.group.position.set(wx, wy - 0.15, wz);
    g.add(w.group);
    swayTargets.push(...w.swayTargets);
  }

  const peachCoords = [
    [-12.2, -37.2, 1.24, 1.4],
    [-22.5, -32.2, 1.18, 2.8],
    [12.4, -36.8, 1.22, 4.2],
    [23.5, -31.0, 1.26, 5.6],
    [32.5, -18.5, 1.15, 7.1],
    [-31.5, -21.0, 1.20, 8.4],
  ];
  for (const [px, pz, sc, seed] of peachCoords) {
    const py = Math.max(0.45, leifengHeightAt(px, pz));
    const pTree = createSharedBlossomTree(THREE, materials, { scale: sc, seed, species: 'peach' });
    pTree.group.position.set(px, py - 0.12, pz);
    g.add(pTree.group);
    swayTargets.push(...pTree.swayTargets);
  }

  // 2. Mature Sunset Hill Camphor Trees, Ancient Cypresses & Bamboo Groves
  const broadleafCoords = [
    [-22.5, -6.5, 1.32, 1.3],
    [-28.0, 6.0, 1.45, 2.6],
    [25.5, 5.5, 1.38, 3.9],
    [18.5, 22.0, 1.48, 5.2],
    [-10.5, 25.5, 1.42, 6.5],
    [32.0, -2.5, 1.28, 7.8],
    [-33.5, 23.0, 1.52, 9.1],
    [5.5, 31.0, 1.46, 10.4],
  ];
  for (const [bx, bz, sc, seed] of broadleafCoords) {
    const by = leifengHeightAt(bx, bz);
    const tree = createSharedBroadleafTree(THREE, materials, { scale: sc, seed });
    tree.group.position.set(bx, by - 0.18, bz);
    g.add(tree.group);
    swayTargets.push(...tree.swayTargets);
  }

  const cypressCoords = [
    [-19.5, -16.0, 1.18, 1.5],
    [15.2, 15.5, 1.24, 3.2],
    [-14.0, 16.5, 1.20, 4.8],
    [-29.5, 15.0, 1.28, 6.1],
  ];
  for (const [cx, cz, sc, seed] of cypressCoords) {
    const cy = leifengHeightAt(cx, cz);
    const cyp = createSharedAncientCypress(THREE, materials, { scale: sc, seed });
    cyp.group.position.set(cx, cy - 0.16, cz);
    g.add(cyp.group);
    swayTargets.push(...cyp.swayTargets);
  }

  const bambooCoords = [
    [28.5, -16.5, 12, 6.2, 1.9, 1.2],
    [17.5, -20.0, 10, 5.5, 1.5, 2.7],
    [-10.5, -25.5, 10, 5.4, 1.6, 4.1],
    [-16.0, 22.5, 12, 6.0, 1.8, 5.5],
  ];
  for (const [gx, gz, cnt, h, rad, seed] of bambooCoords) {
    const gy = leifengHeightAt(gx, gz);
    const grove = createSharedBambooGrove(THREE, materials, { culmCount: cnt, height: h, radius: rad, seed });
    grove.group.position.set(gx, gy - 0.12, gz);
    g.add(grove.group);
    swayTargets.push(...grove.swayTargets);
  }

  for (const s of [-1, 1]) {
    const curb = createSharedStoneTreeCurb(THREE, materials, {
      radius: 1.48,
      height: 0.42,
      sides: 8,
      stoneMat: materials.whiteMarble,
    });
    curb.position.set(s * 7.8, 1.42, -37.2);
    g.add(curb);
  }

  // 3. West Lake Lotus Cove (`曲院荷池`)
  const padGeo = new THREE.CircleGeometry(0.62, 12, 0.2, Math.PI * 1.88);
  padGeo.rotateX(-Math.PI * 0.5);
  const padMats = [];
  const flowerMats = [];
  const dummy = new THREE.Object3D();

  const lotusClusters = [
    [-21.0, -52.5, 26],
    [8.0, -52.5, 22],
    [-26.0, -43.5, 18],
    [22.5, -46.5, 22],
  ];
  for (const [cx, cz, cnt] of lotusClusters) {
    for (let i = 0; i < cnt; i++) {
      const a = i * 2.39996;
      const dist = 0.8 + Math.sqrt(i) * 1.45;
      const lx = cx + Math.cos(a) * dist;
      const lz = cz + Math.sin(a) * dist;
      dummy.position.set(lx, 0.055, lz);
      dummy.rotation.set(0, a * 1.7, 0);
      dummy.scale.setScalar(0.75 + (i % 4) * 0.22);
      dummy.updateMatrix();
      padMats.push(dummy.matrix.clone());

      if (i % 4 === 0) {
        dummy.position.set(lx, 0.25, lz);
        dummy.rotation.set(0, a, 0);
        dummy.scale.setScalar(0.85 + (i % 3) * 0.18);
        dummy.updateMatrix();
        flowerMats.push(dummy.matrix.clone());
      }
    }
  }

  const padIM = new THREE.InstancedMesh(padGeo, materials.lotusPad, padMats.length);
  padMats.forEach((m, i) => padIM.setMatrixAt(i, m));
  padIM.instanceMatrix.needsUpdate = true;
  padIM.computeBoundingSphere();
  g.add(padIM);

  const lotusGeo = new THREE.ConeGeometry(0.28, 0.34, 7, 1, true);
  lotusGeo.rotateX(Math.PI);
  const flowerIM = new THREE.InstancedMesh(lotusGeo, materials.lotusPetal, flowerMats.length);
  flowerMats.forEach((m, i) => flowerIM.setMatrixAt(i, m));
  flowerIM.instanceMatrix.needsUpdate = true;
  flowerIM.computeBoundingSphere();
  g.add(flowerIM);

  // 4. Two Gliding West Lake Painted Pleasure Boats (`西湖画舫游船`, well clear of bridge & pavilion!)
  const boatConfigs = [
    { cx: -32.0, cz: -80.0, rx: 28.0, rz: 14.0, speed: 0.085, phase: 0.4, scale: 1.25 },
    { cx: 38.0, cz: -76.0, rx: 24.0, rz: 12.0, speed: -0.072, phase: 2.8, scale: 1.15 },
  ];
  for (const cfg of boatConfigs) {
    const boat = createWestLakeBoat(THREE, materials, { scale: cfg.scale });
    boat.position.set(cfg.cx + Math.cos(cfg.phase) * cfg.rx, 0.02, cfg.cz + Math.sin(cfg.phase) * cfg.rz);
    g.add(boat);
    boats.push({ node: boat, ...cfg });
  }

  // 5. Ceremonial Bronze Tripod Censer + Rising Incense Wisps
  const censer = createBronzeCenser(THREE, materials, { scale: 0.92 });
  censer.position.set(0, 14.88, -14.8);
  g.add(censer);

  const wispGeo = new THREE.PlaneGeometry(1.4, 2.2);
  for (let i = 0; i < 6; i++) {
    const wMesh = new THREE.Mesh(wispGeo, materials.incenseMist);
    wMesh.position.set(0, 17.4 + i * 0.45, -14.8);
    wMesh.rotation.y = (i / 6) * Math.PI;
    g.add(wMesh);
    incenseWisps.push({
      mesh: wMesh,
      originX: 0,
      originY: 17.35,
      originZ: -14.8,
      phase: i * 1.15,
    });
  }

  // 6. Hanging Red Silk Palace Lanterns under Veranda Eaves, Stele Pavilion & Overwater Xie
  const lanternCoords = [];
  for (let i = 0; i < 8; i++) {
    const c = octCorner(12.2, i, 8);
    lanternCoords.push([c.x, 24.15, c.z, 1.05]);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    lanternCoords.push([-11.5 + Math.cos(a) * 4.7, 4.95, -57.2 + Math.sin(a) * 4.7, 0.82]);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const baseYStele = leifengHeightAt(22.5, -14.5);
    lanternCoords.push([22.5 + Math.cos(a) * 4.0, baseYStele + 5.05, -14.5 + Math.sin(a) * 4.0, 0.85]);
  }

  lanternCoords.forEach(([lx, ly, lz, sc], idx) => {
    const lantern = createHangingLantern(THREE, materials, { scale: sc });
    lantern.position.set(lx, ly, lz);
    g.add(lantern);
    lanternNodes.push({ node: lantern, phase: idx * 0.72 });
  });

  // 7. Evening Flock of Returning Birds (`夕照归鸟`)
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0.14,
        0.72, 0.08, -0.08,
        0, 0, -0.22,
      ],
      3
    )
  );
  wingGeo.computeVertexNormals();

  for (let i = 0; i < 9; i++) {
    const bird = new THREE.Group();
    const leftWing = new THREE.Mesh(wingGeo, materials.birdSilhouette);
    const rightWing = new THREE.Mesh(wingGeo, materials.birdSilhouette);
    rightWing.scale.x = -1;
    bird.add(leftWing, rightWing);
    g.add(bird);
    birds.push({
      node: bird,
      leftWing,
      rightWing,
      radius: 17.5 + (i % 4) * 4.8,
      height: 48.0 + (i % 5) * 3.6,
      speed: 0.24 + (i % 3) * 0.06,
      phase: (i / 9) * Math.PI * 2,
    });
  }

  return {
    group: enableShadows(g),
    swayTargets,
    lanternNodes,
    incenseWisps,
    boats,
    birds,
  };
}
