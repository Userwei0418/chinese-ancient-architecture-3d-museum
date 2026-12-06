/**
 * Dengfeng Shaolin Temple & Pagoda Forest (`河南登封 · 嵩山少林寺常住院与少林塔林 · 中原流派`)
 * 7-Stage Architectural & Landscape Builders (`shaolin_builders.js`)
 *
 * Spatial Layout (strictly aligned with `story_data.js` hero cameras & vantages):
 *   - Shaoxi Stream & Triple-Arch Stone Bridge: z = +48.0, x = 0
 *   - East/West Stone Archways (`祖源谛本` / `嵩少禅林`): (±14.5, 0, 38.5)
 *   - Shaolin Shanmen Gate (`康熙御笔「少林寺」`): (0, 0, 32.0)
 *   - Stele Corridor & Bell/Drum Towers: z = +26..+10; Drum (-17.5, 0, 16.0), Bell (+17.5, 0, 16.0)
 *   - Tianwang Hall & East/West Meditation Cloisters: (0, 0, 4.5); Cloisters at x = ±20.8
 *   - Daxiong Hall (Monumental Double-Eave Xieshan): (0, 0, -20.5) on +2.4m two-tier Sumeru moon-terrace
 *   - Sutra Pavilion / Dharma Hall (`藏经阁`): (0, 1.8, -44.5) on elevated mountain shelf
 *   - Shaolin Pagoda Forest (`少林塔林`, 20 Tang-Qing monk stupas): Western hillside (-36.5, 1.4, 28.5)
 *   - Mount Songshan Shaoshi Five-Breast Peak (`嵩山少室山五乳峰`): Sculpted quartzite massif z < -62
 */

import {
  createSharedAncientCypress,
  createSharedBroadleafTree,
  createSharedStoneTreeCurb,
} from '../shared_assets/botanical_kit.js';
import {
  setShadowFlags,
  emitInstanced,
  createZhongyuanXieshanRoof,
  createZhongyuanDougongBand,
  createPitchedMonasteryWall,
  createStoneTerraceWithRailings,
  createFlushStoneStaircase,
  createStoneArchedBridge,
  createCarvedStoneStele,
  createStoneArchway,
  createShaolinScreenWall,
  createMonkStupaPagoda,
  createGoldenGinkgoTree,
  createHallBodyStructure,
  createShaolinPlaque,
  createStoneLion,
  createBronzeCenser,
  createStoneTempleLantern,
  createSongshanBoulder,
  createTempleLantern,
} from './shaolin_craft.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Continuous geological heightfield for Mount Songshan valley, Shaoxi Stream channel,
 * stepped monastery terraces, western Pagoda Forest plateau, and northern Shaoshi Peak massif.
 */
export function shaolinHeightAt(x, z) {
  let y = 0.0;

  // 1. Sutra Pavilion elevated northern monastery shelf (+1.8m for z <= -37.5)
  const sutraShelf = smoothstep(-32.0, -38.5, z) * (1 - smoothstep(26.0, 34.0, Math.abs(x)));
  y += sutraShelf * 1.8;

  // 2. Western Pagoda Forest gentle hillside plateau (+1.4m around x in [-52, -23], z in [13, 43])
  const pfX = smoothstep(-58.0, -49.0, x) * (1 - smoothstep(-24.5, -21.0, x));
  const pfZ = smoothstep(8.0, 14.5, z) * (1 - smoothstep(42.0, 46.0, z));
  y = Math.max(y, pfX * pfZ * 1.4);

  // 3. Shaoxi Mountain Stream carved channel running East-West near z = 48.0
  const streamMeander = Math.sin(x * 0.032) * 1.9 + Math.cos(x * 0.017) * 1.1;
  // Keep bridge crossing at x = 0 cleanly centered at z = 48.0
  const bridgeLock = smoothstep(10.0, 26.0, Math.abs(x));
  const streamCenterZ = 48.0 + streamMeander * bridgeLock;
  const distStream = Math.abs(z - streamCenterZ);
  if (distStream < 9.5) {
    const channel = 1 - smoothstep(3.2, 9.2, distStream);
    y -= channel * 2.15;
  }

  // 4. Sculpted Mount Songshan Shaoshi Five-Breast Peak (`少室山五乳峰`) rising behind z < -58
  if (z < -54) {
    const northProg = smoothstep(-54, -148, z);
    const fivePeaks =
      Math.pow(Math.max(0, Math.cos(x * 0.034)), 1.6) * 26.0 +
      Math.pow(Math.max(0, Math.sin(x * 0.052 + 0.8)), 2.0) * 18.0 +
      Math.sin(x * 0.095 + z * 0.045) * 4.2 +
      Math.cos(x * 0.17 - z * 0.08) * 1.8;
    const ridgeBase = northProg * (22.0 + fivePeaks * smoothstep(-54, -95, z));
    y += ridgeBase;
  }

  // 5. Rolling valley foothills framing East (x > 30), West (x < -54), and far South (z > 64)
  const eastHill = smoothstep(29, 92, x);
  if (eastHill > 0) {
    const undul = 12.0 + Math.sin(z * 0.055) * 4.5 + Math.cos(x * 0.06 + z * 0.04) * 3.2;
    y += eastHill * eastHill * undul;
  }

  const westHill = smoothstep(-52, -110, x);
  if (westHill > 0) {
    const undul = 14.0 + Math.cos(z * 0.05 + 0.7) * 5.2 + Math.sin(x * 0.055 - z * 0.035) * 3.0;
    y += westHill * westHill * undul;
  }

  const southRise = smoothstep(62, 118, z);
  if (southRise > 0) {
    y += southRise * (5.5 + Math.sin(x * 0.05) * 2.4 + Math.cos(x * 0.11 + z * 0.04) * 1.4);
  }

  return y;
}

