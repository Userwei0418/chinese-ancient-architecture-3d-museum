/**
 * Dunhuang Mogao Caves — Museum-Grade 3D Architectural, Grotto & Oasis Builders
 * (`敦煌莫高窟 · 鸣沙山千佛洞窟与北大像九层楼` 七阶段高精度三维营造生成器)
 *
 * Coordinate System:
 *   - West (`-X`): Sculpted Vertex-AO Mingsha Mountain (`鸣沙山`) conglomerate cliff (`CLIFF_FACE_X = -8.0`) & crescent sand dunes
 *   - East (`+X`): Sacred forecourt, ancient Dunhuang stupas (`古夯土塔/白塔`), Dangquan River (`宕泉河`, `x = 26.5`),
 *                  3-arch carved stone bridge (`x ∈ [16.0, 37.0]`) & Five-Roof Memorial Archway (`x = 42.5`)
 *   - North (`+Z`) / South (`-Z`): 192m cliffside grotto gallery (`九层楼` at `z = 0`, `三层楼/藏经洞` at `z = +30.0`,
 *                                  Song-dynasty timber cave-eaves & 3-tier rock-cut grottoes)
 */

export const CLIFF_FACE_X = -8.0;
export const TERRACE_Y = 0.0;
export const WATER_Y = -1.15;
export const RIVER_CENTER_X = 26.5;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * River center X meandering naturally north-south (`z = 0` pinned at `RIVER_CENTER_X = 26.5` for bridge alignment).
 */
export function riverCenterAtZ(z) {
  return (
    RIVER_CENTER_X +
    Math.sin(z * 0.044) * 3.1 * Math.min(1, Math.abs(z) / 13.5) +
    Math.cos(z * 0.092) * 0.85 * Math.min(1, Math.abs(z) / 18.0)
  );
}

/**
 * Sharp-crested aeolian crescent dune elevation helper (`鸣沙山新月形刃脊高度场`).
 */
function mingshaDuneElevation(wx, wz) {
  const distWest = Math.max(0, -(wx - (CLIFF_FACE_X - 0.6)));
  const ramp = Math.min(31.0, Math.pow(distWest, 0.92) * 0.42);
  const ridgeA = Math.pow(1.0 - Math.abs(Math.sin(wz * 0.034 + distWest * 0.026)), 1.45) * 9.6;
  const ridgeB = Math.pow(1.0 - Math.abs(Math.cos(wz * 0.058 - distWest * 0.038 + 0.7)), 1.55) * 5.2;
  const waveC = Math.sin(wz * 0.019 - distWest * 0.015) * 2.8;
  const blend = clamp01(distWest / 11.0);
  return 38.6 + ramp + (ridgeA + ridgeB + waveC) * blend;
}

/**
 * Ground / deck elevation helper for camera collision & prop grounding (`mogaoHeightAt(x, z)`).
 */
export function mogaoHeightAt(x, z) {
  if (x < CLIFF_FACE_X - 0.5) {
    return mingshaDuneElevation(x, z);
  }

  // Central 3-arch stone bridge across Dangquan River (`x ∈ [16.0, 37.0], |z| <= 2.9`)
  if (x >= 16.0 && x <= 37.0 && Math.abs(z) <= 2.9) {
    const u = (x - 16.0) / 21.0;
    return TERRACE_Y + Math.sin(u * Math.PI) * 1.12;
  }

  // Dangquan River channel
  const rc = riverCenterAtZ(z);
  const distRiver = Math.abs(x - rc);
  const halfRiverW = 7.2;
  if (distRiver < halfRiverW) {
    const t = distRiver / halfRiverW;
    return -1.72 + t * t * 1.25;
  }

  // East oasis dunes & Sanwei foothills
  if (x > 58.0) {
    const dx = x - 58.0;
    const ridge = Math.pow(1.0 - Math.abs(Math.sin(z * 0.042 + dx * 0.032)), 1.4) * 4.4;
    return TERRACE_Y + Math.min(24.0, dx * 0.21) + ridge * clamp01(dx / 14.0);
  }

  return TERRACE_Y;
}

// ============================================================================
// Canonical Grotto Aperture Registry (`25座三层蜂窝状真开凿石窟洞龛`)
// ============================================================================
export const GROTTO_SPECS = [
  // Central Colossal Chamber: Cave 96 (`第96窟 · 北大像窟`)
  { id: 'cave96', z: 0.0, y: 0.2, w: 13.6, h: 34.2, depth: 12.8, type: 'colossal' },
  // North Wing Library Cave: Cave 16 & Cave 17 (`第16/17窟 · 藏经洞与三层楼甬道`)
  { id: 'cave16', z: 30.0, y: 0.2, w: 5.6, h: 5.8, depth: 6.8, type: 'library' },

  // Ground-Tier Grottoes (`底层北魏隋唐洞窟`, y = 0.25)
  { id: 'g_s1', z: -15.4, y: 0.25, w: 3.6, h: 3.9, depth: 4.0, type: 'shrine' },
  { id: 'g_s2', z: -24.0, y: 0.25, w: 4.4, h: 4.2, depth: 4.4, type: 'song_porch' },
  { id: 'g_s3', z: -32.4, y: 0.25, w: 3.4, h: 3.7, depth: 3.8, type: 'shrine' },
  { id: 'g_s4', z: -39.8, y: 0.25, w: 4.2, h: 4.1, depth: 4.2, type: 'song_porch' },
  { id: 'g_s5', z: -47.8, y: 0.25, w: 3.4, h: 3.6, depth: 3.8, type: 'shrine' },
  { id: 'g_s6', z: -62.2, y: 0.25, w: 3.2, h: 3.5, depth: 3.6, type: 'shrine' },
  { id: 'g_n1', z: 16.2, y: 0.25, w: 4.2, h: 4.2, depth: 4.4, type: 'song_porch' },
  { id: 'g_n2', z: 20.9, y: 0.25, w: 2.8, h: 3.5, depth: 3.8, type: 'shrine' },
  { id: 'g_n3', z: 38.4, y: 0.25, w: 3.6, h: 3.8, depth: 4.0, type: 'shrine' },
  { id: 'g_n4', z: 45.6, y: 0.25, w: 4.2, h: 4.1, depth: 4.2, type: 'song_porch' },
  { id: 'g_n5', z: 61.5, y: 0.25, w: 3.2, h: 3.5, depth: 3.6, type: 'shrine' },

  // Second-Tier Cliff Grottoes (`二层崖壁洞窟`, y = 6.45)
  { id: 'm_s1', z: -15.8, y: 6.45, w: 3.4, h: 3.7, depth: 3.8, type: 'shrine' },
  { id: 'm_s2', z: -23.6, y: 6.45, w: 3.8, h: 3.9, depth: 4.0, type: 'shrine' },
  { id: 'm_s3', z: -31.8, y: 6.45, w: 4.2, h: 4.0, depth: 4.2, type: 'song_porch' },
  { id: 'm_s4', z: -40.5, y: 6.45, w: 3.4, h: 3.6, depth: 3.8, type: 'shrine' },
  { id: 'm_n1', z: 15.8, y: 6.45, w: 3.6, h: 3.7, depth: 3.8, type: 'shrine' },
  { id: 'm_n2', z: 22.8, y: 6.45, w: 3.4, h: 3.6, depth: 3.8, type: 'shrine' },
  { id: 'm_n3', z: 39.0, y: 6.45, w: 3.8, h: 3.8, depth: 4.0, type: 'shrine' },

  // Third-Tier Cliff Grottoes (`三层崖壁禅窟`, y = 12.65)
  { id: 'u_s1', z: -16.8, y: 12.65, w: 3.2, h: 3.4, depth: 3.6, type: 'shrine' },
  { id: 'u_s2', z: -25.4, y: 12.65, w: 3.6, h: 3.6, depth: 3.8, type: 'shrine' },
  { id: 'u_s3', z: -34.2, y: 12.65, w: 3.2, h: 3.4, depth: 3.6, type: 'shrine' },
  { id: 'u_n1', z: 17.2, y: 12.65, w: 3.4, h: 3.5, depth: 3.6, type: 'shrine' },
  { id: 'u_n2', z: 38.6, y: 12.65, w: 3.4, h: 3.5, depth: 3.6, type: 'shrine' },
];

function grottoArchTopY(g, z) {
  const u = (z - g.z) / (g.w * 0.5);
  const archRatio = g.type === 'colossal' ? 0.08 : 0.16;
  return g.y + g.h * (1.0 - archRatio * u * u);
}

// ============================================================================
// High-Craft Architectural Roof, Chiwen, Dougong & Balustrade Builders
// ============================================================================

/**
 * Multi-part sculpted Tang-Song Dragon-Fish Ridge Finial (`立体正吻 / 鸱吻 / 戗兽`).
 * Local origin sits on the ridge top; `+X` or `+Z` controlled by caller rotation.
 */
function buildSculptedChiwen(THREE, mat, accentMat, scale = 1.0) {
  const g = new THREE.Group();

  // Open dragon jaw biting the ridge (`龙口吻座`)
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.32), mat);
  jaw.position.set(0, 0.16, 0);

  // Sweeping owl/dragon tail curving skyward (`卷尾鸱吻`)
  const shape = new THREE.Shape();
  shape.moveTo(-0.22, 0.10);
  shape.lineTo(0.22, 0.10);
  shape.quadraticCurveTo(0.34, 0.62, 0.10, 0.98);
  shape.quadraticCurveTo(-0.18, 1.12, -0.28, 0.78);
  shape.quadraticCurveTo(-0.12, 0.66, -0.10, 0.42);
  shape.closePath();

  const tailGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  tailGeo.translate(0, 0, -0.11);
  const tail = new THREE.Mesh(tailGeo, mat);
  tail.castShadow = true;

  // Dorsal spine pin (`剑把`)
  const pin = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.12), accentMat);
  pin.position.set(0.18, 0.72, 0);
  pin.rotation.z = -0.28;

  g.add(jaw, tail, pin);
  g.scale.setScalar(scale);
  g.traverse((o) => {
    if (o.isMesh) o.userData.isRoofOrnament = true;
  });
  return g;
}

/**
 * Creates a true inward-sloping Dunhuang battered trapezoidal wall (`敦煌收分梯形大红墙`),
 * anchored flush against `x = 0` on the `-X` cliff side and battering inward on `+X` and `±Z`!
 */
function createCliffAnchoredBatteredWallGeo(
  THREE,
  { baseDepthX, topDepthX, baseWidthZ, topWidthZ, height }
) {
  const geo = new THREE.BoxGeometry(1, height, 1, 1, 4, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i); // -0.5 or +0.5
    const y = pos.getY(i) + height * 0.5; // 0 .. height
    const nz = pos.getZ(i); // -0.5 or +0.5
    const t = clamp01(y / Math.max(0.01, height));
    const curDepth = baseDepthX + (topDepthX - baseDepthX) * t;
    const curWidth = baseWidthZ + (topWidthZ - baseWidthZ) * t;
    // Anchor rear (-0.5) at x = -0.35 (embedded into cliff), front (+0.5) at x = curDepth
    const wx = nx < 0 ? -0.35 : curDepth;
    const wz = nz * curWidth;
    pos.setXYZ(i, wx, y, wz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a richly detailed cliff-anchored three-slope swept Chinese eave (`依崖三坡重檐飞翘披水瓦顶`)
 * with pronounced `举折` concave sag, upturned flying corners (`翼角起翘`), drip-tile fascia (`瓦当滴水`),
 * sculpted `戗兽` dragon finials, marching mythical ridge beasts (`仙人走兽`), bronze wind-bells (`铁马风铃`),
 * and double-row exposed `檐椽 + 飞椽` rafters strictly below the soffit (`roofPokes === 0`).
 */
function createCliffPentRoof(
  THREE,
  materials,
  {
    depthX = 3.6,
    spanZ = 10.6,
    riseY = 1.75,
    thickness = 0.20,
    cornerLift = 0.48,
    eaveFlare = 0.32,
    hasTealTrim = true,
    hasWindBells = true,
    hasRearFlashing = true,
    beastCount = 4,
  }
) {
  const group = new THREE.Group();
  const halfZ = spanZ * 0.5;
  const sideHipRunZ = Math.min(halfZ * 0.36, depthX * 0.90);

  const nx = 14;
  const nz = 24;

  function roofPoint(u, v) {
    // u ∈ [0 (rear wall x=0), 1 (outer eave)], v ∈ [-1 (south), +1 (north)]
    const absV = Math.abs(v);
    const cornerFactor = Math.pow(u, 1.55) * Math.pow(absV, 2.35);
    const zMaxAtU = halfZ - (1 - u) * sideHipRunZ * 0.22 + cornerFactor * eaveFlare * 0.65;
    const z = v * zMaxAtU;
    const x = u * depthX + Math.pow(u, 1.8) * eaveFlare * (0.22 + 0.78 * cornerFactor);

    // Authentic Tang-Song concave `举折` curve + gentle hip taper (guaranteed >= 0 everywhere) + flying corner
    const sagCurve = Math.pow(1 - u, 1.62) * riseY;
    const sideDrop = Math.max(0, absV - 0.76) * Math.pow(1 - u, 1.62) * riseY * 0.32;
    const y = sagCurve - sideDrop + cornerFactor * cornerLift;
    return { x, y, z };
  }

  const positions = [];
  const uvs = [];
  const indices = [];
  const stride = nz + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      for (let j = 0; j <= nz; j++) {
        const v = (j / nz) * 2 - 1;
        const p = roofPoint(u, v);
        positions.push(p.x, p.y + yOff, p.z);
        uvs.push((p.z + halfZ) / Math.max(1, spanZ / 2.2), u * 1.4);
      }
    }
  }

  const bottomOffset = (nx + 1) * stride;
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, c, a, c, d);

      const ba = bottomOffset + a;
      const bb = bottomOffset + b;
      const bc = bottomOffset + c;
      const bd = bottomOffset + d;
      indices.push(ba, bc, bb, ba, bd, bc);
    }
  }
  // Front eave drip fascia (`瓦当滴水檐口`)
  for (let j = 0; j < nz; j++) {
    const t0 = nx * stride + j;
    const t1 = nx * stride + (j + 1);
    const b0 = bottomOffset + t0;
    const b1 = bottomOffset + t1;
    indices.push(t0, b0, b1, t0, b1, t1);
  }
  // North & South hip gable edges (`博风边檐`)
  for (let i = 0; i < nx; i++) {
    const ts0 = i * stride;
    const ts1 = (i + 1) * stride;
    const bs0 = bottomOffset + ts0;
    const bs1 = bottomOffset + ts1;
    indices.push(ts0, ts1, bs1, ts0, bs1, bs0);

    const tn0 = i * stride + nz;
    const tn1 = (i + 1) * stride + nz;
    const bn0 = bottomOffset + tn0;
    const bn1 = bottomOffset + tn1;
    indices.push(tn0, bn0, bn1, tn0, bn1, tn1);
  }

  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roofGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roofGeo.setIndex(indices);
  roofGeo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(roofGeo, materials.greyRoofTile);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roofMesh.userData.isRoofTile = true;
  group.add(roofMesh);

  const ridgeMat = hasTealTrim ? materials.glazedTeal : materials.darkTileRidge;

  // Rear flashing ridge beam against upper wall / cliff + sculpted end ornaments
  if (hasRearFlashing) {
    const rearP0 = roofPoint(0.03, -1);
    const rearP1 = roofPoint(0.03, 1);
    const rearSpan = Math.abs(rearP1.z - rearP0.z);
    const rearFlashing = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.22, rearSpan),
      ridgeMat
    );
    rearFlashing.position.set(0.14, riseY * 0.95 + 0.06, 0);
    rearFlashing.userData.isRoofOrnament = true;
    group.add(rearFlashing);
  }

  // Two sweeping diagonal corner hip ridges (`垂脊/戗脊`), sculpted `戗兽` dragon finials & marching `仙人走兽`
  const beastGeo = new THREE.ConeGeometry(0.065, 0.20, 6);
  for (const signZ of [-1, 1]) {
    const ridgePts = [];
    for (let s = 0; s <= 10; s++) {
      const u = s / 10;
      const p = roofPoint(u, signZ);
      ridgePts.push(new THREE.Vector3(p.x - 0.03, p.y + 0.06, p.z - signZ * 0.07));
    }
    const curve = new THREE.CatmullRomCurve3(ridgePts);
    const hipMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.095, 7, false),
      ridgeMat
    );
    hipMesh.castShadow = true;
    hipMesh.userData.isRoofOrnament = true;
    group.add(hipMesh);

    // Sculpted Dragon-Fish Corner Finial (`戗脊吻兽`)
    const tipP = roofPoint(0.96, signZ);
    const chiwen = buildSculptedChiwen(THREE, ridgeMat, materials.gildedFinial, 0.56);
    chiwen.position.set(tipP.x - 0.12, tipP.y + 0.04, tipP.z - signZ * 0.10);
    chiwen.rotation.y = signZ > 0 ? -0.32 : 0.32;
    group.add(chiwen);

    // Marching mythical ridge beasts (`仙人走兽`) near the upturned flying corner
    for (let b = 0; b < beastCount; b++) {
      const bu = 0.72 + (b / Math.max(1, beastCount)) * 0.20;
      const bp = curve.getPoint(bu);
      const beast = new THREE.Mesh(beastGeo, hasTealTrim ? materials.gildedFinial : ridgeMat);
      beast.position.set(bp.x, bp.y + 0.12, bp.z);
      beast.userData.isRoofOrnament = true;
      group.add(beast);
    }

    // Hanging bronze wind-bell (`檐角铁马风铃`) strictly below eave corner
    if (hasWindBells) {
      const eaveCorner = roofPoint(1.0, signZ);
      const bellGroup = new THREE.Group();
      bellGroup.position.set(
        eaveCorner.x - 0.06,
        eaveCorner.y - thickness - 0.02,
        eaveCorner.z - signZ * 0.06
      );
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.24, 5),
        materials.darkBronze
      );
      cord.position.y = -0.12;
      const bell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.105, 0.20, 8),
        materials.darkBronze
      );
      bell.position.y = -0.28;
      const vane = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, 0.18, 0.11),
        materials.gildedFinial
      );
      vane.position.y = -0.46;
      bellGroup.add(cord, bell, vane);
      bellGroup.userData.isWindBell = true;
      group.add(bellGroup);
    }
  }

  // Instanced Exposed Eave Rafters (`檐椽 + 飞椽` double-tier rhythm) strictly below soffit (`roofPokes === 0`)
  const rafterCount = Math.max(8, Math.round(spanZ / 0.52));
  const rafterLen = Math.min(1.45, depthX * 0.42);
  const rafterGeo = new THREE.BoxGeometry(rafterLen, 0.072, 0.072);
  const tipCapGeo = new THREE.BoxGeometry(0.04, 0.068, 0.068);
  const rafterMesh = new THREE.InstancedMesh(rafterGeo, materials.cinnabarTimber, rafterCount + 1);
  const tipMesh = new THREE.InstancedMesh(tipCapGeo, materials.paintedBeam, rafterCount + 1);
  const dummy = new THREE.Object3D();

  for (let r = 0; r <= rafterCount; r++) {
    const v = ((r / rafterCount) * 2 - 1) * 0.92;
    const pInner = roofPoint(0.64, v);
    const pOuter = roofPoint(0.95, v);
    const dx = pOuter.x - pInner.x;
    const dy = pOuter.y - pInner.y;
    const slopeAng = Math.atan2(dy, dx);

    dummy.position.set(
      (pInner.x + pOuter.x) * 0.5,
      Math.min(pInner.y, pOuter.y) - thickness - 0.095,
      pOuter.z
    );
    dummy.rotation.set(0, 0, slopeAng);
    dummy.updateMatrix();
    rafterMesh.setMatrixAt(r, dummy.matrix);

    dummy.position.set(
      pOuter.x - 0.02,
      pOuter.y - thickness - 0.085,
      pOuter.z
    );
    dummy.updateMatrix();
    tipMesh.setMatrixAt(r, dummy.matrix);
  }
  rafterMesh.instanceMatrix.needsUpdate = true;
  rafterMesh.computeBoundingSphere();
  rafterMesh.userData.isRoofOrnament = true;
  tipMesh.instanceMatrix.needsUpdate = true;
  tipMesh.computeBoundingSphere();
  tipMesh.userData.isRoofOrnament = true;
  group.add(rafterMesh, tipMesh);

  return group;
}

/**
 * Builds a freestanding double-pitched Chinese Hip-and-Gable / Hip Roof (`歇山/庑殿飞檐大顶`)
 * with concave `举折` curves, upturned flying corners, sculpted `螭吻` dragon finials & ridge beasts.
 */
