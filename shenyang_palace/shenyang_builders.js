/**
 * Shenyang Imperial Palace (`辽宁沈阳 · 沈阳故宫大政殿与十王亭 · 关东流派`)
 * 7-Stage Progressive Architectural Ensemble Builders (v2 High-Craft Overhaul)
 *
 * Upgraded Architectural & Environmental Realism:
 *   - Textured Liaodong Imperial Grounds + Smooth Rolling Distant Mountain Horizon Ring (zero low-poly cones!)
 *   - Sloped `黄琉璃瓦绿剪边人字坡墙帽` Palace Walls + Connecting Middle-Route Ceremonial Gate
 *   - Phoenix Tower (`凤凰楼`) seated in a Paved Middle-Route Imperial Courtyard with Flanking Qing Side Halls
 *   - Flush-Anchored Solid Masonry Stair Ramp (`抱墙砖石登道`), Semicircular Stone-Voussoir Archway (`圆拱券门`),
 *     3D Wrap-Around Veranda Balustrades (`平座雕花栏杆`), 3D Mullioned Frames & True Xieshan Gable (`歇山顶`)
 *   - Zero-Sphere Shared Botanical Library (`../shared_assets/botanical_kit.js`) + Falling Shengjing Snow
 */

import {
  setShadowFlags,
  emitInstanced,
  getOctagonCorners,
  createOctagonalSumeruTerrace,
  createImperialDragonStaircase,
  createGoldDragonColumn,
  createOctagonalDougongRing,
  createRectDougongBand,
  createOctagonalGlazedRoof,
  createSquarePyramidalPavilionRoof,
  createSweptHipRoof,
  createCarvedDragonPlaque,
  createEightBannerStandard,
  createGildedFireVat,
  createBronzeLion,
  createBronzeCenser,
  createPalaceLantern,
  createPitchedPalaceWallSegment,
  createVaultedBrickArchway,
  createVerandaBalustrade,
} from './shenyang_craft.js';

import {
  createSharedAncientCypress,
  createSharedBlossomTree,
  createSharedBroadleafTree,
  createSharedStoneTreeCurb,
} from '../shared_assets/botanical_kit.js';

export const DAZHENG_CENTER_Z = -12.0;
export const DAZHENG_TERRACE_H = 1.85;
export const PHOENIX_POS = { x: -16.0, z: -38.0 };

export function shenyangHeightAt(x, z) {
  const dx = x;
  const dz = z - DAZHENG_CENTER_Z;
  if (Math.hypot(dx, dz) < 12.2) return DAZHENG_TERRACE_H;
  if (Math.abs(x - PHOENIX_POS.x) < 9.5 && Math.abs(z - PHOENIX_POS.z) < 7.8) return 8.6;
  return 0.0;
}

/**
 * Smooth Rolling Distant Liaodong Mountain Horizon Ring (replaces blocky cones!)
 */
function buildDistantHorizonRidge(THREE, materials) {
  const segR = 84;
  const segT = 8;
  const rInner = 165;
  const rOuter = 360;
  const verts = [];
  const indices = [];

  for (let j = 0; j <= segT; j++) {
    const t = j / segT;
    const rad = rInner + (rOuter - rInner) * t;
    const ridgeBell = Math.sin(t * Math.PI);
    for (let i = 0; i <= segR; i++) {
      const a = (i / segR) * Math.PI * 2;
      const x = Math.cos(a) * rad;
      const z = Math.sin(a) * rad;
      // Gentle multi-harmonic Liaodong rolling hills — taller to the North/East, calm to the South
      const northBias = 0.55 + 0.45 * Math.max(0, -Math.sin(a));
      const h =
        (11.0 +
          Math.sin(a * 3.0 + 0.8) * 5.2 +
          Math.cos(a * 5.0 - 1.1) * 3.8 +
          Math.sin(a * 9.0 + 2.3) * 1.9 +
          Math.cos(a * 14.0 + t * 2.5) * 0.9) *
        ridgeBell *
        northBias;
      verts.push(x, h - 0.8, z);
    }
  }
  const stride = segR + 1;
  for (let j = 0; j < segT; j++) {
    for (let i = 0; i < segR; i++) {
      const a = j * stride + i;
      const b = (j + 1) * stride + i;
      const c = (j + 1) * stride + (i + 1);
      const d = j * stride + (i + 1);
      indices.push(a, d, b, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.distantHill);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

// ============================================================================
// STAGE 1: SHENGJING COURTYARDS, PITCHED PALACE WALLS & GLAZED DRAGON SCREEN
// ============================================================================
export function buildStage1Grounds(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_1_shengjing_grounds';

  // 1. Textured Liaodong Imperial Surround (`辽东关外沃野`)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), materials.earthMeadow);
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.y = -0.14;
  ground.receiveShadow = true;
  g.add(ground);

  // Smooth Rolling Distant Mountain Horizon Ring (zero low-poly pyramids!)
  g.add(buildDistantHorizonRidge(THREE, materials));

  // 2. Main East-Route Imperial Courtyard Stone Paving (`大政殿广场青石铺墁`)
  const court = new THREE.Mesh(new THREE.BoxGeometry(62, 0.24, 92), materials.courtyardPaving);
  court.position.set(0, -0.12, 17.5);
  court.receiveShadow = true;
  g.add(court);

  // Paved Middle-Route Courtyard Apron surrounding Phoenix Tower (`中路凤凰楼青砖宫院`)
  const midCourt = new THREE.Mesh(new THREE.BoxGeometry(82, 0.24, 52), materials.courtyardPaving);
  midCourt.position.set(-14.0, -0.12, -52.0);
  midCourt.receiveShadow = true;
  g.add(midCourt);

  // Outer Imperial Avenue Stone Apron (`盛京皇城外街青砖道`) wrapping the perimeter walls
  const outerApron = new THREE.Mesh(new THREE.BoxGeometry(118, 0.12, 168), materials.qiluLimestone);
  outerApron.position.set(-4.0, -0.17, 2.0);
  outerApron.receiveShadow = true;
  g.add(outerApron);

  // Central Elevated Warm-Stone Imperial Processional Way (`御道`)
  const royalPath = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.14, 72), materials.royalPathPaving);
  royalPath.position.set(0, 0.01, 25.0);
  royalPath.receiveShadow = true;
  g.add(royalPath);

  for (const sx of [-4.0, 4.0]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 72), materials.whiteMarble);
    curb.position.set(sx, 0.04, 25.0);
    g.add(curb);
  }

  // Secondary Royal Stone Walkways connecting East & Middle Palace Routes
  const sideWalk = new THREE.Mesh(new THREE.BoxGeometry(52, 0.10, 4.4), materials.royalPathPaving);
  sideWalk.position.set(0, 0.0, 4.6);
  g.add(sideWalk);

  const phoenixWalk = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.10, 30), materials.royalPathPaving);
  phoenixWalk.position.set(-16.0, 0.0, -40.0);
  g.add(phoenixWalk);

  // 3. Authentic Sloped `黄琉璃瓦绿剪边人字坡墙帽` Red Palace Walls!
  const addWall = (x, z, len, rotY = 0, wallH = 4.2) => {
    const w = createPitchedPalaceWallSegment(THREE, materials, { length: len, wallH });
    w.position.set(x, 0, z);
    w.rotation.y = rotY;
    g.add(w);
  };

  // North partition wall between Dazheng Courtyard & Phoenix Tower Middle-Route Courtyard
  // (with an arched ceremonial connecting gate opening at x = -8.5!)
  addWall(13.5, -27.5, 35.4, 0);
  addWall(-21.8, -27.5, 19.0, 0);

  // Connecting Ceremonial Gatehouse (`中东路红墙随墙门`) at (-8.2, 0, -27.5)
  const gateG = new THREE.Group();
  gateG.position.set(-8.2, 0, -27.5);
  const gateArch = createVaultedBrickArchway(THREE, materials, { width: 2.6, wallH: 4.1, depth: 1.3 });
  gateG.add(gateArch);
  const gateRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 5.6,
    eaveD: 3.1,
    ridgeW: 3.4,
    ridgeD: 0.0,
    height: 1.35,
    sag: 0.20,
    cornerLift: 0.34,
    roofMat: materials.yellowGreenRoof,
    withEaveTrim: true,
    withBeasts: false,
  });
  gateRoof.position.y = 4.25;
  gateG.add(gateRoof);
  g.add(gateG);

  // East & West East-Route Enclosure Walls
  addWall(31.2, 17.5, 90.0, Math.PI * 0.5);
  addWall(-31.2, 17.5, 90.0, Math.PI * 0.5);
  // South Enclosure Walls
  addWall(21.5, 62.5, 19.6, 0);
  addWall(-21.5, 62.5, 19.6, 0);

  // Middle-Route Outer Enclosure Walls framing Phoenix Tower's Imperial Courtyard (`中路宫墙`)
  addWall(-14.0, -76.5, 82.0, 0, 4.4);
  addWall(-54.8, -52.0, 49.0, Math.PI * 0.5, 4.4);
  addWall(26.8, -52.0, 49.0, Math.PI * 0.5, 4.4);
  addWall(-43.0, -27.5, 24.0, 0, 4.2);

  // Corner Brick & Crimson Pier Towers (`宫墙转角墩台`)
  for (const [cx, cz] of [
    [31.2, -27.5],
    [-31.2, -27.5],
    [31.2, 62.5],
    [-31.2, 62.5],
    [-54.8, -27.5],
    [-54.8, -76.5],
    [26.8, -76.5],
  ]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.55, 4.65, 1.55), materials.crimsonWall);
    pier.position.set(cx, 2.325, cz);
    g.add(pier);
    const pierCap = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.24, 1.85), materials.emeraldGlazeTrim);
    pierCap.position.set(cx, 4.72, cz);
    g.add(pierCap);
  }

  // 4. South Glazed Dragon Screen Wall (`黄绿琉璃盘龙照壁`) at z = +66.5
  const screenG = new THREE.Group();
  screenG.position.set(0, 0, 66.5);
  g.add(screenG);

  const scBase = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.95, 1.85), materials.whiteMarble);
  scBase.position.y = 0.475;
  screenG.add(scBase);

  const scCore = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.1, 1.15), materials.crimsonWall);
  scCore.position.y = 0.95 + 2.05;
  screenG.add(scCore);

  for (const sz of [0.60, -0.60]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 3.45), materials.glazedDragonScreen);
    panel.position.set(0, 3.0, sz);
    if (sz < 0) panel.rotation.y = Math.PI;
    screenG.add(panel);
  }

  const scRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 13.4,
    eaveD: 2.8,
    ridgeW: 11.2,
    ridgeD: 0.0,
    height: 1.35,
    sag: 0.20,
    cornerLift: 0.34,
    roofMat: materials.yellowGreenRoof,
    withEaveTrim: true,
    withBeasts: true,
  });
  scRoof.position.y = 5.05;
  screenG.add(scRoof);

  return setShadowFlags(g, { cast: true, receive: true });
}

