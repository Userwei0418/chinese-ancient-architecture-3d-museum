/**
 * Inner Mongolia Baotou Wudangzhao Monastery (`内蒙古包头 · 五当召 / 广觉寺 · 漠南流派`)
 * Yinshan Jihuluntu Valley Terrain, Authoritative Elevation Model & 7-Stage Scene Builders (`wudang_builders.js`)
 *
 * Orientation & Coordinate Convention:
 *   +Z = South (Valley Mouth, Wudang Creek & Main Entrance Approach)
 *   -Z = North (Rising Daqing / Yinshan Mountain Slope up to Suburga Stupa Mausoleum)
 *   +X = East  (Dongkuor Yellow Hall, Danggexi Hall, East Monk Quarters, Eastern Aobao Ridge)
 *   -X = West  (Queyilin Hall + Debate Court, East-Facing Ahui Hall, West Monk Quarters)
 */

import {
  createSharedAncientCypress,
  createSharedBroadleafTree,
} from '../shared_assets/botanical_kit.js';

import {
  buildBatteredTibetanHall,
  buildTibetanWhiteStupa,
  buildRetainingTerrace,
  buildSteppedStairway,
  buildTibetanCourtyardLantern,
  buildImperialStoneStele,
  buildManiStonePile,
  buildPrayerWheelGallery,
  buildWeisangBurner,
  buildAobaoAndPrayerFlags,
  buildCreekStoneBridge,
  buildMonkCourtyardHouse,
  enableGroupShadows,
} from './wudang_craft.js';

// ============================================================================
// 1. Authoritative Terrain Heightfield & Engineered Terrace Pads
// ============================================================================

export const WUDANG_TERRACES = {
  southPlaza: { x: 0, z: 41.0, hx: 12.5, hz: 6.5, y: 0.65 },
  suguqin: { x: 0, z: 24.0, hx: 13.5, hz: 10.2, y: 3.2 },
  centralCourt: { x: 0, z: 3.0, hx: 10.5, hz: 7.5, y: 6.8 },
  queyilin: { x: -25.0, z: 13.0, hx: 10.2, hz: 11.5, y: 6.2 },
  dongkuor: { x: 23.0, z: 6.0, hx: 10.2, hz: 9.2, y: 7.6 },
  ahui: { x: -22.0, z: -11.0, hx: 8.6, hz: 9.0, y: 10.6 },
  rimulun: { x: -2.0, z: -15.0, hx: 8.5, hz: 7.5, y: 11.4 },
  danggexi: { x: 24.0, z: -15.0, hx: 9.0, hz: 7.8, y: 12.4 },
  suburga: { x: 0, z: -36.5, hx: 13.5, hz: 10.5, y: 16.8 },
};

const TERRACE_PAD_LIST = Object.values(WUDANG_TERRACES);

