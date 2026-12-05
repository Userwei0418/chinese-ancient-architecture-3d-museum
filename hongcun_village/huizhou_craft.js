/**
 * Hongcun Ancient Village (`安徽徽州 · 宏村月沼南湖与承志堂马头墙古村落 · 1403–1855`)
 * Spatial Constants, Elevation Queries & Museum-Grade Huizhou Craft Builders
 * (`五岳朝天印斗式马头墙 · 透雕砖花正脊鳌鱼吻 · 四柱三楼八字砖雕门楼 · 四水归堂走马楼 · 粉墙漏窗院墙`)
 */

export const VILLAGE_Y = 0.0;
export const WATER_Y = -0.68;
export const POND_BED_Y = -3.65;
export const SHORE_WALL_FOOT_Y = -2.35;

// Moon Pond (`月沼 · 牛胃`): authentic `北弧南弦` D-shape!
// Straight southern chord at `Z = +6.5`, semicircular arc curving NORTHWARD (`Z <= 6.5`) with radius `13.2m`!
export const MOON_CHORD_Z = 6.5;
export const MOON_RADIUS = 13.2;

// South Lake (`南湖 · 牛肚`): `X ∈ [-38.0, +38.0], Z ∈ [+19.0, +48.0]`
export const SOUTH_LAKE_X_HALF = 38.0;
export const SOUTH_LAKE_Z0 = 19.0;
export const SOUTH_LAKE_Z1 = 48.0;
export const PAINTED_BRIDGE_Z0 = 28.2;
export const PAINTED_BRIDGE_Z1 = 38.6;

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function isInsideMoonPond(x, z, margin = 0) {
  const r = MOON_RADIUS + margin;
  if (z > MOON_CHORD_Z + margin) return false;
  const dz = z - MOON_CHORD_Z;
  return x * x + dz * dz <= r * r;
}

export function paintedBridgeDeckY(z) {
  if (z < PAINTED_BRIDGE_Z0 || z > PAINTED_BRIDGE_Z1) return 0.16;
  const u = (z - PAINTED_BRIDGE_Z0) / (PAINTED_BRIDGE_Z1 - PAINTED_BRIDGE_Z0);
  return 0.16 + Math.sin(u * Math.PI) * 2.15;
}

export function hongcunTerrainHeightAt(x, z) {
  // 1. Moon Pond recessed basin (`月沼深碧池底`, deepened smoothly to `POND_BED_Y` for inverted reflections)
  if (z < MOON_CHORD_Z + 0.6) {
    const dz = Math.min(0, z - MOON_CHORD_Z);
    const dist = Math.hypot(x, dz);
    if (dist < MOON_RADIUS + 0.6) {
      const mRad = smoothstep(MOON_RADIUS + 0.45, MOON_RADIUS - 2.2, dist);
      const mChord = smoothstep(MOON_CHORD_Z + 0.45, MOON_CHORD_Z - 1.9, z);
      const shoreShelf = smoothstep(MOON_RADIUS + 0.5, MOON_RADIUS - 0.5, dist) *
        smoothstep(MOON_CHORD_Z + 0.5, MOON_CHORD_Z - 0.5, z);
      return Math.min(-1.45 * shoreShelf, POND_BED_Y * (mRad * mChord));
    }
  }

  // 2. South Lake recessed basin (`南湖湖底`, deepened smoothly to `POND_BED_Y` for `画桥满月` full-circle arch reflection)
  if (Math.abs(x) < SOUTH_LAKE_X_HALF + 0.8 && z > SOUTH_LAKE_Z0 - 0.6 && z < SOUTH_LAKE_Z1 + 0.6) {
    const mx = smoothstep(SOUTH_LAKE_X_HALF + 0.5, SOUTH_LAKE_X_HALF - 2.4, Math.abs(x));
    const mz0 = smoothstep(SOUTH_LAKE_Z0 - 0.5, SOUTH_LAKE_Z0 + 2.2, z);
    const mz1 = smoothstep(SOUTH_LAKE_Z1 + 0.5, SOUTH_LAKE_Z1 - 2.2, z);
    const shelf =
      smoothstep(SOUTH_LAKE_X_HALF + 0.6, SOUTH_LAKE_X_HALF - 0.6, Math.abs(x)) *
      smoothstep(SOUTH_LAKE_Z0 - 0.5, SOUTH_LAKE_Z0 + 0.6, z) *
      smoothstep(SOUTH_LAKE_Z1 + 0.5, SOUTH_LAKE_Z1 - 0.6, z);
    return Math.min(-1.55 * shelf, POND_BED_Y * mx * mz0 * mz1);
  }

  // 3. Northern Leigang Hill & Huangshan Foothills (`雷岗山翠峦`, `Z < -34`)
  let h = 0;
  if (z < -34) {
    const rise = smoothstep(-34, -125, z);
    const ridge =
      26.5 * Math.pow(rise, 1.30) +
      6.8 * Math.sin(x * 0.042 + 0.6) * rise +
      3.9 * Math.cos(z * 0.055 - x * 0.025) * rise;
    h += Math.max(0, ridge);
  }

  // 4. Gentle Eastern & Western Bamboo Hills (`东西翠竹缓坡`, `|X| > 48`)
  if (Math.abs(x) > 48) {
    const flank = smoothstep(48, 130, Math.abs(x));
    h += 13.8 * Math.pow(flank, 1.34) * (0.72 + 0.28 * Math.sin(z * 0.045));
  }

  // 5. Southern Golden Rapeseed Terraces (`南岸梯田油菜花海`, `Z > 53`)
  if (z > 53) {
    const southRise = smoothstep(53, 130, z);
    const stepTerrace = Math.floor(southRise * 6) * 0.48 + (southRise * 6 - Math.floor(southRise * 6)) * 0.28;
    h += stepTerrace * 1.48;
  }

  return h;
}

export function hongcunHeightAt(x, z) {
  if (Math.abs(x) <= 1.8 && z >= SOUTH_LAKE_Z0 && z <= SOUTH_LAKE_Z1) {
    if (z >= PAINTED_BRIDGE_Z0 && z <= PAINTED_BRIDGE_Z1) {
      return paintedBridgeDeckY(z);
    }
    return 0.16;
  }
  if (isInsideMoonPond(x, z, -0.2)) {
    return WATER_Y;
  }
  if (Math.abs(x) < SOUTH_LAKE_X_HALF - 0.3 && z > SOUTH_LAKE_Z0 + 0.3 && z < SOUTH_LAKE_Z1 - 0.3) {
    return WATER_Y;
  }
  return Math.max(VILLAGE_Y, hongcunTerrainHeightAt(x, z));
}