// ============================================================================
// STAGE 2: DAZHENG HALL OCTAGONAL WHITE MARBLE SUMERU TERRACE & DRAGON STAIR
// ============================================================================
export function buildStage2OctagonalTerrace(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_2_octagonal_terrace';

  const terrace = createOctagonalSumeruTerrace(THREE, materials, {
    radius: 12.6,
    height: DAZHENG_TERRACE_H,
    balustrade: true,
    chishouSpouts: true,
    southStairGapWidth: 4.6,
  });
  terrace.position.set(0, 0, DAZHENG_CENTER_Z);
  g.add(terrace);

  const stair = createImperialDragonStaircase(THREE, materials, {
    width: 4.6,
    rise: DAZHENG_TERRACE_H,
    run: 3.6,
    steps: 10,
    withDragonRamp: true,
    rampWidth: 1.85,
  });
  stair.position.set(0, 0, DAZHENG_CENTER_Z + 12.6 * Math.cos(Math.PI / 8) - 0.08);
  g.add(stair);

  for (const [ang, sx, sz] of [
    [Math.PI * 0.5, 11.56, DAZHENG_CENTER_Z],
    [-Math.PI * 0.5, -11.56, DAZHENG_CENTER_Z],
  ]) {
    const sideStair = createImperialDragonStaircase(THREE, materials, {
      width: 2.5,
      rise: DAZHENG_TERRACE_H,
      run: 3.1,
      steps: 9,
      withDragonRamp: false,
    });
    sideStair.position.set(sx, 0, sz);
    sideStair.rotation.y = ang;
    g.add(sideStair);
  }

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 3: DAZHENG OCTAGONAL HALL BODY, TWIN GOLD DRAGON COLUMNS & THRONE
// ============================================================================
export function buildStage3DazhengBody(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_3_dazheng_hall_body';
  g.position.set(0, DAZHENG_TERRACE_H, DAZHENG_CENTER_Z);

  const colH = 5.65;
  const colR = 0.30;
  const outerCorners = getOctagonCorners(9.95);

  const colGeo = new THREE.CylinderGeometry(colR * 0.94, colR, colH - 0.44, 14);
  const plinthGeo = new THREE.CylinderGeometry(colR * 1.32, colR * 1.48, 0.44, 12);
  const colMats = [];
  const plinthMats = [];
  const dummy = new THREE.Object3D();

  const pushStdColumn = (x, z) => {
    dummy.position.set(x, 0.22, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    plinthMats.push(dummy.matrix.clone());

    dummy.position.set(x, 0.44 + (colH - 0.44) * 0.5, z);
    dummy.updateMatrix();
    colMats.push(dummy.matrix.clone());
  };

  for (let i = 0; i < 8; i++) {
    const p0 = outerCorners[i];
    const p1 = outerCorners[(i + 1) % 8];
    pushStdColumn(p0.x, p0.z);

    const isSouth = p0.z > 0 && p1.z > 0 && Math.abs(p0.z - p1.z) < 0.05;
    if (isSouth) {
      for (const [tFrac, coilDir] of [
        [0.28, -1],
        [0.72, 1],
      ]) {
        const dx = p0.x + (p1.x - p0.x) * tFrac;
        const dz = p0.z + (p1.z - p0.z) * tFrac;
        const dragonCol = createGoldDragonColumn(THREE, materials, {
          height: colH,
          radius: 0.34,
          coilDir,
        });
        dragonCol.position.set(dx, 0, dz);
        g.add(dragonCol);
      }
    } else {
      for (const tFrac of [0.32, 0.68]) {
        pushStdColumn(p0.x + (p1.x - p0.x) * tFrac, p0.z + (p1.z - p0.z) * tFrac);
      }
    }
  }
  emitInstanced(THREE, g, colGeo, materials.crimsonTimber, colMats);
  emitInstanced(THREE, g, plinthGeo, materials.whiteMarble, plinthMats);

  // Carved gilded `雀替` spandrel brackets spanning South entrance bay
  const southApothem = 9.95 * Math.cos(Math.PI / 8);
  for (const sx of [-1.42, 1.42]) {
    const queti = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.24), materials.gildedGold);
    queti.position.set(sx, colH - 0.32, southApothem);
    g.add(queti);
  }

  // Inner Octagonal Hall Enclosure & 3D Framed `三交六椀` Lattice Doors
  const wallR = 8.10;
  const wallH = 5.50;
  const wallCorners = getOctagonCorners(wallR);

  for (let i = 0; i < 8; i++) {
    const p0 = wallCorners[i];
    const p1 = wallCorners[(i + 1) % 8];
    const edgeLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    const mx = (p0.x + p1.x) * 0.5;
    const mz = (p0.z + p1.z) * 0.5;
    const yaw = Math.atan2(mx, mz);
    const isSouth = p0.z > 0 && p1.z > 0 && Math.abs(p0.z - p1.z) < 0.05;

    const facetGrp = new THREE.Group();
    facetGrp.position.set(mx, 0, mz);
    facetGrp.rotation.y = yaw;
    g.add(facetGrp);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(edgeLen + 0.12, 0.68, 0.42), materials.crimsonTimber);
    lintel.position.y = wallH - 0.34;
    facetGrp.add(lintel);

    if (isSouth) {
      const sideW = (edgeLen - 2.6) * 0.5;
      for (const sx of [-1, 1]) {
        const sidePanel = new THREE.Mesh(
          new THREE.BoxGeometry(sideW, wallH - 0.68, 0.28),
          materials.latticeDoor
        );
        sidePanel.position.set(sx * (1.3 + sideW * 0.5), (wallH - 0.68) * 0.5, 0);
        facetGrp.add(sidePanel);

        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.22, wallH - 0.85, 0.14), materials.latticeDoor);
        leaf.position.set(sx * 1.42, (wallH - 0.85) * 0.5 + 0.05, -0.54);
        leaf.rotation.y = sx * -1.02;
        facetGrp.add(leaf);
      }
    } else {
      const dado = new THREE.Mesh(new THREE.BoxGeometry(edgeLen, 1.05, 0.36), materials.crimsonWall);
      dado.position.y = 0.525;
      facetGrp.add(dado);

      const lattice = new THREE.Mesh(
        new THREE.BoxGeometry(edgeLen - 0.18, wallH - 1.72, 0.24),
        materials.latticeDoor
      );
      lattice.position.y = 1.05 + (wallH - 1.72) * 0.5;
      facetGrp.add(lattice);

      // 3D Extruded Crimson Timber Vertical Mullions (`槛框`) dividing each facet into 4 leaves
      for (let m = -1.5; m <= 1.5; m += 1) {
        const mullion = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, wallH - 1.72, 0.32),
          materials.crimsonTimber
        );
        mullion.position.set(m * (edgeLen * 0.24), 1.05 + (wallH - 1.72) * 0.5, 0.04);
        facetGrp.add(mullion);
      }
    }
  }

  // Interior Imperial Sanctuary: Floor, Ceiling & Golden Dragon Throne (`八角金龙宝座`)
  const innerFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(wallR * 0.94, wallR * 0.94, 0.14, 8),
    materials.throneHallInterior
  );
  innerFloor.rotation.y = Math.PI / 8;
  innerFloor.position.y = 0.07;
  g.add(innerFloor);

  const ceiling = new THREE.Mesh(
    new THREE.CylinderGeometry(wallR * 0.96, wallR * 0.96, 0.24, 8),
    materials.dougongBlue
  );
  ceiling.rotation.y = Math.PI / 8;
  ceiling.position.y = wallH - 0.12;
  g.add(ceiling);

  const throneG = new THREE.Group();
  throneG.position.set(0, 0.14, -1.25);
  g.add(throneG);

  for (let s = 0; s < 3; s++) {
    const w = 4.2 - s * 0.55;
    const d = 3.2 - s * 0.45;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.26, d),
      s === 2 ? materials.gildedGold : materials.crimsonTimber
    );
    step.position.y = s * 0.26 + 0.13;
    throneG.add(step);
  }

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 1.15), materials.gildedGold);
  seat.position.set(0, 1.04, 0.12);
  throneG.add(seat);

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.96), materials.yellowGlazeTrim);
  cushion.position.set(0, 1.36, 0.12);
  throneG.add(cushion);

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.48, 0.18), materials.goldDragonWood);
  backRest.position.set(0, 1.98, -0.40);
  throneG.add(backRest);

  for (const sx of [-0.78, 0.78]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 1.08), materials.gildedGold);
    arm.position.set(sx, 1.54, 0.12);
    throneG.add(arm);
  }

  const screenPanels = [
    { x: 0, z: -1.18, ry: 0, w: 1.38, h: 3.15 },
    { x: -1.24, z: -1.00, ry: 0.28, w: 1.12, h: 2.82 },
    { x: 1.24, z: -1.00, ry: -0.28, w: 1.12, h: 2.82 },
    { x: -2.20, z: -0.52, ry: 0.56, w: 0.96, h: 2.52 },
    { x: 2.20, z: -0.52, ry: -0.56, w: 0.96, h: 2.52 },
  ];
  for (const sp of screenPanels) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, 0.12), materials.gildedGold);
    frame.position.set(sp.x, 0.78 + sp.h * 0.5, sp.z);
    frame.rotation.y = sp.ry;
    throneG.add(frame);

    const inset = new THREE.Mesh(new THREE.BoxGeometry(sp.w - 0.18, sp.h - 0.24, 0.14), materials.goldDragonWood);
    inset.position.set(sp.x, 0.78 + sp.h * 0.5, sp.z);
    inset.rotation.y = sp.ry;
    throneG.add(inset);
  }

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 4: DOUBLE-EAVE `黄琉璃瓦绿剪边` OCTAGONAL ROOF, RIDGE DRAGONS & PLAQUE
// ============================================================================
export function buildStage4DazhengRoof(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_4_dazheng_octagonal_roof';
  g.position.set(0, DAZHENG_TERRACE_H, DAZHENG_CENTER_Z);

  g.add(
    createOctagonalDougongRing(THREE, materials, {
      radius: 9.75,
      yBase: 5.55,
      friezeH: 0.68,
      dougongH: 0.78,
      bracketsPerSide: 5,
    })
  );

  const lowerRoof = createOctagonalGlazedRoof(THREE, materials, {
    eaveRadius: 12.6,
    topRadius: 7.55,
    height: 2.85,
    sag: 0.24,
    cornerLift: 0.68,
    withRidgeDragons: false,
    withFinialAndChains: false,
    withRafters: true,
  });
  lowerRoof.position.y = 6.95;
  g.add(lowerRoof);

  // Upper Octagonal Clerestory Drum (`上檐平座明窗与雕花栏杆`)
  const drumR = 7.45;
  const drumCorners = getOctagonCorners(drumR);
  const drumCore = new THREE.Mesh(
    new THREE.CylinderGeometry(drumR * 0.96, drumR * 0.96, 2.05, 8),
    materials.crimsonWall
  );
  drumCore.rotation.y = Math.PI / 8;
  drumCore.position.y = 10.48;
  g.add(drumCore);

  // Carved 3D window frames, mullions & gilded upper sill trim on all 8 clerestory facets
  for (let i = 0; i < 8; i++) {
    const p0 = drumCorners[i];
    const p1 = drumCorners[(i + 1) % 8];
    const edgeLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    const mx = (p0.x + p1.x) * 0.5;
    const mz = (p0.z + p1.z) * 0.5;
    const yaw = Math.atan2(mx, mz);

    const facet = new THREE.Group();
    facet.position.set(mx * 0.99, 10.42, mz * 0.99);
    facet.rotation.y = yaw;
    g.add(facet);

    const win = new THREE.Mesh(new THREE.BoxGeometry(edgeLen * 0.68, 1.18, 0.24), materials.latticeDoor);
    facet.add(win);

    // 3D Crimson & Gold outer frame & mullions
    const sill = new THREE.Mesh(new THREE.BoxGeometry(edgeLen * 0.78, 0.14, 0.36), materials.dougongGoldAccent);
    sill.position.y = -0.62;
    facet.add(sill);
    const headBar = new THREE.Mesh(new THREE.BoxGeometry(edgeLen * 0.78, 0.14, 0.34), materials.crimsonTimber);
    headBar.position.y = 0.62;
    facet.add(headBar);

    for (const mxOff of [-edgeLen * 0.34, -edgeLen * 0.11, edgeLen * 0.11, edgeLen * 0.34]) {
      const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.24, 0.30), materials.crimsonTimber);
      mBar.position.set(mxOff, 0, 0.04);
      facet.add(mBar);
    }

    const pilaster = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 2.05, 10), materials.crimsonTimber);
    pilaster.position.set(p0.x * 0.98, 10.48, p0.z * 0.98);
    g.add(pilaster);
  }

  g.add(
    createOctagonalDougongRing(THREE, materials, {
      radius: 7.45,
      yBase: 11.45,
      friezeH: 0.62,
      dougongH: 0.74,
      bracketsPerSide: 4,
    })
  );

  const upperRoof = createOctagonalGlazedRoof(THREE, materials, {
    eaveRadius: 10.1,
    topRadius: 0.0,
    height: 6.45,
    sag: 0.28,
    cornerLift: 0.78,
    withRidgeDragons: true,
    withFinialAndChains: true,
    withRafters: true,
  });
  upperRoof.position.y = 12.75;
  g.add(upperRoof);

  const plaque = createCarvedDragonPlaque(THREE, materials, materials.plaqueDazheng, {
    width: 1.42,
    height: 2.52,
  });
  const southDrumZ = drumR * Math.cos(Math.PI / 8) + 0.56;
  plaque.position.set(0, 10.95, southDrumZ);
  plaque.rotation.x = 0.12;
  g.add(plaque);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 5: TEN PRINCES PAVILIONS (`十王亭八字雁行阵`) & ALL 8 BANNER FLAGS