export function wudangCreekCenterZ(x) {
  return 54.5 + Math.sin(x * 0.048) * 3.4 + Math.cos(x * 0.022 + 0.8) * 1.8;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function ridgeNoise(x, z) {
  const n1 = Math.sin(x * 0.042 + z * 0.031) * Math.cos(x * 0.025 - z * 0.047);
  const n2 = Math.sin(x * 0.095 - z * 0.072 + 1.4) * 0.45;
  const n3 = Math.cos(x * 0.17 + z * 0.15 - 0.6) * 0.18;
  return n1 + n2 + n3;
}

/**
 * Pure deterministic ground height at (x, z) for the Jihuluntu Valley (`吉忽伦图山谷`)
 */
export function wudangHeightAt(x, z) {
  // Base north-rising amphitheater valley slope (south +Z low, north -Z high)
  const northProgress = Math.max(0, 44 - z);
  let y = Math.pow(northProgress * 0.022, 1.32) * 10.8;

  // Dramatic Yinshan mountain backdrop rising steeply behind Suburga summit (z < -48)
  if (z < -46) {
    const backDist = -46 - z;
    y += Math.pow(backDist * 0.065, 1.42) * 18.5;
  }

  // U-shaped valley canyon flanks rising on East (+X) and West (-X)
  const valleyHalfWidth = 30 + Math.max(0, z + 20) * 0.24;
  const sideExcess = Math.max(0, Math.abs(x) - valleyHalfWidth);
  y += Math.pow(sideExcess * 0.048, 1.38) * 19.0;

  // Sculpted Yinshan granite crag undulations (quiet in core temple terraces, bold on outer ridges)
  const coreDist = Math.hypot(x * 0.85, (z - 2) * 0.72);
  const noiseWeight = smoothstep(26, 72, coreDist);
  y += ridgeNoise(x, z) * (1.2 + noiseWeight * 9.5);

  // Subtle distant mountain ring beyond 105m so horizon never exposes flat slab edges
  const radial = Math.hypot(x, z);
  if (radial > 95) {
    const rim = (radial - 95) / 85;
    const southPass = z > 45 && Math.abs(x) < 42 ? 0.22 : 1.0;
    y += rim * rim * 26 * southPass * (0.75 + 0.35 * Math.sin(Math.atan2(z, x) * 5.0 + 0.4));
  }

  // Carve Wudang Creek channel (`五当沟山溪`) across the southern valley mouth
  const creekDist = Math.abs(z - wudangCreekCenterZ(x));
  const creekCut = 1 - smoothstep(2.4, 9.5, creekDist);
  y = y * (1 - creekCut * 0.82) - creekCut * 2.55;

  // Smoothly blend engineered monastery terrace pads so retaining walls sit flush without terrain bleed
  let padBlendSum = 0;
  let padTargetSum = 0;
  for (let i = 0; i < TERRACE_PAD_LIST.length; i++) {
    const p = TERRACE_PAD_LIST[i];
    const dx = Math.max(0, Math.abs(x - p.x) - p.hx);
    const dz = Math.max(0, Math.abs(z - p.z) - p.hz);
    const dist = Math.hypot(dx, dz);
    const w = 1 - smoothstep(0.0, 5.8, dist);
    if (w > 0.0001) {
      padBlendSum += w;
      padTargetSum += w * (p.y - 0.16);
    }
  }
  if (padBlendSum > 0) {
    const alpha = Math.min(1, padBlendSum);
    const targetY = padTargetSum / padBlendSum;
    y = y * (1 - alpha) + targetY * alpha;
  }

  return y;
}

// Check if a point (x, z) is safely outside all temple buildings & stair corridors (for trees/boulders)
function isClearForVegetation(x, z) {
  // Keep main valley core & stair corridor open
  if (Math.abs(x) < 35 && z > -46 && z < 46) return false;
  // Keep creek bridge & south road clear
  if (Math.abs(x) < 7.5 && z >= 34 && z <= 66) return false;
  // Keep east Aobao ridge clear
  if (Math.hypot(x - 45, z - 34) < 10.5) return false;
  // Keep creek bed itself clear
  if (Math.abs(z - wudangCreekCenterZ(x)) < 5.6) return false;
  return true;
}

// ============================================================================
// 2. Stage 0: Yinshan Jihuluntu Valley Terrain, Wudang Creek & Pine/Birch Forest
// ============================================================================

export function buildStage0ValleyAndCreek(THREE, materials, { botanicalSwayList }) {
  const group = new THREE.Group();
  group.name = 'stage0_valley_and_creek';

  // 1. High-resolution vertex-colored Yinshan mountain valley terrain
  const size = 380;
  const segs = 152;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI * 0.5);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cCreek = new THREE.Color(0x525654);
  const cMeadow = new THREE.Color(0x556747);
  const cSteppe = new THREE.Color(0x7c7458);
  const cGranite = new THREE.Color(0x6e6a64);
  const cSummit = new THREE.Color(0x9d9992);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = wudangHeightAt(x, z);
    pos.setY(i, y);

    // Estimate local slope for exposed Yinshan granite crag shading
    const eps = 1.6;
    const gx = (wudangHeightAt(x + eps, z) - wudangHeightAt(x - eps, z)) / (2 * eps);
    const gz = (wudangHeightAt(x, z + eps) - wudangHeightAt(x, z - eps)) / (2 * eps);
    const slope = Math.hypot(gx, gz);

    const creekDist = Math.abs(z - wudangCreekCenterZ(x));
    const n = 0.5 + 0.5 * Math.sin(x * 0.13 + z * 0.11);

    tmpCol.copy(cMeadow).lerp(cSteppe, smoothstep(8, 34, y) * 0.45 + n * 0.22);
    // Steep canyon faces reveal Yinshan gray-brown granite rock
    tmpCol.lerp(cGranite, smoothstep(0.28, 0.72, slope));
    // High alpine ridges dust toward cool pale granite
    tmpCol.lerp(cSummit, smoothstep(32, 66, y) * 0.65);
    // Creek bed dark wet river stones
    if (creekDist < 8.5) {
      tmpCol.lerp(cCreek, 1 - smoothstep(2.5, 8.5, creekDist));
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(geo, materials.valleyTerrain);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Wudang Creek (`五当沟山溪`) shimmering mountain water ribbon
  const creekSegs = 80;
  const creekW = 9.4;
  const wPositions = [];
  const wUvs = [];
  const wIndices = [];
  for (let i = 0; i <= creekSegs; i++) {
    const t = i / creekSegs;
    const x = -140 + t * 280;
    const cz = wudangCreekCenterZ(x);
    wPositions.push(x, -0.95, cz - creekW * 0.5);
    wPositions.push(x, -0.95, cz + creekW * 0.5);
    wUvs.push(t * 22, 0, t * 22, 1);
    if (i < creekSegs) {
      const b = i * 2;
      wIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const creekGeo = new THREE.BufferGeometry();
  creekGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPositions, 3));
  creekGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wUvs, 2));
  creekGeo.setIndex(wIndices);
  creekGeo.computeVertexNormals();

  const creekMesh = new THREE.Mesh(creekGeo, materials.creekWater);
  creekMesh.receiveShadow = true;
  group.add(creekMesh);

  // 3. Instanced Yinshan Faceted Granite Crags & Creek Boulders (ZERO spheres!)
  const boulderGeo = new THREE.DodecahedronGeometry(1.0, 1);
  const boulderPositions = [];
  for (let i = 0; i < 64; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const rad = 36 + (i % 9) * 9.5;
    const bx = Math.cos(ang) * rad;
    const bz = Math.sin(ang) * rad - 8;
    if (!isClearForVegetation(bx, bz)) continue;
    const by = wudangHeightAt(bx, bz);
    boulderPositions.push({
      x: bx,
      y: by - 0.35,
      z: bz,
      sx: 1.2 + (i % 5) * 0.65,
      sy: 0.7 + (i % 4) * 0.42,
      sz: 1.1 + (i % 3) * 0.6,
      ry: i * 1.1,
    });
  }
  // Creek-bank river boulders
  for (let i = 0; i < 24; i++) {
    const bx = -68 + i * 6.0;
    if (Math.abs(bx) < 6.5) continue;
    const side = i % 2 === 0 ? -1 : 1;
    const bz = wudangCreekCenterZ(bx) + side * (4.1 + (i % 3) * 0.7);
    const by = wudangHeightAt(bx, bz);
    boulderPositions.push({
      x: bx,
      y: by - 0.15,
      z: bz,
      sx: 0.75 + (i % 3) * 0.35,
      sy: 0.45 + (i % 2) * 0.25,
      sz: 0.72 + (i % 4) * 0.22,
      ry: i * 0.85,
    });
  }

  const boulderInst = new THREE.InstancedMesh(boulderGeo, materials.graniteBoulder, boulderPositions.length);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  boulderPositions.forEach((b, idx) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set((idx % 3) * 0.2, b.ry, (idx % 4) * 0.15);
    dummy.scale.set(b.sx, b.sy, b.sz);
    dummy.updateMatrix();
    boulderInst.setMatrixAt(idx, dummy.matrix);
    const shade = 0.84 + (idx % 5) * 0.06;
    cTmp.setRGB(shade, shade * 0.98, shade * 0.95);
    boulderInst.setColorAt(idx, cTmp);
  });
  boulderInst.instanceMatrix.needsUpdate = true;
  if (boulderInst.instanceColor) boulderInst.instanceColor.needsUpdate = true;
  boulderInst.castShadow = true;
  boulderInst.receiveShadow = true;
  boulderInst.computeBoundingSphere();
  group.add(boulderInst);

  // 4. Zero-Sphere Procedural Yinshan Pines & Ancient Cypresses (`阴山苍松古柏`) + Creek Birches (`草原白桦`)
  const pineCoords = [
    // Western canyon flank
    [-46, 36, 1.15], [-52, 22, 1.32], [-56, 6, 1.25], [-50, -8, 1.18],
    [-55, -26, 1.35], [-44, -38, 1.28], [-35, -48, 1.22], [-22, -55, 1.35],
    // Eastern canyon flank
    [48, 20, 1.22], [54, 4, 1.32], [52, -14, 1.28], [48, -30, 1.25],
    [38, -46, 1.30], [24, -55, 1.35], [10, -58, 1.22], [-8, -58, 1.28],
    // Southern valley entrance & creek banks
    [-34, 44, 1.05], [-22, 49, 0.98], [22, 48, 1.02], [35, 44, 1.12],
    [-40, 62, 1.18], [-18, 66, 1.10], [20, 64, 1.15], [38, 60, 1.22],
  ];

  for (let i = 0; i < pineCoords.length; i++) {
    const [tx, tz, sc] = pineCoords[i];
    if (!isClearForVegetation(tx, tz)) continue;
    const ty = wudangHeightAt(tx, tz);
    const treeRes = createSharedAncientCypress(THREE, materials.botanical, {
      seed: 410 + i * 29,
      scale: sc,
      sacredTwisted: i % 3 === 0,
    });
    treeRes.group.position.set(tx, ty - 0.18, tz);
    treeRes.group.rotation.y = i * 1.37;
    group.add(treeRes.group);
    if (botanicalSwayList) {
      botanicalSwayList.push({ obj: treeRes.canopy || treeRes.group, phase: i * 0.7, amp: 0.014 });
    }
  }

  // Golden-tinted mountain birches (`阴山白桦`) along the sunny Wudang Creek banks
  const birchCoords = [
    [-26, 51, 0.92], [-14, 48, 0.88], [15, 49, 0.94], [28, 52, 0.96],
    [-30, 61, 0.95], [27, 61, 0.90],
  ];
  for (let i = 0; i < birchCoords.length; i++) {
    const [bx, bz, sc] = birchCoords[i];
    if (!isClearForVegetation(bx, bz)) continue;
    const by = wudangHeightAt(bx, bz);
    const birchRes = createSharedBroadleafTree(
      THREE,
      {
        ...materials.botanical,
        treeBark: materials.birchBark,
        broadleafSpray: materials.birchFoliage,
      },
      {
        seed: 820 + i * 37,
        scale: sc,
        sprayMat: materials.birchFoliage,
      }
    );
    birchRes.group.position.set(bx, by - 0.15, bz);
    birchRes.group.rotation.y = i * 1.9;
    group.add(birchRes.group);
    if (botanicalSwayList) {
      botanicalSwayList.push({ obj: birchRes.canopy || birchRes.group, phase: i * 1.1 + 0.5, amp: 0.018 });
    }
  }

  // 5. Layered Yinshan Mountain Canyon Mist Veils (`山谷轻岚云带` — blooms at dawn & dusk!)
  const mistVeils = [];
  const mistSpecs = [
    { x: -34, y: 12.5, z: -22, w: 46, h: 14, ry: 0.35 },
    { x: 36, y: 14.0, z: -26, w: 48, h: 15, ry: -0.32 },
    { x: 0, y: 24.5, z: -56, w: 72, h: 18, ry: 0.04 },
    { x: -18, y: 5.2, z: 48, w: 42, h: 11, ry: 0.14 },
    { x: 22, y: 5.5, z: 50, w: 44, h: 11, ry: -0.18 },
  ];
  for (let i = 0; i < mistSpecs.length; i++) {
    const ms = mistSpecs[i];
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(ms.w, ms.h), materials.valleyMist);
    veil.position.set(ms.x, ms.y, ms.z);
    veil.rotation.y = ms.ry;
    group.add(veil);
    mistVeils.push({ mesh: veil, baseX: ms.x, phase: i * 1.35, driftAmp: 4.5 + i * 0.6 });
  }

  return { group, creekMesh, mistVeils };
}

