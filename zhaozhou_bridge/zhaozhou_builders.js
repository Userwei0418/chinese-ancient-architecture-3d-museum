/**
 * Zhaozhou Anji Bridge (`河北赵县 · 赵州安济桥 · 隋开皇至大业 595–605`)
 * 6-Stage Master Architectural Assembly, Jiao River Hydrology, Bank Courtyards & Shared Botanicals
 */

import {
  WATER_Y,
  BANK_Y,
  buildMain28ArchRings,
  buildOpenSpandrelBodyAndSmallArches,
  buildBridgeDeckBalustradesAndSculptures,
  buildWatertightStoneStairs,
  buildFourPillarStonePaifang,
  buildImperialStelePavilion,
  buildLiChunMemorialComplex,
  buildPostRestPavilion,
  buildNorthChinaCanalBoat,
  buildStoneLantern,
} from './zhaozhou_craft.js';

import {
  createSharedWeepingWillow,
  createSharedBroadleafTree,
  createSharedAncientCypress,
  createSharedBlossomTree,
  createSharedStoneTreeCurb,
} from '../shared_assets/botanical_kit.js';

export { WATER_Y, BANK_Y };

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Analytic heightfield for Jiao River (`洨河`), North/South embankments (`BANK_Y = 3.20 m`),
 * Hebei plain meadows, and distant Western Taihang Mountain foothills (`太行余脉`).
 */
export function zhaozhouHeightAt(x, z) {
  // Subtle meandering river centerline further upstream/downstream while straight at the bridge
  const meander =
    Math.sin(x * 0.015) * 4.2 * smoothstep(38, 120, Math.abs(x));
  const rz = z - meander;
  const az = Math.abs(rz);

  // River half-width: 18.8 m at bridge narrowing cleanly between embankments, widening further out
  const riverHalfW = 19.2 + 7.5 * smoothstep(42, 130, Math.abs(x));
  const bankEdge = smoothstep(riverHalfW - 3.4, riverHalfW + 1.8, az);

  // Base elevation transitioning smoothly from riverbed (-2.45 m) to bank level (BANK_Y = 3.20 m)
  let h = -2.45 + (BANK_Y + 2.45) * bankEdge;

  // Keep central cultural precincts on North & South banks flat at BANK_Y for crisp courtyard seating
  const precinctFlatten =
    (1 - smoothstep(46, 72, Math.abs(x))) *
    smoothstep(19.5, 22.0, az) *
    (1 - smoothstep(66, 86, az));

  // Gentle North-China alluvial meadow undulation outside precincts
  const undul =
    (Math.sin(x * 0.032 + z * 0.025) * 1.15 +
      Math.cos(x * 0.019 - z * 0.041) * 0.95) *
    bankEdge *
    (1 - precinctFlatten);
  h += undul;

  // Distant Taihang Mountain foothills (`太行东麓余脉`) along West / Northwest horizon (x < -125)
  if (x < -118) {
    const westT = smoothstep(-118, -210, x);
    const ridge1 = Math.sin(z * 0.024 + 0.6) * 0.5 + 0.5;
    const ridge2 = Math.cos(z * 0.048 - 1.1) * 0.5 + 0.5;
    const mountainH = westT * (14.0 + 26.0 * ridge1 + 12.0 * ridge2);
    h += mountainH;
  }

  return h;
}