// ============================================================================
// STAGE 1: SONGSHAN LANDSCAPE, SHAOXI STREAM, TRIPLE-ARCH BRIDGE & RED WALLS
// ============================================================================
export function buildStage1SongshanLandscape(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage1_songshan_landscape';

  // 1. Continuous High-Resolution Sculpted Valley Meadow Mesh (Zero Low-Poly Cones!)
  const terrainW = 280;
  const terrainD = 280;
  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainD, 112, 112);
  terrainGeo.rotateX(-Math.PI * 0.5);
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i) - 12; // center more towards northern Shaoshi peak
    pos.setZ(i, vz);
    pos.setY(i, shaolinHeightAt(vx, vz));
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, materials.songshanMeadow);
  terrain.receiveShadow = true;
  g.add(terrain);

  // 2. Dramatic Northern Shaoshi Peak Quartzite Cliff Massif (`少室山石英砂岩峭壁`)
  const cliffGeo = new THREE.PlaneGeometry(260, 115, 84, 38);
  cliffGeo.rotateX(-Math.PI * 0.5);
  const cPos = cliffGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vz = cPos.getZ(i) - 118;
    cPos.setZ(i, vz);
    const baseY = shaolinHeightAt(vx, vz);
    // Crisp geological strata ledges on steep mountain wall
    const crag =
      smoothstep(-66, -90, vz) *
      (Math.sin(vx * 0.08 + vz * 0.05) * 3.2 + Math.abs(Math.cos(vx * 0.14 - vz * 0.07)) * 2.6);
    cPos.setY(i, baseY + crag + (vz < -68 ? 0.35 : -1.5));
  }
  cliffGeo.computeVertexNormals();
  const cliff = new THREE.Mesh(cliffGeo, materials.songshanCliff);
  cliff.castShadow = true;
  cliff.receiveShadow = true;
  g.add(cliff);

  // 3. Shaoxi Mountain Stream (`少溪河`) Clearcoat Water Surface & Cobblestone Banks
  const waterGeo = new THREE.PlaneGeometry(240, 12.5, 64, 4);
  waterGeo.rotateX(-Math.PI * 0.5);
  const wPos = waterGeo.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const vx = wPos.getX(i);
    const bridgeLock = smoothstep(10.0, 26.0, Math.abs(vx));
    const meander = (Math.sin(vx * 0.032) * 1.9 + Math.cos(vx * 0.017) * 1.1) * bridgeLock;
    wPos.setZ(i, wPos.getZ(i) + 48.0 + meander);
    wPos.setY(i, -1.08);
  }
  waterGeo.computeVertexNormals();
  const waterMesh = new THREE.Mesh(waterGeo, materials.shaoxiWater);
  waterMesh.name = 'shaoxi_stream_water';
  waterMesh.receiveShadow = true;
  g.add(waterMesh);

  // Stone revetment riverbanks framing the bridge crossing (`少溪青石护岸`)
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const bank = new THREE.Mesh(
        new THREE.BoxGeometry(24.0, 1.85, 0.85),
        materials.songshanLimestone
      );
      bank.position.set(sx * 14.8, -0.78, 48.0 + sz * 5.8);
      g.add(bank);
    }
  }

  // 4. Shaoxi Triple-Arch Blue-Stone Bridge (`少溪三孔青石拱桥`)
  const bridge = createStoneArchedBridge(THREE, materials, {
    spanZ: 14.8,
    widthX: 5.6,
    deckY: 0.42,
    waterY: -1.12,
  });
  bridge.position.set(0, 0, 48.0);
  g.add(bridge);

  // Sculpted Mount Songshan Quartzite Stream & Bank Boulders (`少溪河岸溪石`)
  const streamBoulders = [
    [-6.2, 43.4, 0.95, 1.1],
    [-9.5, 45.2, 1.35, 2.3],
    [-14.8, 43.8, 1.18, 3.7],
    [-22.0, 44.6, 1.55, 4.9],
    [-7.4, 52.8, 1.10, 5.4],
    [-16.4, 52.2, 1.42, 6.2],
    [6.4, 43.2, 1.05, 7.1],
    [11.2, 44.5, 1.38, 8.6],
    [19.5, 43.6, 1.62, 9.3],
    [7.2, 52.6, 1.12, 10.5],
    [15.6, 52.0, 1.48, 11.4],
    [25.5, 50.8, 1.72, 12.8],
  ];
  for (const [bx, bz, sc, sd] of streamBoulders) {
    const boulder = createSongshanBoulder(THREE, materials, { scale: sc, seed: sd });
    boulder.position.set(bx, shaolinHeightAt(bx, bz) + sc * 0.14, bz);
    boulder.rotation.y = sd * 1.4;
    g.add(boulder);
  }

  // 5. Monastery Courtyard Flagstone Terraces & Axial Ceremonial Avenue (`青石院落与御道`)
  const lowerYard = new THREE.Mesh(
    new THREE.BoxGeometry(50.0, 0.24, 72.0),
    materials.courtyardPaving
  );
  lowerYard.position.set(0, -0.08, -1.0);
  g.add(lowerYard);

  // South approach plaza between Shaoxi Bridge & Shanmen Gate
  const southPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(36.0, 0.22, 11.5),
    materials.courtyardPaving
  );
  southPlaza.position.set(0, -0.07, 36.2);
  g.add(southPlaza);

  // Warm axial ceremonial flagstone avenue from south of bridge to Daxiong Hall
  const mainAxisRoad = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.10, 96.0),
    materials.axialPaving
  );
  mainAxisRoad.position.set(0, 0.03, 14.0);
  g.add(mainAxisRoad);

  // Upper Sutra Pavilion paved shelf (`藏经阁后坡石台`)
  const upperShelf = new THREE.Mesh(
    new THREE.BoxGeometry(48.0, 1.88, 19.5),
    materials.courtyardPaving
  );
  upperShelf.position.set(0, 0.90, -45.5);
  g.add(upperShelf);

  // Retaining stone wall along z = -35.8 separating Daxiong yard from elevated Sutra terrace
  for (const sx of [-1, 1]) {
    const retain = new THREE.Mesh(
      new THREE.BoxGeometry(20.6, 1.92, 0.9),
      materials.greyBrick
    );
    retain.position.set(sx * 13.7, 0.96, -35.8);
    g.add(retain);
  }
  // Flush grand stone steps connecting Daxiong rear yard (y=0) up to Sutra terrace (y=1.8)
  const shelfStairs = createFlushStoneStaircase(THREE, materials, {
    width: 6.4,
    height: 1.82,
    run: 3.4,
    withDanbi: true,
  });
  shelfStairs.position.set(0, 0, -35.8);
  g.add(shelfStairs);

  // 6. Complete Sloped-Tile Red Monastery Perimeter Walls (`人字坡青瓦红墙`)
  // South front walls flanking Shanmen Gate (`x = ±15.6, z = 32.0`)
  for (const sx of [-1, 1]) {
    const frontWall = createPitchedMonasteryWall(THREE, materials, {
      length: 19.6,
      height: 3.4,
      thickness: 0.72,
    });
    frontWall.position.set(sx * 15.6, 0, 32.0);
    g.add(frontWall);
  }

  // East perimeter wall (`x = +25.2`, full length z = -55..32)
  const eastWallLow = createPitchedMonasteryWall(THREE, materials, {
    length: 68.2,
    height: 3.4,
    thickness: 0.72,
  });
  eastWallLow.rotation.y = Math.PI * 0.5;
  eastWallLow.position.set(25.2, 0, -2.0);
  g.add(eastWallLow);

  const eastWallHigh = createPitchedMonasteryWall(THREE, materials, {
    length: 19.6,
    height: 3.3,
    thickness: 0.72,
  });
  eastWallHigh.rotation.y = Math.PI * 0.5;
  eastWallHigh.position.set(25.2, 1.8, -45.6);
  g.add(eastWallHigh);

  // West perimeter wall (`x = -25.2`, with western Pagoda Forest gate opening near z = 25.5!)
  const westWallNorth = createPitchedMonasteryWall(THREE, materials, {
    length: 58.6,
    height: 3.4,
    thickness: 0.72,
  });
  westWallNorth.rotation.y = Math.PI * 0.5;
  westWallNorth.position.set(-25.2, 0, -6.8);
  g.add(westWallNorth);

  const westWallSouth = createPitchedMonasteryWall(THREE, materials, {
    length: 5.4,
    height: 3.4,
    thickness: 0.72,
  });
  westWallSouth.rotation.y = Math.PI * 0.5;
  westWallSouth.position.set(-25.2, 0, 29.4);
  g.add(westWallSouth);

  const westWallHigh = createPitchedMonasteryWall(THREE, materials, {
    length: 19.6,
    height: 3.3,
    thickness: 0.72,
  });
  westWallHigh.rotation.y = Math.PI * 0.5;
  westWallHigh.position.set(-25.2, 1.8, -45.6);
  g.add(westWallHigh);

  // Western Pagoda Forest Side Gate Pavilion (`西墙通往塔林便门`) bridging the gap at z = 25.0
  const westGate = new THREE.Group();
  westGate.position.set(-25.2, 0, 24.8);
  westGate.rotation.y = Math.PI * 0.5;
  for (const sx of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.64, 3.6, 1.02), materials.greyBrick);
    jamb.position.set(sx * 1.48, 1.8, 0);
    westGate.add(jamb);
  }
  const wgBeam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.54, 0.96), materials.crimsonWall);
  wgBeam.position.set(0, 3.35, 0);
  westGate.add(wgBeam);
  const wgRoof = createZhongyuanXieshanRoof(THREE, materials, {
    width: 3.6,
    depth: 1.45,
    ridgeH: 1.15,
    eaveOut: 0.58,
    xieshan: true,
    roofMat: materials.greenTrimRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
    showBeasts: false,
    showRafters: false,
  });
  wgRoof.position.y = 3.64;
  westGate.add(wgRoof);
  g.add(westGate);

  // Northern rear monastery wall behind Sutra Pavilion (`z = -55.2`)
  const northWall = createPitchedMonasteryWall(THREE, materials, {
    length: 50.8,
    height: 3.4,
    thickness: 0.76,
  });
  northWall.position.set(0, 1.8, -55.2);
  g.add(northWall);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 2: SHAOLIN SHANMEN GATE, KANGXI PLAQUE, STONE LIONS & ARCHWAYS