// ============================================================================
// 3. Stage 1: Granite Retaining Terraces, Creek Bridge & Stepped Mountain Stairs
// ============================================================================

export function buildStage1TerracesAndStairs(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_terraces_and_stairs';

  // 1. Wudang Creek Stone & Timber Single-Arch Bridge (`五当沟石木拱桥`)
  const bridgeZ = wudangCreekCenterZ(0);
  const bridge = buildCreekStoneBridge(THREE, materials, { span: 14.5, width: 5.2 });
  bridge.position.set(0, -1.0, bridgeZ);
  group.add(bridge);

  // Stone arrival causeway from bridge north end to South Plaza
  const causeway = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.4, 12.0),
    materials.courtyardPaving
  );
  causeway.position.set(0, -0.46, 44.2);
  causeway.receiveShadow = true;
  group.add(causeway);

  // 2. Engineered Granite Retaining Terraces for every major Dugong & Courtyard
  const terraceConfigs = [
    { pad: WUDANG_TERRACES.southPlaza, w: 23.0, d: 11.5, h: 4.0, parapet: true, gap: 6.0 },
    { pad: WUDANG_TERRACES.suguqin, w: 26.8, d: 20.0, h: 6.5, parapet: true, gap: 5.8 },
    { pad: WUDANG_TERRACES.centralCourt, w: 20.5, d: 14.5, h: 7.2, parapet: true, gap: 5.2 },
    { pad: WUDANG_TERRACES.queyilin, w: 20.0, d: 22.5, h: 8.5, parapet: true, gap: 4.4 },
    { pad: WUDANG_TERRACES.dongkuor, w: 20.0, d: 18.2, h: 9.2, parapet: true, gap: 4.6 },
    { pad: WUDANG_TERRACES.ahui, w: 17.0, d: 17.5, h: 10.2, parapet: true, gap: 0 },
    { pad: WUDANG_TERRACES.rimulun, w: 16.5, d: 14.5, h: 10.5, parapet: true, gap: 4.0 },
    { pad: WUDANG_TERRACES.danggexi, w: 17.5, d: 15.2, h: 11.5, parapet: true, gap: 4.0 },
    { pad: WUDANG_TERRACES.suburga, w: 26.5, d: 20.5, h: 13.5, parapet: true, gap: 5.4 },
  ];

  for (const tc of terraceConfigs) {
    const tMesh = buildRetainingTerrace(THREE, materials, {
      w: tc.w,
      d: tc.d,
      height: tc.h,
      whiteParapet: tc.parapet,
      openSouthGap: tc.gap,
    });
    tMesh.position.set(tc.pad.x, tc.pad.y, tc.pad.z);
    group.add(tMesh);
  }

  // 3. Grand Stepped Mountain Stairways (`盘山石阶`) connecting every terrace level cleanly
  const flights = [
    // South Plaza -> Suguqin Great Hall Terrace
    { x1: 0, y1: 0.65, z1: 39.2, x2: 0, y2: 3.2, z2: 34.0, width: 5.2 },
    // Suguqin East/West side bypass stairs up to Central Courtyard
    { x1: -11.5, y1: 3.2, z1: 16.5, x2: -6.2, y2: 6.8, z2: 10.2, width: 3.4 },
    { x1: 11.5, y1: 3.2, z1: 16.5, x2: 6.2, y2: 6.8, z2: 10.2, width: 3.4 },
    // South-West approach up to Queyilin Debate Courtyard
    { x1: -13.2, y1: 3.2, z1: 23.0, x2: -17.5, y2: 6.2, z2: 20.5, width: 3.6 },
    // Central Court -> Dongkuor Yellow Hall Terrace
    { x1: 10.2, y1: 6.8, z1: 5.5, x2: 14.2, y2: 7.6, z2: 6.0, width: 3.8 },
    // Central Court -> East-facing Ahui Hall (west slope)
    { x1: -10.2, y1: 6.8, z1: -1.5, x2: -13.8, y2: 10.6, z2: -9.5, width: 3.4 },
    // Central Court -> Rimulun Hall (north-center)
    { x1: -1.5, y1: 6.8, z1: -4.2, x2: -1.5, y2: 11.4, z2: -7.8, width: 3.8 },
    // Dongkuor Terrace -> Danggexi Protector Hall (upper east)
    { x1: 23.0, y1: 7.6, z1: -3.1, x2: 23.5, y2: 12.4, z2: -7.4, width: 3.6 },
    // Rimulun / Upper Mid-slope -> Summit Suburga Stupa Mausoleum (`登顶朝圣石阶`)
    { x1: 0, y1: 11.4, z1: -18.5, x2: 0, y2: 16.8, z2: -26.3, width: 4.8 },
  ];

  for (const fl of flights) {
    group.add(buildSteppedStairway(THREE, materials, fl));
  }

  // 4. Tibetan Octagonal Bronze Courtyard Lanterns (`藏式八角铜宫灯`) illuminating terraces & staircases
  const lanternCoords = [
    // South Plaza entrance flanks
    [-4.2, WUDANG_TERRACES.southPlaza.y, 43.2],
    [4.2, WUDANG_TERRACES.southPlaza.y, 43.2],
    // Suguqin Great Hall terrace flanks
    [-6.6, WUDANG_TERRACES.suguqin.y, 32.6],
    [6.6, WUDANG_TERRACES.suguqin.y, 32.6],
    // Central Courtyard corners
    [-7.8, WUDANG_TERRACES.centralCourt.y, 8.6],
    [7.8, WUDANG_TERRACES.centralCourt.y, 8.6],
    // Dongkuor Yellow Hall terrace flanks
    [16.2, WUDANG_TERRACES.dongkuor.y, 13.6],
    [29.8, WUDANG_TERRACES.dongkuor.y, 13.6],
    // Queyilin Debate Court flanks
    [-31.2, WUDANG_TERRACES.queyilin.y, 22.4],
    [-18.8, WUDANG_TERRACES.queyilin.y, 22.4],
    // Suburga Summit Stupa terrace flanks
    [-10.6, WUDANG_TERRACES.suburga.y, -27.2],
    [10.6, WUDANG_TERRACES.suburga.y, -27.2],
  ];
  for (const [lx, ly, lz] of lanternCoords) {
    const lantern = buildTibetanCourtyardLantern(THREE, materials, { scale: 0.96 });
    lantern.position.set(lx, ly, lz);
    group.add(lantern);
  }

  return group;
}

