/**
 * Qufu Temple of Confucius (`山东曲阜 · 孔庙大成殿与杏坛 · 齐鲁流派`)
 * 7-Stage High-Craft Architectural Builders & Terrain Model (Refined Museum Edition)
 */

import {
  setShadowFlags,
  emitInstanced,
  createDragonStoneColumn,
  createIncisedStoneColumn,
  createSumeruTerrace,
  createImperialStaircase,
  createDougongBand,
  createGualuoValance,
  createSweptHipRoof,
  createSweptPyramidalRoof,
  createCarvedDragonPlaque,
  createArchedPavilionWall,
  createBixiStele,
  createStoneLion,
  createArchwayPixiu,
  createBronzeCenser,
  createPalaceLantern,
} from './confucius_craft.js';
import {
  createSharedBlossomTree,
  createSharedAncientCypress,
  createSharedBroadleafTree,
  createSharedStoneTreeCurb,
} from '../shared_assets/botanical_kit.js';

export function confuciusHeightAt(x, z) {
  if (Math.abs(x) < 58 && z > -66 && z < 84) {
    return 0.0;
  }
  const dist = Math.hypot(x, z) - 92;
  if (dist <= 0) return 0.0;
  const hill =
    Math.min(1.0, dist / 90) *
    (7.5 + Math.sin(x * 0.025 + z * 0.018) * 4.2 + Math.cos(z * 0.032 - x * 0.015) * 3.6);
  return Math.max(0.0, hill);
}

// ============================================================================
// STAGE 1: QUELI SACRED GROUNDS, AXIAL STONE PATH, CRIMSON WALLS & WATCHTOWERS
// ============================================================================
export function buildStage1Grounds(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage1_grounds_refined';

  // 1. Vast Outer Qufu Earth Plain
  const plainGeo = new THREE.CircleGeometry(380, 48);
  plainGeo.rotateX(-Math.PI * 0.5);
  const plain = new THREE.Mesh(plainGeo, materials.earthMeadow);
  plain.position.y = -0.14;
  plain.receiveShadow = true;
  g.add(plain);

  // 2. Bluestone Ceremonial Courtyard & Raised Imperial Axial `神道`
  const court = new THREE.Mesh(new THREE.BoxGeometry(72, 0.24, 134), materials.courtyardStone);
  court.position.set(0, -0.12, 6);
  court.receiveShadow = true;
  g.add(court);

  const axisRoad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.09, 128), materials.axialStonePath);
  axisRoad.position.set(0, 0.025, 8);
  axisRoad.receiveShadow = true;
  g.add(axisRoad);

  for (const sx of [-2.94, 2.94]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 126), materials.whiteMarble);
    curb.position.set(sx, 0.05, 8);
    g.add(curb);
  }

  for (const wz of [30.5, 17.5, 4.5, -13.0]) {
    const crossWalk = new THREE.Mesh(new THREE.BoxGeometry(54, 0.06, 3.5), materials.axialStonePath);
    crossWalk.position.set(0, 0.015, wz);
    g.add(crossWalk);
  }

  // 3. Imperial Crimson Enclosure Walls (`红墙黄琉璃双坡顶宫墙`)
  const addWallSegment = (x, z, w, d, h = 4.6) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.78, d + 0.28), materials.qiluLimestone);
    base.position.set(x, 0.39, z);
    g.add(base);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.78, d), materials.crimsonWall);
    body.position.set(x, 0.78 + (h - 0.78) * 0.5, z);
    g.add(body);

    // Molded under-eave brick band (`红墙檐口砖线`)
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.18, d + 0.22), materials.carvedMarbleLight);
    cornice.position.set(x, h + 0.02, z);
    g.add(cornice);

    // Stepped double-slope imperial yellow glazed wall roof (`明黄琉璃墙帽瓦脊`)
    const capLower = new THREE.Mesh(new THREE.BoxGeometry(w + 0.62, 0.24, d + 0.62), materials.yellowGlazeTrim);
    capLower.position.set(x, h + 0.22, z);
    g.add(capLower);

    const isLongZ = d > w;
    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(isLongZ ? 0.24 : w + 0.28, 0.28, isLongZ ? d + 0.28 : 0.24),
      materials.gildedGold
    );
    ridge.position.set(x, h + 0.44, z);
    g.add(ridge);
  };

  addWallSegment(-36.0, -3.5, 1.08, 108.0, 4.6);
  addWallSegment(36.0, -3.5, 1.08, 108.0, 4.6);
  addWallSegment(0, -57.5, 73.0, 1.08, 4.6);
  addWallSegment(-23.8, 50.5, 25.4, 1.08, 4.4);
  addWallSegment(23.8, 50.5, 25.4, 1.08, 4.4);

  // 4. Refined Imperial Corner Watchtowers (`孔庙四隅角楼` — Bastion + Colonnaded Pavilion + Dougong + Swept Roof)
  for (const [cx, cz] of [
    [-36.0, -57.5],
    [36.0, -57.5],
    [-36.0, 50.5],
    [36.0, 50.5],
  ]) {
    const tower = new THREE.Group();
    tower.position.set(cx, 0, cz);

    // Tapered masonry bastion plinth (`角楼砖石墩台`)
    const bastion = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.85, 4.75, 4), materials.crimsonWall);
    bastion.rotation.y = Math.PI * 0.25;
    bastion.position.y = 2.375;
    tower.add(bastion);

    const coping = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.34, 6.6), materials.whiteMarble);
    coping.position.y = 4.82;
    tower.add(coping);

    // Open-colonnaded watch pavilion with 8 crimson pillars + inner glowing lattice core
    const core = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.9, 3.8), materials.latticeWindow);
    core.position.y = 4.95 + 1.45;
    tower.add(core);

    for (const px of [-2.45, 0, 2.45]) {
      for (const pz of [-2.45, 0, 2.45]) {
        if (px === 0 && pz === 0) continue;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.95, 8), materials.crimsonTimber);
        col.position.set(px, 4.95 + 1.475, pz);
        tower.add(col);
      }
    }

    const dg = createDougongBand(THREE, materials, {
      width: 5.2,
      depth: 5.2,
      yBase: 7.85,
      friezeH: 0.42,
      dougongH: 0.48,
      bayStep: 1.35,
    });
    tower.add(dg);

    const roof = createSweptPyramidalRoof(THREE, materials, {
      eaveW: 7.4,
      height: 2.85,
      cornerLift: 0.52,
      withFinial: true,
    });
    roof.position.y = 8.75;
    tower.add(roof);
    g.add(tower);
  }

  // 5. Distant Mount Ni (`尼山`) & Southern Mount Tai Foothills
  const hillCount = 16;
  for (let i = 0; i < hillCount; i++) {
    const a = (i / hillCount) * Math.PI * 2 + 0.18;
    const dist = 235 + (i % 3) * 32;
    const w = 78 + (i % 4) * 24;
    const h = 16 + ((i * 7) % 5) * 6.5;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(w, h, 7), materials.distantHill);
    hill.scale.set(1.35, 1.0, 0.72);
    hill.position.set(Math.cos(a) * dist, h * 0.42 - 2.0, Math.sin(a) * dist);
    hill.rotation.y = a;
    hill.castShadow = false;
    hill.receiveShadow = false;
    g.add(hill);
  }

  return setShadowFlags(g, { cast: false, receive: true });
}