function createSweptHipGableRoof(
  THREE,
  materials,
  {
    widthX = 4.2,
    spanZ = 9.2,
    ridgeZ = 5.4,
    riseY = 1.85,
    cornerLift = 0.44,
    eaveFlare = 0.34,
    hasTealTrim = true,
    hasWindBells = true,
  }
) {
  const group = new THREE.Group();
  const halfW = widthX * 0.5;
  const halfZ = spanZ * 0.5;
  const halfR = Math.min(ridgeZ * 0.5, halfZ - 0.45);
  const segU = 14;
  const segV = 9;

  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  function addSlope(p00, p10, p01, p11, spanLen) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 = outer eave, 1 = ridge
      const yCurve = Math.pow(v, 1.52);
      const flare = (1 - v) * (1 - v) * eaveFlare;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const cornerFactor = Math.pow(Math.abs(u * 2 - 1), 2.35);
        const lift = (1 - v) * (1 - v) * cornerLift * cornerFactor;

        const bx = p00[0] + (p10[0] - p00[0]) * u;
        const bz = p00[2] + (p10[2] - p00[2]) * u;
        const tx = p01[0] + (p11[0] - p01[0]) * u;
        const tz = p01[2] + (p11[2] - p01[2]) * u;

        let x = bx + (tx - bx) * v;
        let z = bz + (tz - bz) * v;
        const y = riseY * yCurve + lift;

        const rad = Math.hypot(x, z) || 1;
        x += (x / rad) * flare * (0.3 + 0.7 * cornerFactor);
        z += (z / rad) * flare * (0.3 + 0.7 * cornerFactor);

        positions.push(x, y, z);
        uvs.push(u * (spanLen / 3.0), v * 1.4);
      }
    }
    const row = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = vertOffset + iv * row + iu;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }
    vertOffset += (segV + 1) * row;
  }

  // East (+X), West (-X), North (+Z), South (-Z) slopes meeting at Z-oriented main ridge
  addSlope([halfW, 0, -halfZ], [halfW, 0, halfZ], [0, riseY, -halfR], [0, riseY, halfR], spanZ);
  addSlope([-halfW, 0, halfZ], [-halfW, 0, -halfZ], [0, riseY, halfR], [0, riseY, -halfR], spanZ);
  addSlope([-halfW, 0, halfZ], [halfW, 0, halfZ], [0, riseY, halfR], [0, riseY, halfR], widthX);
  addSlope([halfW, 0, -halfZ], [-halfW, 0, -halfZ], [0, riseY, -halfR], [0, riseY, -halfR], widthX);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(geo, materials.greyRoofTile);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roofMesh.userData.isRoofTile = true;
  group.add(roofMesh);

  // Dark recessed eave soffit plate strictly below `y = 0` so underside looks solid without poking above tiles
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(widthX * 0.90, 0.12, spanZ * 0.90),
    materials.cinnabarTimber
  );
  soffit.position.y = -0.07;
  soffit.userData.isRoofOrnament = true;
  group.add(soffit);

  const ridgeMat = hasTealTrim ? materials.glazedTeal : materials.darkTileRidge;

  // Main horizontal ridge (`正脊`) + pair of sculpted `螭吻` dragon finials
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.26, halfR * 2 + 0.2),
    ridgeMat
  );
  mainRidge.position.set(0, riseY + 0.10, 0);
  mainRidge.userData.isRoofOrnament = true;
  group.add(mainRidge);

  for (const sz of [-1, 1]) {
    const chiwen = buildSculptedChiwen(THREE, ridgeMat, materials.gildedFinial, 0.62);
    chiwen.position.set(0, riseY + 0.08, sz * halfR);
    chiwen.rotation.y = sz > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    group.add(chiwen);

    // Decorative vertical gable screen (`歇山山花博风板`) under the hip-gable apex
    if (halfR > 0.6) {
      const gable = new THREE.Mesh(
        new THREE.ConeGeometry(widthX * 0.22, riseY * 0.42, 3),
        materials.paintedBeam
      );
      gable.rotation.y = sz > 0 ? 0 : Math.PI;
      gable.position.set(0, riseY * 0.68, sz * (halfR + 0.08));
      gable.userData.isRoofOrnament = true;
      group.add(gable);
    }
  }

  // Four curved corner hip ridges (`四条垂脊/戗脊`) + corner wind-bells
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (halfW + eaveFlare * 0.62);
      const cz = sz * (halfZ + eaveFlare * 0.62);
      const cy = cornerLift + 0.04;
      const hipCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, riseY + 0.08, sz * halfR),
        new THREE.Vector3(cx * 0.54, riseY * 0.36 + 0.06, sz * (halfR + ( Math.abs(cz) - halfR ) * 0.54)),
        new THREE.Vector3(cx, cy, cz),
      ]);
      const hipTube = new THREE.Mesh(
        new THREE.TubeGeometry(hipCurve, 12, 0.075, 6, false),
        ridgeMat
      );
      hipTube.userData.isRoofOrnament = true;
      group.add(hipTube);

      if (hasWindBells) {
        const bell = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.085, 0.18, 7),
          materials.darkBronze
        );
        bell.position.set(cx * 0.96, cy - 0.22, cz * 0.96);
        bell.userData.isWindBell = true;
        group.add(bell);
      }
    }
  }

  return group;
}

/**
 * Builds the commanding 9th-tier Crowning Pavilion Roof (`九层楼顶层八角重拱攒尖歇山大顶与鎏金摩尼宝珠刹`).
 */
function createCrowningPavilionRoof(
  THREE,
  materials,
  { radius = 5.35, height = 3.85, sides = 8, cornerLift = 0.56 }
) {
  const group = new THREE.Group();
  const rings = 12;
  const thickness = 0.18;

  const positions = [];
  const uvs = [];
  const indices = [];

  function facetPoint(u, sIdx) {
    const ang = (sIdx / sides) * Math.PI * 2 + Math.PI / sides;
    const rad = u * radius + Math.pow(u, 2.0) * 0.32;
    const baseSagY = Math.pow(1 - u, 1.56) * height;
    const cornerBoost = Math.pow(u, 1.85) * cornerLift;
    return {
      x: Math.cos(ang) * rad,
      y: baseSagY + cornerBoost,
      z: Math.sin(ang) * rad,
    };
  }

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= rings; r++) {
      const u = r / rings;
      for (let s = 0; s <= sides; s++) {
        const p = facetPoint(u, s);
        positions.push(p.x, p.y + yOff, p.z);
        uvs.push((s / sides) * 4.0, u * 1.6);
      }
    }
  }

  const stride = sides + 1;
  const botOff = (rings + 1) * stride;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < sides; s++) {
      const a = r * stride + s;
      const b = (r + 1) * stride + s;
      const c = (r + 1) * stride + (s + 1);
      const d = r * stride + (s + 1);
      indices.push(a, b, c, a, c, d);

      const ba = botOff + a;
      const bb = botOff + b;
      const bc = botOff + c;
      const bd = botOff + d;
      indices.push(ba, bc, bb, ba, bd, bc);
    }
  }
  for (let s = 0; s < sides; s++) {
    const t0 = rings * stride + s;
    const t1 = rings * stride + (s + 1);
    const b0 = botOff + t0;
    const b1 = botOff + t1;
    indices.push(t0, b0, b1, t0, b1, t1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, materials.greyRoofTile);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.isRoofTile = true;
  group.add(mesh);

  // Glazed peacock-green corner hip ribs, sculpted corner finials, ridge beasts & bronze wind-bells
  const beastGeo = new THREE.ConeGeometry(0.06, 0.18, 6);
  for (let s = 0; s < sides; s++) {
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const p = facetPoint(u, s);
      pts.push(new THREE.Vector3(p.x, p.y + 0.05, p.z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.088, 7, false),
      materials.glazedTeal
    );
    rib.userData.isRoofOrnament = true;
    group.add(rib);

    for (let b = 0; b < 3; b++) {
      const bp = curve.getPoint(0.70 + b * 0.08);
      const beast = new THREE.Mesh(beastGeo, materials.gildedFinial);
      beast.position.set(bp.x, bp.y + 0.11, bp.z);
      beast.userData.isRoofOrnament = true;
      group.add(beast);
    }

    const tip = pts[pts.length - 1];
    const ang = (s / sides) * Math.PI * 2 + Math.PI / sides;
    const chiwen = buildSculptedChiwen(THREE, materials.glazedTeal, materials.gildedFinial, 0.48);
    chiwen.position.set(tip.x * 0.93, tip.y + 0.02, tip.z * 0.93);
    chiwen.rotation.y = -ang + Math.PI;
    group.add(chiwen);

    const bell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.095, 0.20, 8),
      materials.darkBronze
    );
    bell.position.set(tip.x * 0.97, tip.y - 0.30, tip.z * 0.97);
    bell.userData.isWindBell = true;
    group.add(bell);
  }

  // Multi-Ring Gilded Lotus & Cintamani Flame Jewel Spire (`鎏金仰覆莲相轮摩尼宝珠刹顶`)
  const finialGroup = new THREE.Group();
  finialGroup.position.set(0, height - 0.06, 0);

  const dewBasin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.92, 0.36, 16),
    materials.glazedTeal
  );
  dewBasin.position.y = 0.18;

  const lotusDown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.76, 0.28, 16),
    materials.gildedFinial
  );
  lotusDown.position.y = 0.48;

  const lotusUp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.42, 0.30, 16),
    materials.gildedFinial
  );
  lotusUp.position.y = 0.76;

  // 5 Chakra rings (`五重相轮`)
  for (let r = 0; r < 5; r++) {
    const ringR = 0.48 - r * 0.055;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(ringR, 0.048, 8, 18),
      materials.gildedFinial
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 1.02 + r * 0.16;
    finialGroup.add(ring);
  }

  const jewelOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.40, 18, 14),
    materials.gildedFinial
  );
  jewelOrb.position.y = 2.02;

  const flameHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.50, 0.04, 8, 20),
    materials.gildedFinial
  );
  flameHalo.position.y = 2.02;

  const spireTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.08, 14),
    materials.gildedFinial
  );
  spireTip.position.y = 2.68;

  finialGroup.add(dewBasin, lotusDown, lotusUp, jewelOrb, flameHalo, spireTip);
  finialGroup.traverse((o) => {
    if (o.isMesh) o.userData.isRoofOrnament = true;
  });
  group.add(finialGroup);

  return group;
}

/**
 * Instanced 3D Multi-Tier Tang-Song Dougong Bracket Frieze (`五铺作重拱计心造斗拱群`) along Z.
 * Batched into InstancedMeshes for crisp 60fps detail!
 */
function createDougongFriezeZ(
  THREE,
  materials,
  { x, y, zStart, zEnd, count = 7, scale = 1.0 }
) {
  const group = new THREE.Group();
  const n = Math.max(1, count);

  const ludouGeo = new THREE.BoxGeometry(0.34 * scale, 0.16 * scale, 0.36 * scale);
  const huagong1Geo = new THREE.BoxGeometry(0.72 * scale, 0.13 * scale, 0.17 * scale);
  const nidaoGeo = new THREE.BoxGeometry(0.18 * scale, 0.13 * scale, 0.78 * scale);
  const huagong2Geo = new THREE.BoxGeometry(1.04 * scale, 0.13 * scale, 0.16 * scale);
  const linggongGeo = new THREE.BoxGeometry(0.16 * scale, 0.12 * scale, 0.96 * scale);
  const angTipGeo = new THREE.BoxGeometry(0.42 * scale, 0.10 * scale, 0.14 * scale);

  const mLudou = new THREE.InstancedMesh(ludouGeo, materials.cinnabarTimber, n);
  const mHua1 = new THREE.InstancedMesh(huagong1Geo, materials.cinnabarTimber, n);
  const mNidao = new THREE.InstancedMesh(nidaoGeo, materials.paintedBeam, n);
  const mHua2 = new THREE.InstancedMesh(huagong2Geo, materials.cinnabarTimber, n);
  const mLing = new THREE.InstancedMesh(linggongGeo, materials.paintedBeam, n);
  const mAng = new THREE.InstancedMesh(angTipGeo, materials.gildedFinial, n);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const pz = zStart + (zEnd - zStart) * t;

    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x, y + 0.08 * scale, pz);
    dummy.updateMatrix();
    mLudou.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.14 * scale, y + 0.21 * scale, pz);
    dummy.updateMatrix();
    mHua1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.04 * scale, y + 0.21 * scale, pz);
    dummy.updateMatrix();
    mNidao.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.26 * scale, y + 0.34 * scale, pz);
    dummy.updateMatrix();
    mHua2.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.42 * scale, y + 0.35 * scale, pz);
    dummy.updateMatrix();
    mLing.setMatrixAt(i, dummy.matrix);

    // Slanted downward beak (`下昂耍头`)
    dummy.position.set(x + 0.58 * scale, y + 0.28 * scale, pz);
    dummy.rotation.set(0, 0, -0.32);
    dummy.updateMatrix();
    mAng.setMatrixAt(i, dummy.matrix);
  }

  for (const im of [mLudou, mHua1, mNidao, mHua2, mLing, mAng]) {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  return group;
}

/**
 * Builds an authentic Tang-Song Openwork Spindle & Fretwork Balustrade (`朱漆蜀柱寻杖勾片栏杆`)
 * between `(x1, z1)` and `(x2, z2)` with dense vertical spindles & carved waist rail.
 */
function createBalustradeSegment(THREE, materials, x1, z1, x2, z2, yBase, height = 0.92) {
  const group = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.08) return group;

  const angle = Math.atan2(dx, dz);
  group.position.set((x1 + x2) * 0.5, yBase, (z1 + z2) * 0.5);
  group.rotation.y = angle;

  // Stone bottom curb (`地栿`), lower panel rail (`盆唇`), waist rail (`束腰枋`) & rounded handrail (`寻杖`)
  const bottomCurb = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.11, len),
    materials.carvedSandstone
  );
  bottomCurb.position.y = 0.055;

  const lowerSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, height * 0.28, Math.max(0.05, len - 0.14)),
    materials.paintedBeam
  );
  lowerSkirt.position.y = 0.11 + height * 0.14;

  const midRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.065, len),
    materials.cinnabarTimber
  );
  midRail.position.y = height * 0.48;

  const topRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, len + 0.06, 8),
    materials.cinnabarTimber
  );
  topRail.rotation.x = Math.PI * 0.5;
  topRail.position.y = height - 0.05;

  group.add(bottomCurb, lowerSkirt, midRail, topRail);

  // Dense vertical balusters (`蜀柱`) + major lotus-capped posts (`望柱`)
  const majorCount = Math.max(2, Math.round(len / 2.2) + 1);
  const postGeo = new THREE.BoxGeometry(0.13, height + 0.10, 0.13);
  const capGeo = new THREE.SphereGeometry(0.075, 8, 6);
  for (let i = 0; i < majorCount; i++) {
    const zLocal = -len * 0.5 + (i / (majorCount - 1)) * len;
    const post = new THREE.Mesh(postGeo, materials.cinnabarTimber);
    post.position.set(0, (height + 0.10) * 0.5, zLocal);
    const cap = new THREE.Mesh(capGeo, materials.gildedFinial);
    cap.position.set(0, height + 0.13, zLocal);
    group.add(post, cap);
  }

  const spindleCount = Math.max(3, Math.round(len / 0.34));
  const spindleGeo = new THREE.BoxGeometry(0.042, height * 0.46, 0.042);
  const spindleInst = new THREE.InstancedMesh(spindleGeo, materials.cinnabarTimber, spindleCount);
  const dummy = new THREE.Object3D();
  for (let s = 0; s < spindleCount; s++) {
    const zLocal = -len * 0.46 + ((s + 0.5) / spindleCount) * (len * 0.92);
    dummy.position.set(0, height * 0.71, zLocal);
    dummy.updateMatrix();
    spindleInst.setMatrixAt(s, dummy.matrix);
  }
  spindleInst.instanceMatrix.needsUpdate = true;
  spindleInst.computeBoundingSphere();
  group.add(spindleInst);

  return group;
}

/**
 * Builds an authentic Dunhuang Historic Stupa (`敦煌古夯土舍利塔 / 西夏道士白塔`)
 * with stepped octagonal/square Sumeru base, lotus seat, inverted-bowl `覆钵` dome,
 * 7-ring `相轮` spire & gilded parasol finial.
 */
function buildDunhuangStupa(THREE, materials, { style = 'earth', scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const bodyMat = style === 'white' ? materials.whiteStupa : materials.rammedEarth;

  // 3-step battered octagonal Sumeru plinth (`八角叠涩须弥塔基`)
  const steps = [
    { rTop: 2.05, rBot: 2.28, h: 0.65, y: 0.325 },
    { rTop: 1.68, rBot: 1.88, h: 0.62, y: 0.96 },
    { rTop: 1.42, rBot: 1.56, h: 0.55, y: 1.545 },
  ];
  for (const st of steps) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(st.rTop, st.rBot, st.h, 8),
      bodyMat
    );
    m.position.y = st.y;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);

    const eave = new THREE.Mesh(
      new THREE.CylinderGeometry(st.rTop + 0.14, st.rTop + 0.22, 0.12, 8),
      materials.greyRoofTile
    );
    eave.position.y = st.y + st.h * 0.5;
    g.add(eave);
  }

  // Carved lotus waist (`仰莲塔座`)
  const lotus = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.05, 0.38, 16),
    materials.carvedSandstone
  );
  lotus.position.y = 2.01;
  g.add(lotus);

  // Sculpted LatheGeometry Anda / Inverted-Bowl Stupa Body (`覆钵塔身`)
  const lathePts = [
    new THREE.Vector2(0.0, 2.18),
    new THREE.Vector2(1.12, 2.18),
    new THREE.Vector2(1.24, 2.75),
    new THREE.Vector2(1.20, 3.45),
    new THREE.Vector2(0.98, 4.05),
    new THREE.Vector2(0.56, 4.42),
    new THREE.Vector2(0.0, 4.48),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 20), bodyMat);
  dome.castShadow = true;
  dome.receiveShadow = true;
  g.add(dome);

  // Recessed arched Buddha niche (`壶门佛龛`) facing West toward the grottoes (`-X`)
  const nicheFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.86, 0.62),
    materials.cinnabarTimber
  );
  nicheFrame.position.set(-1.14, 3.12, 0);
  const nicheDark = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.68, 0.44),
    materials.darkAperture
  );
  nicheDark.position.set(-1.16, 3.10, 0);
  g.add(nicheFrame, nicheDark);

  // Square Harmika (`平头十三天须弥刹座`) + 7-tier spire (`相轮`) + gilded sun-moon finial (`日月宝珠`)
  const harmika = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.42, 0.86),
    bodyMat
  );
  harmika.position.y = 4.62;
  g.add(harmika);

  const spireCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.44, 1.55, 14),
    style === 'white' ? materials.buddhaRobeRed : bodyMat
  );
  spireCone.position.y = 5.60;
  spireCone.castShadow = true;
  g.add(spireCone);

  for (let r = 0; r < 6; r++) {
    const rad = 0.44 - r * 0.044;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.042, 6, 16),
      materials.carvedSandstone
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 4.98 + r * 0.22;
    g.add(ring);
  }

  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.38, 0.22, 12),
    materials.gildedFinial
  );
  canopy.position.y = 6.48;
  const jewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    materials.gildedFinial
  );
  jewel.position.y = 6.72;
  g.add(canopy, jewel);

  g.scale.setScalar(scale);
  return g;
}

