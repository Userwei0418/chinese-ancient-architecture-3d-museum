/**
 * Potala Palace & Marpo Ri Red Hill (拉萨布达拉宫与玛布日红山 · 631 / 1645)
 * Complete 3D Highland Terrain, Vertex-AO Red Hill, Snow-Capped Himalayan Valley Ring,
 * Potala Square Reflecting Pool, Highland Cypresses & Construction Kinematics
 */

import { buildPotalaPalaceArchitecture } from './palace_builders.js';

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
 * Deterministic Marpo Ri Red Hill elevation profile (`玛布日红山地形高程函数`).
 * Engineered so that:
 *   - Summit plateau (`z ∈ [-26, 14]`, `y ≈ 29..31.5m`) solidly anchors the Red & White Palaces
 *   - South cliff slope (`z ∈ [16, 41]`) descends cleanly beneath all 3 zig-zag stairway flights
 *     and their battered white retaining walls without ever burying or clipping them
 *   - Shol foothill courtyard (`z >= 41.5`) stays completely flat so all Shol pavilions & walls sit clear
 */
export function sampleMarpoRiHeight(x, z) {
  if (z >= 41.5) return -0.35;

  const nx = x / 116;
  const nz = (z + 8) / 50;
  const r2 = nx * nx + nz * nz;
  if (r2 >= 1.25) return -0.35;

  const dome = Math.max(0, 1 - r2 / 1.22);
  const stepped = Math.pow(dome, 0.88) * 35.5;
  const crag =
    Math.sin(x * 0.055 + z * 0.045) * 1.65
    + Math.cos(x * 0.12 - z * 0.10) * 0.95
    + Math.sin(x * 0.25 + z * 0.22) * 0.35;

  let y = Math.max(-0.35, stepped + crag * clamp01(dome * 1.4));

  if (z > 16) {
    const t = clamp01((z - 16) / 25.0);
    const southSlope = Math.pow(1 - t, 1.38);
    y *= southSlope;
  }

  return Math.min(y, 31.5);
}

/**
 * Generates the sculpted Marpo Ri / Red Hill granite massif (`玛布日红山`, 320m × 188m × 32m)
 * with baked Vertex-Color AO and organic highland granite UVs.
 */
function buildMarpoRiRedHill(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'marpo_ri_red_hill';

  const segX = 128;
  const segZ = 84;
  const spanX = 320;
  const spanZ = 188;

  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  const tmpColor = new THREE.Color();

  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ;
    const z = (v - 0.54) * spanZ;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = (u - 0.5) * spanX;
      const y = sampleMarpoRiHeight(x, z);

      positions.push(x, y, z);
      uvs.push(u * 4.8, v * 3.2);

      // Baked Vertex-Color AO & Marpo Ri reddish-ochre granite patina:
      const hFrac = clamp01(y / 32);
      const wallFootAO = (y > 10 && y < 31 && Math.abs(x) < 76 && z > -24 && z < 34) ? 0.12 : 0;
      const baseAO = y < 4 ? 0.10 * (1 - Math.max(0, y) / 4) : 0;
      const lum = clamp01(0.96 - wallFootAO - baseAO + hFrac * 0.06);

      const rCol = clamp01(lum * (1.07 + hFrac * 0.05));
      const gCol = clamp01(lum * (0.94 + hFrac * 0.02));
      const bCol = clamp01(lum * (0.85 - hFrac * 0.03));
      tmpColor.setRGB(rCol, gCol, bCol);
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const hillMesh = new THREE.Mesh(geo, mats.redHillRock);
  hillMesh.castShadow = true;
  hillMesh.receiveShadow = true;
  g.add(hillMesh);

  return g;
}

/**
 * Builds a realistic continuous 360° ring of sculpted Himalayan / Nyenchen Tanglha Mountain Ridges
 * (`拉萨河谷与念青唐古拉雪山连峰`) using a multi-octave radial ridge mesh (no geometric pyramids!)
 * with rocky ochre-slate valley slopes transitioning naturally into alpine snowfields along the high crests.
 */
