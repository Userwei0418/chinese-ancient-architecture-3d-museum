/**
 * Hanging Temple of Mount Heng & Jinlong Gorge (山西恒山悬空寺与金龙峡谷 · 491)
 * High-Fidelity 3D Geological Terrain, Vertex-AO Sculpted Cliff, River Boulders,
 * Multi-Tier Ancient Pines, Dual-Layer Waterfall & Construction Kinematics
 *
 * Coordinate System (meters):
 *   - Towering Cuiping Cliff (`翠屏峰绝壁`, H = 128m) forms the -Z backdrop with baked
 *     vertex-color ambient occlusion in the recessed temple alcove & beneath the overhanging brow
 *   - Jinlong Gorge Emerald River (`金龙峡溪流`) flows along Z = +38m with sculpted boulders & stone bridge
 *   - Dual-layer Cascading Cliff Waterfall (`翠屏飞瀑`) plunges down the dark wet cleft at X = +54m
 *   - Multi-tiered wind-sculpted cliffside ancient pines (`绝壁古松`) cling to ledges and valley banks
 */

import { buildHangingTempleArchitecture } from './cliff_builders.js';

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

function animateRisingGroup(group, t, { scaleY = false, dropOffset = 10, slideZ = 0 } = {}) {
  if (!group) return;
  if (t <= 0.001) {
    group.visible = false;
    return;
  }
  group.visible = true;
  if (scaleY) {
    group.scale.y = Math.max(0.02, t);
    group.position.y = group.userData.restY ?? 0;
    group.position.z = 0;
  } else {
    group.scale.y = 1;
    const restY = group.userData.restY ?? 0;
    group.position.y = restY - (1 - t) * dropOffset;
    group.position.z = (1 - t) * slideZ;
  }
}

/**
 * Generates the high-resolution stratified Cuiping Peak Cliff Face (`翠屏峰绝壁`, 360m × 128m)
 * with stepped karst limestone ledges, multi-octave crags, recessed temple alcove (`X ∈ [-44..+38]`),
 * dramatic overhanging protective cliff brow (`天然悬崖雨檐`, Y = 61..88), waterfall cleft at X = +54,
 * and baked per-vertex Ambient Occlusion + geological wetness/elevation tinting!
 */