// ============================================================================
function buildSinglePrincePavilion(
  THREE,
  materials,
  { isWingPrince = false, plaqueMat = null } = {}
) {
  const g = new THREE.Group();
  const baseW = isWingPrince ? 8.6 : 7.8;
  const plinthH = isWingPrince ? 0.92 : 0.76;
  const bodyW = isWingPrince ? 7.2 : 6.5;
  const colH = isWingPrince ? 4.35 : 3.95;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(baseW, plinthH, baseW),
    isWingPrince ? materials.whiteMarble : materials.qiluLimestone
  );
  plinth.position.y = plinthH * 0.5;
  g.add(plinth);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(baseW + 0.22, 0.14, baseW + 0.22), materials.whiteMarble);
  cap.position.y = plinthH + 0.04;
  g.add(cap);

  const steps = createImperialDragonStaircase(THREE, materials, {
    width: 2.6,
    rise: plinthH,
    run: 1.85,
    steps: 5,
    withDragonRamp: false,
  });
  steps.position.set(0, 0, baseW * 0.5 - 0.04);
  g.add(steps);

  const hw = bodyW * 0.5;
  const colPositions = [
    [-hw, hw],
    [-hw * 0.36, hw],
    [hw * 0.36, hw],
    [hw, hw],
    [-hw, -hw],
    [-hw * 0.36, -hw],
    [hw * 0.36, -hw],
    [hw, -hw],
    [-hw, 0],
    [hw, 0],
  ];
  const colGeo = new THREE.CylinderGeometry(0.18, 0.20, colH - 0.28, 10);
  const baseGeo = new THREE.CylinderGeometry(0.25, 0.30, 0.28, 10);
  const colMats = [];
  const baseMats = [];
  const dummy = new THREE.Object3D();
  for (const [cx, cz] of colPositions) {
    dummy.position.set(cx, plinthH + 0.14, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    baseMats.push(dummy.matrix.clone());

    dummy.position.set(cx, plinthH + 0.28 + (colH - 0.28) * 0.5, cz);
    dummy.updateMatrix();
    colMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, colGeo, materials.crimsonTimber, colMats);
  emitInstanced(THREE, g, baseGeo, materials.whiteMarble, baseMats);

  const innerW = bodyW - 0.85;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(innerW, colH - 0.15, 0.38), materials.crimsonWall);
  backWall.position.set(0, plinthH + (colH - 0.15) * 0.5, -hw + 0.28);
  g.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, colH - 0.15, innerW - 0.65),
      materials.crimsonWall
    );
    sideWall.position.set(sx * (hw - 0.28), plinthH + (colH - 0.15) * 0.5, -0.32);
    g.add(sideWall);
  }

  const frontDoors = new THREE.Mesh(
    new THREE.BoxGeometry(innerW - 0.35, colH - 0.62, 0.22),
    materials.latticeDoor
  );
  frontDoors.position.set(0, plinthH + (colH - 0.62) * 0.5, hw - 0.72);
  g.add(frontDoors);

  // 3D Crimson mullions across front lattice doors
  for (const mx of [-1.5, -0.5, 0.5, 1.5]) {
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.10, colH - 0.58, 0.28), materials.crimsonTimber);
    mul.position.set(mx * 1.15, plinthH + (colH - 0.62) * 0.5, hw - 0.68);
    g.add(mul);
  }

  const dougongH = isWingPrince ? 0.56 : 0.48;
  const friezeH = isWingPrince ? 0.52 : 0.44;
  g.add(
    createRectDougongBand(THREE, materials, {
      width: bodyW + 0.22,
      depth: bodyW + 0.22,
      yBase: plinthH + colH,
      friezeH,
      dougongH,
      bayStep: 1.45,
    })
  );

  const roofY = plinthH + colH + friezeH + dougongH + 0.02;
  const roof = createSquarePyramidalPavilionRoof(THREE, materials, {
    eaveW: isWingPrince ? 10.2 : 9.2,
    height: isWingPrince ? 3.65 : 3.25,
    sag: 0.26,
    cornerLift: isWingPrince ? 0.62 : 0.52,
    roofMat: isWingPrince ? materials.yellowGreenRoof : materials.greyGreenRoof,
    withFinial: true,
  });
  roof.position.y = roofY;
  g.add(roof);

  if (plaqueMat) {
    const pq = createCarvedDragonPlaque(THREE, materials, plaqueMat, { width: 1.85, height: 0.82 });
    pq.position.set(0, plinthH + colH - 0.18, hw + 0.32);
    pq.rotation.x = 0.10;
    g.add(pq);
  }

  return setShadowFlags(g);
}

