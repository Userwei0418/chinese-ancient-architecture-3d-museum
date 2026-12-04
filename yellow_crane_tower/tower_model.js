/**
 * Yellow Crane Tower of Wuhan (武汉黄鹤楼 · 蛇山 · 长江之滨)
 * Master 3D Architectural & Landscape Scene Controller
 *
 * Exports deterministic `sampleSnakeHillHeight(x, z)` used simultaneously by:
 *   - Snake Hill terraced terrain mesh (`蛇山山体与青石崖岸`)
 *   - Tower marble terrace, hillside stairways, archway, Shengxiang Stupa, bronze cranes, bell pavilion
 *   - Instanced Snake Hill pines, osmanthus trees, riverbank weeping willows & limestone boulders
 *
 * Non-overlapping chronological construction phases (`step ∈ [0..10]`):
 *   1. Terrain & Yangtze River (always present) + distant Hanyang Guishan hill
 *   2. `1.0..2.6`: 2-Tier White Marble Terrace, Grand Stairways, Embankment & `三楚一楼` Archway
 *   3. `2.7..4.2`: Shengxiang White Stupa (`胜像宝塔`), Bronze Yellow Crane Sculpture & Bell Pavilion
 *   4. `4.3..5.8`: Yellow Crane Tower Lower Stories (1F–2F, Crimson Colonnades & Sweeping Eaves)
 *   5. `5.9..7.4`: Yellow Crane Tower Upper Stories (3F–5F, Cruciform Wing Pavilions & 60 Eaves)
 *   6. `7.5..8.8`: Top Pyramidal Golden Crown Roof & Gilded Lotus-Calabash Spire (`鎏金葫芦宝顶`)
 *   7. `8.9..9.8`: Jiangnan White-Wall Grey-Tile Corridors, Stone Lanterns & River Sailboats
 */

