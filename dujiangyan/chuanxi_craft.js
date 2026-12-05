/**
 * Dujiangyan Hydraulic & Chuanxi Architectural Craft Library (`都江堰水工、丹霞砂岩绝壁与川西古建营造法式`)
 * High-detail sculpted sandstone cliffs, fluted Minshan peaks, multi-tiered Yulei pines,
 * authentic Chuanxi `歇山顶大弯弓` roofs with `山花博风/飞椽/斗栱/镂空金雕撑弓/鳌鱼龙吻`,
 * battered trapezoidal masonry bastions, and Li Bing `竹笼杩槎` hydraulic units.
 */

export const WATER_Y = -0.35;
export const RIVER_BED_Y = -2.85;
export const PLAIN_Y = 0.40;

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Exact Catenary Deck Height of Anlan Suspension Bridge (`安澜夫妻索桥双跨悬链曲线`, `Z = -2.0`)
 */
export function anlanBridgeDeckY(x) {
  if (x <= -31.0) return 3.15;
  if (x >= 18.2) return 3.45;
  if (x < -3.0) {
    const u = (x - -31.0) / 28.0;
    const base = 3.15 + (3.25 - 3.15) * u;
    const sag = 1.06 * 4 * u * (1 - u);
    return base - sag;
  }
  const u = (x - -3.0) / 21.2;
  const base = 3.25 + (3.45 - 3.25) * u;
  const sag = 0.82 * 4 * u * (1 - u);
  return base - sag;
}

/**
 * Analytical Terrain & Bifurcated Minjiang Riverbed Heightfield
 */
export function dujiangyanTerrainHeightAt(x, z) {
  let channelDepth = 0;

  // (a) Upstream unified Minjiang Gorge (`Z ∈ [-190, -10]`)
  if (z < -10) {
    const center = -7.5 + Math.sin(z * 0.025) * 4.5;
    const halfW = 14.5 + smoothstep(-30, -90, z) * 5.0;
    const d = Math.abs(x - center);
    const mask = (1 - smoothstep(halfW - 3.2, halfW + 2.2, d)) * (1 - smoothstep(-16, -8, z));
    channelDepth = Math.max(channelDepth, mask);
  }

  // (b) Outer River (`外江`, West floodway channel `Z ∈ [-22, +190]`)
  if (z > -22) {
    const outerCenter = -19.5 - smoothstep(20, 95, z) * 7.5 + Math.sin(z * 0.03) * 2.2;
    const outerHalfW = 8.8 + smoothstep(35, 110, z) * 3.5;
    const d = Math.abs(x - outerCenter);
    const mask = (1 - smoothstep(outerHalfW - 2.6, outerHalfW + 2.0, d)) * smoothstep(-22, -12, z);
    channelDepth = Math.max(channelDepth, mask);
  }

  // (c) Inner River (`内江` -> narrow chiseled `宝瓶口` -> Chengdu trunk canal)
  if (z > -22) {
    let innerCenter;
    let innerHalfW;
    if (z < 36) {
      innerCenter = 9.8 + Math.sin((z + 18) * 0.045) * 1.5;
      innerHalfW = 6.2;
    } else if (z < 58) {
      innerCenter = 11.4;
      innerHalfW = 4.0;
    } else {
      innerCenter = 12.5 + smoothstep(58, 130, z) * 8.0;
      innerHalfW = 7.4 + smoothstep(65, 130, z) * 2.4;
    }
    const d = Math.abs(x - innerCenter);
    const mask = (1 - smoothstep(innerHalfW - 1.6, innerHalfW + 1.4, d)) * smoothstep(-22, -12, z);
    channelDepth = Math.max(channelDepth, mask);
  }

  // (d) Feishayan Spillway chute (`飞沙堰泄洪排沙槽`, `Z ∈ [24, 43]`)
  if (z > 23 && z < 44 && x > -15 && x < 9) {
    const zMask = smoothstep(23, 27, z) * (1 - smoothstep(39, 43.5, z));
    const xMask = smoothstep(-15, -10, x) * (1 - smoothstep(5, 9, x));
    channelDepth = Math.max(channelDepth, zMask * xMask * 0.86);
  }

  let landH = PLAIN_Y;

  // (a) Lidui Rocky Island (`离堆丹岩孤峰`, crown `Y = 8.8m`)
  if (x > -10 && x < 9.2 && z > 39 && z < 70) {
    const dx = (x - 0.2) / 6.7;
    const dz = (z - 53.0) / 11.0;
    const r = Math.sqrt(dx * dx + dz * dz);
    const liduiMask = 1 - smoothstep(0.60, 1.04, r);
    landH = Math.max(landH, PLAIN_Y + liduiMask * 8.4);
  }

  // (b) Yulei Mountain (`玉垒山翠嶂`, East side `X > +15.0`)
  if (x > 14.5) {
    const eastRamp = smoothstep(15.2, 26.0, x);
    const highRidge = smoothstep(25.0, 68.0, x) * 29.0;
    const zMod = 1.0 - smoothstep(56.0, 92.0, z) * 0.74;
    let yuleiH = PLAIN_Y + (eastRamp * 10.4 + highRidge) * zMod;
    yuleiH += (Math.sin(x * 0.09 + z * 0.07) * 1.3 + Math.cos(x * 0.17 - z * 0.13) * 0.6) * eastRamp;
    landH = Math.max(landH, yuleiH);
  }

  // (c) Distant NW Minshan & Qingcheng Foothills
  if (z < -36) {
    const northRise = smoothstep(-36, -145, z);
    const canyonNotch = 1.0 - 0.84 * (1 - smoothstep(14, 42, Math.abs(x + 8)));
    landH += northRise * 48.0 * canyonNotch + Math.sin(x * 0.065) * 3.4 * northRise;
  }
  if (x < -34 && z < 35) {
    const westRise = smoothstep(-34, -120, x) * (1 - smoothstep(10, 42, z));
    landH += westRise * 26.0 + Math.cos(z * 0.075) * 1.9 * westRise;
  }

  if (channelDepth > 0.001) {
    const bed = RIVER_BED_Y + 0.32 * Math.sin(x * 0.32 + z * 0.26);
    return landH * (1 - channelDepth) + bed * channelDepth;
  }
  return landH;
}

export function dujiangyanHeightAt(x, z) {
  return Math.max(WATER_Y, dujiangyanTerrainHeightAt(x, z));
}

export function enableShadows(root) {
  root.traverse((obj) => {
    if (obj.isMesh || obj.isInstancedMesh) {
      if (!obj.material?.transparent && !obj.userData?.noShadow) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    }
  });
}

// ============================================================================
// 1. Sculpted Geological Landforms (Zero Blocky Boxes or Pointy Cones!)
// ============================================================================