// ============================================================================
// Stage 1: Sculpted Vertex-AO Mingsha Cliff Massif, Crescent Sand Dunes,
//          Ancient Stupas & Dangquan Golden Poplar Oasis
// (`第一阶段 · 鸣沙千佛断崖、五色流沙刃脊、古佛塔与宕泉胡杨绿洲`)
// ============================================================================
export function buildMingshaCliffAndOasis(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage1_mingsha_cliff_and_oasis';
  const poplarCanopies = [];

  // 1. High-Resolution Sculpted 3D Conglomerate Cliff Massif (`鸣沙山东麓酒泉系砂砾岩断崖`, 192m × 48m)
  //    True displaced geological relief + baked per-vertex AO + clean open grotto portals!
  const zMin = -96.0;
  const zMax = 96.0;
  const yMin = -3.0;
  const yMax = 44.5;
  const segZ = 224;
  const segY = 86;

  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  const tmpCol = new THREE.Color();

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const y = yMin + v * (yMax - yMin);

    // Horizontal Quaternary gravel-bedding shelves (`水平砂砾岩层理台坎`)
    const strataStep =
      Math.sin(y * 0.72) * 0.34 +
      Math.cos(y * 1.65) * 0.16 +
      Math.sin(y * 3.4) * 0.06;

    for (let iz = 0; iz <= segZ; iz++) {
      const u = iz / segZ;
      const z = zMin + u * (zMax - zMin);

      // Multi-octave craggy sandstone relief & vertical erosion gullies (`风蚀岩棱与卸荷冲沟`)
      const gullyWave =
        Math.sin(z * 0.088) * 1.55 +
        Math.cos(z * 0.21 + y * 0.045) * 0.95 +
        Math.sin(z * 0.46 - y * 0.12) * 0.42 +
        Math.cos(z * 0.92 + y * 0.28) * 0.18;

      // Natural protruding rock buttresses between grotto clusters (organic, never BoxGeometry!)
      const flankBoost = Math.pow(clamp01((Math.abs(z) - 52) / 36), 1.4) * 4.2;

      // Overhanging weathered cliff brow (`天然悬挑风蚀岩眉`, Y ∈ [34.5..42.5]),
      // dipping back around Cave 96 (`|z| < 8.5`) so Tier 9 pavilion crowns the cliff cleanly!
      const notCave96 = clamp01((Math.abs(z) - 6.8) / 5.5);
      const browEnv = Math.exp(-Math.pow((y - 38.0) / 3.8, 2)) * notCave96;
      const browOut = browEnv * (1.85 + 0.65 * Math.sin(z * 0.14));

      // Top plateau transition into Mingsha sand dunes (`Y > 40.5`)
      const topRecede = Math.max(0, (y - 40.2) / 4.3) * 2.6;

      // Evaluate proximity to every carved grotto portal in GROTTO_SPECS
      let maxPortalFlatten = 0;
      let maxRimRecess = 0;
      let caveAO = 0;

      for (let gi = 0; gi < GROTTO_SPECS.length; gi++) {
        const g = GROTTO_SPECS[gi];
        const dz = Math.abs(z - g.z);
        const hw = g.w * 0.5;
        if (dz > hw + 3.6) continue;
        const archTop = grottoArchTopY(g, z);
        if (y < g.y - 2.2 || y > archTop + 3.4) continue;

        const normZ = Math.max(0, (dz - hw) / 3.2);
        const normY =
          y < g.y
            ? (g.y - y) / 2.0
            : y > archTop
              ? (y - archTop) / 3.0
              : 0;
        const distRim = Math.hypot(normZ, normY);
        const flatten = Math.exp(-distRim * distRim * 2.8);
        if (flatten > maxPortalFlatten) maxPortalFlatten = flatten;

        // Chiseled inward portal bevel right around the cave mouth (`distRim < 0.45`)
        const bevel = Math.exp(-distRim * distRim * 11.0);
        if (bevel > maxRimRecess) maxRimRecess = bevel;
        caveAO = Math.max(caveAO, Math.exp(-distRim * distRim * 3.5));
      }

      // Flatten cliff face behind Cave 96 (`|z| < 12.8, y < 35`) & Cave 16 Three-Story Pavilion (`|z - 30| < 7.2, y < 14`)
      // so battered red masonry walls & timber eaves socket tightly into the rock!
      const behind96 =
        clamp01(1 - Math.max(0, Math.abs(z) - 10.5) / 3.5) *
        clamp01(1 - Math.max(0, y - 33.5) / 3.5);
      const behind16 =
        clamp01(1 - Math.max(0, Math.abs(z - 30.0) - 5.8) / 2.5) *
        clamp01(1 - Math.max(0, y - 13.0) / 2.5);
      const archFlatten = Math.max(maxPortalFlatten, behind96 * 0.92, behind16 * 0.90);

      let wx =
        CLIFF_FACE_X +
        (gullyWave + strataStep) * (1 - archFlatten * 0.88) +
        flankBoost * (1 - archFlatten) +
        browOut -
        topRecede -
        maxRimRecess * 0.52;

      // Keep rock behind timber pavilions strictly <= CLIFF_FACE_X + 0.12 so zero rock pokes through walls
      if (behind96 > 0.65 || behind16 > 0.65) {
        wx = Math.min(wx, CLIFF_FACE_X + 0.08 - maxRimRecess * 0.45);
      }

      // Undulating natural cliff skyline at top rows
      let wy = y;
      if (iy >= segY - 2) {
        const edgeF = (iy - (segY - 2)) / 2;
        wy += (Math.sin(z * 0.075) * 1.4 + Math.cos(z * 0.19) * 0.7 - (1 - notCave96) * 1.3) * edgeF;
      }

      positions.push(wx, wy, z);
      uvs.push((z - zMin) / 28.0, (wy - yMin) / 22.0);

      // Per-vertex Baked Ambient Occlusion & Desert Sedimentary Tint (`vertexColors`)
      let ao = 1.0;
      // Warm shadow under overhanging cliff brow (`y ∈ [32..36.5]`)
      ao -= Math.exp(-Math.pow((y - 34.8) / 2.8, 2)) * notCave96 * 0.26;
      // Deep warm shadow framing carved grotto portals
      ao -= caveAO * 0.34;
      // Ground contact & erosion gully crevice darkening
      ao -= clamp01(1 - Math.max(0, y) / 4.5) * 0.16;
      ao += clamp01((gullyWave + 1.8) / 3.6) * 0.10 - 0.05;

      // Subtle mineral strata warmth shift with elevation
      const strataWarm = Math.sin(y * 0.42) * 0.045;
      const sunBleach = y > 37.0 ? 0.06 : 0;
      tmpCol.setRGB(
        clamp01(ao * (1.03 + strataWarm + sunBleach)),
        clamp01(ao * (0.98 + strataWarm * 0.6 + sunBleach * 0.8)),
        clamp01(ao * (0.92 + sunBleach * 0.5))
      );
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }

  // Emit triangles, cleanly omitting quads inside any grotto aperture (`100%真开凿洞门`)
  const stride = segZ + 1;
  for (let iy = 0; iy < segY; iy++) {
    const yc = yMin + ((iy + 0.5) / segY) * (yMax - yMin);
    for (let iz = 0; iz < segZ; iz++) {
      const zc = zMin + ((iz + 0.5) / segZ) * (zMax - zMin);

      let insideHole = false;
      for (let gi = 0; gi < GROTTO_SPECS.length; gi++) {
        const g = GROTTO_SPECS[gi];
        if (Math.abs(zc - g.z) < g.w * 0.5 - 0.06) {
          const archY = grottoArchTopY(g, zc);
          if (yc > g.y + 0.04 && yc < archY - 0.04) {
            insideHole = true;
            break;
          }
        }
      }
      if (insideHole) continue;

      const a = iy * stride + iz;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      // Face East (`+X`):
      // a=(y, z), b=(y, z+dz), c=(y+dy, z), d=(y+dy, z+dz)
      // (c - a) = +Y, (b - a) = +Z -> (+Y) × (+Z) = +X!
      indices.push(a, c, d, a, d, b);
    }
  }

  const cliffGeo = new THREE.BufferGeometry();
  cliffGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  cliffGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  cliffGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  cliffGeo.setIndex(indices);
  cliffGeo.computeVertexNormals();

  const cliffFaceMesh = new THREE.Mesh(cliffGeo, materials.cliffRock);
  cliffFaceMesh.castShadow = true;
  cliffFaceMesh.receiveShadow = true;
  group.add(cliffFaceMesh);

  // Solid deep mountain rock mass behind all grottoes (`x < -21.5`) so 360° orbit views remain 100% solid
  const deepCliffMass = new THREE.Mesh(
    new THREE.BoxGeometry(84, 46.0, 210),
    materials.cliffRockDark
  );
  deepCliffMass.position.set(CLIFF_FACE_X - 13.5 - 42.0, 20.5, 0);
  group.add(deepCliffMass);

  // 2. Sculpted Vertex-Colored Mingsha Crescent Sand Dunes (`鸣沙山五色新月形刃脊沙山`)
  const duneSegX = 56;
  const duneSegZ = 84;
  const duneGeo = new THREE.PlaneGeometry(148, 280, duneSegX, duneSegZ);
  duneGeo.rotateX(-Math.PI * 0.5);
  const dPos = duneGeo.attributes.position;
  const dCol = new Float32Array(dPos.count * 3);

  for (let i = 0; i < dPos.count; i++) {
    const wx = CLIFF_FACE_X - 74.2 + dPos.getX(i); // [-156.2, -0.2] -> clamp east edge at cliff brow!
    const clampedX = Math.min(CLIFF_FACE_X - 0.6, wx);
    const wz = dPos.getZ(i);
    const wy = mingshaDuneElevation(clampedX, wz);
    dPos.setXYZ(i, clampedX, wy, wz);

    // Compute slope-aspect shading (`阳坡灿金 · 背风滑落面琥珀赭金`)
    const wyZ = mingshaDuneElevation(clampedX, wz + 0.8);
    const slopeZ = (wyZ - wy) / 0.8;
    const sunlit = clamp01(0.76 + slopeZ * 0.28 + (wy - 40.0) * 0.008);
    dCol[i * 3] = clamp01(sunlit * 1.06);
    dCol[i * 3 + 1] = clamp01(sunlit * 0.96);
    dCol[i * 3 + 2] = clamp01(sunlit * 0.84);
  }
  duneGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  duneGeo.computeVertexNormals();
  const duneMesh = new THREE.Mesh(duneGeo, materials.mingshaSand);
  duneMesh.receiveShadow = true;
  group.add(duneMesh);

  // North & South sweeping desert sand talus ridges embracing the cliff oasis (`南北鸣沙侧翼沙岭`)
  for (const signZ of [-1, 1]) {
    const flankGeo = new THREE.PlaneGeometry(176, 96, 32, 26);
    flankGeo.rotateX(-Math.PI * 0.5);
    const fp = flankGeo.attributes.position;
    const fc = new Float32Array(fp.count * 3);
    for (let i = 0; i < fp.count; i++) {
      const wx = 18 + fp.getX(i);
      const localZ = fp.getZ(i);
      const wz = signZ * (122 + signZ * localZ * 0.96);
      const distOut = Math.max(0, Math.abs(wz) - 76);
      const westLift = wx < CLIFF_FACE_X ? 39.0 : Math.max(0, (CLIFF_FACE_X + 22 - wx) * 0.62);
      const sharpCrest =
        Math.pow(1.0 - Math.abs(Math.sin(wx * 0.036 + wz * 0.028)), 1.4) * 5.6 * clamp01(distOut / 18);
      const duneH = Math.min(28.0, distOut * 0.36) + sharpCrest;
      const wy = TERRACE_Y - 0.35 + Math.max(westLift * 0.72, duneH);
      fp.setXYZ(i, wx, wy, wz);

      const shade = clamp01(0.78 + (wy / 42.0) * 0.24);
      fc[i * 3] = clamp01(shade * 1.04);
      fc[i * 3 + 1] = clamp01(shade * 0.95);
      fc[i * 3 + 2] = clamp01(shade * 0.85);
    }
    flankGeo.setAttribute('color', new THREE.BufferAttribute(fc, 3));
    flankGeo.computeVertexNormals();
    const flankMesh = new THREE.Mesh(flankGeo, materials.mingshaSand);
    flankMesh.receiveShadow = true;
    group.add(flankMesh);
  }

  // 3. Oasis Valley Floor, Meandering Dangquan Riverbed & East Sanwei Foothills (`宕泉河谷与三危山麓`)
  const valleyGeo = new THREE.PlaneGeometry(196, 280, 72, 84);
  valleyGeo.rotateX(-Math.PI * 0.5);
  const vp = valleyGeo.attributes.position;
  const vc = new Float32Array(vp.count * 3);

  for (let i = 0; i < vp.count; i++) {
    const wx = CLIFF_FACE_X + 97.5 + vp.getX(i);
    const wz = vp.getZ(i);
    const rc = riverCenterAtZ(wz);
    const dr = Math.abs(wx - rc);
    let wy = TERRACE_Y - 0.08;
    let bankMoisture = 0;

    if (dr < 8.4) {
      const u = dr / 8.4;
      wy = -1.82 + Math.pow(u, 1.85) * 1.74;
      bankMoisture = (1 - u) * 0.30;
    } else if (wx > 58.0) {
      const dx = wx - 58.0;
      const sanweiCrest =
        Math.pow(1.0 - Math.abs(Math.sin(wz * 0.042 + dx * 0.032)), 1.45) * 4.8 * clamp01(dx / 15.0);
      wy = TERRACE_Y + Math.min(26.0, Math.pow(dx, 1.06) * 0.21) + sanweiCrest;
    } else {
      // Gentle natural oasis micro-undulation outside paved precinct
      const outsidePlaza = clamp01((Math.abs(wz) - 55) / 14);
      wy += Math.sin(wx * 0.08 + wz * 0.06) * 0.35 * outsidePlaza;
    }
    vp.setXYZ(i, wx, wy, wz);

    const shade = clamp01(0.92 - bankMoisture + Math.min(0.10, Math.max(0, wy) * 0.005));
    vc[i * 3] = clamp01(shade * 1.02);
    vc[i * 3 + 1] = clamp01(shade * 0.96);
    vc[i * 3 + 2] = clamp01(shade * 0.88);
  }
  valleyGeo.setAttribute('color', new THREE.BufferAttribute(vc, 3));
  valleyGeo.computeVertexNormals();
  const valleyMesh = new THREE.Mesh(valleyGeo, materials.mingshaSand);
  valleyMesh.receiveShadow = true;
  group.add(valleyMesh);

  // Sacred Grotto Forecourt Sandstone Apron (`窟前礼佛石砌广场与下寺古院墙`)
  const mainApron = new THREE.Mesh(
    new THREE.BoxGeometry(24.0, 0.34, 112),
    materials.sandstonePaving
  );
  mainApron.position.set(3.8, TERRACE_Y - 0.14, 0);
  mainApron.receiveShadow = true;
  group.add(mainApron);

  // Authentic Dunhuang Low Rammed-Earth Precinct Wall with Grey-Tile Coping (`莫高窟窟前夯土古院墙`)
  // Split cleanly at the central ceremonial axis (`z ∈ [-6.8, +6.8]`) and north Cave 16 axis (`z ∈ [26.8, 33.2]`)
  const wallSpans = [
    [-55.0, -7.2],
    [7.2, 26.2],
    [33.8, 55.0],
  ];
  for (const [z0, z1] of wallSpans) {
    const segLen = z1 - z0;
    const midZ = (z0 + z1) * 0.5;
    // Stepped stone river embankment below + rammed-earth parapet wall above
    const embank = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.45, segLen),
      materials.carvedSandstone
    );
    embank.position.set(15.85, TERRACE_Y - 0.62, midZ);
    embank.receiveShadow = true;

    const earthWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 1.38, segLen - 0.3),
      materials.rammedEarth
    );
    earthWall.position.set(15.65, TERRACE_Y + 0.72, midZ);
    earthWall.castShadow = true;
    earthWall.receiveShadow = true;

    const tileCoping = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.22, segLen),
      materials.greyRoofTile
    );
    tileCoping.position.set(15.65, TERRACE_Y + 1.48, midZ);
    tileCoping.castShadow = true;

    // Gate pier caps at each opening end
    for (const ez of [z0, z1]) {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 1.72, 0.82),
        materials.redOchreWall
      );
      pier.position.set(15.65, TERRACE_Y + 0.84, ez);
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 0.38, 4),
        materials.greyRoofTile
      );
      cap.rotation.y = Math.PI * 0.25;
      cap.position.set(15.65, TERRACE_Y + 1.86, ez);
      group.add(pier, cap);
    }

    group.add(embank, earthWall, tileCoping);
  }

  // Dangquan Oasis Stream Water Ribbon (`宕泉河清流`)
  const waterGeo = new THREE.PlaneGeometry(15.2, 276, 10, 72);
  waterGeo.rotateX(-Math.PI * 0.5);
  const wp = waterGeo.attributes.position;
  for (let i = 0; i < wp.count; i++) {
    const lx = wp.getX(i);
    const wz = wp.getZ(i);
    wp.setXYZ(i, riverCenterAtZ(wz) + lx, WATER_Y, wz);
  }
  waterGeo.computeVertexNormals();
  const waterMesh = new THREE.Mesh(waterGeo, materials.oasisWater);
  group.add(waterMesh);

  // 4. Historic Dunhuang Stupa Cluster (`敦煌古佛塔群 · 道士白塔与唐宋夯土舍利塔`)
  const stupaPlacements = [
    { x: 43.5, z: -26.5, style: 'white', scale: 1.08 }, // Iconic Daoshi / Xixia White Stupa on East Oasis Terrace
    { x: 46.8, z: -36.2, style: 'earth', scale: 0.86 },
    { x: 44.2, z: 27.8, style: 'earth', scale: 1.02 },
    { x: 11.2, z: -48.5, style: 'white', scale: 0.82 },
  ];
  for (const sp of stupaPlacements) {
    const stupa = buildDunhuangStupa(THREE, materials, {
      style: sp.style,
      scale: sp.scale,
    });
    stupa.position.set(sp.x, mogaoHeightAt(sp.x, sp.z) - 0.05, sp.z);
    group.add(stupa);
  }

  // 5. Lush Instanced Oasis Reed Clusters along Dangquan Riverbanks (`宕泉沙洲芦苇草丛`)
  const reedBladeGeo = new THREE.ConeGeometry(0.08, 1.35, 4);
  reedBladeGeo.translate(0, 0.65, 0);
  const reedClumps = 34;
  const bladesPerClump = 7;
  const reedInst = new THREE.InstancedMesh(
    reedBladeGeo,
    materials.oasisGrass,
    reedClumps * bladesPerClump
  );
  const rDummy = new THREE.Object3D();
  let rIdx = 0;
  for (let c = 0; c < reedClumps; c++) {
    const rz = -64 + (c / (reedClumps - 1)) * 128;
    if (Math.abs(rz) < 5.5) {
      for (let b = 0; b < bladesPerClump; b++) {
        rDummy.scale.set(0, 0, 0);
        rDummy.updateMatrix();
        reedInst.setMatrixAt(rIdx++, rDummy.matrix);
      }
      continue;
    }
    const side = c % 2 === 0 ? -1 : 1;
    const rx = riverCenterAtZ(rz) + side * (5.4 + hash1(c * 3.7) * 1.6);
    const ry = mogaoHeightAt(rx, rz);
    for (let b = 0; b < bladesPerClump; b++) {
      const ang = (b / bladesPerClump) * Math.PI * 2 + c;
      const dist = hash1(c * 11 + b) * 0.45;
      rDummy.position.set(rx + Math.cos(ang) * dist, ry - 0.1, rz + Math.sin(ang) * dist);
      rDummy.rotation.set(
        (hash1(c * 5 + b) - 0.5) * 0.35,
        ang,
        (hash1(c * 7 + b) - 0.5) * 0.35
      );
      const sc = 0.75 + hash1(c * 13 + b) * 0.55;
      rDummy.scale.set(sc, sc, sc);
      rDummy.updateMatrix();
      reedInst.setMatrixAt(rIdx++, rDummy.matrix);
    }
  }
  reedInst.instanceMatrix.needsUpdate = true;
  reedInst.computeBoundingSphere();
  group.add(reedInst);

  // 6. Multi-Trunk Gnarled Golden Autumn Euphrates Poplar Groves (`苍劲大漠金秋古胡杨林` — 28 trees)
  const leafCardGeo = new THREE.PlaneGeometry(3.3, 3.0, 3, 3);
  {
    const cp = leafCardGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const cx = cp.getX(i);
      const cy = cp.getY(i);
      cp.setZ(i, -0.38 * ((cx * cx + cy * cy) / 2.8));
    }
    leafCardGeo.computeVertexNormals();
  }

  function createEuphratesPoplar(seed, scale = 1.0) {
    const tree = new THREE.Group();
    const h = (7.8 + hash1(seed * 1.7) * 3.8) * scale;
    const leanX = (hash1(seed * 2.9) - 0.5) * 1.6 * scale;
    const leanZ = (hash1(seed * 4.3) - 0.5) * 1.6 * scale;

    // Gnarled ancient primary trunk (`胡杨盘曲主干`)
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.35, 0),
      new THREE.Vector3(leanX * 0.38, h * 0.26, leanZ * 0.28),
      new THREE.Vector3(-leanX * 0.20, h * 0.54, leanZ * 0.56),
      new THREE.Vector3(leanX * 0.48, h * 0.80, leanZ * 0.36),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 12, 0.34 * scale, 8, false);
    const tp = trunkGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const py = tp.getY(i);
      const t = clamp01(py / (h * 0.84));
      const center = trunkCurve.getPoint(t);
      const shrink = 1.15 - t * 0.62;
      tp.setXYZ(
        i,
        center.x + (tp.getX(i) - center.x) * shrink,
        py,
        center.z + (tp.getZ(i) - center.z) * shrink
      );
    }
    trunkGeo.computeVertexNormals();
    const trunkMesh = new THREE.Mesh(trunkGeo, materials.weatheredTimber);
    trunkMesh.castShadow = true;
    tree.add(trunkMesh);

    // Secondary lower forked desert trunk (`双干苍劲胡杨`) on ~60% of trees
    if (hash1(seed * 9.1) > 0.38) {
      const forkAng = hash1(seed * 3.3) * Math.PI * 2;
      const forkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, h * 0.14, 0),
        new THREE.Vector3(Math.cos(forkAng) * 0.9 * scale, h * 0.38, Math.sin(forkAng) * 0.9 * scale),
        new THREE.Vector3(Math.cos(forkAng) * 1.7 * scale, h * 0.64, Math.sin(forkAng) * 1.7 * scale),
      ]);
      const forkGeo = new THREE.TubeGeometry(forkCurve, 8, 0.17 * scale, 6, false);
      const forkMesh = new THREE.Mesh(forkGeo, materials.weatheredTimber);
      forkMesh.castShadow = true;
      tree.add(forkMesh);
    }

    const crownGroup = new THREE.Group();
    crownGroup.position.copy(trunkCurve.getPoint(1.0));

    const boughCount = 5;
    for (let b = 0; b < boughCount; b++) {
      const ang = (b / boughCount) * Math.PI * 2 + hash1(seed + b) * 0.65;
      const reach = (1.65 + hash1(seed * 5 + b) * 1.05) * scale;
      const rise = (1.30 + hash1(seed * 7 + b) * 0.95) * scale;
      const endPt = new THREE.Vector3(Math.cos(ang) * reach, rise, Math.sin(ang) * reach);
      const boughCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.22, 0),
        new THREE.Vector3(endPt.x * 0.55, rise * 0.58, endPt.z * 0.55),
        endPt,
      ]);
      const boughMesh = new THREE.Mesh(
        new THREE.TubeGeometry(boughCurve, 6, 0.11 * scale, 5, false),
        materials.weatheredTimber
      );
      crownGroup.add(boughMesh);

      for (let k = 0; k < 3; k++) {
        const card = new THREE.Mesh(leafCardGeo, materials.poplarFoliage);
        card.scale.setScalar(scale * (0.92 + (k % 2) * 0.16));
        card.position.set(
          endPt.x + (k - 1) * 0.38 * scale,
          endPt.y + 0.26 * scale + (k % 2) * 0.34 * scale,
          endPt.z + ((k + 1) % 2 - 0.5) * 0.38 * scale
        );
        card.rotation.y = ang + (k * Math.PI) / 3;
        card.rotation.x = -0.28 + k * 0.22;
        card.castShadow = true;
        crownGroup.add(card);
      }
    }

    for (let c = 0; c < 4; c++) {
      const crestCard = new THREE.Mesh(leafCardGeo, materials.poplarFoliage);
      crestCard.scale.setScalar(scale * 1.08);
      crestCard.position.set(0, 1.95 * scale + c * 0.18 * scale, 0);
      crestCard.rotation.y = (c * Math.PI) / 4 + 0.35;
      crestCard.rotation.x = 0.20;
      crestCard.castShadow = true;
      crownGroup.add(crestCard);
    }

    tree.add(crownGroup);
    poplarCanopies.push({ group: crownGroup, phase: seed * 1.37 });
    return tree;
  }

  const poplarCoords = [
    // Precinct & West Riverbank Poplars (framing Cave 96 without blocking `|z| < 9.5`)
    [12.2, -13.5, 1.08],
    [13.4, -21.8, 0.94],
    [11.8, -31.0, 1.14],
    [13.2, -41.5, 0.98],
    [12.6, -53.0, 1.05],
    [12.2, 13.8, 1.06],
    [13.5, 22.0, 0.95],
    [12.0, 38.2, 1.12],
    [13.4, 48.0, 0.96],
    [12.8, 58.5, 1.04],
    // East Riverbank Oasis Grove
    [36.5, -10.8, 1.12],
    [39.2, -18.5, 0.96],
    [36.8, -28.0, 1.16],
    [41.0, -39.5, 1.02],
    [37.5, -51.0, 0.94],
    [36.5, 11.2, 1.10],
    [39.5, 19.8, 0.98],
    [37.2, 34.5, 1.15],
    [41.2, 45.0, 1.00],
    [38.0, 56.5, 0.92],
    // Outer Oasis & Stupa Backdrop Poplars
    [48.5, -15.5, 1.05],
    [52.0, -31.5, 0.96],
    [49.5, 16.5, 1.04],
    [53.0, 33.0, 0.95],
    [20.2, -62.0, 1.08],
    [21.0, 63.0, 1.06],
    [56.5, -8.5, 0.90],
    [56.8, 9.2, 0.92],
  ];
  poplarCoords.forEach(([px, pz, sc], idx) => {
    const poplar = createEuphratesPoplar(idx + 1, sc);
    poplar.position.set(px, mogaoHeightAt(px, pz), pz);
    group.add(poplar);
  });

  // Sculpted Stratified Sandstone River Boulders (`宕泉河畔风蚀顽石`)
  const boulderGeoBase = new THREE.DodecahedronGeometry(1.0, 1);
  const boulderSpots = [
    [18.2, -9.2, 1.35, 0.68, 1.05],
    [18.5, 9.8, 1.25, 0.62, 0.98],
    [34.2, -13.8, 1.50, 0.74, 1.15],
    [34.5, 14.8, 1.38, 0.70, 1.08],
    [17.8, -28.5, 1.55, 0.78, 1.20],
    [35.0, 28.2, 1.42, 0.72, 1.05],
    [19.0, 42.5, 1.30, 0.64, 1.00],
    [33.8, -42.0, 1.45, 0.70, 1.12],
  ];
  boulderSpots.forEach(([bx, bz, sx, sy, sz], idx) => {
    const rock = new THREE.Mesh(boulderGeoBase, materials.naturalBoulder);
    rock.scale.set(sx, sy, sz);
    rock.rotation.set(idx * 0.42, idx * 1.15, 0.16);
    rock.position.set(bx, mogaoHeightAt(bx, bz) + sy * 0.34, bz);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  });

  return { group, poplarCanopies };
}

