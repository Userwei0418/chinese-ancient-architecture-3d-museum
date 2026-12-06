/**
 * Forbidden City (紫禁城 · 1406–1420) High-Detail Modular 3D Architectural Complex & Construction Kinematics
 *
 * Coordinate System (meters, centered around Hall of Supreme Harmony):
 *   - North is -Z, South is +Z, East is +X, West is -X
 *   - Imperial Central Axis runs along X = 0 from Meridian Gate (+Z = 168) to Gate of Divine Prowess (-Z = -268)
 *
 * Zones with Progressive Construction Kinematics (`setStep(0..10)`):
 *   Zone 0 (0.0–1.0): Imperial Ground Plane, Golden Water River & Marble Banks, Outer Moat & Bridges, Jingshan Hill & Beijing Context
 *   Zone 1 (1.0–2.4): Three-Tiered "土"-Shaped White Marble Sumeru Terrace (三台与千龙吐水) & Stepped Dragon-Ramp Stairways
 *   Zone 2 (2.2–3.8): Battered City Walls with Crenellations, 4 Corner Watchtowers (角楼), Marble Huabiao & Vaulted Meridian Gate (午门)
 *   Zone 3 (3.6–5.2): Five Hollow-Arch Marble Bridges, Gate of Supreme Harmony (太和门), Bronze Lions, Rank Markers & Corridors
 *   Zone 4 (5.0–6.8): Timber Colonnade, 3D Dougong Brackets, Rafters, Lattice Doors & Throne Sanctuary of the Three Great Halls
 *   Zone 5 (6.6–8.2): Swept Golden Glazed Roofs, Chiwen Dragons, Mythical Roof Beasts & Danbi Ceremonial Treasures
 *   Zone 6 (8.0–9.6): Inner Court Three Palaces (乾清门至坤宁宫), Imperial Garden Pavilions/Rockeries/Cypresses & Vaulted Shenwumen
 */

import {
  buildImperialHall,
  buildCornerWatchtower,
  buildMarbleTerraceTier,
  buildImperialStairway,
  buildMarbleBridge,
} from './roof_builder.js';
import {
  buildHuabiaoColumn,
  buildBronzeLion,
  buildGildedVat,
  buildBronzeCrane,
  buildBronzeTortoise,
  buildIncenseTripod,
  buildSundial,
  buildJialiang,
  buildScholarRock,
} from './sculpt_props.js';
import { emitSharedInstancedForest } from '../shared_assets/botanical_kit.js';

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

/**
 * Helper: Builds a recessed semicircular barrel-vaulted fortress archway (券门洞)
 * fitted with an authentic 9x9=81 gilded-stud vermilion palace gate door (`mats.palaceGateDoor`).
 */
function buildVaultedGatePortal(THREE, mats, {
  archW = 5.6,
  archH = 7.4,
  depth = 22.4,
} = {}) {
  const g = new THREE.Group();
  const r = archW * 0.5;
  const springY = archH - r;

  // 1. Extruded dark vaulted tunnel interior
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, springY);
  shape.absarc(0, springY, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.closePath();

  const tunnelGeo = new THREE.ExtrudeGeometry(shape, {
    depth: depth + 0.4,
    bevelEnabled: false,
  });
  tunnelGeo.translate(0, 0, -(depth + 0.4) * 0.5);
  const tunnel = new THREE.Mesh(tunnelGeo, mats.darkTimber);
  g.add(tunnel);

  // 2. White marble carved arch surround ring & stone threshold piers on front & back faces
  const outerR = r + 0.52;
  const ringShape = new THREE.Shape();
  ringShape.moveTo(-outerR, 0);
  ringShape.lineTo(-outerR, springY);
  ringShape.absarc(0, springY, outerR, Math.PI, 0, true);
  ringShape.lineTo(outerR, 0);
  ringShape.lineTo(r, 0);
  ringShape.lineTo(r, springY);
  ringShape.absarc(0, springY, r, 0, Math.PI, false);
  ringShape.lineTo(-r, 0);
  ringShape.closePath();

  const ringGeo = new THREE.ExtrudeGeometry(ringShape, { depth: 0.42, bevelEnabled: false });
  for (const zDir of [-1, 1]) {
    const ring = new THREE.Mesh(ringGeo, mats.whiteMarble);
    ring.position.z = zDir * (depth * 0.5 + 0.02) - (zDir < 0 ? 0.42 : 0);
    g.add(ring);

    // Recessed vermilion gate doors with 81 gilded brass studs (九路九行八十一颗门钉)
    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(archW - 0.16, springY + r * 0.35),
      mats.palaceGateDoor
    );
    door.position.set(0, (springY + r * 0.35) * 0.5, zDir * (depth * 0.5 - 2.2));
    if (zDir < 0) door.rotation.y = Math.PI;
    g.add(door);
  }

  return g;
}

/**
 * Helper: Adds instanced fortress battlements (城墙雉堞女墙垛口) along a straight line segment.
 */
function addWallBattlements(THREE, parent, mats, {
  x1,
  z1,
  x2,
  z2,
  yTop,
  offsetNormalX = 0,
  offsetNormalZ = 0,
  merlonSpacing = 3.2,
} = {}) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const count = Math.max(2, Math.floor(len / merlonSpacing));
  const rotY = -Math.atan2(dz, dx);

  const merlonGeo = new THREE.BoxGeometry(1.75, 1.15, 0.55);
  const capGeo = new THREE.BoxGeometry(1.9, 0.24, 0.72);
  const mInst = new THREE.InstancedMesh(merlonGeo, mats.vermilionWall, count);
  const cInst = new THREE.InstancedMesh(capGeo, mats.goldRidge, count);
  mInst.castShadow = true;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const px = x1 + dx * t + offsetNormalX;
    const pz = z1 + dz * t + offsetNormalZ;
    dummy.position.set(px, yTop + 0.58, pz);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    mInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, yTop + 1.24, pz);
    dummy.updateMatrix();
    cInst.setMatrixAt(i, dummy.matrix);
  }
  mInst.instanceMatrix.needsUpdate = true;
  cInst.instanceMatrix.needsUpdate = true;
  mInst.computeBoundingSphere();
  cInst.computeBoundingSphere();
  parent.add(mInst, cInst);
}

export class ForbiddenCityController {
  constructor({ THREE, scene, materials, waterNormal }) {
    this.THREE = THREE;
    this.scene = scene;
    this.mats = materials;
    this.waterNormal = waterNormal;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'forbidden_city_1420';
    this.scene.add(this.rootGroup);

    this._step = 10.0;
    this._zones = {};
    this._halls = {};
    this._waterMeshes = [];

    this._buildAllZones();
    this.setStep(10.0);
  }

  _buildAllZones() {
    this._buildZone0GroundWaterAndBeijing();
    this._buildZone1MarbleTerraces();
    this._buildZone2WallsWatchtowersAndMeridianGate();
    this._buildZone3GoldenWaterBridgesTaihemenAndCorridors();
    this._buildZone4And5ThreeGreatHalls();
    this._buildZone6InnerCourtAndImperialGarden();
  }

  // =========================================================================
  // ZONE 0: Ground Plane, Courtyard Paving, Golden Water River & Marble Banks,
  //         Outer Moat & Bridges, Jingshan Hill Backdrop & Beijing Context
  // =========================================================================
  _buildZone0GroundWaterAndBeijing() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone0_site_and_beijing';
    this.rootGroup.add(g);
    this._zones.site = g;