export function enableShadows(root) {
  root.traverse((obj) => {
    if (obj.isMesh && !obj.userData?.isReflection) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

// ============================================================================
// Cached Sculpted ExtrudeGeometry Ornaments (`徽派鹊尾座吻 & 屋脊鳌鱼吐水吻兽`)
// ============================================================================
const _craftGeoCache = new WeakMap();

function getCraftGeometries(THREE) {
  let cached = _craftGeoCache.get(THREE);
  if (cached) return cached;

  // 1. S-Curved Huizhou `鹊尾` (Magpie-Tail / `座吻`) Finial (`YZ` plane extruded along `X`, facing `+Z`)
  const qwShape = new THREE.Shape();
  qwShape.moveTo(-0.12, 0.0);
  qwShape.lineTo(0.14, 0.0);
  qwShape.quadraticCurveTo(0.24, 0.06, 0.28, 0.22);
  qwShape.quadraticCurveTo(0.32, 0.42, 0.20, 0.52);
  qwShape.quadraticCurveTo(0.11, 0.45, 0.13, 0.31);
  qwShape.quadraticCurveTo(0.14, 0.18, 0.03, 0.15);
  qwShape.quadraticCurveTo(-0.08, 0.16, -0.12, 0.08);
  qwShape.closePath();

  const queweiGeo = new THREE.ExtrudeGeometry(qwShape, {
    steps: 1,
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  queweiGeo.translate(0, 0, -0.045);
  // Rotate so shape `(x -> +Z, y -> +Y, extrude Z -> X)`:
  queweiGeo.rotateY(-Math.PI * 0.5);
  queweiGeo.computeVertexNormals();
  queweiGeo.computeBoundingSphere();

  // 2. Sculpted Huizhou `鳌鱼吐水吻兽` (Carp-Dragon Roof Ridge Finial, `XY` plane extruded along `Z`, facing `+X` outward, tail curving `-X` inward & upward)
  const ayShape = new THREE.Shape();
  ayShape.moveTo(-0.18, 0.0);
  ayShape.lineTo(0.20, 0.0);
  // Upturned dragon snout & open mouth facing outward (`+X`)
  ayShape.quadraticCurveTo(0.28, 0.12, 0.22, 0.26);
  ayShape.quadraticCurveTo(0.14, 0.24, 0.10, 0.20);
  // Arched scaly carp back sweeping upward into bifurcated S-tail (`鳌鱼翘尾`)
  ayShape.bezierCurveTo(0.06, 0.36, -0.04, 0.56, -0.16, 0.68);
  ayShape.quadraticCurveTo(-0.24, 0.72, -0.26, 0.62);
  ayShape.quadraticCurveTo(-0.18, 0.50, -0.14, 0.36);
  ayShape.quadraticCurveTo(-0.22, 0.24, -0.18, 0.0);
  ayShape.closePath();

  const aoyuGeo = new THREE.ExtrudeGeometry(ayShape, {
    steps: 1,
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  aoyuGeo.translate(0, 0, -0.065);
  aoyuGeo.computeVertexNormals();
  aoyuGeo.computeBoundingSphere();

  cached = { queweiGeo, aoyuGeo };
  _craftGeoCache.set(THREE, cached);
  return cached;
}

/**
 * Continuous Water-Tight Curved Stone Slab Ribbon (zero internal seams & zero coplanar Z-fighting!)
 */
export function createCurvedStoneRibbon(THREE, stations, thickness, material, uvScale = 0.36) {
  const positions = [];
  const uvs = [];

  const pushQuad = (p0, p1, p2, p3, outX, outY, outZ, u0, v0, u1, v1) => {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    const cx = ay * bz - az * by;
    const cy = az * bx - ax * bz;
    const cz = ax * by - ay * bx;
    if (cx * outX + cy * outY + cz * outZ >= 0) {
      positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    } else {
      positions.push(...p0, ...p2, ...p1, ...p0, ...p3, ...p2);
      uvs.push(u0, v0, u1, v1, u1, v0, u0, v0, u0, v1, u1, v1);
    }
  };

  let arcDist = 0;
  for (let i = 0; i < stations.length - 1; i++) {
    const sA = stations[i];
    const sB = stations[i + 1];
    const mxA = (sA.lx + sA.rx) * 0.5, mzA = (sA.lz + sA.rz) * 0.5;
    const mxB = (sB.lx + sB.rx) * 0.5, mzB = (sB.lz + sB.rz) * 0.5;
    const stepLen = Math.hypot(mxB - mxA, sB.y - sA.y, mzB - mzA);
    const uA = arcDist * uvScale;
    const uB = (arcDist + stepLen) * uvScale;
    arcDist += stepLen;
    const wV = Math.hypot(sA.rx - sA.lx, sA.rz - sA.lz) * uvScale;
    const hV = thickness * uvScale;

    const tLA = [sA.lx, sA.y, sA.lz];
    const tRA = [sA.rx, sA.y, sA.rz];
    const tLB = [sB.lx, sB.y, sB.lz];
    const tRB = [sB.rx, sB.y, sB.rz];
    const bLA = [sA.lx, sA.y - thickness, sA.lz];
    const bRA = [sA.rx, sA.y - thickness, sA.rz];
    const bLB = [sB.lx, sB.y - thickness, sB.lz];
    const bRB = [sB.rx, sB.y - thickness, sB.rz];

    pushQuad(tLA, tRA, tRB, tLB, 0, 1, 0, uA, 0, uB, wV);
    pushQuad(bLA, bLB, bRB, bRA, 0, -1, 0, uA, 0, uB, wV);
    pushQuad(bLA, tLA, tLB, bLB, sA.lx - mxA, 0, sA.lz - mzA, uA, 0, uB, hV);
    pushQuad(bRA, bRB, tRB, tRA, sA.rx - mxA, 0, sA.rz - mzA, uA, 0, uB, hV);

    if (i === 0) {
      pushQuad(bLA, bRA, tRA, tLA, mxA - mxB, 0, mzA - mzB, 0, 0, wV, hV);
    }
    if (i === stations.length - 2) {
      pushQuad(bLB, tLB, tRB, bRB, mxB - mxA, 0, mzB - mzA, 0, 0, wV, hV);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Carved 10-Part Spiral Huizhou Bluestone Drum-Stone (`徽式须弥座螺蛳抱鼓石 · 卧狮簪缨`)
 */
export function createHuizhouDrumStone(THREE, materials, { scale = 1.0, alongZ = true } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.68), materials.ashlarStoneWall || materials.bluestoneBase);
  base.position.y = 0.08;
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.58), materials.carvedHuizhouBrick);
  waist.position.y = 0.225;
  const topPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.08, 0.64), materials.carvedStone);
  topPlinth.position.y = 0.33;

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.22, 20), materials.carvedStone);
  drum.rotation.z = Math.PI * 0.5;
  drum.position.set(0, 0.59, 0.09);
  const spiralRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.245, 16), materials.bluestoneTrim);
  spiralRing.rotation.z = Math.PI * 0.5;
  spiralRing.position.set(0, 0.59, 0.09);
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.27, 12), materials.carvedStone);
  boss.rotation.z = Math.PI * 0.5;
  boss.position.set(0, 0.59, 0.09);

  const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.62, 0.21), materials.bluestoneTrim);
  backPost.position.set(0, 0.66, -0.18);
  const lionBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.10, 5, 8), materials.carvedStone);
  lionBody.rotation.x = 0.55;
  lionBody.position.set(0, 1.01, -0.16);
  const lionHead = new THREE.Mesh(new THREE.SphereGeometry(0.076, 8, 8), materials.carvedStone);
  lionHead.position.set(0, 1.07, -0.10);

  g.add(base, waist, topPlinth, drum, spiralRing, boss, backPost, lionBody, lionHead);
  if (!alongZ) g.rotation.y = Math.PI * 0.5;
  g.scale.setScalar(scale);
  return g;
}

/**
 * Museum-Grade Stepped Huizhou Horse-Head Fire-Wall (`徽派五岳朝天印斗式马头墙 · 墨线刷边 · 叠涩印斗 · 鹊尾座吻`)
 * Spans along local Z (`z ∈ [-halfDepth, +halfDepth]`), thickness `wallThick` centered at `x = 0`.
 * Marked `userData.isRoofOrnament = true` because fire-stop gable parapets intentionally rise above adjacent roofs!
 */