// ============================================================================
export function buildStage2ShanmenAndArchways(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage2_shanmen_archways';

  // 1. Shaolin Shanmen Gate (`少林寺山门`, centered at (0, 0, 32.0))
  const gate = new THREE.Group();
  gate.position.set(0, 0, 32.0);

  const terraceH = 0.92;
  const terrace = createStoneTerraceWithRailings(THREE, materials, {
    width: 13.6,
    depth: 8.2,
    height: terraceH,
    railings: false,
  });
  gate.add(terrace);

  // Flush front & rear stone stairs (`山门前后踏跺`)
  const frontStair = createFlushStoneStaircase(THREE, materials, {
    width: 4.8,
    height: terraceH,
    run: 2.2,
    withDanbi: false,
  });
  frontStair.position.set(0, 0, 4.1);
  gate.add(frontStair);

  const rearStair = createFlushStoneStaircase(THREE, materials, {
    width: 4.8,
    height: terraceH,
    run: 2.2,
    withDanbi: false,
  });
  rearStair.rotation.y = Math.PI;
  rearStair.position.set(0, 0, -4.1);
  gate.add(rearStair);

  // 3-Bay Shanmen Gatehouse body with central open pass-through crimson archway (`三间拱券山门`)
  const body = new THREE.Group();
  body.position.y = terraceH;
  const gateW = 11.4;
  const gateD = 6.2;
  const gateH = 4.55;

  // 4 front & 4 rear crimson lacquered columns + marble drum bases
  const colXs = [-gateW * 0.5, -2.0, 2.0, gateW * 0.5];
  for (const cx of colXs) {
    for (const cz of [-gateD * 0.5, gateD * 0.5]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.23, gateH, 10),
        materials.crimsonTimber
      );
      col.position.set(cx, gateH * 0.5, cz);
      body.add(col);
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.24, 10),
        materials.whiteMarble
      );
      base.position.set(cx, 0.12, cz);
      body.add(base);
    }
  }

  // Solid side bays with blue-brick dado + crimson plaster wall + carved upper windows
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, gateH - 0.15, gateD - 0.8),
      materials.crimsonWall
    );
    wing.position.set(sx * 3.85, (gateH - 0.15) * 0.5, 0);
    body.add(wing);

    const dado = new THREE.Mesh(
      new THREE.BoxGeometry(3.72, 1.05, gateD - 0.68),
      materials.greyBrick
    );
    dado.position.set(sx * 3.85, 0.525, 0);
    body.add(dado);

    const win = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.55, gateD - 0.56),
      materials.latticeDoor
    );
    win.position.set(sx * 3.85, 2.55, 0);
    body.add(win);
  }

  // Central Extruded Semicircular Vaulted Crimson Portal (`拱券门洞`) + Studded Open Temple Doors (`九路铜门钉大门`)
  const archW = 4.24;
  const archR = 1.56;
  const springY = 2.08;
  const archShape = new THREE.Shape();
  archShape.moveTo(-archW * 0.5, 0);
  archShape.lineTo(-archR, 0);
  archShape.lineTo(-archR, springY);
  for (let i = 1; i <= 14; i++) {
    const a = Math.PI - (i / 14) * Math.PI;
    archShape.lineTo(Math.cos(a) * archR, springY + Math.sin(a) * archR);
  }
  archShape.lineTo(archR, 0);
  archShape.lineTo(archW * 0.5, 0);
  archShape.lineTo(archW * 0.5, gateH - 0.14);
  archShape.lineTo(-archW * 0.5, gateH - 0.14);
  archShape.closePath();

  const portalDepth = gateD - 0.92;
  const portalGeo = new THREE.ExtrudeGeometry(archShape, { depth: portalDepth, bevelEnabled: false });
  portalGeo.translate(0, 0, -portalDepth * 0.5);
  body.add(new THREE.Mesh(portalGeo, materials.crimsonWall));

  // White-marble carved arch trim ring (`白石券脸`) on both front & rear faces of Shanmen portal
  const archTrimGeo = new THREE.TorusGeometry(archR + 0.08, 0.10, 6, 16, Math.PI);
  for (const sz of [-1, 1]) {
    const trim = new THREE.Mesh(archTrimGeo, materials.whiteMarble);
    trim.position.set(0, springY, sz * (portalDepth * 0.5 + 0.03));
    body.add(trim);
  }

  // Heavy half-open studded crimson temple doors (`朱漆铜钉大门与铺首衔环`)
  const studGeo = new THREE.SphereGeometry(0.032, 6, 5);
  const studMats = [];
  const sDummy = new THREE.Object3D();
  for (const sx of [-1, 1]) {
    const doorPivot = new THREE.Group();
    doorPivot.position.set(sx * 1.48, 0, 1.38);
    doorPivot.rotation.y = sx * -0.52;

    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 3.15, 0.14), materials.crimsonTimber);
    leaf.position.set(-sx * 0.71, 1.58, 0);
    doorPivot.add(leaf);

    // 5x5 rows of gilded brass door studs on both sides of the heavy leaf
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        sDummy.position.set(-sx * (0.28 + c * 0.28), 0.72 + r * 0.44, 0.085);
        sDummy.updateMatrix();
        studMats.push(sDummy.matrix.clone());
      }
    }
    const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 10), materials.gildedGold);
    knocker.position.set(-sx * 1.02, 1.42, 0.10);
    doorPivot.add(knocker);

    if (studMats.length) {
      emitInstanced(THREE, doorPivot, studGeo, materials.gildedGold, studMats, { cast: false, receive: false });
      studMats.length = 0;
    }
    body.add(doorPivot);
  }

  // Dougong Bracket Band + Single-Eave Green-Trimmed Zhongyuan Xieshan Roof (`脊高 ~10.2m`)
  body.add(
    createZhongyuanDougongBand(THREE, materials, {
      width: gateW,
      depth: gateD,
      y: gateH,
      step: 1.55,
    })
  );

  const roof = createZhongyuanXieshanRoof(THREE, materials, {
    width: gateW + 0.4,
    depth: gateD + 0.4,
    ridgeH: 3.45,
    eaveOut: 1.55,
    xieshan: true,
    roofMat: materials.greenTrimRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
  });
  roof.position.y = gateH + 0.52;
  body.add(roof);

  // Emperor Kangxi Imperial Gold Plaque (`康熙御笔「少林寺」巨匾`) tilted slightly down under front eave!
  const plaque = createShaolinPlaque(THREE, materials, {
    plaqueMat: materials.plaqueShaolin,
    width: 2.55,
    height: 1.15,
  });
  plaque.position.set(0, gateH - 0.35, gateD * 0.5 + 0.52);
  plaque.rotation.x = 0.14;
  body.add(plaque);

  gate.add(body);
  g.add(gate);

  // 2. Flanking Ming-Qing Carved Stone Lions (`山门雌雄雕花石狮`)
  for (const sx of [-1, 1]) {
    const lion = createStoneLion(THREE, materials, { scale: 1.08, withBall: sx > 0 });
    lion.position.set(sx * 3.85, 0, 37.2);
    lion.rotation.y = sx * -0.18;
    g.add(lion);
  }

  // 3. South Glazed-Roof Crimson Screen Wall (`山门前琉璃歇山照壁`) framing the bridgehead plaza
  const screenWall = createShaolinScreenWall(THREE, materials, { width: 9.8, height: 3.7 });
  screenWall.position.set(0, shaolinHeightAt(0, 57.6) - 0.06, 57.6);
  g.add(screenWall);

  // 4. East & West 4-Pillar `冲天式` Stone Archways (`祖源谛本` / `嵩少禅林`)
  const westArch = createStoneArchway(THREE, materials, {
    plaqueMat: materials.plaqueZuyuan,
  });
  westArch.position.set(-14.5, 0, 38.5);
  westArch.rotation.y = Math.PI * 0.5;
  g.add(westArch);

  const eastArch = createStoneArchway(THREE, materials, {
    plaqueMat: materials.plaqueSongshao,
  });
  eastArch.position.set(14.5, 0, 38.5);
  eastArch.rotation.y = -Math.PI * 0.5;
  g.add(eastArch);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 3: STELE CORRIDOR (14 STELES + PAVILIONS) & BELL / DRUM TOWERS