function buildTerrainAndJiaoRiver(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage-1-jiao-river-terrain';

  // 1. Continuous Sculpted Hebei Plain & Jiao Riverbed Terrain Mesh (460 x 460 m)
  const size = 460;
  const segs = 128;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    pos.setY(i, zhaozhouHeightAt(vx, vz));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(geo, materials.bankMeadow);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  group.add(terrainMesh);

  // 2. Shadow-Free Animated Jiao River Water Plane (`洨河水面`, WATER_Y = 0.0)
  const waterGeo = new THREE.PlaneGeometry(460, 124, 1, 1);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, materials.jiaoRiverWater);
  waterMesh.position.set(0, WATER_Y, 0);
  waterMesh.castShadow = false;
  waterMesh.receiveShadow = false; // Zero shadow-map shimmer on moving water!
  group.add(waterMesh);

  // 3. Natural Upstream & Downstream Pebble Shoals & Reed Islets (`沙洲苇塘`)
  const shoalConfigs = [
    { x: -64, z: -12.5, rx: 14.5, rz: 4.8, h: 0.72 },
    { x: -96, z: 11.2, rx: 17.0, rz: 5.4, h: 0.85 },
    { x: 68, z: -13.2, rx: 15.0, rz: 4.6, h: 0.68 },
    { x: 102, z: 12.8, rx: 18.5, rz: 5.6, h: 0.82 },
  ];

  const reedStalkGeo = new THREE.CylinderGeometry(0.025, 0.04, 1.45, 5);
  reedStalkGeo.translate(0, 0.72, 0);
  const reedPlumeGeo = new THREE.ConeGeometry(0.065, 0.34, 5);
  reedPlumeGeo.translate(0, 1.54, 0);
  const reedMats = [];
  const dummy = new THREE.Object3D();

  for (let sIdx = 0; sIdx < shoalConfigs.length; sIdx++) {
    const sc = shoalConfigs[sIdx];
    const shoalGeo = new THREE.CylinderGeometry(sc.rx * 0.72, sc.rx, sc.h + 1.2, 16);
    shoalGeo.scale(1.0, 1.0, sc.rz / sc.rx);
    const shoal = new THREE.Mesh(shoalGeo, materials.pebbleShoal);
    shoal.position.set(sc.x, sc.h - (sc.h + 1.2) * 0.5, sc.z);
    shoal.receiveShadow = true;
    shoal.castShadow = false;
    group.add(shoal);

    // Populate instanced reeds around shoal perimeter
    for (let r = 0; r < 28; r++) {
      const ang = (r / 28) * Math.PI * 2 + sIdx * 0.7;
      const radFrac = 0.45 + ((r * 37) % 10) * 0.045;
      const rx = sc.x + Math.cos(ang) * sc.rx * radFrac * 0.78;
      const rz = sc.z + Math.sin(ang) * sc.rz * radFrac * 0.78;
      dummy.position.set(rx, sc.h - 0.14, rz);
      dummy.rotation.set(((r % 5) - 2) * 0.06, ang, (((r + 2) % 5) - 2) * 0.06);
      const scl = 0.78 + ((r * 19) % 10) * 0.05;
      dummy.scale.set(scl, scl, scl);
      dummy.updateMatrix();
      reedMats.push(dummy.matrix.clone());
    }
  }

  // Also add riverbank reed clusters outside the stone embankments
  for (const xCluster of [-54, -44, 48, 58]) {
    for (const zSign of [-1, 1]) {
      for (let r = 0; r < 10; r++) {
        const rx = xCluster + ((r * 13) % 9) - 4;
        const rz = zSign * (18.6 + ((r * 7) % 4) * 0.45);
        dummy.position.set(rx, WATER_Y - 0.12, rz);
        dummy.rotation.set(0.05 * ((r % 3) - 1), r * 0.6, 0.06 * ((r % 4) - 1.5));
        const scl = 0.85 + (r % 4) * 0.1;
        dummy.scale.set(scl, scl, scl);
        dummy.updateMatrix();
        reedMats.push(dummy.matrix.clone());
      }
    }
  }

  if (reedMats.length > 0) {
    const stalksIM = new THREE.InstancedMesh(reedStalkGeo, materials.reedStalk, reedMats.length);
    const plumesIM = new THREE.InstancedMesh(reedPlumeGeo, materials.reedPlume, reedMats.length);
    for (let i = 0; i < reedMats.length; i++) {
      stalksIM.setMatrixAt(i, reedMats[i]);
      plumesIM.setMatrixAt(i, reedMats[i]);
    }
    stalksIM.instanceMatrix.needsUpdate = true;
    plumesIM.instanceMatrix.needsUpdate = true;
    stalksIM.computeBoundingSphere();
    plumesIM.computeBoundingSphere();
    stalksIM.castShadow = false;
    plumesIM.castShadow = false;
    group.add(stalksIM, plumesIM);
  }

  // 4. Stepped Limestone Riverbank Embankment Retaining Walls (`南北两岸青石驳岸`)
  // Flanking both sides of the bridge (x in [-48, -6.4] and [+6.4, +48]) along z = ±19.6
  for (const zSign of [-1, 1]) {
    const segments = [
      { x0: -48, x1: -6.35 },
      { x0: 6.35, x1: 48 },
    ];
    for (const seg of segments) {
      // Leave clean opening on South-East bank (x in [16.5, 31.5], zSign = +1) for the Ancient Ferry Pier steps!
      if (zSign === 1 && seg.x0 > 0) {
        const subSegs = [
          { x0: 6.35, x1: 16.5 },
          { x0: 31.5, x1: 48.0 },
        ];
        for (const ss of subSegs) {
          addEmbankmentSpan(THREE, materials, group, ss.x0, ss.x1, zSign);
        }
      } else {
        addEmbankmentSpan(THREE, materials, group, seg.x0, seg.x1, zSign);
      }
    }

    // Recessed underwater foundation footing pad right beneath bridge abutments so Stage 1 shows site preparation
    const footing = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 1.4, 11.2),
      materials.limestoneWetBase
    );
    footing.position.set(0, -2.15, zSign * 22.8);
    footing.receiveShadow = true;
    group.add(footing);
  }

  // 5. Distant Layered Taihang Mountain Silhouettes (`西望太行山色`)
  const ridgeConfigs = [
    { x: -185, z: -45, rx: 46, rz: 120, h: 36 },
    { x: -205, z: 58, rx: 52, rz: 135, h: 44 },
    { x: -195, z: -135, rx: 48, rz: 110, h: 32 },
  ];
  for (const rc of ridgeConfigs) {
    const mGeo = new THREE.ConeGeometry(1, rc.h, 7);
    mGeo.scale(rc.rx, 1.0, rc.rz);
    const mMesh = new THREE.Mesh(mGeo, materials.distantTaihang);
    mMesh.position.set(rc.x, rc.h * 0.42, rc.z);
    mMesh.castShadow = false;
    mMesh.receiveShadow = false;
    group.add(mMesh);
  }

  return group;
}