export function buildStage5TenPrinces(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_5_ten_princes_pavilions';
  const flagEntries = [];

  const wingConfigs = [
    { x: 17.6, z: 9.5, yaw: -Math.PI * 0.5 - 0.08, plaqueMat: materials.plaqueLeftWing },
    { x: -17.6, z: 9.5, yaw: Math.PI * 0.5 + 0.08, plaqueMat: materials.plaqueRightWing },
  ];
  for (const wc of wingConfigs) {
    const pav = buildSinglePrincePavilion(THREE, materials, {
      isWingPrince: true,
      plaqueMat: wc.plaqueMat,
    });
    pav.position.set(wc.x, 0, wc.z);
    pav.rotation.y = wc.yaw;
    g.add(pav);
  }

  const eastBanners = [
    { z: 19.6, x: 18.4, key: 'banner_plainYellow' },
    { z: 29.6, x: 19.2, key: 'banner_plainWhite' },
    { z: 39.6, x: 20.0, key: 'banner_plainRed' },
    { z: 49.6, x: 20.8, key: 'banner_plainBlue' },
  ];
  const westBanners = [
    { z: 19.6, x: -18.4, key: 'banner_borderedYellow' },
    { z: 29.6, x: -19.2, key: 'banner_borderedWhite' },
    { z: 39.6, x: -20.0, key: 'banner_borderedRed' },
    { z: 49.6, x: -20.8, key: 'banner_borderedBlue' },
  ];

  eastBanners.forEach((b, idx) => {
    const pav = buildSinglePrincePavilion(THREE, materials, { isWingPrince: false });
    pav.position.set(b.x, 0, b.z);
    pav.rotation.y = -Math.PI * 0.5 - 0.06;
    g.add(pav);

    const std = createEightBannerStandard(THREE, materials, {
      bannerMat: materials[b.key],
      height: 9.2,
      flagW: 2.55,
      flagH: 1.85,
      phase: idx * 1.15,
    });
    std.group.position.set(b.x - 5.2, 0, b.z + 3.2);
    std.group.rotation.y = -0.32;
    g.add(std.group);
    flagEntries.push(std.flagEntry);
  });

  westBanners.forEach((b, idx) => {
    const pav = buildSinglePrincePavilion(THREE, materials, { isWingPrince: false });
    pav.position.set(b.x, 0, b.z);
    pav.rotation.y = Math.PI * 0.5 + 0.06;
    g.add(pav);

    const std = createEightBannerStandard(THREE, materials, {
      bannerMat: materials[b.key],
      height: 9.2,
      flagW: 2.55,
      flagH: 1.85,
      phase: idx * 1.15 + 2.4,
    });
    std.group.position.set(b.x + 5.2, 0, b.z + 3.2);
    std.group.rotation.y = -0.32;
    g.add(std.group);
    flagEntries.push(std.flagEntry);
  });

  return { group: setShadowFlags(g), flagEntries };
}