// ============================================================================
export function buildStage3SteleAndBellDrum(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage3_stele_bell_drum';

  // 1. Shaolin Stele Forest Corridor (`少林碑林 · 14通历代名碑`)
  const steleZs = [25.8, 23.2, 20.6, 18.0, 15.4, 12.8, 10.2];
  steleZs.forEach((sz, idx) => {
    for (const sx of [-1, 1]) {
      const isTortoise = (idx + (sx > 0 ? 1 : 0)) % 2 === 0;
      const stele = createCarvedStoneStele(THREE, materials, {
        scale: idx === 2 ? 1.14 : 0.92 + (idx % 3) * 0.06,
        tortoiseBase: isTortoise,
      });
      stele.position.set(sx * 5.6, 0, sz);
      // Face inward toward the central pilgrimage avenue
      stele.rotation.y = sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      g.add(stele);
    }
  });

  // Two Imperial Glazed Timber Stele Pavilions (`唐太宗御碑亭` & `元息庵碑亭`) at z = 20.6, x = ±10.2
  for (const sx of [-1, 1]) {
    const pav = new THREE.Group();
    pav.position.set(sx * 10.6, 0, 22.8);

    const base = createStoneTerraceWithRailings(THREE, materials, {
      width: 4.8,
      depth: 4.8,
      height: 0.55,
      railings: false,
    });
    pav.add(base);

    for (const cx of [-1.85, 1.85]) {
      for (const cz of [-1.85, 1.85]) {
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.17, 3.6, 8),
          materials.crimsonTimber
        );
        col.position.set(cx, 0.55 + 1.8, cz);
        pav.add(col);
      }
    }

    const innerStele = createCarvedStoneStele(THREE, materials, {
      scale: 1.08,
      tortoiseBase: true,
    });
    innerStele.position.y = 0.55;
    pav.add(innerStele);

    const pRoof = createZhongyuanXieshanRoof(THREE, materials, {
      width: 4.2,
      depth: 4.2,
      ridgeH: 1.95,
      eaveOut: 1.05,
      xieshan: true,
      roofMat: materials.greenTrimRoof,
      ridgeMat: materials.emeraldGlaze,
      trimMat: materials.emeraldGlaze,
      showBeasts: false,
    });
    pRoof.position.y = 0.55 + 3.6;
    pav.add(pRoof);

    g.add(pav);
  }

  // 2. Two-Story Double-Eave Xieshan Drum Tower (`鼓楼` West) & Bell Tower (`钟楼` East)
  const buildTower = (xPos, isBell) => {
    const t = new THREE.Group();
    t.name = isBell ? 'shaolin_bell_tower' : 'shaolin_drum_tower';
    t.position.set(xPos, 0, 16.0);

    const baseH = 1.65;
    const base = createStoneTerraceWithRailings(THREE, materials, {
      width: 10.2,
      depth: 10.2,
      height: baseH,
      railings: true,
      frontGap: 2.8,
    });
    t.add(base);

    // Staircase facing inward toward the axial courtyard
    const stair = createFlushStoneStaircase(THREE, materials, {
      width: 2.7,
      height: baseH,
      run: 2.6,
    });
    stair.rotation.y = isBell ? -Math.PI * 0.5 : Math.PI * 0.5;
    stair.position.set(isBell ? -5.1 : 5.1, 0, 0);
    t.add(stair);

    // Lower Story (crimson colonnade + recessed brick-crimson hall)
    const lowerBody = createHallBodyStructure(THREE, materials, {
      width: 7.6,
      depth: 7.6,
      height: 3.85,
      baysX: 3,
      baysZ: 3,
      openFrontColonnade: true,
      doorBays: 1,
    });
    lowerBody.position.y = baseH;
    lowerBody.rotation.y = isBell ? -Math.PI * 0.5 : Math.PI * 0.5;
    t.add(lowerBody);

    // Lower Eave Waist Roof (`重檐下腰檐`)
    const lowerRoof = createZhongyuanXieshanRoof(THREE, materials, {
      width: 8.0,
      depth: 8.0,
      ridgeH: 1.55,
      eaveOut: 1.35,
      xieshan: true,
      doubleEaveUpper: true,
      roofMat: materials.greenTrimRoof,
      ridgeMat: materials.emeraldGlaze,
      trimMat: materials.emeraldGlaze,
      showBeasts: false,
    });
    lowerRoof.position.y = baseH + 3.85;
    t.add(lowerRoof);

    // Upper Pavilion Story (`上层明间悬钟/置鼓`) with open timber balustrade so Bell/Drum shines through!
    const upY = baseH + 5.15;
    const upW = 5.8;
    const upH = 3.25;

    for (const cx of [-upW * 0.5, 0, upW * 0.5]) {
      for (const cz of [-upW * 0.5, 0, upW * 0.5]) {
        if (cx === 0 && cz === 0) continue;
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.18, upH, 8),
          materials.crimsonTimber
        );
        col.position.set(cx, upY + upH * 0.5, cz);
        t.add(col);
      }
    }

    // Perimeter upper timber railing (`平座栏杆`)
    const railGeoH = new THREE.BoxGeometry(upW + 0.4, 0.62, 0.14);
    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(railGeoH, materials.crimsonTimber);
      r.position.set(0, upY + 0.35, sz * (upW * 0.5 + 0.15));
      t.add(r);
    }
    for (const sx of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, upW + 0.4), materials.crimsonTimber);
      r.position.set(sx * (upW * 0.5 + 0.15), upY + 0.35, 0);
      t.add(r);
    }

    if (isBell) {
      // Giant Suspended Ancient Bronze Temple Bell (`少林大铜钟`) + `蒲牢` Dragon Loop + Suspended Battering Ram (`撞钟木杵`)!
      const bell = new THREE.Mesh(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.01, 2.05),
            new THREE.Vector2(0.32, 1.98),
            new THREE.Vector2(0.74, 1.54),
            new THREE.Vector2(0.86, 0.56),
            new THREE.Vector2(1.02, 0.0),
          ],
          16
        ),
        materials.ancientBronze
      );
      bell.position.set(0, upY + 0.56, 0);
      t.add(bell);

      // Gilded bronze relief rings & sculpted `蒲牢` suspension loop
      for (const ry of [0.92, 1.62]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.035, 6, 16), materials.gildedGold);
        ring.rotation.x = Math.PI * 0.5;
        ring.position.set(0, upY + ry, 0);
        t.add(ring);
      }
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 10), materials.gildedGold);
      loop.position.set(0, upY + 2.66, 0);
      t.add(loop);

      // Suspended wooden battering log (`撞钟木杵`) hanging beside the bell!
      const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.15, 8), materials.crimsonTimber);
      ram.rotation.z = Math.PI * 0.5;
      ram.position.set(-1.35, upY + 1.05, 0.65);
      t.add(ram);
      for (const cx of [-1.85, -0.85]) {
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.95, 5), materials.ancientBronze);
        chain.position.set(cx, upY + 2.02, 0.65);
        t.add(chain);
      }
    } else {
      // Ceremonial Crimson & Gold Monastery Drum (`少林大法鼓`) on sculpted stand with gilded copper studs!
      const stand = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.88, 1.24), materials.darkWoodTimber);
      stand.position.set(0, upY + 0.44, 0);
      t.add(stand);
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.92, 0.92, 1.38, 16),
        materials.crimsonWall
      );
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(0, upY + 1.50, 0);
      t.add(drum);
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.80, 0.80, 1.42, 16),
        materials.whiteMarble
      );
      head.rotation.z = Math.PI * 0.5;
      head.position.set(0, upY + 1.50, 0);
      t.add(head);
      for (const sx of [-1, 1]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.04, 6, 16), materials.gildedGold);
        rim.rotation.y = Math.PI * 0.5;
        rim.position.set(sx * 0.66, upY + 1.50, 0);
        t.add(rim);
      }
    }

    t.add(
      createZhongyuanDougongBand(THREE, materials, {
        width: upW,
        depth: upW,
        y: upY + upH,
        step: 1.45,
      })
    );

    const topRoof = createZhongyuanXieshanRoof(THREE, materials, {
      width: upW + 0.4,
      depth: upW + 0.4,
      ridgeH: 2.65,
      eaveOut: 1.45,
      xieshan: true,
      roofMat: materials.greenTrimRoof,
      ridgeMat: materials.emeraldGlaze,
      trimMat: materials.emeraldGlaze,
    });
    topRoof.position.y = upY + upH + 0.52;
    t.add(topRoof);

    return t;
  };

  g.add(buildTower(-17.5, false)); // West Drum Tower (`西鼓楼`)
  g.add(buildTower(17.5, true)); // East Bell Tower (`东钟楼`)

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 4: TIANWANG HALL & EAST/WEST MEDITATION CLOISTERS
// ============================================================================
export function buildStage4TianwangAndCloisters(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage4_tianwang_cloisters';

  // 1. Tianwang Hall (`天王殿`, centered at (0, 0, 4.5))
  const hall = new THREE.Group();
  hall.position.set(0, 0, 4.5);

  const terraceH = 1.18;
  hall.add(
    createStoneTerraceWithRailings(THREE, materials, {
      width: 20.6,
      depth: 12.2,
      height: terraceH,
      railings: true,
      frontGap: 4.6,
      rearGap: 4.6,
    })
  );

  const fStair = createFlushStoneStaircase(THREE, materials, {
    width: 4.5,
    height: terraceH,
    run: 2.6,
    withDanbi: true,
  });
  fStair.position.set(0, 0, 6.1);
  hall.add(fStair);

  const rStair = createFlushStoneStaircase(THREE, materials, {
    width: 4.5,
    height: terraceH,
    run: 2.6,
    withDanbi: false,
  });
  rStair.rotation.y = Math.PI;
  rStair.position.set(0, 0, -6.1);
  hall.add(rStair);

  const hallW = 17.6;
  const hallD = 9.4;
  const hallH = 4.65;
  const body = createHallBodyStructure(THREE, materials, {
    width: hallW,
    depth: hallD,
    height: hallH,
    baysX: 5,
    baysZ: 3,
    openFrontColonnade: true,
    doorBays: 3,
  });
  body.position.y = terraceH;
  hall.add(body);

  hall.add(
    createZhongyuanDougongBand(THREE, materials, {
      width: hallW,
      depth: hallD,
      y: terraceH + hallH,
      step: 1.65,
    })
  );

  const roof = createZhongyuanXieshanRoof(THREE, materials, {
    width: hallW + 0.4,
    depth: hallD + 0.4,
    ridgeH: 3.85,
    eaveOut: 1.65,
    xieshan: true,
    roofMat: materials.greenTrimRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
  });
  roof.position.y = terraceH + hallH + 0.52;
  hall.add(roof);

  const plaque = createShaolinPlaque(THREE, materials, {
    plaqueMat: materials.plaqueTianwang,
    width: 2.65,
    height: 1.12,
  });
  plaque.position.set(0, terraceH + hallH - 0.36, hallD * 0.5 + 0.54);
  plaque.rotation.x = 0.14;
  hall.add(plaque);

  g.add(hall);

  // 2. East & West Meditation Cloisters (`东西禅堂配殿与硬山青瓦回廊`) framing Daxiong Courtyard!
  const cloisterConfigs = [
    { x: -20.6, z: -7.5, rotY: Math.PI * 0.5, len: 14.5 },
    { x: 20.6, z: -7.5, rotY: -Math.PI * 0.5, len: 14.5 },
    { x: -20.6, z: -24.5, rotY: Math.PI * 0.5, len: 15.0 },
    { x: 20.6, z: -24.5, rotY: -Math.PI * 0.5, len: 15.0 },
  ];

  for (const cfg of cloisterConfigs) {
    const wing = new THREE.Group();
    wing.position.set(cfg.x, 0, cfg.z);
    wing.rotation.y = cfg.rotY;

    const plinthH = 0.64;
    wing.add(
      createStoneTerraceWithRailings(THREE, materials, {
        width: cfg.len + 1.2,
        depth: 6.2,
        height: plinthH,
        railings: false,
      })
    );

    const wStair = createFlushStoneStaircase(THREE, materials, {
      width: 2.6,
      height: plinthH,
      run: 1.4,
    });
    wStair.position.set(0, 0, 3.1);
    wing.add(wStair);

    const wBody = createHallBodyStructure(THREE, materials, {
      width: cfg.len,
      depth: 5.2,
      height: 3.45,
      baysX: 5,
      baysZ: 2,
      openFrontColonnade: true,
      doorBays: 3,
    });
    wBody.position.y = plinthH;
    wing.add(wBody);

    const wRoof = createZhongyuanXieshanRoof(THREE, materials, {
      width: cfg.len + 0.3,
      depth: 5.4,
      ridgeH: 2.15,
      eaveOut: 1.05,
      xieshan: false, // Authentic Zhongyuan Yingshan (`硬山青灰布瓦顶`) for side cloisters!
      roofMat: materials.plainGreyRoof,
      ridgeMat: materials.greyTileRidge,
      trimMat: materials.greyTileRidge,
      showBeasts: false,
    });
    wRoof.position.y = plinthH + 3.45;
    wing.add(wRoof);

    g.add(wing);
  }

  // 3. Shaolin West Martial Courtyard Training Stakes & Stone Locks (`西禅院梅花桩与石锁`)
  const stakeCluster = new THREE.Group();
  stakeCluster.position.set(-12.2, 0, -13.2);
  const stakePositions = [
    [-1.4, -0.8, 0.95],
    [-0.7, -1.2, 1.18],
    [0.2, -0.9, 1.04],
    [1.1, -0.5, 1.28],
    [-1.1, 0.1, 1.12],
    [-0.1, 0.0, 1.36],
    [0.8, 0.3, 1.15],
    [-0.8, 0.9, 1.02],
    [0.1, 1.0, 1.24],
    [1.0, 1.1, 0.92],
    [1.6, 0.2, 1.08],
  ];
  for (const [px, pz, h] of stakePositions) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, h, 8),
      materials.darkWoodTimber
    );
    post.position.set(px, h * 0.5, pz);
    stakeCluster.add(post);
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.06, 8),
      materials.ancientBronze
    );
    ring.position.set(px, h - 0.12, pz);
    stakeCluster.add(ring);
  }
  // Carved Stone Martial-Arts Weight Locks (`少林石锁`) beside the stakes
  for (const [lx, lz] of [
    [-2.4, 0.5],
    [-2.0, 1.1],
  ]) {
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.22), materials.songshanLimestone);
    lock.position.set(lx, 0.13, lz);
    stakeCluster.add(lock);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 5, 10, Math.PI), materials.songshanLimestone);
    handle.position.set(lx, 0.26, lz);
    stakeCluster.add(handle);
  }
  g.add(stakeCluster);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 5: MONUMENTAL DAXIONG HALL & ELEVATED SUTRA PAVILION (`大雄宝殿与藏经阁`)