function buildCuipingCliffMassif(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'cuiping_cliff_massif';

  const segX = 136;
  const segY = 72;
  const width = 360;
  const height = 128;

  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  const tmpColor = new THREE.Color();

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const y = -4 + v * height;

    // Subtle stepped horizontal limestone strata shelf modulation
    const strataStep = Math.sin(y * 0.58) * 0.42 + Math.sin(y * 1.45) * 0.16;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = (u - 0.5) * width;

      // Multi-octave craggy karst fracture relief
      const macroCrag =
        Math.sin(x * 0.034) * 4.8
        + Math.cos(x * 0.082 + y * 0.038) * 3.0
        + Math.sin(x * 0.195 - y * 0.115) * 1.35
        + Math.cos(x * 0.42 + y * 0.31) * 0.52
        + strataStep;

      // Temple alcove mask (smooth 0..1 across X ∈ [-46..+40])
      const inAlcoveX = Math.max(0, 1 - Math.pow(Math.max(0, (Math.abs(x + 2) - 38) / 22), 2));
      const inAlcoveY = (y > 13 && y < 62)
        ? Math.sin(clamp01((y - 13) / 49) * Math.PI)
        : 0;
      const alcoveFlatten = inAlcoveX * Math.pow(inAlcoveY, 0.35);

      // Base talus & stilt-supporting rock ledge (`Y ∈ [0..16]`)
      const baseShelf = Math.max(0, 1 - Math.max(0, y) / 16.5);
      const shelfOut = Math.pow(baseShelf, 1.38) * (10.8 + 3.2 * Math.sin(x * 0.072));

      // Overhanging protective cliff brow (`天然悬崖雨檐`, Y ∈ [61..88]) right above the temple roofs!
      const browEnv = Math.exp(-Math.pow((y - 72) / 12.2, 2)) * inAlcoveX;
      const browOut = browEnv * 12.4;

      // Waterfall cleft notch around X = +54
      const wfDist = Math.abs(x - 54);
      const waterfallNotch = Math.exp(-Math.pow(wfDist / 7.2, 2)) * 5.6;

      // Upper mountain summit receding & undulating skyline (`Y > 84`)
      const topRecede = Math.max(0, (y - 84) / 44) * 26.0;
      const ridgeFlankPush = (1 - inAlcoveX) * (8.5 + 9.5 * Math.sin(x * 0.025 + 0.8));

      let z = (macroCrag * (1 - alcoveFlatten * 0.86))
        + shelfOut
        + browOut
        + ridgeFlankPush
        - waterfallNotch
        - topRecede
        - alcoveFlatten * 0.88;

      // Keep the rock face directly behind the temple strictly <= +0.85 so beams socket cleanly!
      if (inAlcoveX > 0.75 && y > 16 && y < 60) {
        z = Math.min(z, 0.85 + Math.sin(y * 0.48 + x * 0.22) * 0.24);
      }

      // Craggy undulating mountain top silhouette
      let yOut = y;
      if (iy >= segY - 2) {
        const edgeW = (iy - (segY - 2)) / 2;
        const crestWave = Math.sin(x * 0.032) * 18 + Math.cos(x * 0.082) * 9 + Math.sin(x * 0.21) * 3.5 - Math.abs(x) * 0.08;
        yOut += crestWave * edgeW;
      }

      positions.push(x, yOut, z);
      uvs.push(u * 6.0, v * 3.2);

      // Baked Vertex-Color Ambient Occlusion & Geological Patina:
      //  - Deep warm shadow tucked under the overhanging brow (`Y ∈ [53..66]`) and inside the alcove
      //  - Wet dark glistening mineral zone behind the waterfall (`X ≈ +54, Y < 74`)
      //  - Sun-bleached warm dolomite upper crest (`Y > 80`)
      //  - Earthy moss-loess ground-contact darkening (`Y < 9`)
      let ao = 1.0;
      const underBrowShade = Math.exp(-Math.pow((y - 59) / 6.5, 2)) * inAlcoveX;
      ao -= underBrowShade * 0.34;
      ao -= alcoveFlatten * 0.16;

      // Waterfall wet rock streak
      const wetMask = Math.exp(-Math.pow(wfDist / 5.4, 2)) * clamp01((76 - y) / 14);
      ao -= wetMask * 0.36;

      // Canyon floor moisture & shadow contact
      const baseShadow = clamp01(1 - Math.max(0, y) / 10);
      ao -= baseShadow * 0.18;

      // Subtle micro-crag cavity contrast
      ao += clamp01((macroCrag + 4) / 10) * 0.08 - 0.04;

      const rCol = clamp01(ao * (1.03 + (y > 76 ? 0.06 : 0) - wetMask * 0.12));
      const gCol = clamp01(ao * (0.98 + (y > 76 ? 0.05 : 0) - wetMask * 0.06));
      const bCol = clamp01(ao * (0.92 + (y > 76 ? 0.06 : 0) + wetMask * 0.06));
      tmpColor.setRGB(rCol, gCol, bCol);
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = segX + 1;
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const cliffGeo = new THREE.BufferGeometry();
  cliffGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  cliffGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  cliffGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  cliffGeo.setIndex(indices);
  cliffGeo.computeVertexNormals();

  const cliffMesh = new THREE.Mesh(cliffGeo, mats.cliffRock);
  cliffMesh.castShadow = true;
  cliffMesh.receiveShadow = true;
  g.add(cliffMesh);

  // Solid mountain mass backing behind the cliff face (`Z < -2`) so rear/side orbit views stay solid
  const backMass = new THREE.Mesh(new THREE.BoxGeometry(360, 126, 95), mats.cliffRockDark);
  backMass.position.set(0, 58, -54);
  g.add(backMass);

  // Carved natural stone plinth ledges protruding directly beneath the stilt-pillars (`Y ≈ 9..12m`)
  for (const [lx, ly, lz, lw, ld] of [
    [-34.5, 8.6, 5.2, 16.5, 6.2],
    [-19.0, 10.6, 5.8, 19.5, 6.8],
    [0.0, 9.2, 3.8, 22.0, 5.5],
    [19.5, 10.2, 6.0, 19.5, 6.8],
    [32.5, 21.6, 3.6, 8.2, 4.8],
  ]) {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(lw, 2.0, ld), mats.cliffRockDark);
    ledge.position.set(lx, ly - 0.7, lz);
    ledge.castShadow = true;
    ledge.receiveShadow = true;
    g.add(ledge);
  }

  return g;
}