// ============================================================================
// STAGE 6: HIGH-CRAFT PHOENIX TOWER (`凤凰楼`), MIDDLE-ROUTE SIDE HALLS & ARCHWAYS
// ============================================================================

/**
 * Flush-Anchored Solid Masonry Stair Ramp (`高台抱墙砖石登道`, ZERO floating underside!)
 * Built as a solid grey-brick triangular masonry ramp flush against the bastion wall,
 * topped with carved weathered stone treads, stepped crimson brick cheek parapets,
 * and emerald-gold glazed coping!
 */
function buildFlushBastionStairRamp(THREE, materials, { rise = 8.6, run = 9.6, width = 3.0 } = {}) {
  const g = new THREE.Group();

  // 1. Solid grey-brick masonry wedge under-structure supporting every step down to the ground!
  const solidShape = new THREE.Shape();
  solidShape.moveTo(0, 0);
  solidShape.lineTo(run + 2.6, 0);
  solidShape.lineTo(run + 2.6, rise);
  solidShape.lineTo(run, rise);
  solidShape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(solidShape, { depth: width, bevelEnabled: false });
  wedgeGeo.translate(0, 0, -width * 0.5);
  const wedgeMesh = new THREE.Mesh(wedgeGeo, materials.greyBrickWall);
  g.add(wedgeMesh);

  // 2. Weathered carved stone treads (`踏步石阶`) ascending cleanly along the ramp slope
  const steps = 24;
  const stepH = rise / steps;
  const stepRun = run / steps;
  const treadGeo = new THREE.BoxGeometry(stepRun + 0.08, stepH + 0.04, width - 0.56);
  const treadMats = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < steps; i++) {
    dummy.position.set(i * stepRun + stepRun * 0.5, i * stepH + stepH * 0.5, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    treadMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, g, treadGeo, materials.whiteMarble, treadMats);

  // Upper stone landing paving slab
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, width + 0.16), materials.whiteMarble);
  topSlab.position.set(run + 1.3, rise + 0.06, 0);
  g.add(topSlab);

  // 3. Solid Sloped Crimson-and-Stone Parapet Cheek Walls (`梯道宇墙与琉璃压顶`)
  // Outer side wraps full length including landing; inner bastion side stops at landing so entry is open!
  const outerParaShape = new THREE.Shape();
  outerParaShape.moveTo(-0.2, 0);
  outerParaShape.lineTo(run + 2.6, 0);
  outerParaShape.lineTo(run + 2.6, rise + 1.05);
  outerParaShape.lineTo(run - 0.1, rise + 1.05);
  outerParaShape.lineTo(-0.2, 1.05);
  outerParaShape.closePath();
  const outerParaGeo = new THREE.ExtrudeGeometry(outerParaShape, { depth: 0.34, bevelEnabled: false });
  outerParaGeo.translate(0, 0, -0.17);

  const innerParaShape = new THREE.Shape();
  innerParaShape.moveTo(-0.2, 0);
  innerParaShape.lineTo(run, 0);
  innerParaShape.lineTo(run, rise + 1.05);
  innerParaShape.lineTo(-0.2, 1.05);
  innerParaShape.closePath();
  const innerParaGeo = new THREE.ExtrudeGeometry(innerParaShape, { depth: 0.34, bevelEnabled: false });
  innerParaGeo.translate(0, 0, -0.17);

  const slopeLen = Math.hypot(run, rise);
  const slopeAng = Math.atan2(rise, run);

  for (const [sz, isOuter] of [
    [-width * 0.5 + 0.14, false],
    [width * 0.5 - 0.14, true],
  ]) {
    const para = new THREE.Mesh(isOuter ? outerParaGeo : innerParaGeo, materials.crimsonWall);
    para.position.z = sz;
    g.add(para);

    const cope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.3, 0.18, 0.44), materials.emeraldGlazeTrim);
    cope.position.set(run * 0.5 - 0.05, rise * 0.5 + 1.08, sz);
    cope.rotation.z = slopeAng;
    g.add(cope);

    if (isOuter) {
      const topCope = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 0.44), materials.emeraldGlazeTrim);
      topCope.position.set(run + 1.25, rise + 1.08, sz);
      g.add(topCope);
    }

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.38, 12), materials.carvedMarbleLight);
    drum.rotation.x = Math.PI * 0.5;
    drum.position.set(-0.24, 0.42, sz);
    g.add(drum);
  }

  // North end parapet capping the far edge of the upper stair landing
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, width), materials.crimsonWall);
  endWall.position.set(run + 2.45, rise + 0.525, 0);
  g.add(endWall);
  const endCope = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, width + 0.14), materials.emeraldGlazeTrim);
  endCope.position.set(run + 2.45, rise + 1.08, 0);
  g.add(endCope);

  return setShadowFlags(g);
}