import {
  buildMarbleTerraceTier,
  buildHillsideStairway,
  buildYellowCraneMainTower,
  buildCeremonialArchway,
  buildShengxiangWhiteStupa,
  buildYellowCraneSculpture,
  buildMillenniumBellPavilion,
  buildJiangnanCorridor,
  buildWuhanYangtzeBridge,
} from './tower_builders.js';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function rangeProgress(step, start, end) {
  return clamp01((step - start) / Math.max(0.001, end - start));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

/**
 * Deterministic heightfield for Snake Hill (蛇山) descending south-westward (+Z) to the Yangtze River (y = 0).
 * Engineered terraces keep the summit plateau (y = 14.0), forecourt plaza (y = 7.4),
 * and riverside embankment (y = 2.6) crisp, while keeping stair corridors strictly clear of terrain clipping!
 */
export function sampleSnakeHillHeight(x, z) {
  // 1. Broad rolling Snake Hill ridge running east-west behind the tower (z < 64)
  const ridgeZ = z + 4;
  const ridgeProfile =
    14.5 * Math.exp(-Math.pow(ridgeZ / 56, 2)) * Math.exp(-Math.pow(x / 175, 2));

  // Secondary eastern & western knolls along Snake Hill spine
  const eastKnoll = 5.5 * Math.exp(-Math.pow((x - 52) / 38, 2) - Math.pow((z + 8) / 36, 2));
  const westKnoll = 4.8 * Math.exp(-Math.pow((x + 56) / 38, 2) - Math.pow((z + 10) / 38, 2));

  // Gentle organic limestone undulations
  const undul =
    Math.sin(x * 0.045 + 0.4) * Math.cos(z * 0.048 - 0.3) * 1.35 +
    Math.sin(x * 0.11 - z * 0.09) * 0.55;

  let h = Math.max(-3.5, ridgeProfile + eastKnoll + westKnoll + undul - 1.2);

  // 2. Riverbank cutoff: smoothly descend below river level (y = -2.4) for z > 66
  const riverDrop = smoothstep(62, 74, z);
  h = h * (1 - riverDrop) + -2.8 * riverDrop;

  // 3. Engineered Summit Plateau for Yellow Crane Tower Terrace (|x| <= 24, z ∈ [-24, 24] -> y = 14.0)
  const summitMaskX = 1 - smoothstep(22, 34, Math.abs(x));
  const summitMaskZ = smoothstep(-32, -21, z) * (1 - smoothstep(22, 30, z));
  const summitMask = summitMaskX * summitMaskZ;
  h = h * (1 - summitMask) + 14.0 * summitMask;

  // 4. Engineered Forecourt Plaza for Bronze Yellow Crane & Archway (|x| <= 16, z ∈ [42, 60] -> y = 7.4)
  const plazaMaskX = 1 - smoothstep(16, 26, Math.abs(x));
  const plazaMaskZ = smoothstep(39, 43, z) * (1 - smoothstep(58, 63, z));
  const plazaMask = plazaMaskX * plazaMaskZ;
  h = h * (1 - plazaMask) + 7.4 * plazaMask;

  // 5. Strict clearance along the Mid-Slope Grand Stairway Corridor (|x| <= 7.5, z ∈ [28.5, 42.5])
  // Stair treads run linearly from (z=29, y=14.0) down to (z=42, y=7.4); carve terrain 1.1m beneath the stair line!
  if (z > 28.0 && z < 43.0 && Math.abs(x) < 11.5) {
    const stairT = clamp01((z - 29.0) / (42.0 - 29.0));
    const stairY = 14.0 + (7.4 - 14.0) * stairT;
    const corridorMask =
      (1 - smoothstep(5.5, 11.0, Math.abs(x))) *
      smoothstep(28.0, 29.5, z) *
      (1 - smoothstep(41.5, 43.0, z));
    const carvedY = stairY - 1.25;
    h = h * (1 - corridorMask) + Math.min(h, carvedY) * corridorMask;
  }

  // 6. Strict clearance along Lower Riverside Stairway (|x| <= 7.5, z ∈ [59.5, 69.0])
  if (z > 59.0 && z < 69.5 && Math.abs(x) < 11.0) {
    const lowerT = clamp01((z - 60.0) / (68.5 - 60.0));
    const lowerY = 7.4 + (2.6 - 7.4) * lowerT;
    const lMask =
      (1 - smoothstep(5.5, 10.5, Math.abs(x))) *
      smoothstep(59.0, 60.5, z) *
      (1 - smoothstep(68.0, 69.5, z));
    h = h * (1 - lMask) + Math.min(h, lowerY - 1.1) * lMask;
  }

  // 7. Flat Riverside Promenade Embankment (|x| <= 62, z ∈ [66.5, 72.5] -> y = 2.6)
  const bankMaskX = 1 - smoothstep(58, 76, Math.abs(x));
  const bankMaskZ = smoothstep(65.0, 67.2, z) * (1 - smoothstep(71.2, 74.5, z));
  const bankMask = bankMaskX * bankMaskZ;
  h = h * (1 - bankMask) + 2.6 * bankMask;

  return h;
}

/**
 * Builds the Snake Hill terrain mesh with rich elevation-based vertex colors
 * (lush moss greens on hillside, warm limestone grey on steeper ledges, sandy shore near river).
 */
function buildSnakeHillTerrain(THREE, mats) {
  const width = 460;
  const depth = 300;
  const segX = 136;
  const segZ = 96;
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI * 0.5);
  // Shift terrain so it spans z ∈ [-200, 100] (Snake Hill + riverbank into Yangtze bed)
  geo.translate(0, 0, -50);

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const colors = new Float32Array(pos.count * 3);
  const cLush = new THREE.Color(0x6e8c58);
  const cDeep = new THREE.Color(0x49663d);
  const cStone = new THREE.Color(0x9a9586);
  const cShore = new THREE.Color(0xb6a98e);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = sampleSnakeHillHeight(x, z);
    pos.setY(i, y);
    // World-scaled UVs (no double tiling since texture repeat is [1, 1])
    uv.setXY(i, x / 28, z / 28);

    // Estimate slope for natural exposed limestone vs mossy vegetation shading
    const hx = sampleSnakeHillHeight(x + 1.5, z);
    const hz = sampleSnakeHillHeight(x, z + 1.5);
    const slope = Math.hypot(hx - y, hz - y) / 1.5;

    if (y < 1.2) {
      tmp.copy(cShore);
    } else if (slope > 0.42) {
      tmp.copy(cStone);
    } else {
      const t = clamp01((y - 2) / 14);
      tmp.copy(cDeep).lerp(cLush, t);
      if (slope > 0.22) {
        tmp.lerp(cStone, smoothstep(0.22, 0.42, slope) * 0.72);
      }
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mats.snakeHillTerrain);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds the Distant Hanyang Guishan Hill & Qingchuan Shoreline (`晴川历历汉阳树`) across the Yangtze River!
 */
function buildDistantHanyangShoreline(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'hanyang_guishan_shoreline';

  // Gently rolling Hanyang Guishan hill silhouette across the broad Yangtze River (z ≈ 330..490)
  const geo = new THREE.PlaneGeometry(920, 220, 90, 28);
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, 0, 390);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const distFromShore = smoothstep(285, 340, z);
    const peak1 = 26 * Math.exp(-Math.pow((x + 60) / 125, 2) - Math.pow((z - 395) / 68, 2));
    const peak2 = 19 * Math.exp(-Math.pow((x - 140) / 140, 2) - Math.pow((z - 415) / 72, 2));
    const peak3 = 16 * Math.exp(-Math.pow((x + 250) / 130, 2) - Math.pow((z - 400) / 65, 2));
    const ripple = Math.sin(x * 0.025) * Math.cos(z * 0.03) * 2.4;
    pos.setY(i, Math.max(-2.2, (peak1 + peak2 + peak3 + ripple) * distFromShore - 1.5));
  }
  geo.computeVertexNormals();
  const hills = new THREE.Mesh(geo, mats.distantHills);
  group.add(hills);

  // Subtle silhouette of distant Qingchuan Pavilion (晴川阁剪影) on the far bank!
  const qGroup = new THREE.Group();
  const qBase = new THREE.Mesh(new THREE.BoxGeometry(11, 3.5, 7), mats.whiteMarble);
  qBase.position.y = 1.75;
  const qBody = new THREE.Mesh(new THREE.BoxGeometry(9, 4.2, 5.4), mats.vermilionWall);
  qBody.position.y = 5.6;
  const qRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 4.2, 4), mats.jiangnanGreyTile);
  qRoof.rotation.y = Math.PI * 0.25;
  qRoof.position.y = 9.7;
  qGroup.add(qBase, qBody, qRoof);
  qGroup.position.set(-48, 2.0, 308);
  group.add(qGroup);

  return group;
}

