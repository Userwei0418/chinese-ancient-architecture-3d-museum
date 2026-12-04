/**
 * Yingxian Wooden Pagoda & Fogong Temple Complex (山西应县木塔 · 佛宫寺 · 1056)
 * Complete Museum-Grade 3D Architectural Scene & Chronological Construction Kinematics
 *
 * Coordinate System (meters, centered on the Sakyamuni Pagoda):
 *   - North is -Z, South is +Z, East is +X, West is -X
 *   - Sakyamuni Wooden Pagoda (`释迦塔 · 67.31m`) stands at (0, 0, 0)
 *   - Ceremonial 4-Pillar 3-Pavilion Wooden Paifang (`四柱三楼冲天木牌坊`) at Z = +112
 *   - Mountain Gate (`佛宫寺山门`) at Z = +88, Bell & Drum Towers at (±31, 0, +56)
 *   - Pair of Liao Carved Octagonal Stone Dharani Pillars (`辽代石经幢`) & Imperial Stele Pavilions (`东西御碑亭`)
 *   - Axial Carved Stone Temple Lanterns (`石灯幢`) & Daxiong Hall (`大雄宝殿`) at Z = -80
 *   - Sculpted Layered Hengshan Mountain Range (`北岳恒山`) ringing the northern Shanxi horizon
 */

import {
  buildImperialHall,
  buildMarbleTerraceTier,
  buildImperialStairway,
  createChineseHipRoofGeometry,
} from '../forbidden_city/roof_builder.js';
import {
  buildBronzeLion,
  buildIncenseTripod,
} from '../forbidden_city/sculpt_props.js';
import { buildYingxianWoodenPagoda } from './pagoda_builders.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function rangeProgress(step, start, end) {
  if (end <= start) return step >= start ? 1 : 0;
  return easeOutCubic((step - start) / (end - start));
}

function animateRisingGroup(group, t, { scaleY = false, dropOffset = 10 } = {}) {
  if (!group) return;
  if (t <= 0.001) {
    group.visible = false;
    return;
  }
  group.visible = true;
  if (scaleY) {
    group.scale.y = Math.max(0.02, t);
    group.position.y = group.userData.restY ?? 0;
  } else {
    group.scale.y = 1;
    const restY = group.userData.restY ?? 0;
    group.position.y = restY - (1 - t) * dropOffset;
  }
}

function addTempleWallSegment(THREE, parent, mats, {
  x1,
  z1,
  x2,
  z2,
  height = 4.2,
  thick = 1.2,
} = {}) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.5) return;
  const mx = (x1 + x2) * 0.5;
  const mz = (z1 + z2) * 0.5;
  const rotY = -Math.atan2(dz, dx);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(len, 0.58, thick + 0.34), mats.stoneBase);
  plinth.position.set(mx, 0.29, mz);
  plinth.rotation.y = rotY;

  const body = new THREE.Mesh(new THREE.BoxGeometry(len, height - 0.58, thick), mats.vermilionWall);
  body.position.set(mx, 0.58 + (height - 0.58) * 0.5, mz);
  body.rotation.y = rotY;
  body.castShadow = true;
  body.receiveShadow = true;

  // Dual-slope grey clay tile coping with celadon ridge accent
  const lip = new THREE.Mesh(new THREE.BoxGeometry(len + 0.16, 0.24, thick + 0.72), mats.greyRidge);
  lip.position.set(mx, height + 0.12, mz);
  lip.rotation.y = rotY;

  const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.12, 0.38, thick + 0.30), mats.greyRidge);
  cap.position.set(mx, height + 0.38, mz);
  cap.rotation.y = rotY;

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(len + 0.14, 0.14, 0.18), mats.goldRidge);
  ridge.position.set(mx, height + 0.62, mz);
  ridge.rotation.y = rotY;

  parent.add(plinth, body, lip, cap, ridge);
}

/**
 * Builds an authentic Four-Pillar, Three-Pavilion Wooden Ceremonial Paifang Archway
 * (`四柱三楼冲天木牌坊`) with carved stone drum-clamps (`夹杆石`), bracket friezes,
 * true concave swept pavilion roofs, upturned ridge finials, and gilded plaque.
 */
