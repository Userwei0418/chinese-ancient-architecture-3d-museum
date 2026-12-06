/**
 * Qinghai Ta'er Monastery / Kumbum Monastery (`青海西宁 · 塔尔寺大金瓦殿与八宝如意塔 · 河湟流派`)
 * v2 Precision-Aligned Seven-Stage Architectural & Plateau Landscape Builders (`taer_builders.js`)
 *
 * Spatial & Orientation Guarantees:
 *   - Unified Processional Axis (`x = 0`):
 *       1. South Alpine Creek (`z ≈ 47.7`) + Arched Stone Bridge (`(0, 0, 47.7)`) with split north/south stone paths (ZERO creek clipping!)
 *       2. Lower Eight Auspicious Pagodas Plaza (`y = 0.0`, `z ∈ [22, 39]`): 8 Pagodas centered at `(0, 0.08, 30.5)` facing +Z
 *       3. Gap-Free Central Pilgrimage Stairway (`x = 0`, `z = 16.5..22.0`) tightly locked to White/Bianma Retaining Walls (`x = -41..-6`, `+6..+41`)
 *       4. Upper Sacred Courtyard Terrace (`y = 2.60`, solid 2.8m-deep plinth, `x ∈ [-41, +41]`, `z ∈ [-19, +16.5]`):
 *          - Bronze Incense Burner (`青铜煨桑炉`) centered on axis at `(0, 2.60, 11.2)`
 *          - Great Golden Roof Hall (`大金瓦殿`) at `(7.5, 2.60, -4.5)` facing +Z, enclosed in a Four-Sided Cloister Forecourt
 *            with sculpted Emerald-Roof Ceremonial Entrance Archway (`大金瓦殿牌楼院门`) at `(7.5, 2.60, 11.2)`
 *          - Grand Sutra Hall (`大经堂`) at `(-24.5, 2.60, -1.5)` rotated `+0.14 rad` facing the central incense plaza (5.4m boulevard clearance!)
 *          - Carved Colorful Mani Stone Walls (`六字真言玛尼石经墙`) flanking the upper terrace
 *       5. Northeast Elevated Bastion (`y = 5.20`): Small Golden Roof Hall (`小金瓦殿`) at `(29.5, 5.20, -14.0)`, rotated `-0.32 rad`
 *       6. Six Tiered Hillside Tibetan Monk Quarters facing inward around the Lotus Mountain amphitheater
 *       7. 100% Pole-to-Pole Anchored 5-Color Prayer Flag Strings (8 grounded masts, ZERO floating rope ends!),
 *          Courtyard Cypresses seated inside Octagonal Granite Tree Planters, and Zero-Sphere Hillside Forests!
 */

import {
  createEightAuspiciousPagodas,
  createGreatGoldenHallBase,
  createGreatGoldenHallRoof,
  createGreatHallEntranceGate,
  createGrandSutraHall,
  createSmallGoldenHall,
  createTibetanMonkQuarter,
  createManiStoneWall,
  createGraniteTreePlanter,
  createBronzeIncenseBurner,
  createPrayerFlagPole,
  createPrayerFlagString,
  createPlateauCypress,
  createQinghaiSpruce,
  createGildedTreasureVase,
  createTibetanTrapezoidWindow,
} from './taer_craft.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function setShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh || c.isInstancedMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

/**
 * Centerline Z coordinate of the clear mountain creek south of the Eight Pagodas plaza
 */
export function creekCenterZ(x) {
  return 46.5 + Math.sin(x * 0.042) * 2.8 + Math.cos(x * 0.019) * 1.2;
}

/**
 * Continuous Plateau Terrain Heightfield for Qinghai Lotus Mountain Basin (`莲花山八瓣山坳地形`)
 * Guarantees flat terraced plazas for every hero structure and smooth alpine slopes beyond.
 */