// ============================================================================
export function buildStage5DaxiongAndSutra(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage5_daxiong_sutra';

  // ── 1. DAXIONG HALL (`大雄宝殿`, centered at (0, 0, -20.5), crest ~19.4m) ──
  const daxiong = new THREE.Group();
  daxiong.position.set(0, 0, -20.5);

  // Two-tier carved limestone & white-marble Sumeru moon-terrace (`双层须弥月台与排水螭首`, total +2.4m)
  const lowerH = 1.45;
  const lowerMoon = createStoneTerraceWithRailings(THREE, materials, {
    width: 27.2,
    depth: 19.6,
    height: lowerH,
    railings: true,
    frontGap: 7.4,
    rearGap: 4.8,
    withDragonSpouts: true,
  });
  lowerMoon.position.z = 1.6; // projects forward into broad ceremonial moon-terrace!
  daxiong.add(lowerMoon);

  // Carved White-Marble Offering Altar Table (`月台石供案`) on Daxiong Moon-Terrace
  const altar = new THREE.Group();
  altar.position.set(0, lowerH, 8.1);
  const altarTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 1.05), materials.whiteMarble);
  altarTop.position.y = 0.94;
  altar.add(altarTop);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.88, 0.84), materials.songshanLimestone);
    leg.position.set(sx * 1.22, 0.44, 0);
    altar.add(leg);
  }
  daxiong.add(altar);

  // Grand central front ceremonial stair with carved lotus `丹陛` + flanking side stairs
  const mainFrontStair = createFlushStoneStaircase(THREE, materials, {
    width: 7.2,
    height: lowerH,
    run: 3.3,
    withDanbi: true,
  });
  mainFrontStair.position.set(0, 0, 11.4);
  daxiong.add(mainFrontStair);

  const rearMoonStair = createFlushStoneStaircase(THREE, materials, {
    width: 4.6,
    height: lowerH,
    run: 2.8,
  });
  rearMoonStair.rotation.y = Math.PI;
  rearMoonStair.position.set(0, 0, -8.2);
  daxiong.add(rearMoonStair);

  // Upper Hall Sumeru Plinth (`上层殿基`, +0.95m -> total 2.40m)
  const upperH = 0.95;
  const upperPlinth = createStoneTerraceWithRailings(THREE, materials, {
    width: 23.6,
    depth: 15.0,
    height: upperH,
    railings: true,
    frontGap: 5.4,
    rearGap: 0,
  });
  upperPlinth.position.set(0, lowerH, -0.3);
  daxiong.add(upperPlinth);

  const upperStair = createFlushStoneStaircase(THREE, materials, {
    width: 5.2,
    height: upperH,
    run: 2.0,
    withDanbi: true,
  });
  upperStair.position.set(0, lowerH, 7.2);
  daxiong.add(upperStair);

  const baseY = lowerH + upperH; // 2.40m
  const dW = 20.8;
  const dD = 12.6;
  const lowerWallH = 5.45;

  // Lower Story Hall Colonnade & 3D Lattice Doors
  const hallBody = createHallBodyStructure(THREE, materials, {
    width: dW,
    depth: dD,
    height: lowerWallH,
    baysX: 5,
    baysZ: 3,
    openFrontColonnade: true,
    doorBays: 3,
  });
  hallBody.position.set(0, baseY, -0.3);
  daxiong.add(hallBody);

  // Warm Gilded Sanctuary Buddha Triad Silhouettes (`三世佛金身剪影`) subtly visible inside
  for (const bx of [-3.2, 0, 3.2]) {
    const lotusSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.38, 1.1, 10),
      materials.gildedGold
    );
    lotusSeat.position.set(bx, baseY + 0.55, -2.6);
    daxiong.add(lotusSeat);

    const statueBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.95, 2.25, 10),
      materials.gildedGold
    );
    statueBody.position.set(bx, baseY + 2.2, -2.6);
    daxiong.add(statueBody);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.08, 6, 16),
      materials.gildedGold
    );
    halo.position.set(bx, baseY + 3.15, -3.1);
    daxiong.add(halo);
  }

  // Lower Eave Dougong Band + Imperial Glazed Lower Skirt Roof (`重檐下檐`)
  const lowerDougong = createZhongyuanDougongBand(THREE, materials, {
    width: dW,
    depth: dD,
    y: baseY + lowerWallH,
    step: 1.65,
  });
  lowerDougong.position.z = -0.3;
  daxiong.add(lowerDougong);

  const lowerRoof = createZhongyuanXieshanRoof(THREE, materials, {
    width: dW + 0.6,
    depth: dD + 0.6,
    ridgeH: 2.35,
    eaveOut: 1.85,
    xieshan: true,
    doubleEaveUpper: true,
    roofMat: materials.imperialRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
    showBeasts: false,
  });
  lowerRoof.position.set(0, baseY + lowerWallH + 0.52, -0.3);
  daxiong.add(lowerRoof);

  // Upper Clerestory Story (`上层明间彩画平坐`)
  const upY = baseY + lowerWallH + 2.55; // ~10.4m
  const upW = dW - 4.0;
  const upD = dD - 3.6;
  const upH = 2.65;

  const upperCore = new THREE.Mesh(
    new THREE.BoxGeometry(upW, upH, upD),
    materials.crimsonWall
  );
  upperCore.position.set(0, upY + upH * 0.5, -0.3);
  daxiong.add(upperCore);

  // Upper Clerestory Lattice Windows
  const upperWin = new THREE.Mesh(
    new THREE.BoxGeometry(upW * 0.72, upH * 0.55, upD + 0.14),
    materials.latticeDoor
  );
  upperWin.position.set(0, upY + upH * 0.52, -0.3);
  daxiong.add(upperWin);

  const upperDougong = createZhongyuanDougongBand(THREE, materials, {
    width: upW,
    depth: upD,
    y: upY + upH,
    step: 1.55,
  });
  upperDougong.position.z = -0.3;
  daxiong.add(upperDougong);

  // Crowning Double-Eave Imperial Gold-and-Green Trimmed Xieshan Main Roof (`正脊 ~19.4m`)
  const crownRoof = createZhongyuanXieshanRoof(THREE, materials, {
    width: upW + 0.6,
    depth: upD + 0.6,
    ridgeH: 5.55,
    eaveOut: 2.05,
    xieshan: true,
    roofMat: materials.imperialRoof,
    ridgeMat: materials.imperialYellowGlaze,
    trimMat: materials.emeraldGlaze,
    showBeasts: true,
  });
  crownRoof.position.set(0, upY + upH + 0.52, -0.3);
  daxiong.add(crownRoof);

  // Monumental `「大雄宝殿」` Gold-Leaf Plaque under upper eave
  const dPlaque = createShaolinPlaque(THREE, materials, {
    plaqueMat: materials.plaqueDaxiong,
    width: 3.4,
    height: 1.32,
  });
  dPlaque.position.set(0, upY + upH - 0.12, -0.3 + upD * 0.5 + 0.62);
  dPlaque.rotation.x = 0.16;
  daxiong.add(dPlaque);

  g.add(daxiong);

  // ── 2. ELEVATED SUTRA PAVILION / DHARMA HALL (`藏经阁`, (0, 1.8, -44.5)) ──
  const sutra = new THREE.Group();
  sutra.position.set(0, 1.8, -44.5);

  const sTerraceH = 1.25;
  sutra.add(
    createStoneTerraceWithRailings(THREE, materials, {
      width: 21.8,
      depth: 12.6,
      height: sTerraceH,
      railings: true,
      frontGap: 4.8,
      rearGap: 0,
    })
  );

  const sStair = createFlushStoneStaircase(THREE, materials, {
    width: 4.6,
    height: sTerraceH,
    run: 2.5,
    withDanbi: true,
  });
  sStair.position.set(0, 0, 6.3);
  sutra.add(sStair);

  const sW = 18.4;
  const sD = 9.8;
  const sH1 = 4.35;
  const sBody1 = createHallBodyStructure(THREE, materials, {
    width: sW,
    depth: sD,
    height: sH1,
    baysX: 5,
    baysZ: 3,
    openFrontColonnade: true,
    doorBays: 3,
  });
  sBody1.position.y = sTerraceH;
  sutra.add(sBody1);

  const sRoof1 = createZhongyuanXieshanRoof(THREE, materials, {
    width: sW + 0.4,
    depth: sD + 0.4,
    ridgeH: 1.85,
    eaveOut: 1.55,
    xieshan: true,
    doubleEaveUpper: true,
    roofMat: materials.greenTrimRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
    showBeasts: false,
  });
  sRoof1.position.y = sTerraceH + sH1;
  sutra.add(sRoof1);

  // Upper 2nd-Story Sutra Library Pavilion
  const sY2 = sTerraceH + sH1 + 1.95;
  const sW2 = sW - 3.0;
  const sD2 = sD - 2.4;
  const sH2 = 3.25;
  const sBody2 = createHallBodyStructure(THREE, materials, {
    width: sW2,
    depth: sD2,
    height: sH2,
    baysX: 5,
    baysZ: 3,
    openFrontColonnade: true,
    doorBays: 3,
  });
  sBody2.position.y = sY2;
  sutra.add(sBody2);

  sutra.add(
    createZhongyuanDougongBand(THREE, materials, {
      width: sW2,
      depth: sD2,
      y: sY2 + sH2,
      step: 1.6,
    })
  );

  const sRoof2 = createZhongyuanXieshanRoof(THREE, materials, {
    width: sW2 + 0.5,
    depth: sD2 + 0.5,
    ridgeH: 3.95,
    eaveOut: 1.65,
    xieshan: true,
    roofMat: materials.greenTrimRoof,
    ridgeMat: materials.emeraldGlaze,
    trimMat: materials.emeraldGlaze,
    showBeasts: true,
  });
  sRoof2.position.y = sY2 + sH2 + 0.52;
  sutra.add(sRoof2);

  const sPlaque = createShaolinPlaque(THREE, materials, {
    plaqueMat: materials.plaqueSutra,
    width: 2.75,
    height: 1.15,
  });
  sPlaque.position.set(0, sY2 + sH2 - 0.30, sD2 * 0.5 + 0.52);
  sPlaque.rotation.x = 0.14;
  sutra.add(sPlaque);

  g.add(sutra);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 6: SHAOLIN PAGODA FOREST (`少林塔林 · 20座唐宋金元明清高僧古塔`)