/**
 * Multi-Harmonic Fluted Minshan / Qingcheng Mountain Peak (`岷山雪岭与青城群峰高精山形`)
 * 48 radial segments × 26 height rings with ridge folds, ravine AO vertex shading & snow-caps.
 */
export function createMinshanRidgePeak(
  THREE,
  materials,
  { radius = 64, height = 65, hasSnow = false, seed = 1.0 } = {}
) {
  const geo = new THREE.CylinderGeometry(radius * 0.11, radius, height, 48, 26, false);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cForestLow = new THREE.Color(0x254832);
  const cPineMid = new THREE.Color(0x2f563d);
  const cSlateRock = new THREE.Color(0x526164);
  const cRavine = new THREE.Color(0x182e24);
  const cSnow = new THREE.Color(0xeaf2f4);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, vy / height));
    const ang = Math.atan2(vz, vx);

    const ridgeFold =
      0.19 * Math.sin(ang * 4 + seed) * (1 - hNorm * 0.25) +
      0.11 * Math.cos(ang * 7 - seed * 1.5 + hNorm * 2.1) +
      0.05 * Math.sin(ang * 13 + vy * 0.14);

    if (vy > 0.05 && vy < height - 0.05) {
      vx *= 1 + ridgeFold;
      vz *= 1 + ridgeFold;
    } else if (vy >= height - 0.05) {
      vy =
        height -
        Math.hypot(vx, vz) * 0.22 +
        Math.sin(ang * 3 + seed) * 1.8 +
        Math.cos(ang * 5 - seed) * 0.9;
    }
    pos.setXYZ(i, vx, vy, vz);

    tmp.copy(cForestLow).lerp(cPineMid, smoothstep(0.08, 0.45, hNorm));
    tmp.lerp(cSlateRock, smoothstep(0.46, 0.78, hNorm));
    if (ridgeFold < -0.04) {
      tmp.lerp(cRavine, Math.min(0.60, (-ridgeFold - 0.04) * 2.8));
    }
    if (hasSnow) {
      const snowEdge = 0.64 - ridgeFold * 0.35;
      tmp.lerp(cSnow, smoothstep(snowEdge, snowEdge + 0.18, hNorm));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, materials.distantMountain);
  mesh.userData.noShadow = true;
  return mesh;
}

/**
 * Sculpted Stratified Purple-Red Sandstone Cliff Mass (`离堆与宝瓶口丹霞砂岩层理绝壁`)
 * Replaces raw `BoxGeometry` crates with natural overhanging sedimentary strata & chiseled gorge faces!
 */
export function createSculptedSandstoneCliffMass(
  THREE,
  materials,
  { rx = 2.4, height = 9.5, rz = 3.6, flatTop = true, chiselSide = 0, seed = 0 } = {}
) {
  // High-subdivision cylinder sculpted into stratified sandstone crag
  const geo = new THREE.CylinderGeometry(rx * 0.88, rx * 1.08, height, 22, 18, false);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, y / height));
    const ang = Math.atan2(z, x);

    // Scale Z to match rz/rx aspect
    z *= rz / Math.max(0.1, rx);

    // Sedimentary horizontal rock shelves + vertical crag fissures
    const strataStep = 0.09 * Math.sin(y * 2.8 + seed) + 0.05 * Math.cos(y * 6.2);
    const cragFissure =
      0.14 * Math.sin(ang * 5 + seed * 1.7) +
      0.08 * Math.cos(ang * 9 - y * 0.45 + seed);

    if (y > 0.04 && y < height - 0.04) {
      x *= 1 + strataStep + cragFissure;
      z *= 1 + strataStep * 0.8 + cragFissure;

      // If bordering Baopingkou channel (`chiselSide = +1` for East-facing Lidui cliff, `-1` for West-facing Yulei cliff),
      // flatten into a dramatic steep hand-chiseled vertical gorge face (`人工火烧水浇直立凿壁`)!
      if (chiselSide !== 0 && x * chiselSide > rx * 0.42) {
        const flute = 0.06 * Math.sin(z * 4.5 + seed) + 0.04 * Math.sin(y * 3.2);
        x = chiselSide * (rx * 0.78 + flute);
      }
    } else if (flatTop && y >= height - 0.04) {
      y = height + 0.06 * Math.sin(x * 1.4 + z * 1.2 + seed);
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, materials.redSandstone);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Battered Trapezoidal Ashlar Stone Bastion / Retaining Terrace (`梯形收分青石高台 + 须弥挑檐压顶线脚`)
 * Eliminates raw vertical cubes under Erwang Temple, Qinyan Tower, Yulei Pass & Bridge Piers!
 */
export function createBatteredStoneBastion(
  THREE,
  materials,
  { topW = 10.0, topD = 8.0, height = 5.0, batter = 0.85, mat = null } = {}
) {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(topW, height, topD, 2, 4, 2);
  geo.translate(0, -height * 0.5, 0); // Top flush at local Y = 0!
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // 0 at top -> -height at bottom
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, -y / Math.max(0.1, height)));
    // Outward trapezoidal batter (`收分`) toward base
    const expandX = 1 + (batter * t) / Math.max(1, topW * 0.5);
    const expandZ = 1 + (batter * t) / Math.max(1, topD * 0.5);
    pos.setXYZ(i, x * expandX, y, z * expandZ);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const body = new THREE.Mesh(geo, mat || materials.ashlarStone);
  g.add(body);

  // Carved granite cornice coping band (`挑檐压顶条石线脚`, top at `-0.02` so paving above never Z-fights!)
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(topW + 0.36, 0.24, topD + 0.36),
    materials.carvedGranite
  );
  cornice.position.y = -0.14;
  g.add(cornice);

  enableShadows(g);
  return g;
}

// ============================================================================
// 2. Botanical & Organic Procedural Geometry Builders (Zero Cones or Spheres!)
// ============================================================================