function buildWoodenPaifangArchway(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'fogong_south_paifang';

  const xs = [-7.0, -2.6, 2.6, 7.0];
  xs.forEach((px, i) => {
    const isInner = i === 1 || i === 2;
    const h = isInner ? 9.2 : 7.4;

    // Carved stone drum-clamp base (`夹杆石 / 抱鼓石`)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 1.85), mats.marbleRelief);
    plinth.position.set(px, 0.46, 0);
    for (const dir of [-1, 1]) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.44, 10), mats.whiteMarble);
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(px, 0.86, dir * 0.82);
      g.add(drum);
    }

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, h, 12), mats.lacquerColumn);
    col.position.set(px, 0.92 + h * 0.5, 0);
    col.castShadow = true;

    // Sky-piercing pillar finial (`冲天望柱头`)
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.gildedBronze);
    finial.position.set(px, 0.92 + h + 0.22, 0);

    g.add(plinth, col, finial);
  });

  // 3-Bay Carved Lintels, Miniature Bracket Tiers & True Concave Swept Chinese Pavilion Roofs
  const bays = [
    { x: -4.8, w: 4.6, y: 6.5, roofH: 1.55, isCenter: false },
    { x: 0.0, w: 5.8, y: 8.3, roofH: 1.95, isCenter: true },
    { x: 4.8, w: 4.6, y: 6.5, roofH: 1.55, isCenter: false },
  ];
  for (const b of bays) {
    const lowerLintel = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.54, 0.38), mats.liaoTimber);
    lowerLintel.position.set(b.x, b.y - 0.65, 0);
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.68, 0.44), mats.hexiFrieze);
    frieze.position.set(b.x, b.y, 0);
    const dougongBand = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.28, 0.42, 0.88), mats.dougongBlueGreen);
    dougongBand.position.set(b.x, b.y + 0.52, 0);

    const roofGeo = createChineseHipRoofGeometry(THREE, {
      baseW: b.w + 1.55,
      baseD: 2.55,
      ridgeW: b.w * 0.72,
      height: b.roofH,
      eaveFlare: 0.26,
      cornerLift: 0.42,
      sag: 0.24,
      segU: 8,
      segV: 5,
    });
    const roof = new THREE.Mesh(roofGeo, mats.goldTile);
    roof.position.set(b.x, b.y + 0.70, 0);
    roof.castShadow = true;

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.74, 0.24, 0.24), mats.goldRidge);
    ridge.position.set(b.x, b.y + 0.70 + b.roofH + 0.12, 0);

    // Pair of upturned ridge chiwen terminals (`正脊鸱吻`)
    for (const dir of [-1, 1]) {
      const chiwen = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 6), mats.goldRidge);
      chiwen.position.set(b.x + dir * (b.w * 0.37), b.y + 0.70 + b.roofH + 0.36, 0);
      g.add(chiwen);
    }

    if (b.isCenter && mats.getPlaque) {
      const plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(2.35, 1.05),
        mats.getPlaque('佛宫寺', { isVertical: false })
      );
      plaque.position.set(0, b.y - 0.18, 0.26);
      const pFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.24, 0.16), mats.gildedBronze);
      pFrame.position.set(0, b.y - 0.18, 0.16);
      g.add(pFrame, plaque);
    }

    g.add(lowerLintel, frieze, dougongBand, roof, ridge);
  }

  return g;
}

/**
 * Builds an authentic Liao-Dynasty Carved Octagonal Stone Dharani Sutra Pillar (`辽代八角石经幢`)
 * characteristic of Shanxi Liao Buddhist monasteries.
 */
function buildLiaoStoneDharaniPillar(THREE, mats) {
  const g = new THREE.Group();
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.48, 8), mats.whiteMarble);
  base1.position.y = 0.24;
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.88, 0.65, 8), mats.marbleRelief);
  waist.position.y = 0.80;
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.80, 0.36, 8), mats.marbleRelief);
  lotus.position.y = 1.30;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.56, 2.85, 8), mats.whiteMarble);
  shaft.position.y = 2.90;
  shaft.castShadow = true;
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.22, 0.78, 8), mats.marbleRelief);
  canopy.position.y = 4.65;
  const upperDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.44, 0.78, 8), mats.whiteMarble);
  upperDrum.position.y = 5.32;
  const topCanopy = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.58, 8), mats.marbleRelief);
  topCanopy.position.y = 5.95;
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.gildedBronze);
  jewel.position.y = 6.38;

  g.add(base1, waist, lotus, shaft, canopy, upperDrum, topCanopy, jewel);
  return g;
}