// ============================================================================
// Stage 2: Carved Rock Portal Jambs, Polychrome Grotto Chambers & Trinity Statues
// (`第二阶段 · 北魏隋唐千佛洞窟 · 雕凿石门、覆斗藻井、青绿壁画与彩塑佛坛`)
// ============================================================================
export function buildThousandBuddhaGrottoes(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage2_thousand_buddha_grottoes';

  // Sculpted Polychrome Tang Buddhist Trinity (`一佛二弟子二菩萨彩塑佛坛`)
  function createGrottoTrinity(scale = 1.0) {
    const triad = new THREE.Group();

    // Molded Sumeru altar (`束腰仰覆莲须弥佛坛`)
    const altarBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.48 * scale, 0.18 * scale, 2.35 * scale),
      materials.carvedSandstone
    );
    altarBase.position.y = 0.09 * scale;
    const altarWaist = new THREE.Mesh(
      new THREE.BoxGeometry(1.28 * scale, 0.20 * scale, 2.12 * scale),
      materials.paintedBeam
    );
    altarWaist.position.y = 0.28 * scale;
    const altarTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.52 * scale, 0.14 * scale, 2.40 * scale),
      materials.carvedSandstone
    );
    altarTop.position.y = 0.45 * scale;
    triad.add(altarBase, altarWaist, altarTop);

    // Central Seated Buddha on Lotus Pedestal (`主尊莲台结跏趺坐佛`)
    const lotus = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48 * scale, 0.38 * scale, 0.24 * scale, 14),
      materials.buddhaGold
    );
    lotus.position.y = 0.64 * scale;

    const knees = new THREE.Mesh(
      new THREE.SphereGeometry(0.48 * scale, 14, 10),
      materials.buddhaRobeRed
    );
    knees.scale.set(0.75, 0.42, 1.12);
    knees.position.y = 0.84 * scale;

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26 * scale, 0.34 * scale, 0.62 * scale, 14),
      materials.buddhaRobeRed
    );
    torso.scale.set(0.78, 1.0, 1.15);
    torso.position.y = 1.26 * scale;

    const chestGold = new THREE.Mesh(
      new THREE.SphereGeometry(0.20 * scale, 10, 8),
      materials.buddhaSkinGold
    );
    chestGold.scale.set(0.65, 1.1, 0.9);
    chestGold.position.set(0.10 * scale, 1.34 * scale, 0);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.21 * scale, 14, 12),
      materials.buddhaSkinGold
    );
    head.scale.set(0.95, 1.10, 0.96);
    head.position.y = 1.76 * scale;

    const ushnisha = new THREE.Mesh(
      new THREE.SphereGeometry(0.11 * scale, 10, 8),
      materials.darkBronze
    );
    ushnisha.position.y = 1.96 * scale;

    // Layered Flame Mandorla (`火焰宝相背光`)
    const outerHalo = new THREE.Mesh(
      new THREE.CircleGeometry(0.72 * scale, 18),
      materials.buddhaRobeTeal
    );
    outerHalo.rotation.y = Math.PI * 0.5;
    outerHalo.position.set(-0.28 * scale, 1.46 * scale, 0);

    const innerHalo = new THREE.Mesh(
      new THREE.CircleGeometry(0.52 * scale, 16),
      materials.buddhaGold
    );
    innerHalo.rotation.y = Math.PI * 0.5;
    innerHalo.position.set(-0.26 * scale, 1.54 * scale, 0);

    triad.add(lotus, knees, torso, chestGold, head, ushnisha, outerHalo, innerHalo);

    // Flanking Standing Bodhisattvas (`胁侍菩萨`)
    for (const sz of [-1, 1]) {
      const bLotus = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22 * scale, 0.19 * scale, 0.16 * scale, 12),
        materials.buddhaGold
      );
      bLotus.position.set(0.14 * scale, 0.60 * scale, sz * 0.76 * scale);

      const bSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13 * scale, 0.20 * scale, 0.58 * scale, 12),
        materials.buddhaRobeTeal
      );
      bSkirt.position.set(0.14 * scale, 0.96 * scale, sz * 0.76 * scale);

      const bTorso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15 * scale, 0.12 * scale, 0.44 * scale, 12),
        materials.buddhaSkinGold
      );
      bTorso.rotation.x = sz * 0.08;
      bTorso.position.set(0.14 * scale, 1.44 * scale, sz * 0.76 * scale);

      const bHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.13 * scale, 12, 10),
        materials.buddhaSkinGold
      );
      bHead.position.set(0.14 * scale, 1.78 * scale, sz * 0.76 * scale);

      const bCrown = new THREE.Mesh(
        new THREE.ConeGeometry(0.09 * scale, 0.18 * scale, 8),
        materials.gildedFinial
      );
      bCrown.position.set(0.14 * scale, 1.94 * scale, sz * 0.76 * scale);

      const bHalo = new THREE.Mesh(
        new THREE.CircleGeometry(0.28 * scale, 14),
        materials.buddhaGold
      );
      bHalo.rotation.y = Math.PI * 0.5;
      bHalo.position.set(-0.04 * scale, 1.76 * scale, sz * 0.76 * scale);

      triad.add(bLotus, bSkirt, bTorso, bHead, bCrown, bHalo);
    }

    return triad;
  }

  // Build carved rock portal jambs & interior fresco chambers for every grotto in GROTTO_SPECS
  for (const g of GROTTO_SPECS) {
    const chamber = new THREE.Group();
    const xFront = CLIFF_FACE_X;
    const xBack = CLIFF_FACE_X - g.depth;
    const xMid = (xFront + xBack) * 0.5;
    const yMid = g.y + g.h * 0.5;

    // 1. Sculpted 3D Rock-Cut Portal Collar (`真开凿砂砾岩洞口石券门框`)
    //    Seals the transition between the displaced 3D cliff mesh and the recessed cave chamber!
    if (g.type !== 'colossal') {
      const jambDepth = 1.65;
      const jambThick = 0.52;
      for (const sz of [-1, 1]) {
        const jamb = new THREE.Mesh(
          new THREE.BoxGeometry(jambDepth, g.h + 0.5, jambThick),
          materials.cliffRockDark
        );
        jamb.position.set(xFront - 0.55, yMid, g.z + sz * (g.w * 0.5 + jambThick * 0.42));
        jamb.castShadow = true;
        jamb.receiveShadow = true;
        chamber.add(jamb);
      }
      const rockLintel = new THREE.Mesh(
        new THREE.BoxGeometry(jambDepth + 0.18, 0.68, g.w + jambThick * 2),
        materials.cliffRockDark
      );
      rockLintel.position.set(xFront - 0.52, g.y + g.h + 0.24, g.z);
      rockLintel.castShadow = true;
      chamber.add(rockLintel);

      // Traditional recessed timber cave door frame (`唐宋木构窟门边框`) inside the rock portal
      for (const sz of [-1, 1]) {
        const woodPost = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, g.h * 0.88, 0.18),
          materials.cinnabarTimber
        );
        woodPost.position.set(xFront - 0.32, g.y + g.h * 0.44, g.z + sz * (g.w * 0.5 - 0.10));
        chamber.add(woodPost);
      }
      const woodHeader = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.22, g.w),
        materials.paintedBeam
      );
      woodHeader.position.set(xFront - 0.32, g.y + g.h * 0.88, g.z);
      chamber.add(woodHeader);
    }

    // 2. Chamber floor, polychrome Sutra fresco walls & coffered Zaojing ceiling (`覆斗顶三兔莲花藻井`)
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(g.depth + 0.5, 0.24, g.w + 0.6),
      materials.sandstonePaving
    );
    floor.position.set(xMid, g.y - 0.11, g.z);
    chamber.add(floor);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(g.w + 0.5, g.h + 0.4),
      materials.frescoWall
    );
    backWall.rotation.y = Math.PI * 0.5;
    backWall.position.set(xBack + 0.06, yMid, g.z);
    chamber.add(backWall);

    for (const sz of [-1, 1]) {
      const sideWall = new THREE.Mesh(
        new THREE.PlaneGeometry(g.depth + 0.4, g.h + 0.4),
        materials.frescoWall
      );
      sideWall.rotation.y = sz > 0 ? Math.PI : 0;
      sideWall.position.set(xMid, yMid, g.z + sz * (g.w * 0.5 + 0.05));
      chamber.add(sideWall);
    }

    // Truncated pyramidal `覆斗顶` coffered ceiling
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(g.depth + 0.4, g.w + 0.5),
      materials.zaojingCeiling
    );
    ceiling.rotation.x = Math.PI * 0.5;
    ceiling.position.set(xMid, g.y + g.h + 0.05, g.z);
    chamber.add(ceiling);

    // 3. Populate Shrine Statues & Cave 17 Sutra Bundles
    if (g.type === 'shrine' || g.type === 'song_porch') {
      const sc = Math.min(g.w / 3.3, g.h / 3.5);
      const trinity = createGrottoTrinity(sc);
      trinity.position.set(xBack + 1.15, g.y, g.z);
      chamber.add(trinity);
    } else if (g.type === 'library') {
      const mainTriad = createGrottoTrinity(1.32);
      mainTriad.position.set(xBack + 1.55, g.y, g.z);
      chamber.add(mainTriad);

      // Famous Cave 17 Library Cave North-Wall Secret Portal & Stacked Dunhuang Manuscripts (`第17窟藏经洞秘室与遗书经卷`)
      const portalFrame = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 2.35, 0.22),
        materials.cinnabarTimber
      );
      portalFrame.position.set(xFront - 2.35, g.y + 1.18, g.z + g.w * 0.5 - 0.12);
      const portalDark = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 1.98, 0.26),
        materials.darkAperture
      );
      portalDark.position.set(xFront - 2.35, g.y + 1.05, g.z + g.w * 0.5 - 0.10);
      chamber.add(portalFrame, portalDark);

      const scrollGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.76, 8);
      scrollGeo.rotateZ(Math.PI * 0.5);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          const scroll = new THREE.Mesh(
            scrollGeo,
            (r + c) % 3 === 0 ? materials.buddhaRobeRed : materials.buddhaGold
          );
          scroll.position.set(
            xFront - 1.80 - c * 0.44,
            g.y + 0.16 + r * 0.21,
            g.z + g.w * 0.5 - 0.52
          );
          chamber.add(scroll);
        }
      }
    }

    group.add(chamber);
  }

  return { group };
}