export function createTaperedLimbGeometry(
  THREE,
  points,
  rStart,
  rEnd,
  tubularSegs = 12,
  radialSegs = 8,
  rootFlute = 0
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const verts = [];
  const uvs = [];
  const indices = [];
  const p = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const baseR = rStart * Math.pow(1 - t, 0.85) + rEnd * t;

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const flute =
        rootFlute > 0 && t < 0.28
          ? 1 + rootFlute * Math.pow(1 - t / 0.28, 2) * Math.cos(theta * 5)
          : 1;
      const r = baseR * flute;
      v.copy(p)
        .addScaledVector(N, Math.cos(theta) * r)
        .addScaledVector(B, Math.sin(theta) * r);
      verts.push(v.x, v.y, v.z);
      uvs.push(u * 2, t * 3);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function createOrganicCushionGeometry(THREE, rx = 1.0, ry = 0.72, rz = 1.0, seed = 0) {
  const geo = new THREE.SphereGeometry(1.0, 14, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const n =
      1.0 +
      0.15 * Math.sin(x * 3.7 + seed) * Math.cos(z * 3.3 - seed) +
      0.10 * Math.sin(y * 4.5 + x * 2.4 + seed * 1.7);
    if (y < 0) y *= 0.62;
    pos.setXYZ(i, x * rx * n, y * ry * n, z * rz * n);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * 3-Tiered Organic Lobed Sichuan Pine Canopy Geometry for `InstancedMesh` (`三叠云片苍松树冠`, replaces traffic-cone pines!)
 */
export function createMultiTierPineCanopyGeometry(THREE) {
  const tiers = [
    { ox: 0.0, oy: 2.8, oz: 0.0, rx: 1.55, ry: 0.78, rz: 1.55, s: 1.1 },
    { ox: 0.16, oy: 4.0, oz: -0.12, rx: 1.22, ry: 0.72, rz: 1.22, s: 2.7 },
    { ox: -0.10, oy: 5.05, oz: 0.10, rx: 0.86, ry: 0.65, rz: 0.86, s: 4.3 },
  ];
  const allPos = [];
  const allNorm = [];
  const allUv = [];
  const allIdx = [];

  for (const t of tiers) {
    const sub = createOrganicCushionGeometry(THREE, t.rx, t.ry, t.rz, t.s);
    sub.translate(t.ox, t.oy, t.oz);
    const p = sub.attributes.position;
    const n = sub.attributes.normal;
    const u = sub.attributes.uv;
    const idx = sub.getIndex();
    const baseOffset = allPos.length / 3;
    for (let i = 0; i < p.count; i++) {
      allPos.push(p.getX(i), p.getY(i), p.getZ(i));
      allNorm.push(n.getX(i), n.getY(i), n.getZ(i));
      allUv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        allIdx.push(baseOffset + idx.getX(i));
      }
    }
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(allPos, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(allNorm, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(allUv, 2));
  merged.setIndex(allIdx);
  merged.computeBoundingSphere();
  return merged;
}

export function createCurvedSprayCardGeometry(THREE, w = 1.6, h = 1.4, arch = 0.24) {
  const geo = new THREE.PlaneGeometry(w, h, 4, 4);
  geo.translate(0, h * 0.42, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ny = Math.max(0, y / h);
    const nx = x / (w * 0.5);
    const z = -arch * ny * ny - 0.10 * nx * nx;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function createWillowCurtainGeometry(
  THREE,
  { widthTop = 0.82, flare = 0.40, dropH = 2.55, archOut = 0.40 } = {}
) {
  const geo = new THREE.PlaneGeometry(widthTop, dropH, 5, 8);
  geo.translate(0, -dropH * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, -y / dropH));
    const nx = x / (widthTop * 0.5);
    x *= 1.0 + flare * t;
    const z = archOut * Math.sin(t * Math.PI * 0.66) - 0.10 * nx * nx;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function createWeepingWillowTree(
  THREE,
  materials,
  { scale = 1.0, leanX = 0.2, leanZ = 0.2, seed = 0 } = {}
) {
  const g = new THREE.Group();
  g.name = 'weeping_willow';

  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * Math.PI * 2 + 0.4 + seed;
    g.add(
      new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [
            new THREE.Vector3(Math.cos(ra) * 0.08, 0.52, Math.sin(ra) * 0.08),
            new THREE.Vector3(Math.cos(ra) * 0.28, 0.15, Math.sin(ra) * 0.28),
            new THREE.Vector3(Math.cos(ra) * 0.45, 0.01, Math.sin(ra) * 0.45),
          ],
          0.09,
          0.03,
          6,
          6
        ),
        materials.treeBark
      )
    );
  }

  const topX = leanX * 0.36;
  const topZ = leanZ * 0.36;
  g.add(
    new THREE.Mesh(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(topX * 0.4 + 0.05, 0.95, topZ * 0.4 - 0.04),
          new THREE.Vector3(topX * 0.8 - 0.04, 1.90, topZ * 0.8 + 0.05),
          new THREE.Vector3(topX, 2.72, topZ),
        ],
        0.22,
        0.11,
        12,
        8,
        0.14
      ),
      materials.treeBark
    )
  );

  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2 + seed * 0.5;
    const reach = 1.15 + (b % 3) * 0.16;
    const peakY = 3.68 + (b % 3) * 0.22;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    g.add(
      new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [
            new THREE.Vector3(topX * 0.92, 2.52, topZ * 0.92),
            new THREE.Vector3(topX + ca * reach * 0.5, peakY - 0.2, topZ + sa * reach * 0.5),
            new THREE.Vector3(topX + ca * reach, peakY, topZ + sa * reach),
          ],
          0.092,
          0.024,
          9,
          7
        ),
        materials.treeBark
      )
    );
    for (const dAng of [-0.24, 0.24]) {
      const wa = a + dAng;
      g.add(
        new THREE.Mesh(
          createTaperedLimbGeometry(
            THREE,
            [
              new THREE.Vector3(topX + ca * reach * 0.6, peakY - 0.1, topZ + sa * reach * 0.6),
              new THREE.Vector3(
                topX + Math.cos(wa) * (reach + 0.32),
                peakY - 0.48,
                topZ + Math.sin(wa) * (reach + 0.32)
              ),
            ],
            0.030,
            0.009,
            6,
            5
          ),
          materials.bambooRaft
        )
      );
    }
  }

  const innerSway = new THREE.Group();
  innerSway.position.set(topX, 3.74, topZ);
  const outerSway = new THREE.Group();
  outerSway.position.set(topX, 3.74, topZ);
  g.add(innerSway, outerSway);

  const crownGeo = createCurvedSprayCardGeometry(THREE, 1.5, 1.25, 0.24);
  const curtainLong = createWillowCurtainGeometry(THREE, { widthTop: 0.85, flare: 0.42, dropH: 2.65, archOut: 0.42 });
  const curtainMed = createWillowCurtainGeometry(THREE, { widthTop: 0.78, flare: 0.35, dropH: 2.08, archOut: 0.32 });

  for (let c = 0; c < 16; c++) {
    const ca = (c / 16) * Math.PI * 2 + seed;
    const rad = c < 5 ? 0.32 : 0.82 + (c % 3) * 0.16;
    const sp = new THREE.Mesh(crownGeo, materials.willowCrownSpray);
    sp.position.set(Math.cos(ca) * rad, (c < 5 ? 0.45 : 0.12) + (c % 3) * 0.1, Math.sin(ca) * rad);
    sp.rotation.y = -ca + Math.PI * 0.5;
    sp.rotation.x = c < 5 ? 0.65 : 0.38;
    innerSway.add(sp);
  }

  for (let i = 0; i < 24; i++) {
    const isOuter = i >= 10;
    const idx = isOuter ? i - 10 : i;
    const tot = isOuter ? 14 : 10;
    const a = (idx / tot) * Math.PI * 2 + (isOuter ? 0.22 : 0) + seed * 0.7;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const rad = isOuter ? 1.12 + (i % 3) * 0.14 : 0.66 + (i % 2) * 0.12;
    const mesh = new THREE.Mesh(isOuter && i % 3 !== 0 ? curtainLong : curtainMed, materials.willowCurtain);
    mesh.position.set(ca * rad, isOuter ? 0.08 : 0.22, sa * rad);
    mesh.rotation.y = Math.atan2(ca, sa) + ((i % 3) - 1) * 0.25;
    (isOuter ? outerSway : innerSway).add(mesh);
  }

  g.scale.setScalar(scale);
  g.userData.swayTargets = [
    { node: innerSway, amp: 0.025, speed: 0.92, phase: seed * 1.6 },
    { node: outerSway, amp: 0.046, speed: 1.16, phase: seed * 1.6 + 0.65 },
  ];
  enableShadows(g);
  return g;
}