// ============================================================================
// 4. Stage 2: Dongkuor Hall (`洞阔尔独宫 / 黄庙 · 1749` + Qianlong Quad-Lingual Plaque)
// ============================================================================

export function buildStage2DongkuorHall(THREE, materials, { animatedCurtains }) {
  const group = new THREE.Group();
  group.name = 'stage2_dongkuor_yellow_hall';

  const pad = WUDANG_TERRACES.dongkuor;
  const dongkuor = buildBatteredTibetanHall(THREE, materials, {
    width: 15.2,
    depth: 13.0,
    height: 10.8,
    stories: 3,
    batter: 0.68,
    wallStyle: 'dongkuor-yellow',
    frontBays: 5,
    sideBays: 4,
    porticoCols: 4,
    hasGuangjuesiPlaque: true,
    hasDharmaWheel: true,
    hasGildedPavilion: true,
    animatedCurtains,
  });
  dongkuor.position.set(pad.x, pad.y, pad.z - 0.8);
  group.add(dongkuor);

  // Twin ceremonial bronze incense urn pillars flanking Dongkuor entrance
  for (const sx of [-1, 1]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.15, 7.2, 10),
      materials.crimsonWood
    );
    pole.position.set(pad.x + sx * 6.4, pad.y + 3.6, pad.z + 7.6);
    group.add(pole);

    const poleBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.8, 0.9),
      materials.stupaWhite
    );
    poleBase.position.set(pad.x + sx * 6.4, pad.y + 0.4, pad.z + 7.6);
    group.add(poleBase);
  }

  // Emperor Qianlong Quad-Lingual Commemorative Stone Stele (`乾隆御制四体文石碑`) in Dongkuor forecourt
  const stele = buildImperialStoneStele(THREE, materials, { scale: 0.92 });
  stele.position.set(pad.x - 6.8, pad.y, pad.z + 6.8);
  stele.rotation.y = 0.22;
  group.add(stele);

  return enableGroupShadows(group);
}

