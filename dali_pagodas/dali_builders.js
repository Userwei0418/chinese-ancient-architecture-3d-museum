/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * 7-Stage Progressive Construction Scene Builders & Spatial Elevation Map (`daliHeightAt`) (v2)
 *
 * Geographical & Axial Layout ("西倚点苍山十九峰积雪，东临洱海万顷碧波"):
 *   - `+X` (East): Erhai Lake (`洱海`, `x > 64`, `y = 0`) + Three-Pagoda Reflection Pool (`三塔聚影池`, `cx = 40, cz = 22`)
 *   - `x = 18 .. 58`: Forecourt Terrace (`y = 1.60`) — Bai `"三滴水"` Garuda Screen Wall, `"崇圣寺"` Marble Paifang, Mountain Gate Hall & Bronze Guardian Lions
 *   - `x = -30 .. 18`: Central Three-Pagoda Sacred Terrace (`y = 4.20`) — `"永镇山川"` Bixi Stele, 69.13m 16-Tier `千寻塔`, North & South 10-Tier Octagonal Twin Pagodas
 *   - `x = -45 .. -30`: Middle Bell & Bai Cloister Terrace (`y = 5.60`) — `南诏建极大钟楼`, `御碑亭`, North/South Bai Painted Side Halls
 *   - `x = -68 .. -45`: High Cangshan Sanctuary Terrace (`y = 7.80`) — 7-bay Double-Eave `雨铜观音殿`
 *   - `-X` (West `x < -72`): Continuous Snow-Capped Cangshan Massif (`点苍山十九峰十八溪`) & Feathered Jade-Belt Cloud Ribbons (`苍山玉带云`)
 */

import {
  createLotusFinialGeo,
  createQianxunSquarePagoda,
  createOctagonalTwinPagoda,
  createNanzhaoHipGableHall,
  createBaiSanfangScreenWall,
  createFourPillarDaliPaifang,
  createOctagonalBellPavilion,
  createYongzhenSteleMonument,
  createBronzeGuardianLion,
  createLotusMarbleBridge,
  createDaliStoneLantern,
  createBronzeRitualCenser,
  createCangshanMountainRange,
  createEastErhaiHills,
  createErhaiSailboat,
  createErhaiEgretBird,
  createPoolLotusCluster,
} from './dali_craft.js';

import {
  createSharedAncientCypress,
  createSharedBlossomTree,
  createSharedWeepingWillow,
  createSharedBroadleafTree,
  createSharedStoneTreeCurb,
} from '../shared_assets/botanical_kit.js';

export const WATER_Y = 0.0;
export const FORECOURT_Y = 1.60;
export const CENTRAL_TERRACE_Y = 4.20;
export const MIDDLE_COURT_Y = 5.60;
export const GUANYIN_TERRACE_Y = 7.80;

// Reflection Pool bounds (`三塔聚影池`)
const POOL_CX = 40.0;
const POOL_CZ = 22.0;
const POOL_RX = 13.5;
const POOL_RZ = 9.2;

export function daliNaturalTerrainY(x, z) {
  // Clean submerged Erhai lakebed east of seawall (`x >= 64`) so zero water Z-fighting occurs
  if (x >= 64) {
    const t = Math.min(1, (x - 64) / 14);
    return 0.65 * (1 - t) - 2.6 * t;
  }
  if (x <= -68) {
    const u = Math.min(1, (-68 - x) / 95);
    const ridgeWave = Math.sin(z * 0.045) * 3.2 + Math.cos(x * 0.05 + z * 0.03) * 2.1;
    return 7.4 + u * u * 34.0 + u * 9.5 + ridgeWave * u;
  }
  // Gentle west-to-east piedmont slope outside the central walled sanctuary
  const slopeT = (64 - x) / 132;
  const baseY = 1.15 + slopeT * 5.85;

  // Deep submerged Reflection Pool basin (`三塔聚影池`) for zero pool-water Z-fighting
  const dxPool = (x - POOL_CX) / POOL_RX;
  const dzPool = (z - POOL_CZ) / POOL_RZ;
  const r2 = dxPool * dxPool + dzPool * dzPool;
  if (r2 < 1.16) {
    const bowl = Math.max(0, 1 - r2 / 1.16);
    return baseY * (1 - bowl) + -1.65 * bowl;
  }

  return baseY + Math.sin(x * 0.06) * Math.cos(z * 0.06) * 0.16;
}

export function daliHeightAt(x, z) {
  if (Math.abs(z) <= 30 && x >= -68 && x < -45) {
    return GUANYIN_TERRACE_Y;
  }
  if (Math.abs(z) <= 36 && x >= -45 && x < -30) {
    return MIDDLE_COURT_Y;
  }
  if (Math.abs(z) <= 36 && x >= -30 && x <= 18) {
    if (x >= -13.2 && x <= 6.2 && Math.abs(z) <= 9.7) {
      return CENTRAL_TERRACE_Y + 1.35;
    }
    return CENTRAL_TERRACE_Y;
  }
  if (Math.abs(z) <= 38 && x > 18 && x <= 58) {
    const dxPool = (x - POOL_CX) / POOL_RX;
    const dzPool = (z - POOL_CZ) / POOL_RZ;
    if (dxPool * dxPool + dzPool * dzPool < 0.96) {
      return WATER_Y;
    }
    return FORECOURT_Y;
  }
  return daliNaturalTerrainY(x, z);
}