export function createMatouqiangGableWall(
  THREE,
  materials,
  {
    halfDepth = 4.6,
    eaveY = 5.2,
    ridgeY = 7.4,
    tiers = 3, // 3 (`三叠`), 4 (`四叠`), or 5 (`五叠`) steps per slope!
    wallThick = 0.28,
    dadoH = 0.68,
    asymBack = false,
  } = {}
) {
  const g = new THREE.Group();
  g.userData.isRoofOrnament = true;
  const { queweiGeo } = getCraftGeometries(THREE);

  // 1. Coursed Yixian Bluestone Dado Plinth (`青石错缝勒脚`) + Moulded Top Bead (`压栏石`)
  const dado = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick + 0.05, dadoH, halfDepth * 2 + 0.08),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  dado.position.y = dadoH * 0.5;
  const dadoBead = new THREE.Mesh(
    new THREE.BoxGeometry(wallThick + 0.08, 0.07, halfDepth * 2 + 0.12),
    materials.bluestoneTrim
  );
  dadoBead.position.y = dadoH + 0.035;
  g.add(dado, dadoBead);

  // 2. Stepped Whitewashed Wall Segments + Black-Ink Border + Projecting `印斗` Corbels + `鹊尾` Finials
  const totalSegs = asymBack ? tiers + 1 : tiers * 2 - 1;
  const segLenZ = (halfDepth * 2) / totalSegs;
  const dadoTop = dadoH + 0.07;

  for (let i = 0; i < totalSegs; i++) {
    const zCenter = -halfDepth + (i + 0.5) * segLenZ;
    let tierLevel;
    if (asymBack) {
      tierLevel = Math.min(tiers - 1, i);
    } else {
      const distFromCenter = Math.abs(i - (tiers - 1));
      tierLevel = tiers - 1 - distFromCenter;
    }
    const u = tiers <= 1 ? 1 : tierLevel / (tiers - 1);
    const stepTopY = eaveY + 0.44 + u * (ridgeY - eaveY + 0.62);
    const inkH = 0.14;
    const whiteH = Math.max(0.35, stepTopY - dadoTop - inkH);

    // Snow-white lime plaster body (inset 3mm on Z per segment so adjacent vertical faces never Z-fight)
    const whiteWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick, whiteH, segLenZ - 0.006),
      materials.huizhouWhiteWall
    );
    whiteWall.position.set(0, dadoTop + whiteH * 0.5, zCenter);

    // Signature Huizhou black-ink painted upper border (`徽派马头墙乌烟墨线刷边`)
    const inkBand = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.012, inkH, segLenZ - 0.004),
      materials.inkWashTrim || materials.darkTileRidge
    );
    inkBand.position.set(0, stepTopY - inkH * 0.5, zCenter);

    // Carved grey-brick molding frieze (`博风砖线`)
    const frieze = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.08, 0.10, segLenZ + 0.10),
      materials.carvedHuizhouBrick
    );
    frieze.position.set(0, stepTopY + 0.05, zCenter);

    // Double-layered overhanging `小青瓦` stepped coping (`披水瓦檐 + 压脊筒瓦`)
    const capLower = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.28, 0.08, segLenZ + 0.22),
      materials.greyClayTile
    );
    capLower.position.set(0, stepTopY + 0.135, zCenter);
    const capRidge = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.14, 0.085, segLenZ + 0.24),
      materials.darkTileRidge
    );
    capRidge.position.set(0, stepTopY + 0.21, zCenter);
    g.add(whiteWall, inkBand, frieze, capLower, capRidge);

    // Authentic Projecting Corbelled `马头` Head + Square Carved `印斗` Seal-Block + S-Curved `鹊尾` Finial!
    const addMatouStepHead = (fz, dirZ) => {
      const head = new THREE.Group();
      head.position.set(0, stepTopY, fz);

      // 2-tier corbelled brick `叠涩挑头` supporting the overhanging step nose
      const corbel1 = new THREE.Mesh(
        new THREE.BoxGeometry(wallThick + 0.04, 0.12, 0.18),
        materials.inkWashTrim || materials.darkTileRidge
      );
      corbel1.position.set(0, -0.18, dirZ * 0.07);
      const corbel2 = new THREE.Mesh(
        new THREE.BoxGeometry(wallThick + 0.08, 0.12, 0.26),
        materials.bluestoneTrim
      );
      corbel2.position.set(0, -0.06, dirZ * 0.11);

      // Square carved `印斗` seal-block (`徽州坐印斗`)
      const yindou = new THREE.Mesh(
        new THREE.BoxGeometry(wallThick + 0.12, 0.16, 0.18),
        materials.carvedHuizhouBrick
      );
      yindou.position.set(0, 0.08, dirZ * 0.14);

      // S-curved sculpted `鹊尾 / 鳌鱼座吻` finial
      const qw = new THREE.Mesh(queweiGeo, materials.darkTileRidge);
      qw.position.set(0, 0.22, dirZ * 0.10);
      if (dirZ < 0) qw.scale.z = -1;

      head.add(corbel1, corbel2, yindou, qw);
      g.add(head);
    };

    if (asymBack) {
      addMatouStepHead(zCenter - segLenZ * 0.5, -1);
      if (i === totalSegs - 1) addMatouStepHead(zCenter + segLenZ * 0.5, 1);
    } else {
      if (i <= tiers - 1) addMatouStepHead(zCenter - segLenZ * 0.5, -1);
      if (i >= tiers - 1) addMatouStepHead(zCenter + segLenZ * 0.5, 1);
    }
  }

  return g;
}

/**
 * Museum-Grade Huizhou Curved Small-Grey-Tile Gable Roof (`徽派硬山举折小青瓦屋顶 · 透雕砖花正脊 · 猫头滴水 · 鳌鱼吐水吻`)
 */
export function createHuizhouPitchedRoof(
  THREE,
  materials,
  {
    halfSpanX = 4.2,
    halfSpanZ = 4.8,
    yEave = 5.1,
    riseY = 2.0,
    singleSlopeDirZ = 0,
    withAoyu = true,
  } = {}
) {
  const g = new THREE.Group();
  const { aoyuGeo } = getCraftGeometries(THREE);
  const colsX = 10;
  const rowsZ = 14;

  const buildSlopeMesh = (zStart, zEnd, yStart, yEnd) => {
    const positions = [];
    const uvs = [];
    for (let ix = 0; ix < colsX; ix++) {
      const x0 = -halfSpanX + ((halfSpanX * 2) * ix) / colsX;
      const x1 = -halfSpanX + ((halfSpanX * 2) * (ix + 1)) / colsX;
      for (let iz = 0; iz < rowsZ; iz++) {
        const v0 = iz / rowsZ;
        const v1 = (iz + 1) / rowsZ;
        const z0 = zStart + (zEnd - zStart) * v0;
        const z1 = zStart + (zEnd - zStart) * v1;
        // Authentic Huizhou `举折` concave sag curve (`pow(v, 1.26)`)
        const y0 = yStart + (yEnd - yStart) * Math.pow(v0, 1.26);
        const y1 = yStart + (yEnd - yStart) * Math.pow(v1, 1.26);

        const p00 = [x0, y0, z0];
        const p10 = [x1, y0, z0];
        const p11 = [x1, y1, z1];
        const p01 = [x0, y1, z1];
        if (zEnd < zStart) {
          positions.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
          const u0 = (x0 + halfSpanX) * 0.44;
          const u1 = (x1 + halfSpanX) * 0.44;
          const tv0 = v0 * Math.abs(zEnd - zStart) * 0.46;
          const tv1 = v1 * Math.abs(zEnd - zStart) * 0.46;
          uvs.push(u0, tv0, u1, tv0, u1, tv1, u0, tv0, u1, tv1, u0, tv1);
        } else {
          positions.push(...p00, ...p11, ...p10, ...p00, ...p01, ...p11);
          const u0 = (x0 + halfSpanX) * 0.44;
          const u1 = (x1 + halfSpanX) * 0.44;
          const tv0 = v0 * Math.abs(zEnd - zStart) * 0.46;
          const tv1 = v1 * Math.abs(zEnd - zStart) * 0.46;
          uvs.push(u0, tv0, u1, tv1, u1, tv0, u0, tv0, u0, tv1, u1, tv1);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, materials.greyClayTile);
    m.userData.isRoof = true;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  if (singleSlopeDirZ !== 0) {
    const zLow = singleSlopeDirZ > 0 ? halfSpanZ : -halfSpanZ;
    const zHigh = -zLow;
    g.add(buildSlopeMesh(zLow, zHigh, yEave, yEave + riseY));
    const eaveLip = new THREE.Mesh(
      new THREE.BoxGeometry(halfSpanX * 2, 0.09, 0.14),
      materials.darkTileRidge
    );
    eaveLip.position.set(0, yEave - 0.02, zLow);
    eaveLip.userData.isRoofOrnament = true;
    g.add(eaveLip);
  } else {
    g.add(buildSlopeMesh(halfSpanZ, 0, yEave, yEave + riseY));
    g.add(buildSlopeMesh(-halfSpanZ, 0, yEave, yEave + riseY));

    // Multi-layered Openwork Huizhou Brick-Carved Main Ridge (`透雕砖花正脊 · 压脊筒瓦`)
    const rY = yEave + riseY;
    const spanW = halfSpanX * 2;
    const ridgeFoot = new THREE.Mesh(
      new THREE.BoxGeometry(spanW, 0.09, 0.28),
      materials.darkTileRidge
    );
    ridgeFoot.position.set(0, rY + 0.02, 0);
    ridgeFoot.userData.isRoofOrnament = true;

    const ridgeFrieze = new THREE.Mesh(
      new THREE.BoxGeometry(spanW - 0.08, 0.18, 0.20),
      materials.carvedHuizhouBrick
    );
    ridgeFrieze.position.set(0, rY + 0.15, 0);
    ridgeFrieze.userData.isRoofOrnament = true;

    const ridgeBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, spanW + 0.08, 10),
      materials.darkTileRidge
    );
    ridgeBarrel.rotation.z = Math.PI * 0.5;
    ridgeBarrel.position.set(0, rY + 0.29, 0);
    ridgeBarrel.userData.isRoofOrnament = true;
    g.add(ridgeFoot, ridgeFrieze, ridgeBarrel);

    // Rhythmic pierced brick mullions (`脊花砖墩`) along the main ridge + central lotus finial (`脊刹宝瓶`)
    const pierCount = Math.max(3, Math.floor(spanW / 1.35));
    for (let p = 0; p <= pierCount; p++) {
      const px = -halfSpanX + 0.35 + ((spanW - 0.70) * p) / pierCount;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.20, 0.25), materials.bluestoneTrim);
      pier.position.set(px, rY + 0.15, 0);
      pier.userData.isRoofOrnament = true;
      g.add(pier);
    }
    if (spanW >= 5.5) {
      const centerVase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.28, 8), materials.carvedStone);
      centerVase.position.set(0, rY + 0.48, 0);
      centerVase.userData.isRoofOrnament = true;
      g.add(centerVase);
    }

    // Front & Rear Eave Fascia (`连檐`), Scalloped `猫头瓦当` Drip-Beads & Exposed Cedar `飞椽` Rafters!
    for (const sz of [-halfSpanZ, halfSpanZ]) {
      const drip = new THREE.Mesh(
        new THREE.BoxGeometry(spanW, 0.085, 0.15),
        materials.darkTileRidge
      );
      drip.position.set(0, yEave - 0.015, sz);
      drip.userData.isRoofOrnament = true;

      const fascia = new THREE.Mesh(
        new THREE.BoxGeometry(spanW - 0.04, 0.07, 0.08),
        materials.darkTimber
      );
      fascia.position.set(0, yEave - 0.07, sz - Math.sign(sz) * 0.05);
      fascia.userData.isRoofOrnament = true;
      g.add(drip, fascia);

      const rafterCount = Math.max(5, Math.floor(spanW / 0.38));
      for (let r = 0; r <= rafterCount; r++) {
        const rx = -halfSpanX + 0.12 + ((spanW - 0.24) * r) / rafterCount;
        // Cedar flying rafter (`飞椽`)
        const raf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.44), materials.warmCedar);
        raf.position.set(rx, yEave - 0.065, sz - Math.sign(sz) * 0.18);
        raf.userData.isRoofOrnament = true;
        // Round `猫头瓦当` barrel-tile cap at eave lip
        const wadang = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.14, 7), materials.darkTileRidge);
        wadang.rotation.x = Math.PI * 0.5;
        wadang.position.set(rx, yEave + 0.035, sz - Math.sign(sz) * 0.02);
        wadang.userData.isRoofOrnament = true;
        g.add(raf, wadang);
      }
    }

    // Sculpted `ExtrudeGeometry` `鳌鱼吐水吻兽` at both ridge ends!
    if (withAoyu) {
      for (const sx of [-1, 1]) {
        const aoyu = new THREE.Mesh(aoyuGeo, materials.darkTileRidge);
        aoyu.userData.isRoofOrnament = true;
        aoyu.scale.set(sx, 0.92, 1.0);
        aoyu.position.set(sx * (halfSpanX - 0.22), rY + 0.26, 0);
        g.add(aoyu);
      }
    }
  }

  return g;
}

