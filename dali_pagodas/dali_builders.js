/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * 7-Stage Progressive Construction Scene Builders & Spatial Elevation Map (`daliHeightAt`)
 *
 * Geographical & Axial Layout ("西倚点苍山十九峰积雪，东临洱海万顷碧波"):
 *   - `+X` (East): Erhai Lake (`洱海`, `x > 64`, `y = 0`) + Three-Pagoda Reflection Pool (`三塔聚影池`, `cx = 40, cz = 22`)
 *   - `x = 18 .. 58`: Forecourt Terrace (`y = 1.60`) — Bai `"三滴水"` Garuda Screen Wall, `"崇圣寺"` Marble Paifang, Mountain Gate Hall
 *   - `x = -30 .. 18`: Central Three-Pagoda Sacred Terrace (`y = 4.20`) — `"永镇山川"` Stele, 69.13m 16-Tier `千寻塔`, North & South 10-Tier Octagonal Twin Pagodas
 *   - `x = -45 .. -30`: Middle Bell & Bai Cloister Terrace (`y = 5.60`) — `南诏建极大钟楼`, `御碑亭`, North/South Bai Painted Side Halls & Cloisters
 *   - `x = -68 .. -45`: High Cangshan Sanctuary Terrace (`y = 7.80`) — 7-bay Double-Eave `雨铜观音殿`
 *   - `-X` (West `x < -72`): Rising piedmont pine slopes & Snow-Capped Cangshan Peaks (`苍山应乐峰 · 玉局峰 · 马龙峰`)
 */

import {
  createQianxunSquarePagoda,
  createOctagonalTwinPagoda,
  createNanzhaoHipGableHall,
  createBaiSanfangScreenWall,
  createFourPillarDaliPaifang,
  createOctagonalBellPavilion,
  createYongzhenSteleMonument,
  createLotusMarbleBridge,
  createDaliStoneLantern,
  createBronzeRitualCenser,
  createYunnanPineTree,
  createDaliCamelliaBush,
  createCangshanSnowPeak,
  createErhaiSailboat,
  createErhaiEgretBird,
} from './dali_craft.js';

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
  // Smooth piedmont transition from Cangshan foothills (`x < -68`) down to Erhai (`x > 64`)
  if (x >= 64) {
    const t = Math.min(1, (x - 64) / 22);
    return 1.2 * (1 - t) - 2.4 * t;
  }
  if (x <= -68) {
    const u = Math.min(1, (-68 - x) / 95);
    const ridgeWave = Math.sin(z * 0.045) * 3.2 + Math.cos(x * 0.05 + z * 0.03) * 2.1;
    return 7.4 + u * u * 34.0 + u * 9.5 + ridgeWave * u;
  }
  // Gentle west-to-east slope outside the central walled sanctuary (`|z| > 38`)
  const slopeT = (64 - x) / 132; // 0 at east shore, 1 at west foothills
  const baseY = 1.15 + slopeT * 5.85;

  // Reflection Pool depression (`三塔聚影池`)
  const dxPool = (x - POOL_CX) / POOL_RX;
  const dzPool = (z - POOL_CZ) / POOL_RZ;
  const r2 = dxPool * dxPool + dzPool * dzPool;
  if (r2 < 1.18) {
    const bowl = Math.max(0, 1 - r2 / 1.18);
    return baseY * (1 - bowl) + -1.25 * bowl;
  }

  return baseY + Math.sin(x * 0.06) * Math.cos(z * 0.06) * 0.18;
}