// ============================================================================
// STAGE 2: TWO-TIER WHITE MARBLE `须弥座` TERRACE, `露台` & `二龙戏珠丹陛石`
// ============================================================================
export function buildStage2Terrace(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage2_terrace_refined';

  const lowerTerrace = createSumeruTerrace(THREE, materials, {
    width: 38.4,
    depth: 31.0,
    height: 1.55,
    balustrade: true,
    chishouSpouts: true,
    stairGaps: [
      { edge: 'S', min: -3.4, max: 3.4 },
      { edge: 'S', min: -12.4, max: -8.2 },
      { edge: 'S', min: 8.2, max: 12.4 },
      { edge: 'E', min: -5.2, max: -0.8 },
      { edge: 'W', min: -5.2, max: -0.8 },
    ],
  });
  lowerTerrace.position.set(0, 0, -10.0);
  g.add(lowerTerrace);

  const upperTerrace = createSumeruTerrace(THREE, materials, {
    width: 34.4,
    depth: 21.8,
    height: 1.45,
    balustrade: true,
    chishouSpouts: true,
    stairGaps: [
      { edge: 'S', min: -3.2, max: 3.2 },
      { edge: 'S', min: -11.6, max: -8.0 },
      { edge: 'S', min: 8.0, max: 11.6 },
    ],
  });
  upperTerrace.position.set(0, 1.55, -13.0);
  g.add(upperTerrace);

  const lowerCenterStair = createImperialStaircase(THREE, materials, {
    width: 6.8,
    rise: 1.55,
    run: 3.4,
    steps: 10,
    withDragonRamp: true,
    rampWidth: 2.55,
  });
  lowerCenterStair.position.set(0, 0, 5.5);
  g.add(lowerCenterStair);

  for (const sx of [-10.3, 10.3]) {
    const sideStair = createImperialStaircase(THREE, materials, {
      width: 4.1,
      rise: 1.55,
      run: 3.4,
      steps: 10,
      withDragonRamp: false,
    });
    sideStair.position.set(sx, 0, 5.5);
    g.add(sideStair);
  }

  const upperCenterStair = createImperialStaircase(THREE, materials, {
    width: 6.4,
    rise: 1.45,
    run: 3.1,
    steps: 9,
    withDragonRamp: true,
    rampWidth: 2.45,
  });
  upperCenterStair.position.set(0, 1.55, -2.1);
  g.add(upperCenterStair);

  for (const sx of [-9.8, 9.8]) {
    const uSide = createImperialStaircase(THREE, materials, {
      width: 3.6,
      rise: 1.45,
      run: 3.1,
      steps: 9,
      withDragonRamp: false,
    });
    uSide.position.set(sx, 1.55, -2.1);
    g.add(uSide);
  }

  for (const side of [-1, 1]) {
    const ewStair = createImperialStaircase(THREE, materials, {
      width: 4.2,
      rise: 1.55,
      run: 3.2,
      steps: 10,
      withDragonRamp: false,
    });
    ewStair.position.set(side * 19.2, 0, -13.0);
    ewStair.rotation.y = side * Math.PI * 0.5;
    g.add(ewStair);
  }

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 3: TEN HIGH-RELIEF COILED-DRAGON STONE COLUMNS, 3D LATTICE DOORS & SANCTUARY
// ============================================================================
export function buildStage3DragonColumns(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage3_dragon_columns_refined';

  const baseY = 3.0;
  const colH = 6.25;
  const centerZ = -13.0;

  // 1. Ten Iconic Front-Veranda High-Relief Deep-Carved Coiled-Dragon Stone Columns!
  const frontXs = [-14.8, -11.8, -8.8, -5.6, -2.2, 2.2, 5.6, 8.8, 11.8, 14.8];
  const frontZ = centerZ + 9.25; // -3.75

  frontXs.forEach((cx, idx) => {
    const coilDir = cx < 0 ? 1 : -1;
    const col = createDragonStoneColumn(THREE, materials, {
      height: colH,
      radius: 0.42,
      coilDir,
      seed: idx * 0.73,
    });
    col.position.set(cx, baseY, frontZ);
    g.add(col);
  });

  // 2. Eighteen Rear & Side Octagonal Carved Limestone Columns (total 28 stone columns!)
  const rearZ = centerZ - 9.25;
  for (const cx of frontXs) {
    const col = createIncisedStoneColumn(THREE, materials, { height: colH, radius: 0.37 });
    col.position.set(cx, baseY, rearZ);
    g.add(col);
  }
  const sideZs = [-19.2, -16.1, -13.0, -9.9, -6.8];
  for (const cz of sideZs) {
    for (const sx of [-14.8, 14.8]) {
      const col = createIncisedStoneColumn(THREE, materials, { height: colH, radius: 0.37 });
      col.position.set(sx, baseY, cz);
      g.add(col);
    }
  }

  // 3. Recessed Dacheng Hall Core Sanctuary (`大成殿殿身与至圣先师神龛`)
  const hallW = 24.4;
  const hallD = 13.4;
  const hallH = colH;
  const frontWallZ = centerZ + hallD * 0.5; // -6.30
  const rearWallZ = centerZ - hallD * 0.5;

  const addCoreWall = (x, z, w, d) => {
    const dado = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 1.18, d + 0.16), materials.whiteMarble);
    dado.position.set(x, baseY + 0.59, z);
    g.add(dado);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, hallH - 1.18, d), materials.crimsonWall);
    wall.position.set(x, baseY + 1.18 + (hallH - 1.18) * 0.5, z);
    g.add(wall);
  };
  addCoreWall(0, rearWallZ, hallW, 0.72);
  addCoreWall(-hallW * 0.5, centerZ, 0.72, hallD);
  addCoreWall(hallW * 0.5, centerZ, 0.72, hallD);

  // Warm backlit sanctuary interior box
  const interiorBox = new THREE.Mesh(
    new THREE.BoxGeometry(hallW - 1.2, hallH - 0.4, hallD - 1.2),
    materials.sanctuaryInterior
  );
  interiorBox.position.set(0, baseY + (hallH - 0.4) * 0.5, centerZ);
  g.add(interiorBox);

  // Emperor Kangxi's Carved Nine-Dragon Framed `「万世师表」` Plaque hanging inside above the shrine!
  const wanshiPlaque = createCarvedDragonPlaque(THREE, materials, materials.plaqueWanshi, {
    width: 4.55,
    height: 1.72,
    vertical: false,
  });
  wanshiPlaque.position.set(0, baseY + 4.92, frontWallZ - 1.45);
  wanshiPlaque.rotation.x = 0.08;
  g.add(wanshiPlaque);

  // Detailed Inner Sanctuary Canopy (`至圣先师孔子金漆暖阁神龛` & `祭祀供案`)
  const shrineGrp = new THREE.Group();
  shrineGrp.position.set(0, baseY, centerZ - 1.2);
  g.add(shrineGrp);

  // Stepped golden Sumeru altar base
  const sPed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.95, 2.4), materials.crimsonTimber);
  sPed.position.y = 0.475;
  shrineGrp.add(sPed);
  const sTrim = new THREE.Mesh(new THREE.BoxGeometry(4.58, 0.16, 2.58), materials.gildedGold);
  sTrim.position.y = 0.98;
  shrineGrp.add(sTrim);

  // 4 Gilded Canopy Columns + Miniature Curved Golden Shrine Roof
  for (const sx of [-1.75, 1.75]) {
    for (const sz of [-0.85, 0.85]) {
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.25, 8), materials.gildedGold);
      sc.position.set(sx, 1.05 + 1.625, sz);
      shrineGrp.add(sc);
    }
  }
  const sRoof = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.42, 2.5), materials.gildedGold);
  sRoof.position.y = 4.45;
  shrineGrp.add(sRoof);

  // Crimson & Gold Spirit Tablet (`至圣先师孔子神位`) inside the canopy
  const tabFrame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.55, 0.18), materials.gildedGold);
  tabFrame.position.set(0, 2.38, -0.15);
  shrineGrp.add(tabFrame);
  const tabFace = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 2.38), materials.plaqueSpiritTablet);
  tabFace.position.set(0, 2.38, -0.04);
  shrineGrp.add(tabFace);

  // Sacrificial Altar Table (`祭祀供案`) with bronze cauldron & glowing imperial candles in front!
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.95), materials.crimsonTimber);
  table.position.set(0, 0.525, 2.25);
  shrineGrp.add(table);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.58, 0.10, 1.08), materials.gildedGold);
  tableTop.position.set(0, 1.08, 2.25);
  shrineGrp.add(tableTop);

  for (const cx of [-1.25, 1.25]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.65, 7), materials.gildedGold);
    stick.position.set(cx, 1.44, 2.25);
    shrineGrp.add(stick);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.10, 7, 6), materials.lanternGlow);
    flame.scale.set(0.8, 1.4, 0.8);
    flame.position.set(cx, 1.88, 2.25);
    shrineGrp.add(flame);
  }

  // Front facade crimson columns + 3D Mullioned `三交六椀菱花隔扇门窗`!
  const innerBayXs = [-12.2, -9.0, -5.6, -2.15, 2.15, 5.6, 9.0, 12.2];
  for (const bx of innerBayXs) {
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.28, 10), materials.whiteMarble);
    cBase.position.set(bx, baseY + 0.14, frontWallZ);
    g.add(cBase);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, hallH, 10), materials.crimsonTimber);
    col.position.set(bx, baseY + hallH * 0.5, frontWallZ);
    g.add(col);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(hallW, 1.32, 0.62), materials.crimsonTimber);
  lintel.position.set(0, baseY + hallH - 0.66, frontWallZ);
  g.add(lintel);

  // Helper: 3D Mullioned Lattice Bay (`4扇三交六椀隔扇` with raised crimson stiles & rails!)
  const addMullionedBay = (x0, x1, isWindow) => {
    const w = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    const y0 = isWindow ? baseY + 1.55 : baseY + 0.16;
    const bayH = isWindow ? hallH - 2.88 : hallH - 1.48;

    if (isWindow) {
      const dado = new THREE.Mesh(new THREE.BoxGeometry(w, 1.55, 0.54), materials.crimsonWall);
      dado.position.set(cx, baseY + 0.775, frontWallZ);
      g.add(dado);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, 0.66), materials.whiteMarble);
      sill.position.set(cx, baseY + 1.55, frontWallZ);
      g.add(sill);
    } else {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.22, 0.58), materials.whiteMarble);
      sill.position.set(cx, baseY + 0.11, frontWallZ);
      g.add(sill);
    }

    // Recessed glowing lattice pane
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, bayH, 0.16), materials.latticeWindow);
    pane.position.set(cx, y0 + bayH * 0.5, frontWallZ - 0.04);
    g.add(pane);

    // 3D Vertical Door Stiles (`4扇隔扇边梃`) & Horizontal Rails (`抹头`)
    const leaves = 4;
    for (let i = 0; i <= leaves; i++) {
      const sx = x0 + (i / leaves) * w;
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.11, bayH, 0.28), materials.crimsonTimber);
      stile.position.set(sx, y0 + bayH * 0.5, frontWallZ + 0.02);
      g.add(stile);
    }
    for (const frac of [0.02, 0.34, 0.98]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.28), materials.crimsonTimber);
      rail.position.set(cx, y0 + bayH * frac, frontWallZ + 0.02);
      g.add(rail);
    }
  };

  addMullionedBay(-12.0, -9.2, true);
  addMullionedBay(-8.8, -5.8, false);
  addMullionedBay(-5.4, -2.35, false);
  addMullionedBay(2.35, 5.4, false);
  addMullionedBay(5.8, 8.8, false);
  addMullionedBay(9.2, 12.0, true);

  // Open Central Portal with Carved Marble Threshold & Swung-Open Double Lattice Leaves
  const thresh = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.28, 0.68), materials.whiteMarble);
  thresh.position.set(0, baseY + 0.14, frontWallZ);
  g.add(thresh);

  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.48, hallH - 1.45, 0.16), materials.latticeWindow);
    leaf.position.set(side * 1.94, baseY + (hallH - 1.45) * 0.5, frontWallZ - 0.80);
    leaf.rotation.y = side * 1.18;
    g.add(leaf);
  }

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 4: DACHENG HALL DOUBLE-EAVE IMPERIAL YELLOW GLAZED `重檐庑殿顶`
// ============================================================================
export function buildStage4DachengRoof(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage4_dacheng_roof_refined';

  const group = new THREE.Group();
  group.position.set(0, 0, -13.0);
  g.add(group);

  // 1. Lower Eave `和玺彩画`, Multi-Component `七踩斗栱` & Gilded `雀替` Spandrels!
  group.add(
    createDougongBand(THREE, materials, {
      width: 30.2,
      depth: 19.0,
      yBase: 9.15,
      friezeH: 0.78,
      dougongH: 0.84,
      bayStep: 1.48,
      withQueti: true,
    })
  );

  // 2. Sweeping Lower Eave Skirt Roof with 3D `筒瓦`, `瓦当`, `滴水`, `圆椽+飞椽` & `风铃`
  const lowerRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 36.2,
    eaveD: 24.8,
    ridgeW: 24.6,
    ridgeD: 13.6,
    height: 3.15,
    sag: 0.22,
    cornerLift: 0.78,
    ribStep: 0.60,
    withRidges: true,
    withBeasts: true,
    withRafters: true,
    withWindBells: true,
  });
  lowerRoof.position.y = 10.72;
  group.add(lowerRoof);

  // 3. Upper Clerestory Wall (`上檐平座红墙与亮格窗`) with 3D crimson mullions
  const clerestory = new THREE.Mesh(
    new THREE.BoxGeometry(24.2, 1.88, 13.2),
    materials.crimsonTimber
  );
  clerestory.position.y = 13.98;
  group.add(clerestory);

  const ventFront = new THREE.Mesh(
    new THREE.BoxGeometry(21.6, 0.96, 13.36),
    materials.latticeWindow
  );
  ventFront.position.y = 13.98;
  group.add(ventFront);

  // Vertical 3D mullions subdividing clerestory lattice bays
  const mullionGeo = new THREE.BoxGeometry(0.16, 1.05, 13.48);
  const mMats = [];
  const dummy = new THREE.Object3D();
  for (let i = -5; i <= 5; i++) {
    dummy.position.set(i * 2.05, 13.98, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mMats.push(dummy.matrix.clone());
  }
  emitInstanced(THREE, group, mullionGeo, materials.crimsonTimber, mMats);

  // 4. Upper Eave `和玺彩画` & `斗栱` Band
  group.add(
    createDougongBand(THREE, materials, {
      width: 24.4,
      depth: 13.4,
      yBase: 14.78,
      friezeH: 0.74,
      dougongH: 0.84,
      bayStep: 1.44,
      withQueti: false,
    })
  );

  // 5. Monumental Imperial Yellow Glazed Upper `庑殿顶` Roof (cresting at y = 22.65m!)
  const upperRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 30.2,
    eaveD: 19.2,
    ridgeW: 14.8,
    ridgeD: 0.0,
    height: 6.32,
    sag: 0.27,
    cornerLift: 0.94,
    ribStep: 0.58,
    withRidges: true,
    withBeasts: true,
    withRafters: true,
    withWindBells: true,
  });
  upperRoof.position.y = 16.32;
  group.add(upperRoof);

  // 6. Emperor Yongzheng's Carved Nine-Dragon Framed `「大成殿」` Vertical Plaque!
  const dcPlaque = createCarvedDragonPlaque(THREE, materials, materials.plaqueDacheng, {
    width: 1.82,
    height: 3.45,
    vertical: true,
  });
  dcPlaque.position.set(0, 14.98, 7.28);
  dcPlaque.rotation.x = 0.14;
  group.add(dcPlaque);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 5: `杏坛` (XINGTAN APRICOT TEACHING ALTAR) WITH `挂落` VALANCES & `螭首` STELE