/**
 * Authentic `四水归堂` Four-Sided Inward-Sloping Skywell Roof (`徽派四水归堂天井内坡屋面 · 滴水瓦当 · 雕花挂落`)
 */
export function createSishuiGuitangSkywellRoof(
  THREE,
  materials,
  { outerHX = 7.6, outerHZ = 5.4, innerHX = 2.6, innerHZ = 1.6, yOuter = 6.9, yInner = 5.25 } = {}
) {
  const g = new THREE.Group();

  const positions = [];
  const uvs = [];
  const pushSlopeQuad = (p0, p1, p2, p3, spanU, spanV) => {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
    const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    const cy = az * bx - ax * bz;
    if (cy >= 0) {
      positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
      uvs.push(0, 0, spanU, 0, spanU * 0.72, spanV, 0, 0, spanU * 0.72, spanV, spanU * 0.28, spanV);
    } else {
      positions.push(...p0, ...p2, ...p1, ...p0, ...p3, ...p2);
      uvs.push(0, 0, spanU * 0.72, spanV, spanU, 0, 0, 0, spanU * 0.28, spanV, spanU * 0.72, spanV);
    }
  };

  pushSlopeQuad([-outerHX, yOuter, -outerHZ], [outerHX, yOuter, -outerHZ], [innerHX, yInner, -innerHZ], [-innerHX, yInner, -innerHZ], outerHX * 0.85, (outerHZ - innerHZ) * 0.52);
  pushSlopeQuad([outerHX, yOuter, outerHZ], [-outerHX, yOuter, outerHZ], [-innerHX, yInner, innerHZ], [innerHX, yInner, innerHZ], outerHX * 0.85, (outerHZ - innerHZ) * 0.52);
  pushSlopeQuad([-outerHX, yOuter, outerHZ], [-outerHX, yOuter, -outerHZ], [-innerHX, yInner, -innerHZ], [-innerHX, yInner, innerHZ], outerHZ * 0.85, (outerHX - innerHX) * 0.52);
  pushSlopeQuad([outerHX, yOuter, -outerHZ], [outerHX, yOuter, outerHZ], [innerHX, yInner, innerHZ], [innerHX, yInner, -innerHZ], outerHZ * 0.85, (outerHX - innerHX) * 0.52);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const roofMesh = new THREE.Mesh(geo, materials.greyClayTile);
  roofMesh.userData.isRoof = true;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // Outer Perimeter Ridge Crest (`外圈压脊`)
  for (const sz of [-outerHZ, outerHZ]) {
    const oRidgeZ = new THREE.Mesh(new THREE.BoxGeometry(outerHX * 2 + 0.12, 0.14, 0.18), materials.darkTileRidge);
    oRidgeZ.position.set(0, yOuter + 0.05, sz);
    oRidgeZ.userData.isRoofOrnament = true;
    g.add(oRidgeZ);
  }
  for (const sx of [-outerHX, outerHX]) {
    const oRidgeX = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, outerHZ * 2), materials.darkTileRidge);
    oRidgeX.position.set(sx, yOuter + 0.05, 0);
    oRidgeX.userData.isRoofOrnament = true;
    g.add(oRidgeX);
  }

  // Inner Skywell 4-Sided Drip Eaves + Exposed Rafters + Carved Gilded `挂落` Valance!
  for (const sz of [-innerHZ, innerHZ]) {
    const trimZ = new THREE.Mesh(new THREE.BoxGeometry(innerHX * 2 + 0.18, 0.09, 0.14), materials.darkTileRidge);
    trimZ.position.set(0, yInner - 0.02, sz);
    trimZ.userData.isRoofOrnament = true;
    const beamZ = new THREE.Mesh(new THREE.BoxGeometry(innerHX * 2 + 0.08, 0.14, 0.14), materials.darkTimber);
    beamZ.position.set(0, yInner - 0.12, sz);
    beamZ.userData.isRoofOrnament = true;
    const valZ = new THREE.Mesh(new THREE.BoxGeometry(innerHX * 2, 0.22, 0.07), materials.gildedWoodcarving);
    valZ.position.set(0, yInner - 0.28, sz);
    valZ.userData.isRoofOrnament = true;
    g.add(trimZ, beamZ, valZ);
  }
  for (const sx of [-innerHX, innerHX]) {
    const trimX = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, innerHZ * 2 - 0.12), materials.darkTileRidge);
    trimX.position.set(sx, yInner - 0.02, 0);
    trimX.userData.isRoofOrnament = true;
    const beamX = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, innerHZ * 2 - 0.12), materials.darkTimber);
    beamX.position.set(sx, yInner - 0.12, 0);
    beamX.userData.isRoofOrnament = true;
    const valX = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, innerHZ * 2 - 0.12), materials.gildedWoodcarving);
    valX.position.set(sx, yInner - 0.28, 0);
    valX.userData.isRoofOrnament = true;
    g.add(trimX, beamX, valX);
  }

  // Diagonal Valley Hip Strips (`四水归堂阴沟斜脊`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pOut = new THREE.Vector3(sx * outerHX, yOuter + 0.03, sz * outerHZ);
      const pIn = new THREE.Vector3(sx * innerHX, yInner + 0.03, sz * innerHZ);
      const curve = new THREE.LineCurve3(pOut, pIn);
      const valley = new THREE.Mesh(new THREE.TubeGeometry(curve, 4, 0.065, 6, false), materials.darkTileRidge);
      valley.userData.isRoofOrnament = true;
      g.add(valley);
    }
  }

  return g;
}

/**
 * Skywell Bluestone Cistern, Cast-Bronze `太平铜缸` Fire-Vats & Potted Huizhou Bonsai (`天井回水石池 · 太平铜缸 · 徽派盆景`)
 */