/**
 * Builds instanced Snake Hill pines, osmanthus groves, riverbank weeping willows, and limestone boulders.
 */
function buildSnakeHillFloraAndRocks(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'snake_hill_flora';
  const rand = seededRandom(75201);
  const dummy = new THREE.Object3D();

  const pineSpots = [];
  const plumSpots = [];
  const willowSpots = [];
  const boulderSpots = [];

  for (let i = 0; i < 460; i++) {
    const x = (rand() - 0.5) * 320;
    const z = -140 + rand() * 212;
    const y = sampleSnakeHillHeight(x, z);
    if (y < 1.6) continue;

    // Exclude architectural footprints (tower plateau, forecourt plaza, stairways, stupa, bell pavilion)
    if (Math.abs(x) < 28 && z > -28 && z < 64) continue;
    if (Math.hypot(x + 29, z - 40) < 9.5) continue;
    if (Math.hypot(x - 30, z - 12) < 10.5) continue;
    if (Math.abs(x) < 35 && Math.abs(z + 4) < 15) continue;

    if (z > 56 && z < 71.5 && Math.abs(x) < 115) {
      willowSpots.push({ x, y, z, s: 0.85 + rand() * 0.55, ry: rand() * Math.PI * 2 });
    } else if (z > -20 && z < 52 && Math.abs(x) < 75 && rand() < 0.24 && plumSpots.length < 34) {
      plumSpots.push({ x, y, z, s: 0.72 + rand() * 0.45, ry: rand() * Math.PI * 2 });
    } else if (pineSpots.length < 185) {
      pineSpots.push({ x, y, z, s: 0.78 + rand() * 0.68, ry: rand() * Math.PI * 2 });
    }
  }

  for (let i = 0; i < 85; i++) {
    const x = (rand() - 0.5) * 230;
    const z = -85 + rand() * 155;
    const y = sampleSnakeHillHeight(x, z);
    if (y < 1.2) continue;
    if (Math.abs(x) < 25 && z > -24 && z < 65) continue;
    boulderSpots.push({
      x,
      y: y - 0.3,
      z,
      sx: 1.4 + rand() * 2.8,
      sy: 0.9 + rand() * 1.9,
      sz: 1.4 + rand() * 2.6,
      ry: rand() * Math.PI,
    });
  }

  // 1. Multi-tier Spreading Jiangnan Pines (三层苍松)
  if (pineSpots.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.32, 4.2, 6);
    trunkGeo.translate(0, 2.1, 0);
    const crownLowGeo = new THREE.DodecahedronGeometry(2.35, 1);
    crownLowGeo.scale(1.25, 0.68, 1.25);
    crownLowGeo.translate(0, 4.4, 0);
    const crownMidGeo = new THREE.DodecahedronGeometry(1.92, 1);
    crownMidGeo.scale(1.18, 0.72, 1.18);
    crownMidGeo.translate(0, 5.9, 0);
    const crownTopGeo = new THREE.DodecahedronGeometry(1.38, 1);
    crownTopGeo.scale(1.1, 0.78, 1.1);
    crownTopGeo.translate(0, 7.1, 0);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.barkWood, pineSpots.length);
    const lowInst = new THREE.InstancedMesh(crownLowGeo, mats.pineFoliage, pineSpots.length);
    const midInst = new THREE.InstancedMesh(crownMidGeo, mats.osmanthusFoliage, pineSpots.length);
    const topInst = new THREE.InstancedMesh(crownTopGeo, mats.pineFoliage, pineSpots.length);
    lowInst.castShadow = true;
    midInst.castShadow = true;

    pineSpots.forEach(({ x, y, z, s, ry }, idx) => {
      dummy.position.set(x, y - 0.25, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);
      lowInst.setMatrixAt(idx, dummy.matrix);
      midInst.setMatrixAt(idx, dummy.matrix);
      topInst.setMatrixAt(idx, dummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    lowInst.instanceMatrix.needsUpdate = true;
    midInst.instanceMatrix.needsUpdate = true;
    topInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    lowInst.computeBoundingSphere();
    midInst.computeBoundingSphere();
    topInst.computeBoundingSphere();
    group.add(trunkInst, lowInst, midInst, topInst);
  }

  // 2. Blooming Yellow Crane Plum Grove (`蛇山梅园红梅`)
  if (plumSpots.length > 0) {
    const pTrunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 2.8, 6);
    pTrunkGeo.translate(0, 1.4, 0);
    const pBlossomGeo = new THREE.DodecahedronGeometry(1.95, 1);
    pBlossomGeo.scale(1.18, 0.82, 1.18);
    pBlossomGeo.translate(0, 3.4, 0);

    const ptInst = new THREE.InstancedMesh(pTrunkGeo, mats.barkWood, plumSpots.length);
    const pbInst = new THREE.InstancedMesh(pBlossomGeo, mats.plumBlossom, plumSpots.length);
    pbInst.castShadow = true;

    plumSpots.forEach(({ x, y, z, s, ry }, idx) => {
      dummy.position.set(x, y - 0.2, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      ptInst.setMatrixAt(idx, dummy.matrix);
      pbInst.setMatrixAt(idx, dummy.matrix);
    });
    ptInst.instanceMatrix.needsUpdate = true;
    pbInst.instanceMatrix.needsUpdate = true;
    ptInst.computeBoundingSphere();
    pbInst.computeBoundingSphere();
    group.add(ptInst, pbInst);
  }

  // 2. Riverbank Weeping Willows (`晴川杨柳`)
  if (willowSpots.length > 0) {
    const wTrunkGeo = new THREE.CylinderGeometry(0.20, 0.32, 3.4, 6);
    wTrunkGeo.translate(0, 1.7, 0);
    const wCanopyGeo = new THREE.DodecahedronGeometry(2.55, 1);
    wCanopyGeo.scale(1.15, 0.92, 1.15);
    wCanopyGeo.translate(0, 4.5, 0);

    const wtInst = new THREE.InstancedMesh(wTrunkGeo, mats.barkWood, willowSpots.length);
    const wcInst = new THREE.InstancedMesh(wCanopyGeo, mats.willowFoliage, willowSpots.length);
    wcInst.castShadow = true;

    willowSpots.forEach(({ x, y, z, s, ry }, idx) => {
      dummy.position.set(x, y - 0.2, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      wtInst.setMatrixAt(idx, dummy.matrix);
      wcInst.setMatrixAt(idx, dummy.matrix);
    });
    wtInst.instanceMatrix.needsUpdate = true;
    wcInst.instanceMatrix.needsUpdate = true;
    wtInst.computeBoundingSphere();
    wcInst.computeBoundingSphere();
    group.add(wtInst, wcInst);
  }

  // 3. Limestone Boulders along Snake Hill slopes
  if (boulderSpots.length > 0) {
    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const rockInst = new THREE.InstancedMesh(rockGeo, mats.limestoneRock, boulderSpots.length);
    rockInst.receiveShadow = true;
    boulderSpots.forEach(({ x, y, z, sx, sy, sz, ry }, idx) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0.15, ry, 0.1);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      rockInst.setMatrixAt(idx, dummy.matrix);
    });
    rockInst.instanceMatrix.needsUpdate = true;
    rockInst.computeBoundingSphere();
    group.add(rockInst);
  }

  return group;
}