export function createAncientSichuanTree(
  THREE,
  materials,
  { foliageMat, sprayMat, scale = 1.0, seed = 0 }
) {
  const g = new THREE.Group();
  g.name = 'ancient_sichuan_tree';

  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + 0.3 + seed;
    g.add(
      new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [
            new THREE.Vector3(Math.cos(a) * 0.14, 0.95, Math.sin(a) * 0.14),
            new THREE.Vector3(Math.cos(a) * 0.46, 0.28, Math.sin(a) * 0.46),
            new THREE.Vector3(Math.cos(a) * 0.82, 0.02, Math.sin(a) * 0.82),
          ],
          0.16,
          0.05,
          7,
          6
        ),
        materials.treeBark
      )
    );
  }

  g.add(
    new THREE.Mesh(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.10, 1.8, -0.06),
          new THREE.Vector3(-0.08, 3.6, 0.10),
          new THREE.Vector3(0.05, 5.2, 0.02),
        ],
        0.48,
        0.24,
        14,
        10,
        0.16
      ),
      materials.treeBark
    )
  );

  const crownSway = new THREE.Group();
  crownSway.position.set(0, 5.2, 0);
  g.add(crownSway);

  const sprayGeo = createCurvedSprayCardGeometry(THREE, 1.85, 1.65, 0.28);
  const boughs = [
    [0, 7.6, 0, 1.85, 1.25],
    [-1.75, 6.6, 0.85, 1.55, 1.08],
    [1.80, 6.7, -0.75, 1.60, 1.12],
    [0.82, 6.4, 1.68, 1.48, 1.05],
    [-0.90, 6.3, -1.62, 1.45, 1.02],
    [1.35, 7.2, 1.15, 1.38, 0.98],
    [-1.30, 7.1, -1.10, 1.35, 0.95],
  ];

  boughs.forEach(([bx, by, bz, rx, ry], idx) => {
    g.add(
      new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [
            new THREE.Vector3(0, 3.9 + (idx % 3) * 0.45, 0),
            new THREE.Vector3(bx * 0.52, by - 1.0, bz * 0.52),
            new THREE.Vector3(bx * 0.92, by - 0.15, bz * 0.92),
          ],
          0.20,
          0.055,
          9,
          7
        ),
        materials.treeBark
      )
    );
    const cushion = new THREE.Mesh(
      createOrganicCushionGeometry(THREE, rx * 0.84, ry * 0.80, rx * 0.84, idx * 2.1 + seed),
      foliageMat
    );
    cushion.position.set(bx, by - 5.2, bz);
    crownSway.add(cushion);

    for (let sp = 0; sp < 6; sp++) {
      const sa = (sp / 6) * Math.PI * 2 + idx * 0.7;
      const card = new THREE.Mesh(sprayGeo, sprayMat);
      card.position.set(
        bx + Math.cos(sa) * (rx * 0.48),
        by - 5.2 - 0.32 + (sp % 2) * 0.26,
        bz + Math.sin(sa) * (rx * 0.48)
      );
      card.rotation.y = -sa + Math.PI * 0.5;
      card.rotation.x = 0.42 + (sp % 3) * 0.14;
      crownSway.add(card);
    }
  });

  g.scale.setScalar(scale);
  g.userData.swayTargets = [{ node: crownSway, amp: 0.016, speed: 0.75, phase: seed }];
  enableShadows(g);
  return g;
}

export function createChuanxiBambooGrove(THREE, materials, culmCount = 10, seed = 0) {
  const g = new THREE.Group();
  g.name = 'chuanxi_bamboo_grove';
  const sprayGeo = createCurvedSprayCardGeometry(THREE, 1.38, 1.30, 0.20);
  const swayTargets = [];

  for (let i = 0; i < culmCount; i++) {
    const a = (i / culmCount) * Math.PI * 2 + (i % 3) * 0.25 + seed;
    const r = i === 0 ? 0.05 : 0.32 + (i % 4) * 0.26;
    const h = 4.6 + (i % 5) * 0.80;
    const arch = 0.42 + (i % 4) * 0.18;
    const bx = Math.cos(a) * r;
    const bz = Math.sin(a) * r;
    const dx = Math.cos(a) * arch;
    const dz = Math.sin(a) * arch;

    g.add(
      new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [
            new THREE.Vector3(bx, 0, bz),
            new THREE.Vector3(bx + dx * 0.22, h * 0.38, bz + dz * 0.22),
            new THREE.Vector3(bx + dx * 0.65, h * 0.74, bz + dz * 0.65),
            new THREE.Vector3(bx + dx, h, bz + dz),
          ],
          0.060,
          0.022,
          9,
          7
        ),
        materials.bambooCulm
      )
    );

    const tipPivot = new THREE.Group();
    tipPivot.position.set(bx + dx * 0.75, h * 0.76, bz + dz * 0.75);
    for (let t = 0; t < 4; t++) {
      const ta = a + (t - 1.5) * 0.85;
      const fan = new THREE.Mesh(sprayGeo, materials.bambooSpray);
      fan.position.set(Math.cos(ta) * 0.12, (t - 1) * 0.26, Math.sin(ta) * 0.12);
      fan.rotation.y = -ta + Math.PI * 0.5;
      fan.rotation.x = 0.52 + (t % 2) * 0.20;
      fan.scale.setScalar(0.78 + (t % 3) * 0.12);
      tipPivot.add(fan);
    }
    g.add(tipPivot);
    if (i % 2 === 0) {
      swayTargets.push({ node: tipPivot, amp: 0.032, speed: 1.15 + (i % 3) * 0.14, phase: i * 0.9 + seed });
    }
  }

  for (let s = 0; s < 4; s++) {
    const sa = s * 1.6 + seed;
    const sr = 0.45 + (s % 2) * 0.32;
    const shH = 0.28 + (s % 3) * 0.10;
    const shoot = new THREE.Mesh(new THREE.ConeGeometry(0.065, shH, 7), materials.bambooRaft);
    shoot.position.set(Math.cos(sa) * sr, shH * 0.5, Math.sin(sa) * sr);
    g.add(shoot);
  }

  g.userData.swayTargets = swayTargets;
  enableShadows(g);
  return g;
}

