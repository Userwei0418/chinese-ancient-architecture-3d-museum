/**
 * Temple of Heaven (北京天坛 · 1420) Complete Sacred Axis 3D Model & Construction Kinematics
 *
 * Coordinate System (meters, centered along the North–South Sacrificial Axis):
 *   - North is -Z, South is +Z, East is +X, West is -X
 *   - Hall of Prayer for Good Harvests (祈年殿) sits at (0, 6.0, -96)
 *   - Hall of Imperial Zenith (皇乾殿) & dividing Huangqian Gate (皇乾门) sit North at Z = -164 / -142
 *   - Qinian Gate (祈年门) sits atop its full Sumeru white marble terrace at Z = -26
 *   - Danbi Sacred Causeway Bridge (丹陛桥) with full marble balustrades & framed tunnel spans Z = -26 to +68
 *   - Imperial Vault of Heaven & Smooth Swept Echo Wall (皇穹宇与回音壁) sit at (0, 0, +106)
 *   - Circular Mound Altar (圜丘坛与天心石), 8 Lingxing Gates, Furnace & 8 Iron Braziers sit at (0, 0, +194)
 */

import {
  buildImperialHall,
  buildMarbleTerraceTier,
  buildImperialStairway,
} from '../forbidden_city/roof_builder.js';
import {
  buildHuabiaoColumn,
  buildGildedVat,
  buildIncenseTripod,
  buildSundial,
} from '../forbidden_city/sculpt_props.js';
import {
  buildCircularMarbleAltar,
  buildHallOfPrayerForGoodHarvests,
  buildImperialVaultOfHeaven,
  buildLingxingGate,
  buildBurntOfferingFurnace,
  buildIronBrazier,
  buildSacrificialLanternPole,
} from './circular_builders.js';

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
 * Helper: Adds a straight vermilion sacred enclosure wall with stone plinth
 * and pitched double-sloped glazed tile coping + central ridge rail.
 */
function addSacredWallSegment(THREE, parent, mats, {
  x1,
  z1,
  x2,
  z2,
  height = 4.6,
  thick = 1.6,
  copingMat = null,
} = {}) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.5) return;
  const mx = (x1 + x2) * 0.5;
  const mz = (z1 + z2) * 0.5;
  const rotY = -Math.atan2(dz, dx);
  const cMat = copingMat || mats.blueRidge;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(len, 0.58, thick + 0.36), mats.stoneBase);
  plinth.position.set(mx, 0.29, mz);
  plinth.rotation.y = rotY;

  const wall = new THREE.Mesh(new THREE.BoxGeometry(len, height - 0.58, thick), mats.vermilionWall);
  wall.position.set(mx, 0.58 + (height - 0.58) * 0.5, mz);
  wall.rotation.y = rotY;
  wall.castShadow = true;
  wall.receiveShadow = true;

  // Molded cornice eave lip + pitched glazed tile coping + top ridge bar
  const eaveLip = new THREE.Mesh(new THREE.BoxGeometry(len + 0.14, 0.22, thick + 0.72), cMat);
  eaveLip.position.set(mx, height + 0.10, mz);
  eaveLip.rotation.y = rotY;

  const slopeRoof = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.34, thick + 0.32), cMat);
  slopeRoof.position.set(mx, height + 0.36, mz);
  slopeRoof.rotation.y = rotY;

  const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(len + 0.12, 0.20, 0.28), cMat);
  ridgeBar.position.set(mx, height + 0.62, mz);
  ridgeBar.rotation.y = rotY;

  parent.add(plinth, wall, eaveLip, slopeRoof, ridgeBar);
}