function buildPhoenixTower(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'phoenix_tower_shengjing';

  const bastionH = 8.6;

  // 1. Monumental Battered Grey-Brick Citadel Bastion (`青砖收分高台`)
  const bGeo = new THREE.CylinderGeometry(1.0, 1.13, bastionH, 4);
  bGeo.rotateY(Math.PI * 0.25);
  bGeo.scale(16.4 / Math.SQRT2, 1.0, 12.8 / Math.SQRT2);
  const bastion = new THREE.Mesh(bGeo, materials.greyBrickWall);
  bastion.position.y = bastionH * 0.5;
  g.add(bastion);

  // Carved granite basal plinth (`台基散水条石`) wrapping bastion foot
  const footPlinth = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.68, 15.1), materials.qiluLimestone);
  footPlinth.position.y = 0.34;
  g.add(footPlinth);

  // Stepped brick-and-stone bastion crown cornice (`台顶叠涩出檐`) + drainage spouts
  const corbel1 = new THREE.Mesh(new THREE.BoxGeometry(16.7, 0.24, 13.1), materials.qiluLimestone);
  corbel1.position.y = bastionH - 0.18;
  g.add(corbel1);

  const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.34, 13.5), materials.whiteMarble);
  deckSlab.position.y = bastionH + 0.12;
  g.add(deckSlab);

  // 4 Corner sculpted `螭首` marble drainage spouts on bastion crown
  for (const [cx, cz] of [
    [8.5, 6.7],
    [-8.5, 6.7],
    [8.5, -6.7],
    [-8.5, -6.7],
  ]) {
    const spout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.72), materials.carvedMarbleLight);
    spout.position.set(cx, bastionH + 0.02, cz);
    spout.rotation.y = Math.atan2(cx, cz);
    g.add(spout);
  }

  // Crimson-and-Emerald Glazed Parapet Wall (`台顶红宇墙与琉璃压顶`) with exact 2.8m opening for East landing!
  for (const [pw, pd, px, pz] of [
    [16.8, 0.42, 0, 6.46],
    [16.8, 0.42, 0, -6.46],
    [0.42, 12.8, -8.22, 0],
    [0.42, 8.4, 8.22, 2.2], // East wall south stretch (z = -2.0..+6.4)
    [0.42, 1.6, 8.22, -5.6], // East wall north stub (z = -6.4..-4.8) -> leaves exact doorway z = -4.8..-2.0!
  ]) {
    const para = new THREE.Mesh(new THREE.BoxGeometry(pw, 1.02, pd), materials.crimsonWall);
    para.position.set(px, bastionH + 0.76, pz);
    g.add(para);
    const cope = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.14, 0.18, pd + 0.14), materials.emeraldGlazeTrim);
    cope.position.set(px, bastionH + 1.32, pz);
    g.add(cope);
  }

  // True Semicircular Stone-Voussoir Vaulted Archway (`圆拱青石券门与朱红铜钉宫门`) flush on South bastion face!
  const vaultArch = createVaultedBrickArchway(THREE, materials, { width: 3.1, wallH: 4.7, depth: 1.4 });
  vaultArch.position.set(0, 0.02, 7.04);
  vaultArch.rotation.x = -0.092;
  g.add(vaultArch);

  // Flush-Anchored Solid Masonry Grand Stair Ramp (`高台东侧抱墙砖石登道`, zero floating!)
  const eastRamp = buildFlushBastionStairRamp(THREE, materials, { rise: bastionH, run: 9.6, width: 3.0 });
  // Landing occupies z = -2.2..-4.8 right outside the bastion doorway z = -2.0..-4.8!
  eastRamp.position.set(9.45, 0, 7.4);
  eastRamp.rotation.y = Math.PI * 0.5;
  g.add(eastRamp);

  // 2. Three-Story Crimson Gallery Tower with 3D Veranda Balustrades, Mullions & Xieshan Crown (`三层重檐歇山凤凰楼`)
  const stories = [
    {
      y0: bastionH + 0.28,
      w: 13.0,
      d: 9.8,
      h: 3.85,
      eaveW: 16.6,
      eaveD: 13.4,
      ridgeW: 11.2,
      ridgeD: 8.0,
      roofH: 1.92,
      xieshan: false,
    },
    {
      y0: bastionH + 5.18,
      w: 11.0,
      d: 8.0,
      h: 3.45,
      eaveW: 14.6,
      eaveD: 11.6,
      ridgeW: 9.2,
      ridgeD: 6.2,
      roofH: 1.78,
      xieshan: false,
    },
    {
      y0: bastionH + 9.68,
      w: 9.2,
      d: 6.4,
      h: 3.25,
      eaveW: 13.4,
      eaveD: 10.6,
      ridgeW: 6.6,
      ridgeD: 0.0,
      roofH: 3.75,
      xieshan: true,
    },
  ];

  stories.forEach((st, idx) => {
    const core = new THREE.Mesh(new THREE.BoxGeometry(st.w - 0.72, st.h, st.d - 0.72), materials.crimsonWall);
    core.position.y = st.y0 + st.h * 0.5;
    g.add(core);

    // Lower crimson brick dado + recessed `三交六椀` lattice windows wrapped in 3D crimson timber mullions!
    const winH = st.h * 0.58;
    const winY = st.y0 + st.h * 0.56;
    const winS = new THREE.Mesh(new THREE.BoxGeometry(st.w - 1.4, winH, st.d - 0.44), materials.latticeDoor);
    winS.position.y = winY;
    g.add(winS);
    const winE = new THREE.Mesh(new THREE.BoxGeometry(st.w - 0.44, winH, st.d - 1.3), materials.latticeDoor);
    winE.position.y = winY;
    g.add(winE);

    // 3D Horizontal top & bottom timber sill/transom bands (`横披与裙板压条`)
    for (const yOff of [-winH * 0.5, winH * 0.5]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(st.w - 0.28, 0.14, st.d - 0.28), materials.crimsonTimber);
      band.position.y = winY + yOff;
      g.add(band);
    }

    // Perimeter Crimson Veranda Columns + White Marble Drum Plinths + Carved Gilded `雀替` Spandrel Brackets!
    const colsX = idx === 2 ? 4 : 5;
    for (let i = 0; i < colsX; i++) {
      const cx = -st.w * 0.5 + (i / (colsX - 1)) * st.w;
      for (const cz of [-st.d * 0.5, st.d * 0.5]) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 8), materials.whiteMarble);
        base.position.set(cx, st.y0 + 0.13, cz);
        g.add(base);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, st.h - 0.26, 8), materials.crimsonTimber);
        col.position.set(cx, st.y0 + 0.26 + (st.h - 0.26) * 0.5, cz);
        g.add(col);
      }
      // Gilded spandrel brackets (`雀替`) connecting veranda column tops
      if (i < colsX - 1) {
        const midX = cx + st.w / (colsX - 1) * 0.5;
        for (const cz of [-st.d * 0.5, st.d * 0.5]) {
          const qt = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 0.14), materials.dougongGoldAccent);
          qt.position.set(midX, st.y0 + st.h - 0.20, cz);
          g.add(qt);
        }
      }
    }

    // Side veranda columns along East & West facades
    const colsZ = idx === 2 ? 3 : 4;
    for (let j = 1; j < colsZ - 1; j++) {
      const cz = -st.d * 0.5 + (j / (colsZ - 1)) * st.d;
      for (const cx of [-st.w * 0.5, st.w * 0.5]) {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 8), materials.whiteMarble);
        base.position.set(cx, st.y0 + 0.13, cz);
        g.add(base);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, st.h - 0.26, 8), materials.crimsonTimber);
        col.position.set(cx, st.y0 + 0.26 + (st.h - 0.26) * 0.5, cz);
        g.add(col);
      }
    }

    // Wrap-Around 3D Crimson & Gold Veranda Balustrade (`平座雕花木栏杆`) on Stories 2 & 3!
    if (idx >= 1) {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(st.w + 1.0, 0.22, st.d + 1.0),
        materials.crimsonTimber
      );
      deck.position.y = st.y0 - 0.08;
      g.add(deck);

      const rail = createVerandaBalustrade(THREE, materials, {
        width: st.w + 0.85,
        depth: st.d + 0.85,
        height: 0.84,
      });
      rail.position.y = st.y0 + 0.03;
      g.add(rail);
    }

    const fH = 0.46;
    const dH = 0.52;
    g.add(
      createRectDougongBand(THREE, materials, {
        width: st.w + 0.16,
        depth: st.d + 0.16,
        yBase: st.y0 + st.h,
        friezeH: fH,
        dougongH: dH,
        bayStep: 1.55,
      })
    );

    const rf = createSweptHipRoof(THREE, materials, {
      eaveW: st.eaveW,
      eaveD: st.eaveD,
      ridgeW: st.ridgeW,
      ridgeD: st.ridgeD,
      height: st.roofH,
      sag: 0.25,
      cornerLift: 0.60,
      roofMat: materials.yellowGreenRoof,
      withRidges: true,
      withEaveTrim: true,
      withBeasts: true,
      xieshanGable: st.xieshan,
    });
    rf.position.y = st.y0 + st.h + fH + dH;
    g.add(rf);
  });

  // Bilingual Imperial Plaque `「紫气东来」` mounted crisply beneath the 2nd story eaves!
  const plaque = createCarvedDragonPlaque(THREE, materials, materials.plaquePhoenix, {
    width: 2.85,
    height: 1.12,
  });
  plaque.position.set(0, bastionH + 8.70, 4.48);
  plaque.rotation.x = 0.10;
  g.add(plaque);

  return setShadowFlags(g);
}