// ============================================================================
// 3. Museum-Grade Chuanxi Swept-Eave Architecture (`川西大弯弓高翘歇山顶、山花博风、飞椽斗栱与镂空金雕撑弓`)
// ============================================================================

/**
 * Iconic Sichuan High-Swept Crescent Hip-and-Gable Roof (`川西大弯弓高翘飞檐歇山顶`)
 * Includes:
 *   - Concave curved tile slopes (`四面反宇曲线坡面`)
 *   - Recessed carved wooden `歇山山花板` + `博风板` & `悬鱼` pendants on both gable ends!
 *   - Timber eave fascia + exposed `飞椽` rafter rhythm along front & rear eaves
 *   - Glazed `正脊`, `垂脊`, `戗脊`, sculpted `鳌鱼鸱吻` dragon-carp finials, `仙人走兽` & hanging corner bronze bells!
 */
export function createChuanxiSweptRoof(
  THREE,
  materials,
  { width = 10.0, depth = 7.0, eaveY = 4.6, ridgeRise = 2.05, wingLift = 0.68, glazedEdge = true } = {}
) {
  const g = new THREE.Group();
  g.name = 'chuanxi_swept_roof';

  const overX = width * 0.5 + 0.98;
  const overZ = depth * 0.5 + 0.98;
  const ridgeHalfX = Math.max(0.85, width * 0.31);
  // True Xieshan (`歇山顶`) gable break at `vGable = 0.58` on side hip!
  const vGable = 0.58;

  const segX = 18;
  const segY = 10;

  const buildSlope = (isFront) => {
    const sSign = isFront ? 1 : -1;
    const verts = [];
    const uvs = [];
    const indices = [];
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const z = sSign * overZ * (1 - v);
      // From v=0..vGable taper from overX to ridgeHalfX+0.25, then vertical gable overhang above vGable!
      const halfSpanX =
        v <= vGable
          ? overX * (1 - v / vGable) + (ridgeHalfX + 0.26) * (v / vGable)
          : ridgeHalfX + 0.26;
      const baseCurveY = eaveY + ridgeRise * Math.pow(v, 1.36);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const nx = u * 2 - 1;
        const x = nx * halfSpanX;
        const cornerFlare = wingLift * Math.pow(1 - v, 2.2) * Math.pow(Math.abs(nx), 2.7);
        verts.push(x, baseCurveY + cornerFlare, z);
        uvs.push(u * 2.5, v * 1.4);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix;
        const b = (iy + 1) * stride + ix;
        const c = (iy + 1) * stride + (ix + 1);
        const d = iy * stride + (ix + 1);
        if (isFront) indices.push(a, d, b, b, d, c);
        else indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, materials.chuanxiTile);
    m.material.side = THREE.DoubleSide;
    m.userData.isRoof = true;
    return m;
  };

  const buildSideHipSkirt = (isRight) => {
    const xSign = isRight ? 1 : -1;
    const verts = [];
    const uvs = [];
    const indices = [];
    const hipRows = 7;
    for (let iy = 0; iy <= hipRows; iy++) {
      const t = iy / hipRows;
      const v = t * vGable; // Side hip rises up to the Xieshan gable sill (`山花底部`)!
      const x = xSign * (overX * (1 - t) + ridgeHalfX * t);
      const halfSpanZ = overZ * (1 - v);
      const baseCurveY = eaveY + ridgeRise * Math.pow(v, 1.36);
      for (let iz = 0; iz <= segX; iz++) {
        const u = iz / segX;
        const nz = u * 2 - 1;
        const z = nz * halfSpanZ;
        const cornerFlare = wingLift * Math.pow(1 - v, 2.2) * Math.pow(Math.abs(nz), 2.7);
        verts.push(x, baseCurveY + cornerFlare, z);
        uvs.push(u * 1.8, t);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < hipRows; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix;
        const b = (iy + 1) * stride + ix;
        const c = (iy + 1) * stride + (ix + 1);
        const d = iy * stride + (ix + 1);
        if (isRight) indices.push(a, b, d, b, c, d);
        else indices.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, materials.chuanxiTile);
    m.material.side = THREE.DoubleSide;
    m.userData.isRoof = true;
    return m;
  };

  g.add(buildSlope(true), buildSlope(false), buildSideHipSkirt(true), buildSideHipSkirt(false));

  // Xieshan Triangular Gable Panel (`山花板`), Bargeboards (`博风板`) & Carved `悬鱼` Pendant!
  const gableBaseY = eaveY + ridgeRise * Math.pow(vGable, 1.36);
  const gableHalfZ = overZ * (1 - vGable);
  const ridgeY = eaveY + ridgeRise;
  const ridgeMat = glazedEdge ? materials.glazedEmerald : materials.darkTileRidge;

  for (const sx of [-1, 1]) {
    const gx = sx * ridgeHalfX;
    const gShape = new THREE.BufferGeometry();
    const gVerts =
      sx > 0
        ? [gx, gableBaseY, gableHalfZ, gx, gableBaseY, -gableHalfZ, gx, ridgeY, 0]
        : [gx, gableBaseY, -gableHalfZ, gx, gableBaseY, gableHalfZ, gx, ridgeY, 0];
    gShape.setAttribute('position', new THREE.Float32BufferAttribute(gVerts, 3));
    gShape.computeVertexNormals();
    const shanhua = new THREE.Mesh(gShape, materials.crimsonTempleWall);
    shanhua.userData.isRoofOrnament = true;
    g.add(shanhua);

    // Gilded `悬鱼` pendant under gable apex + twin `博风板` bargeboards (`垂脊`)
    const xuanyu = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), materials.gildedCarving);
    xuanyu.rotation.x = Math.PI;
    xuanyu.position.set(sx * (ridgeHalfX + 0.16), ridgeY - 0.26, 0);
    xuanyu.userData.isRoofOrnament = true;
    g.add(xuanyu);

    for (const sz of [-1, 1]) {
      const chuiji = new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [
            new THREE.Vector3(sx * (ridgeHalfX + 0.22), ridgeY + 0.04, 0),
            new THREE.Vector3(sx * (ridgeHalfX + 0.22), (ridgeY + gableBaseY) * 0.48, sz * gableHalfZ * 0.52),
            new THREE.Vector3(sx * (ridgeHalfX + 0.24), gableBaseY + 0.04, sz * gableHalfZ),
          ],
          0.085,
          0.065,
          6,
          6
        ),
        ridgeMat
      );
      chuiji.userData.isRoofOrnament = true;
      g.add(chuiji);
    }
  }

  // Eave Fascia (`连檐瓦口`) & Exposed Rafter Rhythm (`飞椽`) under Front & Back Eaves
  const rafterCount = Math.max(8, Math.floor(overX * 3.2));
  for (const sz of [-1, 1]) {
    for (let r = 0; r <= rafterCount; r++) {
      const u = r / rafterCount;
      const nx = u * 2 - 1;
      const rx = nx * overX * 0.94;
      const flare = wingLift * Math.pow(Math.abs(nx), 2.7);
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.38), materials.darkTimber);
      rafter.position.set(rx, eaveY + flare - 0.05, sz * (overZ - 0.18));
      rafter.rotation.x = sz * 0.25;
      rafter.userData.isRoofOrnament = true;
      g.add(rafter);
    }
  }

  // Main Ridge (`正脊`) + Polychrome Lattice Crest + Sculpted `鳌鱼鸱吻` Dragon-Carp Finials
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry((ridgeHalfX + 0.22) * 2, 0.30, 0.26),
    ridgeMat
  );
  mainRidge.position.y = ridgeY + 0.10;
  mainRidge.userData.isRoofOrnament = true;
  const goldCrest = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeHalfX * 1.7, 0.10, 0.12),
    materials.glazedAmber
  );
  goldCrest.position.y = ridgeY + 0.29;
  goldCrest.userData.isRoofOrnament = true;
  g.add(mainRidge, goldCrest);

  // Central Flaming Gourd Finial (`正脊火焰宝葫芦`)
  const lotusPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.20, 10), materials.glazedEmerald);
  lotusPed.position.y = ridgeY + 0.38;
  lotusPed.userData.isRoofOrnament = true;
  const gourdBot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), materials.gildedCarving);
  gourdBot.position.y = ridgeY + 0.58;
  gourdBot.userData.isRoofOrnament = true;
  const gourdTop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 10), materials.gildedCarving);
  gourdTop.position.y = ridgeY + 0.86;
  gourdTop.userData.isRoofOrnament = true;
  g.add(lotusPed, gourdBot, gourdTop);

  // Twin Sichuan `鳌鱼鸱吻` (Dragon-Carp swallowing the main ridge ends with curled tail!)
  for (const sx of [-1, 1]) {
    const rx = sx * (ridgeHalfX + 0.18);
    const jaws = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.30), materials.glazedAmber);
    jaws.position.set(rx, ridgeY + 0.20, 0);
    jaws.userData.isRoofOrnament = true;
    const tail = new THREE.Mesh(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(rx, ridgeY + 0.24, 0),
          new THREE.Vector3(rx + sx * 0.26, ridgeY + 0.62, 0),
          new THREE.Vector3(rx - sx * 0.06, ridgeY + 1.02, 0),
        ],
        0.15,
        0.04,
        8,
        6
      ),
      materials.glazedAmber
    );
    tail.userData.isRoofOrnament = true;
    g.add(jaws, tail);
  }

  // 4 Sweeping Crescent Diagonal Hip Ridges (`大弯弓戗脊`) + Guardian Beasts + Hanging Bronze Wind-Bells (`惊鸟铜铃`)!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const hipCurve = createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(sx * ridgeHalfX, gableBaseY + 0.05, sz * gableHalfZ),
          new THREE.Vector3(sx * overX * 0.72, eaveY + wingLift * 0.26, sz * overZ * 0.72),
          new THREE.Vector3(sx * overX, eaveY + wingLift + 0.05, sz * overZ),
          new THREE.Vector3(sx * (overX + 0.30), eaveY + wingLift + 0.44, sz * (overZ + 0.30)),
        ],
        0.095,
        0.024,
        10,
        6
      );
      const hipMesh = new THREE.Mesh(hipCurve, ridgeMat);
      hipMesh.userData.isRoofOrnament = true;
      g.add(hipMesh);

      // 3 Glazed Guardian Ridge Beasts (`仙人走兽`) perched near corner eave
      for (let b = 1; b <= 3; b++) {
        const bt = 0.78 + b * 0.065;
        const beast = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), materials.glazedAmber);
        beast.position.set(
          sx * overX * bt,
          eaveY + wingLift * Math.pow((bt - 0.58) / 0.42, 1.8) + 0.14,
          sz * overZ * bt
        );
        beast.userData.isRoofOrnament = true;
        g.add(beast);
      }

      // Hanging Bronze Wind-Bell (`檐角风铎铜铃`) under upturned horn tip
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 7), materials.gildedCarving);
      bell.position.set(sx * overX, eaveY + wingLift - 0.14, sz * overZ);
      bell.userData.isRoofOrnament = true;
      g.add(bell);
    }
  }

  return g;
}