// ============================================================================
// 5. Stage 3: Suguqin Great Assembly Hall (`苏古沁独宫`) & Queyilin Hall (`却依林独宫`)
// ============================================================================

export function buildStage3SuguqinAndQueyilin(THREE, materials, { animatedCurtains }) {
  const group = new THREE.Group();
  group.name = 'stage3_suguqin_and_queyilin';

  // 1. Suguqin Great Hall (`苏古沁独宫 / 大经堂`, largest 3-story monastery hall at front center)
  const sgPad = WUDANG_TERRACES.suguqin;
  const suguqin = buildBatteredTibetanHall(THREE, materials, {
    width: 21.6,
    depth: 15.6,
    height: 11.4,
    stories: 3,
    batter: 0.72,
    wallStyle: 'white',
    frontBays: 7,
    sideBays: 5,
    porticoCols: 6,
    hasGuangjuesiPlaque: false,
    hasDharmaWheel: true,
    hasGildedPavilion: false,
    hasClerestoryMonitor: true,
    animatedCurtains,
  });
  suguqin.position.set(sgPad.x, sgPad.y, sgPad.z - 1.2);
  group.add(suguqin);

  // 2. Queyilin Philosophical College Hall (`却依林独宫 / 显教学部`) + Front Debate Courtyard
  const qyPad = WUDANG_TERRACES.queyilin;
  const queyilin = buildBatteredTibetanHall(THREE, materials, {
    width: 14.4,
    depth: 12.2,
    height: 10.2,
    stories: 3,
    batter: 0.62,
    wallStyle: 'white',
    frontBays: 5,
    sideBays: 4,
    porticoCols: 4,
    hasDharmaWheel: true,
    hasClerestoryMonitor: true,
    animatedCurtains,
  });
  queyilin.position.set(qyPad.x, qyPad.y, qyPad.z - 4.2);
  group.add(queyilin);

  // Debate Courtyard stone dais (`辩经石台`) & monastic red-gold debate cushion seats (`辩经垫`)
  const debateDais = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.36, 4.4),
    materials.dressedStone
  );
  debateDais.position.set(qyPad.x, qyPad.y + 0.18, qyPad.z + 6.4);
  group.add(debateDais);

  for (let c = -1; c <= 1; c++) {
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.14, 0.92),
      materials.debateCushion
    );
    cushion.position.set(qyPad.x + c * 1.85, qyPad.y + 0.43, qyPad.z + 5.7);
    group.add(cushion);
  }

  return enableGroupShadows(group);
}