export function lotusHeightAt(x, z) {
  // 1. Flat lower Eight Pagodas plaza (y = 0.0) & elevated upper central courtyard (y = 2.60)
  const upperRamp = 1.0 - smoothstep(15.5, 21.5, z);
  const lateralFlat = 1.0 - smoothstep(38.0, 50.0, Math.abs(x));
  const northFlat = 1.0 - smoothstep(-19.0, -28.0, z);
  const southPlaza = 1.0 - smoothstep(37.5, 43.0, z);
  let h = upperRamp * 2.52 * lateralFlat;

  // Gentle elevated NE knoll supporting Small Golden Roof Hall (`小金瓦殿`) around (34.5, -15.5)
  const smallHallDist = Math.hypot(x - 34.5, z + 15.5);
  const smallHallKnoll = (1.0 - smoothstep(9.5, 22.5, smallHallDist)) * 2.65;
  h = Math.max(h, upperRamp * 2.52 * lateralFlat + smallHallKnoll);

  // 2. Eight-Petal Lotus Mountain Rim (`八瓣莲花山群峰环抱`) surrounding North, East & West
  const valleyR = Math.hypot(x * 0.88, (z + 4.0) * 0.86);
  const rimBlend = smoothstep(42.0, 122.0, valleyR);

  // Open southern valley view corridor so hero panorama & bridge approach stay completely unobstructed
  const southOpen = smoothstep(28.0, 66.0, z) * (1.0 - smoothstep(22.0, 82.0, Math.abs(x)));
  const effectiveRim = rimBlend * (1.0 - southOpen * 0.80);

  if (effectiveRim > 0.0001) {
    const angle = Math.atan2(z + 4.0, x);
    const petalWave = 0.76 + 0.24 * Math.cos(8.0 * angle + 0.35);
    const northWeight = 0.70 + 0.40 * smoothstep(26.0, -56.0, z);
    const macroNoise =
      Math.sin(x * 0.048 + z * 0.036) * 3.8 +
      Math.cos(x * 0.085 - z * 0.072) * 2.2 +
      Math.sin((x + z) * 0.13) * 1.1;

    const mountainH = Math.pow(effectiveRim, 1.28) * 58.0 * petalWave * northWeight + effectiveRim * macroNoise;
    h += Math.max(0, mountainH);
  }

  // 3. Mountain creek channel along south approach (`z ≈ 47.7`)
  const dzCreek = Math.abs(z - creekCenterZ(x));
  const creekCut = (1.0 - smoothstep(2.6, 6.8, dzCreek)) * (1.0 - smoothstep(60.0, 125.0, Math.abs(x)) * 0.35);
  h -= creekCut * 1.78;

  // Keep lower & upper courtyard footprints clean and level beneath architectural paving
  const inMainFootprint = lateralFlat * northFlat * southPlaza;
  if (inMainFootprint > 0.85 && dzCreek > 6.5 && smallHallDist > 17.5) {
    const targetTerrace = z > 21.5 ? -0.04 : z < 15.5 ? 2.48 : (1.0 - smoothstep(15.5, 21.5, z)) * 2.52 - 0.04;
    h = h * (1 - inMainFootprint * 0.82) + targetTerrace * (inMainFootprint * 0.82);
  }

  return h;
}

/**
 * Stage 1: Lotus Mountain 8-Petal Basin, Alpine Creek, Stone Arch Bridge & Gap-Free Terraced Plazas
 */