// Helper: Stepped Marble Stairway with Sloped Cheeks, Dragon Ramp & Lotus-Bud Finials (`踏跺与御路丹陛`)
function createTerraceStairway(
  THREE,
  materials,
  lotusFinialGeo,
  {
    lowY = 1.6,
    highY = 4.2,
    widthZ = 6.4,
    runX = 4.4,
    hasDragonRamp = true,
  }
) {
  const g = new THREE.Group();
  const rise = highY - lowY;
  const steps = Math.max(6, Math.round(rise / 0.22));
  const stepRun = runX / steps;

  // Single watertight stepped ExtrudeGeometry flight (zero overlapping stair boxes or coplanar faces!)
  const stairShape = new THREE.Shape();
  stairShape.moveTo(0, lowY - 0.35);
  stairShape.lineTo(runX, lowY - 0.35);
  for (let i = 0; i < steps; i++) {
    const xRight = runX - i * stepRun;
    const xLeft = runX - (i + 1) * stepRun;
    const yTop = lowY + ((i + 1) / steps) * (rise - 0.02);
    stairShape.lineTo(xRight, yTop);
    stairShape.lineTo(xLeft, yTop);
  }
  stairShape.closePath();

  const stairGeo = new THREE.ExtrudeGeometry(stairShape, {
    depth: widthZ,
    bevelEnabled: false,
  });
  stairGeo.translate(0, 0, -widthZ * 0.5);
  stairGeo.computeVertexNormals();
  stairGeo.computeBoundingSphere();

  const stairMesh = new THREE.Mesh(stairGeo, materials.daliWhiteMarble);
  stairMesh.castShadow = true;
  stairMesh.receiveShadow = true;
  g.add(stairMesh);

  if (hasDragonRamp) {
    const rampLen = Math.hypot(runX, rise);
    const pitch = Math.atan2(rise, runX);
    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(rampLen, 0.26, widthZ * 0.34),
      materials.carvedLotusMarble
    );
    ramp.position.set(runX * 0.5, (lowY + highY) * 0.5 + 0.06, 0);
    ramp.rotation.z = -pitch;
    g.add(ramp);
  }

  const slopeLen = Math.hypot(runX + 0.3, rise);
  const pitch = Math.atan2(rise, runX);
  for (const sz of [-1, 1]) {
    const cz = sz * (widthZ * 0.5 + 0.18);
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.54, 0.28),
      materials.carvedLotusMarble
    );
    cheek.position.set(runX * 0.5, (lowY + highY) * 0.5 + 0.28, cz);
    cheek.rotation.z = -pitch;

    const botPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.10, 0.32),
      materials.daliWhiteMarble
    );
    botPost.position.set(runX + 0.12, lowY + 0.55, cz);
    const botFin = new THREE.Mesh(lotusFinialGeo, materials.gildedSpireBronze);
    botFin.scale.setScalar(1.18);
    botFin.position.set(runX + 0.12, lowY + 1.09, cz);

    const topPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.10, 0.32),
      materials.daliWhiteMarble
    );
    topPost.position.set(0.08, highY + 0.55, cz);
    const topFin = new THREE.Mesh(lotusFinialGeo, materials.gildedSpireBronze);
    topFin.scale.setScalar(1.18);
    topFin.position.set(0.08, highY + 1.09, cz);

    g.add(cheek, botPost, botFin, topPost, topFin);
  }

  return g;
}

// Helper: Marble Perimeter Balustrade Span with Carved Lotus-Bud Finials (`汉白玉寻杖栏板`)
function createMarbleBalustradeSpan(
  THREE,
  materials,
  lotusFinialGeo,
  { length = 12, alongZ = true } = {}
) {
  const g = new THREE.Group();
  const bays = Math.max(2, Math.round(length / 2.6));
  const bayLen = length / bays;

  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(alongZ ? 0.14 : length, 0.13, alongZ ? length : 0.14),
    materials.daliWhiteMarble
  );
  rail.position.y = 0.78;
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(alongZ ? 0.09 : length, 0.48, alongZ ? length : 0.09),
    materials.carvedLotusMarble
  );
  panel.position.y = 0.38;
  g.add(rail, panel);

  for (let i = 0; i <= bays; i++) {
    const d = -length * 0.5 + i * bayLen;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.94, 0.22),
      materials.daliWhiteMarble
    );
    post.position.set(alongZ ? 0 : d, 0.47, alongZ ? d : 0);
    const cap = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
    cap.position.set(post.position.x, 0.93, post.position.z);
    g.add(post, cap);
  }
  return g;
}