// ============================================================================
export function buildStage6PagodaForest(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage6_pagoda_forest';

  // Flagstone pilgrimage path connecting monastery west gate (-25, 0, 26) up into the Pagoda Forest plateau
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const px = -24.5 - t * 23.0;
    const pz = 26.2 + Math.sin(t * Math.PI * 1.4) * 2.8;
    const py = shaolinHeightAt(px, pz);
    const paver = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.16, 2.35),
      materials.courtyardPaving
    );
    paver.position.set(px, py + 0.04, pz);
    paver.rotation.y = Math.cos(t * Math.PI * 1.4) * 0.22;
    g.add(paver);
  }

  // Low weathered stone sanctuary border wall along southern edge of Pagoda Forest
  const lowWall = new THREE.Mesh(
    new THREE.BoxGeometry(25.5, 1.05, 0.55),
    materials.songshanLimestone
  );
  lowWall.position.set(-37.2, 1.4 + 0.45, 41.2);
  g.add(lowWall);

  // Monumental `「少林塔林」` Carved Stone Sanctuary Gate-Stele welcoming visitors from west path
  const talinSign = new THREE.Group();
  const tsX = -26.8;
  const tsZ = 29.0;
  talinSign.position.set(tsX, shaolinHeightAt(tsX, tsZ) - 0.04, tsZ);
  talinSign.rotation.y = Math.PI * 0.44;
  const tsBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.48, 0.96), materials.songshanLimestone);
  tsBase.position.y = 0.24;
  talinSign.add(tsBase);
  const tsSlab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.45, 0.36), [
    materials.songshanLimestone,
    materials.songshanLimestone,
    materials.songshanLimestone,
    materials.songshanLimestone,
    materials.plaqueTalin || materials.steleStone,
    materials.plaqueTalin || materials.steleStone,
  ]);
  tsSlab.position.y = 1.20;
  talinSign.add(tsSlab);
  const tsCap = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.24, 0.62), materials.whiteMarble);
  tsCap.position.y = 2.02;
  talinSign.add(tsCap);
  g.add(talinSign);

  // Stone Offering Altars (`塔前石供桌`) in front of the two tallest Abbot Stupas
  for (const [ax, az] of [
    [-34.5, 27.1],
    [-39.6, 26.9],
  ]) {
    const aY = shaolinHeightAt(ax, az);
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.68), materials.whiteMarble);
    tbl.position.set(ax, aY + 0.68, az);
    g.add(tbl);
    for (const sx of [-0.48, 0.48]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.52), materials.songshanLimestone);
      leg.position.set(ax + sx, aY + 0.34, az);
      g.add(leg);
    }
  }

  // Mossy Songshan Hillside Boulders (`塔林山石`) framing the sanctuary clearing
  const pfBoulders = [
    [-25.4, 38.2, 0.92, 1.4],
    [-47.8, 39.2, 1.18, 2.9],
    [-50.2, 31.8, 1.32, 4.1],
    [-49.5, 18.6, 1.24, 5.5],
    [-38.5, 13.0, 1.12, 6.8],
    [-28.2, 14.0, 0.96, 8.2],
  ];
  for (const [bx, bz, sc, sd] of pfBoulders) {
    const rock = createSongshanBoulder(THREE, materials, { scale: sc, seed: sd });
    rock.position.set(bx, shaolinHeightAt(bx, bz) + sc * 0.14, bz);
    rock.rotation.y = sd;
    g.add(rock);
  }

  // 20 Curated Historic Monk Stupa Pagodas (`唐法玩塔 · 宋金六角密檐 · 元覆钵瓶塔 · 明清八角密檐`)
  const stupaSpecs = [
    // Prominent front & hero Tang/Yuan/Song master stupas
    { x: -30.0, z: 35.5, style: 'tang_square', tiers: 1, scale: 1.08, brick: 'warm', rot: 0.06 },
    { x: -35.8, z: 36.2, style: 'song_hex_mieyan', tiers: 7, scale: 1.18, brick: 'warm', rot: 0.22 },
    { x: -41.5, z: 35.8, style: 'yuan_stupa_bottle', tiers: 1, scale: 1.14, brick: 'grey', rot: -0.05 },
    { x: -46.8, z: 34.4, style: 'ming_oct_mieyan', tiers: 5, scale: 1.02, brick: 'grey', rot: 0.18 },

    // Mid-south cluster flanking pilgrimage lane
    { x: -28.4, z: 30.8, style: 'song_hex_mieyan', tiers: 5, scale: 0.96, brick: 'warm', rot: -0.14 },
    { x: -33.2, z: 31.2, style: 'ming_oct_mieyan', tiers: 7, scale: 1.24, brick: 'grey', rot: 0.08 },
    { x: -38.8, z: 31.6, style: 'tang_square', tiers: 1, scale: 0.94, brick: 'warm', rot: -0.08 },
    { x: -44.2, z: 30.5, style: 'song_hex_mieyan', tiers: 5, scale: 1.06, brick: 'warm', rot: 0.30 },

    // Central grand abbot stupas (tallest focal cluster of the Pagoda Forest!)
    { x: -29.2, z: 24.4, style: 'ming_oct_mieyan', tiers: 5, scale: 1.00, brick: 'grey', rot: 0.12 },
    { x: -34.5, z: 25.0, style: 'yuan_stupa_bottle', tiers: 1, scale: 1.22, brick: 'warm', rot: 0.04 },
    { x: -39.6, z: 24.8, style: 'ming_oct_mieyan', tiers: 7, scale: 1.28, brick: 'warm', rot: -0.10 },
    { x: -45.4, z: 25.2, style: 'song_hex_mieyan', tiers: 5, scale: 0.98, brick: 'grey', rot: 0.25 },

    // North-mid ridge cluster
    { x: -28.6, z: 19.8, style: 'song_hex_mieyan', tiers: 3, scale: 0.88, brick: 'warm', rot: -0.20 },
    { x: -33.4, z: 19.6, style: 'tang_square', tiers: 1, scale: 1.02, brick: 'warm', rot: 0.05 },
    { x: -38.2, z: 20.2, style: 'song_hex_mieyan', tiers: 7, scale: 1.15, brick: 'grey', rot: 0.16 },
    { x: -43.4, z: 19.5, style: 'ming_oct_mieyan', tiers: 5, scale: 1.04, brick: 'warm', rot: -0.18 },

    // Northern mountain-edge older stupas
    { x: -31.0, z: 15.8, style: 'ming_oct_mieyan', tiers: 5, scale: 0.92, brick: 'grey', rot: 0.28 },
    { x: -36.2, z: 15.6, style: 'yuan_stupa_bottle', tiers: 1, scale: 1.05, brick: 'warm', rot: -0.06 },
    { x: -41.5, z: 15.8, style: 'tang_square', tiers: 1, scale: 0.96, brick: 'warm', rot: 0.10 },
    { x: -47.2, z: 21.8, style: 'song_hex_mieyan', tiers: 5, scale: 0.94, brick: 'warm', rot: -0.22 },
  ];

  for (const sp of stupaSpecs) {
    const stupa = createMonkStupaPagoda(THREE, materials, {
      style: sp.style,
      tiers: sp.tiers,
      scale: sp.scale,
      brickVariant: sp.brick,
    });
    const groundY = shaolinHeightAt(sp.x, sp.z);
    // Embed plinth slightly (-0.08m) into hillside so zero edge gaps ever show!
    stupa.position.set(sp.x, groundY - 0.08, sp.z);
    stupa.rotation.y = sp.rot;
    g.add(stupa);
  }

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 7: GOLDEN AUTUMN GINKGOS, SONGSHAN CYPRESSES, CENSERS, LANTERNS & LEAVES
// ============================================================================
export function buildStage7LivingShaolin(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage7_living_shaolin';

  const swayTargets = [];
  const lanternPivots = [];
  const incenseWisps = [];

  // 1. Towering 1500-Year Golden Autumn Ancient Ginkgo Trees (`少林千年古银杏`, ZERO Spheres!)
  const ginkgoSpots = [
    { x: -11.5, z: 27.6, scale: 1.18, seed: 1.2, curb: true },
    { x: 11.5, z: 27.6, scale: 1.14, seed: 2.7, curb: true },
    { x: -13.2, z: -5.8, scale: 1.26, seed: 4.1, curb: true }, // Iconic giant ginkgo before Daxiong Hall!
    { x: 13.2, z: -5.8, scale: 1.22, seed: 5.5, curb: true },
    { x: -15.6, z: -38.8, scale: 1.08, seed: 7.3, curb: false },
    { x: 15.6, z: -38.8, scale: 1.06, seed: 8.9, curb: false },
    { x: -24.5, z: 39.5, scale: 1.12, seed: 10.4, curb: false }, // Golden autumn frame near Pagoda Forest
  ];

  for (const sp of ginkgoSpots) {
    const gy = shaolinHeightAt(sp.x, sp.z);
    if (sp.curb) {
      const curb = createSharedStoneTreeCurb(THREE, materials, {
        radius: 1.65,
        height: 0.36,
        sides: 8,
        stoneMat: materials.songshanLimestone,
        earthMat: materials.songshanMeadow,
      });
      curb.position.set(sp.x, gy, sp.z);
      g.add(curb);
    }
    const tree = createGoldenGinkgoTree(THREE, materials, {
      scale: sp.scale,
      seed: sp.seed,
    });
    tree.group.position.set(sp.x, gy + (sp.curb ? 0.28 : -0.05), sp.z);
    g.add(tree.group);
    swayTargets.push(...tree.swayTargets);

    // Golden Fallen Ginkgo Leaf Ground Carpet (`树下满地落金杏叶`) surrounding each ancient ginkgo!
    if (materials.fallenGinkgoCarpet) {
      const carpetRadius = 4.6 * sp.scale;
      const carpet = new THREE.Mesh(
        new THREE.PlaneGeometry(carpetRadius * 2, carpetRadius * 2),
        materials.fallenGinkgoCarpet
      );
      carpet.rotation.x = -Math.PI * 0.5;
      carpet.rotation.z = sp.seed * 1.1;
      carpet.position.set(sp.x, gy + 0.055, sp.z);
      carpet.receiveShadow = true;
      g.add(carpet);
    }
  }

  // 2. Ancient Songshan Temple Cypresses (`嵩山千年古柏`, ZERO Spheres!)
  const cypressSpots = [
    // Flanking Shanmen & Stele Corridor
    { x: -9.8, z: 12.6, scale: 1.08, seed: 1.5, sacred: true },
    { x: 9.8, z: 12.6, scale: 1.06, seed: 3.1, sacred: true },
    { x: -19.5, z: 26.8, scale: 1.02, seed: 4.4, sacred: false },
    { x: 19.5, z: 26.8, scale: 1.04, seed: 5.9, sacred: false },
    // Flanking Pagoda Forest sanctuary (`塔林苍柏`)
    { x: -26.5, z: 39.0, scale: 1.12, seed: 6.2, sacred: true },
    { x: -32.2, z: 39.6, scale: 0.98, seed: 7.4, sacred: false },
    { x: -49.5, z: 37.8, scale: 1.16, seed: 8.8, sacred: true },
    { x: -50.8, z: 27.5, scale: 1.22, seed: 9.5, sacred: false },
    { x: -49.2, z: 15.8, scale: 1.18, seed: 11.1, sacred: true },
    { x: -36.5, z: 11.4, scale: 1.15, seed: 12.3, sacred: false },
    { x: -27.2, z: 12.5, scale: 1.08, seed: 13.7, sacred: false },
    // Mountain foothills behind Sutra Pavilion & East slope
    { x: -22.0, z: -59.0, scale: 1.28, seed: 14.2, sacred: false },
    { x: -8.0, z: -61.5, scale: 1.32, seed: 15.6, sacred: false },
    { x: 9.5, z: -60.5, scale: 1.26, seed: 16.9, sacred: false },
    { x: 23.0, z: -58.5, scale: 1.24, seed: 18.1, sacred: false },
    { x: 32.0, z: 22.0, scale: 1.18, seed: 19.4, sacred: false },
    { x: 34.0, z: -4.0, scale: 1.22, seed: 20.8, sacred: false },
    { x: 33.0, z: -28.0, scale: 1.25, seed: 22.1, sacred: false },
  ];

  for (const cp of cypressSpots) {
    const gy = shaolinHeightAt(cp.x, cp.z);
    const tree = createSharedAncientCypress(THREE, materials, {
      scale: cp.scale,
      seed: cp.seed,
      sacredTwisted: cp.sacred,
    });
    tree.group.position.set(cp.x, gy - 0.08, cp.z);
    g.add(tree.group);
    swayTargets.push(...tree.swayTargets);
  }

  // 3. Shaoxi Riverbank Broadleaf Groves (`少溪岸边乔木`, ZERO Spheres!)
  const broadleafSpots = [
    { x: -16.0, z: 54.5, scale: 1.08, seed: 2.1 },
    { x: -28.0, z: 53.0, scale: 1.16, seed: 3.8 },
    { x: 15.5, z: 54.8, scale: 1.10, seed: 5.2 },
    { x: 28.5, z: 52.5, scale: 1.18, seed: 6.7 },
    { x: 22.0, z: 39.2, scale: 1.02, seed: 8.3 },
    { x: -34.0, z: 4.5, scale: 1.14, seed: 9.9 },
  ];

  for (const bp of broadleafSpots) {
    const gy = shaolinHeightAt(bp.x, bp.z);
    const tree = createSharedBroadleafTree(THREE, materials, {
      scale: bp.scale,
      seed: bp.seed,
    });
    tree.group.position.set(bp.x, gy - 0.08, bp.z);
    g.add(tree.group);
    swayTargets.push(...tree.swayTargets);
  }

  // 4. Bronze Temple Incense Censers (`大雄宝殿月台与天王殿前铜鼎香炉`) + Rising Incense Wisps
  const censerSpots = [
    { x: 0, y: 1.45, z: -10.8, scale: 1.18 }, // Daxiong Hall moon-terrace hero bronze tripod!
    { x: 0, y: 0.0, z: 12.2, scale: 0.96 }, // Tianwang Hall courtyard censer
  ];

  for (const cs of censerSpots) {
    const censer = createBronzeCenser(THREE, materials, { scale: cs.scale });
    censer.position.set(cs.x, cs.y, cs.z);
    g.add(censer);

    // 4 softly billowing rising incense mist puffs above each censer
    for (let w = 0; w < 4; w++) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.28 + w * 0.06, 1),
        materials.incenseMist
      );
      puff.position.set(cs.x, cs.y + 2.4 * cs.scale + w * 0.65, cs.z);
      g.add(puff);
      incenseWisps.push({
        mesh: puff,
        baseX: cs.x,
        baseY: cs.y + 2.35 * cs.scale,
        baseZ: cs.z,
        phase: w * 1.55 + cs.z * 0.1,
      });
    }
  }

  // 5. Swaying Crimson Temple Lanterns (`山门、天王殿、大雄宝殿檐下宫灯`)
  const lanternSpots = [
    // Shanmen Gate
    [-2.4, 5.1, 35.5],
    [2.4, 5.1, 35.5],
    // Tianwang Hall
    [-5.2, 5.4, 9.8],
    [5.2, 5.4, 9.8],
    // Daxiong Hall
    [-6.6, 7.5, -13.6],
    [-2.4, 7.5, -13.6],
    [2.4, 7.5, -13.6],
    [6.6, 7.5, -13.6],
  ];
  lanternSpots.forEach(([lx, ly, lz], idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    pivot.add(createTempleLantern(THREE, materials, { scale: 0.96 }));
    g.add(pivot);
    lanternPivots.push({ node: pivot, phase: idx * 0.9 });
  });

  // 5b. Carved Hexagonal Stone Courtyard Lanterns (`禅院青石六角石灯笼`) lining key axes & Pagoda Forest path
  const stoneLanternSpots = [
    [-4.2, 41.6],
    [4.2, 41.6],
    [-4.4, 27.6],
    [4.4, 27.6],
    [-4.8, -6.2],
    [4.8, -6.2],
    [-12.2, -10.8],
    [12.2, -10.8],
    [-27.8, 25.4],
    [-33.6, 28.0],
  ];
  for (const [sx, sz] of stoneLanternSpots) {
    const sl = createStoneTempleLantern(THREE, materials, { scale: 0.95 });
    sl.position.set(sx, shaolinHeightAt(sx, sz), sz);
    g.add(sl);
  }

  // 6. Gently Drifting Golden Autumn Ginkgo Leaves (`禅院飘落金杏叶`, InstancedMesh!)
  const leafCount = 140;
  const leafGeo = new THREE.PlaneGeometry(0.18, 0.16);
  const leafIM = new THREE.InstancedMesh(leafGeo, materials.ginkgoLeafParticle, leafCount);
  leafIM.castShadow = false;
  leafIM.receiveShadow = false;
  const leafData = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < leafCount; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425) * 43758.5453;
    const r3 = s3 - Math.floor(s3);

    // Concentrate around the Stele Corridor, Daxiong Courtyard, and western Pagoda Forest
    const inPagoda = i >= 100;
    const bx = inPagoda ? -46 + r1 * 22 : -18 + r1 * 36;
    const bz = inPagoda ? 18 + r2 * 22 : -36 + r2 * 70;
    const by = 0.8 + r3 * 12.5;
    leafData.push({
      bx,
      by,
      bz,
      speedY: 0.35 + (i % 5) * 0.08,
      drift: 0.6 + (i % 4) * 0.25,
      phase: i * 0.73,
    });

    dummy.position.set(bx, by, bz);
    dummy.rotation.set(r1 * 3, r2 * 3, r3 * 3);
    dummy.scale.setScalar(0.85 + (i % 3) * 0.18);
    dummy.updateMatrix();
    leafIM.setMatrixAt(i, dummy.matrix);
  }
  leafIM.instanceMatrix.needsUpdate = true;
  leafIM.computeBoundingSphere();
  g.add(leafIM);

  return {
    group: g,
    swayTargets,
    lanternPivots,
    incenseWisps,
    ginkgoLeaves: { mesh: leafIM, items: leafData },
  };
}