// ============================================================================
// 6. Stage 4: East-Facing Ahui Hall (`阿会独宫`), Danggexi (`当圪希德`) & Rimulun (`日木伦`)
// ============================================================================

export function buildStage4UpperDugongs(THREE, materials, { animatedCurtains }) {
  const group = new THREE.Group();
  group.name = 'stage4_upper_dugongs';

  // 1. Ahui Tantric & Medicine Hall (`阿会独宫`, authentically the ONLY East-facing hall in Wudangzhao!)
  const ahPad = WUDANG_TERRACES.ahui;
  const ahui = buildBatteredTibetanHall(THREE, materials, {
    width: 12.8,
    depth: 10.8,
    height: 8.8,
    stories: 2,
    batter: 0.56,
    wallStyle: 'white',
    frontBays: 5,
    sideBays: 3,
    porticoCols: 4,
    hasDharmaWheel: true,
    hasClerestoryMonitor: true,
    animatedCurtains,
  });
  ahui.position.set(ahPad.x - 1.2, ahPad.y, ahPad.z);
  ahui.rotation.y = Math.PI * 0.5; // Strictly facing EAST (+X) toward the central valley court!
  group.add(ahui);

  // 2. Danggexi Protector Hall (`当圪希德独宫 / 金刚护法殿`, rising steeply behind Dongkuor Hall)
  const dgPad = WUDANG_TERRACES.danggexi;
  const danggexi = buildBatteredTibetanHall(THREE, materials, {
    width: 13.2,
    depth: 11.2,
    height: 10.6,
    stories: 3,
    batter: 0.64,
    wallStyle: 'white',
    frontBays: 5,
    sideBays: 4,
    porticoCols: 4,
    hasDharmaWheel: true,
    hasClerestoryMonitor: true,
    animatedCurtains,
  });
  danggexi.position.set(dgPad.x, dgPad.y, dgPad.z - 0.6);
  group.add(danggexi);

  // 3. Rimulun Lamrim Doctrine Hall (`日木伦独宫 / 菩提道学部`, upper central-west terrace)
  const rmPad = WUDANG_TERRACES.rimulun;
  const rimulun = buildBatteredTibetanHall(THREE, materials, {
    width: 12.4,
    depth: 10.4,
    height: 8.6,
    stories: 2,
    batter: 0.54,
    wallStyle: 'white',
    frontBays: 4,
    sideBays: 3,
    porticoCols: 4,
    hasDharmaWheel: true,
    hasClerestoryMonitor: true,
    animatedCurtains,
  });
  rimulun.position.set(rmPad.x, rmPad.y, rmPad.z - 0.5);
  group.add(rimulun);

  return enableGroupShadows(group);
}