// Helper: Smooth Extruded Elliptical Marble Pool Embankment (`三塔聚影池汉白玉椭圆池岸`)
function createEllipticalPoolEmbankment(THREE, materials, lotusFinialGeo) {
  const g = new THREE.Group();

  // Outer & Inner elliptical ring extruded cleanly with zero jagged overlapping seams
  const outerShape = new THREE.Shape();
  outerShape.absellipse(0, 0, POOL_RX + 0.78, POOL_RZ + 0.78, 0, Math.PI * 2, false, 0);
  const innerHole = new THREE.Path();
  innerHole.absellipse(0, 0, POOL_RX - 0.02, POOL_RZ - 0.02, 0, Math.PI * 2, true, 0);
  outerShape.holes.push(innerHole);

  const wallGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 2.35,
    bevelEnabled: false,
    curveSegments: 44,
  });
  wallGeo.rotateX(Math.PI * 0.5);
  const wallMesh = new THREE.Mesh(wallGeo, materials.carvedLotusMarble);
  wallMesh.position.y = FORECOURT_Y - 0.08;
  wallMesh.receiveShadow = true;
  g.add(wallMesh);

  // Smooth overhanging marble coping ring (`压顶石缘`)
  const lipOuter = new THREE.Shape();
  lipOuter.absellipse(0, 0, POOL_RX + 0.92, POOL_RZ + 0.92, 0, Math.PI * 2, false, 0);
  const lipHole = new THREE.Path();
  lipHole.absellipse(0, 0, POOL_RX - 0.14, POOL_RZ - 0.14, 0, Math.PI * 2, true, 0);
  lipOuter.holes.push(lipHole);

  const lipGeo = new THREE.ExtrudeGeometry(lipOuter, {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 44,
  });
  lipGeo.rotateX(Math.PI * 0.5);
  const lipMesh = new THREE.Mesh(lipGeo, materials.daliWhiteMarble);
  lipMesh.position.y = FORECOURT_Y + 0.08;
  lipMesh.receiveShadow = true;
  g.add(lipMesh);

  // Carved Balustrade Posts, Lotus Finials & Curved Rails leaving clean N/S Bridge Openings
  const postCount = 32;
  const rx = POOL_RX + 0.38;
  const rz = POOL_RZ + 0.38;
  for (let i = 0; i < postCount; i++) {
    const a0 = (i / postCount) * Math.PI * 2;
    const a1 = ((i + 1) / postCount) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    // Bridge enters near `cos(a) ≈ 0` (North `sin = -1`, South `sin = +1`)
    if (Math.abs(Math.cos(a0)) >= 0.24) {
      const px = Math.cos(a0) * rx;
      const pz = Math.sin(a0) * rz;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.80, 0.18),
        materials.daliWhiteMarble
      );
      post.position.set(px, FORECOURT_Y + 0.48, pz);
      const fin = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
      fin.scale.setScalar(0.84);
      fin.position.set(px, FORECOURT_Y + 0.87, pz);
      g.add(post, fin);
    }

    if (Math.abs(Math.cos(am)) >= 0.28) {
      const x0 = Math.cos(a0) * rx;
      const z0 = Math.sin(a0) * rz;
      const x1 = Math.cos(a1) * rx;
      const z1 = Math.sin(a1) * rz;
      const segLen = Math.hypot(x1 - x0, z1 - z0);
      const yaw = Math.atan2(x1 - x0, z1 - z0);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.11, segLen),
        materials.daliWhiteMarble
      );
      rail.position.set((x0 + x1) * 0.5, FORECOURT_Y + 0.72, (z0 + z1) * 0.5);
      rail.rotation.y = yaw;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.38, segLen),
        materials.carvedLotusMarble
      );
      panel.position.set((x0 + x1) * 0.5, FORECOURT_Y + 0.38, (z0 + z1) * 0.5);
      panel.rotation.y = yaw;
      g.add(rail, panel);
    }
  }

  return g;
}

// Helper: Curved Feathered Jade-Belt Cloud Ribbon (`苍山玉带云`, zero solid spheres!)
function createFeatheredCloudBanner(THREE, materials, { widthZ = 66, heightY = 17, curveX = 6.5 } = {}) {
  const geo = new THREE.PlaneGeometry(widthZ, heightY, 16, 4);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (widthZ * 0.5); // -1 .. +1
    const v = p.getY(i) / (heightY * 0.5);
    const bow = (1 - u * u) * curveX + Math.sin(u * Math.PI * 1.5) * 1.8;
    p.setZ(i, bow + v * 1.4);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, materials.cloudRibbonMist);
  mesh.rotation.y = Math.PI * 0.5; // Broad face oriented toward East (+X) facing the temple & camera!
  return mesh;
}

// ============================================================================
// Master 7-Stage Scene Assembly
// ============================================================================