function buildSnowCappedMountainRing(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'lhasa_himalayan_snow_peaks';

  // Two concentric overlapping mountain ranges (midground Lhasa Valley foothills + distant snow-capped range)
  const ranges = [
    { innerR: 420, outerR: 860, maxH: 132, segAng: 180, segRad: 18, seed: 1.0, snowStart: 0.62 },
    { innerR: 680, outerR: 1260, maxH: 205, segAng: 160, segRad: 14, seed: 3.7, snowStart: 0.54 },
  ];

  const col = new THREE.Color();

  for (const cfg of ranges) {
    const positions = [];
    const uvs = [];
    const colors = [];
    const indices = [];

    for (let ir = 0; ir <= cfg.segRad; ir++) {
      const v = ir / cfg.segRad; // 0 = valley foot, 0.5 = ridge spine, 1 = far slope
      const radBase = cfg.innerR + v * (cfg.outerR - cfg.innerR);
      // Smooth bell profile across radial width so mountains rise organically from the valley floor
      const ridgeProfile = Math.pow(Math.sin(v * Math.PI), 1.35);

      for (let ia = 0; ia <= cfg.segAng; ia++) {
        const u = ia / cfg.segAng;
        const ang = u * Math.PI * 2;

        // Multi-octave organic Tibetan plateau ridge elevation with natural mountain passes & saddles
        const ridgeWave =
          0.52
          + 0.24 * Math.sin(ang * 5 + cfg.seed)
          + 0.16 * Math.cos(ang * 9 - cfg.seed * 1.4)
          + 0.11 * Math.sin(ang * 17 + cfg.seed * 2.1)
          + 0.07 * Math.cos(ang * 29 + v * 4.5)
          + 0.04 * Math.sin(ang * 43 - v * 6.2);

        // Keep slight lower mountain pass directly behind the Potala Golden Roofs so the palace silhouette commands the sky
        const northPass = 1.0 - 0.20 * Math.exp(-Math.pow(Math.sin((ang + Math.PI * 0.5) * 0.5), 2) * 14);
        const h = Math.max(-4, ridgeProfile * clamp01(ridgeWave) * cfg.maxH * northPass - 3);

        // Gently warp radial radius so foothills meander naturally
        const rad = radBase + Math.sin(ang * 7 + cfg.seed) * 28 + Math.cos(ang * 13) * 14;
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;

        positions.push(x, h, z);
        uvs.push(u * 18, v * 3);

        // Natural alpine elevation coloring: dry Lhasa valley loess-slate below, granite cliffs mid, snow ridges above
        const hNorm = clamp01(h / Math.max(1, cfg.maxH * 0.88));
        const snowLine = cfg.snowStart + Math.sin(ang * 11 + cfg.seed) * 0.07 + Math.cos(ang * 23) * 0.04;
        const snowBlend = clamp01((hNorm - snowLine) / 0.20);
        const foothillShadow = clamp01(0.76 + hNorm * 0.24);

        const rockR = 0.56 * foothillShadow;
        const rockG = 0.51 * foothillShadow;
        const rockB = 0.48 * foothillShadow;

        col.setRGB(
          rockR * (1 - snowBlend) + 0.94 * snowBlend,
          rockG * (1 - snowBlend) + 0.96 * snowBlend,
          rockB * (1 - snowBlend) + 0.99 * snowBlend
        );
        colors.push(col.r, col.g, col.b);
      }
    }

    const stride = cfg.segAng + 1;
    for (let ir = 0; ir < cfg.segRad; ir++) {
      for (let ia = 0; ia < cfg.segAng; ia++) {
        const a = ir * stride + ia;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, mats.snowMountain);
    g.add(mesh);
  }

  return g;
}

/**
 * Builds sculpted Marpo Ri granite outcrop boulders & foothill scree (`红山岩块`).
 */
function buildRedHillBoulders(THREE, mats) {
  const geo = new THREE.IcosahedronGeometry(2.2, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 1 + Math.sin(x * 1.9 + y * 1.4) * 0.18 + Math.cos(z * 2.1) * 0.14;
    pos.setXYZ(i, x * n * 1.2, y * n * 0.72, z * n);
  }
  geo.computeVertexNormals();

  // Ground every granite outcrop boulder accurately onto the sculpted Marpo Ri rock surface
  const coords = [
    [-82, 24, 2.2], [-66, 28, 2.4], [-46, 34, 1.9], [-12, 37, 1.6],
    [14, 36, 1.8], [46, 33, 2.1], [74, 26, 2.5], [88, 18, 2.6],
    [-98, 30, 2.8], [100, 28, 2.8], [-108, -6, 3.2], [108, -8, 3.0],
    [-68, -36, 2.8], [-22, -42, 2.6], [28, -40, 2.9], [72, -34, 2.7],
  ];

  const inst = new THREE.InstancedMesh(geo, mats.hillBoulder, coords.length);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  coords.forEach(([x, z, s], i) => {
    const y = Math.max(0.2, sampleMarpoRiHeight(x, z) - s * 0.25);
    dummy.position.set(x, y, z);
    dummy.rotation.set(i * 0.4, i * 1.15, i * 0.25);
    dummy.scale.set(s, s * 0.78, s * 0.92);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    col.setHex(0xa8927c).offsetHSL(0, 0, ((i % 5) - 2) * 0.03);
    inst.setColorAt(i, col);
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

export class PotalaPalaceController {
  constructor({ THREE, scene, materials }) {
    this.THREE = THREE;
    this.scene = scene;
    this.mats = materials;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'potala_palace_exhibition_631_1645';
    this.scene.add(this.rootGroup);

    this._step = 10.0;
    this._time = 0;
    this._zones = {};
    this._palace = null;
    this._smokePuffs = [];

    this._buildAllZones();
    this.setStep(10.0);
  }

  _buildAllZones() {
    this._buildZone0RedHillPlazaAndPeaks();
    this._buildZone1To6PotalaPalace();
    this._buildSangIncenseSmoke();
  }

  // =========================================================================
  // ZONE 0: Marpo Ri Red Hill, Lhasa Potala Square, Reflecting Pool, Lanterns, Stele Pavilions, Cypresses & Snow Peaks
  // =========================================================================
  _buildZone0RedHillPlazaAndPeaks() {
    const { THREE, mats } = this;
    const g = new THREE.Group();
    g.name = 'zone0_marpo_ri_and_lhasa_valley';
    this.rootGroup.add(g);
    this._zones.terrain = g;

    // Lhasa Valley Floor
    const valley = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), mats.valleyFloor);
    valley.rotation.x = -Math.PI * 0.5;
    valley.position.y = -0.5;
    valley.receiveShadow = true;
    g.add(valley);

    // Grand Lhasa Potala Square Flagstone Apron (`布达拉宫广场与北京中路`)
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(270, 0.7, 130), mats.plazaStone);
    plaza.position.set(0, -0.1, 130);
    plaza.receiveShadow = true;
    g.add(plaza);

    // Ceremonial Shol Forecourt Apron (`雪城前坪与转经道`)
    const forecourt = new THREE.Mesh(new THREE.BoxGeometry(216, 0.75, 46), mats.plazaStone);
    forecourt.position.set(0, -0.05, 52);
    forecourt.receiveShadow = true;
    g.add(forecourt);

    // Ceremonial Stone Approach Walkway linking Potala Square to the South Gate (`御道石板路`)
    const causeway = new THREE.Mesh(new THREE.BoxGeometry(18, 0.84, 34), mats.whiteWallPlain);
    causeway.position.set(0, -0.02, 86);
    causeway.receiveShadow = true;
    g.add(causeway);

    // Iconic Potala Square Mirror Reflecting Pool (`拉萨广场双层石岸倒影水池`) with bronze corner spouts
    const poolOuterStep = new THREE.Mesh(new THREE.BoxGeometry(77.5, 0.34, 31.5), mats.plazaStone);
    poolOuterStep.position.set(0, 0.17, 118);
    poolOuterStep.receiveShadow = true;
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(74.4, 0.58, 28.4), mats.whiteWallPlain);
    poolRim.position.set(0, 0.32, 118);
    poolRim.receiveShadow = true;
    const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(71.2, 25.2), mats.reflectingPool);
    poolWater.rotation.x = -Math.PI * 0.5;
    poolWater.position.set(0, 0.63, 118);
    poolWater.receiveShadow = true;
    g.add(poolOuterStep, poolRim, poolWater);

    // 4 Corner Gilded Lotus Finials on the Reflecting Pool coping
    const spoutBaseGeo = new THREE.CylinderGeometry(0.32, 0.44, 0.62, 8);
    const spoutOrbGeo = new THREE.SphereGeometry(0.24, 8, 6);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const bx = sx * 36.4;
        const bz = 118 + sz * 13.4;
        const sb = new THREE.Mesh(spoutBaseGeo, mats.gildedBronze);
        sb.position.set(bx, 0.85, bz);
        const so = new THREE.Mesh(spoutOrbGeo, mats.gildedBronze);
        so.position.set(bx, 1.30, bz);
        g.add(sb, so);
      }
    }

    // 12 Carved Tibetan Stone Lantern Columns (`藏式莲花石灯柱`) flanking Reflecting Pool & Ceremonial Approach
    const lanternCoords = [
      [-41, 102], [-41, 118], [-41, 134],
      [41, 102], [41, 118], [41, 134],
      [-13, 74], [13, 74],
      [-13, 86], [13, 86],
      [-13, 98], [13, 98],
    ];
    const lBaseGeo = new THREE.BoxGeometry(1.15, 0.55, 1.15);
    const lShaftGeo = new THREE.CylinderGeometry(0.20, 0.28, 3.3, 8);
    const lCageGeo = new THREE.CylinderGeometry(0.36, 0.32, 0.78, 8);
    const lRoofGeo = new THREE.ConeGeometry(0.68, 0.55, 8);
    const lTipGeo = new THREE.SphereGeometry(0.14, 6, 6);
    for (const [lx, lz] of lanternCoords) {
      const lg = new THREE.Group();
      lg.position.set(lx, 0.25, lz);
      const lb = new THREE.Mesh(lBaseGeo, mats.whiteWallPlain);
      lb.position.y = 0.28;
      const ls = new THREE.Mesh(lShaftGeo, mats.whiteWallPlain);
      ls.position.y = 2.15;
      ls.castShadow = true;
      const lc = new THREE.Mesh(lCageGeo, mats.lanternGlow);
      lc.position.y = 4.08;
      const lr = new THREE.Mesh(lRoofGeo, mats.bianmaFrieze);
      lr.position.y = 4.68;
      const lt = new THREE.Mesh(lTipGeo, mats.gildedBronze);
      lt.position.y = 5.02;
      lg.add(lb, ls, lc, lr, lt);
      g.add(lg);
    }

    // Twin Traditional Imperial Stone Stele Pavilions (`雪城功德碑亭`) flanking the Shol Forecourt
    for (const sx of [-38, 38]) {
      const pg = new THREE.Group();
      pg.position.set(sx, 0.35, 76);
      const pBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.9, 5.8), mats.plazaStone);
      pBase.position.y = 0.45;
      const stele = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.6, 0.48), mats.whiteWallPlain);
      stele.position.y = 2.65;
      const steleCap = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 0.65), mats.gildedBronze);
      steleCap.position.y = 4.55;
      for (const cx of [-2.1, 2.1]) {
        for (const cz of [-2.1, 2.1]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.4, 8), mats.darkTimber);
          col.position.set(cx, 3.05, cz);
          col.castShadow = true;
          pg.add(col);
        }
      }
      const pFrieze = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.62, 5.6), mats.paintedTimber);
      pFrieze.position.y = 5.38;
      const pRoof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.2, 4), mats.goldTile);
      pRoof.rotation.y = Math.PI * 0.25;
      pRoof.position.y = 6.75;
      pRoof.castShadow = true;
      const pFin = new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 6), mats.gildedBronze);
      pFin.position.y = 8.05;
      pg.add(pBase, stele, steleCap, pFrieze, pRoof, pFin);
      g.add(pg);
    }

    // Sculpted Marpo Ri Red Hill, Granite Boulders & Distant Snow-Capped Himalayan Ring
    g.add(buildMarpoRiRedHill(THREE, mats));
    g.add(buildRedHillBoulders(THREE, mats));
    g.add(buildSnowCappedMountainRing(THREE, mats));

    // 115+ 3-Tier Highland Tibetan Willows & Ancient Cypresses (`高原古柏与拉萨左公柳`) around foothill & plaza flanks
    const treeCoords = [];
    for (let x = -128; x <= 128; x += 14) {
      if (Math.abs(x) < 46) continue; // Keep central ceremonial square, lanterns & reflecting pool vista 100% open!
      treeCoords.push([x, 0.2, 74 + ((Math.abs(x) * 3) % 7), 0.95 + (Math.abs(x) % 4) * 0.12]);
      treeCoords.push([x, 0.2, 108 + ((Math.abs(x) * 5) % 8), 1.0 + (Math.abs(x) % 3) * 0.14]);
      treeCoords.push([x, 0.2, 146 + ((Math.abs(x) * 7) % 8), 0.92 + (Math.abs(x) % 4) * 0.12]);
    }
    // Foothill sacred cypresses around Red Hill flanks
    for (const [tx, ty, tz, s] of [
      [-104, 1.0, 26, 1.15], [-108, 1.2, 42, 1.08], [-98, 2.5, 10, 1.0],
      [104, 1.0, 26, 1.15], [108, 1.2, 42, 1.12], [98, 2.5, 10, 1.02],
      [-76, 2.0, -48, 1.18], [-32, 3.0, -54, 1.22], [28, 3.0, -52, 1.15], [78, 2.0, -46, 1.12],
    ]) {
      treeCoords.push([tx, ty, tz, s]);
    }

    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.42, 4.4, 7);
    const c1Geo = new THREE.DodecahedronGeometry(2.55, 1);
    c1Geo.scale(1.22, 0.78, 1.22);
    const c2Geo = new THREE.DodecahedronGeometry(1.90, 1);
    c2Geo.scale(1.12, 0.86, 1.12);
    const c3Geo = new THREE.DodecahedronGeometry(1.25, 1);
    c3Geo.scale(1.02, 0.96, 1.02);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.bark, treeCoords.length);
    const c1Inst = new THREE.InstancedMesh(c1Geo, mats.foliage, treeCoords.length);
    const c2Inst = new THREE.InstancedMesh(c2Geo, mats.foliage, treeCoords.length);
    const c3Inst = new THREE.InstancedMesh(c3Geo, mats.foliage, treeCoords.length);
    c1Inst.castShadow = true;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    treeCoords.forEach(([x, y, z, s], i) => {
      const yaw = i * 1.18;
      dummy.position.set(x, y + 2.1 * s, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 4.3 * s, z);
      dummy.updateMatrix();
      c1Inst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + Math.sin(yaw) * 0.42 * s, y + 5.9 * s, z + Math.cos(yaw) * 0.42 * s);
      dummy.rotation.set(0, yaw + 1.0, 0);
      dummy.updateMatrix();
      c2Inst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x - Math.cos(yaw) * 0.25 * s, y + 7.2 * s, z + Math.sin(yaw) * 0.25 * s);
      dummy.rotation.set(0, yaw + 2.1, 0);
      dummy.updateMatrix();
      c3Inst.setMatrixAt(i, dummy.matrix);

      col.setHex(0x36552f).offsetHSL(((i % 5) - 2) * 0.012, 0, ((i % 4) - 1.5) * 0.028);
      c1Inst.setColorAt(i, col);
      col.offsetHSL(0.008, 0, 0.032);
      c2Inst.setColorAt(i, col);
      col.offsetHSL(0.006, 0, 0.036);
      c3Inst.setColorAt(i, col);
    });

    for (const inst of [trunkInst, c1Inst, c2Inst, c3Inst]) {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
    }
    g.add(trunkInst, c1Inst, c2Inst, c3Inst);

    // Alpine scrub bushes clinging cleanly to Marpo Ri Red Hill granite ledges (`红山高山灌丛`)
    const scrubCoords = [
      [-76, 25], [-56, 30], [-42, 34], [-8, 36], [12, 35],
      [42, 33], [60, 29], [80, 22], [-86, 14], [86, 12],
      [-58, -32], [-18, -36], [24, -35], [64, -30],
    ];
    const scrubGeo = new THREE.DodecahedronGeometry(1.55, 0);
    scrubGeo.scale(1.35, 0.62, 1.2);
    const scrubInst = new THREE.InstancedMesh(scrubGeo, mats.foliage, scrubCoords.length);
    scrubCoords.forEach(([sx, sz], i) => {
      const sy = Math.max(0.35, sampleMarpoRiHeight(sx, sz) + 0.25);
      dummy.position.set(sx, sy, sz);
      dummy.rotation.set(0, i * 0.9, 0);
      const sc = 0.75 + (i % 4) * 0.18;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      scrubInst.setMatrixAt(i, dummy.matrix);
      col.setHex(0x4b5c34).offsetHSL(0, 0, ((i % 3) - 1) * 0.03);
      scrubInst.setColorAt(i, col);
    });
    scrubInst.instanceMatrix.needsUpdate = true;
    if (scrubInst.instanceColor) scrubInst.instanceColor.needsUpdate = true;
    scrubInst.computeBoundingSphere();
    g.add(scrubInst);
  }

  // =========================================================================
  // ZONES 1–6: HERO CENTERPIECE — POTALA PALACE (`拉萨布达拉宫`)
  // =========================================================================
  _buildZone1To6PotalaPalace() {
    const { THREE, mats } = this;
    const palace = buildPotalaPalaceArchitecture(THREE, mats, { sampleHillHeight: sampleMarpoRiHeight });
    this.rootGroup.add(palace);
    this._palace = palace;
  }

  /**
   * Builds gently rising highland juniper smoke wisps (`煨桑炉袅袅桑烟`) above the Shol Sang-burners.
   */
  _buildSangIncenseSmoke() {
    const { THREE, mats } = this;
    const coords = this._palace?.userData?.sangBurnerCoords || [];
    const puffGeo = new THREE.PlaneGeometry(3.2, 3.2);
    const smokeGroup = new THREE.Group();
    smokeGroup.name = 'juniper_sang_smoke_plumes';

    coords.forEach(([bx, by, bz], bi) => {
      for (let i = 0; i < 6; i++) {
        const puff = new THREE.Mesh(puffGeo, mats.incenseSmoke);
        const phase = (i / 6) + bi * 0.37;
        puff.userData = { bx, by, bz, phase };
        smokeGroup.add(puff);
        this._smokePuffs.push(puff);
      }
    });
    this._palace?.userData?.foothillWallGroup?.add(smokeGroup);
  }

  // =========================================================================
  // Chronological Construction Kinematics (`step` ∈ [0.0 .. 10.0])
  // =========================================================================
  setStep(stepVal) {
    const step = Math.max(0, Math.min(10, Number(stepVal) || 0));
    this._step = step;

    if (this._palace && this._palace.userData) {
      const {
        foothillWallGroup,
        zigZagStairsGroup,
        whitePalaceEastGroup,
        whitePalaceWestGroup,
        redPalaceGroup,
        goldenRoofsGroup,
      } = this._palace.userData;

      // Non-overlapping chronological construction phases matching each walkthrough stop cleanly:
      // 1. Shol Fortress Wall, Gate, Mani Wheels, Sang Kilns, Watchtowers & Stupas (`雪城宫墙与白塔`, 1.0 -> 2.8)
      animateRisingGroup(foothillWallGroup, rangeProgress(step, 1.0, 2.8), { scaleY: true });

      // 2. Monumental South Zig-Zag Stairways & Switchback Bastions (`之字形登宫石阶`, 2.9 -> 4.4)
      animateRisingGroup(zigZagStairsGroup, rangeProgress(step, 2.9, 4.4), { scaleY: false, dropOffset: 10 });

      // 3. White Palace East Wing & Deyangsha Courtyard (`白宫东翼与德阳厦`, 4.5 -> 6.0)
      animateRisingGroup(whitePalaceEastGroup, rangeProgress(step, 4.5, 6.0), { scaleY: false, dropOffset: 10 });

      // 4. White Palace West Wing & Rear Fortress (`白宫西翼与僧舍`, 6.1 -> 7.4)
      animateRisingGroup(whitePalaceWestGroup, rangeProgress(step, 6.1, 7.4), { scaleY: false, dropOffset: 10 });

      // 5. Commanding Red Palace Sacred Heart (`红宫 · 颇章玛波`, 7.5 -> 8.8)
      animateRisingGroup(redPalaceGroup, rangeProgress(step, 7.5, 8.8), { scaleY: false, dropOffset: 12 });

      // 6. Seven Dazzling Gilded Bronze Golden Roofs (`七座鎏金铜瓦金顶群`, 8.9 -> 9.8)
      animateRisingGroup(goldenRoofsGroup, rangeProgress(step, 8.9, 9.8), { scaleY: false, dropOffset: 5 });
    }

    return this._step;
  }

  getStep() {
    return this._step;
  }

  /**
   * Subtle continuous Tibetan highland atmosphere animation:
   *   - Gentle rippling wind waves along the 5-color prayer flag ribbons (`五彩经幡随风飘动`)
   *   - Meditative rotation of the 18 gilded Mani prayer wheels (`鎏金转经筒缓缓转动`)
   *   - Rising highland juniper smoke wisps from the Shol Sang-burner kilns (`煨桑炉袅袅桑烟`)
   *   - Shimmering surface drift across the Potala Square reflecting pool
   */
  update(dt = 0) {
    if (!dt) return;
    const clampedDt = Math.min(dt, 0.05);
    this._time += clampedDt;
    const t = this._time;

    if (this.mats?.reflectingPool?.normalMap) {
      this.mats.reflectingPool.normalMap.offset.x = (this.mats.reflectingPool.normalMap.offset.x + clampedDt * 0.03) % 1;
      this.mats.reflectingPool.normalMap.offset.y = (this.mats.reflectingPool.normalMap.offset.y + clampedDt * 0.018) % 1;
    }

    const flags = this._palace?.userData?.prayerFlags;
    if (flags) {
      for (let f = 0; f < flags.length; f++) {
        const mesh = flags[f];
        const pos = mesh.geometry.attributes.position;
        const base = mesh.userData.baseY;
        const ph = mesh.userData.phase || 0;
        for (let i = 0; i < pos.count; i++) {
          const isBottom = (i % 2) === 1;
          const segIdx = Math.floor(i / 2);
          if (segIdx === 0 || segIdx === pos.count / 2 - 1) continue;
          const amp = isBottom ? 0.36 : 0.14;
          const wave = Math.sin(t * 3.4 + segIdx * 0.65 + ph) * amp;
          pos.setZ(i, base[i * 3 + 2] + wave);
        }
        pos.needsUpdate = true;
      }
    }

    // Slowly spin the 18 embossed golden Mani prayer wheels in clockwise pilgrimage direction
    const wheels = this._palace?.userData?.prayerWheels;
    if (wheels) {
      for (let i = 0; i < wheels.length; i++) {
        wheels[i].rotation.y = (t * 0.72 + i * 0.45) % (Math.PI * 2);
      }
    }

    // Gently lift and billow juniper Sang-incense smoke puffs into the highland breeze
    if (this._smokePuffs.length) {
      for (let i = 0; i < this._smokePuffs.length; i++) {
        const puff = this._smokePuffs[i];
        const { bx, by, bz, phase } = puff.userData;
        const cycle = (t * 0.16 + phase) % 1;
        puff.position.set(
          bx + Math.sin(t * 0.9 + phase * 6.0) * (0.45 + cycle * 2.2) + cycle * 1.8,
          by + cycle * 11.5,
          bz + Math.cos(t * 0.7 + phase * 5.0) * (0.35 + cycle * 1.4)
        );
        const sc = 0.55 + cycle * 2.1;
        puff.scale.set(sc, sc, sc);
        puff.rotation.y = Math.sin(t * 0.4 + i) * 0.35;
      }
    }
  }
}