function addEmbankmentSpan(THREE, materials, group, x0, x1, zSign) {
  const len = x1 - x0;
  const cx = (x0 + x1) * 0.5;
  // Wet lower stone course (-2.2 -> +0.85 m)
  const lowWall = new THREE.Mesh(new THREE.BoxGeometry(len, 3.05, 2.2), materials.limestoneWetBase);
  lowWall.position.set(cx, -0.675, zSign * 19.8);
  lowWall.castShadow = true;
  lowWall.receiveShadow = true;
  group.add(lowWall);

  // Upper dry ashlar retaining wall (+0.85 -> BANK_Y = 3.20 m)
  const upWall = new THREE.Mesh(new THREE.BoxGeometry(len, 2.35, 1.85), materials.limestoneAshlar);
  upWall.position.set(cx, 2.025, zSign * 20.1);
  upWall.castShadow = true;
  upWall.receiveShadow = true;
  group.add(upWall);

  // Clean beveled coping cap along embankment lip (+0.08 m above BANK_Y to prevent coplanar z-fight)
  const coping = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.22, 0.92), materials.limestoneTrim);
  coping.position.set(cx, BANK_Y + 0.06, zSign * 19.65);
  coping.castShadow = true;
  coping.receiveShadow = true;
  group.add(coping);

  // Low riverside carved stone safety railing along embankment promenade
  const postStep = 4.6;
  const count = Math.max(2, Math.floor(len / postStep));
  const postGeo = new THREE.BoxGeometry(0.24, 0.88, 0.24);
  const railGeo = new THREE.BoxGeometry(len - 0.3, 0.14, 0.16);

  for (let i = 0; i <= count; i++) {
    const px = x0 + 0.3 + ((len - 0.6) * i) / count;
    const p = new THREE.Mesh(postGeo, materials.carvedWhiteMarble);
    p.position.set(px, BANK_Y + 0.58, zSign * 19.65);
    p.castShadow = true;
    p.receiveShadow = true;
    group.add(p);
  }
  const rail = new THREE.Mesh(railGeo, materials.carvedWhiteMarble);
  rail.position.set(cx, BANK_Y + 0.92, zSign * 19.65);
  rail.castShadow = true;
  rail.receiveShadow = true;
  group.add(rail);
}