export class TempleOfHeavenController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.mats = materials;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'temple_of_heaven_1420';
    this.scene.add(this.rootGroup);

    this._step = 10.0;
    this._zones = {};
    this._qiniandian = null;

    this._buildAllZones();
    this.setStep(10.0);
  }

  _buildAllZones() {
    this._buildZone0GroundWallsAndAncientCypresses();
    this._buildZone1CircularMoundAltar();
    this._buildZone2ImperialVaultAndEchoWall();
    this._buildZone3DanbiBridgeAndQiguWalls();
    this._buildZone4QiguAltarAndAnnexHalls();
    this._buildZone5And6HallOfPrayerAndTreasures();
  }

  // =========================================================================
  // ZONE 0: Vast Parkland, "Round North / Square South" Sacred Walls (天圆地方坛墙)
  //         & 320+ Instanced Ancient Ming Dynasty Cypresses (天坛古柏林)
  // =========================================================================
  _buildZone0GroundWallsAndAncientCypresses() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone0_parkland_and_round_north_square_south_walls';
    this.rootGroup.add(g);
    this._zones.site = g;

    // Vast Beijing Earth Horizon extending into fog
    const earth = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600), mats.earthGround);
    earth.rotation.x = -Math.PI * 0.5;
    earth.position.y = -0.35;
    earth.receiveShadow = true;
    g.add(earth);

    // Temple of Heaven Parkland Turf Ground (天坛绿地坛域)
    const parkGrass = new THREE.Mesh(new THREE.PlaneGeometry(920, 1080), mats.parkGrass);
    parkGrass.rotation.x = -Math.PI * 0.5;
    parkGrass.position.set(0, -0.22, 16);
    parkGrass.receiveShadow = true;
    g.add(parkGrass);

    // Paved Central Sacrificial Courtyard Aprons (南北祭祀主轴石板铺装)
    const northPlaza = new THREE.Mesh(new THREE.BoxGeometry(168, 0.36, 164), mats.courtyardPaving);
    northPlaza.position.set(0, -0.18, -106);
    northPlaza.receiveShadow = true;
    g.add(northPlaza);

    const southPlaza = new THREE.Mesh(new THREE.BoxGeometry(128, 0.36, 196), mats.courtyardPaving);
    southPlaza.position.set(0, -0.18, 162);
    southPlaza.receiveShadow = true;
    g.add(southPlaza);

    // Central Axial Imperial Spirit Stoneway running full length of the Temple
    const axialWay = new THREE.Mesh(new THREE.PlaneGeometry(14, 480), mats.imperialWalkway);
    axialWay.rotation.x = -Math.PI * 0.5;
    axialWay.position.set(0, 0.04, 46);
    axialWay.receiveShadow = true;
    g.add(axialWay);

    // ICONIC "ROUND NORTH, SQUARE SOUTH" SACRED PRECINCT WALL (北圆南方 · 天圆地方内坛墙)
    const wallsGroup = new THREE.Group();
    wallsGroup.name = 'round_north_square_south_walls';
    const halfX = 166;
    const southZ = 264;
    const arcCenterZ = -68;
    const wallH = 4.8;

    addSacredWallSegment(THREE, wallsGroup, mats, {
      x1: -halfX, z1: southZ, x2: -14, z2: southZ, height: wallH, thick: 2.0, copingMat: mats.greenTile,
    });
    addSacredWallSegment(THREE, wallsGroup, mats, {
      x1: 14, z1: southZ, x2: halfX, z2: southZ, height: wallH, thick: 2.0, copingMat: mats.greenTile,
    });

    addSacredWallSegment(THREE, wallsGroup, mats, {
      x1: -halfX, z1: southZ, x2: -halfX, z2: arcCenterZ, height: wallH, thick: 2.0, copingMat: mats.greenTile,
    });
    addSacredWallSegment(THREE, wallsGroup, mats, {
      x1: halfX, z1: southZ, x2: halfX, z2: arcCenterZ, height: wallH, thick: 2.0, copingMat: mats.greenTile,
    });

    const arcSegs = 40;
    for (let i = 0; i < arcSegs; i++) {
      const a0 = Math.PI + (i / arcSegs) * Math.PI;
      const a1 = Math.PI + ((i + 1) / arcSegs) * Math.PI;
      const x1 = Math.cos(a0) * halfX;
      const z1 = arcCenterZ + Math.sin(a0) * halfX;
      const x2 = Math.cos(a1) * halfX;
      const z2 = arcCenterZ + Math.sin(a1) * halfX;
      addSacredWallSegment(THREE, wallsGroup, mats, {
        x1, z1, x2, z2, height: wallH, thick: 2.0, copingMat: mats.greenTile,
      });
    }

    // Zhaohang South Ceremonial Entrance Gate (昭亨门) + Flanking Marble Huabiao
    const zhaohengmen = buildImperialHall(THREE, mats, {
      name: 'zhaohengmen_south_gate',
      width: 24,
      depth: 10,
      wallHeight: 5.0,
      doubleEave: false,
      hipAndGable: true,
      baysX: 5,
      baysZ: 2,
      roofHeight: 4.0,
      roofMat: mats.greenTile,
      hasSubPlinth: true,
      plinthHeight: 0.7,
      plaqueText: '昭亨门',
      beastCount: 5,
      detailedDougong: true,
    });
    zhaohengmen.position.set(0, 0, southZ);
    wallsGroup.add(zhaohengmen);

    for (const dir of [-1, 1]) {
      const hb = buildHuabiaoColumn(THREE, mats, { scale: 0.92 });
      hb.position.set(dir * 18, 0, southZ + 14);
      wallsGroup.add(hb);
    }

    wallsGroup.userData.restY = 0;
    g.add(wallsGroup);
    this._zones.sacredWalls = wallsGroup;

    // 320+ INSTANCED ANCIENT MING DYNASTY CYPRESSES (天坛明代古柏林 — 3-tier sculpted foliage)
    const treeCoords = [];
    for (let gx = -260; gx <= 260; gx += 19) {
      for (let gz = -245; gz <= 290; gz += 19) {
        const jx = gx + (((gx * 13 + gz * 7) % 9) - 4);
        const jz = gz + (((gx * 17 + gz * 11) % 9) - 4);
        if (Math.abs(jx) < 88 && jz > -188 && jz < -22) continue;
        if (jx > 82 && jx < 126 && jz > -152 && jz < -56) continue;
        if (Math.abs(jx) < 28 && jz >= -24 && jz <= 76) continue;
        if (Math.abs(jx) < 70 && jz > 64 && jz < 268) continue;
        if (Math.abs(jx) < 26 && jz >= 256) continue;
        if (jz < arcCenterZ) {
          const distN = Math.hypot(jx, jz - arcCenterZ);
          if (Math.abs(distN - halfX) < 10) continue;
          if (distN > 235) continue;
        }
        if (jz >= arcCenterZ && jz <= southZ && Math.abs(Math.abs(jx) - halfX) < 10) continue;
        if (Math.abs(jz - southZ) < 10 && Math.abs(jx) <= halfX + 10) continue;

        const sc = 0.78 + (Math.abs(gx * 7 + gz * 13) % 7) * 0.085;
        treeCoords.push([jx, jz, sc]);
      }
    }

    const trunkGeo = new THREE.CylinderGeometry(0.28, 0.46, 4.8, 6);
    const lowGeo = new THREE.DodecahedronGeometry(2.6, 1);
    lowGeo.scale(1.15, 0.72, 1.15);
    const midGeo = new THREE.DodecahedronGeometry(2.05, 1);
    midGeo.scale(1.05, 0.78, 1.05);
    const topGeo = new THREE.DodecahedronGeometry(1.35, 1);
    topGeo.scale(0.95, 0.85, 0.95);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, treeCoords.length);
    const lowInst = new THREE.InstancedMesh(lowGeo, mats.cypressFoliage, treeCoords.length);
    const midInst = new THREE.InstancedMesh(midGeo, mats.cypressFoliage, treeCoords.length);
    const topInst = new THREE.InstancedMesh(topGeo, mats.cypressFoliage, treeCoords.length);
    lowInst.castShadow = true;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    treeCoords.forEach(([x, z, s], i) => {
      const yaw = i * 1.13;
      dummy.position.set(x, 2.4 * s, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 4.6 * s, z);
      dummy.updateMatrix();
      lowInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + Math.sin(yaw) * 0.2, 6.1 * s, z + Math.cos(yaw) * 0.2);
      dummy.rotation.set(0, yaw + 0.9, 0);
      dummy.updateMatrix();
      midInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 7.4 * s, z);
      dummy.rotation.set(0, yaw + 1.8, 0);
      dummy.updateMatrix();
      topInst.setMatrixAt(i, dummy.matrix);

      col.setHex(0x2f4b32).offsetHSL(0, 0, ((i % 5) - 2) * 0.025);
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
  // ZONE 1: Circular Mound Altar (圜丘坛 · 天心石 · 内圆外方壝墙 · 汉白玉棂星门 · 燔柴炉与八座铁燎炉)
  // =========================================================================
  _buildZone1CircularMoundAltar() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone1_circular_mound_altar_huanqiu';
    g.position.set(0, 0, 194);
    this.rootGroup.add(g);
    this._zones.huanqiu = g;

    // 1. Three-Tier Circular White Marble Altar with 2048px Concentric 9-Fold Heavenly Heart Stone (天心石)
    const altar = buildCircularMarbleAltar(THREE, mats, {
      name: 'huanqiu_three_tier_altar',
      tierRadii: [34, 26, 18],
      tierHeights: [1.7, 1.7, 1.7],
      stairWidth: 6.4,
      hasFourStairs: true,
      hasDragonRamps: false,
      includeDragonSpouts: true,
      hasHeavenHeartStone: true,
    });
    g.add(altar);

    // 2. Inner Circular Vermilion Enclosure Wall (内壝圆墙, R = 47m) with 4 Cardinal Marble Lingxing Gates
    const innerR = 47;
    const wallSegs = 48;
    const gateGapRad = 0.28;
    for (let i = 0; i < wallSegs; i++) {
      const a0 = (i / wallSegs) * Math.PI * 2;
      const a1 = ((i + 1) / wallSegs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      let nearGate = false;
      for (const ga of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
        let diff = Math.abs(am - ga);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < gateGapRad * 0.5) nearGate = true;
      }
      if (nearGate) continue;
      addSacredWallSegment(THREE, g, mats, {
        x1: Math.cos(a0) * innerR,
        z1: Math.sin(a0) * innerR,
        x2: Math.cos(a1) * innerR,
        z2: Math.sin(a1) * innerR,
        height: 3.1,
        thick: 1.2,
        copingMat: mats.blueRidge,
      });
    }

    for (const [gx, gz, ry] of [
      [0, innerR, 0],
      [0, -innerR, Math.PI],
      [innerR, 0, Math.PI * 0.5],
      [-innerR, 0, -Math.PI * 0.5],
    ]) {
      const lg = buildLingxingGate(THREE, mats);
      lg.position.set(gx, 0, gz);
      lg.rotation.y = ry;
      g.add(lg);
    }

    // 3. Outer Square Vermilion Enclosure Wall (外壝方墙, 114m × 114m — "内圆外方") + 4 Outer Lingxing Gates
    const sqH = 57;
    const gHalf = 7.4;
    for (const zSign of [-1, 1]) {
      addSacredWallSegment(THREE, g, mats, {
        x1: -sqH, z1: zSign * sqH, x2: -gHalf, z2: zSign * sqH, height: 3.4, thick: 1.3, copingMat: mats.blueRidge,
      });
      addSacredWallSegment(THREE, g, mats, {
        x1: gHalf, z1: zSign * sqH, x2: sqH, z2: zSign * sqH, height: 3.4, thick: 1.3, copingMat: mats.blueRidge,
      });
    }
    for (const xSign of [-1, 1]) {
      addSacredWallSegment(THREE, g, mats, {
        x1: xSign * sqH, z1: -sqH, x2: xSign * sqH, z2: -gHalf, height: 3.4, thick: 1.3, copingMat: mats.blueRidge,
      });
      addSacredWallSegment(THREE, g, mats, {
        x1: xSign * sqH, z1: gHalf, x2: xSign * sqH, z2: sqH, height: 3.4, thick: 1.3, copingMat: mats.blueRidge,
      });
    }

    for (const [gx, gz, ry] of [
      [0, sqH, 0],
      [0, -sqH, Math.PI],
      [sqH, 0, Math.PI * 0.5],
      [-sqH, 0, -Math.PI * 0.5],
    ]) {
      const lg = buildLingxingGate(THREE, mats);
      lg.position.set(gx, 0, gz);
      lg.rotation.y = ry;
      g.add(lg);
    }

    // 4. Green-Glazed Burnt-Offering Kiln Furnace (燔柴炉) & 8 Openwork Iron Offering Braziers (八座铁燎炉)
    const furnace = buildBurntOfferingFurnace(THREE, mats);
    furnace.position.set(42, 0, 41);
    g.add(furnace);

    for (let i = 0; i < 8; i++) {
      const brazier = buildIronBrazier(THREE, mats);
      const row = Math.floor(i / 4);
      const colIdx = i % 4;
      brazier.position.set(35 + colIdx * 3.8, 0, 48.5 + row * 3.8);
      g.add(brazier);
    }

    // Pair of bronze ceremonial incense tripods flanking the South Inner Lingxing Gate
    for (const dir of [-1, 1]) {
      const tripod = buildIncenseTripod(THREE, mats);
      tripod.position.set(dir * 9.5, 0, innerR + 4.8);
      g.add(tripod);
    }

    // Three tall crimson sacrificial sky-lantern poles (望灯杆) southwest of the altar
    for (const dx of [-46, -40, -34]) {
      const pole = buildSacrificialLanternPole(THREE, mats);
      pole.position.set(dx, 0, 44);
      g.add(pole);
    }

    g.userData.restY = 0;
  }

  // =========================================================================
  // ZONE 2: Imperial Vault of Heaven (皇穹宇), Circular Echo Wall (回音壁),
  //         Three Echo Stones (三音石) & Chengzhen Gate (成贞门)
  // =========================================================================
  _buildZone2ImperialVaultAndEchoWall() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone2_imperial_vault_and_echo_wall';
    this.rootGroup.add(g);
    this._zones.echoWall = g;

    const vaultComplex = buildImperialVaultOfHeaven(THREE, mats, buildImperialHall);
    vaultComplex.position.set(0, 0, 106);
    g.add(vaultComplex);

    // Chengzhen Ceremonial Gate (成贞门) at Z = +72 linking Echo Wall North to Danbi Bridge South
    const chengzhenmen = buildImperialHall(THREE, mats, {
      name: 'chengzhenmen_gate',
      width: 24,
      depth: 10,
      wallHeight: 5.0,
      doubleEave: false,
      hipAndGable: true,
      baysX: 5,
      baysZ: 2,
      roofHeight: 4.0,
      roofMat: mats.blueTile,
      hasSubPlinth: true,
      plinthHeight: 0.9,
      plaqueText: '成贞门',
      beastCount: 5,
      detailedDougong: true,
    });
    chengzhenmen.position.set(0, 0, 72);
    g.add(chengzhenmen);

    g.userData.restY = 0;
  }

  // =========================================================================
  // ZONE 3: Danbi Sacred Causeway Bridge (丹陛桥 / 海墁大道 — 步步登高)
  //         with Full White Marble Balustrades, Carved Voussoir Arch Tunnel,
  //         Qigu Precinct Walls & Sumeru-Terraced Qinian Gate (祈年门)
  // =========================================================================
  _buildZone3DanbiBridgeAndQiguWalls() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone3_danbi_bridge_and_qinian_gate';
    this.rootGroup.add(g);
    this._zones.danbiBridge = g;

    // 1. DANBI SACRED CAUSEWAY BRIDGE (丹陛桥, Z = -16 to Z = +67, sloping gently upward South -> North)
    const zNorth = -16.5;
    const zSouth = 66.5;
    const bridgeLen = zSouth - zNorth; // 83m clear causeway between Qinian Gate terrace & Chengzhen Gate
    const bridgeW = 22;
    const hSouth = 1.35;
    const hNorth = 2.40; // Meets Qinian Gate's 2.4m white marble Sumeru terrace flush!

    const profile = new THREE.Shape();
    profile.moveTo(0, 0);
    profile.lineTo(bridgeLen, 0);
    profile.lineTo(bridgeLen, hSouth);
    profile.lineTo(0, hNorth);
    profile.closePath();

    const bridgeGeo = new THREE.ExtrudeGeometry(profile, { depth: bridgeW, bevelEnabled: false });
    bridgeGeo.translate(0, 0, -bridgeW * 0.5);
    bridgeGeo.rotateY(-Math.PI * 0.5);
    const bridgeBody = new THREE.Mesh(bridgeGeo, mats.danbiBrick);
    bridgeBody.position.set(0, 0, zNorth);
    bridgeBody.castShadow = true;
    bridgeBody.receiveShadow = true;
    g.add(bridgeBody);

    // Three Parallel Sacred Stoneways: Center Spirit Way (神道), East Imperial Way (御道), West Princes' Way (王道)
    const slopeAngle = Math.atan2(hNorth - hSouth, bridgeLen);
    const hyp = Math.hypot(hNorth - hSouth, bridgeLen);
    const midY = (hNorth + hSouth) * 0.5;
    const midZ = (zNorth + zSouth) * 0.5;

    const spiritWay = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.24, hyp), mats.whiteMarble);
    spiritWay.position.set(0, midY + 0.11, midZ);
    spiritWay.rotation.x = slopeAngle;
    spiritWay.receiveShadow = true;
    g.add(spiritWay);

    for (const dir of [-1, 1]) {
      const sideWay = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, hyp), mats.imperialWalkway);
      sideWay.position.set(dir * 6.4, midY + 0.06, midZ);
      sideWay.rotation.x = slopeAngle;
      sideWay.receiveShadow = true;
      g.add(sideWay);

      // Continuous sloped white marble balustrade panel + bottom plinth + handrail along BOTH edges of Danbi Bridge!
      const edgeX = dir * (bridgeW * 0.5 - 0.36);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, hyp), mats.whiteMarble);
      curb.position.set(edgeX, midY + 0.13, midZ);
      curb.rotation.x = slopeAngle;
      const railPanel = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.62, hyp), mats.whiteMarble);
      railPanel.position.set(edgeX, midY + 0.56, midZ);
      railPanel.rotation.x = slopeAngle;
      const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, hyp), mats.marbleRelief);
      handrail.position.set(edgeX, midY + 0.94, midZ);
      handrail.rotation.x = slopeAngle;
      g.add(curb, railPanel, handrail);
    }

    // Instanced Cloud-Capped White Marble Balustrade Posts (丹陛桥望柱群) along East & West sides
    const postsPerSide = 28;
    const postGeo = new THREE.BoxGeometry(0.34, 1.24, 0.34);
    const neckGeo = new THREE.CylinderGeometry(0.22, 0.18, 0.14, 8);
    const capGeo = new THREE.CylinderGeometry(0.10, 0.21, 0.34, 8);
    const postInst = new THREE.InstancedMesh(postGeo, mats.whiteMarble, postsPerSide * 2);
    const neckInst = new THREE.InstancedMesh(neckGeo, mats.marbleRelief, postsPerSide * 2);
    const capInst = new THREE.InstancedMesh(capGeo, mats.marbleRelief, postsPerSide * 2);
    const dummy = new THREE.Object3D();

    let pIdx = 0;
    for (const dir of [-1, 1]) {
      const edgeX = dir * (bridgeW * 0.5 - 0.36);
      for (let i = 0; i < postsPerSide; i++) {
        const u = i / (postsPerSide - 1);
        const pz = zNorth + u * bridgeLen;
        const py = hNorth + (hSouth - hNorth) * u;

        dummy.position.set(edgeX, py + 0.62, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        postInst.setMatrixAt(pIdx, dummy.matrix);

        dummy.position.set(edgeX, py + 1.30, pz);
        dummy.updateMatrix();
        neckInst.setMatrixAt(pIdx, dummy.matrix);

        dummy.position.set(edgeX, py + 1.54, pz);
        dummy.updateMatrix();
        capInst.setMatrixAt(pIdx, dummy.matrix);
        pIdx++;
      }
    }
    for (const inst of [postInst, neckInst, capInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      g.add(inst);
    }

    // Stepped white marble approach ramp at South end of Danbi Bridge descending to Chengzhen Gate
    const southRamp = buildImperialStairway(THREE, mats, {
      width: 14,
      height: hSouth,
      length: 4.4,
      hasDragonRamp: false,
    });
    southRamp.position.set(0, 0, zSouth - 0.1);
    g.add(southRamp);

    // Arched Subterranean Gate Tunnel (海墁券洞) framed with carved white marble arch voussoir rings
    const tunnelR = 1.45;
    const tunnelShape = new THREE.Shape();
    tunnelShape.moveTo(-tunnelR, 0);
    tunnelShape.absarc(0, 0.35, tunnelR, Math.PI, 0, true);
    tunnelShape.lineTo(tunnelR, 0);
    tunnelShape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(tunnelShape, { depth: bridgeW + 0.5, bevelEnabled: false });
    tGeo.translate(0, 0, -(bridgeW + 0.5) * 0.5);
    tGeo.rotateY(Math.PI * 0.5);
    const tunnelMesh = new THREE.Mesh(tGeo, mats.darkTimber);
    tunnelMesh.position.set(0, 0, midZ);
    g.add(tunnelMesh);

    // White marble arch voussoir ring (汉白玉券脸石) & flanking piers on East & West bridge faces
    for (const dir of [-1, 1]) {
      const fx = dir * (bridgeW * 0.5 + 0.12);
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(tunnelR + 0.18, 0.24, 8, 20, Math.PI),
        mats.whiteMarble
      );
      archRing.rotation.y = Math.PI * 0.5;
      archRing.position.set(fx, 0.35, midZ);
      g.add(archRing);

      for (const dz of [-tunnelR - 0.34, tunnelR + 0.34]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.95, 0.48), mats.marbleRelief);
        wing.position.set(fx, 0.975, midZ + dz);
        g.add(wing);
      }
    }

    // 2. QIGU ALTAR RECTANGULAR ENCLOSURE WALLS (祈谷坛朱红宫墙: X ∈ [-84..+84], Z ∈ [-186..-26])
    const qHalfX = 84;
    const qSouthZ = -26;
    const qNorthZ = -186;

    addSacredWallSegment(THREE, g, mats, {
      x1: -qHalfX, z1: qSouthZ, x2: -20, z2: qSouthZ, height: 4.5, thick: 1.5, copingMat: mats.blueRidge,
    });
    addSacredWallSegment(THREE, g, mats, {
      x1: 20, z1: qSouthZ, x2: qHalfX, z2: qSouthZ, height: 4.5, thick: 1.5, copingMat: mats.blueRidge,
    });
    addSacredWallSegment(THREE, g, mats, {
      x1: -qHalfX, z1: qNorthZ, x2: qHalfX, z2: qNorthZ, height: 4.5, thick: 1.5, copingMat: mats.blueRidge,
    });
    addSacredWallSegment(THREE, g, mats, {
      x1: -qHalfX, z1: qSouthZ, x2: -qHalfX, z2: qNorthZ, height: 4.5, thick: 1.5, copingMat: mats.blueRidge,
    });
    addSacredWallSegment(THREE, g, mats, {
      x1: qHalfX, z1: qSouthZ, x2: qHalfX, z2: -102, height: 4.5, thick: 1.5, copingMat: mats.blueRidge,
    });
    addSacredWallSegment(THREE, g, mats, {
      x1: qHalfX, z1: -116, x2: qHalfX, z2: qNorthZ, height: 4.5, thick: 1.5, copingMat: mats.blueRidge,
    });

    // Qigu East Brick Ceremonial Gate (祈谷坛东砖门) linking the Qigu enclosure to the 72-Bay Long Corridor
    const eastGate = buildImperialHall(THREE, mats, {
      name: 'qigu_east_brick_gate',
      width: 14.5,
      depth: 7.2,
      wallHeight: 4.6,
      doubleEave: false,
      hipAndGable: true,
      baysX: 3,
      baysZ: 2,
      roofHeight: 3.3,
      roofMat: mats.blueTile,
      hasSubPlinth: true,
      plinthHeight: 0.65,
      beastCount: 5,
      detailedDougong: true,
    });
    eastGate.rotation.y = -Math.PI * 0.5;
    eastGate.position.set(qHalfX, 0, -109);
    g.add(eastGate);

    // 3. QINIAN GATE (祈年门) atop a Full White Marble Sumeru Terrace with North/South Stepped Stairways
    const qinianTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 40,
      depth: 19,
      height: 2.4,
      yBottom: 0,
      balustradeSpacing: 3.4,
      frontGapWidth: 13.5,
      rearGapWidth: 13.5,
      includeDragonSpouts: true,
    });
    qinianTerrace.position.set(0, 0, qSouthZ);
    g.add(qinianTerrace);

    // North Stairway (facing Qigu Altar with Dragon-Phoenix ramp!)
    const qinianNorthStair = buildImperialStairway(THREE, mats, {
      width: 13.2,
      height: 2.4,
      length: 6.2,
      hasDragonRamp: true,
    });
    qinianNorthStair.rotation.y = Math.PI;
    qinianNorthStair.position.set(0, 0, qSouthZ - 9.4);
    g.add(qinianNorthStair);

    const qinianmen = buildImperialHall(THREE, mats, {
      name: 'qinianmen_gate',
      width: 32,
      depth: 13.5,
      wallHeight: 6.0,
      doubleEave: false,
      hipAndGable: true,
      baysX: 5,
      baysZ: 3,
      roofHeight: 5.0,
      roofMat: mats.blueTile,
      hasSubPlinth: false,
      includeLanterns: true,
      plaqueText: '祈年门',
      beastCount: 7,
      detailedDougong: true,
    });
    qinianmen.position.set(0, 2.4, qSouthZ);
    g.add(qinianmen);

    // 3 ceremonial 81-stud crimson palace gates set into Qinian Gate's south & north portals
    for (const gx of [-5.8, 0, 5.8]) {
      const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.4, 0.35), mats.palaceGateDoor);
      gateDoor.position.set(gx, 2.4 + 2.2, qSouthZ + 6.35);
      g.add(gateDoor);
    }

    // Flanking gilded bronze vats & incense tripods atop Qinian Gate's terrace
    for (const dir of [-1, 1]) {
      const vat = buildGildedVat(THREE, mats, { scale: 0.78 });
      vat.position.set(dir * 16.5, 2.4, qSouthZ + 7.2);
      g.add(vat);
    }

    g.userData.restY = 0;
  }

  // =========================================================================
  // ZONE 4: Three-Tier Circular White Marble Qigu Altar (三层汉白玉祈谷坛),
  //         East/West Annex Halls (东西配殿), Dividing Huangqian Wall & Gate (皇乾门),
  //         Sumeru-Terraced Hall of Imperial Zenith (皇乾殿) & 72-Bay Long Corridor
  // =========================================================================
  _buildZone4QiguAltarAndAnnexHalls() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone4_qigu_altar_and_annex_halls';
    this.rootGroup.add(g);
    this._zones.qiguAltarZone = g;

    // 1. THREE-TIER CIRCULAR WHITE MARBLE QIGU ALTAR (三层汉白玉须弥座祈谷坛, R = 42/36/30m, H = 6.0m)
    const qiguAltar = buildCircularMarbleAltar(THREE, mats, {
      name: 'qigu_three_tier_marble_altar',
      tierRadii: [42, 36, 30],
      tierHeights: [2.0, 2.0, 2.0],
      stairWidth: 9.6,
      hasFourStairs: true,
      hasDragonRamps: true,
      includeDragonSpouts: true,
      hasHeavenHeartStone: false,
    });
    qiguAltar.position.set(0, 0, -96);
    g.add(qiguAltar);
    this._zones.qiguAltarTiers = qiguAltar.userData.tierGroups;

    // 2. Flanking East & West Annex Halls (东西配殿 — Nine-Bay Cobalt-Blue Halls)
    const annexGroup = new THREE.Group();
    annexGroup.name = 'qigu_annex_halls';
    for (const dir of [-1, 1]) {
      const annex = buildImperialHall(THREE, mats, {
        name: dir > 0 ? 'qigu_east_annex' : 'qigu_west_annex',
        width: 36,
        depth: 12,
        wallHeight: 5.4,
        doubleEave: false,
        hipAndGable: true,
        baysX: 9,
        baysZ: 3,
        roofHeight: 4.2,
        roofMat: mats.blueTile,
        hasSubPlinth: true,
        plinthHeight: 1.1,
        beastCount: 5,
        detailedDougong: true,
      });
      annex.rotation.y = dir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      annex.position.set(dir * 64, 0, -64);
      annexGroup.add(annex);
    }

    // 3. Dividing Sacred Wall & 3-Bay Blue-Glazed Huangqian Gate (皇乾门) at Z = -143
    const divZ = -143;
    addSacredWallSegment(THREE, annexGroup, mats, {
      x1: -84, z1: divZ, x2: -9.5, z2: divZ, height: 4.1, thick: 1.35, copingMat: mats.blueRidge,
    });
    addSacredWallSegment(THREE, annexGroup, mats, {
      x1: 9.5, z1: divZ, x2: 84, z2: divZ, height: 4.1, thick: 1.35, copingMat: mats.blueRidge,
    });
    const huangqianmen = buildImperialHall(THREE, mats, {
      name: 'huangqianmen_gate',
      width: 18.5,
      depth: 7.5,
      wallHeight: 4.6,
      doubleEave: false,
      hipAndGable: true,
      baysX: 3,
      baysZ: 2,
      roofHeight: 3.4,
      roofMat: mats.blueTile,
      hasSubPlinth: true,
      plinthHeight: 0.7,
      plaqueText: '皇乾门',
      beastCount: 5,
      detailedDougong: true,
    });
    huangqianmen.position.set(0, 0, divZ);
    annexGroup.add(huangqianmen);

    // 4. Hall of Imperial Zenith (皇乾殿 — North of Hall of Prayer at Z = -167) atop its own Marble Terrace
    const hqdTerrace = buildMarbleTerraceTier(THREE, mats, {
      width: 40,
      depth: 19,
      height: 1.8,
      yBottom: 0,
      balustradeSpacing: 3.4,
      frontGapWidth: 10.5,
      rearGapWidth: 0,
      includeDragonSpouts: true,
    });
    hqdTerrace.position.set(0, 0, -167);
    annexGroup.add(hqdTerrace);

    const hqdStair = buildImperialStairway(THREE, mats, {
      width: 10.2,
      height: 1.8,
      length: 5.2,
      hasDragonRamp: true,
    });
    hqdStair.position.set(0, 0, -167 + 9.4);
    annexGroup.add(hqdStair);

    const huangqiandian = buildImperialHall(THREE, mats, {
      name: 'hall_of_imperial_zenith_huangqiandian',
      width: 32,
      depth: 14,
      wallHeight: 6.2,
      doubleEave: false,
      hipAndGable: true,
      baysX: 5,
      baysZ: 3,
      roofHeight: 5.0,
      roofMat: mats.blueTile,
      hasSubPlinth: false,
      includeLanterns: true,
      plaqueText: '皇乾殿',
      beastCount: 7,
      detailedDougong: true,
    });
    huangqiandian.position.set(0, 1.8, -167);
    annexGroup.add(huangqiandian);

    // 5. 72-Bay Long Sacred Corridor (七十二连房长廊) outside the East Wall of Qigu Altar
    const longCorridor = buildImperialHall(THREE, mats, {
      name: 'seventy_two_bay_sacred_corridor',
      width: 84,
      depth: 8.5,
      wallHeight: 4.4,
      doubleEave: false,
      baysX: 16,
      baysZ: 2,
      roofHeight: 3.1,
      roofMat: mats.greenTile,
      hasSubPlinth: true,
      plinthHeight: 0.7,
      beastCount: 3,
      detailedDougong: false,
    });
    longCorridor.rotation.y = Math.PI * 0.5;
    longCorridor.position.set(104, 0, -108);
    annexGroup.add(longCorridor);

    annexGroup.userData.restY = 0;
    g.add(annexGroup);
    this._zones.annexHalls = annexGroup;
  }

  // =========================================================================
  // ZONE 5 & 6: HERO CENTERPIECE — HALL OF PRAYER FOR GOOD HARVESTS (祈年殿)
  //             + Qigu Ceremonial Bronze Treasures (鎏金铜缸、铜鼎香炉、日晷、燔柴炉)
  // =========================================================================
  _buildZone5And6HallOfPrayerAndTreasures() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone5_6_hall_of_prayer_and_treasures';
    this.rootGroup.add(g);

    // 1. HALL OF PRAYER FOR GOOD HARVESTS (祈年殿) crowning the 6.0m Qigu Marble Altar
    const qiniandian = buildHallOfPrayerForGoodHarvests(THREE, mats);
    qiniandian.position.set(0, 6.0, -96);
    g.add(qiniandian);
    this._qiniandian = qiniandian;

    // 2. Ceremonial Bronze Treasures on the Qigu Altar Terrace & Courtyard Forecourt
    const ornaments = new THREE.Group();
    ornaments.name = 'qigu_ceremonial_treasures';

    for (const dir of [-1, 1]) {
      const tripodTop = buildIncenseTripod(THREE, mats);
      tripodTop.position.set(dir * 9.5, 6.0, -72.5);
      ornaments.add(tripodTop);

      const vatTop = buildGildedVat(THREE, mats, { scale: 0.92 });
      vatTop.position.set(dir * 18.5, 6.0, -78.5);
      ornaments.add(vatTop);

      const tripodCourt = buildIncenseTripod(THREE, mats);
      tripodCourt.position.set(dir * 13.5, 0, -45.5);
      ornaments.add(tripodCourt);

      const vatCourt = buildGildedVat(THREE, mats, { scale: 0.96 });
      vatCourt.position.set(dir * 26.5, 0, -45.5);
      ornaments.add(vatCourt);
    }

    const sundial = buildSundial(THREE, mats);
    sundial.position.set(22, 0, -56);
    ornaments.add(sundial);

    // Green-glazed sacrificial burnt-offering furnace + 2 openwork iron braziers in SE Qigu courtyard
    const qiguFurnace = buildBurntOfferingFurnace(THREE, mats);
    qiguFurnace.scale.setScalar(0.88);
    qiguFurnace.position.set(52, 0, -42);
    ornaments.add(qiguFurnace);

    for (let i = 0; i < 2; i++) {
      const br = buildIronBrazier(THREE, mats);
      br.position.set(44 + i * 3.8, 0, -37);
      ornaments.add(br);
    }

    ornaments.userData.restY = 0;
    g.add(ornaments);
    this._zones.ornaments = ornaments;
  }

  // =========================================================================
  // Chronological Construction Kinematics (`step` ∈ [0.0 .. 10.0])
  // =========================================================================
  setStep(stepVal) {
    const step = Math.max(0, Math.min(10, Number(stepVal) || 0));
    this._step = step;

    animateRisingGroup(
      this._zones.sacredWalls,
      rangeProgress(step, 0.4, 1.3),
      { scaleY: true }
    );

    animateRisingGroup(
      this._zones.huanqiu,
      rangeProgress(step, 1.2, 2.5),
      { scaleY: true }
    );

    animateRisingGroup(
      this._zones.echoWall,
      rangeProgress(step, 2.4, 3.8),
      { scaleY: true }
    );

    animateRisingGroup(
      this._zones.danbiBridge,
      rangeProgress(step, 3.6, 4.9),
      { scaleY: true }
    );

    const tiers = this._zones.qiguAltarTiers || [];
    animateRisingGroup(tiers[0], rangeProgress(step, 4.8, 5.4), { scaleY: true });
    animateRisingGroup(tiers[1], rangeProgress(step, 5.2, 5.8), { scaleY: true });
    animateRisingGroup(tiers[2], rangeProgress(step, 5.6, 6.2), { scaleY: true });
    animateRisingGroup(this._zones.annexHalls, rangeProgress(step, 5.4, 6.4), { scaleY: true });
    if (this._zones.qiguAltarZone) {
      this._zones.qiguAltarZone.visible = step > 4.7;
    }

    if (this._qiniandian && this._qiniandian.userData) {
      const {
        plinthGroup,
        innerPillarsGroup,
        lowerEaveGroup,
        middleEaveGroup,
        upperEaveGroup,
      } = this._qiniandian.userData;

      animateRisingGroup(plinthGroup, rangeProgress(step, 6.1, 6.6), { scaleY: true });
      animateRisingGroup(innerPillarsGroup, rangeProgress(step, 6.4, 7.45), { scaleY: true });
      animateRisingGroup(lowerEaveGroup, rangeProgress(step, 7.65, 8.35), { scaleY: false, dropOffset: 6.5 });
      animateRisingGroup(middleEaveGroup, rangeProgress(step, 8.20, 8.90), { scaleY: false, dropOffset: 7.5 });
      animateRisingGroup(upperEaveGroup, rangeProgress(step, 8.75, 9.55), { scaleY: false, dropOffset: 8.5 });
    }

    animateRisingGroup(
      this._zones.ornaments,
      rangeProgress(step, 9.2, 9.95),
      { scaleY: true }
    );

    return this._step;
  }

  getStep() {
    return this._step;
  }

  update(_dt = 0) {
    // Reserved for subtle environmental animations if needed
  }
}