export function daliHeightAt(x, z) {
  // Inside axial sanctuary terraces (`|z| <= 36`)
  if (Math.abs(z) <= 30 && x >= -68 && x < -45) {
    return GUANYIN_TERRACE_Y;
  }
  if (Math.abs(z) <= 36 && x >= -45 && x < -30) {
    return MIDDLE_COURT_Y;
  }
  if (Math.abs(z) <= 36 && x >= -30 && x <= 18) {
    // Qianxun Pagoda central Sumeru platform (`x = -13.2 .. +6.2, |z| <= 9.7`)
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

// Helper: Stepped Marble Stairway with Sloped Cheeks & Optional Dragon Ramp (`踏跺与御路丹陛`)
function createTerraceStairway(
  THREE,
  materials,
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

  for (let i = 0; i < steps; i++) {
    const h = ((i + 1) / steps) * rise;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepRun + 0.06, h + 0.4, widthZ),
      materials.daliWhiteMarble
    );
    // Ascends from +X (lowY) to -X (highY): local x = 0 is top edge at high terrace, +runX is bottom edge!
    step.position.set((steps - 0.5 - i) * stepRun, lowY + (h - 0.4) * 0.5, 0);
    step.receiveShadow = true;
    g.add(step);
  }

  // Carved Cloud-Dragon Central Imperial Ramp (`云龙石雕御路`)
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

  // Flanking Marble Balustrade Cheeks (`垂带栏杆与望柱`)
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
      new THREE.BoxGeometry(0.32, 1.15, 0.32),
      materials.daliWhiteMarble
    );
    botPost.position.set(runX + 0.12, lowY + 0.575, cz);
    const botOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      materials.gildedSpireBronze
    );
    botOrb.position.set(runX + 0.12, lowY + 1.24, cz);

    const topPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.15, 0.32),
      materials.daliWhiteMarble
    );
    topPost.position.set(0.08, highY + 0.575, cz);
    const topOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      materials.gildedSpireBronze
    );
    topOrb.position.set(0.08, highY + 1.24, cz);

    g.add(cheek, botPost, botOrb, topPost, topOrb);
  }

  return g;
}

// Helper: Marble Perimeter Balustrade Segment (`汉白玉寻杖栏板`)
function createMarbleBalustradeSpan(THREE, materials, { length = 12, alongZ = true } = {}) {
  const g = new THREE.Group();
  const bays = Math.max(2, Math.round(length / 2.6));
  const bayLen = length / bays;

  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(alongZ ? 0.14 : length, 0.12, alongZ ? length : 0.14),
    materials.daliWhiteMarble
  );
  rail.position.y = 0.78;
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(alongZ ? 0.09 : length, 0.50, alongZ ? length : 0.09),
    materials.carvedLotusMarble
  );
  panel.position.y = 0.38;
  g.add(rail, panel);

  for (let i = 0; i <= bays; i++) {
    const d = -length * 0.5 + i * bayLen;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.98, 0.22),
      materials.daliWhiteMarble
    );
    post.position.set(alongZ ? 0 : d, 0.49, alongZ ? d : 0);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      materials.daliWhiteMarble
    );
    cap.position.set(post.position.x, 1.05, post.position.z);
    g.add(post, cap);
  }
  return g;
}

// ============================================================================
// Master 7-Stage Scene Assembly
// ============================================================================