    // Vast Beijing Earth Horizon Plane
    const earth = new THREE.Mesh(
      new THREE.PlaneGeometry(3600, 3600),
      mats.earthGround
    );
    earth.rotation.x = -Math.PI * 0.5;
    earth.position.y = -0.35;
    earth.receiveShadow = true;
    g.add(earth);

    // Outer Imperial Moat (筒子河) surrounding the palace walls
    const moatOuterW = 392;
    const moatOuterD = 520;
    const moatMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(moatOuterW, moatOuterD),
      mats.water
    );
    moatMesh.rotation.x = -Math.PI * 0.5;
    moatMesh.position.set(0, -0.18, -50);
    moatMesh.receiveShadow = true;
    g.add(moatMesh);
    this._waterMeshes.push(moatMesh);

    // Stone Moat Embankment Retaining Curbs around outer perimeter
    const bankOuter = new THREE.Mesh(new THREE.BoxGeometry(322, 0.65, 450), mats.stoneBase);
    bankOuter.position.set(0, -0.32, -50);
    bankOuter.receiveShadow = true;
    g.add(bankOuter);

    // Palace Interior Stone-Paved Ground Platform (inside the city walls)
    const innerGround = new THREE.Mesh(
      new THREE.BoxGeometry(316, 0.52, 444),
      mats.courtyardPaving
    );
    innerGround.position.set(0, -0.25, -50);
    innerGround.receiveShadow = true;
    g.add(innerGround);

    // Central Axial Imperial Stoneway (中轴御道) with raised marble side curbs
    const axialPath = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 456),
      mats.imperialWalkway
    );
    axialPath.rotation.x = -Math.PI * 0.5;
    axialPath.position.set(0, 0.04, -46);
    axialPath.receiveShadow = true;
    g.add(axialPath);

    for (const dir of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 442), mats.whiteMarble);
      curb.position.set(dir * 7.45, 0.07, -50);
      curb.receiveShadow = true;
      g.add(curb);
    }

    // Outer Moat Stone Approach Bridges at South (午门外) & North (神武门外)
    const northMoatBridge = buildMarbleBridge(THREE, mats, {
      width: 14,
      span: 38,
      archRise: 1.85,
    });
    northMoatBridge.position.set(0, -0.1, -291);
    g.add(northMoatBridge);

    // Southern Imperial Avenue Approach outside Meridian Gate
    const southCauseway = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.65, 54),
      mats.courtyardPaving
    );
    southCauseway.position.set(0, -0.32, 200);
    southCauseway.receiveShadow = true;
    g.add(southCauseway);

    // Inner Golden Water River (内金水河) — bow-shaped curved canal at Z ≈ +126
    const canalShape = new THREE.Shape();
    const canalPts = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const x = -112 + u * 224;
      const bow = Math.cos((u - 0.5) * Math.PI) * 14;
      canalPts.push([x, bow]);
    }
    canalShape.moveTo(canalPts[0][0], canalPts[0][1] - 7.6);
    for (let i = 1; i < canalPts.length; i++) {
      canalShape.lineTo(canalPts[i][0], canalPts[i][1] - 7.6);
    }
    for (let i = canalPts.length - 1; i >= 0; i--) {
      canalShape.lineTo(canalPts[i][0], canalPts[i][1] + 7.6);
    }
    canalShape.closePath();

    const canalGeo = new THREE.ShapeGeometry(canalShape);
    canalGeo.rotateX(-Math.PI * 0.5);
    const canalMesh = new THREE.Mesh(canalGeo, mats.water);
    canalMesh.position.set(0, 0.06, 126);
    canalMesh.receiveShadow = true;
    g.add(canalMesh);
    this._waterMeshes.push(canalMesh);

    // Carved White Marble Embankment Borders & Instanced Posts along both sides of the Golden Water River
    const bankCurveNorth = new THREE.CatmullRomCurve3(
      canalPts.map(([x, bow]) => new THREE.Vector3(x, 0.42, 126 - (bow + 7.65)))
    );
    const bankCurveSouth = new THREE.CatmullRomCurve3(
      canalPts.map(([x, bow]) => new THREE.Vector3(x, 0.42, 126 - (bow - 7.65)))
    );
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(bankCurveNorth, 44, 0.48, 6, false), mats.whiteMarble),
      new THREE.Mesh(new THREE.TubeGeometry(bankCurveSouth, 44, 0.48, 6, false), mats.whiteMarble)
    );

    const bankPosts = [];
    for (const curve of [bankCurveNorth, bankCurveSouth]) {
      for (let i = 0; i <= 36; i++) {
        const pt = curve.getPoint(i / 36);
        // Leave openings where the 5 marble bridges land
        if (Math.abs(pt.x) < 4.8 || Math.abs(Math.abs(pt.x) - 16) < 3.6 || Math.abs(Math.abs(pt.x) - 32) < 3.1) {
          continue;
        }
        bankPosts.push(pt);
      }
    }
    const bPostGeo = new THREE.BoxGeometry(0.30, 1.15, 0.30);
    const bPostInst = new THREE.InstancedMesh(bPostGeo, mats.marbleRelief, bankPosts.length);
    const dummy = new THREE.Object3D();
    bankPosts.forEach((pt, idx) => {
      dummy.position.set(pt.x, 0.72, pt.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bPostInst.setMatrixAt(idx, dummy.matrix);
    });
    bPostInst.instanceMatrix.needsUpdate = true;
    bPostInst.computeBoundingSphere();
    g.add(bPostInst);

    // North Backdrop: Jingshan Five-Peak Ridge (景山五峰叠翠 · 周赏、观妙、万春、辑芳、富揽)
    const jingshanGroup = new THREE.Group();
    jingshanGroup.position.set(0, 0, -405);

    const summitSpecs = [
      { x: 0, z: 0, h: 38.5, rx: 56, rz: 46, s: 1.0, plaque: '万春亭' },
      { x: -64, z: 2, h: 26.8, rx: 46, rz: 40, s: 0.74, plaque: '辑芳亭' },
      { x: 64, z: 2, h: 26.8, rx: 46, rz: 40, s: 0.74, plaque: '观妙亭' },
      { x: -118, z: 5, h: 16.2, rx: 40, rz: 36, s: 0.62, plaque: '富揽亭' },
      { x: 118, z: 5, h: 16.2, rx: 40, rz: 36, s: 0.62, plaque: '周赏亭' },
    ];

    const jingshanHeightAt = (lx, lz) => {
      // Base East-West ridge spine connecting the five peaks + individual summit domes
      const spine =
        11.5 * Math.exp(-(lx * lx) / (2 * 132 * 132) - (lz * lz) / (2 * 44 * 44));
      let peakSum = 0;
      for (const pk of summitSpecs) {
        const dx = (lx - pk.x) / pk.rx;
        const dz = (lz - pk.z) / pk.rz;
        peakSum = Math.max(peakSum, pk.h * Math.exp(-0.82 * (dx * dx + dz * dz)));
      }
      const rawH = Math.max(spine, peakSum * 0.86 + spine * 0.28);
      // Smoothly feather outer skirt to ground zero
      const edgeX = Math.max(0, 1 - Math.pow(Math.abs(lx) / 215, 4));
      const edgeZ = Math.max(0, 1 - Math.pow(Math.abs(lz) / 86, 4));
      return rawH * edgeX * edgeZ;
    };

    const hillGeo = new THREE.PlaneGeometry(440, 176, 88, 36);
    hillGeo.rotateX(-Math.PI * 0.5);
    const hPos = hillGeo.attributes.position;
    for (let i = 0; i < hPos.count; i++) {
      const vx = hPos.getX(i);
      const vz = hPos.getZ(i);
      hPos.setY(i, jingshanHeightAt(vx, vz) - 0.08);
    }
    hillGeo.computeVertexNormals();
    const hillMesh = new THREE.Mesh(hillGeo, mats.jingshanTerrain || mats.cypressFoliage);
    hillMesh.receiveShadow = true;
    hillMesh.castShadow = true;
    jingshanGroup.add(hillMesh);

    for (const sp of summitSpecs) {
      const summitY = jingshanHeightAt(sp.x, sp.z) - 0.35;
      const pav = buildImperialHall(THREE, mats, {
        name: 'jingshan_pavilion',
        width: 11 * sp.s,
        depth: 11 * sp.s,
        wallHeight: 4.2 * sp.s,
        doubleEave: sp.s > 0.9,
        pyramidal: true,
        baysX: 3,
        baysZ: 3,
        roofHeight: 4.5 * sp.s,
        roofMat: sp.s > 0.9 ? mats.goldTile : mats.greenTile,
        hasSubPlinth: true,
        plinthHeight: 0.95,
        plaqueText: sp.plaque,
        beastCount: 3,
        detailedDougong: false,
      });
      pav.position.set(sp.x, summitY, sp.z);
      jingshanGroup.add(pav);
    }

    // Wooded Jingshan Slope Cypresses (`景山苍柏林`)
    const jingshanTreeSpots = [];
    for (let i = 0; i < 84; i++) {
      const tx = -152 + ((i * 37) % 305);
      const tz = -38 + ((i * 23) % 88);
      let nearPav = false;
      for (const sp of summitSpecs) {
        if (Math.hypot(tx - sp.x, tz - sp.z) < 11.5 * sp.s + 4.5) {
          nearPav = true;
          break;
        }
      }
      if (nearPav) continue;
      const ty = jingshanHeightAt(tx, tz);
      if (ty < 1.8) continue;
      jingshanTreeSpots.push([tx, ty - 0.25, tz, 1.05 + (i % 4) * 0.18]);
    }
    emitSharedInstancedForest(THREE, jingshanGroup, jingshanTreeSpots, {
      species: 'cypress',
      materials: mats,
      castShadow: false,
      receiveShadow: true,
    });

    g.add(jingshanGroup);

    // Outer Beijing Siheyuan / Hutong Context Blocks (InstancedMesh)
    const contextCoords = [];
    for (let gx = -520; gx <= 520; gx += 46) {
      for (let gz = -480; gz <= 420; gz += 46) {
        if (Math.abs(gx) < 228 && gz > -325 && gz < 228) continue;
        if (Math.abs(gx) < 210 && gz <= -325) continue;
        if (Math.hypot(gx, gz + 50) > 620) continue;
        contextCoords.push([gx, gz]);
      }
    }
    const wallBox = new THREE.BoxGeometry(26, 4.2, 16);
    const roofPrism = new THREE.ConeGeometry(16, 3.6, 4);
    roofPrism.rotateY(Math.PI * 0.25);
    roofPrism.scale(1.2, 1, 0.78);

    const wallInst = new THREE.InstancedMesh(wallBox, mats.hutongWall, contextCoords.length);
    const roofInst = new THREE.InstancedMesh(roofPrism, mats.greyTile, contextCoords.length);
    contextCoords.forEach(([x, z], i) => {
      const rot = ((i * 7) % 2) * (Math.PI * 0.5);
      const sc = 0.85 + ((i * 13) % 5) * 0.08;
      dummy.position.set(x + ((i * 19) % 9) - 4, 2.1 * sc, z + ((i * 23) % 9) - 4);
      dummy.rotation.set(0, rot, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      wallInst.setMatrixAt(i, dummy.matrix);

      dummy.position.y = 4.2 * sc + 1.8 * sc;
      dummy.updateMatrix();
      roofInst.setMatrixAt(i, dummy.matrix);
    });
    wallInst.instanceMatrix.needsUpdate = true;
    roofInst.instanceMatrix.needsUpdate = true;
    wallInst.computeBoundingSphere();
    roofInst.computeBoundingSphere();
    g.add(wallInst, roofInst);
  }

  // =========================================================================
  // ZONE 1: Three-Tiered "土"-Shaped White Marble Sumeru Terrace (三台与千龙吐水)
  //         for the Three Great Halls (太和殿、中和殿、保和殿)
  // =========================================================================
  _buildZone1MarbleTerraces() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone1_marble_terraces';
    this.rootGroup.add(g);
    this._zones.terraces = g;

    const tierHeights = [2.6, 2.5, 2.5]; // Total 7.6 m elevation
    const tiers = [];

    let accumY = 0;
    for (let t = 0; t < 3; t++) {
      const tierGroup = new THREE.Group();
      tierGroup.name = `marble_tier_${t + 1}`;
      const inset = t * 5.2;
      const h = tierHeights[t];

      // South broad terrace (Taihedian + ceremonial forecourt Danbi)
      const southPart = buildMarbleTerraceTier(THREE, mats, {
        width: 82 - inset * 2,
        depth: 54 - inset * 1.5,
        height: h,
        yBottom: accumY,
        balustradeSpacing: 3.8,
        frontGapWidth: 18 - t * 2,
        rearGapWidth: 26,
        includeDragonSpouts: true,
      });
      southPart.position.set(0, 0, 5);
      tierGroup.add(southPart);

      // Middle waist terrace (Zhonghedian)
      const midPart = buildMarbleTerraceTier(THREE, mats, {
        width: 48 - inset * 1.6,
        depth: 32,
        height: h,
        yBottom: accumY,
        balustradeSpacing: 3.8,
        frontGapWidth: 26,
        rearGapWidth: 26,
        includeDragonSpouts: true,
      });
      midPart.position.set(0, 0, -40);
      tierGroup.add(midPart);

      // North terrace (Baohedian)
      const northPart = buildMarbleTerraceTier(THREE, mats, {
        width: 70 - inset * 1.8,
        depth: 42 - inset * 1.4,
        height: h,
        yBottom: accumY,
        balustradeSpacing: 3.8,
        frontGapWidth: 26,
        rearGapWidth: 14,
        includeDragonSpouts: true,
      });
      northPart.position.set(0, 0, -78);
      tierGroup.add(northPart);

      tierGroup.userData.restY = 0;
      g.add(tierGroup);
      tiers.push(tierGroup);
      accumY += h;
    }

    // Grand Front Ceremonial Stairways & Carved Cloud-Dragon Ramp (丹陛御路大石雕)
    const frontMainStair = buildImperialStairway(THREE, mats, {
      width: 16.5,
      height: 7.6,
      length: 19.5,
      hasDragonRamp: true,
    });
    frontMainStair.position.set(0, 0, 32);
    g.add(frontMainStair);

    // Flanking East & West Front Stairways
    for (const dir of [-1, 1]) {
      const sideStair = buildImperialStairway(THREE, mats, {
        width: 7.4,
        height: 7.6,
        length: 16.5,
        hasDragonRamp: false,
      });
      sideStair.position.set(dir * 21.5, 0, 32);
      g.add(sideStair);
    }

    // Rear Baohedian Colossal Cloud-Dragon Carved Marble Ramp (保和殿后云龙大石雕)
    const rearStair = buildImperialStairway(THREE, mats, {
      width: 12.5,
      height: 7.6,
      length: 17.5,
      hasDragonRamp: true,
    });
    rearStair.rotation.y = Math.PI;
    rearStair.position.set(0, 0, -99);
    g.add(rearStair);

    this._zones.terraceTiers = tiers;
  }

  // =========================================================================
  // ZONE 2: Battered City Walls with Crenellations, 4 Corner Watchtowers (角楼),
  //         White Marble Huabiao (华表), & Barrel-Vaulted Meridian Gate (午门)
  // =========================================================================
  _buildZone2WallsWatchtowersAndMeridianGate() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone2_walls_and_meridian_gate';
    this.rootGroup.add(g);
    this._zones.wallsAndWumen = g;

    const wallH = 9.2;
    const wallT = 6.4;
    const halfX = 155;
    const southZ = 170;
    const northZ = -268;
    const wallSpanZ = southZ - northZ;
    const midZ = (southZ + northZ) * 0.5;

    // East & West Battered Perimeter Walls + Stone Plinth + Battlements (紫禁城东西城墙与垛口)
    for (const dir of [-1, 1]) {
      const stonePlinth = new THREE.Mesh(
        new THREE.BoxGeometry(wallT + 1.2, 1.15, wallSpanZ),
        mats.stoneBase
      );
      stonePlinth.position.set(dir * halfX, 0.575, midZ);
      stonePlinth.receiveShadow = true;

      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(wallT, wallH - 1.15, wallSpanZ),
        mats.vermilionWall
      );
      wall.position.set(dir * halfX, 1.15 + (wallH - 1.15) * 0.5, midZ);
      wall.castShadow = true;
      wall.receiveShadow = true;

      const coping = new THREE.Mesh(
        new THREE.BoxGeometry(wallT + 0.7, 0.45, wallSpanZ),
        mats.goldRidge
      );
      coping.position.set(dir * halfX, wallH + 0.22, midZ);
      g.add(stonePlinth, wall, coping);

      // Outer crenellated battlements along East & West walls
      addWallBattlements(THREE, g, mats, {
        x1: dir * halfX,
        z1: northZ + 14,
        x2: dir * halfX,
        z2: southZ - 14,
        yTop: wallH + 0.3,
        offsetNormalX: dir * (wallT * 0.5 - 0.35),
        merlonSpacing: 3.8,
      });

      // East Glorious Gate (东华门) & West Glorious Gate (西华门) gatehouses
      const sideGate = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'donghuamen' : 'xihuamen',
        width: 24,
        depth: 12,
        wallHeight: 5.5,
        doubleEave: false,
        hipAndGable: true,
        baysX: 5,
        baysZ: 3,
        roofHeight: 4.8,
        hasSubPlinth: false,
        plaqueText: dir > 0 ? '东华门' : '西华门',
        beastCount: 5,
      });
      sideGate.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      sideGate.position.set(dir * halfX, wallH + 0.4, 10);
      g.add(sideGate);
    }

    // South Wall Wings (left/right of Meridian Gate) & North Wall Wings (left/right of Shenwumen)
    const southWingW = 92;
    for (const dir of [-1, 1]) {
      const sPlinth = new THREE.Mesh(new THREE.BoxGeometry(southWingW, 1.15, wallT + 1.2), mats.stoneBase);
      sPlinth.position.set(dir * (halfX - southWingW * 0.5), 0.575, southZ);
      const sWall = new THREE.Mesh(
        new THREE.BoxGeometry(southWingW, wallH - 1.15, wallT),
        mats.vermilionWall
      );
      sWall.position.set(dir * (halfX - southWingW * 0.5), 1.15 + (wallH - 1.15) * 0.5, southZ);
      sWall.castShadow = true;
      const sCoping = new THREE.Mesh(new THREE.BoxGeometry(southWingW, 0.45, wallT + 0.7), mats.goldRidge);
      sCoping.position.set(dir * (halfX - southWingW * 0.5), wallH + 0.22, southZ);
      g.add(sPlinth, sWall, sCoping);

      addWallBattlements(THREE, g, mats, {
        x1: dir * (halfX - southWingW + 6),
        z1: southZ,
        x2: dir * (halfX - 12),
        z2: southZ,
        yTop: wallH + 0.3,
        offsetNormalZ: wallT * 0.5 - 0.35,
        merlonSpacing: 3.6,
      });

      const nWallW = 128;
      const nPlinth = new THREE.Mesh(new THREE.BoxGeometry(nWallW, 1.15, wallT + 1.2), mats.stoneBase);
      nPlinth.position.set(dir * (halfX - nWallW * 0.5), 0.575, northZ);
      const nWall = new THREE.Mesh(
        new THREE.BoxGeometry(nWallW, wallH - 1.15, wallT),
        mats.vermilionWall
      );
      nWall.position.set(dir * (halfX - nWallW * 0.5), 1.15 + (wallH - 1.15) * 0.5, northZ);
      nWall.castShadow = true;
      const nCoping = new THREE.Mesh(new THREE.BoxGeometry(nWallW, 0.45, wallT + 0.7), mats.goldRidge);
      nCoping.position.set(dir * (halfX - nWallW * 0.5), wallH + 0.22, northZ);
      g.add(nPlinth, nWall, nCoping);

      addWallBattlements(THREE, g, mats, {
        x1: dir * (halfX - nWallW + 6),
        z1: northZ,
        x2: dir * (halfX - 12),
        z2: northZ,
        yTop: wallH + 0.3,
        offsetNormalZ: -(wallT * 0.5 - 0.35),
        merlonSpacing: 3.6,
      });
    }

    // Four Iconic Museum-Grade Corner Watchtowers (紫禁城四座角楼)
    const corners = [
      [halfX, southZ, 'watchtower_se'],
      [-halfX, southZ, 'watchtower_sw'],
      [halfX, northZ, 'watchtower_ne'],
      [-halfX, northZ, 'watchtower_nw'],
    ];
    for (const [cx, cz, nm] of corners) {
      const wt = buildCornerWatchtower(THREE, mats, { name: nm });
      wt.position.set(cx, 0, cz);
      g.add(wt);
    }

    // Pair of Ornamental White Marble Huabiao Columns (汉白玉盘龙华表) flanking Meridian Gate South Approach
    for (const dir of [-1, 1]) {
      const huabiao = buildHuabiaoColumn(THREE, mats, { scale: 1.05 });
      huabiao.position.set(dir * 22, 0, 206);
      g.add(huabiao);
    }

    // MONUMENTAL MERIDIAN GATE (午门 · 五凤楼) at Z = +168
    const wumen = new THREE.Group();
    wumen.name = 'meridian_gate_wumen';
    wumen.position.set(0, 0, 168);

    // Massive U-shaped vermilion masonry fortress platform with stone plinth (凹字形墩台)
    const mainFoot = new THREE.Mesh(new THREE.BoxGeometry(90, 1.3, 24), mats.stoneBase);
    mainFoot.position.set(0, 0.65, 0);
    mainFoot.receiveShadow = true;

    const mainBase = new THREE.Mesh(new THREE.BoxGeometry(88, 10.2, 22), mats.vermilionWall);
    mainBase.position.set(0, 1.3 + 5.1, 0);
    mainBase.castShadow = true;
    mainBase.receiveShadow = true;
    wumen.add(mainFoot, mainBase);

    // White marble parapet terrace capping the Meridian Gate main platform
    const wumenTopTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 86,
      depth: 21.4,
      height: 0.75,
      yBottom: 11.4,
      balustradeSpacing: 3.6,
      frontGapWidth: 0,
      rearGapWidth: 0,
      includeDragonSpouts: true,
    });
    wumen.add(wumenTopTerrace);

    // Three True Barrel-Vaulted Archway Portals with 81-Stud Crimson Doors (三座券门洞与朱门)
    for (const ax of [-13.5, 0, 13.5]) {
      const portal = buildVaultedGatePortal(THREE, mats, {
        archW: ax === 0 ? 6.6 : 5.0,
        archH: ax === 0 ? 8.2 : 7.0,
        depth: 22.2,
      });
      portal.position.set(ax, 0, 0);
      wumen.add(portal);
    }

    // Forward-projecting East & West Que Wings (雁翅墩台) forming the iconic "凹" U-shape
    for (const dir of [-1, 1]) {
      const wingFoot = new THREE.Mesh(new THREE.BoxGeometry(17.4, 1.3, 43.4), mats.stoneBase);
      wingFoot.position.set(dir * 52, 0.65, 14);
      const wingBase = new THREE.Mesh(new THREE.BoxGeometry(16, 10.0, 42), mats.vermilionWall);
      wingBase.position.set(dir * 52, 1.3 + 5.0, 14);
      wingBase.castShadow = true;
      wingBase.receiveShadow = true;
      wumen.add(wingFoot, wingBase);

      const wingTerrace = buildMarbleTerraceTier(THREE, mats, {
        width: 15.6,
        depth: 41.4,
        height: 0.65,
        yBottom: 11.2,
        balustradeSpacing: 3.8,
        frontGapWidth: 0,
        rearGapWidth: 0,
        includeDragonSpouts: false,
      });
      wingTerrace.position.set(dir * 52, 0, 14);
      wumen.add(wingTerrace);

      // Flanking Side Gallery (雁翅楼)
      const wingHall = buildImperialHall(THREE, mats, {
        name: `wumen_wing_${dir > 0 ? 'e' : 'w'}`,
        width: 30,
        depth: 9.5,
        wallHeight: 4.8,
        doubleEave: false,
        baysX: 7,
        baysZ: 2,
        roofHeight: 3.8,
        hasSubPlinth: false,
        beastCount: 5,
      });
      wingHall.rotation.y = Math.PI * 0.5;
      wingHall.position.set(dir * 52, 11.85, 14);
      wumen.add(wingHall);

      // Front & Rear Square Corner Pavilions on each Wing (四座重檐攒尖方亭 -> 合称五凤楼)
      for (const pz of [-4, 32]) {
        const pav = buildImperialHall(THREE, mats, {
          name: 'wumen_corner_pavilion',
          width: 11.5,
          depth: 11.5,
          wallHeight: 5.4,
          doubleEave: true,
          pyramidal: true,
          baysX: 3,
          baysZ: 3,
          roofHeight: 4.8,
          hasSubPlinth: false,
          beastCount: 5,
        });
        pav.position.set(dir * 52, 11.85, pz);
        wumen.add(pav);
      }
    }

    // Central 9-Bay Main Gatehouse Hall atop Meridian Gate (午门正楼)
    const wumenMainHall = buildImperialHall(THREE, mats, {
      name: 'wumen_main_hall',
      width: 60,
      depth: 18,
      wallHeight: 7.4,
      doubleEave: true,
      hipAndGable: false,
      baysX: 9,
      baysZ: 3,
      roofHeight: 6.8,
      hasSubPlinth: true,
      plinthHeight: 0.95,
      includeLanterns: true,
      plaqueText: '午门',
      beastCount: 9,
    });
    wumenMainHall.position.set(0, 12.15, 0);
    wumen.add(wumenMainHall);

    g.add(wumen);
    g.userData.restY = 0;
  }

  // =========================================================================
  // ZONE 3: Five Hollow-Arch Marble Bridges, Gate of Supreme Harmony (太和门),
  //         Sculpted Bronze Lions, Rank Markers (品级山) & Courtyard Corridors
  // =========================================================================
  _buildZone3GoldenWaterBridgesTaihemenAndCorridors() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone3_bridges_taihemen_corridors';
    this.rootGroup.add(g);
    this._zones.bridgesAndTaihemen = g;

    // 1. Five Hollow-Arch White Marble Golden Water Bridges (五座单孔拱券汉白玉金水桥) at Z = +126
    const bridgeSpecs = [
      { x: 0, w: 8.6, span: 19.6, rise: 2.45 },
      { x: -16, w: 6.2, span: 19.2, rise: 2.2 },
      { x: 16, w: 6.2, span: 19.2, rise: 2.2 },
      { x: -32, w: 5.2, span: 18.8, rise: 2.0 },
      { x: 32, w: 5.2, span: 18.8, rise: 2.0 },
    ];
    for (const bs of bridgeSpecs) {
      const bowShift = Math.cos((bs.x / 112) * Math.PI * 0.5) * 14;
      const bridge = buildMarbleBridge(THREE, mats, {
        width: bs.w,
        span: bs.span,
        archRise: bs.rise,
      });
      bridge.position.set(bs.x, 0.05, 126 - bowShift);
      g.add(bridge);
    }

    // 2. Gate of Supreme Harmony (太和门) at Z = +90
    const taihemenTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 58,
      depth: 26,
      height: 3.4,
      yBottom: 0,
      balustradeSpacing: 3.6,
      frontGapWidth: 14,
      rearGapWidth: 14,
      includeDragonSpouts: true,
    });
    taihemenTerrace.position.set(0, 0, 90);
    g.add(taihemenTerrace);

    const taihemenStairF = buildImperialStairway(THREE, mats, {
      width: 13.5,
      height: 3.4,
      length: 9.2,
      hasDragonRamp: true,
    });
    taihemenStairF.position.set(0, 0, 103);
    g.add(taihemenStairF);

    const taihemenStairR = buildImperialStairway(THREE, mats, {
      width: 13.5,
      height: 3.4,
      length: 9.2,
      hasDragonRamp: false,
    });
    taihemenStairR.rotation.y = Math.PI;
    taihemenStairR.position.set(0, 0, 77);
    g.add(taihemenStairR);

    const taihemenHall = buildImperialHall(THREE, mats, {
      name: 'gate_of_supreme_harmony',
      width: 46,
      depth: 19,
      wallHeight: 7.2,
      doubleEave: true,
      hipAndGable: true,
      baysX: 9,
      baysZ: 3,
      roofHeight: 6.2,
      hasSubPlinth: false,
      includeLanterns: true,
      plaqueText: '太和门',
      beastCount: 7,
    });
    taihemenHall.position.set(0, 3.4, 90);
    g.add(taihemenHall);

    // Pair of Sculpted Imperial Bronze Lions guarding Taihemen (太和门鎏金铜狮: 雄狮踩球、雌狮戏幼)
    const maleLion = buildBronzeLion(THREE, mats, { isMale: true });
    maleLion.position.set(16.5, 0, 107);
    const femaleLion = buildBronzeLion(THREE, mats, { isMale: false });
    femaleLion.position.set(-16.5, 0, 107);
    g.add(maleLion, femaleLion);

    // Gilded fire vats flanking the Taihemen forecourt
    for (const vx of [-25, -21, 21, 25]) {
      const vat = buildGildedVat(THREE, mats, { scale: 0.92 });
      vat.position.set(vx, 0, 106);
      g.add(vat);
    }

    // 3. Ceremonial Imperial Court Rank Markers (品级山) lining the Taihedian Grand Square Imperial Way
    const rankCoords = [];
    for (let r = 0; r < 9; r++) {
      const rz = 48 + r * 3.1;
      rankCoords.push([-11.5, rz], [11.5, rz]);
    }
    const rankBaseGeo = new THREE.BoxGeometry(0.95, 0.36, 0.65);
    const rankPeakGeo = new THREE.ConeGeometry(0.32, 0.55, 4);
    const rankBaseInst = new THREE.InstancedMesh(rankBaseGeo, mats.whiteMarble, rankCoords.length);
    const rankPeakInst = new THREE.InstancedMesh(rankPeakGeo, mats.agedBronze, rankCoords.length);
    const dummy = new THREE.Object3D();
    rankCoords.forEach(([rx, rz], idx) => {
      dummy.position.set(rx, 0.18, rz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      rankBaseInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(rx, 0.62, rz);
      dummy.rotation.set(0, Math.PI * 0.25, 0);
      dummy.updateMatrix();
      rankPeakInst.setMatrixAt(idx, dummy.matrix);
    });
    rankBaseInst.instanceMatrix.needsUpdate = true;
    rankPeakInst.instanceMatrix.needsUpdate = true;
    rankBaseInst.computeBoundingSphere();
    rankPeakInst.computeBoundingSphere();
    g.add(rankBaseInst, rankPeakInst);

    // 4. Flanking Side Gates (昭德门 & 贞度门) & Long East/West Courtyard Corridors (东西庑房)
    for (const dir of [-1, 1]) {
      const sideGate = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'zhaodemen' : 'zhendumen',
        width: 22,
        depth: 12,
        wallHeight: 5.4,
        doubleEave: false,
        hipAndGable: true,
        baysX: 5,
        baysZ: 2,
        roofHeight: 4.0,
        hasSubPlinth: true,
        plinthHeight: 1.2,
        plaqueText: dir > 0 ? '昭德门' : '贞度门',
        beastCount: 5,
      });
      sideGate.position.set(dir * 66, 0, 90);
      g.add(sideGate);

      // Long vermilion colonnade corridor enclosing the Outer Court Square
      const corridor = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'east_corridor' : 'west_corridor',
        width: 138,
        depth: 11,
        wallHeight: 5.0,
        doubleEave: false,
        baysX: 18,
        baysZ: 2,
        roofHeight: 3.4,
        hasSubPlinth: true,
        plinthHeight: 0.9,
        beastCount: 3,
        detailedDougong: false,
      });
      corridor.rotation.y = Math.PI * 0.5;
      corridor.position.set(dir * 102, 0, 14);
      g.add(corridor);

      // Flanking Pavilions (体仁阁 / 弘义阁)
      const sidePavilion = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'tirenge' : 'hongyige',
        width: 38,
        depth: 15,
        wallHeight: 7.4,
        doubleEave: true,
        hipAndGable: true,
        baysX: 9,
        baysZ: 3,
        roofHeight: 5.2,
        hasSubPlinth: true,
        plinthHeight: 1.6,
        plaqueText: dir > 0 ? '体仁阁' : '弘义阁',
        beastCount: 7,
      });
      sidePavilion.rotation.y = Math.PI * 0.5;
      sidePavilion.position.set(dir * 102, 0, 14);
      g.add(sidePavilion);
    }

    g.userData.restY = 0;
  }

  // =========================================================================
  // ZONE 4 & 5: THE THREE GREAT HALLS (外朝三大殿)
  //   - Hall of Supreme Harmony (太和殿, Z = -2, Hero Centerpiece with Throne & 11 Ridge Beasts)
  //   - Hall of Central Harmony (中和殿, Z = -40)
  //   - Hall of Preserving Harmony (保和殿, Z = -78)
  //   - Rich Sculpted Danbi Ceremonial Treasures (日晷、嘉量、鎏金铜缸、铜鹤、铜龟、三足铜鼎)
  // =========================================================================
  _buildZone4And5ThreeGreatHalls() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone4_5_three_great_halls';
    this.rootGroup.add(g);
    this._zones.threeGreatHalls = g;

    const topTerraceY = 7.6;

    // 1. HERO CENTERPIECE: Hall of Supreme Harmony (太和殿 · 11开间重檐庑殿顶 · 十走兽与御笔匾额 · 内部金龙宝座)
    const taihedian = buildImperialHall(THREE, mats, {
      name: 'hall_of_supreme_harmony_taihedian',
      width: 60,
      depth: 33,
      wallHeight: 10.6,
      doubleEave: true,
      hipAndGable: false, // Pure 庑殿顶 — highest imperial architectural rank!
      pyramidal: false,
      baysX: 11,
      baysZ: 5,
      roofHeight: 10.2,
      hasSubPlinth: true,
      plinthHeight: 1.4,
      includeLanterns: true,
      plaqueText: '太和殿',
      beastCount: 11, // Unique maximum in all of China: Immortal + 10 Mythical Beasts!
      detailedDougong: true,
      hasImperialThrone: true,
    });
    taihedian.position.set(0, topTerraceY, -2);
    g.add(taihedian);

    // 2. Hall of Central Harmony (中和殿 · 单檐四角攒尖顶与鎏金宝顶)
    const zhonghedian = buildImperialHall(THREE, mats, {
      name: 'hall_of_central_harmony_zhonghedian',
      width: 22,
      depth: 22,
      wallHeight: 7.4,
      doubleEave: false,
      pyramidal: true,
      baysX: 3,
      baysZ: 3,
      roofHeight: 8.4,
      hasSubPlinth: true,
      plinthHeight: 1.0,
      plaqueText: '中和殿',
      beastCount: 7,
      detailedDougong: true,
    });
    zhonghedian.position.set(0, topTerraceY, -40);
    g.add(zhonghedian);

    // 3. Hall of Preserving Harmony (保和殿 · 九开间重檐歇山顶)
    const baohedian = buildImperialHall(THREE, mats, {
      name: 'hall_of_preserving_harmony_baohedian',
      width: 48,
      depth: 24,
      wallHeight: 8.6,
      doubleEave: true,
      hipAndGable: true,
      baysX: 9,
      baysZ: 5,
      roofHeight: 7.8,
      hasSubPlinth: true,
      plinthHeight: 1.2,
      includeLanterns: true,
      plaqueText: '保和殿',
      beastCount: 9,
      detailedDougong: true,
    });
    baohedian.position.set(0, topTerraceY, -78);
    g.add(baohedian);

    // 4. Sculpted Ceremonial Forecourt Treasures on the Taihedian Marble Terrace (太和殿丹陛陈设)
    const ornaments = new THREE.Group();
    ornaments.name = 'taihedian_ceremonial_ornaments';

    // Imperial Sundial (汉白玉日晷, East) & Grain Measure Pavilion (汉白玉嘉量, West)
    const sundial = buildSundial(THREE, mats);
    sundial.position.set(17.5, topTerraceY, 20.5);
    const jialiang = buildJialiang(THREE, mats);
    jialiang.position.set(-17.5, topTerraceY, 20.5);
    ornaments.add(sundial, jialiang);

    // Sculpted Bronze Cranes (铜鹤) & Bronze Dragon-Tortoises (铜龟) flanking the Dragon Ramp
    for (const dir of [-1, 1]) {
      const crane = buildBronzeCrane(THREE, mats);
      crane.position.set(dir * 7.8, topTerraceY, 18.2);
      const tortoise = buildBronzeTortoise(THREE, mats);
      tortoise.position.set(dir * 11.4, topTerraceY, 18.2);
      ornaments.add(crane, tortoise);
    }

    // 18-Style Ceremonial Bronze Incense Tripods (三足双耳铜鼎香炉) lining the Danbi & Forecourt
    const tripodCoords = [
      [-14.2, topTerraceY, 23.2],
      [-9.5, topTerraceY, 23.2],
      [9.5, topTerraceY, 23.2],
      [14.2, topTerraceY, 23.2],
      [-24.5, topTerraceY, 22.8],
      [24.5, topTerraceY, 22.8],
      [-13.5, 0, 52.5],
      [13.5, 0, 52.5],
    ];
    for (const [tx, ty, tz] of tripodCoords) {
      const tripod = buildIncenseTripod(THREE, mats);
      tripod.position.set(tx, ty, tz);
      ornaments.add(tripod);
    }

    // Sculpted Gilded Bronze Fire-Prevention Vats (鎏金铜缸 · 吉祥缸) on Upper Terrace & Lower Court
    const vatCoords = [
      [-27.5, topTerraceY, 16.5],
      [-23.5, topTerraceY, 16.5],
      [23.5, topTerraceY, 16.5],
      [27.5, topTerraceY, 16.5],
      [-27.5, topTerraceY, 20.2],
      [27.5, topTerraceY, 20.2],
      [-34.0, 0, 35.0],
      [-30.0, 0, 35.0],
      [30.0, 0, 35.0],
      [34.0, 0, 35.0],
    ];
    for (const [vx, vy, vz] of vatCoords) {
      const vat = buildGildedVat(THREE, mats, { scale: 1.0 });
      vat.position.set(vx, vy, vz);
      ornaments.add(vat);
    }

    g.add(ornaments);

    this._halls = { taihedian, zhonghedian, baohedian };
    this._zones.ornaments = ornaments;
  }

  // =========================================================================
  // ZONE 6: Inner Court (乾清门、乾清宫、交泰殿、坤宁宫),
  //         Imperial Garden Pavilions/Rockeries/Ancient Cypresses & Vaulted Shenwumen
  // =========================================================================
  _buildZone6InnerCourtAndImperialGarden() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone6_inner_court_and_garden';
    this.rootGroup.add(g);
    this._zones.innerCourt = g;

    // Dividing Vermilion Wall with golden tile coping separating Outer Court and Inner Court at Z = -126
    for (const dir of [-1, 1]) {
      const divWall = new THREE.Mesh(
        new THREE.BoxGeometry(118, 6.4, 3.2),
        mats.vermilionWall
      );
      divWall.position.set(dir * 94, 3.2, -126);
      divWall.castShadow = true;
      const divCoping = new THREE.Mesh(
        new THREE.BoxGeometry(118, 0.55, 3.8),
        mats.goldRidge
      );
      divCoping.position.set(dir * 94, 6.65, -126);
      g.add(divWall, divCoping);
    }

    // 1. Gate of Heavenly Purity (乾清门) + Guarding Gilded Bronze Lions at Z = -126
    const qianqingmen = buildImperialHall(THREE, mats, {
      name: 'gate_of_heavenly_purity',
      width: 28,
      depth: 13,
      wallHeight: 5.8,
      doubleEave: false,
      hipAndGable: true,
      baysX: 5,
      baysZ: 3,
      roofHeight: 4.8,
      hasSubPlinth: true,
      plinthHeight: 1.8,
      plaqueText: '乾清门',
      beastCount: 5,
    });
    qianqingmen.position.set(0, 0, -126);
    g.add(qianqingmen);

    for (const dir of [-1, 1]) {
      const qLion = buildBronzeLion(THREE, mats, { isMale: dir > 0 });
      qLion.scale.setScalar(0.76);
      qLion.position.set(dir * 10.5, 0, -117.5);
      g.add(qLion);
    }

    // Inner Court Marble Terrace (后三宫汉白玉台基与千龙吐水)
    const innerTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 56,
      depth: 86,
      height: 3.0,
      yBottom: 0,
      balustradeSpacing: 3.8,
      frontGapWidth: 12,
      rearGapWidth: 12,
      includeDragonSpouts: true,
    });
    innerTerrace.position.set(0, 0, -186);
    g.add(innerTerrace);

    const innerStair = buildImperialStairway(THREE, mats, {
      width: 11.5,
      height: 3.0,
      length: 8.8,
      hasDragonRamp: true,
    });
    innerStair.position.set(0, 0, -143);
    g.add(innerStair);

    // 2. Palace of Heavenly Purity (乾清宫 · 重檐庑殿顶) at Z = -158
    const qianqinggong = buildImperialHall(THREE, mats, {
      name: 'palace_of_heavenly_purity',
      width: 44,
      depth: 21,
      wallHeight: 8.2,
      doubleEave: true,
      hipAndGable: false,
      baysX: 9,
      baysZ: 5,
      roofHeight: 7.0,
      hasSubPlinth: false,
      includeLanterns: true,
      plaqueText: '乾清宫',
      beastCount: 9,
    });
    qianqinggong.position.set(0, 3.0, -158);
    g.add(qianqinggong);

    // Ceremonial Vats, Sundial/Jialiang & Cranes on Qianqinggong Terrace
    for (const dir of [-1, 1]) {
      const qVat = buildGildedVat(THREE, mats, { scale: 0.9 });
      qVat.position.set(dir * 19, 3.0, -146.5);
      const qCrane = buildBronzeCrane(THREE, mats);
      qCrane.scale.setScalar(0.85);
      qCrane.position.set(dir * 8.5, 3.0, -146.5);
      g.add(qVat, qCrane);
    }

    // 3. Hall of Union (交泰殿 · 攒尖顶) at Z = -188
    const jiaotaidian = buildImperialHall(THREE, mats, {
      name: 'hall_of_union',
      width: 18,
      depth: 18,
      wallHeight: 6.4,
      doubleEave: false,
      pyramidal: true,
      baysX: 3,
      baysZ: 3,
      roofHeight: 6.8,
      hasSubPlinth: false,
      plaqueText: '交泰殿',
      beastCount: 7,
    });
    jiaotaidian.position.set(0, 3.0, -188);
    g.add(jiaotaidian);

    // 4. Palace of Earthly Tranquility (坤宁宫 · 皇后寝宫) at Z = -214
    const kunninggong = buildImperialHall(THREE, mats, {
      name: 'palace_of_earthly_tranquility',
      width: 40,
      depth: 19,
      wallHeight: 7.4,
      doubleEave: true,
      hipAndGable: true,
      baysX: 9,
      baysZ: 3,
      roofHeight: 6.2,
      hasSubPlinth: false,
      plaqueText: '坤宁宫',
      beastCount: 7,
    });
    kunninggong.position.set(0, 3.0, -214);
    g.add(kunninggong);

    // Flanking Six Eastern & Western Palaces (东西六宫院落群)
    for (const dir of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        const z = -152 - row * 34;
        const sidePalace = buildImperialHall(THREE, mats, {
          name: `side_palace_${dir > 0 ? 'e' : 'w'}_${row}`,
          width: 24,
          depth: 12,
          wallHeight: 4.8,
          doubleEave: false,
          baysX: 5,
          baysZ: 2,
          roofHeight: 3.6,
          hasSubPlinth: true,
          plinthHeight: 0.7,
          beastCount: 3,
          detailedDougong: false,
        });
        sidePalace.position.set(dir * 86, 0, z);
        g.add(sidePalace);
      }
    }

    // 5. Imperial Garden (御花园) at Z = -244:
    //    Hall of Imperial Peace (钦安殿), Pavilions of Ten Thousand Springs & Thousand Autumns (万春亭/千秋亭),
    //    Taihu Scholar Rockeries (太湖石假山), & Multi-Tier Ancient Cypresses (古柏林)
    const qinandian = buildImperialHall(THREE, mats, {
      name: 'hall_of_imperial_peace',
      width: 16,
      depth: 14,
      wallHeight: 5.4,
      doubleEave: false,
      baysX: 3,
      baysZ: 3,
      roofHeight: 4.5,
      roofMat: mats.greenTile,
      hasSubPlinth: true,
      plinthHeight: 0.9,
      plaqueText: '钦安殿',
      beastCount: 5,
    });
    qinandian.position.set(0, 0, -244);
    g.add(qinandian);

    // Flanking Imperial Garden Pavilions (御花园东万春亭、西千秋亭)
    for (const dir of [-1, 1]) {
      const gardenPav = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'wanchunting_garden' : 'qianqiuting_garden',
        width: 9.5,
        depth: 9.5,
        wallHeight: 4.2,
        doubleEave: true,
        pyramidal: true,
        baysX: 3,
        baysZ: 3,
        roofHeight: 3.8,
        roofMat: mats.goldTile,
        hasSubPlinth: true,
        plinthHeight: 0.85,
        plaqueText: dir > 0 ? '万春亭' : '千秋亭',
        beastCount: 5,
      });
      gardenPav.position.set(dir * 26, 0, -242);
      g.add(gardenPav);
    }

    // Taihu Scholar Rockeries (太湖石堆叠假山)
    const rockSpecs = [
      [-16, -234, 1.15, 1],
      [16, -234, 1.05, 2],
      [-38, -252, 1.35, 3],
      [38, -252, 1.25, 4],
      [-12, -256, 0.95, 5],
      [12, -256, 1.0, 6],
    ];
    for (const [rx, rz, sc, sd] of rockSpecs) {
      const rock = buildScholarRock(THREE, mats, { scale: sc, seed: sd });
      rock.position.set(rx, 0, rz);
      g.add(rock);
    }

    // Zero-Sphere Volumetric Instanced Ancient Imperial Cypresses (御花园苍劲古柏林)
    const treeCoords = [];
    for (let i = 0; i < 52; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const rx = side * (14 + ((i * 29) % 48));
      const rz = -230 - ((i * 17) % 28);
      // Avoid clipping directly into 万春亭/千秋亭
      if (Math.abs(Math.abs(rx) - 26) < 7 && Math.abs(rz + 242) < 7) continue;
      treeCoords.push([rx, 0, rz, 0.85 + ((i * 11) % 5) * 0.14]);
    }
    emitSharedInstancedForest(THREE, g, treeCoords, {
      species: 'cypress',
      materials: mats,
    });

    // 6. Gate of Divine Prowess (神武门 · 券门洞与白玉栏杆墩台) on the North Wall at Z = -268
    const shenwuFoot = new THREE.Mesh(new THREE.BoxGeometry(54, 1.3, 19.6), mats.stoneBase);
    shenwuFoot.position.set(0, 0.65, -268);
    const shenwuBase = new THREE.Mesh(new THREE.BoxGeometry(52, 8.4, 18), mats.vermilionWall);
    shenwuBase.position.set(0, 1.3 + 4.2, -268);
    shenwuBase.castShadow = true;
    g.add(shenwuFoot, shenwuBase);

    const shenwuTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 50.8,
      depth: 17.4,
      height: 0.65,
      yBottom: 9.6,
      balustradeSpacing: 3.4,
      frontGapWidth: 0,
      rearGapWidth: 0,
      includeDragonSpouts: true,
    });
    shenwuTerrace.position.set(0, 0, -268);
    g.add(shenwuTerrace);

    for (const ax of [-10.5, 0, 10.5]) {
      const portal = buildVaultedGatePortal(THREE, mats, {
        archW: ax === 0 ? 5.6 : 4.4,
        archH: ax === 0 ? 7.2 : 6.2,
        depth: 18.2,
      });
      portal.position.set(ax, 0, -268);
      g.add(portal);
    }

    const shenwumen = buildImperialHall(THREE, mats, {
      name: 'gate_of_divine_prowess_shenwumen',
      width: 34,
      depth: 14,
      wallHeight: 6.2,
      doubleEave: true,
      hipAndGable: true,
      baysX: 5,
      baysZ: 3,
      roofHeight: 5.4,
      hasSubPlinth: false,
      includeLanterns: true,
      plaqueText: '神武门',
      beastCount: 7,
    });
    shenwumen.position.set(0, 10.25, -268);
    g.add(shenwumen);

    g.userData.restY = 0;
  }

  // =========================================================================
  // Chronological Construction Kinematics (`step` ∈ [0.0 .. 10.0])
  // =========================================================================
  setStep(stepVal) {
    const step = Math.max(0, Math.min(10, Number(stepVal) || 0));
    this._step = step;

    const tiers = this._zones.terraceTiers || [];
    animateRisingGroup(tiers[0], rangeProgress(step, 0.8, 1.5), { scaleY: true });
    animateRisingGroup(tiers[1], rangeProgress(step, 1.3, 1.9), { scaleY: true });
    animateRisingGroup(tiers[2], rangeProgress(step, 1.7, 2.3), { scaleY: true });
    if (this._zones.terraces) {
      this._zones.terraces.visible = step > 0.75;
    }

    animateRisingGroup(
      this._zones.wallsAndWumen,
      rangeProgress(step, 2.1, 3.6),
      { scaleY: true }
    );

    animateRisingGroup(
      this._zones.bridgesAndTaihemen,
      rangeProgress(step, 3.5, 5.0),
      { scaleY: true }
    );

    const { taihedian, zhonghedian, baohedian } = this._halls;
    const hallsArr = [
      { hall: taihedian, frameRange: [4.8, 6.2], roofRange: [6.4, 7.6] },
      { hall: zhonghedian, frameRange: [5.4, 6.5], roofRange: [6.9, 7.9] },
      { hall: baohedian, frameRange: [5.7, 6.8], roofRange: [7.2, 8.2] },
    ];
    for (const item of hallsArr) {
      const { plinthGroup, frameGroup, roofGroup } = item.hall.userData;
      const tPlinth = rangeProgress(step, item.frameRange[0] - 0.3, item.frameRange[0] + 0.3);
      const tFrame = rangeProgress(step, item.frameRange[0], item.frameRange[1]);
      const tRoof = rangeProgress(step, item.roofRange[0], item.roofRange[1]);
      animateRisingGroup(plinthGroup, tPlinth, { scaleY: true });
      animateRisingGroup(frameGroup, tFrame, { scaleY: true });
      animateRisingGroup(roofGroup, tRoof, { scaleY: false, dropOffset: 6.5 });
    }

    animateRisingGroup(
      this._zones.innerCourt,
      rangeProgress(step, 8.0, 9.4),
      { scaleY: true }
    );

    animateRisingGroup(
      this._zones.ornaments,
      rangeProgress(step, 9.0, 9.9),
      { scaleY: true }
    );

    return this._step;
  }

  getStep() {
    return this._step;
  }

  update(dt = 0) {
    if (this.waterNormal && dt > 0) {
      this.waterNormal.offset.x = (this.waterNormal.offset.x + dt * 0.015) % 1;
      this.waterNormal.offset.y = (this.waterNormal.offset.y + dt * 0.009) % 1;
    }
  }
}