export function createSkywellCisternAndVats(THREE, materials, { innerHX = 2.4, innerHZ = 1.4, floorY = 0.22 } = {}) {
  const g = new THREE.Group();

  // Carved Bluestone Skywell Curb + Corner Lotus Posts (`白石天井回水石栏`)
  for (const sz of [-innerHZ, innerHZ]) {
    const curbZ = new THREE.Mesh(new THREE.BoxGeometry(innerHX * 2 + 0.26, 0.26, 0.20), materials.carvedStone);
    curbZ.position.set(0, floorY + 0.13, sz);
    g.add(curbZ);
  }
  for (const sx of [-innerHX, innerHX]) {
    const curbX = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.26, innerHZ * 2 - 0.18), materials.carvedStone);
    curbX.position.set(sx, floorY + 0.13, 0);
    g.add(curbX);
  }
  for (const sx of [-innerHX, innerHX]) {
    for (const sz of [-innerHZ, innerHZ]) {
      const cPost = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.36, 0.25), materials.bluestoneTrim);
      cPost.position.set(sx, floorY + 0.18, sz);
      g.add(cPost);
    }
  }
  const waterSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(innerHX * 2 - 0.20, innerHZ * 2 - 0.20),
    materials.hongcunWater
  );
  waterSheet.rotation.x = -Math.PI * 0.5;
  waterSheet.position.set(0, floorY + 0.10, 0);
  g.add(waterSheet);

  // Twin Cast-Bronze `太平水缸` Vats (`蓄水防火聚财铜缸`)
  for (const sx of [-innerHX - 0.56, innerHX + 0.56]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.18, 12), materials.bluestoneTrim);
    ped.position.set(sx, floorY + 0.09, 0);
    const vatPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.22, 0.02),
      new THREE.Vector2(0.37, 0.34),
      new THREE.Vector2(0.33, 0.55),
      new THREE.Vector2(0.39, 0.63),
    ];
    const vat = new THREE.Mesh(new THREE.LatheGeometry(vatPts, 16), materials.ancientBronze);
    vat.position.set(sx, floorY + 0.18, 0);
    for (const rz of [-0.34, 0.34]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 10), materials.gildedBronze);
      ring.position.set(sx, floorY + 0.54, rz);
      g.add(ring);
    }
    g.add(ped, vat);
  }

  // Tiny auspicious red goldfish (`天井石池蓄水养鱼`) gliding inside the skywell cistern
  for (const [fx, fz, fRot] of [
    [-0.55, -0.25, 0.4],
    [0.48, 0.28, -2.1],
    [-0.12, 0.34, 1.2],
  ]) {
    if (Math.abs(fx) < innerHX - 0.25 && Math.abs(fz) < innerHZ - 0.22) {
      const fish = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.09, 4, 6), materials.koiRed);
      fish.rotation.x = Math.PI * 0.5;
      fish.rotation.z = fRot;
      fish.position.set(fx, floorY + 0.06, fz);
      g.add(fish);
    }
  }

  // Sculpted Huizhou Cliff-Pine & Miniature Rock Bonsai (`徽派苍松怪石盆景`) on carved bluestone stand
  const bx = innerHX - 0.45;
  const bz = -innerHZ - 0.44;
  const bonsaiStand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.40, 0.42), materials.carvedStone);
  bonsaiStand.position.set(bx, floorY + 0.20, bz);
  const standWaist = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.32), materials.bluestoneTrim);
  standWaist.position.set(bx, floorY + 0.20, bz);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.20, 0.15, 8), materials.darkTileRidge);
  pot.position.set(bx, floorY + 0.475, bz);
  const miniRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), materials.taihuStone || materials.carvedStone);
  miniRock.scale.set(0.8, 1.5, 0.8);
  miniRock.position.set(bx - 0.08, floorY + 0.60, bz + 0.03);

  const bCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(bx + 0.02, floorY + 0.53, bz),
    new THREE.Vector3(bx - 0.06, floorY + 0.72, bz - 0.02),
    new THREE.Vector3(bx + 0.16, floorY + 0.86, bz + 0.02),
    new THREE.Vector3(bx + 0.28, floorY + 0.82, bz + 0.04),
  ]);
  const bStem = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.026, 6, false), materials.treeBark);
  g.add(bonsaiStand, standWaist, pot, miniRock, bStem);

  for (const [px, py, pz, pr] of [
    [bx + 0.24, floorY + 0.85, bz + 0.04, 0.24],
    [bx - 0.04, floorY + 0.94, bz - 0.02, 0.19],
  ]) {
    const padCore = new THREE.Mesh(new THREE.CylinderGeometry(pr * 0.85, pr, 0.055, 9), materials.pineCanopy);
    padCore.position.set(px, py, pz);
    g.add(padCore);
    if (materials.pineNeedleSpray) {
      const fan = new THREE.Mesh(new THREE.PlaneGeometry(pr * 2.2, pr * 1.3), materials.pineNeedleSpray);
      fan.position.set(px, py + 0.04, pz);
      fan.rotation.x = -0.55;
      g.add(fan);
    }
  }

  return g;
}

/**
 * 32-Part Sculptural Huizhou Brick-Carved Ceremonial Gatehouse (`徽州四柱三楼八字字牌精雕青砖门楼`)
 * Faces `+Z` (South) by default; `userData.isRoofOrnament = true`.
 */
export function createHuizhouBrickCarvedGatehouse(
  THREE,
  materials,
  { width = 4.6, plaqueMat = null, threeBay = true } = {}
) {
  const g = new THREE.Group();
  g.userData.isRoofOrnament = true;
  const { aoyuGeo } = getCraftGeometries(THREE);

  const halfW = width * 0.5;
  const doorW = 1.66;
  const doorH = 2.58;

  // 1. Dark Shadowed Entrance Foyer Recess (`门厅深影`, prevents hollow backside gap while looking open)
  const foyerBack = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.4, doorH + 0.2, 0.08), materials.darkTimber);
  foyerBack.position.set(0, (doorH + 0.2) * 0.5, -0.58);
  g.add(foyerBack);

  // 2. Splayed `八字` Brick Side-Wing Walls (`八字迎宾砖墙`)
  if (threeBay) {
    for (const sx of [-1, 1]) {
      const wingW = Math.max(0.75, halfW - doorW * 0.5 - 0.22);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, 3.65, 0.26), materials.carvedHuizhouBrick);
      wing.position.set(sx * (doorW * 0.5 + 0.16 + wingW * 0.46), 1.825, 0.12);
      wing.rotation.y = -sx * 0.18;
      g.add(wing);
    }
  }

  // 3. Carved Yixian Bluestone Jambs, High Threshold (`高门槛`), Lintel & 4 Hexagonal `门簪` (`户对`)!
  for (const sx of [-doorW * 0.5 - 0.13, doorW * 0.5 + 0.13]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.26, doorH, 0.38), materials.bluestoneTrim);
    jamb.position.set(sx, doorH * 0.5, 0.02);
    const drum = createHuizhouDrumStone(THREE, materials, { scale: 0.90, alongZ: true });
    drum.position.set(sx, 0, 0.44);
    g.add(jamb, drum);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.62, 0.28, 0.42), materials.bluestoneTrim);
  lintel.position.set(0, doorH + 0.14, 0.04);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.30, 0.22, 0.34), materials.ashlarStoneWall || materials.bluestoneBase);
  sill.position.set(0, 0.11, 0.02);
  g.add(lintel, sill);

  // 4 Projecting Hexagonal Carved `门簪` (`户对`, denoting scholarly/official clan prestige!)
  const menzanCount = threeBay ? 4 : 2;
  for (let m = 0; m < menzanCount; m++) {
    const u = menzanCount === 2 ? (m === 0 ? -0.45 : 0.45) : -0.66 + (m / 3) * 1.32;
    const mz = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 6), materials.carvedStone);
    mz.rotation.x = Math.PI * 0.5;
    mz.position.set(u, doorH + 0.14, 0.29);
    const floret = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.21, 8), materials.gildedWoodcarving);
    floret.rotation.x = Math.PI * 0.5;
    floret.position.set(u, doorH + 0.14, 0.295);
    g.add(mz, floret);
  }

  // 4. Double Dark-Lacquer Doors Ajar (`半启黑漆双扇大门 + 铜泡钉 + 铺首衔环`)
  for (const sx of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.48, doorH - 0.22, 0.085), materials.darkTimber);
    leaf.position.set(sx * (doorW * 0.38), 0.22 + (doorH - 0.22) * 0.5, -0.18);
    leaf.rotation.y = sx * 0.56;

    const knockerPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 8), materials.gildedBronze);
    knockerPlate.rotation.x = Math.PI * 0.5;
    knockerPlate.position.set(sx * -0.18, 0.08, 0.05);
    const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 6, 12), materials.gildedBronze);
    knocker.position.set(sx * -0.18, 0.02, 0.065);
    leaf.add(knockerPlate, knocker);
    g.add(leaf);
  }

  // 5. Three-Register Deep-Relief Carved Brick Entablature (`三层立体透雕字牌楼`)
  const entabW = threeBay ? width : width * 0.82;
  const friezeLow = new THREE.Mesh(new THREE.BoxGeometry(entabW * 0.92, 0.44, 0.46), materials.carvedHuizhouBrick);
  friezeLow.position.set(0, 3.06, 0.15);

  // Projecting 3D sculpted brick relief medallions (`立体圆雕狮球花板`)
  for (const rx of [-0.68, 0.0, 0.68]) {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), materials.carvedStone);
    boss.scale.set(1.15, 0.95, 0.55);
    boss.position.set(rx, 3.06, 0.40);
    g.add(boss);
  }

  // Recessed Plaque Frame + Inscribed Plaque + Flanking Carved Pilasters
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.86, 0.46), materials.carvedHuizhouBrick);
  plaqueFrame.position.set(0, 3.74, 0.17);
  const plaqueBacking = new THREE.Mesh(
    new THREE.BoxGeometry(2.02, 0.68, 0.50),
    plaqueMat || materials.carvedHuizhouBrick
  );
  plaqueBacking.position.set(0, 3.74, 0.19);

  const friezeTop = new THREE.Mesh(new THREE.BoxGeometry(entabW + 0.22, 0.34, 0.56), materials.carvedHuizhouBrick);
  friezeTop.position.set(0, 4.32, 0.24);
  g.add(friezeLow, plaqueFrame, plaqueBacking, friezeTop);

  // Two Tiers of Miniature Brick `如意斗拱` Brackets & Projecting `墀头` Lion-Scroll Corbels!
  const brkCount = threeBay ? 7 : 5;
  for (let b = 0; b < brkCount; b++) {
    const u = b / (brkCount - 1) - 0.5;
    const bx = u * (entabW * 0.78);
    const dou = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.24), materials.bluestoneTrim);
    dou.position.set(bx, 4.50, 0.36);
    const gong = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.32), materials.carvedStone);
    gong.position.set(bx, 4.61, 0.42);
    g.add(dou, gong);
  }

  for (const sx of [-halfW + 0.20, halfW - 0.20]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.30, 3.92, 0.36), materials.carvedHuizhouBrick);
    pilaster.position.set(sx, 1.96, 0.10);
    const chitou = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.46, 0.64), materials.carvedStone);
    chitou.position.set(sx, 3.98, 0.32);
    g.add(pilaster, chitou);
  }

  // 6. Upturned Curved `小青瓦` Central & Side Canopies (`四柱三楼飞檐翘角 + 鳌鱼吻`)
  const mainCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.14, 1.04), materials.greyClayTile);
  mainCanopy.position.set(0, 4.74, 0.34);
  mainCanopy.rotation.x = 0.14;
  const mainRidge = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.18, 0.22), materials.darkTileRidge);
  mainRidge.position.set(0, 4.90, 0.22);
  g.add(mainCanopy, mainRidge);

  for (const sx of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 6), materials.darkTileRidge);
    horn.position.set(sx * 1.44, 4.96, 0.46);
    horn.rotation.z = -sx * 0.62;
    horn.rotation.x = 0.25;
    const aoyu = new THREE.Mesh(aoyuGeo, materials.darkTileRidge);
    aoyu.scale.set(sx * 0.55, 0.55, 0.55);
    aoyu.position.set(sx * 1.28, 4.98, 0.22);
    g.add(horn, aoyu);

    if (threeBay) {
      const sideCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 0.88), materials.greyClayTile);
      sideCanopy.position.set(sx * (halfW - 0.52), 4.26, 0.28);
      sideCanopy.rotation.x = 0.14;
      const sideHorn = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.34, 6), materials.darkTileRidge);
      sideHorn.position.set(sx * (halfW + 0.14), 4.44, 0.38);
      sideHorn.rotation.z = -sx * 0.58;
      g.add(sideCanopy, sideHorn);
    }
  }

  return g;
}