// ============================================================================
// Stage 3: Sculpted 35.5m Colossal Seated Maitreya Buddha (`第96窟北大像`)
// (`第三阶段 · 唐延载二年 695 · 35.5米石胎泥塑善跏趺倚坐弥勒大佛精雕造像`)
// ============================================================================
export function buildColossalMaitreyaBuddha(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage3_colossal_maitreya_buddha';

  const buddha = new THREE.Group();
  buddha.position.set(-14.6, 0.25, 0);

  // 1. Sculpted Sumeru Throne & Twin 3D Lotus-Petal Foot Pedestals (`须弥高座与立体贴金仰莲足台`)
  const throneBase = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 1.4, 9.6),
    materials.carvedSandstone
  );
  throneBase.position.set(-1.5, 0.7, 0);
  const throneWaist = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 11.4, 8.8),
    materials.carvedSandstone
  );
  throneWaist.position.set(-1.65, 7.1, 0);
  const throneCushion = new THREE.Mesh(
    new THREE.BoxGeometry(5.9, 1.2, 9.4),
    materials.paintedBeam
  );
  throneCushion.position.set(-1.45, 13.3, 0);
  buddha.add(throneBase, throneWaist, throneCushion);

  // Instanced 3D Pointed Lotus Petals (`立体仰莲瓣`) around both footrests
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.28, 0.35, 0.22, 0.82);
  petalShape.quadraticCurveTo(0, 1.12, 0, 1.12);
  petalShape.quadraticCurveTo(0, 1.12, -0.22, 0.82);
  petalShape.quadraticCurveTo(-0.28, 0.35, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  petalGeo.translate(0, 0, -0.07);

  const petalsPerFoot = 16;
  const petalInst = new THREE.InstancedMesh(petalGeo, materials.buddhaGold, petalsPerFoot * 2);
  const pDummy = new THREE.Object3D();
  let pIdx = 0;

  for (const sz of [-1, 1]) {
    const fz = sz * 2.30;
    const fx = 2.70;
    const footCore = new THREE.Mesh(
      new THREE.CylinderGeometry(1.58, 1.22, 1.08, 20),
      materials.buddhaGold
    );
    footCore.position.set(fx, 0.54, fz);
    buddha.add(footCore);

    for (let p = 0; p < petalsPerFoot; p++) {
      const ang = (p / petalsPerFoot) * Math.PI * 2;
      pDummy.position.set(
        fx + Math.cos(ang) * 1.42,
        0.12,
        fz + Math.sin(ang) * 1.42
      );
      pDummy.rotation.set(0, -ang + Math.PI * 0.5, 0);
      pDummy.rotateX(-0.26);
      pDummy.updateMatrix();
      petalInst.setMatrixAt(pIdx++, pDummy.matrix);
    }

    // Anatomically sculpted bare Tang Buddha Foot & 5 Toes (`丰满佛足与十趾`)
    const instep = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 14, 10),
      materials.buddhaSkinGold
    );
    instep.scale.set(1.38, 0.56, 0.74);
    instep.position.set(fx + 0.12, 1.32, fz);
    buddha.add(instep);

    for (let toe = 0; toe < 5; toe++) {
      const tz = fz + (toe - 2) * 0.24 * -sz;
      const rToe = toe === 0 ? 0.18 : 0.145 - toe * 0.01;
      const toeMesh = new THREE.Mesh(
        new THREE.SphereGeometry(rToe, 10, 8),
        materials.buddhaSkinGold
      );
      toeMesh.scale.set(1.45, 0.78, 0.92);
      toeMesh.position.set(fx + 1.24 - toe * 0.04, 1.22, tz);
      buddha.add(toeMesh);
    }

    // Sculpted Pendent Lower Leg, Draped Kasaya Cuff, Rounded Knee & Thigh (`善跏趺倚坐双胫`)
    const ankle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.68, 1.4, 14),
      materials.buddhaSkinGold
    );
    ankle.position.set(2.32, 2.05, fz);

    const shinPts = [
      new THREE.Vector2(0.88, 2.5),
      new THREE.Vector2(1.26, 4.2),
      new THREE.Vector2(1.34, 7.8),
      new THREE.Vector2(1.28, 11.4),
      new THREE.Vector2(1.36, 13.1),
    ];
    const shin = new THREE.Mesh(new THREE.LatheGeometry(shinPts, 18), materials.buddhaRobeRed);
    shin.position.set(2.22, 0, fz);

    const knee = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 16, 14),
      materials.buddhaRobeRed
    );
    knee.position.set(2.22, 13.25, fz);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(1.32, 2.8, 8, 14),
      materials.buddhaRobeRed
    );
    thigh.rotation.z = Math.PI * 0.44;
    thigh.position.set(0.60, 13.65, sz * 2.18);

    buddha.add(ankle, shin, knee, thigh);

    // Curved U-fold drapery ribs across each shin (`双胫U形衣纹褶皱`)
    for (let fold = 0; fold < 4; fold++) {
      const fy = 4.6 + fold * 2.1;
      const foldCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.15, fy + 0.9, fz - 1.18),
        new THREE.Vector3(3.52, fy, fz),
        new THREE.Vector3(2.15, fy + 0.9, fz + 1.18),
      ]);
      const foldTube = new THREE.Mesh(
        new THREE.TubeGeometry(foldCurve, 12, 0.085, 6, false),
        materials.buddhaGold
      );
      buddha.add(foldTube);
    }
  }
  petalInst.instanceMatrix.needsUpdate = true;
  petalInst.computeBoundingSphere();
  buddha.add(petalInst);

  // Central Cascading Kasaya Sash & Pleats between Knees (`双膝间悬裳博带`)
  const apronPts = [
    new THREE.Vector3(1.85, 13.6, 0),
    new THREE.Vector3(2.45, 9.8, 0),
    new THREE.Vector3(2.35, 5.2, 0),
    new THREE.Vector3(2.15, 2.2, 0),
  ];
  const apronMain = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(apronPts), 14, 0.92, 10, false),
    materials.buddhaRobeTeal
  );
  apronMain.scale.set(0.45, 1.0, 1.35);
  buddha.add(apronMain);

  // 2. Sculpted Contoured Tang Torso, Gilded Chest & Jeweled Pectoral (`盛唐丰满胸臆与贴金璎珞`)
  const torsoPts = [
    new THREE.Vector2(0.1, 13.5),
    new THREE.Vector2(2.85, 14.0),
    new THREE.Vector2(2.45, 17.2),
    new THREE.Vector2(2.95, 20.8),
    new THREE.Vector2(3.22, 23.6),
    new THREE.Vector2(2.35, 25.4),
    new THREE.Vector2(0.1, 25.8),
  ];
  const torsoMesh = new THREE.Mesh(
    new THREE.LatheGeometry(torsoPts, 24),
    materials.buddhaRobeRed
  );
  torsoMesh.scale.set(0.74, 1.0, 1.24);
  torsoMesh.position.set(-0.32, 0, 0);
  buddha.add(torsoMesh);

  // Open Gilded Chest & Abdomen (`袒胸贴金肌理`) + Jeweled Tang Necklace (`宝相璎珞`)
  const bareChest = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 18, 14),
    materials.buddhaSkinGold
  );
  bareChest.scale.set(0.68, 1.48, 0.92);
  bareChest.position.set(0.95, 21.8, 0);
  buddha.add(bareChest);

  const collarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 24.8, -1.65),
    new THREE.Vector3(2.18, 22.8, -0.85),
    new THREE.Vector3(2.42, 22.1, 0.0),
    new THREE.Vector3(2.18, 22.8, 0.85),
    new THREE.Vector3(0.45, 24.8, 1.65),
  ]);
  const necklace = new THREE.Mesh(
    new THREE.TubeGeometry(collarCurve, 18, 0.13, 8, false),
    materials.gildedFinial
  );
  buddha.add(necklace);

  // Sweeping U-looped Kasaya Collar Folds (`褒衣博带垂领衣纹`)
  for (let k = 0; k < 4; k++) {
    const dropY = 20.6 - k * 1.45;
    const widthZ = 1.95 + k * 0.28;
    const uFold = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.35, 24.6 - k * 0.3, -widthZ),
      new THREE.Vector3(2.12 - k * 0.04, dropY, -widthZ * 0.45),
      new THREE.Vector3(2.32 - k * 0.04, dropY - 0.55, 0),
      new THREE.Vector3(2.12 - k * 0.04, dropY, widthZ * 0.45),
      new THREE.Vector3(0.35, 24.6 - k * 0.3, widthZ),
    ]);
    const foldMesh = new THREE.Mesh(
      new THREE.TubeGeometry(uFold, 18, 0.11, 7, false),
      k % 2 === 0 ? materials.buddhaGold : materials.buddhaRobeTeal
    );
    buddha.add(foldMesh);
  }

  // Broad Rounded Tang Shoulders (`丰肩圆臂`)
  for (const sz of [-1, 1]) {
    const shoulder = new THREE.Mesh(
      new THREE.SphereGeometry(1.48, 14, 12),
      materials.buddhaRobeRed
    );
    shoulder.position.set(-0.15, 23.9, sz * 3.15);
    buddha.add(shoulder);
  }

  // 3. Gracefully Sculpted Mudra Arms & Five-Fingered Hands (`施无畏印右掌与抚膝与愿左掌`)
  // Right Arm (South, z < 0): Abhaya / Vitarka Mudra raised before chest
  const rArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 23.6, -3.35),
    new THREE.Vector3(0.65, 20.2, -3.65),
    new THREE.Vector3(2.25, 21.2, -3.05),
  ]);
  const rSleeve = new THREE.Mesh(
    new THREE.TubeGeometry(rArmCurve, 14, 0.86, 12, false),
    materials.buddhaRobeTeal
  );
  const rHandPalm = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 12, 10),
    materials.buddhaSkinGold
  );
  rHandPalm.scale.set(0.48, 1.15, 0.88);
  rHandPalm.position.set(2.68, 21.85, -2.92);
  buddha.add(rSleeve, rHandPalm);

  for (let f = 0; f < 5; f++) {
    const finger = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.095, f === 0 ? 0.55 : 0.88 - Math.abs(f - 2) * 0.10, 4, 8),
      materials.buddhaSkinGold
    );
    if (f === 0) {
      finger.position.set(2.74, 21.75, -2.38);
      finger.rotation.x = -0.45;
    } else {
      finger.position.set(2.72, 22.65 - Math.abs(f - 2.5) * 0.06, -2.56 - (f - 1) * 0.22);
    }
    buddha.add(finger);
  }

  // Left Arm (North, z > 0): Resting calmly toward left knee (`与愿印`)
  const lArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 23.6, 3.35),
    new THREE.Vector3(0.85, 19.0, 3.50),
    new THREE.Vector3(2.55, 15.2, 2.55),
  ]);
  const lSleeve = new THREE.Mesh(
    new THREE.TubeGeometry(lArmCurve, 14, 0.84, 12, false),
    materials.buddhaRobeTeal
  );
  const lHandPalm = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 12, 10),
    materials.buddhaSkinGold
  );
  lHandPalm.scale.set(1.25, 0.44, 0.88);
  lHandPalm.position.set(3.05, 14.72, 2.38);
  buddha.add(lSleeve, lHandPalm);

  for (let f = 0; f < 5; f++) {
    const finger = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.09, 0.72 - Math.abs(f - 2) * 0.08, 4, 8),
      materials.buddhaSkinGold
    );
    finger.rotation.z = Math.PI * 0.42;
    finger.position.set(3.72, 14.58, 1.98 + f * 0.20);
    buddha.add(finger);
  }

  // 4. Finely Sculpted Serene Tang Maitreya Head (`盛唐丰颐广额慈悲佛首`, y = 26.2..32.4)
  //    Framed cleanly by Tier 8's tall open viewing portal (`allFaceVisible === true`)!
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(1.28, 1.46, 1.75, 20),
    materials.buddhaSkinGold
  );
  neck.position.set(-0.10, 26.25, 0);
  // Three auspicious neck lines (`三道颈纹`)
  for (let n = 0; n < 2; n++) {
    const neckRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.34 - n * 0.03, 0.035, 6, 18, Math.PI),
      materials.buddhaGold
    );
    neckRing.rotation.x = Math.PI * 0.5;
    neckRing.rotation.z = -Math.PI * 0.5;
    neckRing.position.set(-0.08, 26.05 + n * 0.34, 0);
    buddha.add(neckRing);
  }

  // Contoured Tang Face Lathe (`丰颐满月面相`)
  const headPts = [
    new THREE.Vector2(0.0, 26.75),
    new THREE.Vector2(1.42, 26.95),
    new THREE.Vector2(2.18, 27.65), // full Tang jaw & cheeks
    new THREE.Vector2(2.36, 28.65),
    new THREE.Vector2(2.32, 29.85),
    new THREE.Vector2(2.05, 30.85),
    new THREE.Vector2(1.35, 31.45),
    new THREE.Vector2(0.0, 31.65),
  ];
  const head = new THREE.Mesh(
    new THREE.LatheGeometry(headPts, 28),
    materials.buddhaSkinGold
  );
  head.scale.set(0.96, 1.0, 0.98);
  head.position.set(0.05, 0, 0);
  buddha.add(neck, head);

  // Forehead Urna Jewel (`眉间白毫`)
  const urna = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    materials.gildedFinial
  );
  urna.position.set(2.26, 29.92, 0);
  buddha.add(urna);

  // Arched Tang Eyebrows (`修长弯月眉`) & Serene Half-Closed Downcast Eyelids (`慈目垂视`)
  for (const sz of [-1, 1]) {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.24, 29.68, sz * 0.16),
      new THREE.Vector3(2.26, 29.86, sz * 0.62),
      new THREE.Vector3(2.02, 29.62, sz * 1.12),
    ]);
    const brow = new THREE.Mesh(
      new THREE.TubeGeometry(browCurve, 10, 0.048, 6, false),
      materials.darkBronze
    );

    const upperLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 12, 10),
      materials.buddhaSkinGold
    );
    upperLid.scale.set(0.45, 0.34, 1.15);
    upperLid.position.set(2.18, 29.36, sz * 0.64);

    const eyeSlit = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.055, 0.56),
      materials.darkBronze
    );
    eyeSlit.position.set(2.28, 29.26, sz * 0.64);
    eyeSlit.rotation.x = sz * 0.08;

    buddha.add(brow, upperLid, eyeSlit);
  }

  // Smooth Anatomical Nose Bridge & Nostrils (`端庄直鼻` — zero raw cone!)
  const noseBridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.22, 29.65, 0),
    new THREE.Vector3(2.44, 29.10, 0),
    new THREE.Vector3(2.54, 28.62, 0),
    new THREE.Vector3(2.36, 28.48, 0),
  ]);
  const noseBridge = new THREE.Mesh(
    new THREE.TubeGeometry(noseBridgeCurve, 10, 0.18, 10, false),
    materials.buddhaSkinGold
  );
  noseBridge.scale.set(1.0, 1.0, 0.88);
  buddha.add(noseBridge);

  for (const sz of [-1, 1]) {
    const nostril = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      materials.buddhaSkinGold
    );
    nostril.position.set(2.38, 28.56, sz * 0.19);
    buddha.add(nostril);
  }

  // Serene Smiling Tang Lips & Dimpled Chin (`朱唇含笑与丰润下颏`)
  const upperLip = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 8),
    materials.buddhaRobeRed
  );
  upperLip.scale.set(0.42, 0.24, 1.18);
  upperLip.position.set(2.28, 28.14, 0);

  const lowerLip = new THREE.Mesh(
    new THREE.SphereGeometry(0.30, 12, 8),
    materials.buddhaRobeRed
  );
  lowerLip.scale.set(0.44, 0.26, 1.06);
  lowerLip.position.set(2.26, 27.98, 0);

  const chin = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 12, 10),
    materials.buddhaSkinGold
  );
  chin.scale.set(0.55, 0.62, 0.95);
  chin.position.set(2.05, 27.45, 0);
  buddha.add(upperLip, lowerLip, chin);

  // Elongated Pierced Wisdom Ears (`长耳垂肩`)
  for (const sz of [-1, 1]) {
    const earCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.25, 29.55, sz * 2.24),
      new THREE.Vector3(0.32, 28.45, sz * 2.38),
      new THREE.Vector3(0.38, 27.15, sz * 2.26),
    ]);
    const ear = new THREE.Mesh(
      new THREE.TubeGeometry(earCurve, 10, 0.26, 10, false),
      materials.buddhaSkinGold
    );
    buddha.add(ear);
  }

  // Indigo-Bronze Cranial Hair Cap, Ushnisha & 96 Instanced 3D Spiral `螺发` Curls!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(2.38, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54),
    materials.darkBronze
  );
  hairCap.scale.set(0.97, 1.05, 0.99);
  hairCap.rotation.z = 0.24;
  hairCap.position.set(-0.06, 29.52, 0);

  const ushnisha = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 18, 14),
    materials.darkBronze
  );
  ushnisha.scale.set(0.96, 0.86, 0.96);
  ushnisha.position.set(-0.14, 32.02, 0);

  // Ushnisha wisdom jewel (`肉髻髻珠`)
  const ushnishaJewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 8),
    materials.gildedFinial
  );
  ushnishaJewel.position.set(0.76, 31.78, 0);
  buddha.add(hairCap, ushnisha, ushnishaJewel);

  const curlGeo = new THREE.SphereGeometry(0.20, 7, 6);
  const curlCount = 96;
  const curlInst = new THREE.InstancedMesh(curlGeo, materials.darkBronze, curlCount);
  const cDummy = new THREE.Object3D();
  for (let i = 0; i < curlCount; i++) {
    if (i < 72) {
      const u = (i + 0.5) / 72;
      const phi = Math.acos(1 - u * 0.85);
      const theta = i * 2.39996;
      const cx = Math.sin(phi) * Math.cos(theta) * 2.32;
      const cy = Math.cos(phi) * 2.44;
      const cz = Math.sin(phi) * Math.sin(theta) * 2.36;
      // Keep forehead clear below hairline (`cx > 1.65 && cy < 0.95`)
      const pushBack = cx > 1.45 && cy < 1.05 ? -0.65 : 0;
      cDummy.position.set(cx + pushBack - 0.08, 29.52 + cy, cz);
    } else {
      const k = i - 72;
      const u = (k + 0.5) / 24;
      const phi = Math.acos(1 - u * 0.95);
      const theta = k * 2.39996;
      cDummy.position.set(
        -0.14 + Math.sin(phi) * Math.cos(theta) * 1.04,
        32.02 + Math.cos(phi) * 0.92,
        Math.sin(phi) * Math.sin(theta) * 1.04
      );
    }
    cDummy.updateMatrix();
    curlInst.setMatrixAt(i, cDummy.matrix);
  }
  curlInst.instanceMatrix.needsUpdate = true;
  curlInst.computeBoundingSphere();
  buddha.add(curlInst);

  // 5. Sculpted 3D Multi-Ring Gilded Flame & Lotus Mandorla (`立体火焰纹背光与宝相莲花头光`)
  const mandorlaGroup = new THREE.Group();
  mandorlaGroup.position.set(-4.55, 0, 0);

  const outerBodyRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.15, 0.22, 10, 36),
    materials.gildedFinial
  );
  outerBodyRing.rotation.y = Math.PI * 0.5;
  outerBodyRing.position.set(0.05, 21.6, 0);

  const bodyHaloDisc = new THREE.Mesh(
    new THREE.RingGeometry(3.2, 6.05, 36),
    materials.buddhaRobeTeal
  );
  bodyHaloDisc.rotation.y = Math.PI * 0.5;
  bodyHaloDisc.position.set(0, 21.6, 0);

  const headNimbusDisc = new THREE.Mesh(
    new THREE.CircleGeometry(4.45, 36),
    materials.buddhaGold
  );
  headNimbusDisc.rotation.y = Math.PI * 0.5;
  headNimbusDisc.position.set(0.10, 29.35, 0);

  const headLotusRing = new THREE.Mesh(
    new THREE.RingGeometry(2.55, 3.72, 32),
    materials.buddhaRobeRed
  );
  headLotusRing.rotation.y = Math.PI * 0.5;
  headLotusRing.position.set(0.15, 29.35, 0);

  const headOuterTorus = new THREE.Mesh(
    new THREE.TorusGeometry(4.45, 0.18, 10, 32),
    materials.gildedFinial
  );
  headOuterTorus.rotation.y = Math.PI * 0.5;
  headOuterTorus.position.set(0.16, 29.35, 0);

  mandorlaGroup.add(outerBodyRing, bodyHaloDisc, headNimbusDisc, headLotusRing, headOuterTorus);

  // 24 Instanced 3D Gilded Flame Tongues (`立体贴金火焰纹`) radiating around the head nimbus
  const flameGeo = new THREE.ConeGeometry(0.24, 0.92, 5);
  const flameCount = 24;
  const flameInst = new THREE.InstancedMesh(flameGeo, materials.gildedFinial, flameCount);
  const fDummy = new THREE.Object3D();
  for (let i = 0; i < flameCount; i++) {
    const ang = (i / flameCount) * Math.PI * 2;
    const fz = Math.cos(ang) * 4.82;
    const fy = 29.35 + Math.sin(ang) * 4.82;
    fDummy.position.set(0.16, fy, fz);
    fDummy.rotation.set(-ang + Math.PI * 0.5, 0, 0);
    fDummy.updateMatrix();
    flameInst.setMatrixAt(i, fDummy.matrix);
  }
  flameInst.instanceMatrix.needsUpdate = true;
  flameInst.computeBoundingSphere();
  mandorlaGroup.add(flameInst);

  buddha.add(mandorlaGroup);
  group.add(buddha);

  return { group };
}

// ============================================================================
// Stage 4: Nine-Story Pavilion Lower Four Tiers, Grand Portico & Battered Red Walls
// (`第四阶段 · 依崖构木 · 高耸梯形收分大红墙、底层五间重檐抱厦与下四层飞檐`)
// ============================================================================
export const NINE_STORY_TIERS = [
  // Tiers 1..4 (Stage 4) — nestled cleanly between the continuous battered red masonry flanking walls
  { tier: 1, y0: 0.52, h: 4.55, projX: 9.40, nextProjX: 8.20, spanZ: 17.5, eaveOverX: 2.35, eaveOverZ: -0.15, riseY: 0.64, openBay: true },
  { tier: 2, y0: 5.07, h: 4.15, projX: 8.20, nextProjX: 7.10, spanZ: 15.9, eaveOverX: 2.20, eaveOverZ: -0.15, riseY: 0.62, openBay: false },
  { tier: 3, y0: 9.22, h: 3.95, projX: 7.10, nextProjX: 6.10, spanZ: 14.3, eaveOverX: 2.05, eaveOverZ: -0.15, riseY: 0.60, openBay: false },
  { tier: 4, y0: 13.17, h: 3.85, projX: 6.10, nextProjX: 5.20, spanZ: 12.8, eaveOverX: 1.95, eaveOverZ: -0.15, riseY: 0.58, openBay: true },
  // Tiers 5..8 (Stage 5) — Tier 8 emerges above the battered red walls with full 4-sided flying eaves
  { tier: 5, y0: 17.02, h: 3.68, projX: 5.20, nextProjX: 4.40, spanZ: 11.3, eaveOverX: 1.85, eaveOverZ: -0.15, riseY: 0.56, openBay: false },
  { tier: 6, y0: 20.70, h: 3.58, projX: 4.40, nextProjX: 3.70, spanZ: 9.9, eaveOverX: 1.78, eaveOverZ: -0.15, riseY: 0.54, openBay: true },
  { tier: 7, y0: 24.28, h: 3.08, projX: 3.70, nextProjX: 3.15, spanZ: 8.6, eaveOverX: 1.72, eaveOverZ: -0.15, riseY: 0.52, openBay: true },
  { tier: 8, y0: 27.36, h: 4.64, projX: 3.15, nextProjX: 2.55, spanZ: 8.3, eaveOverX: 1.85, eaveOverZ: 2.10, riseY: 0.68, openBay: true },
];

// Exact inner Z boundary of the continuous battered red masonry flanking walls (`y ∈ [0.52, 27.36]`)
function nineStoryRedWallInnerZ(y) {
  const t = clamp01((y - 0.52) / (27.36 - 0.52));
  return 9.65 + (4.45 - 9.65) * t;
}