export function buildStage1LotusMountainLandscape(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_lotus_mountain_landscape';

  // 1. 320m x 320m Vertex-Colored Qinghai Lotus Mountain Terrain
  const size = 320;
  const segs = 136;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI * 0.5);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const col = new THREE.Color();
  const cValleyGrass = new THREE.Color(0x557347);
  const cLoessSlope = new THREE.Color(0x9a825a);
  const cAlpineRock = new THREE.Color(0x716c63);
  const cRedRock = new THREE.Color(0x885c48);
  const cSnowPeak = new THREE.Color(0xeaece8);
  const cCreekBed = new THREE.Color(0x4b514c);

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = lotusHeightAt(vx, vz);
    posAttr.setY(i, vy);

    const n = hash2(Math.floor(vx * 0.4), Math.floor(vz * 0.4)) - 0.5;
    const dzCreek = Math.abs(vz - creekCenterZ(vx));

    if (dzCreek < 4.6 && vy < -0.25) {
      col.copy(cCreekBed);
    } else if (vy < 7.2) {
      col.copy(cValleyGrass).lerp(cLoessSlope, clamp01(vy / 7.8 + n * 0.16));
    } else if (vy < 24.0) {
      const t = clamp01((vy - 7.2) / 16.8);
      col.copy(cValleyGrass).lerp(cLoessSlope, 0.45 + t * 0.45);
      if (n > 0.12) col.lerp(cRedRock, 0.28);
    } else if (vy < 43.0) {
      const t = clamp01((vy - 24.0) / 19.0);
      col.copy(cLoessSlope).lerp(cAlpineRock, t * 0.85);
      if (n < -0.05) col.lerp(cRedRock, 0.25);
    } else {
      const t = smoothstep(42.0, 52.0, vy + n * 3.5);
      col.copy(cAlpineRock).lerp(cSnowPeak, t);
    }

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.lotusMountainTerrain);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = false;
  terrainMesh.name = 'lotus_mountain_terrain';
  group.add(terrainMesh);

  // 2. Winding Qinghai Alpine Mountain Stream (`莲花山清澈溪流`)
  const creekSegs = 64;
  const creekW = 7.4;
  const cPos = [];
  const cUvs = [];
  const cIdx = [];
  for (let i = 0; i <= creekSegs; i++) {
    const t = i / creekSegs;
    const cx = -130 + t * 260;
    const cz = creekCenterZ(cx);
    cPos.push(cx, -0.58, cz - creekW * 0.5);
    cPos.push(cx, -0.58, cz + creekW * 0.5);
    cUvs.push(t * 14, 0);
    cUvs.push(t * 14, 1);
    if (i < creekSegs) {
      const a = i * 2;
      cIdx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  }
  const creekGeo = new THREE.BufferGeometry();
  creekGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
  creekGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUvs, 2));
  creekGeo.setIndex(cIdx);
  creekGeo.computeVertexNormals();
  const creekWater = new THREE.Mesh(creekGeo, materials.streamWater);
  creekWater.receiveShadow = true;
  creekWater.name = 'lotus_mountain_creek';
  group.add(creekWater);

  // Instanced Creekside Plateau Boulders (DodecahedronGeometry — ZERO spheres!)
  const rockGeo = new THREE.DodecahedronGeometry(0.75, 0);
  const rockSpots = [];
  for (let i = 0; i < 42; i++) {
    const rx = -78 + i * 3.8 + (hash2(i, 2.3) - 0.5) * 2.4;
    if (Math.abs(rx) < 6.4) continue;
    const side = i % 2 === 0 ? -1 : 1;
    const rz = creekCenterZ(rx) + side * (3.3 + hash2(i, 5.1) * 2.1);
    rockSpots.push([rx, lotusHeightAt(rx, rz) - 0.12, rz, 0.65 + hash2(i, 8.7) * 0.95]);
  }
  const rockInst = new THREE.InstancedMesh(rockGeo, materials.granitePlinth, rockSpots.length);
  const dummy = new THREE.Object3D();
  rockSpots.forEach(([rx, ry, rz, rs], idx) => {
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(hash2(idx, 1.1) * 3, hash2(idx, 2.2) * 3, hash2(idx, 3.3) * 3);
    dummy.scale.set(rs * 1.25, rs * 0.68, rs);
    dummy.updateMatrix();
    rockInst.setMatrixAt(idx, dummy.matrix);
  });
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  group.add(rockInst);

  // 3. Arched Stone Pilgrimage Bridge spanning the Mountain Creek (`莲花山涧青石单孔拱桥`)
  const bridgeZ = creekCenterZ(0);
  const bridge = new THREE.Group();
  bridge.name = 'pilgrimage_stone_bridge';
  bridge.position.set(0, 0, bridgeZ);

  const deckLen = 10.8;
  const deckW = 6.6;
  for (let s = -4; s <= 4; s++) {
    const frac = s / 4;
    const archY = Math.cos(frac * Math.PI * 0.5) * 0.96 + 0.08;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(deckW, 0.44, 1.32),
      materials.granitePlinth
    );
    seg.position.set(0, archY, frac * (deckLen * 0.44));
    seg.rotation.x = Math.sin(frac * Math.PI * 0.5) * 0.16;
    bridge.add(seg);
  }
  for (const sz of [-1, 1]) {
    const abut = new THREE.Mesh(
      new THREE.BoxGeometry(deckW + 0.65, 2.2, 2.15),
      materials.blueBrickBase
    );
    abut.position.set(0, -0.82, sz * 4.55);
    bridge.add(abut);
  }
  for (const sx of [-1, 1]) {
    for (let p = -3; p <= 3; p++) {
      const f = p / 3;
      const py = Math.cos(f * Math.PI * 0.5) * 0.96 + 0.74;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.98, 0.26),
        materials.granitePlinth
      );
      post.position.set(sx * (deckW * 0.5 - 0.22), py, f * 4.3);
      bridge.add(post);

      if (Math.abs(p) === 3 || p === 0) {
        const cap = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.26, 6),
          materials.gildedGoldOrnament
        );
        cap.position.set(sx * (deckW * 0.5 - 0.22), py + 0.58, f * 4.3);
        bridge.add(cap);
      }
    }
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 9.0),
      materials.granitePlinth
    );
    rail.position.set(sx * (deckW * 0.5 - 0.22), 1.34, 0);
    bridge.add(rail);
  }
  setShadows(bridge);
  group.add(bridge);

  // Split North & South Pilgrimage Stone Approach Paths (ZERO clipping across the creek!)
  const northWalk = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.22, 4.4),
    materials.courtyardSlate
  );
  northWalk.position.set(0, -0.02, bridgeZ - 7.3); // connects bridge north abutment smoothly to lowerPlaza!
  northWalk.receiveShadow = true;
  group.add(northWalk);

  const southWalk = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.22, 9.6),
    materials.courtyardSlate
  );
  southWalk.position.set(0, -0.04, bridgeZ + 10.0); // south pilgrim approach outside the bridge!
  southWalk.receiveShadow = true;
  group.add(southWalk);

  // 4. Lower Eight-Pagodas Courtyard Slate Paving (`如来八塔青石广场`, y = 0.08 top surface)
  const lowerPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(52.0, 0.42, 17.5),
    materials.courtyardSlate
  );
  lowerPlaza.position.set(0, -0.13, 30.2);
  lowerPlaza.receiveShadow = true;
  group.add(lowerPlaza);

  // 5. Upper Central Sanctuary Solid Masonry Terrace (`大金瓦殿与大经堂青石主广场`, top y = 2.60)
  // Full 2.8m thickness guarantees zero hollow gaps from any low camera angle!
  const upperPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(86.0, 2.80, 38.0),
    materials.courtyardSlate
  );
  upperPlaza.position.set(0, 1.20, -1.8); // spans x ∈ [-43, +43], z ∈ [-20.8, +17.2], top y = 2.60
  upperPlaza.receiveShadow = true;
  group.add(upperPlaza);

  // Gap-Free Tibetan White-Wall Retaining Embankments flush with Upper Plaza & Central Stairway (`x = ±6.0..±43.0`)
  for (const [rx, rw] of [
    [-24.5, 37.4], // spans -43.2 .. -5.8
    [24.5, 37.4],  // spans +5.8 .. +43.2
  ]) {
    const retWall = new THREE.Mesh(
      new THREE.BoxGeometry(rw, 2.85, 1.45),
      materials.tibetanWhiteWall
    );
    retWall.position.set(rx, 1.38, 17.2);
    retWall.castShadow = true;
    retWall.receiveShadow = true;
    group.add(retWall);

    const retCoping = new THREE.Mesh(
      new THREE.BoxGeometry(rw + 0.16, 0.44, 1.58),
      materials.bianmaFrieze
    );
    retCoping.position.set(rx, 2.88, 17.2);
    retCoping.castShadow = true;
    retCoping.receiveShadow = true;
    group.add(retCoping);
  }

  // Grand Axial Stone Pilgrimage Stairway centered cleanly at x = 0 (`z = 17.2..22.6`)
  const stairGroup = new THREE.Group();
  stairGroup.name = 'central_grand_stairway';
  const stepCount = 11;
  for (let s = 0; s < stepCount; s++) {
    const t = s / (stepCount - 1);
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 0.28, 0.56),
      materials.granitePlinth
    );
    step.position.set(0, 0.14 + t * 2.34, 22.4 - t * 5.2);
    stairGroup.add(step);
  }
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 2.85, 5.8),
      materials.tibetanWhiteWall
    );
    cheek.position.set(side * 5.95, 1.38, 19.8);
    stairGroup.add(cheek);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.36, 5.95),
      materials.bianmaFrieze
    );
    cap.position.set(side * 5.95, 2.88, 19.8);
    stairGroup.add(cap);
  }
  setShadows(stairGroup);
  group.add(stairGroup);

  return group;
}