/**
 * Builds a Monumental Imperial Stele Pavilion (`御碑亭`) housing a carved stone stele
 * standing atop a sculpted stone tortoise pedestal (`赑屃驮碑`).
 */
function buildStelePavilion(THREE, mats) {
  const g = new THREE.Group();

  // Square carved stone terrace
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.85, 7.2), mats.whiteMarble);
  base.position.y = 0.425;
  base.receiveShadow = true;
  g.add(base);

  // 4 corner cinnabar columns + polychrome lintels
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.2, 10), mats.lacquerColumn);
      col.position.set(sx * 2.55, 0.85 + 2.1, sz * 2.55);
      col.castShadow = true;
      g.add(col);
    }
  }
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.65, 5.5), mats.hexiFrieze);
  frieze.position.y = 4.72;
  g.add(frieze);

  // Swept square pyramidal grey-tile pavilion roof + gilded apex pearl
  const roofGeo = createChineseHipRoofGeometry(THREE, {
    baseW: 7.8,
    baseD: 7.8,
    ridgeW: 0.35,
    height: 2.9,
    eaveFlare: 0.42,
    cornerLift: 0.68,
    sag: 0.28,
    segU: 8,
    segV: 8,
  });
  const roof = new THREE.Mesh(roofGeo, mats.goldTile);
  roof.position.y = 5.05;
  roof.castShadow = true;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mats.gildedBronze);
  finial.position.y = 8.15;
  g.add(roof, finial);

  // Sculpted Tortoise Pedestal (`赑屃`) + Carved Imperial Stone Stele (`御碑`) inside
  const tortoise = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 8), mats.marbleRelief);
  tortoise.scale.set(0.95, 0.56, 1.42);
  tortoise.position.set(0, 1.25, 0);
  const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), mats.marbleRelief);
  tHead.position.set(0, 1.35, 1.35);
  const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.55, 0.32), mats.whiteMarble);
  tablet.position.set(0, 2.85, 0);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.65, 0.65, 8), mats.marbleRelief);
  cap.scale.set(1.12, 1.0, 0.55);
  cap.position.set(0, 4.28, 0);
  g.add(tortoise, tHead, tablet, cap);

  return g;
}

/**
 * Builds an Axial Carved Stone Temple Lantern (`石经灯幢`) with warm glowing lantern core at dusk/night.
 */
function buildStoneTempleLantern(THREE, mats) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.64, 0.36, 6), mats.whiteMarble);
  base.position.y = 0.18;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.48, 6), mats.whiteMarble);
  shaft.position.y = 1.10;
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.26, 0.22, 6), mats.marbleRelief);
  tray.position.y = 1.95;
  const glowCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.52, 6), mats.lanternPaper);
  glowCore.position.y = 2.32;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.42, 6), mats.marbleRelief);
  roof.position.y = 2.78;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), mats.whiteMarble);
  knob.position.y = 3.04;
  g.add(base, shaft, tray, glowCore, roof, knob);
  return g;
}

/**
 * Generates a sculpted layered Northern Shanxi Hengshan Mountain Range backdrop (`远眺北岳恒山`)
 * with craggy ridges rather than sharp cones!
 */