// ============================================================================
// STAGE 5: NORTH & SOUTH RIVERBANK CULTURAL PRECINCTS, PAIFANG, PAVILIONS & PIER
// ============================================================================

function buildBankCourtyardsAndPier(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage-5-bank-courtyards-and-pier';

  // --- A. Monolithic Raised Bluestone Precinct Plazas (y = BANK_Y + 0.05, zero coplanar conflict!) ---
  const northPlaza = new THREE.Mesh(new THREE.BoxGeometry(58, 0.26, 48), materials.plazaFlagstone);
  northPlaza.position.set(0, BANK_Y - 0.08, -44.2);
  northPlaza.receiveShadow = true;
  group.add(northPlaza);

  const southPlaza = new THREE.Mesh(new THREE.BoxGeometry(62, 0.26, 26), materials.plazaFlagstone);
  southPlaza.position.set(0, BANK_Y - 0.08, 33.4);
  southPlaza.receiveShadow = true;
  group.add(southPlaza);

  // Ancient Imperial Post Road axial stone runner (`古驿青石主道`, +0.03 m above plaza)
  const postRoadN = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 22), materials.limestoneTrim);
  postRoadN.position.set(0, BANK_Y + 0.06, -42.5);
  postRoadN.receiveShadow = true;
  group.add(postRoadN);

  const postRoadS = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 20), materials.limestoneTrim);
  postRoadS.position.set(0, BANK_Y + 0.06, 42.0);
  postRoadS.receiveShadow = true;
  group.add(postRoadS);

  // --- B. North Bank: Four-Pillar Stone Paifang (`「天下第一桥」石牌坊`) ---
  const paifang = buildFourPillarStonePaifang(THREE, materials);
  paifang.position.set(0, BANK_Y + 0.05, -38.2);
  group.add(paifang);

  // --- C. North Bank: Li Chun Memorial Hall & East/West Stele Galleries (`李春纪念祠院`) ---
  const memorial = buildLiChunMemorialComplex(THREE, materials);
  memorial.position.set(0, BANK_Y + 0.05, -49.5);
  group.add(memorial);

  // --- D. South-West Bank: Octagonal Double-Eave Imperial Stele Pavilion (`御碑亭与张嘉贞《安济桥铭》`) ---
  const yubeiPavilion = buildImperialStelePavilion(THREE, materials);
  yubeiPavilion.position.set(-16.8, BANK_Y + 0.05, 33.5);
  group.add(yubeiPavilion);

  // --- E. South-East Bank: Hexagonal Riverside Post Pavilion (`古驿歇脚凉亭`) ---
  const postPavilion = buildPostRestPavilion(THREE, materials);
  postPavilion.position.set(19.5, BANK_Y + 0.05, 33.2);
  group.add(postPavilion);

  // --- F. South-East Ancient Stone Ferry Pier (`古渡石埠与系船石桩`) ---
  // Steps cleanly down from BANK_Y (3.20 m) at z = +21.5 down to low water quay (+0.38 m) at z = +16.5
  const pierGroup = new THREE.Group();
  pierGroup.position.set(24.0, 0, 0);

  const quayDeck = new THREE.Mesh(new THREE.BoxGeometry(15.0, 2.8, 4.6), materials.limestoneWetBase);
  quayDeck.position.set(0, -1.0, 17.5);
  quayDeck.castShadow = true;
  quayDeck.receiveShadow = true;
  pierGroup.add(quayDeck);

  const quayCap = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.16, 4.7), materials.limestoneTrim);
  quayCap.position.set(0, 0.44, 17.5);
  quayCap.receiveShadow = true;
  pierGroup.add(quayCap);

  // Watertight Extruded Ferry Steps climbing from quay (+0.45 m) to South Plaza (BANK_Y = 3.20 m)
  const ferrySteps = buildWatertightStoneStairs(THREE, materials, {
    width: 11.4,
    height: BANK_Y - 0.42,
    depth: 3.4,
    steps: 10,
  });
  ferrySteps.rotation.y = Math.PI; // Climb toward +Z (South plaza)
  ferrySteps.position.set(0, 0.42, 22.8);
  pierGroup.add(ferrySteps);

  // Carved Stone Mooring Bollards (`系船石桩`) along ferry quay edge
  for (const bx of [-5.8, -1.8, 2.2, 5.8]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.88, 8), materials.carvedWhiteMarble);
    bollard.position.set(bx, 0.92, 15.65);
    bollard.castShadow = true;
    bollard.receiveShadow = true;
    pierGroup.add(bollard);
  }
  group.add(pierGroup);

  // --- G. 16 Carved Courtyard & Riverbank Stone Lanterns (`青石宫灯柱`) ---
  const lanternCoords = [
    // North embankment & Paifang approach
    [-11.5, -21.2], [11.5, -21.2], [-24.5, -21.2], [24.5, -21.2],
    [-6.6, -34.5], [6.6, -34.5], [-7.5, -45.5], [7.5, -45.5],
    // South embankment, Imperial Stele Pavilion & Ferry Plaza
    [-11.5, 21.2], [11.5, 21.2], [-24.5, 21.2], [33.5, 21.2],
    [-9.5, 33.5], [9.5, 33.5], [15.0, 23.4], [32.0, 23.4],
  ];
  for (const [lx, lz] of lanternCoords) {
    const lantern = buildStoneLantern(THREE, materials);
    lantern.position.set(lx, BANK_Y + 0.05, lz);
    group.add(lantern);
  }

  return group;
}