/**
 * Builds a traditional Jiangnan Wooden Sailboat (`孤帆远影碧空尽`) gliding across the Yangtze River!
 */
function buildYangtzeSailboat(THREE, mats, scale = 1.0) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 1.55), mats.boatWood);
  hull.position.y = 0.25;
  const prow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.2, 4), mats.boatWood);
  prow.rotation.z = -Math.PI * 0.5;
  prow.rotation.x = Math.PI * 0.25;
  prow.position.set(3.6, 0.42, 0);
  const cabin = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 2.1, 8, 1, false, 0, Math.PI), mats.boatWood);
  cabin.rotation.z = Math.PI * 0.5;
  cabin.position.set(-0.6, 0.72, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.2, 6), mats.barkWood);
  mast.position.set(0.9, 3.2, 0);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), mats.boatSail);
  sail.position.set(0.5, 3.65, 0.18);
  sail.rotation.y = 0.22;
  g.add(hull, prow, cabin, mast, sail);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Builds a Stone Palace Lantern Post (`蛇山石灯笼`) lining the plazas & stair approaches.
 */
function buildStoneLantern(THREE, mats) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 2.5, 6), mats.whiteMarble);
  post.position.y = 1.25;
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.65, 6), mats.lanternGlow);
  chamber.position.y = 2.82;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.45, 6), mats.goldTile);
  roof.position.y = 3.34;
  g.add(post, chamber, roof);
  return g;
}