/**
 * Polygonal (Hexagonal / Octagonal) Swept Chuanxi Pavilion Roof (`六角/八角攒尖高翘飞檐顶`)
 */
export function createPolygonalSweptRoof(
  THREE,
  materials,
  { sides = 6, radius = 2.8, eaveY = 3.6, rise = 1.95, wingLift = 0.46 } = {}
) {
  const g = new THREE.Group();
  const segR = 9;
  const verts = [];
  const uvs = [];
  const indices = [];

  for (let s = 0; s < sides; s++) {
    const a0 = (s / sides) * Math.PI * 2;
    const a1 = ((s + 1) / sides) * Math.PI * 2;
    const baseIdx = verts.length / 3;

    for (let ir = 0; ir <= segR; ir++) {
      const v = ir / segR;
      const r = radius * (1 - v);
      const baseY = eaveY + rise * Math.pow(v, 1.35);
      for (let ic = 0; ic <= 4; ic++) {
        const u = ic / 4;
        const ang = a0 + (a1 - a0) * u;
        const cornerDist = Math.abs(u - 0.5) * 2;
        const flare = wingLift * Math.pow(1 - v, 2.2) * Math.pow(cornerDist, 2.2);
        verts.push(Math.cos(ang) * r, baseY + flare, Math.sin(ang) * r);
        uvs.push(u * 1.5, v * 1.5);
      }
    }
    const stride = 5;
    for (let ir = 0; ir < segR; ir++) {
      for (let ic = 0; ic < 4; ic++) {
        const p0 = baseIdx + ir * stride + ic;
        const p1 = baseIdx + (ir + 1) * stride + ic;
        const p2 = baseIdx + (ir + 1) * stride + (ic + 1);
        const p3 = baseIdx + ir * stride + (ic + 1);
        indices.push(p0, p3, p1, p1, p3, p2);
      }
    }

    const rib = new THREE.Mesh(
      createTaperedLimbGeometry(
        THREE,
        [
          new THREE.Vector3(0, eaveY + rise + 0.04, 0),
          new THREE.Vector3(Math.cos(a0) * radius * 0.55, eaveY + rise * 0.30, Math.sin(a0) * radius * 0.55),
          new THREE.Vector3(Math.cos(a0) * radius, eaveY + wingLift + 0.04, Math.sin(a0) * radius),
          new THREE.Vector3(Math.cos(a0) * (radius + 0.26), eaveY + wingLift + 0.36, Math.sin(a0) * (radius + 0.26)),
        ],
        0.08,
        0.022,
        8,
        5
      ),
      materials.glazedEmerald
    );
    rib.userData.isRoofOrnament = true;
    g.add(rib);

    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 6), materials.gildedCarving);
    bell.position.set(Math.cos(a0) * radius, eaveY + wingLift - 0.12, Math.sin(a0) * radius);
    bell.userData.isRoofOrnament = true;
    g.add(bell);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const roofMesh = new THREE.Mesh(geo, materials.chuanxiTile);
  roofMesh.material.side = THREE.DoubleSide;
  roofMesh.userData.isRoof = true;
  g.add(roofMesh);

  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.24, sides), materials.glazedAmber);
  finialBase.position.y = eaveY + rise + 0.12;
  finialBase.userData.isRoofOrnament = true;
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), materials.gildedCarving);
  finialOrb.position.y = eaveY + rise + 0.34;
  finialOrb.userData.isRoofOrnament = true;
  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 10), materials.gildedCarving);
  finialTip.position.y = eaveY + rise + 0.72;
  finialTip.userData.isRoofOrnament = true;
  g.add(finialBase, finialOrb, finialTip);

  return g;
}