/**
 * Reusable Huizhou Whitewashed Courtyard Wall with Pierced `漏窗` Lattice Windows & Optional `月洞门` (`徽巷粉墙黛瓦漏窗月洞门院墙`)
 * Spans `x ∈ [-length*0.5, +length*0.5]` at `z = 0`.
 */
export function createHuizhouPiercedWindowWall(
  THREE,
  materials,
  { length = 6.4, height = 3.05, withMoonGate = false, windowCount = 2 } = {}
) {
  const g = new THREE.Group();
  const dadoH = 0.52;
  const inkH = 0.11;
  const wallT = 0.24;

  const addWallSegment = (x0, x1) => {
    const segW = x1 - x0;
    if (segW < 0.18) return;
    const xm = (x0 + x1) * 0.5;
    const dado = new THREE.Mesh(
      new THREE.BoxGeometry(segW, dadoH, wallT + 0.04),
      materials.ashlarStoneWall || materials.bluestoneBase
    );
    dado.position.set(xm, dadoH * 0.5, 0);
    const whiteH = height - dadoH - inkH;
    const white = new THREE.Mesh(new THREE.BoxGeometry(segW, whiteH, wallT), materials.huizhouWhiteWall);
    white.position.set(xm, dadoH + whiteH * 0.5, 0);
    const ink = new THREE.Mesh(new THREE.BoxGeometry(segW, inkH, wallT + 0.01), materials.inkWashTrim || materials.darkTileRidge);
    ink.position.set(xm, height - inkH * 0.5, 0);
    g.add(dado, white, ink);
  };

  if (withMoonGate && length >= 4.2) {
    const gateHalf = 1.08;
    addWallSegment(-length * 0.5, -gateHalf);
    addWallSegment(gateHalf, length * 0.5);
    // Upper lintel above circular moon-gate (`月洞门过梁`)
    const lintelH = Math.max(0.36, height - 2.38);
    const lintelW = gateHalf * 2 + 0.04;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(lintelW, lintelH, wallT), materials.huizhouWhiteWall);
    lintel.position.set(0, height - lintelH * 0.5, 0);
    const moonRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.08, 0.11, 8, 24, Math.PI * 1.68),
      materials.bluestoneTrim
    );
    moonRing.position.set(0, 1.24, 0);
    moonRing.rotation.z = -Math.PI * 0.34;
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.10, wallT + 0.12), materials.bluestoneTrim);
    sill.position.set(0, 0.05, 0);
    g.add(lintel, moonRing, sill);
  } else {
    addWallSegment(-length * 0.5, length * 0.5);

    // Carved Huizhou Pierced `漏窗` Windows (`青砖冰裂纹与海棠花漏窗`)
    for (let w = 0; w < windowCount; w++) {
      const u = windowCount === 1 ? 0 : (w / (windowCount - 1) - 0.5) * (length * 0.56);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.96, wallT + 0.08), materials.carvedHuizhouBrick);
      frame.position.set(u, height * 0.58, 0);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 12), materials.carvedStone);
      innerRing.position.set(u, height * 0.58, wallT * 0.5 + 0.03);
      const innerRingB = innerRing.clone();
      innerRingB.position.z = -(wallT * 0.5 + 0.03);
      g.add(frame, innerRing, innerRingB);
    }
  }

  // Continuous Overhanging Double-Sloped `小青瓦` Wall Coping (`院墙披水小青瓦压顶`)
  const capRoof = new THREE.Mesh(new THREE.BoxGeometry(length + 0.24, 0.11, wallT + 0.26), materials.greyClayTile);
  capRoof.position.set(0, height + 0.055, 0);
  capRoof.userData.isRoofOrnament = true;
  const capRidge = new THREE.Mesh(new THREE.BoxGeometry(length + 0.28, 0.08, 0.14), materials.darkTileRidge);
  capRidge.position.set(0, height + 0.13, 0);
  capRidge.userData.isRoofOrnament = true;
  g.add(capRoof, capRidge);

  enableShadows(g);
  return g;
}

/**
 * Multi-Part Configurable Huizhou Courtyard Residence (`徽派粉墙黛瓦四水归堂走马楼民居院落`)
 * Oriented facing local `+Z`, with split open entrance doorway, interior `走马楼` skywell gallery,
 * shuttered lattice windows, carved brick gatehood, and optional asymmetric `厢房` side wing!
 */