// ============================================================================
// 7. Stage 5: Suburga Summit Stupa Mausoleum (`苏波尔盖陵`) & Three White Stupas
// ============================================================================

export function buildStage5SuburgaMausoleum(THREE, materials, { animatedCurtains, flagAnimList }) {
  const group = new THREE.Group();
  group.name = 'stage5_suburga_stupa_mausoleum';

  const sbPad = WUDANG_TERRACES.suburga;

  // Main Suburga Living-Buddha Reliquary Mausoleum Hall at northernmost summit
  const mausoleum = buildBatteredTibetanHall(THREE, materials, {
    width: 15.6,
    depth: 10.2,
    height: 9.2,
    stories: 2,
    batter: 0.58,
    wallStyle: 'white',
    frontBays: 5,
    sideBays: 3,
    porticoCols: 4,
    hasDharmaWheel: true,
    hasGildedPavilion: true,
    animatedCurtains,
  });
  mausoleum.position.set(sbPad.x, sbPad.y, sbPad.z - 3.6);
  group.add(mausoleum);

  // Three Radiant White Bottleneck Tibetan Reliquary Stupas (`三尊覆钵舍利白塔`) with fluttering khata ribbons
  const stupaSpecs = [
    { x: -7.8, z: sbPad.z + 5.6, scale: 0.96 },
    { x: 0.0, z: sbPad.z + 6.4, scale: 1.18 },
    { x: 7.8, z: sbPad.z + 5.6, scale: 0.96 },
  ];
  for (const st of stupaSpecs) {
    const stupa = buildTibetanWhiteStupa(THREE, materials, { scale: st.scale, flagAnimList });
    stupa.position.set(st.x, sbPad.y, st.z);
    group.add(stupa);
  }

  return enableGroupShadows(group);
}

// ============================================================================
// 8. Stage 6: Monk Quarters (`环山白墙僧舍`), Prayer-Wheel Gallery, Weisang & Yinshan Aobao
// ============================================================================