/**
 * Builds sculpted karst mountain massifs flanking & framing Jinlong Gorge (`金龙峡东岸与两侧群峰`)
 * using displaced jagged rock ridges rather than simplistic smooth cones.
 */
function buildOppositeGorgeCliffs(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'jinlong_gorge_opposite_mountains';

  const makePeakGeo = (radius, height, seed) => {
    const geo = new THREE.ConeGeometry(radius, height, 18, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const r = Math.hypot(px, pz);
      if (r > 0.5) {
        const ang = Math.atan2(pz, px);
        const crag =
          1.0
          + Math.sin(ang * 3 + seed) * 0.14
          + Math.cos(ang * 5 - py * 0.04 + seed) * 0.09
          + Math.sin(py * 0.12 + ang * 2) * 0.05;
        pos.setX(i, px * crag);
        pos.setZ(i, pz * crag);
      }
    }
    geo.computeVertexNormals();
    return geo;
  };

  const peaks = [
    { x: -168, z: 128, r: 86, h: 122, s: 1.1 },
    { x: -72, z: 170, r: 98, h: 138, s: 2.3 },
    { x: 48, z: 178, r: 108, h: 150, s: 3.7 },
    { x: 158, z: 140, r: 94, h: 130, s: 4.9 },
    { x: -245, z: 12, r: 112, h: 142, s: 5.5 },
    { x: 245, z: 18, r: 114, h: 146, s: 6.2 },
  ];
  for (const p of peaks) {
    const mesh = new THREE.Mesh(makePeakGeo(p.r, p.h, p.s), mats.cliffRockDark);
    mesh.scale.set(1.25, 1.0, 0.88);
    mesh.position.set(p.x, p.h * 0.44 - 5, p.z);
    mesh.rotation.y = p.x * 0.02;
    g.add(mesh);
  }
  return g;
}

/**
 * Builds sculpted natural limestone talus boulders & riverbank rocks (`溪畔巨石与崖脚碎岩`)
 * using a single high-performance `InstancedMesh` with per-instance color & scale variation.
 */