export function createHuizhouCourtyardMansion(
  THREE,
  materials,
  {
    width = 9.2,
    depth = 8.4,
    eaveY = 5.4,
    ridgeRise = 1.85,
    tiers = 3,
    withSkywell = true,
    withFrontGate = true,
    withUpperWindows = true,
    sideWing = null, // `'left'` | `'right'` | `null`
  } = {}
) {
  const g = new THREE.Group();
  const hx = width * 0.5;
  const hz = depth * 0.5;
  const wallT = 0.28;
  const dadoH = 0.68;

  // 1. Raised Interior Bluestone Plinth (`青石台基`, `0.22m`)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, 0.22, depth - 0.06),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  plinth.position.y = 0.11;
  g.add(plinth);

  // 2. Flanking Left & Right Stepped `印斗式马头墙` Fire-Walls (`x = ±(hx - wallT*0.5)`)
  for (const sx of [-1, 1]) {
    const gable = createMatouqiangGableWall(THREE, materials, {
      halfDepth: hz,
      eaveY,
      ridgeY: eaveY + ridgeRise,
      tiers,
      wallThick: wallT,
      dadoH,
    });
    gable.position.x = sx * (hx - wallT * 0.5);
    g.add(gable);
  }

  // 3. Rear (`-Z`) & Split Front (`+Z`) Whitewashed Facades (strictly below `eaveY - 0.22` + black-ink eave frieze!)
  const inkBandH = 0.14;
  const totalWallTop = eaveY - 0.20;
  const frontWallH = totalWallTop - dadoH - inkBandH;
  const innerSpanX = width - wallT * 2 - 0.02;

  // Rear solid facade (`-Z`)
  const zRear = -(hz - 0.16);
  const dadoRear = new THREE.Mesh(
    new THREE.BoxGeometry(innerSpanX, dadoH, 0.26),
    materials.ashlarStoneWall || materials.bluestoneBase
  );
  dadoRear.position.set(0, dadoH * 0.5, zRear);
  const whiteRear = new THREE.Mesh(new THREE.BoxGeometry(innerSpanX, frontWallH, 0.24), materials.huizhouWhiteWall);
  whiteRear.position.set(0, dadoH + frontWallH * 0.5, zRear);
  const inkRear = new THREE.Mesh(
    new THREE.BoxGeometry(innerSpanX, inkBandH, 0.25),
    materials.inkWashTrim || materials.darkTileRidge
  );
  inkRear.position.set(0, totalWallTop - inkBandH * 0.5, zRear);
  g.add(dadoRear, whiteRear, inkRear);

  // Front facade (`+Z`): split cleanly around doorway (`|x| > 0.88`) when `withFrontGate` is true so portal isn't blocked!
  const zFront = hz - 0.16;
  if (withFrontGate) {
    const doorHalf = 0.86;
    const wingW = (innerSpanX - doorHalf * 2) * 0.5;
    if (wingW > 0.25) {
      for (const sx of [-1, 1]) {
        const wx = sx * (doorHalf + wingW * 0.5);
        const fDado = new THREE.Mesh(
          new THREE.BoxGeometry(wingW, dadoH, 0.26),
          materials.ashlarStoneWall || materials.bluestoneBase
        );
        fDado.position.set(wx, dadoH * 0.5, zFront);
        const fWhite = new THREE.Mesh(new THREE.BoxGeometry(wingW, frontWallH, 0.24), materials.huizhouWhiteWall);
        fWhite.position.set(wx, dadoH + frontWallH * 0.5, zFront);
        const fInk = new THREE.Mesh(
          new THREE.BoxGeometry(wingW, inkBandH, 0.25),
          materials.inkWashTrim || materials.darkTileRidge
        );
        fInk.position.set(wx, totalWallTop - inkBandH * 0.5, zFront);
        g.add(fDado, fWhite, fInk);
      }
    }
    // Upper wall panel above doorway (`Y ∈ [2.42, totalWallTop]`)
    const overH = Math.max(0.4, totalWallTop - 2.42 - inkBandH);
    const overWhite = new THREE.Mesh(new THREE.BoxGeometry(doorHalf * 2 + 0.04, overH, 0.24), materials.huizhouWhiteWall);
    overWhite.position.set(0, 2.42 + overH * 0.5, zFront);
    const overInk = new THREE.Mesh(
      new THREE.BoxGeometry(doorHalf * 2 + 0.04, inkBandH, 0.25),
      materials.inkWashTrim || materials.darkTileRidge
    );
    overInk.position.set(0, totalWallTop - inkBandH * 0.5, zFront);
    // Dark entrance foyer screen (`影壁屏风`, `1.4m` inside doorway so interior reads with depth!)
    const screenWall = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.85, 0.14), materials.darkTimber);
    screenWall.position.set(0, 0.22 + 1.425, zFront - 1.35);
    const screenCarve = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.45, 0.17), materials.gildedWoodcarving);
    screenCarve.position.set(0, 0.22 + 1.65, zFront - 1.35);
    g.add(overWhite, overInk, screenWall, screenCarve);
  } else {
    const fDado = new THREE.Mesh(
      new THREE.BoxGeometry(innerSpanX, dadoH, 0.26),
      materials.ashlarStoneWall || materials.bluestoneBase
    );
    fDado.position.set(0, dadoH * 0.5, zFront);
    const fWhite = new THREE.Mesh(new THREE.BoxGeometry(innerSpanX, frontWallH, 0.24), materials.huizhouWhiteWall);
    fWhite.position.set(0, dadoH + frontWallH * 0.5, zFront);
    const fInk = new THREE.Mesh(
      new THREE.BoxGeometry(innerSpanX, inkBandH, 0.25),
      materials.inkWashTrim || materials.darkTileRidge
    );
    fInk.position.set(0, totalWallTop - inkBandH * 0.5, zFront);
    g.add(fDado, fWhite, fInk);
  }

  // 4. Shuttered Carved Lattice Windows + Overhanging `披水小檐` Drip Hoods (`雕花木百叶窗与披水檐`)
  if (withUpperWindows) {
    const winCount = width >= 10.2 ? 3 : 2;
    for (let i = 0; i < winCount; i++) {
      const u = winCount === 1 ? 0 : i / (winCount - 1) - 0.5;
      const wx = winCount === 2 ? (i === 0 ? -hx * 0.48 : hx * 0.48) : u * (width * 0.58);
      if (withFrontGate && Math.abs(wx) < 1.45) continue;

      const wy = eaveY - 1.52;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.32, 0.16), materials.darkTimber);
      frame.position.set(wx, wy, hz - 0.04);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.16, 0.18), materials.latticeWindow);
      win.position.set(wx, wy, hz - 0.03);

      // Open side wooden shutters (`双开木窗扇`)
      for (const sx of [-1, 1]) {
        const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.14, 0.05), materials.warmCedar);
        shutter.position.set(wx + sx * 0.68, wy, hz + 0.08);
        shutter.rotation.y = -sx * 0.42;
        g.add(shutter);
      }

      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 0.46), materials.greyClayTile);
      hood.position.set(wx, wy + 0.74, hz + 0.14);
      hood.rotation.x = 0.24;
      hood.userData.isRoofOrnament = true;
      const hoodRidge = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.07, 0.12), materials.darkTileRidge);
      hoodRidge.position.set(wx, wy + 0.81, hz + 0.02);
      hoodRidge.userData.isRoofOrnament = true;
      const sillBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.11, 0.26), materials.bluestoneTrim);
      sillBar.position.set(wx, wy - 0.68, hz + 0.05);
      g.add(frame, win, hood, hoodRidge, sillBar);
    }
  }

  // 5. Elaborate Carved Huizhou Brick Entrance Hood (`八字字牌青砖门罩`) on Front Facade (`+Z`)
  if (withFrontGate) {
    for (const sx of [-0.88, 0.88]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.42, 0.34), materials.bluestoneTrim);
      jamb.position.set(sx, 1.21, hz - 0.08);
      const dStone = createHuizhouDrumStone(THREE, materials, { scale: 0.76, alongZ: true });
      dStone.position.set(sx, 0, hz + 0.28);
      g.add(jamb, dStone);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 0.36), materials.bluestoneTrim);
    lintel.position.set(0, 2.42, hz - 0.06);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 0.30), materials.bluestoneBase);
    sill.position.set(0, 0.09, hz - 0.08);
    g.add(lintel, sill);

    // 2 Hexagonal `门簪` pins + half-open wooden doors
    for (const sx of [-0.42, 0.42]) {
      const mz = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 6), materials.carvedStone);
      mz.rotation.x = Math.PI * 0.5;
      mz.position.set(sx, 2.42, hz + 0.15);
      g.add(mz);
    }
    for (const sx of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.14, 0.07), materials.darkTimber);
      leaf.position.set(sx * 0.62, 0.18 + 1.07, hz - 0.24);
      leaf.rotation.y = sx * 0.52;
      g.add(leaf);
    }

    // Carved brick entablature, `如意斗拱` & upturned `小青瓦` canopy
    const brickHood = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.68, 0.44), materials.carvedHuizhouBrick);
    brickHood.position.set(0, 2.86, hz + 0.06);
    brickHood.userData.isRoofOrnament = true;
    for (let b = -2; b <= 2; b++) {
      const brk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.26), materials.carvedStone);
      brk.position.set(b * 0.46, 3.24, hz + 0.20);
      brk.userData.isRoofOrnament = true;
      g.add(brk);
    }
    const hoodCap = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.13, 0.74), materials.greyClayTile);
    hoodCap.position.set(0, 3.36, hz + 0.16);
    hoodCap.rotation.x = 0.16;
    hoodCap.userData.isRoofOrnament = true;
    const hoodRidge = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.12, 0.18), materials.darkTileRidge);
    hoodRidge.position.set(0, 3.46, hz + 0.06);
    hoodRidge.userData.isRoofOrnament = true;
    for (const sx of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.30, 6), materials.darkTileRidge);
      tip.position.set(sx * 1.44, 3.52, hz + 0.28);
      tip.rotation.z = -sx * 0.58;
      tip.userData.isRoofOrnament = true;
      g.add(tip);
    }
    g.add(brickHood, hoodCap, hoodRidge);
  }

  // 6. Roof & Authentic Interior `四水归堂 · 走马楼` Courtyard Architecture
  const roofHalfX = hx - wallT - 0.01;
  if (withSkywell && depth >= 7.4) {
    const skyHalfX = Math.min(2.15, roofHalfX * 0.52);
    const skyHalfZ = 1.18;

    const frontDepthHalf = (hz + 0.35 - skyHalfZ) * 0.5;
    const frontRoof = createHuizhouPitchedRoof(THREE, materials, {
      halfSpanX: roofHalfX,
      halfSpanZ: frontDepthHalf,
      yEave: eaveY,
      riseY: ridgeRise * 0.78,
      withAoyu: false,
    });
    frontRoof.position.z = skyHalfZ + frontDepthHalf;

    const rearRoof = createHuizhouPitchedRoof(THREE, materials, {
      halfSpanX: roofHalfX,
      halfSpanZ: frontDepthHalf,
      yEave: eaveY + 0.16,
      riseY: ridgeRise,
      withAoyu: true,
    });
    rearRoof.position.z = -(skyHalfZ + frontDepthHalf);

    // Side East/West inward-sloping tile sheds + Interior 2-Story `走马楼` Timber Colonnade & Carved Balustrades!
    const colTopY = eaveY - 0.22;
    for (const sx of [-1, 1]) {
      const sideW = roofHalfX - skyHalfX;
      if (sideW > 0.35) {
        const sideShed = new THREE.Mesh(
          new THREE.BoxGeometry(sideW, 0.11, skyHalfZ * 2 + 0.24),
          materials.greyClayTile
        );
        sideShed.position.set(sx * (skyHalfX + sideW * 0.5), eaveY + 0.06, 0);
        sideShed.rotation.z = sx * 0.22;
        sideShed.userData.isRoof = true;
        g.add(sideShed);
      }
      for (const sz of [-skyHalfZ, skyHalfZ]) {
        const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.18, 10), materials.carvedStone);
        cBase.position.set(sx * skyHalfX, 0.22 + 0.09, sz);
        const col = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.13, colTopY - 0.40, 10),
          materials.darkTimber
        );
        col.position.set(sx * skyHalfX, 0.40 + (colTopY - 0.40) * 0.5, sz);
        g.add(cBase, col);
      }
      // Side `走马楼` 2nd-story balustrade (`Y = 3.15`)
      const sideRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.56, skyHalfZ * 2),
        materials.gildedWoodcarving
      );
      sideRail.position.set(sx * skyHalfX, 3.18, 0);
      g.add(sideRail);
    }
    for (const sz of [-skyHalfZ, skyHalfZ]) {
      const zRail = new THREE.Mesh(
        new THREE.BoxGeometry(skyHalfX * 2, 0.56, 0.08),
        materials.gildedWoodcarving
      );
      zRail.position.set(0, 3.18, sz);
      // Warm interior backlit `莲花门` lattice partition behind rear skywell colonnade
      if (sz < 0) {
        const innerScreen = new THREE.Mesh(
          new THREE.BoxGeometry(skyHalfX * 2 - 0.2, 2.35, 0.10),
          materials.latticeWindow
        );
        innerScreen.position.set(0, 0.22 + 1.175, sz - 0.55);
        g.add(innerScreen);
      }
      g.add(zRail);
    }

    const cistern = createSkywellCisternAndVats(THREE, materials, {
      innerHX: skyHalfX * 0.84,
      innerHZ: skyHalfZ * 0.76,
      floorY: 0.22,
    });
    g.add(frontRoof, rearRoof, cistern);
  } else {
    g.add(
      createHuizhouPitchedRoof(THREE, materials, {
        halfSpanX: roofHalfX,
        halfSpanZ: hz + 0.38,
        yEave: eaveY,
        riseY: ridgeRise,
        withAoyu: true,
      })
    );
  }

  // 7. Optional Attached Asymmetric `偏厅/厢房` Side Annex (`2-tier 马头墙`)
  if (sideWing === 'left' || sideWing === 'right') {
    const sx = sideWing === 'right' ? 1 : -1;
    const wingW = 3.4;
    const wingD = Math.max(4.6, depth * 0.68);
    const wingEave = eaveY - 1.25;
    const wing = new THREE.Group();
    wing.position.set(sx * (hx + wingW * 0.5 - 0.04), 0, -hz + wingD * 0.5);

    const wPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(wingW, 0.20, wingD),
      materials.ashlarStoneWall || materials.bluestoneBase
    );
    wPlinth.position.y = 0.10;
    const wGable = createMatouqiangGableWall(THREE, materials, {
      halfDepth: wingD * 0.5,
      eaveY: wingEave,
      ridgeY: wingEave + 1.25,
      tiers: 2,
      wallThick: 0.24,
      dadoH: 0.56,
    });
    wGable.position.x = sx * (wingW * 0.5 - 0.12);

    const wWallH = wingEave - 0.20 - 0.56;
    for (const sz of [-1, 1]) {
      const wDado = new THREE.Mesh(
        new THREE.BoxGeometry(wingW - 0.26, 0.56, 0.24),
        materials.ashlarStoneWall || materials.bluestoneBase
      );
      wDado.position.set(-sx * 0.10, 0.28, sz * (wingD * 0.5 - 0.14));
      const wWhite = new THREE.Mesh(
        new THREE.BoxGeometry(wingW - 0.26, wWallH, 0.22),
        materials.huizhouWhiteWall
      );
      wWhite.position.set(-sx * 0.10, 0.56 + wWallH * 0.5, sz * (wingD * 0.5 - 0.14));
      wing.add(wDado, wWhite);
    }
    const wWin = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.92, 0.26), materials.carvedHuizhouBrick);
    wWin.position.set(-sx * 0.10, wingEave - 1.15, wingD * 0.5 - 0.14);
    const wRoof = createHuizhouPitchedRoof(THREE, materials, {
      halfSpanX: (wingW - 0.26) * 0.5,
      halfSpanZ: wingD * 0.5 + 0.30,
      yEave: wingEave,
      riseY: 1.22,
      withAoyu: false,
    });
    wRoof.position.x = -sx * 0.10;
    wing.add(wPlinth, wGable, wWin, wRoof);
    g.add(wing);
  }

  enableShadows(g);
  return g;
}