/**
 * Contextual Middle-Route Imperial Side Hall (`中路配殿 · 关雎宫/衍庆宫`)
 * Grounds Phoenix Tower inside a coherent multi-building Qing imperial palace complex!
 */
function buildMiddleRouteSideHall(THREE, materials, { width = 18.0, depth = 9.2 } = {}) {
  const g = new THREE.Group();
  const plinthH = 0.95;
  const colH = 4.25;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.8, plinthH, depth + 1.8), materials.qiluLimestone);
  plinth.position.y = plinthH * 0.5;
  g.add(plinth);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(width + 2.0, 0.14, depth + 2.0), materials.whiteMarble);
  cap.position.y = plinthH + 0.04;
  g.add(cap);

  const core = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, colH, depth - 0.6), materials.crimsonWall);
  core.position.y = plinthH + colH * 0.5;
  g.add(core);

  const frontLattice = new THREE.Mesh(new THREE.BoxGeometry(width - 2.6, colH * 0.64, 0.24), materials.latticeDoor);
  frontLattice.position.set(0, plinthH + colH * 0.52, depth * 0.5 - 0.25);
  g.add(frontLattice);

  for (let i = 0; i < 6; i++) {
    const cx = -width * 0.5 + (i / 5) * width;
    for (const cz of [-depth * 0.5, depth * 0.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, colH, 8), materials.crimsonTimber);
      col.position.set(cx, plinthH + colH * 0.5, cz);
      g.add(col);
    }
  }

  g.add(
    createRectDougongBand(THREE, materials, {
      width: width + 0.16,
      depth: depth + 0.16,
      yBase: plinthH + colH,
      friezeH: 0.44,
      dougongH: 0.48,
      bayStep: 1.65,
    })
  );

  const roof = createSweptHipRoof(THREE, materials, {
    eaveW: width + 3.2,
    eaveD: depth + 3.0,
    ridgeW: width - 2.2,
    ridgeD: 0.0,
    height: 3.15,
    sag: 0.24,
    cornerLift: 0.50,
    roofMat: materials.greyGreenRoof,
    withRidges: true,
    withEaveTrim: true,
    withBeasts: false,
    xieshanGable: true,
  });
  roof.position.y = plinthH + colH + 0.94;
  g.add(roof);

  return setShadowFlags(g);
}

function buildCeremonialArchway(THREE, materials, plaqueMat) {
  const g = new THREE.Group();
  const pillarsX = [-4.6, -1.75, 1.75, 4.6];

  for (const px of pillarsX) {
    const isInner = Math.abs(px) < 2.5;
    const h = isInner ? 7.6 : 6.4;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.32, 1.38), materials.whiteMarble);
    plinth.position.set(px, 0.66, 0);
    g.add(plinth);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, h, 10), materials.crimsonTimber);
    pillar.position.set(px, h * 0.5, 0);
    g.add(pillar);
  }

  const centerBeam = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.68, 0.44), materials.hexiFrieze);
  centerBeam.position.set(0, 6.25, 0);
  g.add(centerBeam);

  for (const sx of [-3.18, 3.18]) {
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.56, 0.40), materials.hexiFrieze);
    sideBeam.position.set(sx, 5.15, 0);
    g.add(sideBeam);
  }

  const mainRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 5.2,
    eaveD: 2.6,
    ridgeW: 3.4,
    ridgeD: 0.0,
    height: 1.55,
    sag: 0.22,
    cornerLift: 0.42,
    roofMat: materials.yellowGreenRoof,
    withEaveTrim: true,
    withBeasts: false,
  });
  mainRoof.position.set(0, 7.65, 0);
  g.add(mainRoof);

  for (const sx of [-3.25, 3.25]) {
    const wingRoof = createSweptHipRoof(THREE, materials, {
      eaveW: 3.6,
      eaveD: 2.2,
      ridgeW: 2.2,
      ridgeD: 0.0,
      height: 1.22,
      sag: 0.22,
      cornerLift: 0.34,
      roofMat: materials.yellowGreenRoof,
      withEaveTrim: true,
      withBeasts: false,
    });
    wingRoof.position.set(sx, 6.38, 0);
    g.add(wingRoof);
  }

  const pq = createCarvedDragonPlaque(THREE, materials, plaqueMat, { width: 2.15, height: 0.90 });
  pq.position.set(0, 6.96, 0.34);
  g.add(pq);

  return setShadowFlags(g);
}