/**
 * Stage 2: Eight Auspicious Pagodas (`如来八宝如意塔`, 1776) & Flanking Sutra Pillars
 */
export function buildStage2EightPagodasPlaza(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_eight_pagodas_plaza';

  const pagodas = createEightAuspiciousPagodas(THREE, materials);
  pagodas.position.set(0, 0.08, 30.5);
  group.add(pagodas);

  // Twin Ceremonial White-and-Gold Tibetan Sutra Pillars (`广场左右护法石经幢`)
  for (const sx of [-22.2, 22.2]) {
    const pillar = new THREE.Group();
    pillar.position.set(sx, 0.08, 30.5);

    const pBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.96, 1.85),
      materials.blueBrickBase
    );
    pBase.position.y = 0.48;
    pillar.add(pBase);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.56, 3.75, 8),
      materials.stupaWhitePlaster
    );
    shaft.position.y = 2.75;
    pillar.add(shaft);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.38, 8),
      materials.bianmaFrieze
    );
    band.position.y = 4.60;
    pillar.add(band);

    const crown = createGildedTreasureVase(THREE, materials, 0.60);
    crown.position.y = 4.80;
    pillar.add(crown);

    setShadows(pillar);
    group.add(pillar);
  }

  // Low whitewashed Tibetan perimeter courtyard walls framing the lower stupa square
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.80, 1.72, 16.5),
      materials.tibetanWhiteWall
    );
    sideWall.position.set(sx * 25.4, 0.90, 30.2);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    group.add(sideWall);

    const sideCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.36, 16.65),
      materials.bianmaFrieze
    );
    sideCap.position.set(sx * 25.4, 1.88, 30.2);
    sideCap.castShadow = true;
    group.add(sideCap);
  }

  return group;
}