/**
 * Carved Yixian Bluestone Balustrade Run (`徽州青石荷叶净瓶雕花石栏杆 · 地栿寻杖莲瓣望柱`)
 */
export function addHuizhouStoneBalustrade(THREE, parent, materials, x0, z0, x1, z1, y0, y1 = y0, { height = 0.72 } = {}) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const horizLen = Math.hypot(dx, dz);
  if (horizLen < 0.2) return;
  const bays = Math.max(1, Math.round(horizLen / 1.50));
  const yaw = Math.atan2(dx, dz);

  for (let i = 0; i <= bays; i++) {
    const t = i / bays;
    const px = x0 + dx * t;
    const pz = z0 + dz * t;
    const py = y0 + (y1 - y0) * t;

    const postBase = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.19), materials.bluestoneBase);
    postBase.position.set(px, py + 0.06, pz);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, height + 0.18, 0.15), materials.bluestoneTrim);
    post.position.set(px, py + (height + 0.18) * 0.5, pz);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.07, 8), materials.carvedStone);
    neck.position.set(px, py + height + 0.21, pz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), materials.carvedStone);
    cap.scale.y = 1.32;
    cap.position.set(px, py + height + 0.30, pz);
    parent.add(postBase, post, neck, cap);

    if (i < bays) {
      const tn = (i + 1) / bays;
      const mx = x0 + dx * (t + tn) * 0.5;
      const mz = z0 + dz * (t + tn) * 0.5;
      const my = y0 + (y1 - y0) * (t + tn) * 0.5;
      const dy = (y1 - y0) / bays;
      const bayHoriz = horizLen / bays;
      const slopeLen = Math.max(0.12, Math.hypot(bayHoriz, dy) - 0.14);
      const pitch = Math.atan2(dy, bayHoriz);

      // Bottom stone sill (`地栿石`)
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, slopeLen), materials.bluestoneBase);
      sill.position.set(mx, my + 0.05, mz);
      sill.rotation.order = 'YXZ';
      sill.rotation.y = yaw;
      sill.rotation.x = -pitch;

      // Carved lotus-vase stone balustrade panel (`荷叶净瓶雕花栏板`)
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, height * 0.54, slopeLen - 0.02),
        materials.carvedHuizhouBrick
      );
      panel.position.set(mx, my + height * 0.45, mz);
      panel.rotation.order = 'YXZ';
      panel.rotation.y = yaw;
      panel.rotation.x = -pitch;

      // Moulded top handrail (`寻杖石`)
      const railTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.085, slopeLen + 0.04),
        materials.carvedStone
      );
      railTop.position.set(mx, my + height - 0.01, mz);
      railTop.rotation.order = 'YXZ';
      railTop.rotation.y = yaw;
      railTop.rotation.x = -pitch;

      parent.add(sill, panel, railTop);
    }
  }
}