function buildNineStoryTierBody(THREE, materials, spec) {
  const tierGroup = new THREE.Group();
  const xRear = CLIFF_FACE_X;
  const xFront = CLIFF_FACE_X + spec.projX;
  const hz = spec.spanZ * 0.5;
  const nextY0 = spec.y0 + spec.h;

  // Waist-eave (`平坐腰檐`) sits below `nextY0` and starts just forward of the upper tier's Pingzuo balustrade
  // so zero upper-tier columns, decks, or railings intersect the lower tier's swept roof tiles (`roofPokes === 0`)
  // and the interior Maitreya chamber remains 100% open (`allFaceVisible === true`)!
  const roofThickness = 0.18;
  const roofEaveY = nextY0 - spec.riseY - 0.12;
  const xRoofStart = CLIFF_FACE_X + spec.nextProjX + 0.28;
  const xRoofEnd = xFront + spec.eaveOverX;
  const waistDepthX = Math.max(1.85, xRoofEnd - xRoofStart);

  const dougongScale = Math.max(0.68, 0.96 - spec.tier * 0.03);
  const dougongY = roofEaveY - roofThickness - 0.42 * dougongScale - 0.05;
  const pupaiY = dougongY - 0.05;
  const lintelY = dougongY - 0.26;
  const colBottomY = spec.y0 + 0.20;
  const colH = Math.max(1.2, lintelY - 0.16 - colBottomY);

  // Floor platform extending flush between the battered red walls out to `xFront + 0.22`
  const deckSpanZ = spec.tier <= 7 ? nineStoryRedWallInnerZ(spec.y0 + 0.12) * 2 + 0.10 : spec.spanZ + 0.36;
  const deckDepthX = spec.projX + 0.22;
  if (spec.tier === 8) {
    const sideW = deckSpanZ * 0.5 - 1.55;
    for (const sz of [-1, 1]) {
      const sideDeck = new THREE.Mesh(
        new THREE.BoxGeometry(deckDepthX + 0.2, 0.22, sideW),
        materials.cinnabarTimber
      );
      sideDeck.position.set(xRear + deckDepthX * 0.5 - 0.1, spec.y0 + 0.11, sz * (1.55 + sideW * 0.5));
      tierGroup.add(sideDeck);
    }
  } else {
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(deckDepthX + 0.2, 0.22, deckSpanZ),
      materials.cinnabarTimber
    );
    deck.position.set(xRear + deckDepthX * 0.5 - 0.1, spec.y0 + 0.11, 0);
    tierGroup.add(deck);
  }

  // Perimeter vermilion columns (`朱漆檐柱`) with carved lotus stone plinths (`覆盆莲花柱础`)
  const bays = spec.tier <= 2 ? 5 : 3;
  const colR = Math.max(0.14, 0.23 - spec.tier * 0.009);
  const colGeo = new THREE.CylinderGeometry(colR * 0.90, colR, colH, 14);
  const baseGeo = new THREE.CylinderGeometry(colR * 1.36, colR * 1.52, 0.18, 14);

  for (let i = 0; i <= bays; i++) {
    const pz = -hz + (i / bays) * spec.spanZ;
    const col = new THREE.Mesh(colGeo, materials.cinnabarTimber);
    col.position.set(xFront - 0.22, colBottomY + colH * 0.5, pz);
    col.castShadow = true;

    const stoneBase = new THREE.Mesh(baseGeo, materials.carvedSandstone);
    stoneBase.position.set(xFront - 0.22, spec.y0 + 0.11, pz);
    tierGroup.add(col, stoneBase);
  }

  // Polychrome `阑额` + `普柏枋` architrave beams supporting the Dougong frieze
  const lintelFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, deckSpanZ - 0.08),
    materials.paintedBeam
  );
  lintelFront.position.set(xFront - 0.22, lintelY, 0);

  const pupaiFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.10, deckSpanZ - 0.06),
    materials.cinnabarTimber
  );
  pupaiFront.position.set(xFront - 0.20, pupaiY, 0);

  // Balcony fascia skirt at `nextY0` bridging the step to the upper tier (`平坐雁翅枋`)
  const upperFasciaSpanZ =
    spec.tier <= 6 ? nineStoryRedWallInnerZ(nextY0) * 2 - 0.08 : spec.spanZ + 0.20;
  const upperFascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.26, upperFasciaSpanZ),
    materials.paintedBeam
  );
  upperFascia.position.set(CLIFF_FACE_X + spec.nextProjX + 0.12, nextY0 - 0.13, 0);
  tierGroup.add(lintelFront, pupaiFront, upperFascia);

  // Instanced 3D Five-Puzuo Dougong Bracket Frieze strictly below `roofEaveY - roofThickness`
  tierGroup.add(
    createDougongFriezeZ(THREE, materials, {
      x: xFront - 0.18,
      y: dougongY,
      zStart: -hz + 0.36,
      zEnd: hz - 0.36,
      count: bays * 3 + 1,
      scale: dougongScale,
    })
  );

  // Facade Lattice Screens / Open Central Maitreya Viewing Portals (`菱花隔扇门窗与礼佛敞轩`)
  for (let i = 0; i < bays; i++) {
    const z0 = -hz + (i / bays) * spec.spanZ;
    const z1 = -hz + ((i + 1) / bays) * spec.spanZ;
    const bayW = z1 - z0;
    const midZ = (z0 + z1) * 0.5;
    const isCenterBay = Math.abs(midZ) < bayW * 0.6;

    if (spec.openBay && isCenterBay) {
      // Carved openwork spandrel valance (`雀替挂落`) framing the open Maitreya vista!
      const spandrel = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.32, bayW - 0.28),
        materials.paintedBeam
      );
      spandrel.position.set(xFront - 0.28, lintelY - 0.30, midZ);
      tierGroup.add(spandrel);

      for (const sgn of [-1, 1]) {
        const queti = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.22, 0.50),
          materials.cinnabarTimber
        );
        queti.position.set(xFront - 0.26, lintelY - 0.50, midZ + sgn * (bayW * 0.5 - 0.40));
        tierGroup.add(queti);
      }
    } else {
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, colH - 0.06, bayW - 0.28),
        materials.latticeWindow
      );
      screen.position.set(xFront - 0.30, colBottomY + (colH - 0.06) * 0.5, midZ);
      tierGroup.add(screen);
    }
  }

  // Side closure panels linking outer columns cleanly into the battered red masonry walls (or side walls on Tier 8)
  for (const sz of [-1, 1]) {
    if (spec.tier <= 7) {
      const wallZ = nineStoryRedWallInnerZ(spec.y0 + colH * 0.5);
      const wingW = Math.max(0.16, wallZ - hz + 0.24);
      const wingPanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, colH + 0.45, wingW),
        materials.redOchreWall
      );
      wingPanel.position.set(xFront - 0.26, colBottomY + colH * 0.5 + 0.15, sz * (hz + wingW * 0.5 - 0.08));
      tierGroup.add(wingPanel);
    } else {
      // On Tier 8 (above red walls), side return wall stops behind `xRoofStart` so zero poke into Tier 8 waist eave
      const sideDepth = Math.max(0.6, spec.nextProjX + 0.16);
      const sideScreen = new THREE.Mesh(
        new THREE.BoxGeometry(sideDepth, spec.h - 0.26, 0.18),
        materials.redOchreWall
      );
      sideScreen.position.set(
        xRear + sideDepth * 0.5,
        spec.y0 + (spec.h - 0.26) * 0.5 + 0.12,
        sz * (hz - 0.12)
      );
      tierGroup.add(sideScreen);
    }
  }

  // Openwork Spindle Pingzuo Balustrades (`蜀柱寻杖平坐勾阑`) at `xFront + 0.14` (strictly `< parent xRoofStart`)
  const balSpanHZ = spec.tier <= 7 ? nineStoryRedWallInnerZ(spec.y0 + 0.5) - 0.08 : hz + 0.10;
  if (spec.tier === 8) {
    tierGroup.add(
      createBalustradeSegment(THREE, materials, xFront + 0.14, -balSpanHZ, xFront + 0.14, -1.55, spec.y0 + 0.22, 0.82),
      createBalustradeSegment(THREE, materials, xFront + 0.14, 1.55, xFront + 0.14, balSpanHZ, spec.y0 + 0.22, 0.82)
    );
  } else if (spec.tier >= 2) {
    tierGroup.add(
      createBalustradeSegment(
        THREE,
        materials,
        xFront + 0.14,
        -balSpanHZ,
        xFront + 0.14,
        balSpanHZ,
        spec.y0 + 0.22,
        0.84
      )
    );
  }

  // Swept Concave Waist-Eave Roof (`平坐挑出飞檐披水瓦顶`)
  const maxSafeSpanZ =
    spec.tier <= 7
      ? nineStoryRedWallInnerZ(nextY0 - 0.08) * 2 - 0.28
      : spec.spanZ + spec.eaveOverZ;
  const roof = createCliffPentRoof(THREE, materials, {
    depthX: waistDepthX,
    spanZ: maxSafeSpanZ,
    riseY: spec.riseY,
    thickness: roofThickness,
    cornerLift: spec.tier === 8 ? 0.42 : Math.max(0.22, 0.38 - spec.tier * 0.018),
    eaveFlare: spec.tier === 8 ? 0.26 : 0.12,
    hasTealTrim: true,
    hasWindBells: true,
    hasRearFlashing: spec.tier === 8,
    beastCount: spec.tier <= 4 ? 4 : 3,
  });
  roof.position.set(xRoofStart, roofEaveY, 0);
  tierGroup.add(roof);

  return tierGroup;
}

export function buildNineStoryLowerTiers(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage4_nine_story_lower_tiers';

  // 1. Carved Sandstone Sumeru Terrace (`九层楼底层雕花砂岩须弥大台基`)
  const sumeruBase = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 0.26, 29.6),
    materials.carvedSandstone
  );
  sumeruBase.position.set(CLIFF_FACE_X + 6.7, 0.13, 0);
  const sumeruTop = new THREE.Mesh(
    new THREE.BoxGeometry(13.4, 0.28, 29.0),
    materials.carvedSandstone
  );
  sumeruTop.position.set(CLIFF_FACE_X + 6.5, 0.39, 0);
  sumeruBase.receiveShadow = sumeruTop.receiveShadow = true;
  group.add(sumeruBase, sumeruTop);

  // Terrace stone balustrades flanking the protruding portico
  group.add(
    createBalustradeSegment(THREE, materials, CLIFF_FACE_X + 13.05, -14.2, CLIFF_FACE_X + 13.05, -6.2, 0.52, 0.88),
    createBalustradeSegment(THREE, materials, CLIFF_FACE_X + 13.05, 6.2, CLIFF_FACE_X + 13.05, 14.2, 0.88 * 0 + 0.52, 0.88)
  );

  // Ceremonial 5-step Sandstone Stairway with Carved Ramp Cheek Walls (`垂带踏道`)
  for (let s = 0; s < 5; s++) {
    const stepH = 0.52 * ((5 - s) / 5);
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, stepH, 6.6),
      materials.carvedSandstone
    );
    step.position.set(CLIFF_FACE_X + 13.35 + s * 0.42, stepH * 0.5, 0);
    group.add(step);
  }
  for (const sz of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.68, 0.38),
      materials.carvedSandstone
    );
    cheek.rotation.z = -0.22;
    cheek.position.set(CLIFF_FACE_X + 14.1, 0.28, sz * 3.48);
    group.add(cheek);
  }

  // 2. Monumental Continuous Inward-Sloping Battered Red Masonry Flanking Towers (`两侧高耸一气呵成收分大红墙`)
  //    Rising unbroken from `y = 0.52` to `y = 27.36` with recessed stair-slit windows & crowning tile coping!
  const wallY0 = 0.52;
  const wallH = 26.84; // top at y = 27.36
  for (const sz of [-1, 1]) {
    const segY = 8;
    const wGeo = new THREE.BoxGeometry(1, wallH, 1, 1, segY, 1);
    const wp = wGeo.attributes.position;
    for (let i = 0; i < wp.count; i++) {
      const nx = wp.getX(i); // -0.5 or +0.5
      const ly = wp.getY(i) + wallH * 0.5; // 0 .. wallH
      const nz = wp.getZ(i); // -0.5 or +0.5
      const t = clamp01(ly / wallH);

      const frontX = 9.75 + (3.60 - 9.75) * t;
      const innerZ = 9.65 + (4.45 - 9.65) * t;
      const outerZ = 13.55 + (6.65 - 13.55) * t;

      const wx = nx < 0 ? -0.35 : frontX;
      const wz = sz > 0 ? (nz < 0 ? innerZ : outerZ) : (nz < 0 ? -outerZ : -innerZ);
      wp.setXYZ(i, wx, ly, wz);
    }
    wGeo.computeVertexNormals();

    const wallMesh = new THREE.Mesh(wGeo, materials.redOchreWall);
    wallMesh.position.set(CLIFF_FACE_X, wallY0, 0);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    group.add(wallMesh);

    // Crowning swept grey-tile coping cornice strictly at the top shoulder (`y = 27.40 > 27.36`, outboard of Tier 8!)
    const corniceRoof = createCliffPentRoof(THREE, materials, {
      depthX: 3.92,
      spanZ: 2.36,
      riseY: 0.46,
      thickness: 0.14,
      cornerLift: 0.16,
      eaveFlare: 0.10,
      hasTealTrim: false,
      hasWindBells: false,
      hasRearFlashing: true,
      beastCount: 0,
    });
    corniceRoof.position.set(CLIFF_FACE_X, wallY0 + wallH + 0.04, sz * 5.65);
    group.add(corniceRoof);

    // 4 tiers of recessed dark stair-slit windows (`红墙登楼暗窗`) with weathered timber lintels
    for (const frac of [0.16, 0.38, 0.62, 0.84]) {
      const wy = wallY0 + wallH * frac;
      const frontX = CLIFF_FACE_X + 9.75 + (3.60 - 9.75) * frac;
      const innerZ = 9.65 + (4.45 - 9.65) * frac;
      const outerZ = 13.55 + (6.65 - 13.55) * frac;
      const midWallZ = sz * ((innerZ + outerZ) * 0.5);

      const eastSlit = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 1.05, 0.50),
        materials.darkAperture
      );
      eastSlit.position.set(frontX - 0.02, wy, midWallZ);
      const eastLintel = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.15, 0.76),
        materials.weatheredTimber
      );
      eastLintel.position.set(frontX + 0.02, wy + 0.58, midWallZ);

      const sideSlit = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 1.00, 0.16),
        materials.darkAperture
      );
      sideSlit.position.set(CLIFF_FACE_X + (frontX - CLIFF_FACE_X) * 0.56, wy, sz * outerZ);
      const sideLintel = new THREE.Mesh(
        new THREE.BoxGeometry(0.80, 0.15, 0.24),
        materials.weatheredTimber
      );
      sideLintel.position.set(CLIFF_FACE_X + (frontX - CLIFF_FACE_X) * 0.56, wy + 0.55, sz * (outerZ + 0.02));

      group.add(eastSlit, eastLintel, sideSlit, sideLintel);
    }
  }

  // 3. Build Lower Four Timber Tiers (`九层楼一至四层飞檐木构`)
  for (let i = 0; i < 4; i++) {
    group.add(buildNineStoryTierBody(THREE, materials, NINE_STORY_TIERS[i]));
  }

  // 4. Authentic Protruding 3-Bay Ground Entrance Portico (`九层楼底层抱厦前廊` forward of Tier 1 Dougong)
  const portico = new THREE.Group();
  const portXRear = CLIFF_FACE_X + 10.04;
  const portProj = 2.62;
  const portXFront = portXRear + portProj;
  const portSpanZ = 10.8;
  const portHZ = portSpanZ * 0.5;
  const portEaveY = 3.34;
  const portRoofThick = 0.17;
  const portDgScale = 0.74;
  const portDgY = portEaveY - portRoofThick - 0.42 * portDgScale - 0.05;
  const portColH = portDgY - 0.34 - 0.70;

  for (let c = 0; c <= 3; c++) {
    const cz = -portHZ + (c / 3) * portSpanZ;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, portColH, 14),
      materials.cinnabarTimber
    );
    col.position.set(portXFront - 0.22, 0.70 + portColH * 0.5, cz);
    col.castShadow = true;
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.33, 0.18, 14),
      materials.carvedSandstone
    );
    base.position.set(portXFront - 0.22, 0.61, cz);
    portico.add(col, base);
  }

  const portBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 0.30, portSpanZ + 0.20),
    materials.paintedBeam
  );
  portBeam.position.set(portXFront - 0.22, portDgY - 0.19, 0);
  portico.add(portBeam);

  // Side tie beams linking portico columns back to Tier 1 columns strictly below `portDgY`
  for (const sz of [-1, 1]) {
    const tieBeam = new THREE.Mesh(
      new THREE.BoxGeometry(portProj + 0.65, 0.26, 0.26),
      materials.paintedBeam
    );
    tieBeam.position.set(portXRear + portProj * 0.5 - 0.32, portDgY - 0.20, sz * portHZ);
    portico.add(tieBeam);
  }

  portico.add(
    createDougongFriezeZ(THREE, materials, {
      x: portXFront - 0.16,
      y: portDgY,
      zStart: -portHZ + 0.35,
      zEnd: portHZ - 0.35,
      count: 10,
      scale: portDgScale,
    })
  );

  // Side lattice screens on outer bays of portico; center bay wide open with swung-open red doors (`朱漆隔扇大门`)
  for (const sz of [-1, 1]) {
    const sideBayZ = sz * (portSpanZ / 3);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, portColH - 0.08, portSpanZ / 3 - 0.34),
      materials.latticeWindow
    );
    screen.position.set(portXFront - 0.30, 0.70 + (portColH - 0.08) * 0.5, sideBayZ);
    portico.add(screen);

    // Open crimson double door leaf folded inward inviting visitors to view the Buddha's lotus feet!
    const openDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, portColH - 0.12, 0.10),
      materials.cinnabarTimber
    );
    openDoor.position.set(portXFront - 0.90, 0.70 + (portColH - 0.12) * 0.5, sz * 1.58);
    openDoor.rotation.y = sz * 0.22;
    portico.add(openDoor);
  }

  const portRoof = createCliffPentRoof(THREE, materials, {
    depthX: portProj + 1.25,
    spanZ: portSpanZ + 1.8,
    riseY: 0.62,
    thickness: portRoofThick,
    cornerLift: 0.32,
    eaveFlare: 0.22,
    hasTealTrim: true,
    hasWindBells: true,
    hasRearFlashing: false,
    beastCount: 3,
  });
  portRoof.position.set(portXRear, portEaveY, 0);
  portico.add(portRoof);

  // Plaques strictly below roof soffit: `"第一伟观"` on Ground Portico & `"北大像阁"` under Tier 2 Eave
  const plaquePortico = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.72, 2.25),
    materials.plaqueWeiguan
  );
  plaquePortico.position.set(portXFront - 0.06, portEaveY - 0.58, 0);

  const tier2RoofEaveY = NINE_STORY_TIERS[1].y0 + NINE_STORY_TIERS[1].h - NINE_STORY_TIERS[1].riseY - 0.12;
  const plaqueTier2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.78, 2.40),
    materials.plaqueJiuceng
  );
  plaqueTier2.position.set(CLIFF_FACE_X + NINE_STORY_TIERS[1].projX - 0.06, tier2RoofEaveY - 0.62, 0);

  portico.add(plaquePortico, plaqueTier2);
  group.add(portico);

  return { group };
}

// ============================================================================
// Stage 5: Nine-Story Pavilion Upper Five Tiers & Commanding Gilded Crown
// (`第五阶段 · 飞阁凌空 · 九层楼五至九层重檐与八角鎏金摩尼宝珠大顶`)
// ============================================================================
export function buildNineStoryUpperCrown(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage5_nine_story_upper_crown';

  // 1. Build Tiers 5, 6, 7, 8 (`五至八层依崖飞檐与观佛明窗`)
  for (let i = 4; i < 8; i++) {
    group.add(buildNineStoryTierBody(THREE, materials, NINE_STORY_TIERS[i]));
  }

  // Famous high plaque `"莫高窟"` strictly below Tier 8 eave soffit
  const tier8Spec = NINE_STORY_TIERS[7];
  const tier8RoofEaveY = tier8Spec.y0 + tier8Spec.h - tier8Spec.riseY - 0.12;
  const topPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.76, 2.25),
    materials.plaqueMogao
  );
  topPlaque.position.set(CLIFF_FACE_X + tier8Spec.projX - 0.06, tier8RoofEaveY - 0.60, 0);
  group.add(topPlaque);

  // 2. Commanding 9th Story (`第九层 · 八角重拱攒尖大顶凌驾断崖之巅`, y = 32.0..42.8)
  //    Centered over the cliff brow (`tier9CenterX = CLIFF_FACE_X - 0.90`) so its podium & balustrade
  //    sit cleanly behind Tier 8's waist-eave (`xRoofStart = CLIFF_FACE_X + 2.83`) with zero overlap!
  const tier9Y0 = 32.00;
  const tier9CenterX = CLIFF_FACE_X - 0.90;
  const tier9H = 4.25;
  const octRadius = 3.15;

  // Flat sandstone cap bridging Tier 8's inner roof terrace (`x ∈ [CLIFF_FACE_X - 0.3, CLIFF_FACE_X + 2.75]`)
  const terraceCap = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.20, tier8Spec.spanZ + 0.16),
    materials.carvedSandstone
  );
  terraceCap.position.set(CLIFF_FACE_X + 1.22, tier9Y0 - 0.10, 0);
  group.add(terraceCap);

  // Battered crimson masonry & carved stone octagonal podium bridging the cliff brow
  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(octRadius + 0.30, octRadius + 0.45, 1.32, 8),
    materials.redOchreWall
  );
  podium.rotation.y = Math.PI / 8;
  podium.position.set(tier9CenterX, tier9Y0 + 0.66, 0);
  podium.castShadow = true;

  const podiumCornice = new THREE.Mesh(
    new THREE.CylinderGeometry(octRadius + 0.42, octRadius + 0.34, 0.20, 8),
    materials.carvedSandstone
  );
  podiumCornice.rotation.y = Math.PI / 8;
  podiumCornice.position.set(tier9CenterX, tier9Y0 + 1.32, 0);
  group.add(podium, podiumCornice);

  const deckY = tier9Y0 + 1.40;
  // 8 perimeter vermilion columns + lattice screens + octagonal spindle balustrade
  for (let s = 0; s < 8; s++) {
    const a0 = (s / 8) * Math.PI * 2 + Math.PI / 8;
    const a1 = ((s + 1) / 8) * Math.PI * 2 + Math.PI / 8;
    const x0 = tier9CenterX + Math.cos(a0) * (octRadius - 0.24);
    const z0 = Math.sin(a0) * (octRadius - 0.24);
    const x1 = tier9CenterX + Math.cos(a1) * (octRadius - 0.24);
    const z1 = Math.sin(a1) * (octRadius - 0.24);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.18, tier9H - 0.56, 12),
      materials.cinnabarTimber
    );
    col.position.set(x0, deckY + (tier9H - 0.56) * 0.5, z0);
    col.castShadow = true;
    group.add(col);

    const segLen = Math.hypot(x1 - x0, z1 - z0);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, tier9H - 0.72, segLen - 0.22),
      materials.latticeWindow
    );
    screen.position.set((x0 + x1) * 0.5, deckY + (tier9H - 0.72) * 0.5, (z0 + z1) * 0.5);
    screen.rotation.y = Math.atan2(x1 - x0, z1 - z0);
    group.add(screen);

    const bx0 = tier9CenterX + Math.cos(a0) * (octRadius + 0.22);
    const bz0 = Math.sin(a0) * (octRadius + 0.22);
    const bx1 = tier9CenterX + Math.cos(a1) * (octRadius + 0.22);
    const bz1 = Math.sin(a1) * (octRadius + 0.22);
    group.add(createBalustradeSegment(THREE, materials, bx0, bz0, bx1, bz1, deckY, 0.80));
  }

  const ringBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(octRadius + 0.04, octRadius + 0.04, 0.36, 8),
    materials.paintedBeam
  );
  ringBeam.rotation.y = Math.PI / 8;
  ringBeam.position.set(tier9CenterX, deckY + tier9H - 0.42, 0);
  group.add(ringBeam);

  // Commanding Octagonal Pavilion Crown + Multi-Ring Gilded Cintamani Spire (`鎏金仰覆莲摩尼宝珠大刹`)
  const crownRoof = createCrowningPavilionRoof(THREE, materials, {
    radius: octRadius + 2.15,
    height: 3.95,
    sides: 8,
    cornerLift: 0.58,
  });
  crownRoof.position.set(tier9CenterX, deckY + tier9H, 0);
  group.add(crownRoof);

  return { group };
}