function buildCanyonBoulders(THREE, mats) {
  const geo = new THREE.IcosahedronGeometry(1.6, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 1.0 + Math.sin(x * 2.1 + y * 1.7) * 0.18 + Math.cos(z * 2.4 - x * 1.3) * 0.14;
    pos.setXYZ(i, x * n * 1.15, y * n * 0.72, z * n);
  }
  geo.computeVertexNormals();

  const spots = [
    // Waterfall plunge pool boulder ring (`飞瀑潭石`)
    [46, 0.2, 14, 2.2], [49, 0.4, 9.5, 1.9], [58, 0.3, 12.5, 2.5], [61, 0.1, 17, 2.0],
    [52, 0.0, 19.5, 1.4], [44, 0.2, 19, 1.6], [64, 0.5, 11, 2.8],
    // Riverbank rocks along Z ≈ 24..27 and Z ≈ 48..52
    [-68, 0.1, 26, 2.1], [-55, 0.0, 27, 1.5], [-18, 0.0, 26.5, 1.4], [-4, 0.0, 27.5, 1.3],
    [12, 0.1, 26.2, 1.8], [26, 0.0, 27.0, 1.6], [38, 0.2, 26.0, 2.3], [74, 0.2, 27.5, 2.6],
    [-64, 0.1, 50, 2.2], [-48, 0.0, 49.5, 1.7], [46, 0.1, 50.5, 2.4], [64, 0.2, 49.0, 2.8],
    [84, 0.3, 47.0, 3.1], [-88, 0.3, 46.5, 2.9],
    // Cliff-foot talus rocks (`绝壁崩石`)
    [-62, 1.2, 10, 3.2], [-56, 0.8, 12, 2.4], [-26, 1.0, 8.2, 2.1], [-8, 0.8, 7.6, 1.9],
    [8, 0.9, 7.8, 2.0], [28, 1.1, 8.5, 2.5], [38, 1.4, 9.2, 2.8], [72, 1.5, 10.5, 3.4],
    // Mid-river stepping boulders creating stream eddies
    [-12, -0.2, 36, 1.3], [16, -0.2, 40, 1.5], [34, -0.1, 35, 1.7], [62, -0.1, 39, 2.0],
  ];

  const inst = new THREE.InstancedMesh(geo, mats.cliffRockDark, spots.length);
  inst.castShadow = true;
  inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  spots.forEach(([x, y, z, sc], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set((i * 0.7) % 1.2, i * 1.37, (i * 0.4) % 0.8);
    dummy.scale.set(sc * (0.9 + (i % 3) * 0.12), sc * 0.78, sc * (0.85 + ((i + 1) % 3) * 0.15));
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    const wet = z > 25 && z < 51;
    col.setHex(wet ? 0x7c766b : 0xb5a48c).offsetHSL(0, 0, ((i % 5) - 2) * 0.035);
    inst.setColorAt(i, col);
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

/**
 * Builds the Three-Arch Shanxi Stone Bridge (`金龙峡三孔石拱桥`) crossing the emerald canyon river
 * with dressed stone parapets, carved lotus posts, and arch rings.
 */
function buildJinlongStoneArchBridge(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'jinlong_stone_arch_bridge';

  const bridgeLen = 34;
  const bridgeW = 6.2;
  const deckY = 3.2;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeW, 0.55, bridgeLen), mats.whiteMarble);
  deck.position.set(0, deckY, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Subtle stone crown curb moldings along both sides
  for (const dir of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, bridgeLen + 0.2), mats.stoneBase);
    curb.position.set(dir * (bridgeW * 0.5 - 0.18), deckY + 0.32, 0);
    curb.receiveShadow = true;
    g.add(curb);
  }

  for (const pz of [-13.5, -4.5, 4.5, 13.5]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(bridgeW + 0.45, deckY + 1.3, 2.2), mats.stoneBase);
    pier.position.set(0, (deckY - 1.2) * 0.5, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);

    // Cutwater stone nose prow pointing upstream/downstream
    const prow = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, deckY + 0.6, 6), mats.stoneBase);
    prow.position.set(bridgeW * 0.5 + 0.25, (deckY - 1.4) * 0.5, pz);
    const prow2 = prow.clone();
    prow2.position.x = -(bridgeW * 0.5 + 0.25);
    g.add(prow, prow2);
  }

  for (const az of [-9.0, 0.0, 9.0]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.44, 10, 20, Math.PI), mats.marbleRelief);
    arch.rotation.y = Math.PI * 0.5;
    arch.position.set(bridgeW * 0.5 - 0.1, 0.1, az);
    arch.castShadow = true;
    const arch2 = arch.clone();
    arch2.position.x = -bridgeW * 0.5 + 0.1;
    g.add(arch, arch2);
  }

  const lotusGeo = new THREE.SphereGeometry(0.22, 8, 8);
  for (const dir of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, bridgeLen), mats.marbleRelief);
    rail.position.set(dir * (bridgeW * 0.5 - 0.18), deckY + 0.72, 0);
    rail.castShadow = true;
    g.add(rail);
    for (let z = -15; z <= 15; z += 5) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.32, 0.36), mats.whiteMarble);
      post.position.set(dir * (bridgeW * 0.5 - 0.18), deckY + 0.88, z);
      post.castShadow = true;
      const cap = new THREE.Mesh(lotusGeo, mats.marbleRelief);
      cap.position.set(dir * (bridgeW * 0.5 - 0.18), deckY + 1.62, z);
      g.add(post, cap);
    }
  }

  return g;
}