export function buildAllDaliStages({ THREE, materials }) {
  const stage1 = new THREE.Group(); // Stage 1: Cangshan Snow Massif, Erhai Lake, Reflection Pool & Botanicals
  const stage2 = new THREE.Group(); // Stage 2: Forecourt Terraces, Bai `"三滴水"` Screen Wall, Paifang, Gate Hall & Lions
  const stage3 = new THREE.Group(); // Stage 3: Central Terrace, `"永镇山川"` Bixi Stele & Lower 8 Tiers of Qianxun Pagoda
  const stage4 = new THREE.Group(); // Stage 4: Upper Tiers 9–16 & Gilded Garuda Spire of Qianxun Pagoda
  const stage5 = new THREE.Group(); // Stage 5: North & South 10-Tier Song Octagonal Leaning Twin Pagodas
  const stage6 = new THREE.Group(); // Stage 6: Jianji Bell Pavilion, Bai Painted Side Halls & Rain-Copper Guanyin Hall
  const stage7 = new THREE.Group(); // Stage 7: Erhai Sailboats, Soaring Egrets, Koi, Feathered Cloud Ribbons & Stone Lanterns

  const windBells = [];
  const botanicalSwayTargets = [];
  const sailboats = [];
  const birds = [];
  const koiFish = [];
  const cloudRibbons = [];

  const lotusFinialGeo = createLotusFinialGeo(THREE, 0.92);

  // ==========================================================================
  // STAGE 1: Cangshan-Erhai Piedmont Landscape, Reflection Pool & Shared Botanicals
  // ==========================================================================
  {
    // 1. Sculpted Vertex-Colored Piedmont Terrain (`点苍山麓至洱海西岸台地`)
    const terrainGeo = new THREE.PlaneGeometry(420, 420, 100, 96);
    terrainGeo.rotateX(-Math.PI * 0.5);
    const pos = terrainGeo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cMeadow = new THREE.Color(0x415c3d);
    const cFoothill = new THREE.Color(0x2f4936);
    const cShore = new THREE.Color(0x888474);
    const cBed = new THREE.Color(0x1b343a);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      let vy = daliNaturalTerrainY(vx, vz);

      // Keep terrain strictly below built masonry terraces so it never pokes through flagstones
      if (Math.abs(vz) <= 37.5 && vx >= -68 && vx <= 57.5) {
        const dxPool = (vx - POOL_CX) / POOL_RX;
        const dzPool = (vz - POOL_CZ) / POOL_RZ;
        if (dxPool * dxPool + dzPool * dzPool >= 1.04) {
          vy = Math.min(vy, 0.65);
        }
      }
      pos.setY(i, vy);

      if (vy < -0.15) {
        tmp.copy(cBed);
      } else if (vy < 1.35) {
        tmp.copy(cShore).lerp(cMeadow, Math.max(0, (vy + 0.15) / 1.5));
      } else {
        tmp.copy(cMeadow).lerp(cFoothill, Math.min(1, (vy - 1.35) / 16.0));
      }
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    terrainGeo.computeVertexNormals();
    terrainGeo.computeBoundingSphere();

    const terrainMesh = new THREE.Mesh(terrainGeo, materials.piedmontTerrain);
    terrainMesh.receiveShadow = true;
    stage1.add(terrainMesh);

    // 2. Erhai Lake (`洱海万顷碧波`, cleanly East of seawall `x = 63 .. 323`, zero overlap under forecourt!)
    const erhaiPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 440, 44, 52),
      materials.erhaiWater
    );
    erhaiPlane.rotation.x = -Math.PI * 0.5;
    erhaiPlane.position.set(193.0, WATER_Y, 0);
    erhaiPlane.castShadow = false;
    erhaiPlane.receiveShadow = false;
    stage1.add(erhaiPlane);

    // Dressed Cangshan Granite Lakeside Seawall (`洱海青石驳岸`, strict non-overlapping core + coping!)
    const seawall = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 3.2, 180),
      materials.cangshanAshlarWall
    );
    seawall.position.set(61.0, -0.22, 0);
    seawall.receiveShadow = true;
    const seawallCoping = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.22, 180),
      materials.daliWhiteMarble
    );
    seawallCoping.position.set(61.0, 1.49, 0);
    seawallCoping.receiveShadow = true;
    stage1.add(seawall, seawallCoping);

    // Three-Pagoda Reflection Pool Water (`三塔聚影池`) + Smooth Elliptical Marble Embankment
    const poolSurface = new THREE.Mesh(
      new THREE.CircleGeometry(1.0, 44),
      materials.erhaiWater
    );
    poolSurface.rotation.x = -Math.PI * 0.5;
    poolSurface.scale.set(POOL_RX * 1.02, POOL_RZ * 1.02, 1);
    poolSurface.position.set(POOL_CX, WATER_Y + 0.14, POOL_CZ);
    poolSurface.castShadow = false;
    poolSurface.receiveShadow = false;
    stage1.add(poolSurface);

    const poolEmbankment = createEllipticalPoolEmbankment(THREE, materials, lotusFinialGeo);
    poolEmbankment.position.set(POOL_CX, 0, POOL_CZ);
    stage1.add(poolEmbankment);

    // Floating Water Lily Pads & Pink Lotus Blossoms inside Reflection Pool (`聚影池荷叶青莲`)
    const lotusSpots = [
      [POOL_CX - 7.8, POOL_CZ - 2.6, 8, 1.1],
      [POOL_CX - 6.2, POOL_CZ + 3.8, 7, 2.3],
      [POOL_CX + 7.2, POOL_CZ - 3.2, 8, 3.7],
      [POOL_CX + 6.4, POOL_CZ + 3.4, 6, 4.9],
      [POOL_CX - 3.2, POOL_CZ - 5.4, 5, 6.1],
    ];
    for (const [lx, lz, cnt, sd] of lotusSpots) {
      const cluster = createPoolLotusCluster(THREE, materials, { count: cnt, seed: sd });
      cluster.position.set(lx, WATER_Y + 0.15, lz);
      stage1.add(cluster);
    }

    // Extruded Semicircular Single-Arch Marble Lotus Bridge (`三塔聚影单孔汉白玉拱桥`)
    const lotusBridge = createLotusMarbleBridge(THREE, materials, {
      length: POOL_RZ * 2.04,
      width: 3.15,
      archRise: 1.62,
    });
    lotusBridge.position.set(POOL_CX + 0.5, FORECOURT_Y, POOL_CZ);
    stage1.add(lotusBridge);

    // 3. Continuous Snow-Capped Cangshan Mountain Range (`点苍山十九峰十八溪`) & East Erhai Hills (`海东青山`)
    stage1.add(createCangshanMountainRange(THREE, materials));
    stage1.add(createEastErhaiHills(THREE, materials));

    // 4. Museum-Grade Zero-Sphere Shared Botanicals (`古桧苍松 · 大理山茶花树 · 洱海垂柳 · 阔叶古木`)
    // A. Ancient Yunnan Cypress & Twisted Sacred Pines (`苍山古柏苍松`)
    const cypressSpecs = [
      [-18, -44, 1.24, true],
      [4, -45, 1.12, false],
      [28, -44, 1.05, false],
      [-46, -42, 1.30, true],
      [-64, -38, 1.36, false],
      [-18, 44, 1.22, true],
      [6, 45, 1.10, false],
      [26, 44, 1.04, false],
      [-52, 41, 1.28, false],
      [-74, -24, 1.42, false],
      [-76, 24, 1.40, false],
      [-84, 0, 1.48, true],
      [-72, -52, 1.35, false],
      [-72, 52, 1.35, false],
    ];
    cypressSpecs.forEach(([px, pz, sc, twisted], idx) => {
      const py = daliHeightAt(px, pz);
      const tree = createSharedAncientCypress(THREE, materials, {
        scale: sc,
        seed: idx * 1.37 + 0.8,
        sacredTwisted: twisted,
      });
      tree.group.position.set(px, py - 0.12, pz);
      tree.group.rotation.y = idx * 1.18;
      stage1.add(tree.group);
      botanicalSwayTargets.push(...tree.swayTargets);
    });

    // B. Lakeside Weeping Willows (`聚影池与洱海垂柳`) gracefully framing the Reflection Pool & Seawall
    const willowSpecs = [
      { x: 54.5, z: 31.5, scale: 1.04, leanX: -0.52, leanZ: -0.35 },
      { x: 25.4, z: 31.2, scale: 0.98, leanX: 0.56, leanZ: -0.32 },
      { x: 56.2, z: -22.0, scale: 1.12, leanX: 0.62, leanZ: 0.14 },
      { x: 56.4, z: -36.5, scale: 1.08, leanX: 0.58, leanZ: -0.18 },
      { x: 56.0, z: 46.0, scale: 1.10, leanX: 0.60, leanZ: 0.12 },
    ];
    willowSpecs.forEach((w, idx) => {
      const wy = daliHeightAt(w.x, w.z);
      const willow = createSharedWeepingWillow(THREE, materials, {
        scale: w.scale,
        leanX: w.leanX,
        leanZ: w.leanZ,
        seed: idx * 2.1 + 1.5,
      });
      willow.group.position.set(w.x, wy - 0.08, w.z);
      stage1.add(willow.group);
      botanicalSwayTargets.push(...willow.swayTargets);
    });

    // C. Foothill Broadleaf Camphor Grove (`苍山古香樟阔叶树`)
    const broadleafSpecs = [
      [-32, -48, 1.18],
      [-34, 48, 1.15],
      [44, -46, 1.08],
      [44, 48, 1.10],
      [-80, -38, 1.32],
      [-80, 38, 1.30],
    ];
    broadleafSpecs.forEach(([bx, bz, sc], idx) => {
      const by = daliHeightAt(bx, bz);
      const br = createSharedBroadleafTree(THREE, materials, {
        scale: sc,
        seed: idx * 1.9 + 3.2,
      });
      br.group.position.set(bx, by - 0.12, bz);
      stage1.add(br.group);
      botanicalSwayTargets.push(...br.swayTargets);
    });

    // D. Famous Dali Camellia Blossom Trees (`大理山茶花树`) in Carved Marble Tree Curbs
    const camelliaSpots = [
      [48.2, 10.2, 0.72, 'plum'],
      [30.8, 11.4, 0.68, 'peach'],
      [47.0, -14.2, 0.74, 'plum'],
      [31.5, -14.2, 0.70, 'peach'],
    ];
    camelliaSpots.forEach(([cx, cz, sc, sp], idx) => {
      const cy = daliHeightAt(cx, cz);
      const curb = createSharedStoneTreeCurb(THREE, materials, {
        radius: 1.32,
        height: 0.32,
        sides: 8,
        stoneMat: materials.daliWhiteMarble,
      });
      curb.position.set(cx, cy, cz);
      const cam = createSharedBlossomTree(THREE, materials, {
        scale: sc,
        seed: idx * 2.7 + 0.5,
        species: sp,
      });
      cam.group.position.set(cx, cy + 0.14, cz);
      stage1.add(curb, cam.group);
      botanicalSwayTargets.push(...cam.swayTargets);
    });
  }

  // ==========================================================================
  // STAGE 2: Forecourt Terrace, Bai `"三滴水"` Screen Wall, Paifang & Gate Hall
  // ==========================================================================
  {
    // Monolithic Extruded Forecourt Terrace (`x = 18 .. 58`, `z = -38 .. +38`, `y = 1.60`)
    // with an exact mathematical elliptical cutout for the Reflection Pool (zero overlapping aprons!)
    const fcShape = new THREE.Shape();
    fcShape.moveTo(-20.0, -38.0);
    fcShape.lineTo(20.0, -38.0);
    fcShape.lineTo(20.0, 38.0);
    fcShape.lineTo(-20.0, 38.0);
    fcShape.closePath();

    const poolHole = new THREE.Path();
    poolHole.absellipse(POOL_CX - 38.0, POOL_CZ, POOL_RX + 0.12, POOL_RZ + 0.12, 0, Math.PI * 2, true, 0);
    fcShape.holes.push(poolHole);

    const fcGeo = new THREE.ExtrudeGeometry(fcShape, {
      depth: 2.8,
      bevelEnabled: false,
      curveSegments: 44,
    });
    // Normalize ExtrudeGeometry world-meter UVs to match Central Terrace flagstone repeat scale (prevents moiré!)
    const fcUv = fcGeo.attributes.uv;
    for (let i = 0; i < fcUv.count; i++) {
      fcUv.setXY(i, (fcUv.getX(i) + 20.0) / 48.0, (fcUv.getY(i) + 38.0) / 72.0);
    }
    fcGeo.rotateX(Math.PI * 0.5);
    fcGeo.computeVertexNormals();
    fcGeo.computeBoundingSphere();

    const forecourtMesh = new THREE.Mesh(fcGeo, materials.cangshanFlagstone);
    forecourtMesh.position.set(38.0, FORECOURT_Y, 0);
    forecourtMesh.receiveShadow = true;
    stage2.add(forecourtMesh);

    // East Lakeside Entrance Stairs (`x = 58 -> 61.5, z = 0`, `y = 0.45 -> 1.60`)
    const lakeStairs = createTerraceStairway(THREE, materials, lotusFinialGeo, {
      lowY: 0.45,
      highY: FORECOURT_Y,
      widthZ: 7.6,
      runX: 3.2,
      hasDragonRamp: false,
    });
    lakeStairs.position.set(58.0, 0, 0);
    stage2.add(lakeStairs);

    // 1. Bai `"三滴水"` Sacred Garuda Screen Wall (`金翅鸟三滴水照壁`)
    const screenWall = createBaiSanfangScreenWall(THREE, materials);
    screenWall.position.set(51.2, FORECOURT_Y, 0);
    stage2.add(screenWall);

    // 2. Four-Pillar `"崇圣寺"` Dali Marble Archway (`四柱三间冲天石牌坊`)
    const paifang = createFourPillarDaliPaifang(THREE, materials);
    paifang.position.set(38.8, FORECOURT_Y, 0);
    stage2.add(paifang);

    // 3. `"崇圣寺"` Double-Eave Mountain Gate Hall (`崇圣寺山门重檐歇山殿`)
    const gateHall = createNanzhaoHipGableHall(THREE, materials, {
      baysZ: 5,
      bayWidthZ: 3.5,
      depthX: 8.8,
      stylobateH: 1.05,
      colHeight: 4.3,
      doubleEave: true,
      upperColHeight: 2.35,
      plaqueMat: materials.plaqueChongsheng,
      hasFrontBackStairs: true,
    });
    gateHall.position.set(25.2, FORECOURT_Y, 0);
    stage2.add(gateHall);

    // 4. Pair of Sculpted Bronze Guardian Lions flanking the Mountain Gate (`山门镇守铜狮`)
    for (const sz of [-1, 1]) {
      const lion = createBronzeGuardianLion(THREE, materials, { side: sz, scale: 1.02 });
      lion.position.set(32.2, FORECOURT_Y, sz * 3.85);
      stage2.add(lion);
    }
  }

  // ==========================================================================
  // STAGE 3: Central Three-Pagoda Terrace, `"永镇山川"` Bixi Stele & Lower Qianxun
  // ==========================================================================
  let qianxunPagoda = null;
  {
    // Strict non-overlapping vertical stacking: ashlar core ends at `CENTRAL_TERRACE_Y - 0.24`, flagstone top fills `-0.24 .. 0`!
    const centralCore = new THREE.Mesh(
      new THREE.BoxGeometry(47.96, 5.16, 71.96),
      materials.cangshanAshlarWall
    );
    centralCore.position.set(-6.0, CENTRAL_TERRACE_Y - 0.24 - 2.58, 0);
    centralCore.receiveShadow = true;
    stage3.add(centralCore);

    const centralTop = new THREE.Mesh(
      new THREE.BoxGeometry(48.32, 0.24, 72.32),
      materials.cangshanFlagstone
    );
    centralTop.position.set(-6.0, CENTRAL_TERRACE_Y - 0.12, 0);
    centralTop.receiveShadow = true;
    stage3.add(centralTop);

    // Carved Marble Perimeter Balustrades around Central Terrace
    for (const sz of [-1, 1]) {
      const sideRail = createMarbleBalustradeSpan(THREE, materials, lotusFinialGeo, {
        length: 47.6,
        alongZ: false,
      });
      sideRail.position.set(-6.0, CENTRAL_TERRACE_Y, sz * 35.7);
      stage3.add(sideRail);

      const eastRail = createMarbleBalustradeSpan(THREE, materials, lotusFinialGeo, {
        length: 31.4,
        alongZ: true,
      });
      eastRail.position.set(17.7, CENTRAL_TERRACE_Y, sz * 20.0);
      stage3.add(eastRail);
    }

    // Grand Dragon-Ramp Stairs ascending from Forecourt (`y = 1.60`) to Central Terrace (`y = 4.20`)
    const centralStairs = createTerraceStairway(THREE, materials, lotusFinialGeo, {
      lowY: FORECOURT_Y,
      highY: CENTRAL_TERRACE_Y,
      widthZ: 6.8,
      runX: 3.8,
      hasDragonRamp: true,
    });
    centralStairs.position.set(18.0, 0, 0);
    stage3.add(centralStairs);

    // Ming-Dynasty `"永镇山川"` Bixi Dragon-Tortoise Stele, Ritual Censers & Courtyard Camellias
    const yongzhenStele = createYongzhenSteleMonument(THREE, materials, 1.08);
    yongzhenStele.position.set(11.6, CENTRAL_TERRACE_Y, 0);
    stage3.add(yongzhenStele);

    for (const sz of [-1, 1]) {
      const censer = createBronzeRitualCenser(THREE, materials);
      censer.position.set(11.6, CENTRAL_TERRACE_Y, sz * 4.8);
      stage3.add(censer);

      const curb = createSharedStoneTreeCurb(THREE, materials, {
        radius: 1.42,
        height: 0.34,
        sides: 8,
        stoneMat: materials.daliWhiteMarble,
      });
      curb.position.set(13.8, CENTRAL_TERRACE_Y, sz * 11.8);
      const cam = createSharedBlossomTree(THREE, materials, {
        scale: 0.78,
        seed: sz > 0 ? 5.2 : 8.4,
        species: sz < 0 ? 'peach' : 'plum',
      });
      cam.group.position.set(13.8, CENTRAL_TERRACE_Y + 0.14, sz * 11.8);
      stage3.add(curb, cam.group);
      botanicalSwayTargets.push(...cam.swayTargets);
    }

    // Tang-Nanzhao 16-Tier `千寻塔` (Lower Sumeru Pedestal + Tiers 1–8 in Stage 3; Tiers 9–16 + Spire in Stage 4!)
    qianxunPagoda = createQianxunSquarePagoda(THREE, materials, { windBellList: windBells });
    qianxunPagoda.position.set(-3.5, CENTRAL_TERRACE_Y, 0);

    const upperTiers = qianxunPagoda.userData.upperTiersGroup;
    qianxunPagoda.remove(upperTiers);
    upperTiers.position.set(-3.5, CENTRAL_TERRACE_Y, 0);
    stage3.add(qianxunPagoda);
    stage4.add(upperTiers);
  }

  // ==========================================================================
  // STAGE 5: North & South 10-Tier Song Octagonal Leaning Twin Pagodas (`鼎足三分`)
  // ==========================================================================
  {
    const northPagoda = createOctagonalTwinPagoda(THREE, materials, {
      leanRadX: -0.015,
      leanRadZ: -0.016,
      windBellList: windBells,
    });
    northPagoda.position.set(-20.5, CENTRAL_TERRACE_Y, -21.5);
    stage5.add(northPagoda);

    const southPagoda = createOctagonalTwinPagoda(THREE, materials, {
      leanRadX: 0.015,
      leanRadZ: -0.016,
      windBellList: windBells,
    });
    southPagoda.position.set(-20.5, CENTRAL_TERRACE_Y, 21.5);
    stage5.add(southPagoda);

    // Axial Stone Worship Pavings linking Qianxun Pagoda to the Twin Pagodas (`拜塔甬道`)
    for (const sz of [-1, 1]) {
      const walk = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.08, 12.5),
        materials.daliWhiteMarble
      );
      walk.position.set(-20.5, CENTRAL_TERRACE_Y + 0.04, sz * 10.2);
      stage5.add(walk);
    }
  }

  // ==========================================================================
  // STAGE 6: Jianji Bell Pavilion, Bai Cloisters & Elevated `雨铜观音殿`
  // ==========================================================================
  {
    // 1. Middle Sanctuary Terrace (`x = -45 .. -30`, `z = -36 .. +36`, `y = 5.60`, strictly non-overlapping!)
    const midTerrace = new THREE.Mesh(
      new THREE.BoxGeometry(14.96, 6.56, 71.96),
      materials.cangshanAshlarWall
    );
    midTerrace.position.set(-37.5, MIDDLE_COURT_Y - 0.24 - 3.28, 0);
    midTerrace.receiveShadow = true;
    const midPaving = new THREE.Mesh(
      new THREE.BoxGeometry(15.0, 0.24, 72.24),
      materials.cangshanFlagstone
    );
    midPaving.position.set(-37.5, MIDDLE_COURT_Y - 0.12, 0);
    midPaving.receiveShadow = true;
    stage6.add(midTerrace, midPaving);

    const midStairs = createTerraceStairway(THREE, materials, lotusFinialGeo, {
      lowY: CENTRAL_TERRACE_Y,
      highY: MIDDLE_COURT_Y,
      widthZ: 6.2,
      runX: 3.0,
      hasDragonRamp: false,
    });
    midStairs.position.set(-30.0, 0, 0);
    stage6.add(midStairs);

    const bellPavilion = createOctagonalBellPavilion(THREE, materials, { hasGiantBell: true });
    bellPavilion.position.set(-37.5, MIDDLE_COURT_Y, -14.8);
    const stelePavilion = createOctagonalBellPavilion(THREE, materials, { hasGiantBell: false });
    stelePavilion.position.set(-37.5, MIDDLE_COURT_Y, 14.8);
    stage6.add(bellPavilion, stelePavilion);

    // North & South Bai Painted Courtyard Side Halls (`南北白族翘角耳墙配殿`)
    for (const sz of [-1, 1]) {
      const sideHall = createNanzhaoHipGableHall(THREE, materials, {
        baysZ: 3,
        bayWidthZ: 3.4,
        depthX: 6.8,
        stylobateH: 0.72,
        colHeight: 3.8,
        doubleEave: false,
        baiGableWalls: true,
        hasFrontBackStairs: true,
        hasSideBalustrade: false,
      });
      sideHall.rotation.y = sz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      sideHall.position.set(-37.5, MIDDLE_COURT_Y, sz * 29.2);
      stage6.add(sideHall);
    }

    // 2. High Cangshan Sanctuary Terrace (`x = -68 .. -45`, `z = -30 .. +30`, `y = 7.80`, strictly non-overlapping!)
    const highTerrace = new THREE.Mesh(
      new THREE.BoxGeometry(22.96, 8.76, 59.96),
      materials.cangshanAshlarWall
    );
    highTerrace.position.set(-56.5, GUANYIN_TERRACE_Y - 0.24 - 4.38, 0);
    highTerrace.receiveShadow = true;

    const highPaving = new THREE.Mesh(
      new THREE.BoxGeometry(23.0, 0.24, 60.28),
      materials.cangshanFlagstone
    );
    highPaving.position.set(-56.5, GUANYIN_TERRACE_Y - 0.12, 0);
    highPaving.receiveShadow = true;
    stage6.add(highTerrace, highPaving);

    for (const sz of [-1, 1]) {
      const sideB = createMarbleBalustradeSpan(THREE, materials, lotusFinialGeo, {
        length: 22.8,
        alongZ: false,
      });
      sideB.position.set(-56.5, GUANYIN_TERRACE_Y, sz * 29.7);
      stage6.add(sideB);

      const frontB = createMarbleBalustradeSpan(THREE, materials, lotusFinialGeo, {
        length: 25.4,
        alongZ: true,
      });
      frontB.position.set(-45.1, GUANYIN_TERRACE_Y, sz * 17.0);
      stage6.add(frontB);
    }

    const highStairs = createTerraceStairway(THREE, materials, lotusFinialGeo, {
      lowY: MIDDLE_COURT_Y,
      highY: GUANYIN_TERRACE_Y,
      widthZ: 7.4,
      runX: 4.2,
      hasDragonRamp: true,
    });
    highStairs.position.set(-45.0, 0, 0);
    stage6.add(highStairs);

    // 3. Monumental 7-Bay Double-Eave `雨铜观音殿` (`Rain-Copper Guanyin Grand Hall`)
    const guanyinHall = createNanzhaoHipGableHall(THREE, materials, {
      baysZ: 7,
      bayWidthZ: 3.65,
      depthX: 12.8,
      stylobateH: 1.35,
      colHeight: 5.2,
      doubleEave: true,
      upperColHeight: 3.05,
      plaqueMat: materials.plaqueYutong,
      hasGuanyinStatue: true,
      hasFrontBackStairs: true,
      hasSideBalustrade: true,
    });
    guanyinHall.position.set(-56.2, GUANYIN_TERRACE_Y, 0);
    stage6.add(guanyinHall);

    for (const sz of [-1, 1]) {
      const c = createBronzeRitualCenser(THREE, materials);
      c.position.set(-47.2, GUANYIN_TERRACE_Y, sz * 5.2);
      stage6.add(c);
    }
  }

  // ==========================================================================
  // STAGE 7: Poetic Life — Stone Lanterns, Erhai Sailboats, Egrets, Koi & Feathered Jade-Belt Clouds
  // ==========================================================================
  {
    // 1. 22 Grounded Tang-Nanzhao Hexagonal Stone Lanterns along the Sacred Axis (`南诏石灯列阵`)
    const lanternCoords = [
      [45.0, -7.2],
      [45.0, 7.2],
      [33.5, -7.2],
      [33.5, 7.2],
      [15.2, -6.5],
      [15.2, 6.5],
      [6.5, -11.5],
      [6.5, 11.5],
      [-3.5, -13.5],
      [-3.5, 13.5],
      [-15.0, -12.0],
      [-15.0, 12.0],
      [-26.5, -11.5],
      [-26.5, 11.5],
      [-33.5, -7.0],
      [-33.5, 7.0],
      [-41.5, -7.0],
      [-41.5, 7.0],
      [-47.8, -9.2],
      [-47.8, 9.2],
      [47.5, 15.5],
      [32.5, 15.5],
    ];
    for (const [lx, lz] of lanternCoords) {
      const lantern = createDaliStoneLantern(THREE, materials);
      lantern.position.set(lx, daliHeightAt(lx, lz), lz);
      stage7.add(lantern);
    }

    // 2. Five Traditional Bai White-Sail Wooden Boats gliding on Erhai (`洱海白帆木船`)
    const boatConfigs = [
      { baseX: 92, baseZ: -38, speed: 1.55, rangeZ: 78, dir: 1, scale: 1.12 },
      { baseX: 118, baseZ: 26, speed: 1.25, rangeZ: 88, dir: -1, scale: 1.24 },
      { baseX: 146, baseZ: -64, speed: 1.40, rangeZ: 95, dir: 1, scale: 1.18 },
      { baseX: 82, baseZ: 48, speed: 1.15, rangeZ: 70, dir: -1, scale: 0.98 },
      { baseX: 174, baseZ: 12, speed: 1.32, rangeZ: 105, dir: 1, scale: 1.30 },
    ];
    boatConfigs.forEach((cfg, idx) => {
      const boat = createErhaiSailboat(THREE, materials, cfg.scale);
      if (cfg.dir < 0) boat.rotation.y = Math.PI;
      boat.position.set(cfg.baseX, WATER_Y, cfg.baseZ);
      stage7.add(boat);
      sailboats.push({ mesh: boat, ...cfg, phase: idx * 1.4 });
    });

    // 3. Twelve White Egrets soaring gracefully between Cangshan & Erhai (`苍洱白鹭齐飞`)
    for (let b = 0; b < 12; b++) {
      const bird = createErhaiEgretBird(THREE, materials, 0.92 + (b % 3) * 0.14);
      stage7.add(bird);
      birds.push({
        mesh: bird,
        wingL: bird.userData.wingL,
        wingR: bird.userData.wingR,
        centerX: 16 + (b % 4) * 14,
        centerZ: (b - 5.5) * 8.5,
        altY: 28 + (b % 5) * 5.2,
        orbitR: 26 + (b % 3) * 12,
        speed: 0.24 + (b % 4) * 0.04,
        phase: b * 0.58,
      });
    }

    // 4. Golden Koi Swimming in the Three-Pagoda Reflection Pool (`聚影池锦鲤`)
    const koiGeo = new THREE.CapsuleGeometry(0.08, 0.34, 4, 8);
    koiGeo.rotateX(Math.PI * 0.5);
    for (let k = 0; k < 10; k++) {
      const fish = new THREE.Mesh(koiGeo, materials.koiGold);
      stage7.add(fish);
      koiFish.push({
        mesh: fish,
        rx: 3.5 + (k % 4) * 1.9,
        rz: 2.6 + (k % 3) * 1.6,
        speed: 0.38 + (k % 3) * 0.12,
        phase: k * 0.95,
      });
    }

    // 5. Soft Radial-Feathered Cangshan Jade-Belt Cloud Ribbons (`苍山玉带云`, zero solid sphere blobs!)
    const cloudConfigs = [
      { x: -116, y: 40, z: -138, w: 92, h: 20 },
      { x: -124, y: 46, z: -76, w: 84, h: 18 },
      { x: -114, y: 39, z: -12, w: 98, h: 22 },
      { x: -128, y: 48, z: 34, w: 88, h: 19 },
      { x: -118, y: 41, z: 92, w: 94, h: 21 },
      { x: -126, y: 45, z: 152, w: 86, h: 18 },
    ];
    cloudConfigs.forEach((cc, idx) => {
      const ribbon = createFeatheredCloudBanner(THREE, materials, {
        widthZ: cc.w,
        heightY: cc.h,
        curveX: 7.5,
      });
      ribbon.position.set(cc.x, cc.y, cc.z);
      stage7.add(ribbon);
      cloudRibbons.push({ mesh: ribbon, baseZ: cc.z, phase: idx * 1.15 });
    });
  }

  return {
    stages: [stage1, stage2, stage3, stage4, stage5, stage6, stage7],
    animated: {
      windBells,
      botanicalSwayTargets,
      sailboats,
      birds,
      koiFish,
      cloudRibbons,
    },
  };
}