function buildHengshanMountainBackdrop(THREE, mats) {
  const mtnGroup = new THREE.Group();
  mtnGroup.name = 'distant_hengshan_mountains';

  const buildRidgeArc = ({
    radius,
    arcStart,
    arcEnd,
    baseHeight,
    peakAmp,
    widthRadial,
    segsA,
    segsR,
    seed,
    mat,
  }) => {
    const positions = [];
    const indices = [];
    for (let ia = 0; ia <= segsA; ia++) {
      const ta = ia / segsA;
      const ang = arcStart + (arcEnd - arcStart) * ta;
      // Taper ends softly into the plain
      const endEnvelope = Math.sin(ta * Math.PI);
      const ridgeProfile =
        0.55
        + 0.26 * Math.sin(ta * 13.0 + seed)
        + 0.16 * Math.cos(ta * 29.0 + seed * 1.7)
        + 0.09 * Math.sin(ta * 53.0 + seed * 0.4);
      const crestH = (baseHeight + peakAmp * ridgeProfile) * Math.pow(endEnvelope, 0.55);

      for (let ir = 0; ir <= segsR; ir++) {
        const tr = ir / segsR; // 0 = inner base, 0.5 = crest, 1 = outer base
        const crossEnv = Math.sin(tr * Math.PI);
        const r = radius + (tr - 0.5) * widthRadial;
        const crag = 1.0 + 0.14 * Math.sin(ta * 41.0 + tr * 11.0 + seed);
        const y = Math.max(-4, crestH * Math.pow(crossEnv, 1.35) * crag - 3.5);
        positions.push(Math.sin(ang) * r, y, Math.cos(ang) * r);
      }
    }
    const stride = segsR + 1;
    for (let ia = 0; ia < segsA; ia++) {
      for (let ir = 0; ir < segsR; ir++) {
        const a = ia * stride + ir;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    return mesh;
  };

  // Far high dramatic Hengshan limestone ridge to the North & Northwest/Northeast (-Z)
  mtnGroup.add(
    buildRidgeArc({
      radius: 860,
      arcStart: Math.PI * 0.56,
      arcEnd: Math.PI * 1.44,
      baseHeight: 55,
      peakAmp: 125,
      widthRadial: 320,
      segsA: 64,
      segsR: 8,
      seed: 2.1,
      mat: mats.mountainStone,
    })
  );

  // Midground softer Shanxi loess foothills stepping down toward the Datong basin
  mtnGroup.add(
    buildRidgeArc({
      radius: 640,
      arcStart: Math.PI * 0.62,
      arcEnd: Math.PI * 1.38,
      baseHeight: 24,
      peakAmp: 58,
      widthRadial: 220,
      segsA: 48,
      segsR: 6,
      seed: 5.7,
      mat: mats.mountainFoothill,
    })
  );

  return mtnGroup;
}

export class YingxianPagodaController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.mats = materials;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'yingxian_wooden_pagoda_exhibition_1056';
    this.scene.add(this.rootGroup);

    this._step = 10.0;
    this._time = 0;
    this._zones = {};
    this._pagoda = null;

    this._buildAllZones();
    this.setStep(10.0);
  }

  _buildAllZones() {
    this._buildZone0SiteHorizonAndTempleComplex();
    this._buildZone1To7WoodenPagoda();
  }

  // =========================================================================
  // ZONE 0: Northern Shanxi Plain, Sculpted Hengshan Mountains, Ancient Pines,
  //         Fogong Temple Courtyard, Paifang, Mountain Gate, Bell/Drum Towers,
  //         Liao Stone Dharani Pillars, Stele Pavilions, Stone Lanterns & Daxiong Hall
  // =========================================================================
  _buildZone0SiteHorizonAndTempleComplex() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone0_fogong_temple_and_shanxi_landscape';
    this.rootGroup.add(g);
    this._zones.site = g;

    // Vast Shanxi Loess Plain extending cleanly into distance fog
    const earth = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), mats.earthGround);
    earth.rotation.x = -Math.PI * 0.5;
    earth.position.y = -0.35;
    earth.receiveShadow = true;
    g.add(earth);

    // Temple Precinct Ground Apron
    const precinctGround = new THREE.Mesh(new THREE.PlaneGeometry(520, 560), mats.parkGrass);
    precinctGround.rotation.x = -Math.PI * 0.5;
    precinctGround.position.set(0, -0.20, 0);
    precinctGround.receiveShadow = true;
    g.add(precinctGround);

    // Paved Stone Monastery Courtyard (124m × 198m)
    const court = new THREE.Mesh(new THREE.BoxGeometry(124, 0.34, 198), mats.courtyardPaving);
    court.position.set(0, -0.17, 2);
    court.receiveShadow = true;
    g.add(court);

    // Central Axial Stone Processional Way + Flanking Raised Stone Curbs
    const axialWay = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 228), mats.imperialWalkway);
    axialWay.rotation.x = -Math.PI * 0.5;
    axialWay.position.set(0, 0.04, 12);
    axialWay.receiveShadow = true;
    g.add(axialWay);
    for (const dir of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 182), mats.whiteMarble);
      curb.position.set(dir * 5.95, 0.08, 12);
      g.add(curb);
    }

    // Layered Sculpted Distant Hengshan Mountain Range (`远眺北岳恒山`)
    g.add(buildHengshanMountainBackdrop(THREE, mats));

    // FOGONG TEMPLE COURTYARD ARCHITECTURE (`佛宫寺建筑群`)
    const templeGroup = new THREE.Group();
    templeGroup.name = 'fogong_temple_buildings';

    // Perimeter Monastery Enclosure Walls (X ∈ [-62..+62], Z ∈ [-102..+88])
    const hx = 62;
    const sz = 88;
    const nz = -102;
    addTempleWallSegment(THREE, templeGroup, mats, { x1: -hx, z1: sz, x2: -13, z2: sz });
    addTempleWallSegment(THREE, templeGroup, mats, { x1: 13, z1: sz, x2: hx, z2: sz });
    addTempleWallSegment(THREE, templeGroup, mats, { x1: -hx, z1: nz, x2: hx, z2: nz });
    addTempleWallSegment(THREE, templeGroup, mats, { x1: -hx, z1: sz, x2: -hx, z2: nz });
    addTempleWallSegment(THREE, templeGroup, mats, { x1: hx, z1: sz, x2: hx, z2: nz });

    // South Ceremonial 4-Pillar 3-Pavilion Wooden Paifang Archway (`佛宫寺冲天牌坊`) at Z = +112
    const paifang = buildWoodenPaifangArchway(THREE, mats);
    paifang.position.set(0, 0, 112);
    templeGroup.add(paifang);

    // Fogong Temple Mountain Gate (`佛宫寺山门`) at Z = +88
    const shanmen = buildImperialHall(THREE, mats, {
      name: 'fogong_mountain_gate',
      width: 24,
      depth: 10.5,
      wallHeight: 4.8,
      doubleEave: false,
      hipAndGable: true,
      baysX: 5,
      baysZ: 2,
      roofHeight: 3.8,
      roofMat: mats.goldTile,
      hasSubPlinth: true,
      plinthHeight: 0.9,
      includeLanterns: true,
      plaqueText: '佛宫寺',
      beastCount: 5,
      detailedDougong: true,
    });
    shanmen.position.set(0, 0, sz);
    templeGroup.add(shanmen);

    // Pair of Guardian Lions flanking the Mountain Gate
    for (const dir of [-1, 1]) {
      const lion = buildBronzeLion(THREE, mats, { mirror: dir < 0 });
      lion.position.set(dir * 9.5, 0, sz + 9.0);
      templeGroup.add(lion);
    }

    // Flanking Two-Story Bell Tower (`钟楼`, East) & Drum Tower (`鼓楼`, West) at Z = +56
    for (const dir of [-1, 1]) {
      const tower = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'fogong_bell_tower' : 'fogong_drum_tower',
        width: 11.5,
        depth: 11.5,
        wallHeight: 8.6,
        doubleEave: true,
        hipAndGable: true,
        baysX: 3,
        baysZ: 3,
        roofHeight: 3.6,
        roofMat: mats.goldTile,
        hasSubPlinth: true,
        plinthHeight: 1.4,
        beastCount: 5,
        detailedDougong: true,
      });
      tower.position.set(dir * 31, 0, 56);
      templeGroup.add(tower);
    }

    // Pair of Liao Carved Octagonal Stone Dharani Sutra Pillars (`辽代八角石经幢`) at (±13, 0, +64)
    for (const dir of [-1, 1]) {
      const pillar = buildLiaoStoneDharaniPillar(THREE, mats);
      pillar.position.set(dir * 13.5, 0, 64);
      templeGroup.add(pillar);
    }

    // Pair of Imperial Stele Pavilions (`东西御碑亭`) housing carved steles on tortoise pedestals at (±33, 0, +24)
    for (const dir of [-1, 1]) {
      const kiosk = buildStelePavilion(THREE, mats);
      kiosk.position.set(dir * 33, 0, 24);
      templeGroup.add(kiosk);
    }

    // Monumental Bronze Incense Tripod (`大铜鼎香炉`) centered in the South Forecourt at Z = +45
    const mainBurner = buildIncenseTripod(THREE, mats);
    mainBurner.scale.setScalar(1.38);
    mainBurner.position.set(0, 0, 45);
    templeGroup.add(mainBurner);

    // 8 Carved Stone Temple Lanterns (`石经灯幢`) lining the axial stone processional way
    for (const lz of [72, 54, 38, -46]) {
      for (const dir of [-1, 1]) {
        const sl = buildStoneTempleLantern(THREE, mats);
        sl.position.set(dir * 8.2, 0, lz);
        templeGroup.add(sl);
      }
    }

    // Flanking East & West Monastic Side Galleries (`东西配殿`)
    for (const dir of [-1, 1]) {
      const wing = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'fogong_east_wing' : 'fogong_west_wing',
        width: 34,
        depth: 10.5,
        wallHeight: 4.5,
        doubleEave: false,
        hipAndGable: true,
        baysX: 7,
        baysZ: 2,
        roofHeight: 3.4,
        roofMat: mats.goldTile,
        hasSubPlinth: true,
        plinthHeight: 0.75,
        beastCount: 5,
        detailedDougong: true,
      });
      wing.rotation.y = dir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      wing.position.set(dir * 48, 0, -26);
      templeGroup.add(wing);
    }

    // Daxiong Hall (`大雄宝殿`) at North End (Z = -80) atop a Carved Stone Sumeru Terrace
    const daxiongTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 44,
      depth: 21,
      height: 1.8,
      yBottom: 0,
      balustradeSpacing: 3.6,
      frontGapWidth: 10,
      rearGapWidth: 0,
      includeDragonSpouts: false,
    });
    daxiongTerrace.position.set(0, 0, -80);
    templeGroup.add(daxiongTerrace);

    const daxiongStair = buildImperialStairway(THREE, mats, {
      width: 9.8,
      height: 1.8,
      length: 5.0,
      hasDragonRamp: false,
    });
    daxiongStair.position.set(0, 0, -80 + 10.4);
    templeGroup.add(daxiongStair);

    const daxiongHall = buildImperialHall(THREE, mats, {
      name: 'fogong_daxiong_hall',
      width: 36,
      depth: 15,
      wallHeight: 6.4,
      doubleEave: false,
      hipAndGable: true,
      baysX: 7,
      baysZ: 3,
      roofHeight: 5.2,
      roofMat: mats.goldTile,
      hasSubPlinth: false,
      includeLanterns: true,
      plaqueText: '大雄宝殿',
      beastCount: 7,
      detailedDougong: true,
    });
    daxiongHall.position.set(0, 1.8, -80);
    templeGroup.add(daxiongHall);

    templeGroup.userData.restY = 0;
    g.add(templeGroup);
    this._zones.templeComplex = templeGroup;

    // 180+ INSTANCED ANCIENT SHANXI PINES (`古松柏林`) surrounding Fogong Temple
    const treeCoords = [];
    for (let gx = -180; gx <= 180; gx += 18) {
      for (let gz = -170; gz <= 170; gz += 18) {
        const jx = gx + (((gx * 13 + gz * 7) % 9) - 4);
        const jz = gz + (((gx * 17 + gz * 11) % 9) - 4);
        if (Math.abs(jx) < 68 && jz > -108 && jz < 96) continue;
        if (Math.abs(jx) < 18 && jz >= 96) continue;
        const sc = 0.8 + (Math.abs(gx * 7 + gz * 13) % 7) * 0.09;
        treeCoords.push([jx, jz, sc]);
      }
    }
    for (const [px, pz, sc] of [
      [-45, 74, 1.15], [45, 74, 1.12],
      [-47, 38, 1.05], [47, 38, 1.08],
      [-47, 8, 0.98], [47, 8, 1.02],
      [-45, -64, 1.18], [45, -64, 1.14],
    ]) {
      treeCoords.push([px, pz, sc]);
    }

    const trunkGeo = new THREE.CylinderGeometry(0.26, 0.44, 4.6, 6);
    const lowGeo = new THREE.DodecahedronGeometry(2.5, 1);
    lowGeo.scale(1.18, 0.68, 1.18);
    const midGeo = new THREE.DodecahedronGeometry(1.9, 1);
    midGeo.scale(1.08, 0.76, 1.08);
    const topGeo = new THREE.DodecahedronGeometry(1.25, 1);
    topGeo.scale(0.95, 0.82, 0.95);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, treeCoords.length);
    const lowInst = new THREE.InstancedMesh(lowGeo, mats.pineFoliage, treeCoords.length);
    const midInst = new THREE.InstancedMesh(midGeo, mats.pineFoliage, treeCoords.length);
    const topInst = new THREE.InstancedMesh(topGeo, mats.pineFoliage, treeCoords.length);
    lowInst.castShadow = true;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    treeCoords.forEach(([x, z, s], i) => {
      const yaw = i * 1.17;
      dummy.position.set(x, 2.3 * s, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 4.4 * s, z);
      dummy.updateMatrix();
      lowInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + Math.sin(yaw) * 0.2, 5.8 * s, z + Math.cos(yaw) * 0.2);
      dummy.rotation.set(0, yaw + 0.9, 0);
      dummy.updateMatrix();
      midInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 7.0 * s, z);
      dummy.rotation.set(0, yaw + 1.8, 0);
      dummy.updateMatrix();
      topInst.setMatrixAt(i, dummy.matrix);

      col.setHex(0x344d33).offsetHSL(0, 0, ((i % 5) - 2) * 0.025);
      lowInst.setColorAt(i, col);
      col.offsetHSL(0, 0, 0.02);
      midInst.setColorAt(i, col);
      col.offsetHSL(0, 0, 0.025);
      topInst.setColorAt(i, col);
    });
    for (const inst of [trunkInst, lowInst, midInst, topInst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
    }
    g.add(trunkInst, lowInst, midInst, topInst);
  }

  // =========================================================================
  // ZONES 1–7: HERO CENTERPIECE — YINGXIAN WOODEN PAGODA (`释迦塔 · 67.31m`)
  // =========================================================================
  _buildZone1To7WoodenPagoda() {
    const { THREE, mats } = this;
    const pagoda = buildYingxianWoodenPagoda(THREE, mats);
    pagoda.position.set(0, 0, 0);
    this.rootGroup.add(pagoda);
    this._pagoda = pagoda;
  }

  // =========================================================================
  // Chronological Construction Kinematics (`step` ∈ [0.0 .. 10.0])
  // =========================================================================
  setStep(stepVal) {
    const step = Math.max(0, Math.min(10, Number(stepVal) || 0));
    this._step = step;

    animateRisingGroup(
      this._zones.templeComplex,
      rangeProgress(step, 0.3, 1.3),
      { scaleY: true }
    );

    if (this._pagoda && this._pagoda.userData) {
      const {
        platformGroup,
        story1Group,
        story2Group,
        story3Group,
        story4Group,
        story5Group,
        spireGroup,
      } = this._pagoda.userData;

      animateRisingGroup(platformGroup, rangeProgress(step, 1.2, 2.3), { scaleY: true });
      animateRisingGroup(story1Group, rangeProgress(step, 2.2, 3.8), { scaleY: true });
      animateRisingGroup(story2Group, rangeProgress(step, 3.7, 5.1), { scaleY: false, dropOffset: 7.0 });
      animateRisingGroup(story3Group, rangeProgress(step, 5.0, 6.4), { scaleY: false, dropOffset: 7.5 });
      animateRisingGroup(story4Group, rangeProgress(step, 6.3, 7.6), { scaleY: false, dropOffset: 8.0 });
      animateRisingGroup(story5Group, rangeProgress(step, 7.5, 8.9), { scaleY: false, dropOffset: 9.0 });
      animateRisingGroup(spireGroup, rangeProgress(step, 8.8, 9.85), { scaleY: false, dropOffset: 11.0 });
    }

    return this._step;
  }

  getStep() {
    return this._step;
  }

  /**
   * Subtle ambient animation: gentle northern Shanxi breeze swaying all 48 hanging pagoda wind-bells (`风铎`).
   */
  update(dt = 0) {
    if (!dt || !this._pagoda?.userData?.windBells) return;
    this._time += Math.min(dt, 0.05);
    const bells = this._pagoda.userData.windBells;
    const t = this._time;
    for (let i = 0; i < bells.length; i++) {
      const b = bells[i];
      const ph = b.userData.phase || 0;
      b.rotation.z = Math.sin(t * 1.9 + ph) * 0.065 + Math.sin(t * 3.1 + ph * 1.7) * 0.025;
    }
  }
}