export function buildStage6MonkQuartersAndAobao(
  THREE,
  materials,
  { prayerWheels, smokePuffs, flagAnimList }
) {
  const group = new THREE.Group();
  group.name = 'stage6_monk_quarters_and_aobao';

  // 1. Central Courtyard Prayer-Wheel Corridor (`六字真言转动转经廊`)
  const ccPad = WUDANG_TERRACES.centralCourt;
  const pw = buildPrayerWheelGallery(THREE, materials, { count: 14, length: 12.2 });
  pw.group.position.set(ccPad.x, ccPad.y, ccPad.z - 5.2);
  group.add(pw.group);
  for (const w of pw.wheels) prayerWheels.push(w);

  // 2. Twin Tibetan Weisang Pine-Incense Furnaces (`煨桑炉`) — one in Central Court, one in Queyilin Debate Court
  const burner1 = buildWeisangBurner(THREE, materials, { scale: 1.08 });
  burner1.group.position.set(ccPad.x, ccPad.y, ccPad.z + 2.2);
  group.add(burner1.group);
  for (const p of burner1.smokePuffs) smokePuffs.push(p);

  const qyPad = WUDANG_TERRACES.queyilin;
  const burner2 = buildWeisangBurner(THREE, materials, { scale: 0.88 });
  burner2.group.position.set(qyPad.x + 4.8, qyPad.y, qyPad.z + 7.2);
  group.add(burner2.group);
  for (const p of burner2.smokePuffs) smokePuffs.push(p);

  // 3. Ganzhu'er Living Buddha Courtyard & Terraced White Monk Residences (`甘珠尔活佛府与环山白墙僧舍`)
  // Placed cleanly outside the Six Dugongs on both East & West mountain slopes, grounded to exact terrain Y!
  const monkHouses = [
    // Western slope tier (facing East-Southeast into the valley)
    { x: -41.5, z: 22.0, w: 9.2, d: 6.4, stories: 2, yaw: 0.72, courtyard: true },
    { x: -43.5, z: 7.5, w: 8.6, d: 6.0, stories: 2, yaw: 1.05, courtyard: true },
    { x: -42.5, z: -6.5, w: 8.2, d: 5.8, stories: 1, yaw: 1.18, courtyard: true },
    { x: -38.5, z: -22.5, w: 8.8, d: 6.2, stories: 2, yaw: 0.88, courtyard: false },
    { x: -24.5, z: -34.0, w: 8.4, d: 5.8, stories: 1, yaw: 0.42, courtyard: false },
    // Eastern slope tier (including Ganzhu'er Living Buddha Mansion & Lama Quarters)
    { x: 40.5, z: 18.0, w: 10.2, d: 7.0, stories: 2, yaw: -0.78, courtyard: true },
    { x: 43.0, z: 3.5, w: 8.8, d: 6.2, stories: 2, yaw: -1.08, courtyard: true },
    { x: 42.0, z: -11.5, w: 8.4, d: 5.8, stories: 2, yaw: -1.12, courtyard: true },
    { x: 37.5, z: -26.0, w: 8.6, d: 6.0, stories: 1, yaw: -0.82, courtyard: false },
    { x: 24.5, z: -34.5, w: 8.4, d: 5.8, stories: 1, yaw: -0.45, courtyard: false },
  ];

  for (const mh of monkHouses) {
    const house = buildMonkCourtyardHouse(THREE, materials, {
      w: mh.w,
      d: mh.d,
      stories: mh.stories,
      hasCourtyard: mh.courtyard,
    });
    const gy = wudangHeightAt(mh.x, mh.z);
    house.position.set(mh.x, gy + 0.35, mh.z);
    house.rotation.y = mh.yaw;
    group.add(house);
  }

  // 4. Inner Mongolian Yinshan Stone Aobao & Five-Color Wind-Horse Prayer Flags (`阴山蒙古敖包与经幡阵`)
  const aobaoX = 45.0;
  const aobaoZ = 34.0;
  const aobaoY = wudangHeightAt(aobaoX, aobaoZ);
  const aobao = buildAobaoAndPrayerFlags(THREE, materials, {
    scale: 1.05,
    flagAnimList,
  });
  aobao.position.set(aobaoX, aobaoY - 0.15, aobaoZ);
  group.add(aobao);

  // Additional sacred white prayer-flag pole flanking South Arrival Plaza
  const southFlagX = -15.5;
  const southFlagZ = 40.5;
  const southFlagY = wudangHeightAt(southFlagX, southFlagZ);
  const southAobaoMini = buildAobaoAndPrayerFlags(THREE, materials, {
    scale: 0.62,
    flagAnimList,
  });
  southAobaoMini.position.set(southFlagX, southFlagY - 0.1, southFlagZ);
  group.add(southAobaoMini);

  // 5. Carved Tibetan Mani Stone Piles (`玛尼堆经石`) along pilgrim slopes & bridge approach
  const maniCoords = [
    { x: 14.5, z: 42.0, s: 1.05 },
    { x: -13.2, z: 33.8, s: 0.90 },
    { x: 34.5, z: 26.5, s: 1.12 },
    { x: -16.8, z: -26.5, s: 0.96 },
  ];
  for (const mc of maniCoords) {
    const mani = buildManiStonePile(THREE, materials, { scale: mc.s });
    const my = wudangHeightAt(mc.x, mc.z);
    mani.position.set(mc.x, my - 0.08, mc.z);
    group.add(mani);
  }

  return enableGroupShadows(group);
}