// ============================================================================
// STAGE 6: SHARED ZERO-SPHERE BOTANICAL GROVES, CANAL BOATS & RIVER EGRETS
// ============================================================================

function buildBotanicalsAndLivingAtmosphere(THREE, materials, animated) {
  const group = new THREE.Group();
  group.name = 'stage-6-botanicals-boats-egrets';

  const botMats = (materials.botanical && materials.botanical.materials) || materials.botanical;

  // 1. Weeping Willows (`临水垂柳`, 10 zero-sphere trees leaning gracefully toward Jiao River)
  const willowSpecs = [
    { x: -16.5, z: -21.4, scale: 1.08, seed: 11 },
    { x: -33.5, z: -21.8, scale: 1.16, seed: 17 },
    { x: 15.8, z: -21.4, scale: 1.04, seed: 23 },
    { x: 34.5, z: -22.2, scale: 1.18, seed: 29 },
    { x: -32.0, z: 21.6, scale: 1.14, seed: 37 },
    { x: -10.5, z: 22.8, scale: 0.96, seed: 41 },
    { x: 11.8, z: 22.2, scale: 1.02, seed: 47 },
    { x: 36.2, z: 21.8, scale: 1.15, seed: 53 },
    { x: -50.5, z: -22.5, scale: 1.22, seed: 61 },
    { x: 52.0, z: 23.2, scale: 1.20, seed: 67 },
  ];
  for (const ws of willowSpecs) {
    const y = Math.max(BANK_Y + 0.04, zhaozhouHeightAt(ws.x, ws.z));
    const built = createSharedWeepingWillow(THREE, botMats, {
      scale: ws.scale,
      leanX: (ws.x > 0 ? -0.18 : 0.18),
      leanZ: (ws.z < 0 ? 0.45 : -0.45),
      seed: ws.seed,
    });
    built.group.position.set(ws.x, y, ws.z);
    group.add(built.group);
    if (built.swayTargets) animated.botanicalSwayTargets.push(...built.swayTargets);
  }

  // 2. Ancient Hebei Scholar Trees (`千年古槐`, broadleaf) in Carved Stone Tree Curbs around Courtyards
  const scholarSpecs = [
    { x: -24.0, z: -38.5, scale: 1.12, seed: 101, curb: true },
    { x: 24.0, z: -38.5, scale: 1.10, seed: 107, curb: true },
    { x: -25.5, z: -55.0, scale: 1.22, seed: 113, curb: false },
    { x: 25.5, z: -55.0, scale: 1.18, seed: 127, curb: false },
    { x: -29.5, z: 36.0, scale: 1.15, seed: 131, curb: true },
    { x: 32.5, z: 36.5, scale: 1.12, seed: 137, curb: true },
    { x: -42.0, z: -34.0, scale: 1.24, seed: 149, curb: false },
    { x: 42.0, z: 38.0, scale: 1.20, seed: 157, curb: false },
  ];
  for (const ss of scholarSpecs) {
    const y = Math.max(BANK_Y + 0.04, zhaozhouHeightAt(ss.x, ss.z));
    if (ss.curb) {
      const curb = createSharedStoneTreeCurb(THREE, botMats, {
        radius: 1.55,
        stoneMat: materials.limestoneTrim,
        earthMat: materials.bankMeadow,
      });
      curb.position.set(ss.x, y, ss.z);
      group.add(curb);
    }
    const built = createSharedBroadleafTree(THREE, botMats, {
      scale: ss.scale,
      seed: ss.seed,
    });
    built.group.position.set(ss.x, y + (ss.curb ? 0.18 : 0), ss.z);
    group.add(built.group);
    if (built.swayTargets) animated.botanicalSwayTargets.push(...built.swayTargets);
  }

  // 3. Ancient Temple Cypress (`坛庙苍柏`) framing North Paifang & Li Chun Memorial Hall
  const cypressSpecs = [
    { x: -9.8, z: -43.0, scale: 0.92, seed: 201 },
    { x: 9.8, z: -43.0, scale: 0.94, seed: 211 },
    { x: -16.5, z: -64.0, scale: 1.15, seed: 223 },
    { x: 16.5, z: -64.0, scale: 1.12, seed: 229 },
    { x: -24.5, z: 27.0, scale: 0.96, seed: 233 },
    { x: 28.0, z: -29.0, scale: 1.02, seed: 241 },
  ];
  for (const cs of cypressSpecs) {
    const y = Math.max(BANK_Y + 0.04, zhaozhouHeightAt(cs.x, cs.z));
    const built = createSharedAncientCypress(THREE, botMats, {
      scale: cs.scale,
      seed: cs.seed,
    });
    built.group.position.set(cs.x, y, cs.z);
    group.add(built.group);
    if (built.swayTargets) animated.botanicalSwayTargets.push(...built.swayTargets);
  }

  // 4. Spring Peach & Apricot Blossom Trees (`桃柳古渡春色`) around South Stele Pavilion & Ferry Garden
  const blossomSpecs = [
    { x: -11.5, z: 41.5, scale: 0.92, seed: 307 },
    { x: -23.5, z: 41.0, scale: 0.96, seed: 313 },
    { x: 12.2, z: 39.5, scale: 0.90, seed: 317 },
    { x: 26.8, z: 39.2, scale: 0.94, seed: 331 },
    { x: -14.2, z: -32.2, scale: 0.88, seed: 337 },
    { x: 14.2, z: -32.2, scale: 0.88, seed: 347 },
  ];
  for (const bs of blossomSpecs) {
    const y = Math.max(BANK_Y + 0.04, zhaozhouHeightAt(bs.x, bs.z));
    const built = createSharedBlossomTree(THREE, botMats, {
      scale: bs.scale,
      seed: bs.seed,
      species: 'peach',
    });
    built.group.position.set(bs.x, y, bs.z);
    group.add(built.group);
    if (built.swayTargets) animated.botanicalSwayTargets.push(...built.swayTargets);
  }

  // 5. North-China Canal Boats (`北地漕船画舫`): 1 moored at South-East Ferry Pier + 2 gliding through main arch!
  const mooredBoat = buildNorthChinaCanalBoat(THREE, materials);
  mooredBoat.position.set(24.5, WATER_Y + 0.08, 13.8);
  mooredBoat.rotation.y = 0.06;
  group.add(mooredBoat);
  animated.boats.push({
    mesh: mooredBoat,
    moored: true,
    baseX: 24.5,
    baseZ: 13.8,
    phase: 0.4,
    speed: 0,
    rangeX: 0,
  });

  const glidingConfigs = [
    { baseX: -12.0, baseZ: -3.2, rangeX: 54.0, speed: 0.55, phase: 0.2 },
    { baseX: 26.0, baseZ: 4.5, rangeX: 60.0, speed: 0.46, phase: 2.8 },
  ];
  for (const gc of glidingConfigs) {
    const boat = buildNorthChinaCanalBoat(THREE, materials);
    boat.position.set(gc.baseX, WATER_Y + 0.08, gc.baseZ);
    group.add(boat);
    animated.boats.push({
      mesh: boat,
      moored: false,
      baseX: gc.baseX,
      baseZ: gc.baseZ,
      rangeX: gc.rangeX,
      speed: gc.speed,
      phase: gc.phase,
    });
  }

  // 6. Six Soaring White River Egrets (`白鹭飞渡洨河`)
  const bodyGeo = new THREE.ConeGeometry(0.11, 0.65, 6);
  bodyGeo.rotateX(Math.PI * 0.5);
  const wingGeo = new THREE.BoxGeometry(0.85, 0.035, 0.24);
  wingGeo.translate(0.425, 0, 0);

  for (let i = 0; i < 6; i++) {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, materials.egretWhite);
    bird.add(body);

    const wingL = new THREE.Mesh(wingGeo, materials.egretWhite);
    const wingR = new THREE.Mesh(wingGeo, materials.egretWhite);
    wingR.scale.x = -1;
    bird.add(wingL, wingR);

    group.add(bird);
    animated.birds.push({
      mesh: bird,
      wingL,
      wingR,
      centerX: (i % 2 === 0 ? -1 : 1) * (10 + i * 4.5),
      centerZ: ((i % 3) - 1) * 8.0,
      orbitR: 22 + i * 5.2,
      altY: 16.5 + (i % 3) * 3.8,
      speed: 0.18 + (i % 3) * 0.035,
      phase: i * 1.15,
    });
  }

  return group;
}