export class HangingTempleController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.mats = materials;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'hanging_temple_exhibition_491';
    this.scene.add(this.rootGroup);

    this._step = 10.0;
    this._time = 0;
    this._zones = {};
    this._temple = null;
    this._splashMesh = null;

    this._buildAllZones();
    this.setStep(10.0);
  }

  _buildAllZones() {
    this._buildZone0GorgeCliffRiverAndPines();
    this._buildZone1To6HangingTemple();
  }

  // =========================================================================
  // ZONE 0: Cuiping Cliff, Jinlong Gorge River, Stone Arch Bridge, Waterfall & Ancient Pines
  // =========================================================================
  _buildZone0GorgeCliffRiverAndPines() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone0_jinlong_gorge_and_cuiping_cliff';
    this.rootGroup.add(g);
    this._zones.gorge = g;

    // Textured Shanxi Canyon Floor Gravel & Valley Apron
    const valleyFloor = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), mats.canyonFloor);
    valleyFloor.rotation.x = -Math.PI * 0.5;
    valleyFloor.position.y = -0.5;
    valleyFloor.receiveShadow = true;
    g.add(valleyFloor);

    // Clearcoat Reflective Emerald Jinlong Gorge River (`金龙峡溪流`) winding along Z = +38m
    const river = new THREE.Mesh(new THREE.PlaneGeometry(640, 26), mats.riverWater);
    river.rotation.x = -Math.PI * 0.5;
    river.position.set(0, 0.18, 38);
    river.receiveShadow = true;
    g.add(river);

    // Stone River Embankments & Valley Viewing Terrace (`谷底仰望观景广场`) with stone coping curbs
    const southBank = new THREE.Mesh(new THREE.BoxGeometry(220, 1.8, 22), mats.whiteMarble);
    southBank.position.set(-20, 0.65, 16.5);
    southBank.receiveShadow = true;
    g.add(southBank);

    const viewPlaza = new THREE.Mesh(new THREE.BoxGeometry(92, 1.9, 26), mats.whiteMarble);
    viewPlaza.position.set(-4, 0.70, 62);
    viewPlaza.receiveShadow = true;
    g.add(viewPlaza);

    // Low carved stone viewing parapet along the riverfront edge of the plaza
    const plazaRail = new THREE.Mesh(new THREE.BoxGeometry(92, 0.72, 0.42), mats.marbleRelief);
    plazaRail.position.set(-4, 1.98, 49.3);
    plazaRail.castShadow = true;
    plazaRail.receiveShadow = true;
    g.add(plazaRail);

    // Three-Arch Stone Bridge spanning the emerald gorge river at X = -34
    const bridge = buildJinlongStoneArchBridge(THREE, mats);
    bridge.position.set(-34, -0.35, 38);
    g.add(bridge);

    // Towering Stratified Cuiping Cliff Massif (`翠屏峰绝壁`) + Sculpted Canyon Peaks + River Boulders
    g.add(buildCuipingCliffMassif(THREE, mats));
    g.add(buildOppositeGorgeCliffs(THREE, mats));
    g.add(buildCanyonBoulders(THREE, mats));

    // Dual-Layer Cascading Cliff Waterfall (`翠屏飞瀑`) plunging from Y = 72 down to the plunge pool
    const waterfallGeo = new THREE.PlaneGeometry(6.8, 72);
    const waterfall = new THREE.Mesh(waterfallGeo, mats.waterfallFoam);
    waterfall.position.set(54, 36, 4.2);
    waterfall.rotation.x = -0.06;
    g.add(waterfall);

    const mistGeo = new THREE.PlaneGeometry(9.6, 70);
    const mistCurtain = new THREE.Mesh(mistGeo, mats.waterfallMist);
    mistCurtain.position.set(54, 35, 5.4);
    mistCurtain.rotation.x = -0.085;
    g.add(mistCurtain);

    // Misty splash pool + animated pulsing foam halo at the waterfall base
    const pool = new THREE.Mesh(new THREE.CircleGeometry(10.5, 24), mats.riverWater);
    pool.rotation.x = -Math.PI * 0.5;
    pool.position.set(54, 0.24, 11.0);
    g.add(pool);

    const splashHalo = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 14.5), mats.splashFoam);
    splashHalo.rotation.x = -Math.PI * 0.5;
    splashHalo.position.set(54, 0.32, 8.8);
    g.add(splashHalo);
    this._splashMesh = splashHalo;

    // 140+ MULTI-TIERED WIND-SCULPTED CLIFFSIDE & CANYON ANCIENT PINES (`恒山绝壁古松`)
    const pineCoords = [];
    for (const [px, py, pz, sc] of [
      [-58, 42, 4.5, 1.05], [-52, 64, 5.2, 1.22], [-36, 68, 9.2, 1.15],
      [-14, 72, 11.6, 1.14], [6, 73, 12.0, 1.24], [28, 70, 10.4, 1.15],
      [44, 62, 6.2, 1.08], [66, 48, 5.5, 1.18], [-48, 22, 8.8, 0.95],
      [40, 26, 5.6, 0.92], [-28, 12, 8.8, 0.85], [32, 14, 7.6, 0.88],
      [62, 24, 6.8, 1.02], [-64, 18, 9.5, 1.12], [-24, 72, 11.0, 0.96],
      [18, 71, 11.2, 1.05],
    ]) {
      pineCoords.push([px, py, pz, sc]);
    }
    for (let gx = -160; gx <= 160; gx += 16) {
      for (const gz of [10, 78, 94, 112]) {
        const jx = gx + (((gx * 13 + gz * 7) % 7) - 3);
        const jz = gz + (((gx * 11 + gz * 5) % 7) - 3);
        if (Math.abs(jx + 15) < 52 && jz < 84) continue;
        const sc = 0.85 + (Math.abs(gx * 7 + gz * 3) % 6) * 0.11;
        pineCoords.push([jx, 0.0, jz, sc]);
      }
    }

    const trunkGeo = new THREE.CylinderGeometry(0.20, 0.42, 4.6, 7);
    const pad1Geo = new THREE.DodecahedronGeometry(2.55, 1);
    pad1Geo.scale(1.38, 0.44, 1.28);
    const pad2Geo = new THREE.DodecahedronGeometry(2.05, 1);
    pad2Geo.scale(1.32, 0.46, 1.22);
    const pad3Geo = new THREE.DodecahedronGeometry(1.42, 1);
    pad3Geo.scale(1.22, 0.54, 1.15);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, pineCoords.length);
    const pad1Inst = new THREE.InstancedMesh(pad1Geo, mats.pineFoliage, pineCoords.length);
    const pad2Inst = new THREE.InstancedMesh(pad2Geo, mats.pineFoliage, pineCoords.length);
    const pad3Inst = new THREE.InstancedMesh(pad3Geo, mats.pineFoliage, pineCoords.length);
    pad1Inst.castShadow = true;
    pad2Inst.castShadow = true;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    pineCoords.forEach(([x, y, z, s], i) => {
      const yaw = i * 1.27;
      const isCliff = y > 10;
      const tiltX = isCliff ? 0.28 : 0.03 * Math.sin(i);
      const leanZ = isCliff ? 0.85 * s : 0;

      dummy.position.set(x, y + 2.1 * s, z);
      dummy.rotation.set(tiltX, yaw, (i % 3 - 1) * 0.06);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      // Lower broad wind-swept needle tier
      dummy.position.set(x - Math.sin(yaw) * 0.45 * s, y + 3.85 * s, z + leanZ * 0.72);
      dummy.rotation.set(tiltX * 0.45, yaw, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pad1Inst.setMatrixAt(i, dummy.matrix);

      // Mid asymmetrical tier
      dummy.position.set(x + Math.cos(yaw) * 0.55 * s, y + 5.05 * s, z + leanZ * 1.05);
      dummy.rotation.set(tiltX * 0.35, yaw + 1.0, 0);
      dummy.updateMatrix();
      pad2Inst.setMatrixAt(i, dummy.matrix);

      // Upper sunlit crown cap
      dummy.position.set(x + Math.sin(yaw) * 0.25 * s, y + 6.05 * s, z + leanZ * 1.25);
      dummy.rotation.set(tiltX * 0.2, yaw + 2.1, 0);
      dummy.updateMatrix();
      pad3Inst.setMatrixAt(i, dummy.matrix);

      col.setHex(0x28472b).offsetHSL(((i % 7) - 3) * 0.008, 0.02, ((i % 5) - 2) * 0.024);
      pad1Inst.setColorAt(i, col);
      col.offsetHSL(0.004, 0.01, 0.028);
      pad2Inst.setColorAt(i, col);
      col.offsetHSL(0.005, 0.01, 0.036);
      pad3Inst.setColorAt(i, col);
    });
    for (const inst of [trunkInst, pad1Inst, pad2Inst, pad3Inst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
    }
    g.add(trunkInst, pad1Inst, pad2Inst, pad3Inst);
  }

  // =========================================================================
  // ZONES 1–6: HERO CENTERPIECE — HANGING TEMPLE OF MOUNT HENG (`恒山悬空寺`)
  // =========================================================================
  _buildZone1To6HangingTemple() {
    const { THREE, mats } = this;
    const temple = buildHangingTempleArchitecture(THREE, mats);
    this.rootGroup.add(temple);
    this._temple = temple;
  }

  // =========================================================================
  // Chronological Construction Kinematics (`step` ∈ [0.0 .. 10.0])
  // =========================================================================
  setStep(stepVal) {
    const step = Math.max(0, Math.min(10, Number(stepVal) || 0));
    this._step = step;

    if (this._temple && this._temple.userData) {
      const {
        beamsAndStiltsGroup,
        entranceGroup,
        southPavilionGroup,
        skyBridgeGroup,
        northPavilionGroup,
        carvingsGroup,
      } = this._temple.userData;

      animateRisingGroup(beamsAndStiltsGroup, rangeProgress(step, 1.2, 2.8), { scaleY: false, dropOffset: 0, slideZ: -8.5 });
      animateRisingGroup(entranceGroup, rangeProgress(step, 2.6, 4.2), { scaleY: true });
      animateRisingGroup(southPavilionGroup, rangeProgress(step, 4.0, 5.7), { scaleY: false, dropOffset: 6.5 });
      animateRisingGroup(skyBridgeGroup, rangeProgress(step, 5.5, 7.1), { scaleY: false, dropOffset: 5.0 });
      animateRisingGroup(northPavilionGroup, rangeProgress(step, 6.9, 8.6), { scaleY: false, dropOffset: 6.5 });
      animateRisingGroup(carvingsGroup, rangeProgress(step, 8.5, 9.7), { scaleY: false, dropOffset: 2.0 });
    }

    return this._step;
  }

  getStep() {
    return this._step;
  }

  /**
   * Subtle continuous canyon motion:
   *   - Flowing emerald Jinlong Gorge river (albedo + ripple normal drift)
   *   - Dual-layer parallax cliff waterfall & pulsing splash ring
   *   - Gentle canyon breeze swaying all cliffside hanging red palace lanterns
   */
  update(dt = 0) {
    if (!dt) return;
    const clampedDt = Math.min(dt, 0.05);
    this._time += clampedDt;

    if (this.mats?.riverWater?.map) {
      this.mats.riverWater.map.offset.x = (this.mats.riverWater.map.offset.x + clampedDt * 0.075) % 1;
      if (this.mats.riverWater.normalMap) {
        this.mats.riverWater.normalMap.offset.x = (this.mats.riverWater.normalMap.offset.x + clampedDt * 0.115) % 1;
        this.mats.riverWater.normalMap.offset.y = Math.sin(this._time * 0.35) * 0.015;
      }
    }
    if (this.mats?.waterfallFoam?.map) {
      this.mats.waterfallFoam.map.offset.y = (this.mats.waterfallFoam.map.offset.y + clampedDt * 1.02) % 1;
    }
    if (this.mats?.waterfallMist?.map) {
      this.mats.waterfallMist.map.offset.y = (this.mats.waterfallMist.map.offset.y + clampedDt * 0.64) % 1;
    }
    if (this._splashMesh) {
      const pulse = 1.0 + Math.sin(this._time * 2.8) * 0.055;
      this._splashMesh.scale.set(pulse, pulse, 1);
      this._splashMesh.rotation.z = this._time * 0.14;
    }

    const lanterns = this._temple?.userData?.lanterns;
    if (lanterns) {
      const t = this._time;
      for (let i = 0; i < lanterns.length; i++) {
        const lg = lanterns[i];
        const ph = lg.userData.phase || 0;
        lg.rotation.z = Math.sin(t * 1.6 + ph) * 0.055;
      }
    }
  }
}