export class YellowCraneTowerController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.materials = materials;
    this.elapsed = 0;
    this.sailboats = [];

    this.root = new THREE.Group();
    this.root.name = 'yellow_crane_tower_world';
    scene.add(this.root);

    // 1. Permanent Landscape: Snake Hill, Yangtze River, Distant Hanyang Guishan Shoreline & Flora
    this.landscapeGroup = new THREE.Group();
    this.landscapeGroup.name = 'snake_hill_and_yangtze';
    this.root.add(this.landscapeGroup);

    this.landscapeGroup.add(buildSnakeHillTerrain(THREE, materials));
    this.landscapeGroup.add(buildDistantHanyangShoreline(THREE, materials));
    this.landscapeGroup.add(buildSnakeHillFloraAndRocks(THREE, materials));

    // Broad Yangtze River Surface (`万里长江`) at y = 0.0
    const riverGeo = new THREE.PlaneGeometry(1100, 420);
    riverGeo.rotateX(-Math.PI * 0.5);
    const riverMesh = new THREE.Mesh(riverGeo, materials.yangtzeWater);
    riverMesh.position.set(0, 0.0, 255);
    riverMesh.receiveShadow = true;
    this.landscapeGroup.add(riverMesh);

    // 2. Stage A (`1.0..2.6`): 2-Tier White Marble Terrace, Grand Stairways, Plazas & `三楚一楼` Archway
    this.terraceGroup = new THREE.Group();
    this.terraceGroup.name = 'stage_terrace_and_archway';
    this.root.add(this.terraceGroup);

    // Summit Stone Apron Slab (y = 14.0)
    const summitApron = new THREE.Mesh(new THREE.BoxGeometry(50, 4.2, 48), materials.graniteStone);
    summitApron.position.set(0, 11.95, 0);
    summitApron.receiveShadow = true;
    this.terraceGroup.add(summitApron);

    // Two-tier White Marble Sumeru Terrace (`汉白玉双层须弥座台基`, y = 14.0 -> 18.6)
    this.terraceGroup.add(
      buildMarbleTerraceTier(THREE, materials, {
        width: 40,
        depth: 40,
        height: 2.6,
        yBottom: 14.0,
        frontGap: 9.0,
        rearGap: 6.5,
      })
    );
    this.terraceGroup.add(
      buildMarbleTerraceTier(THREE, materials, {
        width: 32,
        depth: 32,
        height: 2.0,
        yBottom: 16.6,
        frontGap: 8.6,
        rearGap: 6.0,
      })
    );

    // Front Terrace Grand Stairway (y = 18.6 at z=16 down to y = 14.0 at z=26.5)
    this.terraceGroup.add(
      buildHillsideStairway(THREE, materials, {
        width: 8.4,
        zTop: 16.0,
        yTop: 18.6,
        zBottom: 26.5,
        yBottom: 14.0,
        stepCount: 14,
        hasCentralReliefRamp: true,
        foundationDepth: 5.5,
      })
    );

    // Rear Terrace Stairway (y = 18.6 at z=-16 down to y = 14.0 at z=-24.5)
    this.terraceGroup.add(
      buildHillsideStairway(THREE, materials, {
        width: 6.0,
        zTop: -16.0,
        yTop: 18.6,
        zBottom: -24.5,
        yBottom: 14.0,
        stepCount: 12,
        hasCentralReliefRamp: false,
        foundationDepth: 5.5,
      })
    );

    // Mid-Slope Grand Hillside Stairway (Summit Apron z=29 y=14.0 -> Forecourt Plaza z=42 y=7.4)
    this.terraceGroup.add(
      buildHillsideStairway(THREE, materials, {
        width: 8.8,
        zTop: 29.0,
        yTop: 14.0,
        zBottom: 42.0,
        yBottom: 7.4,
        stepCount: 18,
        hasCentralReliefRamp: true,
        foundationDepth: 6.5,
      })
    );

    // Forecourt Stone Plaza (`黄鹤广场`, y = 7.4, z ∈ [42..60])
    const forecourt = new THREE.Mesh(new THREE.BoxGeometry(34, 4.0, 20), materials.graniteStone);
    forecourt.position.set(0, 5.45, 51);
    forecourt.receiveShadow = true;
    this.terraceGroup.add(forecourt);

    // Ceremonial Marble Archway (`三楚一楼牌坊`) at Forecourt Entrance (z = 58.0, y = 7.4)
    const archway = buildCeremonialArchway(THREE, materials, { text: '三楚一楼' });
    archway.position.set(0, 7.45, 58.0);
    this.terraceGroup.add(archway);

    // Lower Riverside Stairway (Forecourt z=60 y=7.4 -> Riverside Embankment z=68.5 y=2.6)
    this.terraceGroup.add(
      buildHillsideStairway(THREE, materials, {
        width: 9.2,
        zTop: 60.0,
        yTop: 7.4,
        zBottom: 68.5,
        yBottom: 2.6,
        stepCount: 14,
        hasCentralReliefRamp: false,
        foundationDepth: 5.5,
      })
    );

    // Riverside Stone Quay Embankment & Marble Parapet along Yangtze Shore (`滨江石堤`, z = 71.5, y = 2.6)
    const quay = new THREE.Mesh(new THREE.BoxGeometry(126, 5.4, 7.2), materials.graniteStone);
    quay.position.set(0, 0.0, 70.5);
    quay.receiveShadow = true;
    this.terraceGroup.add(quay);

    const quayRail = new THREE.Mesh(new THREE.BoxGeometry(126, 0.72, 0.24), materials.marbleRelief);
    quayRail.position.set(0, 3.06, 73.7);
    const quayCap = new THREE.Mesh(new THREE.BoxGeometry(126, 0.18, 0.36), materials.whiteMarble);
    quayCap.position.set(0, 3.48, 73.7);
    this.terraceGroup.add(quayRail, quayCap);

    const qPostCount = 31;
    const qPostGeo = new THREE.BoxGeometry(0.32, 1.25, 0.32);
    const qCapGeo = new THREE.CylinderGeometry(0.11, 0.21, 0.32, 8);
    const qPostInst = new THREE.InstancedMesh(qPostGeo, materials.whiteMarble, qPostCount);
    const qCapInst = new THREE.InstancedMesh(qCapGeo, materials.marbleRelief, qPostCount);
    const qDummy = new THREE.Object3D();
    for (let i = 0; i < qPostCount; i++) {
      const qx = -61.5 + (i / (qPostCount - 1)) * 123;
      qDummy.position.set(qx, 3.30, 73.7);
      qDummy.rotation.set(0, 0, 0);
      qDummy.scale.set(1, 1, 1);
      qDummy.updateMatrix();
      qPostInst.setMatrixAt(i, qDummy.matrix);

      qDummy.position.set(qx, 4.08, 73.7);
      qDummy.updateMatrix();
      qCapInst.setMatrixAt(i, qDummy.matrix);
    }
    qPostInst.instanceMatrix.needsUpdate = true;
    qCapInst.instanceMatrix.needsUpdate = true;
    qPostInst.computeBoundingSphere();
    qCapInst.computeBoundingSphere();
    this.terraceGroup.add(qPostInst, qCapInst);

    // 3. Stage B (`2.7..4.2`): Garden Monuments — Shengxiang Stupa, Bronze Cranes & Bell Pavilion
    this.monumentsGroup = new THREE.Group();
    this.monumentsGroup.name = 'stage_garden_monuments';
    this.root.add(this.monumentsGroup);

    // Bronze Yellow Crane Sculpture (`黄鹤归来铜雕`) prominently centered in Forecourt Plaza
    const cranes = buildYellowCraneSculpture(THREE, materials);
    cranes.position.set(0, 7.45, 48.0);
    this.monumentsGroup.add(cranes);

    // Yuan Dynasty Shengxiang White Lama Stupa (`胜像宝塔`) on West Terrace
    const stupaX = -29;
    const stupaZ = 40;
    const stupaY = sampleSnakeHillHeight(stupaX, stupaZ);
    const stupa = buildShengxiangWhiteStupa(THREE, materials);
    stupa.position.set(stupaX, stupaY, stupaZ);
    this.monumentsGroup.add(stupa);

    // Millennium Bell Pavilion (`千禧吉祥钟亭`) on East Snake Hill Knoll
    const bellX = 32;
    const bellZ = 10;
    const bellY = sampleSnakeHillHeight(bellX, bellZ);
    const bellPavilion = buildMillenniumBellPavilion(THREE, materials);
    bellPavilion.position.set(bellX, bellY, bellZ);
    this.monumentsGroup.add(bellPavilion);

    // 4. Stages C, D, E (`4.3..8.8`): The 5-Story Cruciform Yellow Crane Tower
    this.mainTower = buildYellowCraneMainTower(THREE, materials, { baseY: 18.6 });
    this.root.add(this.mainTower);
    this.lowerStoriesGroup = this.mainTower.userData.lowerStoriesGroup;
    this.upperStoriesGroup = this.mainTower.userData.upperStoriesGroup;
    this.crownSpireGroup = this.mainTower.userData.crownSpireGroup;

    // 5. Stage F (`8.9..9.8`): Jiangnan White-Wall Grey-Tile Corridors, Stone Lanterns & River Sailboats
    this.corridorsGroup = new THREE.Group();
    this.corridorsGroup.name = 'stage_corridors_and_lanterns';
    this.root.add(this.corridorsGroup);

    // East & West Summit Garden Corridors flanking the main terrace
    for (const sx of [-1, 1]) {
      const cx = sx * 29.5;
      const cz = -4.0;
      const cy = sampleSnakeHillHeight(cx, cz);
      const corr = buildJiangnanCorridor(THREE, materials, { length: 24, width: 4.2, height: 3.8 });
      corr.position.set(cx, Math.max(13.6, cy), cz);
      corr.rotation.y = sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      this.corridorsGroup.add(corr);
    }

    // Forecourt Flank Corridors
    for (const sx of [-1, 1]) {
      const fx = sx * 21.5;
      const fz = 51.0;
      const fy = sampleSnakeHillHeight(fx, fz);
      const fCorr = buildJiangnanCorridor(THREE, materials, { length: 16, width: 3.8, height: 3.5 });
      fCorr.position.set(fx, Math.max(7.2, fy), fz);
      fCorr.rotation.y = sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      this.corridorsGroup.add(fCorr);
    }

    // Stone Palace Lanterns lining the Forecourt Plaza, Terrace Apron & Riverside Quay
    const lanternCoords = [
      [-11, 7.45, 45], [11, 7.45, 45],
      [-11, 7.45, 55], [11, 7.45, 55],
      [-18, 14.0, 22], [18, 14.0, 22],
      [-22, 2.75, 72.5], [-8, 2.75, 72.5], [8, 2.75, 72.5], [22, 2.75, 72.5],
    ];
    for (const [lx, ly, lz] of lanternCoords) {
      const lan = buildStoneLantern(THREE, materials);
      lan.position.set(lx, ly, lz);
      this.corridorsGroup.add(lan);
    }

    // Traditional Jiangnan Wooden Sailboats (`孤帆远影碧空尽`) drifting slowly along the Yangtze
    const boatSpecs = [
      { x: -95, z: 128, speed: 3.1, scale: 1.05, dir: 1 },
      { x: 45, z: 168, speed: -2.4, scale: 0.92, dir: -1 },
      { x: -35, z: 215, speed: 1.9, scale: 0.85, dir: 1 },
      { x: 135, z: 145, speed: -2.8, scale: 1.0, dir: -1 },
    ];
    for (const spec of boatSpecs) {
      const boat = buildYangtzeSailboat(THREE, materials, spec.scale);
      boat.position.set(spec.x, 0.08, spec.z);
      if (spec.dir < 0) boat.rotation.y = Math.PI;
      this.corridorsGroup.add(boat);
      this.sailboats.push({ mesh: boat, ...spec, phase: Math.random() * Math.PI * 2 });
    }

    // Iconic Distant Wuhan Yangtze River Bridge (`武汉长江大桥`) placed far off to the western river channel
    // so it NEVER blocks any front/side camera sightlines and appears only in the completed modern vista!
    const bridge = buildWuhanYangtzeBridge(THREE, materials);
    bridge.position.set(-235, 0, 210);
    bridge.rotation.y = Math.PI * 0.5;
    this.corridorsGroup.add(bridge);

    this.setStep(10.0);
  }

  /**
   * Non-overlapping 6-stage chronological construction kinematics (`step ∈ [0..10]`).
   */
  setStep(step) {
    const s = Math.max(0, Math.min(10, step));

    const applyRise = (grp, start, end, drop = 16) => {
      const p = rangeProgress(s, start, end);
      grp.visible = p > 0.002;
      if (grp.visible) {
        const e = easeOutCubic(p);
        grp.position.y = -(1 - e) * drop;
        const sc = 0.94 + 0.06 * e;
        grp.scale.set(sc, sc, sc);
      }
    };

    // Strict non-overlapping windows matching the 8 curatorial stops!
    applyRise(this.terraceGroup, 1.0, 2.6, 14);
    applyRise(this.monumentsGroup, 2.7, 4.2, 12);
    applyRise(this.lowerStoriesGroup, 4.3, 5.8, 16);
    applyRise(this.upperStoriesGroup, 5.9, 7.4, 20);
    applyRise(this.crownSpireGroup, 7.5, 8.8, 18);
    applyRise(this.corridorsGroup, 8.9, 9.8, 10);
  }

  /**
   * Continuous ambient Yangtze River ripple drift & wooden sailboat glide.
   */
  update(dt) {
    this.elapsed += dt;
    if (this.materials?.riverNormalTex) {
      this.materials.riverNormalTex.offset.x = (this.elapsed * 0.018) % 1;
      this.materials.riverNormalTex.offset.y = (this.elapsed * 0.008) % 1;
    }

    for (const b of this.sailboats) {
      b.mesh.position.x += b.speed * dt;
      if (b.mesh.position.x > 260) b.mesh.position.x = -260;
      if (b.mesh.position.x < -260) b.mesh.position.x = 260;
      b.mesh.position.y = 0.08 + Math.sin(this.elapsed * 1.4 + b.phase) * 0.09;
      b.mesh.rotation.z = Math.sin(this.elapsed * 1.1 + b.phase) * 0.032;
    }
  }
}