// ============================================================================
// MASTER 6-STAGE BUILDER ENTRYPOINT
// ============================================================================

export function buildAllZhaozhouStages({ THREE, materials }) {
  const animated = {
    botanicalSwayTargets: [],
    boats: [],
    birds: [],
  };

  // Stage 1: Jiao River, Hebei Plain, Pebble Shoals, Reed Islets, Stone Embankments & Taihang Foothills
  const stage1 = buildTerrainAndJiaoRiver(THREE, materials);

  // Stage 2: Main 37.02m Segmental Arch — 28 Independent Tapered Parallel Stone Rings, Hood Stone & Cast-Iron Ties/Clamps
  const stage2 = new THREE.Group();
  stage2.name = 'stage-2-main-28-arch-rings';
  stage2.add(buildMain28ArchRings(THREE, materials));

  // Stage 3: Monolithic Open-Spandrel Body, 4 Flood-Relief Small Arches, Stepped 5-Course Abutments & Approach Ramps
  const stage3 = new THREE.Group();
  stage3.name = 'stage-3-open-spandrel-arches';
  stage3.add(buildOpenSpandrelBodyAndSmallArches(THREE, materials));

  // Stage 4: Millennium Wheel-Rut Bluestone Deck, 42 Dragon-Relief Balustrades, Twin Chi-Shou & 4 Bridgehead Stone Lions
  const stage4 = new THREE.Group();
  stage4.name = 'stage-4-deck-balustrades-sculptures';
  stage4.add(buildBridgeDeckBalustradesAndSculptures(THREE, materials));

  // Stage 5: North Bank Paifang & Li Chun Memorial Courtyard + South Bank Imperial Stele Pavilion, Post Pavilion & Ferry Pier
  const stage5 = buildBankCourtyardsAndPier(THREE, materials);

  // Stage 6: Weeping Willows, Ancient Scholar Trees, Cypress, Peach Blossoms, Canal Boats & Soaring Egrets
  const stage6 = buildBotanicalsAndLivingAtmosphere(THREE, materials, animated);

  return {
    stages: [stage1, stage2, stage3, stage4, stage5, stage6],
    animated,
  };
}