// ============================================================================
export function buildStage5Xingtan(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage5_xingtan_refined';

  const swayTargets = [];
  const xingtanZ = 17.5;
  const altarGrp = new THREE.Group();
  altarGrp.position.set(0, 0, xingtanZ);
  g.add(altarGrp);

  // 1. Two-Tier Carved White Marble Platform + 4-Sided `垂带石` & `抱鼓石` Stairs
  altarGrp.add(
    createSumeruTerrace(THREE, materials, {
      width: 11.4,
      depth: 11.4,
      height: 1.55,
      balustrade: true,
      chishouSpouts: true,
      stairGaps: [
        { edge: 'S', min: -1.65, max: 1.65 },
        { edge: 'N', min: -1.65, max: 1.65 },
        { edge: 'E', min: -1.65, max: 1.65 },
        { edge: 'W', min: -1.65, max: 1.65 },
      ],
    })
  );

  for (const sd of [
    { x: 0, z: 5.7, rotY: 0 },
    { x: 0, z: -5.7, rotY: Math.PI },
    { x: 5.7, z: 0, rotY: Math.PI * 0.5 },
    { x: -5.7, z: 0, rotY: -Math.PI * 0.5 },
  ]) {
    const st = createImperialStaircase(THREE, materials, {
      width: 3.3,
      rise: 1.55,
      run: 2.75,
      steps: 8,
      withDragonRamp: false,
    });
    st.position.set(sd.x, 0, sd.z);
    st.rotation.y = sd.rotY;
    altarGrp.add(st);
  }

  // 2. Open Double-Eave Yellow Glazed `重檐攒尖亭` Pavilion (`杏坛重檐黄瓦亭`)
  const pavBaseY = 1.55;
  const colH = 4.25;
  const outerCoords = [
    [-3.6, -3.6], [0, -3.6], [3.6, -3.6],
    [-3.6, 0],               [3.6, 0],
    [-3.6, 3.6],  [0, 3.6],  [3.6, 3.6],
  ];
  const innerCoords = [
    [-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1],
  ];

  const basePts = [
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.40, 0.16),
    new THREE.Vector2(0.32, 0.30),
    new THREE.Vector2(0.26, 0.36),
  ];
  const colBaseGeo = new THREE.LatheGeometry(basePts, 12);

  for (const [cx, cz] of [...outerCoords, ...innerCoords]) {
    const cBase = new THREE.Mesh(colBaseGeo, materials.carvedMarbleLight);
    cBase.position.set(cx, pavBaseY, cz);
    altarGrp.add(cBase);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, colH, 10), materials.crimsonTimber);
    col.position.set(cx, pavBaseY + 0.32 + colH * 0.5, cz);
    altarGrp.add(col);
  }

  // Ornate Carved Gilded `挂落 / 倒挂楣子` Fretwork Valances hanging between outer pavilion columns!
  const valanceY = pavBaseY + colH + 0.14;
  for (const vz of [-3.6, 3.6]) {
    for (const vx of [-1.8, 1.8]) {
      const val = createGualuoValance(THREE, materials, { span: 3.15, height: 0.72 });
      val.position.set(vx, valanceY, vz);
      altarGrp.add(val);
    }
  }
  for (const vx of [-3.6, 3.6]) {
    for (const vz of [-1.8, 1.8]) {
      const val = createGualuoValance(THREE, materials, { span: 3.15, height: 0.72 });
      val.position.set(vx, valanceY, vz);
      val.rotation.y = Math.PI * 0.5;
      altarGrp.add(val);
    }
  }

  // Lower & Upper `和玺斗栱` + Sweeping Double-Eave Pyramidal Yellow Glazed Roofs
  altarGrp.add(
    createDougongBand(THREE, materials, {
      width: 7.45,
      depth: 7.45,
      yBase: pavBaseY + colH + 0.15,
      friezeH: 0.54,
      dougongH: 0.64,
      bayStep: 1.32,
      withQueti: true,
    })
  );

  const lowerRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 10.6,
    eaveD: 10.6,
    ridgeW: 5.4,
    ridgeD: 5.4,
    height: 1.85,
    sag: 0.22,
    cornerLift: 0.56,
    ribStep: 0.50,
    withRidges: true,
    withBeasts: true,
    withRafters: true,
    withWindBells: true,
  });
  lowerRoof.position.y = pavBaseY + colH + 1.28;
  altarGrp.add(lowerRoof);

  const upperWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.38, 5.2), materials.crimsonTimber);
  upperWall.position.y = pavBaseY + colH + 3.06;
  altarGrp.add(upperWall);
  const upperLat = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.74, 5.34), materials.latticeWindow);
  upperLat.position.y = pavBaseY + colH + 3.06;
  altarGrp.add(upperLat);
  const upperLatEW = new THREE.Mesh(new THREE.BoxGeometry(5.34, 0.74, 4.4), materials.latticeWindow);
  upperLatEW.position.y = pavBaseY + colH + 3.06;
  altarGrp.add(upperLatEW);

  altarGrp.add(
    createDougongBand(THREE, materials, {
      width: 5.3,
      depth: 5.3,
      yBase: pavBaseY + colH + 3.48,
      friezeH: 0.48,
      dougongH: 0.58,
      bayStep: 1.20,
    })
  );

  const upperRoof = createSweptPyramidalRoof(THREE, materials, {
    eaveW: 8.6,
    height: 3.60,
    sag: 0.28,
    cornerLift: 0.68,
    withFinial: true,
  });
  upperRoof.position.y = pavBaseY + colH + 4.46;
  altarGrp.add(upperRoof);

  // Carved Nine-Dragon Vertical Plaque `「杏坛」`
  const xPlaque = createCarvedDragonPlaque(THREE, materials, materials.plaqueXingtan, {
    width: 1.24,
    height: 2.16,
    vertical: true,
  });
  xPlaque.position.set(0, pavBaseY + colH + 3.55, 2.98);
  xPlaque.rotation.x = 0.14;
  altarGrp.add(xPlaque);

  // 3. Sculpted Jin Dynasty `「杏坛」` Seal-Script Stele with Sumeru Pedestal & Intertwined `螭首` Crown!
  const stBase1 = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 1.16), materials.whiteMarble);
  stBase1.position.y = pavBaseY + 0.17;
  altarGrp.add(stBase1);
  const stBase2 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.88), materials.carvedMarbleLight);
  stBase2.position.y = pavBaseY + 0.51;
  altarGrp.add(stBase2);

  const steleMats = [
    materials.qiluLimestone,
    materials.qiluLimestone,
    materials.qiluLimestone,
    materials.qiluLimestone,
    materials.xingtanSteleFace,
    materials.xingtanSteleFace,
  ];
  const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.45, 0.34), steleMats);
  steleSlab.position.y = pavBaseY + 0.68 + 1.225;
  altarGrp.add(steleSlab);

  // Sculpted `螭首` arched dragon crown atop the Xingtan Stele
  const sCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.42, 12, 1, false, 0, Math.PI),
    materials.dragonCarvedTrim
  );
  sCrown.rotation.z = Math.PI * 0.5;
  sCrown.rotation.y = Math.PI * 0.5;
  sCrown.scale.set(1.0, 1.0, 1.25);
  sCrown.position.y = pavBaseY + 3.12;
  altarGrp.add(sCrown);

  // 4. Four Blossoming Spring Apricot Trees (`杏坛古杏`) rooted in Carved Marble Tree-Well Curbs (`八角白石树池`)
  for (const sp of [
    { x: -8.6, z: xingtanZ + 7.2, s: 1.08, seed: 1.2 },
    { x: 8.6, z: xingtanZ + 7.2, s: 1.02, seed: 2.7 },
    { x: -8.8, z: xingtanZ - 6.8, s: 1.12, seed: 4.1 },
    { x: 8.8, z: xingtanZ - 6.8, s: 0.98, seed: 5.4 },
  ]) {
    const curb = createSharedStoneTreeCurb(THREE, materials, {
      radius: 1.32,
      height: 0.30,
      sides: 8,
      stoneMat: materials.carvedMarbleLight,
      earthMat: materials.earthMeadow,
    });
    curb.position.set(sp.x, 0, sp.z);
    g.add(curb);

    const tree = createSharedBlossomTree(THREE, materials, {
      scale: sp.s,
      seed: sp.seed,
      species: 'apricot',
    });
    tree.group.position.set(sp.x, 0.24, sp.z);
    g.add(tree.group);
    swayTargets.push(...tree.swayTargets);
  }

  return { group: setShadowFlags(g), swayTargets };
}