/**
 * Museum-Grade Chuanxi Temple Hall (`川西官式祠庙大殿`)
 * Complete with moulded `须弥座` plinth, stone balustrades, `云龙御路` + `抱鼓石` steps,
 * front & rear colonnades, polychrome `彩绘额枋`, `斗栱` bracket sets, openwork gilded `撑弓` cutouts,
 * multi-leaf `隔扇门`, and high-swept Xieshan roof!
 */
export function createChuanxiTempleHall(
  THREE,
  materials,
  {
    width = 11.2,
    depth = 7.4,
    plinthH = 0.72,
    eaveY = 5.2,
    ridgeRise = 2.18,
    doubleEave = false,
    plaqueMat = null,
  } = {}
) {
  const g = new THREE.Group();
  g.name = 'chuanxi_temple_hall';

  // 1. Moulded Xumi Stone Plinth (`三层须弥条石台基`: base, recessed waist, top coping)
  const pW = width + 1.5;
  const pD = depth + 1.5;
  const subBase = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.24, plinthH * 0.34, pD + 0.24), materials.ashlarStone);
  subBase.position.y = plinthH * 0.17;
  const waist = new THREE.Mesh(new THREE.BoxGeometry(pW - 0.12, plinthH * 0.36, pD - 0.12), materials.redSandstone);
  waist.position.y = plinthH * 0.52;
  const topCoping = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.18, plinthH * 0.30, pD + 0.18), materials.carvedGranite);
  topCoping.position.y = plinthH * 0.85;
  g.add(subBase, waist, topCoping);

  // Perimeter Stone Balustrades around Hall Plinth (leaving central front stair opening!)
  const halfPW = pW * 0.5;
  const halfPD = pD * 0.5;
  const stairW = Math.min(3.8, width * 0.36);
  addStoneBalustrade(THREE, g, materials, -halfPW, halfPD, -stairW * 0.5 - 0.2, halfPD, plinthH, plinthH, { height: 0.52, posts: 3 });
  addStoneBalustrade(THREE, g, materials, stairW * 0.5 + 0.2, halfPD, halfPW, halfPD, plinthH, plinthH, { height: 0.52, posts: 3 });
  addStoneBalustrade(THREE, g, materials, -halfPW, -halfPD, -halfPW, halfPD, plinthH, plinthH, { height: 0.52, posts: 4 });
  addStoneBalustrade(THREE, g, materials, halfPW, -halfPD, halfPW, halfPD, plinthH, plinthH, { height: 0.52, posts: 4 });

  // Front Approach Steps + Central Carved Dragon Ramp (`丹陛御路`) + Twin Drum Stones (`抱鼓石`)
  const steps = 4;
  for (let s = 0; s < steps; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stairW, plinthH / steps, 0.34),
      materials.ashlarStone
    );
    step.position.set(0, ((s + 0.5) * plinthH) / steps, halfPD + 0.18 + (steps - 1 - s) * 0.32);
    g.add(step);
  }
  const dragonRamp = new THREE.Mesh(
    new THREE.BoxGeometry(stairW * 0.36, 0.12, steps * 0.33),
    materials.carvedGranite
  );
  dragonRamp.position.set(0, plinthH * 0.52, halfPD + 0.18 + (steps - 1) * 0.16);
  dragonRamp.rotation.x = Math.atan2(plinthH, steps * 0.33);
  g.add(dragonRamp);

  for (const sx of [-1, 1]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12), materials.carvedGranite);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(sx * (stairW * 0.5 + 0.12), 0.32, halfPD + steps * 0.33 + 0.10);
    g.add(drum);
  }

  // 2. Recessed Sanctuary Core (`殿身朱墙与多扇隔扇花门`)
  const coreH = eaveY - plinthH - 0.22;
  const coreW = width - 1.5;
  const coreD = depth - 1.5;
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(coreW, coreH, coreD),
    materials.crimsonTempleWall
  );
  core.position.y = plinthH + coreH * 0.5;
  g.add(core);

  const lattice = new THREE.Mesh(
    new THREE.BoxGeometry(coreW * 0.78, coreH * 0.84, 0.14),
    materials.latticeWindow
  );
  lattice.position.set(0, plinthH + coreH * 0.43, coreD * 0.5 + 0.04);
  g.add(lattice);

  // 3. Vermilion Colonnade + Carved Granite Drum Bases + Openwork Gilded `撑弓` Cutouts + `斗栱`!
  const colsX = width > 9.0 ? 5 : 3;
  const colH = eaveY - plinthH - 0.16;
  for (let ix = 0; ix <= colsX; ix++) {
    const px = -width * 0.5 + (ix / colsX) * width;
    for (const pz of [-depth * 0.5, depth * 0.5]) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.24, 12), materials.carvedGranite);
      base.position.set(px, plinthH + 0.12, pz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, colH, 12), materials.vermilionColumn);
      col.position.set(px, plinthH + colH * 0.5, pz);
      g.add(base, col);

      // Dougong cap block (`斗栱栌斗与华栱`) at column top
      const luDou = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.42), materials.darkTimber);
      luDou.position.set(px, eaveY - 0.32, pz);
      const huaGong = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.64), materials.vermilionColumn);
      huaGong.position.set(px, eaveY - 0.16, pz);
      g.add(luDou, huaGong);

      // Authentic Chuanxi Openwork Gilded `撑弓` Cutout Cards (`川西镂空金雕撑弓`) on front colonnade!
      if (pz > 0) {
        const braceOut = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.78), materials.gildedBraceCutout);
        braceOut.rotation.y = Math.PI * 0.5;
        braceOut.position.set(px, eaveY - 0.62, pz + 0.36);
        g.add(braceOut);

        if (ix < colsX) {
          const braceR = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), materials.gildedBraceCutout);
          braceR.position.set(px + 0.38, eaveY - 0.58, pz);
          g.add(braceR);
        }
        if (ix > 0) {
          const braceL = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), materials.gildedBraceCutout);
          braceL.scale.x = -1;
          braceL.position.set(px - 0.38, eaveY - 0.58, pz);
          g.add(braceL);
        }
      }
    }
  }

  // Polychrome Painted Architrave Ring (`青绿金龙彩绘额枋`)
  for (const sz of [-depth * 0.5, depth * 0.5]) {
    const beamX = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.30, 0.22), materials.polychromeBeam);
    beamX.position.set(0, eaveY - 0.38, sz);
    g.add(beamX);
  }
  for (const sx of [-width * 0.5, width * 0.5]) {
    const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, depth + 0.24), materials.polychromeBeam);
    beamZ.position.set(sx, eaveY - 0.38, 0);
    g.add(beamZ);
  }

  // Optional Lower Swept Skirt Roof (`重檐下层飞檐`, true curved tile skirt with upturned corners!)
  if (doubleEave) {
    const waistEaveY = plinthH + colH * 0.54;
    const lowerSkirt = createChuanxiSweptRoof(THREE, materials, {
      width: width + 1.35,
      depth: depth + 1.35,
      eaveY: waistEaveY,
      ridgeRise: 0.72,
      wingLift: 0.48,
      glazedEdge: true,
    });
    g.add(lowerSkirt);
  }

  // Sweeping Chuanxi Main Xieshan Roof
  const roof = createChuanxiSweptRoof(THREE, materials, {
    width,
    depth,
    eaveY,
    ridgeRise,
    wingLift: 0.72,
    glazedEdge: true,
  });
  g.add(roof);

  if (plaqueMat) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.96, 0.10), materials.gildedCarving);
    frame.position.set(0, eaveY - 0.44, depth * 0.5 + 0.16);
    frame.rotation.x = 0.14;
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.82, 0.13), plaqueMat);
    plaque.position.set(0, eaveY - 0.44, depth * 0.5 + 0.18);
    plaque.rotation.x = 0.14;
    g.add(frame, plaque);
  }

  enableShadows(g);
  return g;
}