export function buildAllDaliStages({ THREE, materials }) {
  const stage1 = new THREE.Group(); // Stage 1: Cangshan Snow Peaks, Erhai Lake & Reflection Pool
  const stage2 = new THREE.Group(); // Stage 2: Forecourt Terraces, Bai `"三滴水"` Screen Wall, Paifang & Mountain Gate
  const stage3 = new THREE.Group(); // Stage 3: Central Terrace, `"永镇山川"` Stele & Lower 8 Tiers of Qianxun Pagoda
  const stage4 = new THREE.Group(); // Stage 4: Upper Tiers 9–16 & Gilded Garuda Spire of Qianxun Pagoda
  const stage5 = new THREE.Group(); // Stage 5: North & South 10-Tier Song Octagonal Leaning Twin Pagodas
  const stage6 = new THREE.Group(); // Stage 6: Jianji Bell Pavilion, Bai Painted Cloisters & Rain-Copper Guanyin Hall
  const stage7 = new THREE.Group(); // Stage 7: Erhai Sailboats, Soaring Egrets, Cangshan Cloud Ribbons & 68 Warm Lanterns

  const windBells = [];
  const treeSwingers = [];
  const sailboats = [];
  const birds = [];
  const koiFish = [];
  const cloudRibbons = [];

  // ==========================================================================
  // STAGE 1: Cangshan-Erhai Piedmont Landscape & Three-Pagoda Reflection Pool
  // ==========================================================================
  {
    // 1. Sculpted Vertex-Colored Piedmont Terrain (`点苍山麓至洱海西岸台地`)
    const terrainGeo = new THREE.PlaneGeometry(420, 380, 96, 86);
    terrainGeo.rotateX(-Math.PI * 0.5);
    const pos = terrainGeo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cMeadow = new THREE.Color(0x415c3d);
    const cFoothill = new THREE.Color(0x324c38);
    const cShore = new THREE.Color(0x888474);
    const cBed = new THREE.Color(0x203a40);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      let vy = daliNaturalTerrainY(vx, vz);

      // Keep terrain neatly below built masonry terraces so it never pokes through flagstones
      if (Math.abs(vz) <= 37.5 && vx >= -68 && vx <= 57.5) {
        const dxPool = (vx - POOL_CX) / POOL_RX;
        const dzPool = (vz - POOL_CZ) / POOL_RZ;
        if (dxPool * dxPool + dzPool * dzPool >= 1.05) {
          vy = Math.min(vy, 0.85);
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

    // 2. Erhai Lake (`洱海万顷碧波`, East `+X`) + Three-Pagoda Reflection Pool (`三塔聚影池`)
    const erhaiPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 420, 48, 48),
      materials.erhaiWater
    );
    erhaiPlane.rotation.x = -Math.PI * 0.5;
    erhaiPlane.position.set(192, WATER_Y, 0);
    stage1.add(erhaiPlane);

    // granite lakeside seawall & pier steps along Erhai (`洱海青石驳岸`, x = 58 .. 64.5)
    const seawall = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 3.2, 160),
      materials.cangshanAshlarWall
    );
    seawall.position.set(61.0, 0.0, 0);
    seawall.receiveShadow = true;
    stage1.add(seawall);

    const poolSurface = new THREE.Mesh(
      new THREE.CircleGeometry(1.0, 36),
      materials.erhaiWater
    );
    poolSurface.rotation.x = -Math.PI * 0.5;
    poolSurface.scale.set(POOL_RX * 1.04, POOL_RZ * 1.04, 1);
    poolSurface.position.set(POOL_CX, WATER_Y + 0.12, POOL_CZ);
    stage1.add(poolSurface);

    // Carved Marble Embankment Ring & Arched Lotus Bridge (`三塔聚影池石栏与聚影拱桥`)
    const poolRimSegs = 28;
    for (let i = 0; i < poolRimSegs; i++) {
      const a0 = (i / poolRimSegs) * Math.PI * 2;
      const a1 = ((i + 1) / poolRimSegs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const x0 = POOL_CX + Math.cos(a0) * POOL_RX;
      const z0 = POOL_CZ + Math.sin(a0) * POOL_RZ;
      const x1 = POOL_CX + Math.cos(a1) * POOL_RX;
      const z1 = POOL_CZ + Math.sin(a1) * POOL_RZ;
      const segLen = Math.hypot(x1 - x0, z1 - z0) + 0.12;
      const yaw = Math.atan2(x1 - x0, z1 - z0);

      const curbWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 2.55, segLen),
        materials.daliWhiteMarble
      );
      curbWall.position.set((x0 + x1) * 0.5, 0.35, (z0 + z1) * 0.5);
      curbWall.rotation.y = yaw;
      stage1.add(curbWall);

      // Leave clear entry openings at North/South ends of the arched bridge (`cos(am)` near 0)
      if (Math.abs(Math.cos(am)) > 0.22) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.20, 0.85, 0.20),
          materials.carvedLotusMarble
        );
        post.position.set(x0, FORECOURT_Y + 0.42, z0);
        stage1.add(post);
      }
    }

    const lotusBridge = createLotusMarbleBridge(THREE, materials, {
      length: POOL_RZ * 2.02,
      width: 3.1,
      archRise: 1.52,
    });
    lotusBridge.position.set(POOL_CX + 0.6, FORECOURT_Y, POOL_CZ);
    stage1.add(lotusBridge);

    // 3. Snow-Capped Cangshan Nineteen Peaks Backdrop (`点苍山十九峰连绵雪岭`: 应乐峰、雪人峰、玉局峰、马龙峰、圣应峰)
    const peakSpecs = [
      { x: -148, z: 0, r: 72, h: 92, snow: 0.61, seed: 1.2 }, // Yingle Peak (`应乐峰` directly behind Chongsheng Temple!)
      { x: -158, z: -64, r: 68, h: 86, snow: 0.63, seed: 2.5 }, // Xueren Peak (`雪人峰`)
      { x: -154, z: 66, r: 70, h: 88, snow: 0.62, seed: 3.8 }, // Yuju Peak (`玉局峰`)
      { x: -172, z: -128, r: 74, h: 84, snow: 0.65, seed: 5.1 }, //蘭峰
      { x: -170, z: 132, r: 76, h: 90, snow: 0.63, seed: 6.4 }, // Malong Peak (`马龙峰`)
      { x: 245, z: -95, r: 62, h: 36, snow: 1.25, seed: 7.9 }, // Distant East Erhai Jizu/Wase hills (`海东青山`, snowLine > 1 = green/slate!)
      { x: 255, z: 85, r: 68, h: 38, snow: 1.25, seed: 9.1 },
    ];
    for (const pk of peakSpecs) {
      const peakMesh = createCangshanSnowPeak(THREE, materials, {
        radius: pk.r,
        height: pk.h,
        snowLine: pk.snow,
        seed: pk.seed,
      });
      peakMesh.position.set(pk.x, 2.0, pk.z);
      stage1.add(peakMesh);
    }

    // 4. Grove of Ancient Yunnan Pines & Dali Camellias (`苍山古松与大理山茶`)
    const pineCoords = [
      [-18, -44, 10.5],
      [4, -45, 9.8],
      [28, -44, 9.2],
      [-46, -42, 11.2],
      [-62, -38, 11.8],
      [-18, 44, 10.2],
      [6, 45, 9.6],
      [26, 43, 8.8],
      [52, 34, 8.6],
      [54, -26, 9.0],
      [-52, 40, 11.0],
      [-74, -22, 12.2],
      [-76, 24, 12.0],
      [-84, 0, 12.8],
    ];
    pineCoords.forEach(([px, pz, ph], idx) => {
      const py = daliHeightAt(px, pz);
      const pine = createYunnanPineTree(THREE, materials, { height: ph, seed: idx + 1.3 });
      pine.position.set(px, py, pz);
      pine.rotation.y = idx * 1.15;
      stage1.add(pine);
      treeSwingers.push({ obj: pine, phase: idx * 0.7 });
    });

    const camelliaSpots = [
      [47, 11, 1.15, false],
      [31, 13, 1.10, true],
      [48, 32, 1.20, false],
      [33, 31, 1.05, true],
      [46, -14, 1.15, false],
      [32, -14, 1.10, true],
    ];
    for (const [cx, cz, sc, isPink] of camelliaSpots) {
      const bush = createDaliCamelliaBush(THREE, materials, { scale: sc, pink: isPink });
      bush.position.set(cx, daliHeightAt(cx, cz) - 0.06, cz);
      stage1.add(bush);
    }
  }

  // ==========================================================================
  // STAGE 2: Forecourt Terrace, Bai `"三滴水"` Screen Wall, Paifang & Gate Hall
  // ==========================================================================
  {
    // Solid Forecourt Terrace (`x = 18 .. 58`, `z = -38 .. +38`, `y = 1.60`)
    // Split around Reflection Pool (`cx = 40, cz = 22`) so pool water stays unobstructed!
    const northForecourt = new THREE.Mesh(
      new THREE.BoxGeometry(40.0, 2.8, 50.0),
      materials.cangshanFlagstone
    );
    northForecourt.position.set(38.0, FORECOURT_Y - 1.4, -13.0);
    northForecourt.receiveShadow = true;
    stage2.add(northForecourt);

    const westPoolApron = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 2.8, 26.0),
      materials.cangshanFlagstone
    );
    westPoolApron.position.set(22.5, FORECOURT_Y - 1.4, 25.0);
    westPoolApron.receiveShadow = true;
    stage2.add(westPoolApron);

    const eastPoolApron = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 2.8, 26.0),
      materials.cangshanFlagstone
    );
    eastPoolApron.position.set(55.25, FORECOURT_Y - 1.4, 25.0);
    eastPoolApron.receiveShadow = true;
    stage2.add(eastPoolApron);

    const southPoolApron = new THREE.Mesh(
      new THREE.BoxGeometry(31.0, 2.8, 6.8),
      materials.cangshanFlagstone
    );
    southPoolApron.position.set(40.0, FORECOURT_Y - 1.4, 34.6);
    southPoolApron.receiveShadow = true;
    stage2.add(southPoolApron);

    // East Lakeside Entrance Stairs (`x = 58 -> 61.5, z = 0`, `y = 0.6 -> 1.60`)
    const lakeStairs = createTerraceStairway(THREE, materials, {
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

    // 3. `"永镇山川"` Double-Eave Mountain Gate Hall (`崇圣寺山门重檐歇山殿`)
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

    // Pair of Bronze Guardian Lions flanking the Mountain Gate (`山门铜狮`)
    for (const sz of [-1, 1]) {
      const lionGrp = new THREE.Group();
      lionGrp.position.set(32.2, FORECOURT_Y, sz * 3.8);
      const ped = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.78, 0.92),
        materials.carvedLotusMarble
      );
      ped.position.y = 0.39;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.78, 0.56),
        materials.antiqueCastBronze
      );
      body.position.set(-0.05, 1.15, 0);
      const mane = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 10, 10),
        materials.gildedSpireBronze
      );
      mane.position.set(0.20, 1.56, 0);
      lionGrp.add(ped, body, mane);
      stage2.add(lionGrp);
    }
  }

  // ==========================================================================
  // STAGE 3: Central Three-Pagoda Terrace, `"永镇山川"` Stele & Lower Qianxun
  // ==========================================================================
  let qianxunPagoda = null;
  {
    // 1. Monumental Central Cangshan Stone Terrace (`三塔主台基`, x = -30 .. +18, z = -36 .. +36, y = 4.20)
    const centralCore = new THREE.Mesh(
      new THREE.BoxGeometry(48.0, 5.4, 72.0),
      materials.cangshanAshlarWall
    );
    centralCore.position.set(-6.0, CENTRAL_TERRACE_Y - 2.7, 0);
    centralCore.receiveShadow = true;
    stage3.add(centralCore);

    const centralTop = new THREE.Mesh(
      new THREE.BoxGeometry(48.4, 0.24, 72.4),
      materials.cangshanFlagstone
    );
    centralTop.position.set(-6.0, CENTRAL_TERRACE_Y - 0.12, 0);
    centralTop.receiveShadow = true;
    stage3.add(centralTop);

    // Carved Marble Perimeter Balustrades around Central Terrace
    for (const sz of [-1, 1]) {
      const sideRail = createMarbleBalustradeSpan(THREE, materials, {
        length: 47.6,
        alongZ: false,
      });
      sideRail.position.set(-6.0, CENTRAL_TERRACE_Y, sz * 35.7);
      stage3.add(sideRail);

      const eastRail = createMarbleBalustradeSpan(THREE, materials, {
        length: 31.4,
        alongZ: true,
      });
      eastRail.position.set(17.7, CENTRAL_TERRACE_Y, sz * 20.0);
      stage3.add(eastRail);
    }

    // Grand Dragon-Ramp Stairs ascending from Forecourt (`y = 1.60`) to Central Terrace (`y = 4.20`)
    const centralStairs = createTerraceStairway(THREE, materials, {
      lowY: FORECOURT_Y,
      highY: CENTRAL_TERRACE_Y,
      widthZ: 6.8,
      runX: 3.8,
      hasDragonRamp: true,
    });
    centralStairs.position.set(18.0, 0, 0);
    stage3.add(centralStairs);

    // 2. Ming-Dynasty `"永镇山川"` Bixi Tortoise Stele & Bronze Ritual Censers
    const yongzhenStele = createYongzhenSteleMonument(THREE, materials, 1.08);
    yongzhenStele.position.set(11.6, CENTRAL_TERRACE_Y, 0);
    stage3.add(yongzhenStele);

    for (const sz of [-1, 1]) {
      const censer = createBronzeRitualCenser(THREE, materials);
      censer.position.set(11.6, CENTRAL_TERRACE_Y, sz * 4.8);
      stage3.add(censer);

      const camellia = createDaliCamelliaBush(THREE, materials, {
        scale: 1.18,
        pink: sz < 0,
      });
      camellia.position.set(13.8, CENTRAL_TERRACE_Y - 0.06, sz * 11.5);
      stage3.add(camellia);
    }

    // 3. Tang-Nanzhao 16-Tier `千寻塔` (Lower Sumeru Pedestal + Tiers 1–8 in Stage 3; Tiers 9–16 + Garuda Spire in Stage 4!)
    qianxunPagoda = createQianxunSquarePagoda(THREE, materials, { windBellList: windBells });
    qianxunPagoda.position.set(-3.5, CENTRAL_TERRACE_Y, 0);

    // Detach `upperTiersGroup` into `stage4` at the exact world coordinates so progressive build animates Tiers 9–16 + Spire!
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
    // North Octagonal Pagoda (`崇圣寺北塔`, z = -21.5, subtle historical lean toward South-East!)
    const northPagoda = createOctagonalTwinPagoda(THREE, materials, {
      leanRadX: -0.015,
      leanRadZ: -0.016,
      windBellList: windBells,
    });
    northPagoda.position.set(-20.5, CENTRAL_TERRACE_Y, -21.5);
    stage5.add(northPagoda);

    // South Octagonal Pagoda (`崇圣寺南塔`, z = +21.5, subtle historical lean toward North-East!)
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
    // 1. Middle Sanctuary Terrace (`x = -45 .. -30`, `z = -36 .. +36`, `y = 5.60`)
    const midTerrace = new THREE.Mesh(
      new THREE.BoxGeometry(15.2, 6.8, 72.0),
      materials.cangshanAshlarWall
    );
    midTerrace.position.set(-37.5, MIDDLE_COURT_Y - 3.4, 0);
    midTerrace.receiveShadow = true;
    const midPaving = new THREE.Mesh(
      new THREE.BoxGeometry(15.4, 0.22, 72.2),
      materials.cangshanFlagstone
    );
    midPaving.position.set(-37.5, MIDDLE_COURT_Y - 0.11, 0);
    midPaving.receiveShadow = true;
    stage6.add(midTerrace, midPaving);

    const midStairs = createTerraceStairway(THREE, materials, {
      lowY: CENTRAL_TERRACE_Y,
      highY: MIDDLE_COURT_Y,
      widthZ: 6.2,
      runX: 3.0,
      hasDragonRamp: false,
    });
    midStairs.position.set(-30.0, 0, 0);
    stage6.add(midStairs);

    // Nanzhao Jianji Giant Bell Pavilion (`南诏建极大钟楼`, North) & Imperial Stele Pavilion (`御碑亭`, South)
    const bellPavilion = createOctagonalBellPavilion(THREE, materials, { hasGiantBell: true });
    bellPavilion.position.set(-37.5, MIDDLE_COURT_Y, -14.8);
    const stelePavilion = createOctagonalBellPavilion(THREE, materials, { hasGiantBell: false });
    stelePavilion.position.set(-37.5, MIDDLE_COURT_Y, 14.8);
    stage6.add(bellPavilion, stelePavilion);

    // North & South Bai `"三坊"` Painted Courtyard Side Halls (`南北白族翘角耳墙配殿`, facing inward toward z = 0)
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
      // Rotate so front (+X local) faces inward (`-sz` along Z)
      sideHall.rotation.y = sz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      sideHall.position.set(-37.5, MIDDLE_COURT_Y, sz * 29.2);
      stage6.add(sideHall);
    }

    // 2. High Cangshan Sanctuary Terrace (`x = -68 .. -45`, `z = -30 .. +30`, `y = 7.80`)
    const highTerrace = new THREE.Mesh(
      new THREE.BoxGeometry(23.2, 9.0, 60.0),
      materials.cangshanAshlarWall
    );
    highTerrace.position.set(-56.5, GUANYIN_TERRACE_Y - 4.5, 0);
    highTerrace.receiveShadow = true;

    const highPaving = new THREE.Mesh(
      new THREE.BoxGeometry(23.6, 0.24, 60.4),
      materials.cangshanFlagstone
    );
    highPaving.position.set(-56.5, GUANYIN_TERRACE_Y - 0.12, 0);
    highPaving.receiveShadow = true;
    stage6.add(highTerrace, highPaving);

    // Perimeter Marble Balustrades around High Guanyin Terrace
    for (const sz of [-1, 1]) {
      const sideB = createMarbleBalustradeSpan(THREE, materials, {
        length: 22.8,
        alongZ: false,
      });
      sideB.position.set(-56.5, GUANYIN_TERRACE_Y, sz * 29.7);
      stage6.add(sideB);

      const frontB = createMarbleBalustradeSpan(THREE, materials, {
        length: 25.4,
        alongZ: true,
      });
      frontB.position.set(-45.1, GUANYIN_TERRACE_Y, sz * 17.0);
      stage6.add(frontB);
    }

    const highStairs = createTerraceStairway(THREE, materials, {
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

    // Ritual Bronze Censers before `雨铜观音殿`
    for (const sz of [-1, 1]) {
      const c = createBronzeRitualCenser(THREE, materials);
      c.position.set(-47.2, GUANYIN_TERRACE_Y, sz * 5.2);
      stage6.add(c);
    }
  }

  // ==========================================================================
  // STAGE 7: Poetic Life — Erhai Sailboats, Egrets, Cloud Ribbons & Stone Lanterns
  // ==========================================================================
  {
    // 1. 28 Grounded Tang-Nanzhao Stone Lanterns along the Sacred Axis (`南诏石灯列阵`)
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

    // 3. Twelve White Egrets / Waterfowl soaring between Cangshan & Erhai (`苍洱白鹭齐飞`)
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

    // 5. Famous Cangshan Jade-Belt Cloud Ribbons (`苍山玉带云`) drifting mid-slope!
    for (let c = 0; c < 6; c++) {
      const ribbon = new THREE.Mesh(
        new THREE.SphereGeometry(14, 14, 10),
        materials.cloudRibbonMist
      );
      ribbon.scale.set(1.3, 0.26, 3.6);
      const baseZ = -110 + c * 44;
      ribbon.position.set(-112 - (c % 2) * 14, 34 + (c % 3) * 4.5, baseZ);
      stage7.add(ribbon);
      cloudRibbons.push({ mesh: ribbon, baseZ, phase: c * 1.1 });
    }
  }

  return {
    stages: [stage1, stage2, stage3, stage4, stage5, stage6, stage7],
    animated: {
      windBells,
      treeSwingers,
      sailboats,
      birds,
      koiFish,
      cloudRibbons,
    },
  };
}