// ============================================================================
// STAGE 6: `金声玉振坊`, `大成门` + `石狮`, ARCHED `御碑亭`, `东西两庑` & `寝殿`
// ============================================================================
export function buildStage6AxisEnsemble(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage6_axis_ensemble_refined';

  // --------------------------------------------------------------------------
  // A. `金声玉振` Four-Pillar Sky-Piercing Stone Archway (`冲天四柱三间石坊`, z = +62.5)
  // --------------------------------------------------------------------------
  const archGrp = new THREE.Group();
  archGrp.position.set(0, 0, 62.5);
  g.add(archGrp);

  const archPlinth = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.44, 3.5), materials.whiteMarble);
  archPlinth.position.y = 0.22;
  archGrp.add(archPlinth);

  const pillarXs = [-5.8, -2.25, 2.25, 5.8];
  for (const px of pillarXs) {
    const isInner = Math.abs(px) < 3.0;
    const pH = isInner ? 8.8 : 7.4;

    // Carved Double-Sided Spiral `抱鼓石` Drum-Buttresses gripping every pillar base!
    const clampBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.15, 2.25), materials.whiteMarble);
    clampBase.position.set(px, 0.44 + 0.575, 0);
    archGrp.add(clampBase);
    for (const dz of [-1.02, 1.02]) {
      const volute = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.48, 14), materials.dragonCarvedTrim);
      volute.rotation.z = Math.PI * 0.5;
      volute.position.set(px, 0.44 + 0.62, dz);
      archGrp.add(volute);
    }

    // Tall Octagonal Sky-Piercing Limestone Pillar (`冲天石柱`)
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, pH, 8), materials.dragonColumnStone);
    pillar.position.set(px, 0.44 + pH * 0.5, 0);
    archGrp.add(pillar);

    // Carved Cloud-Wing Bracket Fins (`祥云华表板`)
    const cloudWing = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 0.22), materials.carvedMarbleLight);
    cloudWing.position.set(px, 0.44 + pH - 1.05, 0);
    archGrp.add(cloudWing);

    // Sculpted Seated Four-Legged Mythical `辟邪` Lion crowning every pillar!
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.84), materials.whiteMarble);
    cap.position.set(px, 0.44 + pH + 0.13, 0);
    archGrp.add(cap);

    const pixiu = createArchwayPixiu(THREE, materials, { scale: isInner ? 1.12 : 0.96 });
    pixiu.position.set(px, 0.44 + pH + 0.26, 0);
    archGrp.add(pixiu);
  }

  // Carved Stone Horizontal Lintels + Stone `斗栱` Bracket Blocks across all 3 bays
  const addArchLintel = (x0, x1, y, h = 0.54) => {
    const span = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    const l = new THREE.Mesh(new THREE.BoxGeometry(span, h, 0.48), materials.whiteMarble);
    l.position.set(cx, y, 0);
    archGrp.add(l);
    // Stone relief trim & small bracket blocks beneath the lintel
    for (let k = -1; k <= 1; k++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.62), materials.dragonCarvedTrim);
      bk.position.set(cx + k * (span * 0.28), y - h * 0.5 - 0.10, 0);
      archGrp.add(bk);
    }
  };
  addArchLintel(-2.25, 2.25, 5.45, 0.54);
  addArchLintel(-2.25, 2.25, 7.28, 0.58);
  addArchLintel(-5.8, -2.25, 4.75, 0.48);
  addArchLintel(-5.8, -2.25, 6.08, 0.48);
  addArchLintel(2.25, 5.8, 4.75, 0.48);
  addArchLintel(2.25, 5.8, 6.08, 0.48);

  const jsMats = [
    materials.whiteMarble,
    materials.whiteMarble,
    materials.whiteMarble,
    materials.whiteMarble,
    materials.plaqueJinsheng,
    materials.plaqueJinsheng,
  ];
  const jsTablet = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.32, 0.38), jsMats);
  jsTablet.position.set(0, 6.36, 0);
  archGrp.add(jsTablet);

  // --------------------------------------------------------------------------
  // B. `大成门` (DACHENG GATE + GUARDING STONE LIONS + 9×9 STUDDED GATES, z = +44.5)
  // --------------------------------------------------------------------------
  const gateGrp = new THREE.Group();
  gateGrp.position.set(0, 0, 44.5);
  g.add(gateGrp);

  gateGrp.add(
    createSumeruTerrace(THREE, materials, {
      width: 24.4,
      depth: 10.6,
      height: 1.15,
      balustrade: true,
      chishouSpouts: false,
      stairGaps: [
        { edge: 'S', min: -3.2, max: 3.2 },
        { edge: 'N', min: -3.2, max: 3.2 },
      ],
    })
  );

  const gateStairS = createImperialStaircase(THREE, materials, {
    width: 6.2,
    rise: 1.15,
    run: 2.5,
    steps: 7,
    withDragonRamp: true,
    rampWidth: 2.15,
  });
  gateStairS.position.set(0, 0, 5.3);
  gateGrp.add(gateStairS);

  // Pair of Sculpted Ming/Qing Guarding Stone Lions (`镇门石狮`) flanking the south gate stairs!
  for (const side of [-1, 1]) {
    const lion = createStoneLion(THREE, materials, { scale: 1.06, mirror: side });
    lion.position.set(side * 4.55, 0, 7.6);
    gateGrp.add(lion);
  }

  const gateStairN = createImperialStaircase(THREE, materials, {
    width: 6.2,
    rise: 1.15,
    run: 2.5,
    steps: 7,
    withDragonRamp: false,
  });
  gateStairN.position.set(0, 0, -5.3);
  gateStairN.rotation.y = Math.PI;
  gateGrp.add(gateStairN);

  const gateColXs = [-9.8, -6.2, -2.3, 2.3, 6.2, 9.8];
  const gColH = 5.05;
  for (const gx of gateColXs) {
    for (const gz of [-3.4, 3.4]) {
      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.30, 10), materials.whiteMarble);
      cBase.position.set(gx, 1.15 + 0.15, gz);
      gateGrp.add(cBase);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, gColH, 10), materials.crimsonTimber);
      col.position.set(gx, 1.15 + 0.30 + gColH * 0.5, gz);
      gateGrp.add(col);
    }
  }
  for (const sx of [-8.0, 8.0]) {
    const sideBay = new THREE.Mesh(new THREE.BoxGeometry(3.6, gColH, 6.4), materials.crimsonWall);
    sideBay.position.set(sx, 1.15 + gColH * 0.5, 0);
    gateGrp.add(sideBay);
  }

  // Open 9×9 Gilded-Stud Imperial Palace Gate Leaves (`九九鎏金门钉朱门`)
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.85, gColH - 0.45, 0.18), materials.crimsonDoor);
    leaf.position.set(side * 2.05, 1.15 + (gColH - 0.45) * 0.5, -0.88);
    leaf.rotation.y = side * 1.15;
    gateGrp.add(leaf);
  }

  gateGrp.add(
    createDougongBand(THREE, materials, {
      width: 20.4,
      depth: 7.4,
      yBase: 1.15 + gColH + 0.1,
      friezeH: 0.64,
      dougongH: 0.72,
      bayStep: 1.42,
      withQueti: true,
    })
  );

  const gateRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 25.4,
    eaveD: 12.2,
    ridgeW: 13.8,
    ridgeD: 0.0,
    height: 4.35,
    sag: 0.25,
    cornerLift: 0.70,
    ribStep: 0.60,
    withRidges: true,
    withBeasts: true,
    withRafters: true,
    withWindBells: true,
  });
  gateRoof.position.y = 1.15 + gColH + 1.48;
  gateGrp.add(gateRoof);

  const gmPlaque = createCarvedDragonPlaque(THREE, materials, materials.plaqueDachengGate, {
    width: 1.32,
    height: 2.34,
    vertical: true,
  });
  gmPlaque.position.set(0, 1.15 + gColH + 0.76, 4.16);
  gmPlaque.rotation.x = 0.12;
  gateGrp.add(gmPlaque);

  for (const side of [-1, 1]) {
    const connW = 12.8;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(connW, 3.9, 0.95), materials.crimsonWall);
    wall.position.set(side * (12.2 + connW * 0.5 - 0.8), 1.95, 44.5);
    g.add(wall);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(connW + 0.4, 0.44, 1.48), materials.yellowGlazeTrim);
    cap.position.set(side * (12.2 + connW * 0.5 - 0.8), 4.05, 44.5);
    g.add(cap);
  }

  // --------------------------------------------------------------------------
  // C. EAST & WEST ARCHED IMPERIAL `赑屃` STELE PAVILIONS (`拱券御碑亭`, z = +30.5)
  // --------------------------------------------------------------------------
  for (const sx of [-17.5, 17.5]) {
    const pav = new THREE.Group();
    pav.position.set(sx, 0, 30.5);
    g.add(pav);

    pav.add(
      createSumeruTerrace(THREE, materials, {
        width: 8.8,
        depth: 8.8,
        height: 0.92,
        balustrade: false,
        chishouSpouts: false,
      })
    );

    // 4 True Semicircular Arched Masonry Walls (`四面红墙汉白玉券门`)!
    const wallOffset = 3.55;
    for (const [wx, wz, ry] of [
      [0, wallOffset, 0],
      [0, -wallOffset, Math.PI],
      [wallOffset, 0, Math.PI * 0.5],
      [-wallOffset, 0, -Math.PI * 0.5],
    ]) {
      const aw = createArchedPavilionWall(THREE, materials, {
        width: 8.05,
        height: 4.65,
        thickness: 0.95,
        archW: 3.7,
        archH: 3.55,
      });
      aw.position.set(wx, 0.92, wz);
      aw.rotation.y = ry;
      pav.add(aw);
    }

    pav.add(
      createDougongBand(THREE, materials, {
        width: 8.15,
        depth: 8.15,
        yBase: 5.55,
        friezeH: 0.54,
        dougongH: 0.60,
        bayStep: 1.40,
      })
    );

    const pRoof = createSweptHipRoof(THREE, materials, {
      eaveW: 11.4,
      eaveD: 11.4,
      ridgeW: 3.6,
      ridgeD: 0.0,
      height: 3.55,
      sag: 0.25,
      cornerLift: 0.60,
      ribStep: 0.54,
      withRidges: true,
      withBeasts: true,
      withRafters: true,
      withWindBells: true,
    });
    pRoof.position.y = 6.70;
    pav.add(pRoof);

    const bixi = createBixiStele(THREE, materials, { scale: 0.94 });
    bixi.position.set(0, 0.92, 0);
    pav.add(bixi);
  }

  // --------------------------------------------------------------------------
  // D. EAST & WEST MEMORIAL CLOISTERS (`东庑与西庑`, x = ±26.8, z = -19 .. +34)
  // --------------------------------------------------------------------------
  const buildCloister = (side) => {
    const cg = new THREE.Group();
    const len = 52.0;
    const wid = 6.4;
    cg.position.set(side * 26.8, 0, 7.5);
    g.add(cg);

    const base = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.85, len), materials.whiteMarble);
    base.position.y = 0.425;
    cg.add(base);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.1, len - 0.4), materials.crimsonWall);
    backWall.position.set(side * (wid * 0.5 - 0.45), 0.85 + 2.05, 0);
    cg.add(backWall);

    for (const ez of [-len * 0.5 + 0.35, len * 0.5 - 0.35]) {
      const endW = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.4, 4.1, 0.65), materials.crimsonWall);
      endW.position.set(0, 0.85 + 2.05, ez);
      cg.add(endW);
    }

    const latWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.7, len - 1.6), materials.latticeWindow);
    latWall.position.set(-side * 0.45, 0.85 + 1.85, 0);
    cg.add(latWall);

    // 15 Crimson Veranda Columns + Marble Bases + 3D Inner Bay Mullions
    const colGeo = new THREE.CylinderGeometry(0.19, 0.21, 4.1, 8);
    const colBaseGeo = new THREE.CylinderGeometry(0.26, 0.34, 0.24, 8);
    const mullGeo = new THREE.BoxGeometry(0.14, 3.8, 0.14);
    const dummy = new THREE.Object3D();
    const colMats = [];
    const baseMats = [];
    const mullMats = [];
    for (let i = 0; i < 15; i++) {
      const zOff = -len * 0.5 + 1.6 + (i / 14) * (len - 3.2);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.set(-side * (wid * 0.5 - 0.42), 0.85 + 2.05, zOff);
      dummy.updateMatrix();
      colMats.push(dummy.matrix.clone());

      dummy.position.y = 0.85 + 0.12;
      dummy.updateMatrix();
      baseMats.push(dummy.matrix.clone());

      dummy.position.set(-side * 0.58, 0.85 + 1.90, zOff);
      dummy.updateMatrix();
      mullMats.push(dummy.matrix.clone());
    }
    emitInstanced(THREE, cg, colGeo, materials.crimsonTimber, colMats);
    emitInstanced(THREE, cg, colBaseGeo, materials.whiteMarble, baseMats);
    emitInstanced(THREE, cg, mullGeo, materials.crimsonTimber, mullMats);

    const beam = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.2, 0.60, len - 0.2), materials.hexiFrieze);
    beam.position.y = 0.85 + 4.30;
    cg.add(beam);

    const roof = createSweptHipRoof(THREE, materials, {
      eaveW: len + 2.4,
      eaveD: wid + 2.8,
      ridgeW: len - 1.2,
      ridgeD: 0.0,
      height: 2.38,
      sag: 0.20,
      cornerLift: 0.34,
      tileMat: materials.yellowRoofTile,
      trimMat: materials.yellowGlazeTrim,
      ribStep: 0.84,
      withRidges: true,
      withBeasts: false,
      withRafters: false,
      withWindBells: false,
    });
    roof.rotation.y = Math.PI * 0.5;
    roof.position.y = 0.85 + 4.58;
    cg.add(roof);
  };

  buildCloister(-1);
  buildCloister(1);

  // --------------------------------------------------------------------------
  // E. REAR `寝殿` (HALL OF REST — 7-Bay Double-Eave Yellow Palace Hall, z = -41.5)
  // --------------------------------------------------------------------------
  const qinGrp = new THREE.Group();
  qinGrp.position.set(0, 0, -41.5);
  g.add(qinGrp);

  qinGrp.add(
    createSumeruTerrace(THREE, materials, {
      width: 28.0,
      depth: 16.4,
      height: 1.45,
      balustrade: true,
      chishouSpouts: false,
      stairGaps: [{ edge: 'S', min: -2.4, max: 2.4 }],
    })
  );

  const qinStair = createImperialStaircase(THREE, materials, {
    width: 4.8,
    rise: 1.45,
    run: 2.8,
    steps: 9,
    withDragonRamp: false,
  });
  qinStair.position.set(0, 0, 8.2);
  qinGrp.add(qinStair);

  const qinCore = new THREE.Mesh(new THREE.BoxGeometry(20.6, 5.2, 9.6), materials.crimsonWall);
  qinCore.position.y = 1.45 + 2.6;
  qinGrp.add(qinCore);

  const qinLattice = new THREE.Mesh(new THREE.BoxGeometry(16.2, 4.2, 9.85), materials.latticeWindow);
  qinLattice.position.y = 1.45 + 2.25;
  qinGrp.add(qinLattice);

  for (let i = 0; i < 8; i++) {
    const cx = -11.4 + (i / 7) * 22.8;
    for (const cz of [-6.4, 6.4]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 5.2, 9), materials.crimsonTimber);
      col.position.set(cx, 1.45 + 2.6, cz);
      qinGrp.add(col);
    }
  }

  qinGrp.add(
    createDougongBand(THREE, materials, {
      width: 23.6,
      depth: 13.4,
      yBase: 1.45 + 5.15,
      friezeH: 0.62,
      dougongH: 0.68,
      bayStep: 1.55,
      withQueti: true,
    })
  );

  const qinLowerRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 28.4,
    eaveD: 18.2,
    ridgeW: 19.6,
    ridgeD: 9.8,
    height: 2.35,
    sag: 0.22,
    cornerLift: 0.56,
    ribStep: 0.76,
    withRidges: true,
    withBeasts: false,
    withRafters: false,
    withWindBells: true,
  });
  qinLowerRoof.position.y = 1.45 + 6.48;
  qinGrp.add(qinLowerRoof);

  const qinUpperWall = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.45, 9.4), materials.crimsonTimber);
  qinUpperWall.position.y = 1.45 + 8.65;
  qinGrp.add(qinUpperWall);

  const qinUpperRoof = createSweptHipRoof(THREE, materials, {
    eaveW: 23.8,
    eaveD: 14.2,
    ridgeW: 11.4,
    ridgeD: 0.0,
    height: 4.55,
    sag: 0.26,
    cornerLift: 0.74,
    ribStep: 0.74,
    withRidges: true,
    withBeasts: true,
    withRafters: false,
    withWindBells: true,
  });
  qinUpperRoof.position.y = 1.45 + 9.48;
  qinGrp.add(qinUpperRoof);

  return setShadowFlags(g);
}