export function buildStage6PhoenixAndArchways(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_6_phoenix_and_archways';

  // Towering 3-Story Phoenix Tower aligned squarely inside the paved Middle-Route Courtyard!
  const phoenix = buildPhoenixTower(THREE, materials);
  phoenix.position.set(PHOENIX_POS.x, 0, PHOENIX_POS.z);
  g.add(phoenix);

  // Flanking Middle-Route Qing Palace Side Halls (`清宁宫院东西配殿`) framing Phoenix Tower!
  const westWing = buildMiddleRouteSideHall(THREE, materials, { width: 17.5, depth: 8.6 });
  westWing.position.set(-41.5, 0, -52.5);
  westWing.rotation.y = Math.PI * 0.5;
  g.add(westWing);

  const eastWing = buildMiddleRouteSideHall(THREE, materials, { width: 17.5, depth: 8.6 });
  eastWing.position.set(13.5, 0, -52.5);
  eastWing.rotation.y = -Math.PI * 0.5;
  g.add(eastWing);

  const northHall = buildMiddleRouteSideHall(THREE, materials, { width: 22.0, depth: 9.6 });
  northHall.position.set(-14.5, 0, -66.5);
  g.add(northHall);

  // East `文德坊` & West `武功坊` Ceremonial Archways flanking south plaza
  const wende = buildCeremonialArchway(THREE, materials, materials.plaqueWende);
  wende.position.set(22.0, 0, 60.5);
  wende.rotation.y = -0.18;
  g.add(wende);

  const wugong = buildCeremonialArchway(THREE, materials, materials.plaqueWugong);
  wugong.position.set(-22.0, 0, 60.5);
  wugong.rotation.y = 0.18;
  g.add(wugong);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 7: LIVING SHENGJING — FIRE VATS, LIONS, CENSERS, ZERO-SPHERE TREES & SNOW
// ============================================================================
export function buildStage7LivingShengjing(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage_7_living_shengjing';

  const swayTargets = [];
  const lanternNodes = [];
  const incenseWisps = [];

  // 1. Four Imperial Gilded Bronze Fire Vats (`鎏金太平大铜缸`) flanking Dazheng Hall
  for (const [vx, vz] of [
    [-7.2, 1.8],
    [7.2, 1.8],
    [-11.8, -4.2],
    [11.8, -4.2],
  ]) {
    const vat = createGildedFireVat(THREE, materials, { scale: 1.02 });
    vat.position.set(vx, 0, vz);
    g.add(vat);
  }

  // 2. Pair of Guarding Bronze Lions (`镇殿铜狮`) flanking the imperial processional way
  const lionE = createBronzeLion(THREE, materials, { scale: 1.15, mirror: 1 });
  lionE.position.set(5.2, 0, 5.4);
  lionE.rotation.y = -0.18;
  g.add(lionE);

  const lionW = createBronzeLion(THREE, materials, { scale: 1.15, mirror: -1 });
  lionW.position.set(-5.2, 0, 5.4);
  lionW.rotation.y = 0.18;
  g.add(lionW);

  // 3. Ceremonial Bronze Incense Censers (`铜鼎香炉`) + Rising Incense Wisps
  const wispGeo = new THREE.PlaneGeometry(0.72, 0.72);
  for (const [cx, cz, basePhase] of [
    [-4.8, 12.6, 0.0],
    [4.8, 12.6, 2.2],
  ]) {
    const censer = createBronzeCenser(THREE, materials, { scale: 0.96 });
    censer.position.set(cx, 0, cz);
    g.add(censer);

    for (let k = 0; k < 4; k++) {
      const wisp = new THREE.Mesh(wispGeo, materials.incenseMist);
      wisp.position.set(cx, 2.8 + k * 0.9, cz);
      g.add(wisp);
      incenseWisps.push({
        mesh: wisp,
        originX: cx,
        originY: 2.75,
        originZ: cz,
        phase: basePhase + k * 1.35,
      });
    }
  }

  // 4. Hanging Palace Lanterns (`鎏金宫灯`) beneath Dazheng Hall & Left/Right Wing Eaves
  const dazhengCorners = getOctagonCorners(11.35);
  for (let i = 0; i < 8; i++) {
    const c = dazhengCorners[i];
    const lan = createPalaceLantern(THREE, materials, { scale: 0.95 });
    lan.position.set(c.x, DAZHENG_TERRACE_H + 6.75, DAZHENG_CENTER_Z + c.z);
    g.add(lan);
    lanternNodes.push({ node: lan, phase: i * 0.78 });
  }
  for (const [lx, ly, lz, ph] of [
    [13.4, 5.25, 7.6, 1.2],
    [13.4, 5.25, 11.4, 2.4],
    [-13.4, 5.25, 7.6, 3.6],
    [-13.4, 5.25, 11.4, 4.8],
  ]) {
    const lan = createPalaceLantern(THREE, materials, { scale: 0.84 });
    lan.position.set(lx, ly, lz);
    g.add(lan);
    lanternNodes.push({ node: lan, phase: ph });
  }

  // 5. Shared Zero-Sphere Botanical Library (`../shared_assets/botanical_kit.js`)
  const cypressCoords = [
    { x: -24.5, z: -18.5, scale: 1.24, seed: 11, sacred: true },
    { x: 24.5, z: -18.5, scale: 1.28, seed: 23, sacred: true },
    { x: -25.8, z: -3.5, scale: 1.12, seed: 37, sacred: false },
    { x: 25.8, z: -3.5, scale: 1.16, seed: 41, sacred: false },
    { x: -30.5, z: -38.5, scale: 1.34, seed: 53, sacred: true },
    { x: 1.5, z: -37.0, scale: 1.26, seed: 67, sacred: false },
    { x: -29.0, z: -56.0, scale: 1.22, seed: 73, sacred: false },
    { x: 1.0, z: -56.0, scale: 1.20, seed: 79, sacred: false },
    { x: -13.5, z: 68.0, scale: 1.14, seed: 83, sacred: false },
    { x: 13.5, z: 68.0, scale: 1.16, seed: 97, sacred: false },
  ];

  for (const cp of cypressCoords) {
    const curb = createSharedStoneTreeCurb(THREE, materials, {
      radius: 1.75 * Math.min(1.15, cp.scale),
      height: 0.44,
      sides: 8,
      stoneMat: materials.qiluLimestone,
    });
    curb.position.set(cp.x, 0, cp.z);
    g.add(curb);

    const tree = createSharedAncientCypress(THREE, materials, {
      scale: cp.scale,
      seed: cp.seed,
      sacredTwisted: cp.sacred,
    });
    tree.group.position.set(cp.x, 0.14, cp.z);
    g.add(tree.group);
    swayTargets.push(tree.swayTarget);
  }

  // Blossoming Spring Apricot Trees (`盛京春杏`) framing courtyard walls & Phoenix Tower yard
  const apricotCoords = [
    { x: -23.0, z: -10.5, scale: 1.05, seed: 105 },
    { x: 23.0, z: -10.5, scale: 1.08, seed: 121 },
    { x: -26.5, z: 32.0, scale: 0.96, seed: 139 },
    { x: 26.5, z: 32.0, scale: 0.98, seed: 157 },
    { x: -29.5, z: -47.0, scale: 1.04, seed: 173 },
    { x: 0.5, z: -47.0, scale: 1.02, seed: 187 },
  ];
  for (const ap of apricotCoords) {
    const curb = createSharedStoneTreeCurb(THREE, materials, {
      radius: 1.48,
      height: 0.38,
      sides: 8,
      stoneMat: materials.whiteMarble,
    });
    curb.position.set(ap.x, 0, ap.z);
    g.add(curb);

    const tree = createSharedBlossomTree(THREE, materials, {
      scale: ap.scale,
      seed: ap.seed,
      species: 'apricot',
    });
    tree.group.position.set(ap.x, 0.12, ap.z);
    g.add(tree.group);
    swayTargets.push(tree.swayTarget);
  }

  // Broadleaf Imperial Garden Grove wrapping North, East & West Outer Palace Walls
  const groveCoords = [
    { x: -38.5, z: -12.0, scale: 1.25, seed: 201 },
    { x: -39.0, z: 14.0, scale: 1.18, seed: 215 },
    { x: -38.0, z: 42.0, scale: 1.22, seed: 229 },
    { x: 38.5, z: -12.0, scale: 1.26, seed: 243 },
    { x: 39.0, z: 16.0, scale: 1.20, seed: 257 },
    { x: 38.0, z: 44.0, scale: 1.24, seed: 271 },
    { x: -62.0, z: -44.0, scale: 1.35, seed: 289 },
    { x: -60.0, z: -68.0, scale: 1.30, seed: 301 },
    { x: -34.0, z: -85.0, scale: 1.32, seed: 317 },
    { x: -6.0, z: -86.0, scale: 1.28, seed: 331 },
    { x: 24.0, z: -84.0, scale: 1.34, seed: 347 },
    { x: 35.0, z: -56.0, scale: 1.26, seed: 363 },
  ];
  for (const gr of groveCoords) {
    const tree = createSharedBroadleafTree(THREE, materials, {
      scale: gr.scale,
      seed: gr.seed,
    });
    tree.group.position.set(gr.x, -0.05, gr.z);
    g.add(tree.group);
    swayTargets.push(tree.swayTarget);
  }

  // 6. Instanced Falling Shengjing Snowflakes (`盛京瑞雪`, visible when `snow` mood is active!)
  const snowCount = 220;
  const snowGeo = new THREE.PlaneGeometry(0.24, 0.24);
  const snowMesh = new THREE.InstancedMesh(snowGeo, materials.snowFlake, snowCount);
  snowMesh.frustumCulled = false;
  const snowItems = [];
  const snowDummy = new THREE.Object3D();
  for (let i = 0; i < snowCount; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233) * 29431.2317;
    const s3 = Math.sin(i * 39.425) * 19283.741;
    const r1 = s1 - Math.floor(s1);
    const r2 = s2 - Math.floor(s2);
    const r3 = s3 - Math.floor(s3);
    const item = {
      bx: (r1 - 0.5) * 96,
      y: 1.0 + r2 * 34.0,
      bz: -38 + r3 * 108,
      speed: 1.85 + (i % 5) * 0.42,
      swirlR: 1.2 + (i % 4) * 0.45,
      phase: i * 0.61,
    };
    snowItems.push(item);
    snowDummy.position.set(item.bx, item.y, item.bz);
    snowDummy.updateMatrix();
    snowMesh.setMatrixAt(i, snowDummy.matrix);
  }
  snowMesh.instanceMatrix.needsUpdate = true;
  g.add(snowMesh);

  return {
    group: setShadowFlags(g),
    swayTargets,
    lanternNodes,
    incenseWisps,
    snowParticles: { mesh: snowMesh, items: snowItems, dummy: snowDummy },
  };
}