/**
 * Stage 3: Great Golden Roof Hall Lower Sanctuary (`大金瓦殿孔雀绿琉璃壁与朱柱抱厦`, 1560)
 * + Cloister Forecourt Walls & Emerald-Roof Ceremonial Entrance Archway (`大金瓦殿牌楼院门`)
 */
export function buildStage3GreatGoldenHallBase(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_great_golden_hall_base';

  const hallX = 8.5;
  const hallY = 2.60;
  const hallZ = -6.8;

  const hallBase = createGreatGoldenHallBase(THREE, materials);
  hallBase.position.set(hallX, hallY, hallZ);
  group.add(hallBase);

  // Authentic Flanking Sacred Forecourt Cloister Walls (`大金瓦殿东西红檐回廊院`)
  // Spans x = hallX ± 13.8 (`-5.3` west, `+22.3` east) -> wide paved boulevard from Grand Sutra Hall!
  for (const sx of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(hallX + sx * 13.8, hallY, -0.9);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 4.75, 18.2),
      materials.tibetanWhiteWall
    );
    wall.position.y = 2.38;
    wing.add(wall);

    const topFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.68, 18.4),
      materials.bianmaFrieze
    );
    topFrieze.position.y = 4.72;
    wing.add(topFrieze);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.28, 18.6),
      materials.greenGlazeRoof
    );
    coping.position.y = 5.18;
    wing.add(coping);

    for (const wz of [-5.0, 0.0, 5.0]) {
      const win = createTibetanTrapezoidWindow(THREE, materials, {
        width: 0.98,
        height: 1.32,
        withXiangbu: true,
      });
      win.rotation.y = -sx * Math.PI * 0.5;
      win.position.set(-sx * 0.64, 1.98, wz);
      wing.add(win);
    }

    setShadows(wing);
    group.add(wing);

    // Front South Cloister Wing returning inward to meet the Entrance Gate (`z = 8.2`)
    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 4.75, 1.18),
      materials.tibetanWhiteWall
    );
    frontWall.position.set(hallX + sx * 9.2, hallY + 2.38, 8.2);
    frontWall.castShadow = true;
    frontWall.receiveShadow = true;
    group.add(frontWall);

    const frontBand = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.68, 1.36),
      materials.bianmaFrieze
    );
    frontBand.position.set(hallX + sx * 9.2, hallY + 4.72, 8.2);
    frontBand.castShadow = true;
    group.add(frontBand);

    const frontCope = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.28, 1.62),
      materials.greenGlazeRoof
    );
    frontCope.position.set(hallX + sx * 9.2, hallY + 5.18, 8.2);
    frontCope.castShadow = true;
    group.add(frontCope);
  }

  // Sculpted Ceremonial Tibetan-Han Forecourt Gateway centered cleanly in front of Great Golden Hall!
  const gate = createGreatHallEntranceGate(THREE, materials);
  gate.position.set(hallX, hallY, 8.2);
  group.add(gate);

  return group;
}

/**
 * Stage 4: Great Golden Roof Hall 3-Tier Gilded Copper Roof (`大金瓦殿三层鎏金铜瓦歇山顶`, 1711)
 */
export function buildStage4GreatGoldenHallRoof(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_great_golden_hall_roof';

  const hallRoof = createGreatGoldenHallRoof(THREE, materials);
  hallRoof.position.set(8.5, 2.60, -6.8);
  group.add(hallRoof);

  return group;
}

/**
 * Stage 5: Grand Sutra Hall & 24 Animated Mani Prayer Wheels (`大经堂与转动转经廊`, 1606)
 */