// ============================================================================
// STAGE 7: `先师手植桧`, ANCIENT CYPRESSES, `编钟编磬`, CENSERS & PETALS
// ============================================================================
export function buildStage7LivingSanctuary(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'stage7_living_sanctuary_refined';

  const swayTargets = [];
  const lanternNodes = [];
  const incenseWisps = [];

  // 1. `先师手植桧` (Sacred Braided-Trunk Ancient Cypress + Carved Roofed Stone Tablet)
  const sacredGrp = new THREE.Group();
  sacredGrp.position.set(12.6, 0, 10.2);
  g.add(sacredGrp);

  const octBase = new THREE.Mesh(new THREE.CylinderGeometry(2.78, 3.02, 0.60, 8), materials.whiteMarble);
  octBase.position.y = 0.30;
  sacredGrp.add(octBase);
  const octEarth = new THREE.Mesh(new THREE.CylinderGeometry(2.40, 2.40, 0.64, 8), materials.earthMeadow);
  octEarth.position.y = 0.32;
  sacredGrp.add(octEarth);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.08, 0.18), materials.carvedMarbleLight);
    post.position.set(Math.cos(a) * 2.60, 0.60 + 0.54, Math.sin(a) * 2.60);
    sacredGrp.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), materials.carvedMarbleLight);
    cap.scale.set(1, 1.35, 1);
    cap.position.set(Math.cos(a) * 2.60, 1.72, Math.sin(a) * 2.60);
    sacredGrp.add(cap);
  }
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(2.60, 0.07, 6, 8), materials.carvedMarbleLight);
  railRing.rotation.x = Math.PI * 0.5;
  railRing.rotation.z = Math.PI / 8;
  railRing.position.y = 1.52;
  sacredGrp.add(railRing);

  // Carved Stone Tablet `「先师手植桧」` with Sumeru Base & Miniature Stone Roof Cap (`碑帽`)
  const tabBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 0.56), materials.whiteMarble);
  tabBase.position.set(0, 0.17, 3.45);
  sacredGrp.add(tabBase);
  const sTabMats = [
    materials.whiteMarble,
    materials.whiteMarble,
    materials.whiteMarble,
    materials.whiteMarble,
    materials.plaqueShouzhigui,
    materials.plaqueShouzhigui,
  ];
  const sTablet = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.08, 0.24), sTabMats);
  sTablet.position.set(0, 0.34 + 1.04, 3.45);
  sacredGrp.add(sTablet);
  const tabCap = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.44, 4), materials.dragonCarvedTrim);
  tabCap.rotation.y = Math.PI * 0.25;
  tabCap.scale.set(1.0, 1.0, 0.55);
  tabCap.position.set(0, 2.60, 3.45);
  sacredGrp.add(tabCap);

  const sacredCypress = createSharedAncientCypress(THREE, materials, {
    scale: 1.34,
    seed: 0.85,
    sacredTwisted: true,
  });
  sacredCypress.group.position.y = 0.54;
  sacredGrp.add(sacredCypress.group);
  swayTargets.push(...sacredCypress.swayTargets);

  // 2. Towering Qufu Ancient Cypress Grove (`千年古桧柏林` + `青石树池`)
  const cypressCoords = [
    { x: -12.8, z: 10.2, s: 1.38, seed: 1.1 },
    { x: -15.6, z: 21.5, s: 1.28, seed: 2.3 },
    { x: 15.6, z: 21.5, s: 1.34, seed: 3.7 },
    { x: -12.0, z: 37.5, s: 1.42, seed: 4.5 },
    { x: 12.0, z: 37.5, s: 1.36, seed: 5.2 },
    { x: -16.8, z: 54.5, s: 1.48, seed: 6.1 },
    { x: 16.8, z: 54.5, s: 1.44, seed: 7.4 },
    { x: -24.5, z: 56.8, s: 1.52, seed: 8.3 },
    { x: 24.5, z: 56.8, s: 1.46, seed: 9.2 },
    { x: -29.5, z: -28.0, s: 1.55, seed: 10.1 },
    { x: 29.5, z: -28.0, s: 1.48, seed: 11.4 },
    { x: -23.5, z: -48.5, s: 1.44, seed: 12.6 },
    { x: 23.5, z: -48.5, s: 1.50, seed: 13.8 },
    { x: -43.5, z: 14.0, s: 1.65, seed: 14.2 },
    { x: 43.5, z: 14.0, s: 1.62, seed: 15.5 },
    { x: -43.5, z: -18.0, s: 1.58, seed: 16.7 },
    { x: 43.5, z: -18.0, s: 1.64, seed: 17.9 },
  ];
  for (const cp of cypressCoords) {
    if (Math.abs(cp.x) < 35) {
      const curb = createSharedStoneTreeCurb(THREE, materials, {
        radius: 1.55,
        height: 0.28,
        sides: 8,
        stoneMat: materials.qiluLimestone,
        earthMat: materials.earthMeadow,
      });
      curb.position.set(cp.x, 0, cp.z);
      g.add(curb);
    }
    const cy = createSharedAncientCypress(THREE, materials, { scale: cp.s, seed: cp.seed, sacredTwisted: false });
    cy.group.position.set(cp.x, Math.abs(cp.x) < 35 ? 0.22 : 0, cp.z);
    g.add(cy.group);
    swayTargets.push(...cy.swayTargets);
  }

  for (const [bx, bz, bs, bseed] of [
    [-11.8, 66.5, 1.18, 2.2],
    [11.8, 66.5, 1.22, 4.9],
    [-21.0, 68.5, 1.32, 7.1],
    [21.0, 68.5, 1.26, 8.6],
  ]) {
    const bt = createSharedBroadleafTree(THREE, materials, { scale: bs, seed: bseed });
    bt.group.position.set(bx, 0, bz);
    g.add(bt.group);
    swayTargets.push(...bt.swayTargets);
  }

  // 3. Monumental Ceremonial Bronze Incense Censers + Rising Incense Wisps
  const censerSpots = [
    { x: 0, y: 1.55, z: 3.15, s: 1.05 },
    { x: 0, y: 0.0, z: 26.8, s: 0.92 },
    { x: 0, y: 0.0, z: 54.0, s: 0.88 },
  ];
  const wispGeo = new THREE.SphereGeometry(0.42, 7, 6);
  for (let cIdx = 0; cIdx < censerSpots.length; cIdx++) {
    const cs = censerSpots[cIdx];
    const censer = createBronzeCenser(THREE, materials, { scale: cs.s });
    censer.position.set(cs.x, cs.y, cs.z);
    g.add(censer);

    for (let w = 0; w < 5; w++) {
      const wisp = new THREE.Mesh(wispGeo, materials.incenseMist);
      wisp.position.set(cs.x, cs.y + 3.0 * cs.s + w * 0.72, cs.z);
      wisp.castShadow = false;
      wisp.receiveShadow = false;
      g.add(wisp);
      incenseWisps.push({
        mesh: wisp,
        originX: cs.x,
        originY: cs.y + 2.9 * cs.s,
        originZ: cs.z,
        phase: cIdx * 2.1 + w * 1.25,
      });
    }
  }

  // 4. Authentic Pair of Ceremonial Ritual Music Stands on `露台`:
  //    West = 16-Bell Bronze `编钟架` (Golden Sound `金声`); East = 16-Chime Jade `编磬架` (Jade Resonance `玉振`)!
  const buildMusicStand = (xPos, isJadeChimes) => {
    const rack = new THREE.Group();
    rack.position.set(xPos, 1.55, 2.25);
    g.add(rack);

    // Carved crouching beast feet (`虡座`) & gilded crimson upright posts
    for (const px of [-1.25, 1.25]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.28, 0.86), materials.gildedGold);
      foot.position.set(px, 0.14, 0);
      rack.add(foot);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 2.45, 8), materials.crimsonTimber);
      post.position.set(px, 1.35, 0);
      rack.add(post);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), materials.gildedGold);
      finial.position.set(px, 2.62, 0);
      rack.add(finial);
    }

    // Carved gilded dragon-head crossbeams (`鎏金龙首横梁`)
    for (const [tierIdx, by] of [
      [0, 1.48],
      [1, 2.28],
    ]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.15, 0.15), materials.gildedGold);
      bar.position.y = by;
      rack.add(bar);
      // Dragon head finials at crossbeam ends
      for (const endX of [-1.58, 1.58]) {
        const dh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 6), materials.gildedGold);
        dh.scale.set(1.3, 0.9, 0.9);
        dh.position.set(endX, by + 0.04, 0);
        rack.add(dh);
      }

      // 8 Graded Instruments per tier (16 total!)
      for (let b = 0; b < 8; b++) {
        const bx = -1.02 + (b / 7) * 2.04;
        const sizeScale = 0.78 + (b / 7) * 0.42 - tierIdx * 0.14;
        if (isJadeChimes) {
          // Authentic L-shaped angled Jade `编磬` stone chime (`玉振`)!
          const chimeShape = new THREE.Shape();
          chimeShape.moveTo(-0.12, 0.0);
          chimeShape.lineTo(0.0, 0.07);
          chimeShape.lineTo(0.14, -0.02);
          chimeShape.lineTo(0.10, -0.14);
          chimeShape.lineTo(0.0, -0.06);
          chimeShape.lineTo(-0.10, -0.12);
          chimeShape.closePath();
          const chime = new THREE.Mesh(
            new THREE.ExtrudeGeometry(chimeShape, { depth: 0.032, bevelEnabled: false }),
            materials.jadeChime
          );
          chime.scale.setScalar(sizeScale);
          chime.position.set(bx, by - 0.24, -0.016);
          rack.add(chime);
        } else {
          // Graded Bronze `编钟` ritual bells (`金声`)!
          const bell = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07 * sizeScale, 0.115 * sizeScale, 0.36 * sizeScale, 8),
            materials.ancientBronze
          );
          bell.position.set(bx, by - 0.28, 0);
          rack.add(bell);
        }
      }
    }
  };
  buildMusicStand(-7.6, false); // West: Bronze `编钟` (`金声`)
  buildMusicStand(7.6, true);   // East: Jade `编磬` (`玉振`)

  // 5. Hanging Palace Lanterns (`六角红木鎏金宫灯`)
  const lanternCoords = [
    [-10.3, 9.15, -3.55],
    [-3.9, 9.15, -3.55],
    [3.9, 9.15, -3.55],
    [10.3, 9.15, -3.55],
    [-3.6, 6.0, 21.35],
    [3.6, 6.0, 21.35],
    [-3.6, 6.0, 13.65],
    [3.6, 6.0, 13.65],
    [-4.2, 6.3, 48.2],
    [4.2, 6.3, 48.2],
  ];
  for (let i = 0; i < lanternCoords.length; i++) {
    const [lx, ly, lz] = lanternCoords[i];
    const lan = createPalaceLantern(THREE, materials, { scale: 1.05 });
    lan.position.set(lx, ly, lz);
    g.add(lan);
    lanternNodes.push({ node: lan, phase: i * 0.95 });
  }

  // 6. Drifting Spring Apricot Blossom Petals (`杏坛落杏花瓣`)
  const petalCount = 72;
  const petalGeo = new THREE.PlaneGeometry(0.16, 0.11);
  const petalIM = new THREE.InstancedMesh(petalGeo, materials.apricotPetal, petalCount);
  petalIM.castShadow = false;
  petalIM.receiveShadow = false;
  const petalData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < petalCount; i++) {
    const a = (i / petalCount) * Math.PI * 2;
    const rad = 4.0 + (((i * 19) % 100) / 100) * 11.5;
    const bx = Math.cos(a) * rad;
    const bz = 17.5 + Math.sin(a) * rad;
    const by = 1.2 + (((i * 37) % 100) / 100) * 8.5;
    petalData.push({
      bx,
      bz,
      y: by,
      speed: 0.55 + (i % 5) * 0.14,
      phase: i * 0.82,
      swirlR: 0.7 + (i % 4) * 0.35,
    });
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(i, i * 0.7, i * 0.3);
    dummy.updateMatrix();
    petalIM.setMatrixAt(i, dummy.matrix);
  }
  petalIM.instanceMatrix.needsUpdate = true;
  petalIM.computeBoundingSphere();
  g.add(petalIM);

  return {
    group: setShadowFlags(g),
    swayTargets,
    lanternNodes,
    incenseWisps,
    petals: { mesh: petalIM, items: petalData, dummy },
  };
}