/**
 * Authentic Li Bing Hydraulic `竹笼杩槎` (`截流三脚杉木杩槎 + 箍篾鹅卵石长笼 + 压重乱石台`)
 */
export function createMachaAndBambooGabionUnit(THREE, materials, { withTripod = true } = {}) {
  const g = new THREE.Group();
  g.name = 'macha_bamboo_gabion';

  // 4 Stacked Woven-Bamboo Cobble Cages with Bamboo Binding Hoops (`竹笼箍篾`)
  for (const [ox, oy, oz, rotY] of [
    [-0.38, 0.26, 0, 0.04],
    [0.38, 0.26, 0, -0.04],
    [0.0, 0.70, 0.12, 0.02],
    [0.0, 0.26, -0.62, 0.08],
  ]) {
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 2.65, 14), materials.bambooGabion);
    cage.rotation.x = Math.PI * 0.5;
    cage.rotation.z = rotY;
    cage.position.set(ox, oy, oz);
    g.add(cage);

    for (const hz of [-0.9, 0, 0.9]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 12), materials.suspensionCable);
      hoop.position.set(ox, oy, oz + hz);
      g.add(hoop);
    }
  }

  if (withTripod) {
    const apex = new THREE.Vector3(0, 2.85, 0);
    const feet = [
      new THREE.Vector3(-1.12, -0.08, 1.02),
      new THREE.Vector3(1.12, -0.08, 1.02),
      new THREE.Vector3(0.0, -0.08, -1.24),
    ];
    for (const f of feet) {
      const pole = new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          [f, apex.clone().lerp(f, 0.12), apex.clone().add(new THREE.Vector3(f.x * -0.16, 0.42, f.z * -0.16))],
          0.10,
          0.068,
          7,
          8
        ),
        materials.warmCedar
      );
      g.add(pole);
    }

    // Horizontal cross-poles + cobble ballast platform (`压重石台`)
    for (let i = 0; i < 3; i++) {
      const p0 = feet[i].clone().lerp(apex, 0.44);
      const p1 = feet[(i + 1) % 3].clone().lerp(apex, 0.44);
      const bar = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 2, 0.055, 6, false),
        materials.warmCedar
      );
      g.add(bar);
    }

    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 1.22), materials.bambooRaft);
    tray.position.set(0, 1.26, 0.04);
    g.add(tray);

    for (const [rx, rz] of [
      [-0.28, -0.18],
      [0.26, -0.14],
      [0.02, 0.24],
      [-0.18, 0.20],
    ]) {
      const cob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 1), materials.wetRiverBoulder);
      cob.scale.set(1.2, 0.72, 1.0);
      cob.position.set(rx, 1.42, rz);
      g.add(cob);
    }

    const lashing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 6, 10), materials.suspensionCable);
    lashing.rotation.x = Math.PI * 0.5;
    lashing.position.copy(apex);
    g.add(lashing);
  }

  enableShadows(g);
  return g;
}

/**
 * Stone Balustrade Segment (`青石雕花望柱栏板`)
 */
export function addStoneBalustrade(
  THREE,
  parent,
  materials,
  x0,
  z0,
  x1,
  z1,
  y0,
  y1,
  { height = 0.68, posts = 4 } = {}
) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.2) return;

  const railCurve = new THREE.LineCurve3(
    new THREE.Vector3(x0, y0 + height, z0),
    new THREE.Vector3(x1, y1 + height, z1)
  );
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 2, 0.055, 6, false), materials.carvedGranite));

  const midCurve = new THREE.LineCurve3(
    new THREE.Vector3(x0, y0 + height * 0.48, z0),
    new THREE.Vector3(x1, y1 + height * 0.48, z1)
  );
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(midCurve, 2, 0.042, 6, false), materials.carvedGranite));

  for (let i = 0; i <= posts; i++) {
    const t = i / posts;
    const px = x0 + dx * t;
    const pz = z0 + dz * t;
    const py = y0 + (y1 - y0) * t;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, height + 0.16, 0.15),
      materials.carvedGranite
    );
    post.position.set(px, py + (height + 0.16) * 0.5, pz);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), materials.carvedGranite);
    finial.scale.set(0.9, 1.25, 0.9);
    finial.position.set(px, py + height + 0.22, pz);
    parent.add(post, finial);
  }
}