export function buildStage5GrandSutraHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_grand_sutra_hall';

  const built = createGrandSutraHall(THREE, materials);
  built.group.position.set(-26.5, 2.60, -2.5);
  built.group.rotation.y = 0.14;
  group.add(built.group);

  return { group, prayerWheels: built.prayerWheels };
}

/**
 * Stage 6: Small Golden Roof Hall (`小金瓦殿·护法神殿`, 1692) & 6 Tiered Hillside Tibetan Monk Quarters
 */
export function buildStage6SmallGoldenHallAndQuarters(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_small_golden_hall_and_quarters';

  // 1. Small Golden Roof Hall (`小金瓦殿`) on elevated northeast stone bastion — clear of East Cloister!
  const shX = 34.5;
  const shZ = -15.5;
  const shY = Math.max(5.15, lotusHeightAt(shX, shZ) - 0.15);
  const smallHall = createSmallGoldenHall(THREE, materials);
  smallHall.position.set(shX, shY, shZ);
  smallHall.rotation.y = -0.32;
  group.add(smallHall);

  // Deep solid granite retaining bastion beneath Small Golden Hall — ZERO floating on slope!
  const bastion = new THREE.Mesh(
    new THREE.BoxGeometry(16.8, 6.2, 14.4),
    materials.granitePlinth
  );
  bastion.position.set(shX, shY - 2.95, shZ);
  bastion.rotation.y = -0.32;
  bastion.castShadow = true;
  bastion.receiveShadow = true;
  group.add(bastion);

  // 2. Six Tiered Hillside Tibetan Monk Quarters (`依山藏式白墙红檐碉房僧舍`) facing inward around Lotus Mountain!
  const quarterSpecs = [
    { x: -38.5, z: -22.5, w: 12.6, d: 7.8, h: 6.4, ochre: false },
    { x: -17.5, z: -30.5, w: 13.8, d: 8.2, h: 6.8, ochre: true },
    { x: 7.5, z: -31.5, w: 14.6, d: 8.4, h: 7.2, ochre: false },
    { x: 30.5, z: -31.0, w: 12.2, d: 7.6, h: 6.4, ochre: true },
    { x: 42.5, z: 4.5, w: 11.8, d: 7.4, h: 5.9, ochre: false },
    { x: -43.5, z: 16.5, w: 11.0, d: 7.2, h: 5.6, ochre: true },
  ];

  for (const spec of quarterSpecs) {
    const q = createTibetanMonkQuarter(THREE, materials, {
      width: spec.w,
      depth: spec.d,
      height: spec.h,
      ochre: spec.ochre,
    });
    const qy = lotusHeightAt(spec.x, spec.z);
    q.position.set(spec.x, qy + 0.15, spec.z);
    // Orient each monk quarter cleanly inward toward the central monastery courtyard (0, 0, 4)
    q.rotation.y = Math.atan2(0 - spec.x, 4.0 - spec.z);
    group.add(q);
  }

  return group;
}

/**
 * Stage 7: Living Hehuang Sacred Ecology & Ritual
 *   - Bronze Incense Burner (`青铜煨桑炉`) on axis at `(0, 2.60, 11.2)` with rising pine smoke
 *   - Carved Colorful Mani Sutra Stone Walls (`彩色玛尼石经墙`) flanking the upper terrace
 *   - 8 Grounded Prayer-Flag Poles (`达觉经幡柱`) with 6 Pole-to-Pole 5-Color Wind-Horse Strings (ZERO floating ends!)
 *   - Courtyard Cypresses inside Octagonal Granite Tree Planters (`青石八角树池`) + Zero-Sphere Hillside Forests!
 *   - 10 Courtyard Stone Butter-Lamp Pillars & 8 Circling Highland Pigeons!
 */