// ============================================================================
// Stage 6: Three-Story Library Cave Pavilion, Song Timber Cave-Eaves & Cliff Walkways
// (`第六阶段 · 藏经洞三层楼歇山顶、宋代木构窟檐与半插飞梁崖壁栈道`)
// ============================================================================
export function buildSongEavesAndLibraryPavilion(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage6_song_eaves_and_library_pavilion';

  // 1. North Wing: Cave 16/17 Three-Story Pavilion (`第16/17窟 · 藏经洞三层楼`, z = +30.0)
  const libGroup = new THREE.Group();
  const libZ = 30.0;
  const libPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.46, 15.2),
    materials.carvedSandstone
  );
  libPlinth.position.set(CLIFF_FACE_X + 3.6, 0.23, libZ);
  libPlinth.receiveShadow = true;
  libGroup.add(libPlinth);

  // Continuous inward-sloping battered red masonry flanking walls of Three-Story Pavilion (`y = 0.46 .. 8.76`)
  const libWallY0 = 0.46;
  const libWallH = 8.30; // top at y = 8.76, cleanly outboard of Tier 3 (`hz = 4.05`)
  for (const sz of [-1, 1]) {
    const rwGeo = new THREE.BoxGeometry(1, libWallH, 1, 1, 4, 1);
    const rp = rwGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const nx = rp.getX(i);
      const ly = rp.getY(i) + libWallH * 0.5;
      const nz = rp.getZ(i);
      const t = clamp01(ly / libWallH);

      const frontX = 6.25 + (4.35 - 6.25) * t;
      const innerZ = 5.20 + (4.55 - 5.20) * t;
      const outerZ = 7.35 + (6.15 - 7.35) * t;

      const wx = nx < 0 ? -0.35 : frontX;
      const wz = sz > 0 ? (nz < 0 ? innerZ : outerZ) : (nz < 0 ? -outerZ : -innerZ);
      rp.setXYZ(i, wx, ly, wz);
    }
    rwGeo.computeVertexNormals();
    const rw = new THREE.Mesh(rwGeo, materials.redOchreWall);
    rw.position.set(CLIFF_FACE_X, libWallY0, libZ);
    rw.castShadow = true;
    rw.receiveShadow = true;

    // Coping cap strictly above wall top (`y = 8.80 > 8.76`) and outboard of Tier 3 (`|z - 30| >= 4.46`)
    const rwCap = createCliffPentRoof(THREE, materials, {
      depthX: 4.55,
      spanZ: 1.68,
      riseY: 0.42,
      thickness: 0.13,
      cornerLift: 0.14,
      eaveFlare: 0.08,
      hasTealTrim: false,
      hasWindBells: false,
      hasRearFlashing: true,
      beastCount: 0,
    });
    rwCap.position.set(CLIFF_FACE_X, libWallY0 + libWallH + 0.04, libZ + sz * 5.42);
    libGroup.add(rw, rwCap);
  }

  const libTiers = [
    { y0: 0.46, h: 4.35, projX: 6.0, nextProjX: 5.0, spanZ: 9.6, riseY: 0.56, openCenter: true },
    { y0: 4.81, h: 3.95, projX: 5.0, nextProjX: 4.1, spanZ: 8.8, riseY: 0.54, openCenter: false },
    { y0: 8.76, h: 3.90, projX: 4.1, nextProjX: 4.1, spanZ: 8.0, riseY: 1.85, openCenter: false },
  ];
  for (let t = 0; t < libTiers.length; t++) {
    const lt = libTiers[t];
    const xF = CLIFF_FACE_X + lt.projX;
    const hz = lt.spanZ * 0.5;
    const nextY0 = lt.y0 + lt.h;
    const roofEaveY = t < 2 ? nextY0 - lt.riseY - 0.12 : nextY0;
    const dgScale = 0.74;
    const dgY = roofEaveY - 0.18 - 0.42 * dgScale - 0.06;
    const beamY = dgY - 0.18;
    const colBottom = lt.y0 + 0.20;
    const colH = beamY - 0.15 - colBottom;

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(lt.projX + 0.22, 0.20, lt.spanZ + 0.16),
      materials.cinnabarTimber
    );
    deck.position.set(CLIFF_FACE_X + lt.projX * 0.5, lt.y0 + 0.10, libZ);
    libGroup.add(deck);

    for (let c = 0; c <= 3; c++) {
      const cz = libZ - hz + (c / 3) * lt.spanZ;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.18, colH, 12),
        materials.cinnabarTimber
      );
      col.position.set(xF - 0.20, colBottom + colH * 0.5, cz);
      col.castShadow = true;
      libGroup.add(col);
    }

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, lt.spanZ + 0.16),
      materials.paintedBeam
    );
    beam.position.set(xF - 0.20, beamY, libZ);
    libGroup.add(beam);

    libGroup.add(
      createDougongFriezeZ(THREE, materials, {
        x: xF - 0.16,
        y: dgY,
        zStart: libZ - hz + 0.36,
        zEnd: libZ + hz - 0.36,
        count: 9,
        scale: dgScale,
      })
    );

    for (let b = 0; b < 3; b++) {
      const bz = libZ - hz + (b + 0.5) * (lt.spanZ / 3);
      if (lt.openCenter && b === 1) continue;
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.10, colH - 0.08, lt.spanZ / 3 - 0.28),
        materials.latticeWindow
      );
      win.position.set(xF - 0.28, colBottom + (colH - 0.08) * 0.5, bz);
      libGroup.add(win);
    }

    if (t >= 1) {
      libGroup.add(
        createBalustradeSegment(THREE, materials, xF + 0.12, libZ - hz, xF + 0.12, libZ + hz, lt.y0 + 0.20, 0.80)
      );
    }

    // Tiers 1 & 2: Stepped Waist-Eaves; Tier 3: Authentic Freestanding Hip-and-Gable Roof (`三层楼歇山大顶`)!
    if (t < 2) {
      const xRoofStart = CLIFF_FACE_X + lt.nextProjX + 0.26;
      const waistDepth = (lt.projX + 1.65) - (lt.nextProjX + 0.26);
      const roof = createCliffPentRoof(THREE, materials, {
        depthX: waistDepth,
        spanZ: lt.spanZ - 0.16,
        riseY: lt.riseY,
        thickness: 0.17,
        cornerLift: 0.26,
        eaveFlare: 0.12,
        hasTealTrim: false,
        hasWindBells: true,
        hasRearFlashing: false,
        beastCount: 3,
      });
      roof.position.set(xRoofStart, roofEaveY, libZ);
      libGroup.add(roof);
    } else {
      for (const sz of [-1, 1]) {
        const sideWall = new THREE.Mesh(
          new THREE.BoxGeometry(lt.projX - 0.25, colH + 0.25, 0.16),
          materials.redOchreWall
        );
        sideWall.position.set(CLIFF_FACE_X + (lt.projX - 0.25) * 0.5, colBottom + colH * 0.5 + 0.10, libZ + sz * (hz - 0.10));
        libGroup.add(sideWall);
      }
      const topHipRoof = createSweptHipGableRoof(THREE, materials, {
        widthX: lt.projX + 2.0,
        spanZ: lt.spanZ + 2.2,
        ridgeZ: 5.2,
        riseY: 1.92,
        cornerLift: 0.44,
        eaveFlare: 0.30,
        hasTealTrim: true,
        hasWindBells: true,
      });
      topHipRoof.position.set(CLIFF_FACE_X + lt.projX * 0.5 + 0.15, roofEaveY, libZ);
      libGroup.add(topHipRoof);
    }
  }

  const libTier1EaveY = libTiers[0].y0 + libTiers[0].h - libTiers[0].riseY - 0.12;
  const libPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.70, 2.00),
    materials.plaqueCangjing
  );
  libPlaque.position.set(CLIFF_FACE_X + 6.0 - 0.06, libTier1EaveY - 0.56, libZ);
  libGroup.add(libPlaque);
  group.add(libGroup);

  // 2. Five Authentic Northern Song Timber Cave-Eave Porches (`宋代木构窟檐五座`)
  const songPorches = GROTTO_SPECS.filter((g) => g.type === 'song_porch');
  for (const sp of songPorches) {
    const porch = new THREE.Group();
    const spanZ = sp.w + 1.8;
    const hz = spanZ * 0.5;
    const projX = 2.65;
    const xF = CLIFF_FACE_X + projX;
    // Calibrated eave height & pitch so upper-tier cliff galleries clear Song Cave-Eave ridges cleanly (>1.28m)!
    const eaveY = sp.y + sp.h - 0.26;
    const dgScale = 0.68;
    const dgY = eaveY - 0.16 - 0.42 * dgScale - 0.05;
    const lintelY = dgY - 0.16;
    const colH = lintelY - 0.13 - sp.y;

    const step = new THREE.Mesh(
      new THREE.BoxGeometry(projX + 0.5, 0.26, spanZ + 0.5),
      materials.carvedSandstone
    );
    step.position.set(CLIFF_FACE_X + projX * 0.5, sp.y - 0.11, sp.z);
    porch.add(step);

    // 4 Song Octagonal Entasis Columns (`宋制八角梭柱`) + Lotus Bases
    for (let i = 0; i <= 3; i++) {
      const cz = sp.z - hz + (i / 3) * spanZ;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, colH, 8),
        materials.cinnabarTimber
      );
      col.position.set(xF - 0.22, sp.y + colH * 0.5, cz);
      col.castShadow = true;

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.27, 0.18, 8),
        materials.carvedSandstone
      );
      plinth.position.set(xF - 0.22, sp.y + 0.09, cz);
      porch.add(col, plinth);
    }

    // Side screen walls (`窟檐两山护墙`) strictly below `eaveY - 0.20`
    for (const sz of [-1, 1]) {
      const flank = new THREE.Mesh(
        new THREE.BoxGeometry(projX - 0.35, colH + 0.18, 0.18),
        materials.rammedEarth
      );
      flank.position.set(CLIFF_FACE_X + (projX - 0.35) * 0.5, sp.y + (colH + 0.18) * 0.5, sp.z + sz * (hz - 0.08));
      porch.add(flank);
    }

    // Song Polychrome `阑额 + 普柏枋` & Multi-Tier Dougong strictly below soffit
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.26, spanZ + 0.20),
      materials.paintedBeam
    );
    lintel.position.set(xF - 0.22, lintelY, sp.z);
    porch.add(lintel);

    porch.add(
      createDougongFriezeZ(THREE, materials, {
        x: xF - 0.16,
        y: dgY,
        zStart: sp.z - hz + 0.32,
        zEnd: sp.z + hz - 0.32,
        count: 7,
        scale: dgScale,
      })
    );

    const roof = createCliffPentRoof(THREE, materials, {
      depthX: projX + 1.35,
      spanZ: spanZ + 1.6,
      riseY: 0.60,
      thickness: 0.16,
      cornerLift: 0.28,
      eaveFlare: 0.18,
      hasTealTrim: false,
      hasWindBells: true,
      hasRearFlashing: true,
      beastCount: 2,
    });
    roof.position.set(CLIFF_FACE_X, eaveY, sp.z);
    porch.add(roof);

    group.add(porch);
  }

  // 3. Multi-Tier Cliffside Wooden Galleries (`半插飞梁悬挑栈道与斜撑铁箍`)
  function addCliffGallery(zStart, zEnd, yDeck, widthX = 2.75, supportHeight = 0) {
    const gal = new THREE.Group();
    const len = zEnd - zStart;
    const midZ = (zStart + zEnd) * 0.5;
    const xOuter = CLIFF_FACE_X + widthX;

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(widthX + 0.35, 0.20, len),
      materials.weatheredTimber
    );
    deck.position.set(CLIFF_FACE_X + widthX * 0.5 - 0.12, yDeck - 0.10, midZ);
    deck.castShadow = true;
    deck.receiveShadow = true;

    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.28, len),
      materials.paintedBeam
    );
    fascia.position.set(xOuter - 0.10, yDeck - 0.22, midZ);
    gal.add(deck, fascia);

    // Instanced Rock-Socketed Cantilever Beams (`半插飞梁`), Iron Collars (`铁箍`) & Diagonal Struts (`斜撑托木`)
    const strutPositions = [];
    const rawCount = Math.max(2, Math.round(len / 2.8) + 1);
    for (let i = 0; i < rawCount; i++) {
      const sz = zStart + 0.35 + (i / (rawCount - 1)) * (len - 0.70);
      // Never drop diagonal struts onto a Song Cave-Eave tiled roof directly below!
      const overSongRoof = songPorches.some(
        (sp) => sp.y < yDeck && yDeck - sp.y < 7.2 && Math.abs(sz - sp.z) < sp.w * 0.5 + 2.1
      );
      strutPositions.push({ sz, overSongRoof });
    }

    const strutCount = strutPositions.length;
    const strutLen = Math.hypot(widthX - 0.22, 2.25);
    const strutAngle = Math.atan2(widthX - 0.22, 2.25);
    const tieGeo = new THREE.BoxGeometry(widthX + 0.65, 0.18, 0.18);
    const collarGeo = new THREE.BoxGeometry(0.14, 0.24, 0.24);
    const strutGeo = new THREE.BoxGeometry(0.16, strutLen, 0.18);

    const mTie = new THREE.InstancedMesh(tieGeo, materials.weatheredTimber, strutCount);
    const mCollar = new THREE.InstancedMesh(collarGeo, materials.darkBronze, strutCount);
    const activeStruts = strutPositions.filter((s) => !s.overSongRoof);
    const mStrut =
      activeStruts.length > 0
        ? new THREE.InstancedMesh(strutGeo, materials.cinnabarTimber, activeStruts.length)
        : null;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < strutCount; i++) {
      const { sz } = strutPositions[i];
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(CLIFF_FACE_X + widthX * 0.5 - 0.25, yDeck - 0.28, sz);
      dummy.updateMatrix();
      mTie.setMatrixAt(i, dummy.matrix);

      dummy.position.set(CLIFF_FACE_X + 0.22, yDeck - 0.28, sz);
      dummy.updateMatrix();
      mCollar.setMatrixAt(i, dummy.matrix);
    }
    if (mStrut) {
      for (let j = 0; j < activeStruts.length; j++) {
        const { sz } = activeStruts[j];
        dummy.position.set(CLIFF_FACE_X + (widthX - 0.22) * 0.5, yDeck - 0.28 - 1.12, sz);
        dummy.rotation.set(0, 0, -strutAngle);
        dummy.updateMatrix();
        mStrut.setMatrixAt(j, dummy.matrix);
      }
      mStrut.instanceMatrix.needsUpdate = true;
      mStrut.computeBoundingSphere();
      gal.add(mStrut);
    }
    for (const im of [mTie, mCollar]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      gal.add(im);
    }

    // Optional slender red vertical stilt columns (`立木支顶`) connecting stacked galleries
    if (supportHeight > 1.0) {
      const postCount = Math.max(2, Math.round(len / 5.6) + 1);
      const stiltGeo = new THREE.CylinderGeometry(0.095, 0.11, supportHeight, 8);
      for (let p = 0; p < postCount; p++) {
        const pz = zStart + 0.55 + (p / (postCount - 1)) * (len - 1.10);
        // Avoid blocking grotto portals OR piercing Song Cave-Eave roofs below!
        const blocksPortalOrRoof = GROTTO_SPECS.some((g) => {
          if (Math.abs(g.y - (yDeck - supportHeight)) > 1.5) return false;
          const halfClear = g.type === 'song_porch' ? g.w * 0.5 + 2.1 : g.w * 0.55;
          return Math.abs(pz - g.z) < halfClear;
        });
        if (blocksPortalOrRoof) continue;
        const stilt = new THREE.Mesh(stiltGeo, materials.cinnabarTimber);
        stilt.position.set(xOuter - 0.22, yDeck - supportHeight * 0.5 - 0.15, pz);
        stilt.castShadow = true;
        gal.add(stilt);
      }
    }

    gal.add(createBalustradeSegment(THREE, materials, xOuter - 0.10, zStart, xOuter - 0.10, zEnd, yDeck, 0.90));
    gal.add(createBalustradeSegment(THREE, materials, CLIFF_FACE_X + 0.06, zStart, xOuter - 0.10, zStart, yDeck, 0.90));
    gal.add(createBalustradeSegment(THREE, materials, CLIFF_FACE_X + 0.06, zEnd, xOuter - 0.10, zEnd, yDeck, 0.90));

    group.add(gal);
  }

  addCliffGallery(-50.5, -13.0, 6.35, 2.85, 6.35);
  addCliffGallery(-37.5, -14.2, 12.55, 2.55, 6.20);
  addCliffGallery(13.2, 24.6, 6.35, 2.65, 6.35);
  addCliffGallery(36.8, 49.5, 6.35, 2.65, 6.35);
  addCliffGallery(14.8, 22.2, 12.55, 2.45, 6.20);
  addCliffGallery(36.6, 42.2, 12.55, 2.45, 6.20);

  // Cliffside Covered Timber Stairways (`登窟木构飞梯`)
  function addCliffStaircase(zBottom, yBottom, zTop, yTop, xCenter) {
    const stair = new THREE.Group();
    const steps = 20;
    const dz = zTop - zBottom;
    const dy = yTop - yBottom;
    const runLen = Math.hypot(dz, dy);
    const slope = Math.atan2(dy, Math.abs(dz)) * (dz >= 0 ? 1 : -1);

    for (const ox of [-0.70, 0.70]) {
      const stringer = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.26, runLen),
        materials.cinnabarTimber
      );
      stringer.position.set(xCenter + ox, (yBottom + yTop) * 0.5 - 0.12, (zBottom + zTop) * 0.5);
      stringer.rotation.x = -slope;

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.09, runLen),
        materials.cinnabarTimber
      );
      rail.position.set(xCenter + ox, (yBottom + yTop) * 0.5 + 0.88, (zBottom + zTop) * 0.5);
      rail.rotation.x = -slope;
      stair.add(stringer, rail);

      for (const f of [0.02, 0.34, 0.66, 0.98]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 1.0, 0.12),
          materials.cinnabarTimber
        );
        post.position.set(xCenter + ox, yBottom + dy * f + 0.44, zBottom + dz * f);
        stair.add(post);
      }
    }

    const basePier = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.48, 1.35),
      materials.carvedSandstone
    );
    basePier.position.set(xCenter, yBottom + 0.20, zBottom);
    stair.add(basePier);

    const stepGeo = new THREE.BoxGeometry(1.36, 0.12, Math.abs(dz) / steps + 0.06);
    for (let s = 0; s < steps; s++) {
      const f = (s + 0.5) / steps;
      const tread = new THREE.Mesh(stepGeo, materials.weatheredTimber);
      tread.position.set(xCenter, yBottom + dy * f, zBottom + dz * f);
      stair.add(tread);
    }

    group.add(stair);
  }

  addCliffStaircase(-58.5, 0.0, -50.5, 6.35, CLIFF_FACE_X + 1.45);
  addCliffStaircase(57.5, 0.0, 49.5, 6.35, CLIFF_FACE_X + 1.45);

  return { group };
}