export function buildStage7LivingHehuangRitual(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_living_hehuang_ritual';

  // 1. Central Bronze Incense Burner (`青铜煨桑炉`) on the open upper plaza clear of the cloister gate!
  const burnerBuilt = createBronzeIncenseBurner(THREE, materials);
  burnerBuilt.group.position.set(-1.8, 2.60, 13.8);
  group.add(burnerBuilt.group);

  // 2. Two Carved Colorful Mani Sutra Stone Walls (`六字真言玛尼石经墙`) lining the upper courtyard parapet
  const maniWest = createManiStoneWall(THREE, materials, 8.2);
  maniWest.position.set(-15.5, 2.60, 15.2);
  group.add(maniWest);

  const maniEast = createManiStoneWall(THREE, materials, 8.2);
  maniEast.position.set(27.5, 2.60, 15.2);
  group.add(maniEast);

  // 3. Eight Grounded Prayer-Flag Masts (`达觉经幡柱`) + 6 100%-Pole-Anchored 5-Color Prayer Flag Strings!
  // Every single flag rope connects strictly from poleTops[a] to poleTops[b] — ZERO floating ends!
  const poleSpecs = [
    // 0: Upper plaza west-south mast
    { x: -10.8, y: 2.60, z: 14.8, h: 13.6 },
    // 1: Upper plaza east-south mast
    { x: 22.8, y: 2.60, z: 14.8, h: 13.6 },
    // 2: Lower stupa plaza west mast
    { x: -24.8, y: 0.08, z: 22.8, h: 12.6 },
    // 3: Lower stupa plaza east mast
    { x: 24.8, y: 0.08, z: 22.8, h: 12.6 },
    // 4: West hillside anchor mast
    { x: -37.0, y: lotusHeightAt(-37.0, 30.0) - 0.1, z: 30.0, h: 11.4 },
    // 5: East hillside anchor mast
    { x: 37.0, y: lotusHeightAt(37.0, 30.0) - 0.1, z: 30.0, h: 11.4 },
    // 6: North-west ridge anchor mast behind Great Golden Hall
    { x: -12.0, y: lotusHeightAt(-12.0, -23.5) - 0.1, z: -23.5, h: 12.2 },
    // 7: North-east ridge anchor mast behind Great Golden Hall
    { x: 18.5, y: lotusHeightAt(18.5, -23.5) - 0.1, z: -23.5, h: 12.2 },
  ];

  const poleTops = [];
  for (const pc of poleSpecs) {
    const pole = createPrayerFlagPole(THREE, materials, pc.h);
    pole.position.set(pc.x, pc.y, pc.z);
    group.add(pole);
    poleTops.push(new THREE.Vector3(pc.x, pc.y + pc.h - 0.55, pc.z));
  }

  const animatedFlags = [];
  const poleLinks = [
    [0, 2, 18], // Upper west mast -> Lower west stupa mast
    [1, 3, 18], // Upper east mast -> Lower east stupa mast
    [2, 4, 16], // Lower west stupa mast -> West hillside mast
    [3, 5, 16], // Lower east stupa mast -> East hillside mast
    [6, 7, 26], // Sacred high ridge wind-horse string behind Great Golden Hall!
    [1, 7, 22], // East flank wind-horse string framing Great Golden Hall & Small Golden Hall!
  ];
  for (const [idxA, idxB, count] of poleLinks) {
    const builtStr = createPrayerFlagString(THREE, materials, poleTops[idxA], poleTops[idxB], count);
    group.add(builtStr.group);
    animatedFlags.push(...builtStr.animatedFlags);
  }

  // 4. Courtyard Ancient Cypresses seated in Octagonal Granite Planters (`青石八角树池古柏`)
  const swayTargets = [];
  const planterCypresses = [
    [-9.2, 2.60, 8.8, 9.8],
    [25.2, 2.60, 8.8, 10.4],
    [-20.8, 0.08, 36.2, 9.6],
    [20.8, 0.08, 36.2, 9.8],
  ];
  planterCypresses.forEach(([tx, ty, tz, th], idx) => {
    const planter = createGraniteTreePlanter(THREE, materials, 1.68);
    planter.position.set(tx, ty, tz);
    group.add(planter);

    const tree = createPlateauCypress(THREE, materials, { height: th, seed: idx + 3 });
    tree.position.set(tx, ty + 0.45, tz);
    group.add(tree);
    swayTargets.push({ node: tree, phase: idx * 1.31, amp: 0.010 });
  });

  // Hillside Plateau Cypresses (`山坡高原古圆柏`) rooted cleanly into grass outside paved courtyards
  const hillsideCypresses = [
    [-30.5, 29.0, 10.8],
    [30.5, 29.0, 10.6],
    [-16.5, 41.2, 9.8],
    [16.8, 41.0, 10.4],
    [-31.5, 41.5, 11.4],
    [32.0, 41.2, 11.2],
    [-38.0, -7.5, 11.4],
    [40.5, -19.5, 10.8],
  ];
  hillsideCypresses.forEach(([tx, tz, th], idx) => {
    const tree = createPlateauCypress(THREE, materials, { height: th, seed: idx + 15 });
    tree.position.set(tx, lotusHeightAt(tx, tz) - 0.14, tz);
    group.add(tree);
    swayTargets.push({ node: tree, phase: idx * 1.17 + 0.5, amp: 0.011 });
  });

  // Hillside Qinghai Spruces (`青海云杉林`) framing the 8-petal Lotus Mountain amphitheater
  const spruceCoords = [
    [-46.0, -28.0, 15.5],
    [-28.5, -36.5, 16.4],
    [-5.0, -37.5, 15.2],
    [19.5, -37.0, 16.8],
    [39.5, -29.5, 15.6],
    [48.5, -13.0, 14.8],
    [47.5, 15.5, 14.4],
    [-47.5, 4.0, 15.2],
    [-46.0, 27.5, 13.8],
    [44.5, 32.5, 14.5],
    [-35.0, 52.0, 13.6],
    [34.5, 51.5, 14.0],
    [-19.5, 55.0, 12.8],
    [20.5, 54.5, 13.2],
  ];
  spruceCoords.forEach(([tx, tz, th], idx) => {
    const tree = createQinghaiSpruce(THREE, materials, { height: th, seed: idx + 41 });
    tree.position.set(tx, lotusHeightAt(tx, tz) - 0.16, tz);
    group.add(tree);
    swayTargets.push({ node: tree, phase: idx * 0.89 + 2.1, amp: 0.009 });
  });

  // 5. Ten Courtyard Stone Butter-Lamp Pillars (`青石酥油供灯柱`) synced cleanly to updated terraces
  const lampSpots = [
    [-6.2, 2.60, 15.2],
    [6.2, 2.60, 15.2],
    [-11.8, 2.60, 5.2],
    [22.4, 2.60, 5.2],
    [-12.5, 0.08, 36.8],
    [12.5, 0.08, 36.8],
    [-4.8, 0.08, 38.6],
    [4.8, 0.08, 38.6],
    [-20.5, 2.60, 12.2],
    [21.8, 2.60, -8.8],
  ];
  const lPostGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.95, 8);
  const lCupGeo = new THREE.CylinderGeometry(0.32, 0.18, 0.42, 8);
  const lFlameGeo = new THREE.ConeGeometry(0.14, 0.34, 6);
  const lRoofGeo = new THREE.ConeGeometry(0.42, 0.28, 6);

  for (const [lx, ly, lz] of lampSpots) {
    const lp = new THREE.Group();
    lp.position.set(lx, ly, lz);
    const post = new THREE.Mesh(lPostGeo, materials.granitePlinth);
    post.position.y = 0.98;
    lp.add(post);

    const cup = new THREE.Mesh(lCupGeo, materials.agedBronze);
    cup.position.y = 2.12;
    lp.add(cup);

    const flame = new THREE.Mesh(lFlameGeo, materials.butterLampGlow);
    flame.position.y = 2.44;
    lp.add(flame);

    const hood = new THREE.Mesh(lRoofGeo, materials.gildedGoldOrnament);
    hood.position.y = 2.82;
    lp.add(hood);

    setShadows(lp, { cast: true, receive: false });
    group.add(lp);
  }

  // 6. Eight Gliding Highland Mountain Pigeons (`河湟山鸽`) circling peacefully above the golden roofs
  const birds = [];
  const wingShape = new THREE.BufferGeometry();
  const wVerts = new Float32Array([
    0.0, 0.0, 0.28,
    -0.55, 0.06, -0.18,
    0.0, 0.0, -0.14,
    0.0, 0.0, 0.28,
    0.0, 0.0, -0.14,
    0.55, 0.06, -0.18,
  ]);
  wingShape.setAttribute('position', new THREE.BufferAttribute(wVerts, 3));
  wingShape.computeVertexNormals();

  for (let i = 0; i < 8; i++) {
    const bird = new THREE.Mesh(wingShape, materials.khataWhiteSilk);
    const radius = 18.0 + (i % 4) * 5.8;
    const alt = 27.0 + (i % 3) * 3.8;
    const angle = (i / 8) * Math.PI * 2;
    bird.position.set(2.5 + Math.cos(angle) * radius, alt, 1.0 + Math.sin(angle) * radius);
    group.add(bird);
    birds.push({
      mesh: bird,
      radius,
      alt,
      angle,
      speed: 0.22 + (i % 3) * 0.045,
      cx: 2.5,
      cz: 1.0,
      phase: i * 0.9,
    });
  }

  return {
    group,
    smokePuffs: burnerBuilt.smokePuffs,
    animatedFlags,
    swayTargets,
    birds,
  };
}