// ============================================================================
// Stage 7: Carved 3-Arch Stone Bridge, Five-Roof Paifang, Bronze Tripod Censer,
//          Tang Dharani Sutra Pillars & Silk Road Palace Lanterns
// (`第七阶段 · 石室宝藏五楼牌坊、宕泉雕花三孔石桥、青铜大香炉、陀罗尼经幢与华灯`)
// ============================================================================
export function buildArchwayBridgeAndLanterns(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'stage7_archway_bridge_and_lanterns';
  const hangingLanterns = [];
  const hazeBands = [];

  // 1. Three-Span Carved Sandstone Arch Bridge (`宕泉河三孔雕花古石桥`, x ∈ [16.0, 37.0], z = 0)
  const bridgeGroup = new THREE.Group();
  const bxStart = 16.0;
  const bxEnd = 37.0;
  const bLen = bxEnd - bxStart;
  const bWidthZ = 5.6;

  const deckShape = new THREE.Shape();
  const archSegs = 32;
  for (let i = 0; i <= archSegs; i++) {
    const u = i / archSegs;
    const x = bxStart + u * bLen;
    const yTop = TERRACE_Y + Math.sin(u * Math.PI) * 1.12;
    if (i === 0) deckShape.moveTo(x, yTop);
    else deckShape.lineTo(x, yTop);
  }

  const spans = [
    { cx: 20.2, rx: 2.35, ry: 1.18 },
    { cx: 26.5, rx: 3.15, ry: 1.58 },
    { cx: 32.8, rx: 2.35, ry: 1.18 },
  ];
  for (let i = archSegs; i >= 0; i--) {
    const u = i / archSegs;
    const x = bxStart + u * bLen;
    let yBot = -2.15;
    for (const sp of spans) {
      const dx = (x - sp.cx) / sp.rx;
      if (Math.abs(dx) < 0.98) {
        yBot = -0.95 + Math.sqrt(Math.max(0, 1 - dx * dx)) * sp.ry;
      }
    }
    deckShape.lineTo(x, yBot);
  }
  deckShape.closePath();

  const bridgeGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: bWidthZ,
    bevelEnabled: false,
  });
  bridgeGeo.translate(0, 0, -bWidthZ * 0.5);
  bridgeGeo.computeVertexNormals();
  const bridgeMesh = new THREE.Mesh(bridgeGeo, materials.carvedSandstone);
  bridgeMesh.castShadow = true;
  bridgeMesh.receiveShadow = true;
  bridgeGroup.add(bridgeMesh);

  // Raised Carved Arch-Ring Voussoirs (`立体石雕券脸石`) & Projecting Dragon Water-Spouts (`螭首吐水`)
  for (const sz of [-1, 1]) {
    const zFace = sz * (bWidthZ * 0.5 + 0.05);
    for (const sp of spans) {
      const archPts = [];
      for (let k = 0; k <= 12; k++) {
        const ang = (k / 12) * Math.PI;
        archPts.push(
          new THREE.Vector3(
            sp.cx - Math.cos(ang) * sp.rx,
            -0.92 + Math.sin(ang) * sp.ry,
            zFace
          )
        );
      }
      const archRing = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 14, 0.11, 6, false),
        materials.carvedSandstone
      );
      bridgeGroup.add(archRing);
    }

    // Cutwater piers & dragon spouts (`分水尖与石雕螭首`) at x = 23.35 and 29.65
    for (const px of [23.35, 29.65]) {
      const cutwater = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.58, 1.45, 4),
        materials.carvedSandstone
      );
      cutwater.position.set(px, -1.25, sz * (bWidthZ * 0.5 + 0.18));
      const spout = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.22, 0.62),
        materials.carvedSandstone
      );
      spout.position.set(px, 0.72, sz * (bWidthZ * 0.5 + 0.26));
      bridgeGroup.add(cutwater, spout);
    }

    // Carved Drum End-Stones (`桥头抱鼓石`) at both bridge approaches
    for (const endX of [bxStart - 0.35, bxEnd + 0.35]) {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.26, 14),
        materials.carvedSandstone
      );
      drum.rotation.y = Math.PI * 0.5;
      drum.position.set(endX, 0.44, sz * 2.58);
      bridgeGroup.add(drum);
    }

    // Carved Lotus-Post Stone Balustrades (`雕花石栏板与仰莲望柱`)
    const zRail = sz * 2.58;
    const postCount = 12;
    for (let i = 0; i <= postCount; i++) {
      const u = i / postCount;
      const px = bxStart + u * bLen;
      const py = TERRACE_Y + Math.sin(u * Math.PI) * 1.12;

      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.98, 0.24),
        materials.carvedSandstone
      );
      post.position.set(px, py + 0.47, zRail);

      const lotusCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.13, 0.10, 10),
        materials.carvedSandstone
      );
      lotusCollar.position.set(px, py + 0.98, zRail);

      const lotusCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 10, 8),
        materials.carvedSandstone
      );
      lotusCap.scale.set(1, 1.28, 1);
      lotusCap.position.set(px, py + 1.12, zRail);
      bridgeGroup.add(post, lotusCollar, lotusCap);

      if (i < postCount) {
        const uNext = (i + 1) / postCount;
        const nx = bxStart + uNext * bLen;
        const ny = TERRACE_Y + Math.sin(uNext * Math.PI) * 1.12;
        const segLen = Math.hypot(nx - px, ny - py);
        const tilt = Math.atan2(ny - py, nx - px);

        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(segLen - 0.18, 0.54, 0.12),
          materials.carvedSandstone
        );
        panel.position.set((px + nx) * 0.5, (py + ny) * 0.5 + 0.35, zRail);
        panel.rotation.z = tilt;

        const topCoping = new THREE.Mesh(
          new THREE.BoxGeometry(segLen, 0.13, 0.23),
          materials.carvedSandstone
        );
        topCoping.position.set((px + nx) * 0.5, (py + ny) * 0.5 + 0.76, zRail);
        topCoping.rotation.z = tilt;

        bridgeGroup.add(panel, topCoping);
      }
    }
  }
  group.add(bridgeGroup);

  // Paved approach avenue from East Bridgehead (`x = 37.0`) through Memorial Archway (`x = 42.5`) to `x = 53.5`
  const eastAvenue = new THREE.Mesh(
    new THREE.BoxGeometry(17.5, 0.28, 15.6),
    materials.sandstonePaving
  );
  eastAvenue.position.set(45.2, TERRACE_Y - 0.10, 0);
  eastAvenue.receiveShadow = true;
  group.add(eastAvenue);

  // 2. Ornate Four-Pillar Three-Bay Five-Roof Memorial Archway (`莫高窟 · 石室宝藏四柱三间五楼牌坊`, x = 42.5, z = 0)
  const paifang = new THREE.Group();
  paifang.position.set(42.5, TERRACE_Y, 0);

  const pillarZs = [-6.3, -3.25, 3.25, 6.3];
  const pillarHeights = [6.5, 8.35, 8.35, 6.5];

  for (let i = 0; i < 4; i++) {
    const pz = pillarZs[i];
    const ph = pillarHeights[i];

    // Carved stone drum clamp plinths (`抱鼓夹杆石`)
    const plinthBlock = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.98, 0.76),
      materials.carvedSandstone
    );
    plinthBlock.position.set(0, 0.49, pz);

    for (const sx of [-1, 1]) {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.50, 0.50, 0.28, 16),
        materials.carvedSandstone
      );
      drum.rotation.x = Math.PI * 0.5;
      drum.position.set(sx * 0.68, 0.68, pz);
      const miniLion = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        materials.carvedSandstone
      );
      miniLion.position.set(sx * 0.68, 1.22, pz);
      paifang.add(drum, miniLion);
    }

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.28, ph, 16),
      materials.cinnabarTimber
    );
    col.position.set(0, ph * 0.5, pz);
    col.castShadow = true;
    paifang.add(plinthBlock, col);
  }

  // Central bay polychrome lintels (`大额枋` + `龙凤花板` + `小额枋`), clear height >= 5.25m
  const centerBeam1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.44, 6.7),
    materials.paintedBeam
  );
  centerBeam1.position.set(0, 5.48, 0);
  const centerBeam2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, 0.40, 6.7),
    materials.paintedBeam
  );
  centerBeam2.position.set(0, 7.42, 0);
  paifang.add(centerBeam1, centerBeam2);

  // 3D Dougong clouds supporting main archway roof (strictly below `y = 8.20`)
  for (const sx of [-0.14, 0.14]) {
    paifang.add(
      createDougongFriezeZ(THREE, materials, {
        x: sx,
        y: 7.72,
        zStart: -2.8,
        zEnd: 2.8,
        count: 7,
        scale: 0.72,
      })
    );
  }

  // Dual-sided Plaques: East (`+X`) `"莫高窟"`, West (`-X`) `"石室宝藏"`
  const plaqueEast = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 1.02),
    materials.plaqueMogao
  );
  plaqueEast.rotation.y = Math.PI * 0.5;
  plaqueEast.position.set(0.25, 6.45, 0);

  const plaqueWest = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 1.02),
    materials.plaqueShishi
  );
  plaqueWest.rotation.y = -Math.PI * 0.5;
  plaqueWest.position.set(-0.25, 6.45, 0);

  const plaqueCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 1.08, 2.84),
    materials.cinnabarTimber
  );
  plaqueCore.position.set(0, 6.45, 0);
  paifang.add(plaqueCore, plaqueEast, plaqueWest);

  // Side bay lintels & Dougong clouds
  for (const sz of [-1, 1]) {
    const sideMidZ = sz * 4.78;
    const sb1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.38, 2.95),
      materials.paintedBeam
    );
    sb1.position.set(0, 4.58, sideMidZ);
    const sb2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.35, 2.95),
      materials.paintedBeam
    );
    sb2.position.set(0, 5.88, sideMidZ);
    paifang.add(sb1, sb2);
  }

  // Five Swept Hip-and-Gable Archway Roofs (`五楼歇山飞檐` with sculpted `螭吻` dragon finials!)
  const mainPaifangRoof = createSweptHipGableRoof(THREE, materials, {
    widthX: 3.35,
    spanZ: 8.1,
    ridgeZ: 4.8,
    riseY: 1.38,
    cornerLift: 0.38,
    eaveFlare: 0.28,
    hasTealTrim: true,
    hasWindBells: true,
  });
  mainPaifangRoof.position.set(0, 8.40, 0);
  paifang.add(mainPaifangRoof);

  for (const sz of [-1, 1]) {
    // Secondary bay roof butts cleanly against the outer face of the tall central pillar (`|z| >= 3.55`, `roofPokes === 0`)
    const subRoof = createSweptHipGableRoof(THREE, materials, {
      widthX: 2.75,
      spanZ: 3.08,
      ridgeZ: 1.75,
      riseY: 0.96,
      cornerLift: 0.28,
      eaveFlare: 0.16,
      hasTealTrim: true,
      hasWindBells: true,
    });
    subRoof.position.set(0, 6.56, sz * 5.24);
    paifang.add(subRoof);

    const wingBracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 1.95),
      materials.paintedBeam
    );
    wingBracket.position.set(0, 4.80, sz * 7.35);
    paifang.add(wingBracket);

    // Cantilevered outer wing roof strictly outboard of outer pillar (`|z| >= 6.60`, `roofPokes === 0`)!
    const wingRoof = createSweptHipGableRoof(THREE, materials, {
      widthX: 2.20,
      spanZ: 2.05,
      ridgeZ: 1.0,
      riseY: 0.82,
      cornerLift: 0.24,
      eaveFlare: 0.18,
      hasTealTrim: true,
      hasWindBells: true,
    });
    wingRoof.position.set(0, 5.08, sz * 7.72);
    paifang.add(wingRoof);
  }

  // Sculpted Multi-Part Tang Guardian Stone Lions (`盛唐卷鬃蹲狮`, z = ±4.15, x = +45.4)
  for (const sz of [-1, 1]) {
    const lion = new THREE.Group();
    lion.position.set(2.85, 0, sz * 4.15);

    const pedBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.22, 1.06),
      materials.carvedSandstone
    );
    pedBase.position.y = 0.11;
    const pedWaist = new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 0.44, 0.86),
      materials.carvedSandstone
    );
    pedWaist.position.y = 0.44;
    const pedTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.28, 0.18, 1.02),
      materials.carvedSandstone
    );
    pedTop.position.y = 0.75;

    const haunch = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 12, 10),
      materials.carvedSandstone
    );
    haunch.scale.set(1.1, 1.05, 0.92);
    haunch.position.set(-0.18, 1.12, 0);

    const chest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.78, 12),
      materials.carvedSandstone
    );
    chest.rotation.z = -0.26;
    chest.position.set(0.06, 1.34, 0);

    for (const lz of [-0.22, 0.22]) {
      const foreLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.10, 0.11, 0.68, 8),
        materials.carvedSandstone
      );
      foreLeg.position.set(0.28, 1.16, lz);
      lion.add(foreLeg);
    }

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.33, 14, 12),
      materials.carvedSandstone
    );
    head.position.set(0.24, 1.82, 0);

    const snout = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.30),
      materials.carvedSandstone
    );
    snout.position.set(0.46, 1.76, 0);

    const mane = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 12, 10),
      materials.carvedSandstone
    );
    mane.position.set(0.05, 1.84, 0);

    const tail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.10, 0.56, 8),
      materials.carvedSandstone
    );
    tail.rotation.z = 0.48;
    tail.position.set(-0.46, 1.32, 0);

    lion.add(pedBase, pedWaist, pedTop, haunch, chest, head, snout, mane, tail);
    lion.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    paifang.add(lion);
  }
  group.add(paifang);

  // 3. Forecourt Sacred Bronze Tripod Incense Burner (`礼佛广场三足双耳青铜大宝鼎` at `x = +10.2, z = 0` — offset cleanly or compact? Wait: let's check walkthrough!)
  // Remember central axis clear walkthrough check! Let's place twin ceremonial bronze censers flanking the axis at `x = +9.6, z = ±4.8` so the central ceremonial axis `z = 0` stays 100% clear!
  for (const sz of [-1, 1]) {
    const censer = new THREE.Group();
    censer.position.set(9.6, TERRACE_Y, sz * 4.8);

    const dais = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 1.08, 0.28, 8),
      materials.carvedSandstone
    );
    dais.position.y = 0.14;

    for (let leg = 0; leg < 3; leg++) {
      const a = (leg / 3) * Math.PI * 2;
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.08, 0.72, 8),
        materials.darkBronze
      );
      foot.position.set(Math.cos(a) * 0.46, 0.58, Math.sin(a) * 0.46);
      censer.add(foot);
    }

    const cauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 16, 12),
      materials.darkBronze
    );
    cauldron.scale.set(1, 0.78, 1);
    cauldron.position.y = 1.12;

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.07, 8, 18),
      materials.gildedFinial
    );
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 1.44;

    for (const ez of [-0.62, 0.62]) {
      const ear = new THREE.Mesh(
        new THREE.BoxGeometry(0.10, 0.44, 0.22),
        materials.darkBronze
      );
      ear.position.set(0, 1.56, ez);
      censer.add(ear);
    }

    const lid = new THREE.Mesh(
      new THREE.ConeGeometry(0.54, 0.52, 8),
      materials.darkBronze
    );
    lid.position.y = 1.78;
    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      materials.gildedFinial
    );
    finial.position.y = 2.12;

    censer.add(dais, cauldron, rim, lid, finial);
    censer.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    group.add(censer);
  }

  // 4. Pair of Multi-Tier Tang Octagonal Stone Dharani Sutra Pillars (`唐代八角陀罗尼经幢`)
  for (const sz of [-1, 1]) {
    const pillar = new THREE.Group();
    pillar.position.set(7.8, TERRACE_Y, sz * 14.2);

    const sumeruBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.26, 0.72, 8),
      materials.carvedSandstone
    );
    sumeruBase.position.y = 0.36;

    const lotusSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.66, 0.40, 8),
      materials.carvedSandstone
    );
    lotusSeat.position.y = 0.92;

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.48, 2.55, 8),
      materials.carvedSandstone
    );
    shaft.position.y = 2.38;
    shaft.castShadow = true;

    const eave1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.96, 0.46, 8),
      materials.carvedSandstone
    );
    eave1.position.y = 3.84;

    const upperShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.34, 0.72, 8),
      materials.carvedSandstone
    );
    upperShaft.position.y = 4.38;

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.82, 0.48, 8),
      materials.carvedSandstone
    );
    canopy.position.y = 4.96;

    const jewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      materials.gildedFinial
    );
    jewel.position.y = 5.36;

    pillar.add(sumeruBase, lotusSeat, shaft, eave1, upperShaft, canopy, jewel);
    group.add(pillar);
  }

  // 5. Silk Road Palace Lanterns & Carved Stone Lanterns (`丝路唐风宫灯与石灯台`)
  function createHangingPalaceLantern() {
    const lg = new THREE.Group();
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6),
      materials.darkBronze
    );
    cord.position.y = -0.21;

    const capTop = new THREE.Mesh(
      new THREE.ConeGeometry(0.30, 0.18, 6),
      materials.cinnabarTimber
    );
    capTop.position.y = -0.46;

    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.19, 0.44, 6),
      materials.lanternGlow
    );
    core.position.y = -0.74;

    const capBot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.08, 0.12, 6),
      materials.cinnabarTimber
    );
    capBot.position.y = -1.00;

    const tassel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.045, 0.30, 6),
      materials.buddhaRobeRed
    );
    tassel.position.y = -1.21;

    lg.add(cord, capTop, core, capBot, tassel);
    return lg;
  }

  const eaveLanternCoords = [
    [CLIFF_FACE_X + 13.4, 3.82, -4.2],
    [CLIFF_FACE_X + 13.4, 3.82, 4.2],
    [CLIFF_FACE_X + 9.8, 9.20, -4.0],
    [CLIFF_FACE_X + 9.8, 9.20, 4.0],
    [CLIFF_FACE_X + 7.1, 4.78, 27.4],
    [CLIFF_FACE_X + 7.1, 4.78, 32.6],
    [42.5, 8.20, -2.4],
    [42.5, 8.20, 2.4],
  ];
  eaveLanternCoords.forEach(([lx, ly, lz], i) => {
    const hl = createHangingPalaceLantern();
    hl.position.set(lx, ly, lz);
    group.add(hl);
    hangingLanterns.push({ mesh: hl, phase: i * 1.1 });
  });

  const stoneLanternCoords = [
    [6.2, -6.2],
    [6.2, 6.2],
    [13.4, -6.2],
    [13.4, 6.2],
    [38.8, -4.8],
    [38.8, 4.8],
  ];
  for (const [sx, sz] of stoneLanternCoords) {
    const sl = new THREE.Group();
    sl.position.set(sx, TERRACE_Y, sz);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.58, 0.36, 6),
      materials.carvedSandstone
    );
    base.position.y = 0.18;

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 1.48, 6),
      materials.carvedSandstone
    );
    post.position.y = 1.10;

    const lotusPlatform = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.26, 0.18, 6),
      materials.carvedSandstone
    );
    lotusPlatform.position.y = 1.92;

    const chamber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.28, 0.48, 6),
      materials.lanternGlow
    );
    chamber.position.y = 2.24;

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 0.44, 6),
      materials.greyRoofTile
    );
    roof.position.y = 2.68;

    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.10, 8, 6),
      materials.gildedFinial
    );
    finial.position.y = 2.96;

    sl.add(base, post, lotusPlatform, chamber, roof, finial);
    group.add(sl);
  }

  // Subtle Drifting Dunhuang Desert Golden Haze Ribbons (`大漠轻烟流沙雾带`)
  const hazeSpecs = [
    [-48, 49.0, -34, 44, 10, 0.9],
    [-54, 53.0, 30, 48, 11, 1.1],
    [26.5, 3.2, -38, 28, 5.5, 0.7],
    [26.5, 3.2, 40, 28, 5.5, 0.8],
  ];
  hazeSpecs.forEach(([hx, hy, hz, w, h, sp], idx) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), materials.desertHaze);
    plane.position.set(hx, hy, hz);
    plane.rotation.y = Math.PI * 0.45;
    group.add(plane);
    hazeBands.push({ mesh: plane, baseZ: hz, speed: sp, phase: idx * 1.7 });
  });

  return { group, hangingLanterns, hazeBands };
}
