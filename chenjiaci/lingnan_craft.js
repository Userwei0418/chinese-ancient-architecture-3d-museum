/**
 * Guangzhou Chen Clan Ancestral Academy (`广东广州 · 陈家祠 / 陈氏书院 · 清光绪 1888–1894`)
 * Museum-Grade Composite Lingnan Seven-Craft (`三雕二塑一铸一画`), Architectural, Contextual & Botanical Library:
 *   - Custom Curved `BufferGeometry` Cantonese `反宇碌筒瓦` Roofs & 3D Glazed Drip-Tile Eaves (`绿琉璃瓦当滴水`)
 *   - True `ExtrudeGeometry` Omega Wok-Ear Fire-Sealing Gables (`镬耳封火山墙`) + 3D Oyster-Shell Overhanging Courses (`斜砌生蚝壳挑檐肋`)
 *   - 5-Tier 3D Shiwan Polychrome Ceramic Opera Ridges (`石湾文如璧陶塑瓦脊`), Twin Coiling Dragons (`双龙戏珠`) & 18-Part `鳌鱼`
 *   - 15-Part Sculpted Southern Guardian Lions (`南派戏球瑞狮`) & Spiral-Volute Drum-Stones (`螺璇抱鼓石`)
 *   - Historic Xiguan Mansions (`西关大屋街巷`), Lychee Bay Single-Arch Granite Bridge (`荔湾麻石单孔拱桥`) & Waterside Octagonal Pavilion
 *   - Multi-Harmonic Fluted Baiyun Mountain Peaks (`北望白云山叠翠`), Aerial-Rooted Banyans (`垂地气生根`) & Feathered Bamboo Groves
 */

export const WATER_Y = -0.45;
export const PLAIN_Y = 0.35;

/**
 * Continuous terrain height across Enlongli Compound (`西关恩龙里`), Xiguan Streetscape, Lychee Bay Canal & Northern Hills
 */
export function chenjiaciTerrainHeightAt(x, z) {
  // Lychee Bay Canal channel on the South (`Z ∈ [44.2, 64.5]`)
  if (z > 44.2 && z < 64.5) {
    const canalCenter = 54.2;
    const halfW = 9.2 + Math.sin(x * 0.045) * 0.85;
    const dist = Math.abs(z - canalCenter);
    if (dist < halfW) {
      const bankT = Math.max(0, Math.min(1, (halfW - dist) / 2.5));
      return PLAIN_Y - bankT * (PLAIN_Y - (WATER_Y - 1.12));
    }
  }

  // Keep Academy Compound, Enlongli East/West Xiguan Mansion Lanes (`|x| <= 58, z ∈ [-29.5, 44.2]`)
  // and South Lychee Bay Promenade (`|x| <= 58, z ∈ [64.5, 82.0]`) level at `PLAIN_Y`
  let h = PLAIN_Y;
  if (z < -30.5) {
    const northT = Math.min(1, (-30.5 - z) / 34);
    h += northT * northT * (6.2 + Math.sin(x * 0.065) * 1.6 + Math.cos(z * 0.085) * 0.95);
  } else if (z > 82.5) {
    const southT = Math.min(1, (z - 82.5) / 24);
    h += southT * southT * (2.4 + Math.sin(x * 0.06) * 0.65);
  }

  if (Math.abs(x) > 58.5 && (z <= 44.2 || z >= 64.5)) {
    const sideT = Math.min(1, (Math.abs(x) - 58.5) / 28);
    h += sideT * sideT * (3.6 + Math.cos(z * 0.07 + x * 0.04) * 0.9);
  }
  return h;
}

export function chenjiaciHeightAt(x, z) {
  // Lychee Bay Single-Arch Granite Bridge deck awareness (`X ∈ [-41.2, -35.8], Z ∈ [43.5, 64.9]`)
  if (x >= -41.2 && x <= -35.8 && z >= 43.5 && z <= 64.9) {
    const spanT = Math.max(0, 1 - Math.pow((z - 54.2) / 10.6, 2));
    return PLAIN_Y + 0.25 + spanT * 2.35;
  }
  const th = chenjiaciTerrainHeightAt(x, z);
  if (Math.abs(x) < 30.5 && z > -26.8 && z < 23.2) {
    return Math.max(th, PLAIN_Y + 0.55);
  }
  return Math.max(WATER_Y, th);
}

function tagSubtree(root, flags = {}) {
  root.traverse((obj) => {
    Object.assign(obj.userData, flags);
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return root;
}

/* ============================================================================
 * PART A: PROCEDURAL ORGANIC, CURVED-ROOF & MOUNTAIN GEOMETRY SCULPTORS
 * ============================================================================ */

/**
 * Tapered & Fluted Botanical Limb / Root / Dragon Body (`TubeGeometry` with smooth radius taper & bark fluting)
 */
export function createTaperedLimbGeometry(
  THREE,
  points,
  rStart,
  rEnd,
  tubularSegs = 14,
  radialSegs = 8,
  fluteAmp = 0.05
) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const center = new THREE.Vector3();
  const offset = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, uv.getX(i)));
    const ang = uv.getY(i) * Math.PI * 2;
    curve.getPointAt(t, center);
    offset.set(pos.getX(i) - center.x, pos.getY(i) - center.y, pos.getZ(i) - center.z);

    const baseR = rStart * (1 - t) + rEnd * t;
    const buttress = t < 0.22 ? 1 + (0.22 - t) * 1.35 * Math.cos(ang * 4) * fluteAmp * 6 : 1;
    const flute = 1 + Math.sin(ang * 5 + t * 8) * fluteAmp;
    offset.multiplyScalar(Math.max(0.008, baseR * buttress * flute));

    pos.setXYZ(i, center.x + offset.x, center.y + offset.y, center.z + offset.z);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Smooth Multi-Harmonic Botanical Canopy Cushion (`浓荫树冠团簇` — zero faceted icosahedron!)
 */
export function createOrganicCushionGeometry(THREE, rx = 1.6, ry = 0.85, rz = 1.6, seed = 1) {
  const geo = new THREE.SphereGeometry(1.0, 18, 13);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);
    const lobe =
      1.0 +
      0.14 * Math.sin(nx * 3.4 + seed * 1.7) * Math.cos(nz * 3.1 - seed) +
      0.09 * Math.cos(ny * 4.2 + nx * 2.5 + seed * 0.6) +
      0.06 * Math.sin((nx + nz) * 5.2 - seed * 2.1);
    const flatBottom = ny < -0.15 ? 0.64 : 1.0;
    pos.setXYZ(i, nx * rx * lobe, ny * ry * lobe * flatBottom, nz * rz * lobe);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Curved Alpha-Cutout Foliage Spray Card (`微拱树叶花枝片`)
 */
export function createCurvedSprayCardGeometry(THREE, w = 1.8, h = 1.5, bend = 0.22) {
  const geo = new THREE.PlaneGeometry(w, h, 4, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) / (w * 0.5);
    const py = pos.getY(i) / (h * 0.5);
    const pz = -bend * (px * px * 0.65 + (py - 0.25) * (py - 0.25) * 0.45);
    pos.setZ(i, pz);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Watertight Concave-Curved Cantonese `反宇举折` Tiled Roof Slope (`广式碌筒青瓦微凹举折坡屋面`)
 * Spans `[-spanX/2, +spanX/2]` on X, and from `z = 0` (ridge, `y = riseY`) to `z = dirZ * spanZ` (eave, `y = 0`).
 */
function createConcaveRoofSlopeGeometry(
  THREE,
  {
    spanX = 21.6,
    spanZ = 5.2,
    riseY = 2.5,
    thickness = 0.16,
    dirZ = 1,
    segX = 16,
    segZ = 12,
    curvePow = 1.28,
  } = {}
) {
  const cols = segX + 1;
  const rows = segZ + 1;
  const topCount = cols * rows;
  const totalVerts = topCount * 2;
  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = [];

  const tileRepeatX = Math.max(2, spanX / 2.2);
  const tileRepeatZ = Math.max(1.5, Math.hypot(spanZ, riseY) / 2.4);

  for (let rz = 0; rz <= segZ; rz++) {
    const uZ = rz / segZ; // 0 = ridge, 1 = eave
    const vEave = 1 - uZ; // 1 = ridge, 0 = eave
    const z = dirZ * uZ * spanZ;
    const yTop = riseY * Math.pow(vEave, curvePow);

    for (let cx = 0; cx <= segX; cx++) {
      const uX = cx / segX;
      const x = (uX - 0.5) * spanX;
      // Subtle Cantonese corner lift (`微翘飞檐`) near gable ends
      const edgeLift = Math.pow(Math.abs(uX - 0.5) * 2, 2.6) * (0.06 + uZ * 0.08);
      const idxTop = rz * cols + cx;
      const idxBot = topCount + idxTop;

      positions[idxTop * 3] = x;
      positions[idxTop * 3 + 1] = yTop + edgeLift;
      positions[idxTop * 3 + 2] = z;

      positions[idxBot * 3] = x;
      positions[idxBot * 3 + 1] = yTop + edgeLift - thickness;
      positions[idxBot * 3 + 2] = z;

      uvs[idxTop * 2] = uX * tileRepeatX;
      uvs[idxTop * 2 + 1] = uZ * tileRepeatZ;
      uvs[idxBot * 2] = uX * tileRepeatX;
      uvs[idxBot * 2 + 1] = uZ * tileRepeatZ;
    }
  }

  // Top & Bottom surfaces
  for (let rz = 0; rz < segZ; rz++) {
    for (let cx = 0; cx < segX; cx++) {
      const a = rz * cols + cx;
      const b = a + 1;
      const c = (rz + 1) * cols + cx;
      const d = c + 1;

      if (dirZ > 0) {
        indices.push(a, c, b, b, c, d);
        indices.push(topCount + a, topCount + b, topCount + c, topCount + b, topCount + d, topCount + c);
      } else {
        indices.push(a, b, c, b, d, c);
        indices.push(topCount + a, topCount + c, topCount + b, topCount + b, topCount + c, topCount + d);
      }
    }
  }

  // Eave front fascia & Ridge back cap
  for (let cx = 0; cx < segX; cx++) {
    const eTopA = segZ * cols + cx;
    const eTopB = eTopA + 1;
    const eBotA = topCount + eTopA;
    const eBotB = topCount + eTopB;
    if (dirZ > 0) {
      indices.push(eTopA, eBotA, eTopB, eTopB, eBotA, eBotB);
    } else {
      indices.push(eTopA, eTopB, eBotA, eTopB, eBotB, eBotA);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Multi-Harmonic Fluted Subtropical Baiyun Mountain Peak (`北望白云山越秀叠翠群峰`)
 */
export function createBaiyunMountainPeak(
  THREE,
  materials,
  { radius = 38, height = 28, seed = 1 } = {}
) {
  const segR = 48;
  const segH = 24;
  const cols = segR + 1;
  const rows = segH + 1;
  const positions = new Float32Array(cols * rows * 3);
  const colors = new Float32Array(cols * rows * 3);
  const indices = [];

  const cFoot = new THREE.Color(0x274631);
  const cMid = new THREE.Color(0x325a41);
  const cRidge = new THREE.Color(0x4b745d);
  const cMist = new THREE.Color(0x738e84);
  const tmp = new THREE.Color();

  for (let ih = 0; ih <= segH; ih++) {
    const v = ih / segH; // 0 = base, 1 = summit
    const profileR = radius * Math.pow(1 - v, 0.78);
    const baseH = height * Math.pow(v, 1.12);

    for (let ir = 0; ir <= segR; ir++) {
      const u = ir / segR;
      const ang = u * Math.PI * 2;
      const spur =
        1.0 +
        0.22 * Math.sin(ang * 3 + seed * 1.3) * (1 - v * 0.4) +
        0.14 * Math.cos(ang * 5 - seed * 2.1 + v * 2.4) +
        0.07 * Math.sin(ang * 9 + v * 5.0 + seed);
      const r = profileR * spur;
      const crestWave =
        height *
        0.11 *
        Math.sin(v * Math.PI) *
        (Math.cos(ang * 4 + seed) * 0.65 + Math.sin(ang * 7 - seed * 1.4) * 0.35);

      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r * 0.72;
      const y = Math.max(0, baseH + crestWave);

      const idx = ih * cols + ir;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      if (v < 0.35) {
        tmp.copy(cFoot).lerp(cMid, v / 0.35);
      } else if (v < 0.78) {
        tmp.copy(cMid).lerp(cRidge, (v - 0.35) / 0.43);
      } else {
        tmp.copy(cRidge).lerp(cMist, (v - 0.78) / 0.22);
      }
      const ravineShade = 0.90 + 0.12 * Math.sin(ang * 5 - seed * 2.1 + v * 2.4);
      colors[idx * 3] = Math.min(1, tmp.r * ravineShade);
      colors[idx * 3 + 1] = Math.min(1, tmp.g * ravineShade);
      colors[idx * 3 + 2] = Math.min(1, tmp.b * ravineShade);
    }
  }

  for (let ih = 0; ih < segH; ih++) {
    for (let ir = 0; ir < segR; ir++) {
      const a = ih * cols + ir;
      const b = a + 1;
      const c = (ih + 1) * cols + ir;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.distantMountain);
  mesh.receiveShadow = false;
  mesh.castShadow = false;
  return mesh;
}

/* ============================================================================
 * PART B: SCULPTED CANTONESE GUARDIAN LIONS, DRUM-STONES & WOK-EAR GABLES
 * ============================================================================ */

/**
 * 15-Part Sculpted Southern-School Cantonese Guardian Lion (`南派戏球瑞狮 / 石狮柁墩`)
 * Zero single-sphere placeholders!
 */
export function createSculptedCantoneseLion(
  THREE,
  materials,
  { scale = 1.0, mat = null, accentMat = null, withBall = true } = {}
) {
  const lionMat = mat || materials.carvedGranite;
  const trimMat = accentMat || lionMat;
  const lion = new THREE.Group();

  // 1. Carved Lotus Sumpter Plinth (`仰覆莲须弥狮座`)
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.58), lionMat);
  base.position.y = 0.06;
  lion.add(base);

  const lotusRim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.08, 10), trimMat);
  lotusRim.scale.set(1.0, 1.0, 1.22);
  lotusRim.position.y = 0.15;
  lion.add(lotusRim);

  // 2. Seated Muscular Haunches & Arched Chest (`蹲踞狮躯与昂首阔胸`)
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), lionMat);
  haunch.scale.set(0.95, 1.05, 1.15);
  haunch.position.set(0, 0.30, -0.10);
  lion.add(haunch);

  const torsoCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, -0.11),
    new THREE.Vector3(0, 0.45, -0.02),
    new THREE.Vector3(0, 0.60, 0.09),
  ]);
  const torso = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, torsoCurve.getPoints(6), 0.17, 0.19, 8, 8, 0.04),
    lionMat
  );
  lion.add(torso);

  // 3. Forelegs, Hind Paws & Carved Brocade Ball (`前爪踏绣球`)
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.34, 8), lionMat);
  leftLeg.position.set(-0.11, 0.31, 0.12);
  leftLeg.rotation.x = 0.14;
  lion.add(leftLeg);

  const leftPaw = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.14), lionMat);
  leftPaw.position.set(-0.11, 0.15, 0.16);
  lion.add(leftPaw);

  if (withBall) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), trimMat);
    ball.position.set(0.10, 0.24, 0.19);
    lion.add(ball);

    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.28, 8), lionMat);
    rightLeg.position.set(0.10, 0.41, 0.15);
    rightLeg.rotation.x = -0.22;
    lion.add(rightLeg);
  } else {
    const rightLeg = leftLeg.clone();
    rightLeg.position.x = 0.11;
    lion.add(rightLeg);
  }

  // 4. Roaring Southern Lion Head, Snout, Open Jaw Pearl, Brow & Spiral Mane Curls (`南狮阔口衔珠与螺髻鬃毛`)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), lionMat);
  skull.scale.set(1.06, 0.98, 1.05);
  skull.position.set(0, 0.72, 0.12);
  lion.add(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), lionMat);
  snout.position.set(0, 0.69, 0.23);
  lion.add(snout);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), trimMat);
  pearl.position.set(0, 0.65, 0.27);
  lion.add(pearl);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), trimMat);
    eye.position.set(sx * 0.085, 0.77, 0.24);
    lion.add(eye);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.12, 6), lionMat);
    ear.position.set(sx * 0.14, 0.83, 0.09);
    ear.rotation.z = -sx * 0.55;
    lion.add(ear);
  }

  for (let m = 0; m < 5; m++) {
    const ma = -0.9 + m * 0.45;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), lionMat);
    curl.position.set(Math.sin(ma) * 0.16, 0.72 + Math.cos(ma) * 0.12, 0.01);
    lion.add(curl);
  }

  // 5. Flamboyant Upturned Flame Tail (`高翘火焰狮尾`)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.26, -0.22),
    new THREE.Vector3(0, 0.44, -0.30),
    new THREE.Vector3(0, 0.64, -0.22),
  ]);
  const tail = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, tailCurve.getPoints(6), 0.065, 0.032, 8, 6, 0.08),
    lionMat
  );
  lion.add(tail);

  lion.scale.setScalar(scale);
  return lion;
}

/**
 * Carved Cantonese Spiral-Volute Drum-Stone & Guardian Lion Portal Pair (`头门螺璇云纹抱鼓石与麻石瑞狮`)
 */
export function createCarvedDrumStone(THREE, materials, { side = 1 } = {}) {
  const unit = new THREE.Group();

  // 1. Sumpter Lotus Granite Pedestal (`须弥雕花抱鼓石座`)
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.20, 1.04), materials.cantoneseGranite);
  foot.position.set(0, 0.10, 0);
  unit.add(foot);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.92), materials.brickCarving);
  waist.position.set(0, 0.33, 0);
  unit.add(waist);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 1.00), materials.carvedGranite);
  cap.position.set(0, 0.52, 0);
  unit.add(cap);

  // 2. Extruded Volute Drum Profile (`螺璇云水抱鼓体`)
  const drumShape = new THREE.Shape();
  drumShape.moveTo(-0.42, 0.0);
  drumShape.lineTo(0.36, 0.0);
  drumShape.quadraticCurveTo(0.52, 0.16, 0.46, 0.44);
  drumShape.absarc(0.06, 0.48, 0.38, -0.1 * Math.PI, 1.12 * Math.PI, false);
  drumShape.quadraticCurveTo(-0.44, 0.28, -0.42, 0.0);

  const drumGeo = new THREE.ExtrudeGeometry(drumShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 20,
  });
  drumGeo.translate(0, 0, -0.17);
  drumGeo.rotateY(Math.PI * 0.5);
  const drumMesh = new THREE.Mesh(drumGeo, materials.carvedGranite);
  drumMesh.position.set(0, 0.58, 0.04);
  unit.add(drumMesh);

  // Spiral floral rosette bosses on both faces of the drum (`螺璇鼓心绣球浮雕`)
  for (const sx of [-1, 1]) {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.06, 14), materials.carvedGranite);
    boss.rotation.z = Math.PI * 0.5;
    boss.position.set(sx * 0.20, 1.05, 0.08);
    unit.add(boss);
  }

  // 3. Sculpted Cantonese Guardian Lion perched atop the drum back
  const lion = createSculptedCantoneseLion(THREE, materials, {
    scale: 0.78,
    mat: materials.carvedGranite,
    withBall: side > 0,
  });
  lion.position.set(0, 1.38, -0.12);
  lion.rotation.y = side * -0.18;
  unit.add(lion);

  return tagSubtree(unit, {});
}

/**
 * Helper: Extrude a True Uniform-Thickness Arch Band in YZ Plane (Zero Stretched Torus!)
 */
function createExtrudedYZArchBand(THREE, { innerR, outerR, startAng, endAng, depthX, mat, segs = 28 }) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, startAng, endAng, false);
  shape.absarc(0, 0, innerR, endAng, startAng, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depthX,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 1,
    curveSegments: segs,
  });
  geo.translate(0, 0, -depthX * 0.5);
  geo.rotateY(Math.PI * 0.5);
  return new THREE.Mesh(geo, mat);
}

/**
 * 1. Museum-Grade Cantonese Wok-Ear Fire-Sealing Gable Wall (`广式镬耳封火山墙 / 鳌头墙`)
 * Includes 3-tier granite Sumpter dado, corner blue-brick pilasters, tactile 3D 45°-undercut oyster-shell ledges
 * (when `useOysterLower`), true `ExtrudeGeometry` concentric white-lime & dark-tile arch mouldings,
 * 3-stepped `博风垫肩` shoulders, 3D `灰塑团花` medallion, and curling `草尾` scrolls!
 */
export function createWokEarGableWall(
  THREE,
  materials,
  {
    spanZ = 8.8,
    eaveH = 5.2,
    ridgeH = 7.6,
    earBonusH = 1.68,
    thickness = 0.46,
    useOysterLower = false,
  } = {}
) {
  const group = new THREE.Group();
  const halfZ = spanZ * 0.5;
  const shoulderZ = halfZ * 0.53;
  const shoulderH = eaveH + (ridgeH - eaveH) * 0.52;
  const earR = Math.max(1.08, spanZ * 0.168);
  const earBaseH = ridgeH + 0.16;
  const earCenterH = earBaseH + earBonusH - earR;

  // 1. Lower Masonry Wall Core (`水磨青砖` or `千年斜砌生蚝壳大墙`)
  const wallMat = useOysterLower ? materials.oysterShellWall : materials.rubbedBlueBrick;
  const lowerWall = new THREE.Mesh(
    new THREE.BoxGeometry(thickness, eaveH, spanZ),
    wallMat
  );
  lowerWall.position.set(0, eaveH * 0.5, 0);
  group.add(lowerWall);

  // 2. Three-Tier Granite Sumpter Dado (`广式麻石三叠勒脚`) + Blue-Brick Corner Pilasters (`青砖包角壁柱`)
  const dadoFoot = new THREE.Mesh(
    new THREE.BoxGeometry(thickness + 0.08, 0.42, spanZ + 0.08),
    materials.cantoneseGranite
  );
  dadoFoot.position.set(0, 0.21, 0);
  group.add(dadoFoot);

  const dadoCap = new THREE.Mesh(
    new THREE.BoxGeometry(thickness + 0.10, 0.14, spanZ + 0.10),
    materials.carvedGranite
  );
  dadoCap.position.set(0, 0.72, 0);
  group.add(dadoCap);

  for (const sz of [-1, 1]) {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.06, eaveH + 0.35, 0.48),
      materials.rubbedBlueBrick
    );
    pilaster.position.set(0, (eaveH + 0.35) * 0.5, sz * (halfZ - 0.20));
    group.add(pilaster);
  }

  // 3. Tactile Wall Surface Craft: 3D Imbricated Oyster-Shell Ledges OR Carved Brick Frieze & White-Lime Stringcourses
  if (useOysterLower) {
    const courseRows = 9;
    const innerSpanZ = spanZ - 1.05;
    for (let r = 0; r < courseRows; r++) {
      const ry = 1.05 + (r / (courseRows - 1)) * (eaveH - 1.48);
      for (const sx of [-1, 1]) {
        const ledge = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.065, innerSpanZ),
          materials.oysterShellWall
        );
        ledge.position.set(sx * (thickness * 0.5 + 0.018), ry, 0);
        ledge.rotation.z = sx * 0.42;
        group.add(ledge);
      }
    }
  } else {
    const stringBand = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.05, 0.10, spanZ + 0.04),
      materials.whiteLimeTrim
    );
    stringBand.position.set(0, eaveH - 0.56, 0);
    group.add(stringBand);

    const frieze = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.04, 0.38, spanZ - 1.10),
      materials.brickCarving
    );
    frieze.position.set(0, eaveH - 0.30, 0);
    group.add(frieze);
  }

  // 4. Upper Stepped Shoulders + Sweeping Semicircular Wok-Ear (`镬耳鳌头山尖`)
  const shape = new THREE.Shape();
  shape.moveTo(-halfZ - 0.20, eaveH - 0.10);
  shape.lineTo(-halfZ - 0.20, eaveH + 0.44);
  shape.lineTo(-shoulderZ, shoulderH);
  shape.lineTo(-shoulderZ, shoulderH + 0.42);
  shape.lineTo(-earR * 1.18, earBaseH);
  shape.quadraticCurveTo(-earR * 1.03, earCenterH, -earR, earCenterH + 0.10);
  shape.absarc(0, earCenterH + 0.10, earR, Math.PI, 0, true);
  shape.quadraticCurveTo(earR * 1.03, earCenterH, earR * 1.18, earBaseH);
  shape.lineTo(shoulderZ, shoulderH + 0.42);
  shape.lineTo(shoulderZ, shoulderH);
  shape.lineTo(halfZ + 0.20, eaveH + 0.44);
  shape.lineTo(halfZ + 0.20, eaveH - 0.10);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 24,
  });
  extrudeGeo.translate(0, 0, -thickness * 0.5);
  extrudeGeo.rotateY(Math.PI * 0.5);

  const upperCrest = new THREE.Mesh(extrudeGeo, materials.rubbedBlueBrick);
  upperCrest.userData.isRoofOrnament = true;
  group.add(upperCrest);

  // 5. True Extruded White-Lime Concentric Arch Moulding (`白灰双层凸线脚`) & Dark-Tile Coping (`乌烟瓦压顶`)
  const limeOuterArch = createExtrudedYZArchBand(THREE, {
    innerR: earR - 0.08,
    outerR: earR + 0.05,
    startAng: -0.04 * Math.PI,
    endAng: 1.04 * Math.PI,
    depthX: thickness + 0.06,
    mat: materials.whiteLimeTrim,
    segs: 28,
  });
  limeOuterArch.position.set(0, earCenterH + 0.10, 0);
  limeOuterArch.userData.isRoofOrnament = true;
  group.add(limeOuterArch);

  const limeInnerArch = createExtrudedYZArchBand(THREE, {
    innerR: earR * 0.62,
    outerR: earR * 0.70,
    startAng: 0.04 * Math.PI,
    endAng: 0.96 * Math.PI,
    depthX: thickness + 0.04,
    mat: materials.whiteLimeTrim,
    segs: 22,
  });
  limeInnerArch.position.set(0, earCenterH + 0.06, 0);
  limeInnerArch.userData.isRoofOrnament = true;
  group.add(limeInnerArch);

  const darkTileCap = createExtrudedYZArchBand(THREE, {
    innerR: earR + 0.04,
    outerR: earR + 0.15,
    startAng: -0.05 * Math.PI,
    endAng: 1.05 * Math.PI,
    depthX: thickness + 0.16,
    mat: materials.darkTileRidge,
    segs: 28,
  });
  darkTileCap.position.set(0, earCenterH + 0.10, 0);
  darkTileCap.userData.isRoofOrnament = true;
  group.add(darkTileCap);

  // 6. Central Sculpted Polychrome `灰塑蝠寿团花` Relief Medallion inside Wok-Ear Loop
  const medallion = new THREE.Mesh(
    new THREE.CylinderGeometry(earR * 0.34, earR * 0.36, thickness + 0.07, 16),
    materials.limeSculpture
  );
  medallion.rotation.z = Math.PI * 0.5;
  medallion.position.set(0, earCenterH + 0.04, 0);
  medallion.userData.isRoofOrnament = true;
  group.add(medallion);

  const medallionCore = new THREE.Mesh(
    new THREE.CylinderGeometry(earR * 0.14, earR * 0.16, thickness + 0.10, 12),
    materials.glazedAmber
  );
  medallionCore.rotation.z = Math.PI * 0.5;
  medallionCore.position.set(0, earCenterH + 0.04, 0);
  medallionCore.userData.isRoofOrnament = true;
  group.add(medallionCore);

  // 7. Stepped Shoulder Copings (`博风双阶压顶`) & Multi-Spiral `灰塑草尾` Eave Scrolls
  for (const s of [-1, 1]) {
    const run1 = halfZ + 0.20 - shoulderZ;
    const rise1 = shoulderH - (eaveH + 0.44);
    const len1 = Math.hypot(run1, rise1);
    const ang1 = Math.atan2(rise1, run1);

    const trimLower = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.09, 0.11, len1 + 0.12),
      materials.whiteLimeTrim
    );
    trimLower.position.set(0, (eaveH + 0.44 + shoulderH) * 0.5 + 0.05, s * (shoulderZ + run1 * 0.5));
    trimLower.rotation.x = s * ang1;
    trimLower.userData.isRoofOrnament = true;
    group.add(trimLower);

    const capLower = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.16, 0.09, len1 + 0.16),
      materials.darkTileRidge
    );
    capLower.position.set(0, (eaveH + 0.44 + shoulderH) * 0.5 + 0.14, s * (shoulderZ + run1 * 0.5));
    capLower.rotation.x = s * ang1;
    capLower.userData.isRoofOrnament = true;
    group.add(capLower);

    // Upper shoulder slope from `shoulderZ` up to `earR * 1.18`
    const run2 = Math.max(0.4, shoulderZ - earR * 1.18);
    const rise2 = earBaseH - (shoulderH + 0.42);
    const len2 = Math.hypot(run2, rise2);
    const ang2 = Math.atan2(rise2, run2);

    const trimUpper = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.09, 0.10, len2 + 0.10),
      materials.whiteLimeTrim
    );
    trimUpper.position.set(0, (shoulderH + 0.42 + earBaseH) * 0.5 + 0.05, s * (earR * 1.18 + run2 * 0.5));
    trimUpper.rotation.x = s * ang2;
    trimUpper.userData.isRoofOrnament = true;
    group.add(trimUpper);

    const capUpper = new THREE.Mesh(
      new THREE.BoxGeometry(thickness + 0.16, 0.08, len2 + 0.14),
      materials.darkTileRidge
    );
    capUpper.position.set(0, (shoulderH + 0.42 + earBaseH) * 0.5 + 0.13, s * (earR * 1.18 + run2 * 0.5));
    capUpper.rotation.x = s * ang2;
    capUpper.userData.isRoofOrnament = true;
    group.add(capUpper);

    // Sculpted 3D `灰塑草尾` Eave-End Volute Scroll (`飞檐卷草鳌头`)
    const scrollCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, eaveH + 0.44, s * (halfZ - 0.05)),
      new THREE.Vector3(0, eaveH + 0.52, s * (halfZ + 0.24)),
      new THREE.Vector3(0, eaveH + 0.78, s * (halfZ + 0.30)),
      new THREE.Vector3(0, eaveH + 0.86, s * (halfZ + 0.10)),
      new THREE.Vector3(0, eaveH + 0.70, s * (halfZ + 0.04)),
    ]);
    const scrollMesh = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, scrollCurve.getPoints(10), 0.11, 0.045, 12, 8, 0.05),
      materials.whiteLimeTrim
    );
    scrollMesh.scale.set(1.25, 1.0, 1.0);
    scrollMesh.userData.isRoofOrnament = true;
    group.add(scrollMesh);
  }

  return tagSubtree(group, {});
}

/* ============================================================================
 * PART C: 5-TIER 3D SHIWAN POLYCHROME CERAMIC ROOF RIDGE & 18-PART `鳌鱼`
 * ============================================================================ */

/**
 * 18-Part Sculpted 3D Glazed Ceramic Upturned-Tail Dragon-Carp (`石湾陶塑金翠翘尾鳌鱼`)
 */
export function createCeramicAoYuFish(THREE, materials, { scale = 1.0 } = {}) {
  const fish = new THREE.Group();

  // 1. Glazed Wave-Cloud Pedestal (`琉璃海水江崖座`)
  const waveBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.16, 0.34),
    materials.glazedCobalt
  );
  waveBase.position.set(-0.08, 0.08, 0);
  fish.add(waveBase);

  // 2. Sculpted Dragon-Carp Head, Open Upper/Lower Jaws & Flaming Ruby Pearl (`张口吐珠龙头鱼吻`)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), materials.glazedEmerald);
  skull.scale.set(1.28, 0.95, 0.88);
  skull.position.set(0.06, 0.28, 0);
  fish.add(skull);

  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.22), materials.glazedAmber);
  upperJaw.position.set(0.28, 0.35, 0);
  upperJaw.rotation.z = 0.24;
  fish.add(upperJaw);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.19), materials.glazedEmerald);
  lowerJaw.position.set(0.25, 0.20, 0);
  lowerJaw.rotation.z = -0.18;
  fish.add(lowerJaw);

  const jawPearl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), materials.glazedRuby);
  jawPearl.position.set(0.30, 0.27, 0);
  fish.add(jawPearl);

  // Bulging golden eyes, branched coral horns & sweeping dragon whiskers (`金睛龙角长须`)
  for (const sz of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), materials.glazedAmber);
    eye.position.set(0.16, 0.38, sz * 0.17);
    fish.add(eye);

    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.42, sz * 0.10),
      new THREE.Vector3(-0.12, 0.64, sz * 0.18),
      new THREE.Vector3(-0.24, 0.80, sz * 0.14),
    ]);
    const horn = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, hornCurve.getPoints(6), 0.045, 0.015, 8, 6, 0.04),
      materials.glazedAmber
    );
    fish.add(horn);

    const whiskerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.32, sz * 0.09),
      new THREE.Vector3(0.46, 0.44, sz * 0.22),
      new THREE.Vector3(0.38, 0.62, sz * 0.26),
    ]);
    const whisker = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, whiskerCurve.getPoints(6), 0.022, 0.008, 8, 5, 0.0),
      materials.gildedLacquer
    );
    fish.add(whisker);

    const pectoral = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.28, 6), materials.glazedAmber);
    pectoral.scale.set(1.0, 1.0, 0.35);
    pectoral.position.set(-0.04, 0.22, sz * 0.22);
    pectoral.rotation.x = sz * 0.72;
    pectoral.rotation.z = 0.55;
    fish.add(pectoral);
  }

  // 3. Tapered S-Curved Scaled Carp Body (`高翘S形鳞甲鱼身`)
  const bodyPts = [
    new THREE.Vector3(0.04, 0.26, 0),
    new THREE.Vector3(-0.26, 0.38, 0),
    new THREE.Vector3(-0.44, 0.74, 0),
    new THREE.Vector3(-0.34, 1.14, 0),
    new THREE.Vector3(-0.22, 1.38, 0),
  ];
  const body = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, bodyPts, 0.21, 0.085, 16, 10, 0.09),
    materials.glazedEmerald
  );
  fish.add(body);

  // 4. Dorsal Fin Spines along the S-curve (`金釉背鳍棘刺`)
  for (const [fx, fy, rotZ] of [
    [-0.20, 0.52, 0.45],
    [-0.30, 0.78, 0.85],
    [-0.24, 1.04, 1.15],
  ]) {
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), materials.glazedAmber);
    spine.scale.set(1.0, 1.0, 0.35);
    spine.position.set(fx, fy, 0);
    spine.rotation.z = rotZ;
    fish.add(spine);
  }

  // 5. Five-Plume Bifurcated Glazed Fan Tail (`高翘五羽金翠尾鳍`)
  const tailAngles = [
    [-0.58, materials.glazedAmber, 0.44],
    [-0.28, materials.glazedEmerald, 0.50],
    [0.0, materials.glazedRuby, 0.54],
    [0.28, materials.glazedEmerald, 0.50],
    [0.58, materials.glazedAmber, 0.44],
  ];
  for (const [ang, mat, len] of tailAngles) {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.085, len, 7), mat);
    plume.scale.set(1.0, 1.0, 0.30);
    plume.position.set(-0.22 + Math.sin(ang) * 0.18, 1.54 + Math.cos(ang) * 0.06, 0);
    plume.rotation.z = -ang;
    fish.add(plume);
  }

  fish.scale.setScalar(scale);
  return tagSubtree(fish, { isRoofOrnament: true });
}

/**
 * Helper: 3D Glazed Shiwan Opera Figure Trio (`立体石湾陶塑文武戏出人物群像`)
 */
function createShiwanOperaFigureCluster(THREE, materials, { hScale = 1.0, seed = 0 } = {}) {
  const cluster = new THREE.Group();
  const robeMats = [
    materials.glazedEmerald,
    materials.glazedRuby,
    materials.glazedCobalt,
    materials.glazedAmber,
  ];

  // Recessed stage backing screen
  const stageBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.86 * hScale, 0.62 * hScale, 0.08),
    materials.glazedCobalt
  );
  stageBack.position.y = 0.34 * hScale;
  cluster.add(stageBack);

  for (let f = -1; f <= 1; f++) {
    const fig = new THREE.Group();
    const isGeneral = f === 0;
    const figH = (isGeneral ? 0.52 : 0.44) * hScale;
    fig.position.set(f * 0.25 * hScale, 0.04 * hScale, (f === 0 ? 0.07 : 0.04));

    const robe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055 * hScale, 0.105 * hScale, figH * 0.72, 8),
      robeMats[(seed + f + 4) % robeMats.length]
    );
    robe.position.y = figH * 0.36;
    fig.add(robe);

    const sleeve = new THREE.Mesh(
      new THREE.TorusGeometry(0.075 * hScale, 0.025 * hScale, 6, 10, Math.PI * 1.2),
      robeMats[(seed + f + 2) % robeMats.length]
    );
    sleeve.position.y = figH * 0.50;
    fig.add(sleeve);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.052 * hScale, 10, 8),
      materials.ceramicIvory
    );
    head.position.y = figH * 0.82;
    fig.add(head);

    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062 * hScale, 0.045 * hScale, 0.055 * hScale, 8),
      materials.gildedLacquer
    );
    crown.position.y = figH * 0.92;
    fig.add(crown);

    if (isGeneral) {
      for (const sx of [-1, 1]) {
        const plume = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006 * hScale, 0.014 * hScale, 0.26 * hScale, 5),
          materials.glazedAmber
        );
        plume.position.set(sx * 0.08 * hScale, figH * 1.08, -0.02);
        plume.rotation.z = -sx * 0.42;
        fig.add(plume);
      }
    }

    cluster.add(fig);
  }
  return cluster;
}

/**
 * Helper: 2-Story Glazed Ceramic Miniature Pavilion (`立体石湾陶塑重檐飞阁`)
 */
function createShiwanMiniPavilion(THREE, materials, { hScale = 1.0, seed = 0 } = {}) {
  const pav = new THREE.Group();
  const roofMats = [materials.glazedAmber, materials.glazedEmerald, materials.glazedCobalt];
  const rMat = roofMats[seed % roofMats.length];

  // Lower colonnaded hall
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.56 * hScale, 0.08 * hScale, 0.32 * hScale),
    materials.ceramicIvory
  );
  plinth.position.y = 0.04 * hScale;
  pav.add(plinth);

  const lowerCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.42 * hScale, 0.34 * hScale, 0.24 * hScale),
    materials.glazedRuby
  );
  lowerCore.position.y = 0.25 * hScale;
  pav.add(lowerCore);

  const lowerEave = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * hScale, 0.42 * hScale, 0.16 * hScale, 6),
    rMat
  );
  lowerEave.position.y = 0.48 * hScale;
  pav.add(lowerEave);

  // Upper turret + upturned hexagonal eave + finial
  const upperCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15 * hScale, 0.17 * hScale, 0.26 * hScale, 6),
    materials.ceramicIvory
  );
  upperCore.position.y = 0.66 * hScale;
  pav.add(upperCore);

  const upperRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.32 * hScale, 0.22 * hScale, 6),
    materials.glazedAmber
  );
  upperRoof.position.y = 0.88 * hScale;
  pav.add(upperRoof);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.045 * hScale, 8, 8),
    materials.gildedLacquer
  );
  finial.position.y = 1.02 * hScale;
  pav.add(finial);

  return pav;
}

/**
 * 2. Monumental 5-Tier Shiwan Polychrome Ceramic Roof Ridge (`石湾文如璧陶塑鳌鱼人物花鸟瓦脊`)
 * Fixed `heightScale` vertical stacking so every tier sits flush on its moulded seat without floating!
 */
export function createShiwanCeramicRidge(
  THREE,
  materials,
  {
    spanX = 21.0,
    ridgeY = 7.6,
    heightScale = 1.0,
    withCentralPearl = true,
  } = {}
) {
  const group = new THREE.Group();
  group.position.set(0, ridgeY, 0);

  const s = heightScale;
  const seatH = 0.24 * s;
  const cofferH = 0.28 * s;
  const stageBaseY = seatH + cofferH; // 0.52 * s
  const friezeH = 0.96 * s;
  const friezeW = Math.max(2.2, spanX - 1.55);

  // Tier 1: Moulded Dark-Tile Ridge Saddle (`乌烟瓦脊座`) + White-Lime Lotus Stringcourse (`白灰线脚`)
  const baseSeat = new THREE.Mesh(
    new THREE.BoxGeometry(spanX, seatH, 0.48),
    materials.darkTileRidge
  );
  baseSeat.position.set(0, seatH * 0.5, 0);
  group.add(baseSeat);

  const limeBeadBottom = new THREE.Mesh(
    new THREE.BoxGeometry(spanX + 0.08, 0.06 * s, 0.52),
    materials.whiteLimeTrim
  );
  limeBeadBottom.position.set(0, seatH, 0);
  group.add(limeBeadBottom);

  // Tier 2: Recessed `博古花鸟锦格` Coffer Frieze with Glazed Bamboo Colonnettes & 3D Ceramic Peonies
  const cofferCore = new THREE.Mesh(
    new THREE.BoxGeometry(spanX - 0.16, cofferH, 0.40),
    materials.limeSculpture
  );
  cofferCore.position.set(0, seatH + cofferH * 0.5, 0);
  group.add(cofferCore);

  const cofferDivs = Math.max(4, Math.min(18, Math.floor(spanX / 1.35)));
  const glazeCycle = [
    materials.glazedRuby,
    materials.glazedAmber,
    materials.glazedEmerald,
    materials.glazedCobalt,
  ];
  for (let c = 0; c <= cofferDivs; c++) {
    const cx = -(spanX - 0.44) * 0.5 + (c / cofferDivs) * (spanX - 0.44);
    const colonnette = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032 * s, 0.032 * s, cofferH, 6),
      materials.glazedEmerald
    );
    colonnette.scale.set(1, 1, 6.8);
    colonnette.position.set(cx, seatH + cofferH * 0.5, 0);
    group.add(colonnette);

    if (c < cofferDivs) {
      const midX = cx + (spanX - 0.44) / (cofferDivs * 2);
      for (const sz of [-1, 1]) {
        const flower = new THREE.Mesh(
          new THREE.SphereGeometry(0.065 * s, 8, 8),
          glazeCycle[c % glazeCycle.length]
        );
        flower.scale.set(1.2, 1.0, 0.55);
        flower.position.set(midX, seatH + cofferH * 0.5, sz * 0.21);
        group.add(flower);
      }
    }
  }

  const stageCornice = new THREE.Mesh(
    new THREE.BoxGeometry(spanX - 0.06, 0.075 * s, 0.48),
    materials.whiteLimeTrim
  );
  stageCornice.position.set(0, stageBaseY, 0);
  group.add(stageCornice);

  // Tier 3: Double-Sided Filigree Ceramic Cutout Screens + Rich 3D Sculpted Opera Stages & Pavilions!
  // (`stageBaseY + friezeH * 0.46` — exact single `s` scaling so panels sit flush inside `stageCornice`!)
  for (const zOff of [-0.10, 0.10]) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(friezeW, friezeH),
      materials.shiwanFriezeCutout
    );
    panel.position.set(0, stageBaseY + friezeH * 0.46, zOff);
    group.add(panel);
  }

  const bayCount = Math.max(3, Math.min(11, Math.floor(friezeW / 2.05)));
  for (let i = 0; i < bayCount; i++) {
    const t = bayCount === 1 ? 0.5 : i / (bayCount - 1);
    const px = (t - 0.5) * (friezeW - 1.15);
    if (withCentralPearl && Math.abs(px) < 1.15) continue;

    if (i % 2 === 0) {
      const pav = createShiwanMiniPavilion(THREE, materials, { hScale: s * 0.92, seed: i });
      pav.position.set(px, stageBaseY + 0.02 * s, 0);
      group.add(pav);
    } else {
      const opera = createShiwanOperaFigureCluster(THREE, materials, { hScale: s * 0.95, seed: i });
      opera.position.set(px, stageBaseY + 0.02 * s, 0);
      group.add(opera);
    }
  }

  // Tier 4: Scalloped Emerald-and-Gold Ceramic Crest Rail (`绿琉璃描金云冠脊顶`) + Floral Bosses
  const crestY = stageBaseY + friezeH * 0.88;
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(friezeW + 0.28, 0.14 * s, 0.30),
    materials.glazedEmerald
  );
  topRail.position.set(0, crestY, 0);
  group.add(topRail);

  const giltMould = new THREE.Mesh(
    new THREE.BoxGeometry(friezeW + 0.34, 0.05 * s, 0.33),
    materials.gildedLacquer
  );
  giltMould.position.set(0, crestY + 0.08 * s, 0);
  group.add(giltMould);

  const crestStuds = Math.max(3, Math.min(13, Math.floor(friezeW / 1.8)));
  for (let k = 0; k < crestStuds; k++) {
    const sx = (crestStuds === 1 ? 0 : k / (crestStuds - 1) - 0.5) * (friezeW - 0.6);
    if (withCentralPearl && Math.abs(sx) < 1.35) continue;
    const bud = new THREE.Mesh(
      new THREE.ConeGeometry(0.075 * s, 0.20 * s, 6),
      k % 2 === 0 ? materials.glazedAmber : materials.glazedRuby
    );
    bud.position.set(sx, crestY + 0.18 * s, 0);
    group.add(bud);
  }

  // Tier 5 (Center): Two Glazed Dragons Playing with a Flaming Treasure Pagoda (`双龙戏珠三层火焰宝刹`)
  if (withCentralPearl) {
    const finial = new THREE.Group();
    finial.position.set(0, crestY + 0.06 * s, 0);

    const cloudPed = new THREE.Mesh(
      new THREE.BoxGeometry(1.18 * s, 0.16 * s, 0.36),
      materials.glazedCobalt
    );
    cloudPed.position.y = 0.06 * s;
    finial.add(cloudPed);

    const lotusSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30 * s, 0.22 * s, 0.20 * s, 12),
      materials.glazedEmerald
    );
    lotusSeat.position.y = 0.22 * s;
    finial.add(lotusSeat);

    const lowerGourd = new THREE.Mesh(
      new THREE.SphereGeometry(0.24 * s, 16, 12),
      materials.glazedAmber
    );
    lowerGourd.position.y = 0.48 * s;
    finial.add(lowerGourd);

    const upperGourd = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 * s, 14, 12),
      materials.glazedRuby
    );
    upperGourd.position.y = 0.80 * s;
    finial.add(upperGourd);

    const spireTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.07 * s, 0.28 * s, 10),
      materials.gildedLacquer
    );
    spireTip.position.y = 1.06 * s;
    finial.add(spireTip);

    const flameHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.32 * s, 0.042 * s, 8, 22),
      materials.gildedLacquer
    );
    flameHalo.position.y = 0.72 * s;
    finial.add(flameHalo);

    // Twin S-Curved Coiling Ceramic Dragons flanking the Flaming Pearl (`双龙戏珠`)
    for (const dx of [-1, 1]) {
      const dPts = [
        new THREE.Vector3(dx * 1.08 * s, -0.02 * s, 0),
        new THREE.Vector3(dx * 0.86 * s, 0.28 * s, 0.06),
        new THREE.Vector3(dx * 0.58 * s, 0.18 * s, -0.05),
        new THREE.Vector3(dx * 0.42 * s, 0.56 * s, 0),
      ];
      const dragonBody = new THREE.Mesh(
        createTaperedLimbGeometry(THREE, dPts, 0.075 * s, 0.11 * s, 12, 8, 0.08),
        materials.glazedEmerald
      );
      finial.add(dragonBody);

      const dragonHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.11 * s, 10, 10),
        materials.glazedAmber
      );
      dragonHead.scale.set(1.25, 0.9, 0.85);
      dragonHead.position.set(dx * 0.38 * s, 0.60 * s, 0);
      finial.add(dragonHead);
    }

    group.add(finial);
  }

  // Tier 6 (Both Ends): 18-Part Glazed `鳌鱼` Dragon-Carps + Curling `灰塑草尾` Scrolls
  for (const sgn of [-1, 1]) {
    const fish = createCeramicAoYuFish(THREE, materials, { scale: 0.96 * s });
    fish.position.set(sgn * (spanX * 0.5 - 0.52), stageBaseY - 0.04 * s, 0);
    if (sgn < 0) {
      fish.rotation.y = Math.PI;
    }
    group.add(fish);

    // Upturned `灰塑卷草草尾` at extreme ridge tips
    const tailScroll = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sgn * (spanX * 0.5 - 0.18), seatH + 0.08 * s, 0),
      new THREE.Vector3(sgn * (spanX * 0.5 + 0.16), seatH + 0.24 * s, 0),
      new THREE.Vector3(sgn * (spanX * 0.5 + 0.24), seatH + 0.56 * s, 0),
      new THREE.Vector3(sgn * (spanX * 0.5 + 0.06), seatH + 0.64 * s, 0),
    ]);
    const grassTail = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, tailScroll.getPoints(8), 0.09 * s, 0.04 * s, 10, 7, 0.05),
      materials.whiteLimeTrim
    );
    group.add(grassTail);
  }

  return tagSubtree(group, { isRoofOrnament: true });
}

/* ============================================================================
 * PART D: SHRIMP-BACK BEAMS (`虾公梁`), TANGLONG GATES, MANCHURIAN SCREENS & HALLS
 * ============================================================================ */

/**
 * 3. Cantonese Arched Shrimp-Back Beam Bay (`石雕/木雕弯弓虾公梁 + 瑞狮柁墩 + 驼峰斗栱 + 双层金漆镂空雀替`)
 */
export function createShrimpBackBeamBay(
  THREE,
  materials,
  {
    x = 0,
    zFront = 3.8,
    zBack = 1.6,
    beamY = 4.15,
    useGranite = true,
  } = {}
) {
  const group = new THREE.Group();
  const span = Math.abs(zFront - zBack);
  const zMid = (zFront + zBack) * 0.5;
  const beamMat = useGranite ? materials.carvedGranite : materials.rosewoodTimber;

  // 1. Primary Crescent-Arched `虾公梁` ("Shrimp-Back Beam") + Moulded Upper Chord
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, beamY - 0.10, zBack),
    new THREE.Vector3(x, beamY + 0.24, zMid - span * 0.18),
    new THREE.Vector3(x, beamY + 0.26, zMid + span * 0.18),
    new THREE.Vector3(x, beamY - 0.10, zFront),
  ]);
  const archBeam = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, mainCurve.getPoints(10), 0.125, 0.125, 14, 8, 0.03),
    beamMat
  );
  archBeam.scale.set(0.86, 1.18, 1.0);
  group.add(archBeam);

  // Carved Cloud-Scroll Under-Rib (`虾公梁底卷草垫木`)
  const subCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, beamY - 0.20, zBack + 0.18),
    new THREE.Vector3(x, beamY + 0.08, zMid),
    new THREE.Vector3(x, beamY - 0.20, zFront - 0.18),
  ]);
  const subRib = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, subCurve.getPoints(8), 0.055, 0.055, 10, 6, 0.04),
    useGranite ? materials.carvedGranite : materials.gildedLacquer
  );
  group.add(subRib);

  // 2. Sculpted Stone/Gilded Lion Strut (`瑞狮柁墩`) + `栌斗/一斗三升` Bracket Block atop the `虾公梁`
  const camelBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 0.10, 0.40),
    beamMat
  );
  camelBlock.position.set(x, beamY + 0.28, zMid);
  group.add(camelBlock);

  const lionStrut = createSculptedCantoneseLion(THREE, materials, {
    scale: 0.35,
    mat: useGranite ? materials.carvedGranite : materials.gildedLacquer,
    withBall: true,
  });
  lionStrut.position.set(x, beamY + 0.33, zMid + 0.02);
  group.add(lionStrut);

  const upperDou = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.14, 0.12, 4),
    materials.rosewoodTimber
  );
  upperDou.rotation.y = Math.PI * 0.25;
  upperDou.position.set(x, beamY + 0.64, zMid);
  group.add(upperDou);

  // 3. Framed Openwork Gilded Wood Carving Spandrel Brackets (`双面金漆木雕雀替花牙`, high clearance!)
  for (const [zPos, wSpan] of [
    [zFront - 0.36, Math.min(1.05, span * 0.48)],
    [zBack + 0.36, Math.min(0.88, span * 0.40)],
  ]) {
    const bracket = new THREE.Mesh(
      new THREE.PlaneGeometry(wSpan, 0.42),
      materials.gildedWoodCutout
    );
    bracket.rotation.y = Math.PI * 0.5;
    bracket.position.set(x, beamY - 0.24, zPos);
    group.add(bracket);
  }

  return tagSubtree(group, {});
}

/**
 * 4. Cantonese 13-Bar Sliding Log Gate + Polychrome Door-God Portal (`广式十三根圆木趟栊门与门神大门`)
 */
export function createTanglongSlidingGate(
  THREE,
  materials,
  { width = 3.2, height = 3.65 } = {}
) {
  const group = new THREE.Group();
  const frameDepth = 0.46;

  // Carved Cantonese granite jambs, high flood/spirit threshold & moulded lintel + wooden door-pins (`门簪`)
  for (const sx of [-1, 1]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, height + 0.24, frameDepth),
      materials.carvedGranite
    );
    jamb.position.set(sx * (width * 0.5 + 0.13), (height + 0.24) * 0.5, 0);
    group.add(jamb);

    // Carved stone pillow block (`门枕石`)
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.34, frameDepth + 0.18),
      materials.carvedGranite
    );
    pillow.position.set(sx * (width * 0.5 + 0.13), 0.17, 0.04);
    group.add(pillow);
  }

  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.72, 0.34, frameDepth + 0.10),
    materials.carvedGranite
  );
  lintel.position.set(0, height + 0.25, 0);
  group.add(lintel);

  // 4 Carved gilded hexagonal door-pins (`描金四枚门簪`)
  for (let p = 0; p < 4; p++) {
    const px = -width * 0.33 + (p / 3) * (width * 0.66);
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.075, 0.18, 6),
      materials.gildedLacquer
    );
    pin.rotation.x = Math.PI * 0.5;
    pin.position.set(px, height + 0.25, frameDepth * 0.5 + 0.06);
    group.add(pin);
  }

  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.22, 0.24, 0.34),
    materials.carvedGranite
  );
  threshold.position.set(0, 0.12, 0.06);
  group.add(threshold);

  // Iconic 13 Horizontal Cylindrical Rosewood Bars (`十三根圆木推拉趟栊门`) + Central Carved Lock Stile
  const tanglongH = height * 0.78;
  for (const sx of [-1, 0, 1]) {
    const vStile = new THREE.Mesh(
      new THREE.BoxGeometry(sx === 0 ? 0.08 : 0.11, tanglongH, 0.14),
      materials.rosewoodTimber
    );
    vStile.position.set(sx * (width * 0.46), 0.24 + tanglongH * 0.5, 0.10);
    group.add(vStile);
  }
  const barCount = 13;
  for (let i = 0; i < barCount; i++) {
    const by = 0.36 + (i / (barCount - 1)) * (tanglongH - 0.24);
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, width * 0.94, 10),
      materials.tanglongLog
    );
    bar.rotation.z = Math.PI * 0.5;
    bar.position.set(0, by, 0.10);
    group.add(bar);
  }

  // Upper gilded openwork floral transom (`门楣双面金漆木雕花罩`)
  const transomH = height - tanglongH - 0.24;
  if (transomH > 0.20) {
    const transomFrame = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.96, 0.07, 0.12),
      materials.rosewoodTimber
    );
    transomFrame.position.set(0, 0.24 + tanglongH + 0.035, 0.10);
    group.add(transomFrame);

    const transom = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.94, transomH - 0.04),
      materials.gildedWoodCutout
    );
    transom.position.set(0, height - transomH * 0.5, 0.12);
    group.add(transom);
  }

  // Inner Polychrome Door-God Double Leaves (`彩绘秦琼尉迟恭大红板门`, ajar + brass ring knockers `铺首衔环`)
  const leafW = width * 0.48;
  for (const sx of [-1, 1]) {
    const leafPivot = new THREE.Group();
    leafPivot.position.set(sx * (width * 0.48), 0.24, -0.10);
    leafPivot.rotation.y = sx * 0.34;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, height - 0.26, 0.085),
      materials.doorGodGate
    );
    leaf.position.set(-sx * (leafW * 0.5), (height - 0.26) * 0.5, 0);
    leafPivot.add(leaf);

    const knocker = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.018, 6, 12),
      materials.gildedLacquer
    );
    knocker.position.set(-sx * (leafW * 0.76), (height - 0.26) * 0.48, 0.055);
    leafPivot.add(knocker);

    group.add(leafPivot);
  }

  return tagSubtree(group, {});
}

/**
 * 5. Cantonese Etched Stained-Glass Manchurian Screen Bay (`酸枝雕花套色蚀刻满洲窗格扇门`)
 */
export function createManchurianScreenBay(
  THREE,
  materials,
  { width = 3.2, height = 3.8 } = {}
) {
  const group = new THREE.Group();
  const panelCount = 4;
  const panelW = width / panelCount;

  // Continuous rosewood sill & head rail
  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.08, 0.11),
    materials.rosewoodTimber
  );
  sill.position.y = 0.04;
  group.add(sill);

  for (let i = 0; i < panelCount; i++) {
    const px = -width * 0.5 + (i + 0.5) * panelW;
    const frame = new THREE.Group();
    frame.position.set(px, 0, 0);

    // Lower carved rosewood wainscot + gilded relief panel (`酸枝裙板嵌金漆浮雕`)
    const dadoH = height * 0.26;
    const dado = new THREE.Mesh(
      new THREE.BoxGeometry(panelW - 0.04, dadoH, 0.075),
      materials.rosewoodTimber
    );
    dado.position.y = dadoH * 0.5;
    frame.add(dado);

    const dadoRelief = new THREE.Mesh(
      new THREE.BoxGeometry(panelW - 0.16, dadoH - 0.16, 0.095),
      materials.gildedLacquer
    );
    dadoRelief.position.y = dadoH * 0.5;
    frame.add(dadoRelief);

    // Center jewel-toned Manchurian stained-glass pane + 3D rosewood muntin crossbars (`红蓝琥珀翡翠套色满洲窗芯`)
    const glassH = height * 0.54;
    const glassY = dadoH + glassH * 0.5;
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(panelW - 0.06, glassH, 0.042),
      materials.manchurianWindow
    );
    glass.position.y = glassY;
    frame.add(glass);

    // 3D Carved rosewood window lattice mullions (`立体海棠木棂`)
    for (const ry of [-glassH * 0.26, glassH * 0.26]) {
      const hBar = new THREE.Mesh(
        new THREE.BoxGeometry(panelW - 0.08, 0.028, 0.068),
        materials.rosewoodTimber
      );
      hBar.position.y = glassY + ry;
      frame.add(hBar);
    }
    for (const rx of [-(panelW - 0.08) * 0.26, (panelW - 0.08) * 0.26]) {
      const vBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, glassH - 0.04, 0.068),
        materials.rosewoodTimber
      );
      vBar.position.set(rx, glassY, 0);
      frame.add(vBar);
    }

    // Rosewood outer stiles
    for (const sx of [-1, 1]) {
      const stile = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, height, 0.085),
        materials.rosewoodTimber
      );
      stile.position.set(sx * (panelW * 0.5 - 0.028), height * 0.5, 0);
      frame.add(stile);
    }

    // Upper gilded openwork floral transom (`金漆镂空横披`)
    const topH = height - dadoH - glassH;
    const midRail = new THREE.Mesh(
      new THREE.BoxGeometry(panelW - 0.04, 0.055, 0.085),
      materials.rosewoodTimber
    );
    midRail.position.y = dadoH + glassH;
    frame.add(midRail);

    const topCarving = new THREE.Mesh(
      new THREE.PlaneGeometry(panelW - 0.09, topH - 0.06),
      materials.gildedWoodCutout
    );
    topCarving.position.set(0, dadoH + glassH + topH * 0.5, 0);
    frame.add(topCarving);

    group.add(frame);
  }

  return tagSubtree(group, {});
}

/**
 * Helper: Build Concave Cantonese `碌筒青瓦` Two-Slope Roof with 3D Glazed Drip-Tile Eaves & Rafters
 */
function buildCantoneseCurvedHallRoof(
  THREE,
  materials,
  {
    roofSpanX = 21.6,
    halfD = 4.5,
    overhangZ = 0.78,
    plinthH = 0.62,
    eaveH = 5.2,
    ridgeH = 7.7,
  } = {}
) {
  const roofGroup = new THREE.Group();
  const slopeSpanZ = halfD + overhangZ;
  const riseY = ridgeH - eaveH;

  for (const sz of [-1, 1]) {
    const slopeGeo = createConcaveRoofSlopeGeometry(THREE, {
      spanX: roofSpanX,
      spanZ: slopeSpanZ,
      riseY,
      thickness: 0.16,
      dirZ: sz,
      segX: Math.max(12, Math.round(roofSpanX * 0.8)),
      segZ: 12,
      curvePow: 1.28,
    });
    const slopeMesh = new THREE.Mesh(slopeGeo, materials.lingnanRoofTile);
    slopeMesh.position.set(0, plinthH + eaveH, 0);
    slopeMesh.userData.isRoof = true;
    roofGroup.add(slopeMesh);

    // Emerald-Glazed Eave Fascia Board (`绿琉璃滴水剪边板`)
    const eaveZ = sz * slopeSpanZ;
    const eaveFascia = new THREE.Mesh(
      new THREE.BoxGeometry(roofSpanX + 0.06, 0.12, 0.12),
      materials.glazedEmerald
    );
    eaveFascia.position.set(0, plinthH + eaveH - 0.05, eaveZ);
    eaveFascia.userData.isRoof = true;
    roofGroup.add(eaveFascia);

    // Row of 3D Convex Glazed `瓦当` Eave Drip-Tubes & Exposed Cylindrical Rosewood Rafters (`绿琉璃瓦当与出檐圆木飞椽`)
    const tubeSpacing = 0.56;
    const tubeCount = Math.max(8, Math.floor(roofSpanX / tubeSpacing));
    const eavePitch = Math.atan2(riseY * 0.72, slopeSpanZ);

    for (let t = 0; t <= tubeCount; t++) {
      const tx = -roofSpanX * 0.49 + (t / tubeCount) * (roofSpanX * 0.98);

      const wadang = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 0.24, 8),
        t % 6 === 0 ? materials.glazedAmber : materials.glazedEmerald
      );
      wadang.rotation.x = Math.PI * 0.5 + sz * eavePitch * 0.65;
      wadang.position.set(tx, plinthH + eaveH + 0.03, sz * (slopeSpanZ - 0.04));
      wadang.userData.isRoof = true;
      roofGroup.add(wadang);

      const rafter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.035, overhangZ + 0.34, 6),
        materials.rosewoodTimber
      );
      rafter.rotation.x = Math.PI * 0.5 + sz * eavePitch * 0.75;
      rafter.position.set(tx, plinthH + eaveH - 0.06, sz * (halfD + overhangZ * 0.46));
      rafter.userData.isRoof = true;
      roofGroup.add(rafter);
    }
  }

  // Moulded White-Lime & Dark-Tile Base Main Ridge (`正脊白灰乌烟瓦底脊`)
  const baseRidge = new THREE.Mesh(
    new THREE.BoxGeometry(roofSpanX + 0.08, 0.22, 0.36),
    materials.darkTileRidge
  );
  baseRidge.position.set(0, plinthH + ridgeH + 0.04, 0);
  baseRidge.userData.isRoof = true;
  roofGroup.add(baseRidge);

  return roofGroup;
}

/**
 * 6. Complete Museum-Grade Cantonese `硬山镬耳` Ancestral Hall (`广式硬山镬耳祠堂大殿`)
 */
export function createLingnanHall(
  THREE,
  materials,
  {
    width = 22.0,
    depth = 9.0,
    baseY = PLAIN_Y,
    plinthH = 0.62,
    eaveH = 5.2,
    ridgeH = 7.7,
    bays = 5,
    frontStyle = 'manchurianHall',
    twoStory = false,
    useOysterGable = false,
    plaqueMat = null,
    withSteps = true,
  } = {}
) {
  const group = new THREE.Group();
  group.position.y = baseY;

  const halfW = width * 0.5;
  const halfD = depth * 0.5;

  // 1. Three-Tier Moulded Cantonese Granite Sumpter Plinth (`麻石须弥束腰台基`, anti-Z-fight stepped heights!)
  const footH = Math.min(0.18, plinthH * 0.32);
  const capH = Math.min(0.12, plinthH * 0.22);
  const waistH = Math.max(0.12, plinthH - footH - capH);

  const plinthFoot = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.48, footH, depth + 0.48),
    materials.cantoneseGranite
  );
  plinthFoot.position.set(0, footH * 0.5, 0);
  group.add(plinthFoot);

  const plinthWaist = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.24, waistH, depth + 0.24),
    materials.carvedGranite
  );
  plinthWaist.position.set(0, footH + waistH * 0.5, 0);
  group.add(plinthWaist);

  const plinthCap = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.40, capH, depth + 0.40),
    materials.cantoneseGranite
  );
  plinthCap.position.set(0, plinthH - capH * 0.5, 0);
  group.add(plinthCap);

  // Stepped South Staircase with Flanking Carved Stone Cheek-Walls (`垂带踏道麻石石阶`)
  if (withSteps) {
    const stepW = Math.min(width * 0.40, 6.6);
    const stepCount = Math.max(3, Math.round(plinthH / 0.16));
    for (let s = 0; s < stepCount; s++) {
      const sh = plinthH * ((stepCount - s) / stepCount) - 0.02;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(stepW, Math.max(0.10, sh), 0.34),
        materials.carvedGranite
      );
      step.position.set(0, sh * 0.5, halfD + 0.38 + s * 0.32);
      group.add(step);
    }
    const runLen = stepCount * 0.32 + 0.24;
    for (const sx of [-1, 1]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.22, Math.hypot(runLen, plinthH)),
        materials.carvedGranite
      );
      cheek.position.set(sx * (stepW * 0.5 + 0.13), plinthH * 0.52, halfD + 0.24 + runLen * 0.46);
      cheek.rotation.x = Math.atan2(plinthH, runLen);
      group.add(cheek);
    }
  }

  // 2. Twin Flanking Cantonese Wok-Ear Fire-Sealing Gable Walls (`左右双侧镬耳封火山墙`)
  for (const sx of [-1, 1]) {
    const gable = createWokEarGableWall(THREE, materials, {
      spanZ: depth + 0.24,
      eaveH,
      ridgeH,
      earBonusH: twoStory ? 1.88 : 1.62,
      thickness: 0.46,
      useOysterLower: useOysterGable,
    });
    gable.position.set(sx * (halfW - 0.23), plinthH, 0);
    group.add(gable);
  }

  // 3. Rear North Wall + Carved Rear Eave Frieze (`后檐水磨青砖/生蚝壳大墙`)
  const rearWallH = eaveH - 0.12;
  const rearWall = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.88, rearWallH, 0.42),
    useOysterGable ? materials.oysterShellWall : materials.rubbedBlueBrick
  );
  rearWall.position.set(0, plinthH + rearWallH * 0.5, -halfD + 0.24);
  group.add(rearWall);

  const rearDado = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.82, 0.68, 0.48),
    materials.cantoneseGranite
  );
  rearDado.position.set(0, plinthH + 0.34, -halfD + 0.24);
  group.add(rearDado);

  // 4. Front Colonnade Octagonal Granite Columns (`广式八角白麻石檐柱`), Capitals, `虾公梁` & Openwork Valances
  const bayW = (width - 1.1) / bays;
  const colZ = halfD - 0.52;
  const innerWallZ = frontStyle === 'recessedGate' ? halfD - 2.48 : halfD - 2.15;
  const colH = eaveH - 0.46;

  for (let i = 0; i <= bays; i++) {
    const cx = -(width - 1.1) * 0.5 + i * bayW;

    // Carved octagonal Sumpter plinth + lotus torus (`八角覆盆莲瓣石柱础`)
    const baseOct = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.33, 0.22, 8),
      materials.cantoneseGranite
    );
    baseOct.position.set(cx, plinthH + 0.11, colZ);
    group.add(baseOct);

    const lotusCushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.26, 0.16, 12),
      materials.carvedGranite
    );
    lotusCushion.position.set(cx, plinthH + 0.30, colZ);
    group.add(lotusCushion);

    // Octagonal Cantonese granite front column (`广式八角白麻石檐柱`)
    const shaftH = colH - 0.56;
    const colShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.195, shaftH, 8),
      materials.carvedGranite
    );
    colShaft.position.set(cx, plinthH + 0.38 + shaftH * 0.5, colZ);
    group.add(colShaft);

    // Carved `栌斗` capital block
    const capBlock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.19, 0.18, 4),
      materials.rosewoodTimber
    );
    capBlock.rotation.y = Math.PI * 0.25;
    capBlock.position.set(cx, plinthH + colH - 0.09, colZ);
    group.add(capBlock);

    // Sculpted `虾公梁` bay connecting column back to inner facade!
    if (i > 0 && i < bays) {
      group.add(
        createShrimpBackBeamBay(THREE, materials, {
          x: cx,
          zFront: colZ,
          zBack: innerWallZ,
          beamY: plinthH + colH - 0.56,
          useGranite: frontStyle === 'recessedGate',
        })
      );
    }
  }

  // Front Eaves Rosewood Tie-Beam (`前檐大额枋`), Polychrome Frieze & Gilded Openwork Valance (`双面金漆木雕檐下花罩`)
  const eaveBeam = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.90, 0.26, 0.30),
    materials.rosewoodTimber
  );
  eaveBeam.position.set(0, plinthH + colH + 0.08, colZ);
  group.add(eaveBeam);

  const limeFrieze = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.94, 0.18, 0.24),
    materials.limeSculpture
  );
  limeFrieze.position.set(0, plinthH + colH + 0.28, colZ);
  group.add(limeFrieze);

  const valanceY = plinthH + colH - 0.30;
  if (valanceY - plinthH >= 3.35) {
    const valance = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 1.24, 0.44),
      materials.gildedWoodCutout
    );
    valance.position.set(0, valanceY, colZ + 0.03);
    group.add(valance);
  }

  // 5. Inner Front Facade (`凹肚头门砖雕趟栊抱鼓石` vs `满洲窗格扇门与堂内梁架供案`)
  if (frontStyle === 'recessedGate') {
    for (let b = 0; b < bays; b++) {
      const bx = -(width - 1.1) * 0.5 + (b + 0.5) * bayW;
      const isCenterGate = b === Math.floor(bays * 0.5);
      const isSubGate = bays >= 5 && (b === 1 || b === bays - 2);

      if (isCenterGate || isSubGate) {
        const gateH = isCenterGate ? 3.72 : 3.28;
        const gate = createTanglongSlidingGate(THREE, materials, {
          width: bayW - 0.50,
          height: gateH,
        });
        gate.position.set(bx, plinthH, innerWallZ);
        group.add(gate);

        const topH = rearWallH - (gateH + 0.26);
        if (topH > 0.30) {
          const topWall = new THREE.Mesh(
            new THREE.BoxGeometry(bayW - 0.06, topH, 0.36),
            materials.brickCarving
          );
          topWall.position.set(bx, plinthH + rearWallH - topH * 0.5, innerWallZ);
          group.add(topWall);
        }
      } else {
        // Flanking `凹肚` Bays: Carved Granite Dado + Framed High-Relief Cantonese Brick-Carving Murals (`大型挂线青砖雕壁画`)!
        const wallBase = new THREE.Mesh(
          new THREE.BoxGeometry(bayW - 0.04, 0.88, 0.40),
          materials.cantoneseGranite
        );
        wallBase.position.set(bx, plinthH + 0.44, innerWallZ);
        group.add(wallBase);

        const muralH = rearWallH - 0.88;
        const muralFrame = new THREE.Mesh(
          new THREE.BoxGeometry(bayW - 0.04, muralH, 0.32),
          materials.rubbedBlueBrick
        );
        muralFrame.position.set(bx, plinthH + 0.88 + muralH * 0.5, innerWallZ);
        group.add(muralFrame);

        const muralRelief = new THREE.Mesh(
          new THREE.BoxGeometry(bayW - 0.32, muralH - 0.28, 0.40),
          materials.brickCarving
        );
        muralRelief.position.set(bx, plinthH + 0.88 + muralH * 0.5, innerWallZ + 0.04);
        group.add(muralRelief);
      }
    }

    // Twin Extruded Spiral Drum-Stones & 15-Part Sculpted Guardian Lions (`头门螺璇抱鼓石与南派戏球石狮`)!
    for (const sx of [-1, 1]) {
      const drumUnit = createCarvedDrumStone(THREE, materials, { side: sx });
      drumUnit.position.set(sx * (bayW * 0.5 + 0.06), plinthH, colZ + 0.38);
      group.add(drumUnit);
    }
  } else {
    // `manchurianHall`: Glowing Ruby/Sapphire/Amber/Emerald Manchurian Stained-Glass Screen Doors + Interior Ancestral Hall Furnishings!
    const screenH = Math.min(3.92, rearWallH - 0.72);
    for (let b = 0; b < bays; b++) {
      const bx = -(width - 1.1) * 0.5 + (b + 0.5) * bayW;
      const screen = createManchurianScreenBay(THREE, materials, {
        width: bayW - 0.14,
        height: screenH,
      });
      screen.position.set(bx, plinthH, innerWallZ);
      group.add(screen);

      const upperTransomWall = new THREE.Mesh(
        new THREE.BoxGeometry(bayW - 0.04, rearWallH - screenH, 0.28),
        materials.limeSculpture
      );
      upperTransomWall.position.set(bx, plinthH + screenH + (rearWallH - screenH) * 0.5, innerWallZ);
      group.add(upperTransomWall);
    }

    // Interior Rosewood Hypostyle Columns (`金柱`), Coffered Tie-Beams (`抬梁月梁`) & Ancestral Altar Table (`酸枝翘头供案`)
    // Strictly below `plinthH + eaveH - 0.22` so zero roof pokes!
    const hypostyleZ = -0.35;
    for (const sx of [-1, 1]) {
      const gx = sx * bayW * 1.0;
      const goldCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.21, colH - 0.10, 12),
        materials.rosewoodTimber
      );
      goldCol.position.set(gx, plinthH + (colH - 0.10) * 0.5, hypostyleZ);
      group.add(goldCol);
    }

    const altarW = Math.min(width * 0.28, 4.6);
    const altarTop = new THREE.Mesh(
      new THREE.BoxGeometry(altarW, 0.14, 1.05),
      materials.rosewoodTimber
    );
    altarTop.position.set(0, plinthH + 1.08, -halfD + 1.95);
    group.add(altarTop);

    const altarApron = new THREE.Mesh(
      new THREE.PlaneGeometry(altarW - 0.24, 0.42),
      materials.gildedWoodCutout
    );
    altarApron.position.set(0, plinthH + 0.82, -halfD + 2.46);
    group.add(altarApron);

    for (const lx of [-altarW * 0.42, altarW * 0.42]) {
      for (const lz of [-0.38, 0.38]) {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 1.04, 0.12),
          materials.rosewoodTimber
        );
        leg.position.set(lx, plinthH + 0.52, -halfD + 1.95 + lz);
        group.add(leg);
      }
    }
  }

  // Optional Upper Clerestory Gallery & Seven-Bay Gilded Ancestral Shrine (`后进崇德堂二层神龛楼阁`)
  if (twoStory) {
    const upperDeck = new THREE.Mesh(
      new THREE.BoxGeometry(width - 1.35, 0.12, 1.25),
      materials.rosewoodTimber
    );
    upperDeck.position.set(0, plinthH + 3.48, colZ - 0.62);
    group.add(upperDeck);

    const upperBalcony = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 1.4, 0.68),
      materials.castIronCutout
    );
    upperBalcony.position.set(0, plinthH + 3.88, colZ - 0.16);
    group.add(upperBalcony);

    // Interior Gilded Seven-Bay Carved Ancestral Spirit Niche (`后进七间金漆木雕传世神龛`, safely below roof!)
    const shrineW = Math.min(width * 0.62, 14.2);
    const shrineH = Math.min(4.4, eaveH - 0.85);
    const shrineCore = new THREE.Mesh(
      new THREE.BoxGeometry(shrineW, shrineH, 1.15),
      materials.rosewoodTimber
    );
    shrineCore.position.set(0, plinthH + shrineH * 0.5, -halfD + 1.28);
    group.add(shrineCore);

    const shrineGoldFront = new THREE.Mesh(
      new THREE.PlaneGeometry(shrineW - 0.3, shrineH - 0.4),
      materials.gildedWoodCutout
    );
    shrineGoldFront.position.set(0, plinthH + shrineH * 0.5, -halfD + 1.88);
    group.add(shrineGoldFront);
  }

  // Framed Ceremonial Gold-on-Black Plaque (`陈氏书院` / `聚贤堂` / `崇德堂`)
  if (plaqueMat) {
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(0, plinthH + colH - 0.08, colZ + 0.20);
    plaqueGroup.rotation.x = 0.11;

    const pBack = new THREE.Mesh(
      new THREE.BoxGeometry(3.18, 1.16, 0.10),
      materials.gildedLacquer
    );
    plaqueGroup.add(pBack);

    const pFace = new THREE.Mesh(
      new THREE.BoxGeometry(2.96, 0.98, 0.14),
      plaqueMat
    );
    plaqueGroup.add(pFace);
    group.add(plaqueGroup);
  }

  // 6. Concave-Curved Cantonese `碌筒青瓦` Roof + 3D Glazed Drip-Tile Eaves & Rafters
  group.add(
    buildCantoneseCurvedHallRoof(THREE, materials, {
      roofSpanX: width - 0.40,
      halfD,
      overhangZ: 0.78,
      plinthH,
      eaveH,
      ridgeH,
    })
  );

  return tagSubtree(group, {});
}

/**
 * 7. Cantonese Covered Courtyard Cloister Gallery (`连廊穿插 · 绿琉璃竹节花栏与金漆花罩游廊`)
 * Maintains >= 3.1m clear central walkway headroom!
 */
export function createLingnanGalleryCorridor(
  THREE,
  materials,
  {
    lengthZ = 9.6,
    widthX = 2.6,
    baseY = PLAIN_Y,
    deckH = 0.34,
    eaveH = 3.55,
    ridgeH = 4.55,
  } = {}
) {
  const group = new THREE.Group();
  group.position.y = baseY;

  // Raised granite gallery deck
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(widthX, deckH, lengthZ),
    materials.cantoneseGranite
  );
  deck.position.set(0, deckH * 0.5, 0);
  group.add(deck);

  const bays = Math.max(2, Math.round(lengthZ / 2.6));
  const stepZ = lengthZ / bays;
  const postX = widthX * 0.5 - 0.22;
  const colH = eaveH - deckH;

  for (let i = 0; i <= bays; i++) {
    const pz = -lengthZ * 0.5 + i * stepZ;
    for (const sx of [-1, 1]) {
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.21, 0.22, 8),
        materials.carvedGranite
      );
      base.position.set(sx * postX, deckH + 0.11, pz);
      group.add(base);

      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.105, 0.118, colH - 0.22, 10),
        materials.rosewoodTimber
      );
      post.position.set(sx * postX, deckH + 0.22 + (colH - 0.22) * 0.5, pz);
      group.add(post);
    }

    // High arched cross-tie above headroom (`y >= eaveH - 0.14`, >= 3.05m above deck!)
    const crossTie = new THREE.Mesh(
      new THREE.BoxGeometry(widthX - 0.36, 0.13, 0.14),
      materials.rosewoodTimber
    );
    crossTie.position.set(0, eaveH - 0.10, pz);
    group.add(crossTie);
  }

  // Side `美人靠` / Lime-Sculpture & Green-Glazed Ceramic Bamboo Balustrades + Upper Gilded Valance along outer X edges!
  for (const sx of [-1, 1]) {
    const railLow = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.34, lengthZ - 0.2),
      materials.limeSculpture
    );
    railLow.position.set(sx * postX, deckH + 0.20, 0);
    group.add(railLow);

    // Green-glazed bamboo balusters along rail
    const balCount = Math.max(6, Math.floor(lengthZ * 2.2));
    for (let b = 0; b < balCount; b++) {
      const bz = -(lengthZ - 0.5) * 0.5 + (b / (balCount - 1)) * (lengthZ - 0.5);
      const bamboo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.22, 6),
        materials.glazedEmerald
      );
      bamboo.position.set(sx * postX, deckH + 0.48, bz);
      group.add(bamboo);
    }

    const railCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.075, lengthZ - 0.1),
      materials.glazedEmerald
    );
    railCap.position.set(sx * postX, deckH + 0.62, 0);
    group.add(railCap);

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.20, lengthZ),
      materials.rosewoodTimber
    );
    beam.position.set(sx * postX, eaveH - 0.10, 0);
    group.add(beam);

    const valance = new THREE.Mesh(
      new THREE.PlaneGeometry(lengthZ - 0.3, 0.32),
      materials.gildedWoodCutout
    );
    valance.rotation.y = Math.PI * 0.5;
    valance.position.set(sx * postX, eaveH - 0.34, 0);
    group.add(valance);
  }

  // Concave Two-Slope Gallery Roof along Z (built with `createConcaveRoofSlopeGeometry` rotated 90°!)
  const halfW = widthX * 0.5 + 0.38;
  const riseY = ridgeH - eaveH;
  for (const sx of [-1, 1]) {
    const slopeGeo = createConcaveRoofSlopeGeometry(THREE, {
      spanX: lengthZ + 0.28,
      spanZ: halfW,
      riseY,
      thickness: 0.12,
      dirZ: sx,
      segX: Math.max(8, Math.round(lengthZ)),
      segZ: 8,
      curvePow: 1.24,
    });
    slopeGeo.rotateY(Math.PI * 0.5);
    const slope = new THREE.Mesh(slopeGeo, materials.lingnanRoofTile);
    slope.position.set(0, eaveH, 0);
    slope.userData.isRoof = true;
    group.add(slope);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.10, lengthZ + 0.30),
      materials.glazedEmerald
    );
    trim.position.set(sx * halfW, eaveH - 0.04, 0);
    trim.userData.isRoof = true;
    group.add(trim);
  }

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.18, lengthZ + 0.32),
    materials.limeSculpture
  );
  ridge.position.set(0, ridgeH + 0.05, 0);
  ridge.userData.isRoof = true;
  group.add(ridge);

  return tagSubtree(group, {});
}

/**
 * 8. Imperial Stone Flagstaff Assembly (`清代举人功名双石桅杆夹`, 11.8m tall, with sculpted lions!)
 */
export function createImperialFlagstaff(THREE, materials, { baseY = PLAIN_Y, height = 11.8 } = {}) {
  const group = new THREE.Group();
  group.position.y = baseY;

  const pedLower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.34, 0.40, 8),
    materials.cantoneseGranite
  );
  pedLower.position.y = 0.20;
  group.add(pedLower);

  const pedUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 1.04, 0.36, 8),
    materials.carvedGranite
  );
  pedUpper.position.y = 0.58;
  group.add(pedUpper);

  // Twin vertical carved granite clamping slabs (`抱杆双麻石夹杆石`) crowned with sculpted stone lions!
  for (const sx of [-0.30, 0.30]) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 3.68, 0.78),
      materials.carvedGranite
    );
    slab.position.set(sx, 0.76 + 1.84, 0);
    group.add(slab);

    const topLion = createSculptedCantoneseLion(THREE, materials, {
      scale: 0.38,
      mat: materials.carvedGranite,
      withBall: sx > 0,
    });
    topLion.position.set(sx, 4.44, 0.12);
    group.add(topLion);
  }

  for (const cy of [1.65, 3.35]) {
    const collar = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.12, 0.88),
      materials.castIronDark
    );
    collar.position.y = cy;
    group.add(collar);
  }

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.195, height, 14),
    materials.ironwoodMast
  );
  mast.position.y = 0.76 + height * 0.5;
  group.add(mast);

  // Two-tier Imperial Honor Box-Baskets (`双层功名升斗`) with carved corner struts & gilded bells
  for (const [dy, scale] of [
    [height * 0.66, 1.0],
    [height * 0.83, 0.82],
  ]) {
    const dou = new THREE.Group();
    dou.position.y = 0.76 + dy;

    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48 * scale, 0.28 * scale, 0.40 * scale, 4),
      materials.rosewoodTimber
    );
    basket.rotation.y = Math.PI * 0.25;
    dou.add(basket);

    const giltRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.76 * scale, 0.085 * scale, 0.76 * scale),
      materials.gildedLacquer
    );
    giltRim.position.y = 0.21 * scale;
    dou.add(giltRim);

    for (const cx of [-0.34 * scale, 0.34 * scale]) {
      for (const cz of [-0.34 * scale, 0.34 * scale]) {
        const bell = new THREE.Mesh(
          new THREE.ConeGeometry(0.045 * scale, 0.12 * scale, 6),
          materials.gildedLacquer
        );
        bell.position.set(cx, 0.10 * scale, cz);
        dou.add(bell);
      }
    }

    group.add(dou);
  }

  const finialBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.12, 0.16, 10),
    materials.gildedLacquer
  );
  finialBase.position.y = 0.76 + height + 0.08;
  group.add(finialBase);

  const finialGourd = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    materials.gildedLacquer
  );
  finialGourd.scale.set(1, 1.55, 1);
  finialGourd.position.y = 0.76 + height + 0.32;
  group.add(finialGourd);

  return tagSubtree(group, {});
}

/* ============================================================================
 * PART E: HISTORIC XIGUAN MANSIONS, LYCHEE ARCH BRIDGE & WATERSIDE PAVILION
 * ============================================================================ */

/**
 * 9. Historic Xiguan Brick Mansion (`西关大屋 · 青砖金字/镬耳山墙、脚门趟栊与满洲窗街巷民居`)
 * Populates East/West Enlongli lanes & South Lychee Bay bank so the Academy sits in an authentic Qing Guangzhou fabric!
 */
export function createXiguanMansion(
  THREE,
  materials,
  {
    width = 9.2,
    depth = 7.8,
    eaveH = 5.4,
    ridgeH = 7.3,
    plinthH = 0.44,
    wokEar = true,
    rotY = 0,
  } = {}
) {
  const house = new THREE.Group();
  const halfW = width * 0.5;
  const halfD = depth * 0.5;

  // Granite plinth (`西关麻石高勒脚防潮台基`)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.24, plinthH, depth + 0.24),
    materials.cantoneseGranite
  );
  plinth.position.y = plinthH * 0.5;
  house.add(plinth);

  // Main Xiguan rubbed blue-brick body (`西关青砖大屋墙体`)
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.52, eaveH, depth - 0.16),
    materials.xiguanBrick
  );
  body.position.y = plinthH + eaveH * 0.5;
  house.add(body);

  // Granite dado band around house
  const dado = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.44, 0.76, depth - 0.08),
    materials.cantoneseGranite
  );
  dado.position.y = plinthH + 0.38;
  house.add(dado);

  // Twin Gables (`西关镬耳山墙` or stepped `金字山墙`)
  for (const sx of [-1, 1]) {
    if (wokEar) {
      const gable = createWokEarGableWall(THREE, materials, {
        spanZ: depth,
        eaveH,
        ridgeH,
        earBonusH: 1.18,
        thickness: 0.36,
        useOysterLower: false,
      });
      gable.position.set(sx * (halfW - 0.18), plinthH, 0);
      house.add(gable);
    } else {
      const gWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, eaveH, depth),
        materials.xiguanBrick
      );
      gWall.position.set(sx * (halfW - 0.18), plinthH + eaveH * 0.5, 0);
      house.add(gWall);

      const peakShape = new THREE.Shape();
      peakShape.moveTo(-halfD, eaveH);
      peakShape.lineTo(0, ridgeH + 0.42);
      peakShape.lineTo(halfD, eaveH);
      peakShape.closePath();
      const pGeo = new THREE.ExtrudeGeometry(peakShape, { depth: 0.36, bevelEnabled: false });
      pGeo.translate(0, 0, -0.18);
      pGeo.rotateY(Math.PI * 0.5);
      const pMesh = new THREE.Mesh(pGeo, materials.xiguanBrick);
      pMesh.position.set(sx * (halfW - 0.18), plinthH, 0);
      pMesh.userData.isRoofOrnament = true;
      house.add(pMesh);
    }
  }

  // Front Xiguan `三件头` Entrance (`矮脚门 + 趟栊门`) + Upper Floor Stained-Glass `满洲窗` & Cast-Iron Balcony!
  const gate = createTanglongSlidingGate(THREE, materials, {
    width: Math.min(2.45, width * 0.30),
    height: 2.85,
  });
  gate.position.set(0, plinthH, halfD - 0.04);
  house.add(gate);

  // Two steps at entrance
  for (let s = 0; s < 2; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, plinthH * ((2 - s) / 2), 0.30),
      materials.carvedGranite
    );
    step.position.set(0, plinthH * ((2 - s) / 4), halfD + 0.24 + s * 0.28);
    house.add(step);
  }

  // Upper floor glowing Manchurian stained-glass windows (`二楼满洲窗与铁铸花栏`)
  const winCount = width > 8.0 ? 3 : 2;
  for (let w = 0; w < winCount; w++) {
    const wx = (winCount === 1 ? 0 : w / (winCount - 1) - 0.5) * (width - 2.8);
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 1.48, 0.12),
      materials.rosewoodTimber
    );
    winFrame.position.set(wx, plinthH + eaveH - 1.28, halfD - 0.02);
    house.add(winFrame);

    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 1.32, 0.15),
      materials.manchurianWindow
    );
    winGlass.position.set(wx, plinthH + eaveH - 1.28, halfD - 0.01);
    house.add(winGlass);
  }

  const balconyRail = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 1.6, 0.56),
    materials.castIronCutout
  );
  balconyRail.position.set(0, plinthH + eaveH - 1.78, halfD + 0.16);
  house.add(balconyRail);

  // Concave Cantonese Tiled Roof + Simple `灰塑` Ridge
  house.add(
    buildCantoneseCurvedHallRoof(THREE, materials, {
      roofSpanX: width - 0.34,
      halfD,
      overhangZ: 0.58,
      plinthH,
      eaveH,
      ridgeH,
    })
  );

  const limeCrest = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.6, 0.24, 0.26),
    materials.limeSculpture
  );
  limeCrest.position.set(0, plinthH + ridgeH + 0.20, 0);
  limeCrest.userData.isRoofOrnament = true;
  house.add(limeCrest);

  house.rotation.y = rotY;
  return tagSubtree(house, {});
}

/**
 * 10. Cantonese Single-Arch Carved Granite Canal Bridge (`西关荔枝湾麻石单孔拱桥 · 龙津/彩虹桥意象`)
 * Spans the Lychee Bay Canal along Z (`spanZ = 20.6m`), leaving central `3.8m` walkway completely unobstructed!
 */
export function createLycheeArchBridge(THREE, materials, { spanZ = 20.6, widthX = 4.8 } = {}) {
  const bridge = new THREE.Group();
  const halfSpan = spanZ * 0.5;
  const archR = 7.4;
  const archCenterY = -3.85; // Crown rises to `-3.85 + 7.4 = +3.55` relative to `WATER_Y`

  // 1. Twin Granite Bridge Abutments (`南北麻石桥台`)
  for (const sz of [-1, 1]) {
    const abut = new THREE.Mesh(
      new THREE.BoxGeometry(widthX + 0.50, 2.25, 3.1),
      materials.cantoneseGranite
    );
    abut.position.set(0, 0.35, sz * (halfSpan - 1.35));
    bridge.add(abut);
  }

  // 2. Extruded Single-Arch Stone Vault & Stepped Bridge Deck (`单孔圆弧麻石券洞与拱背石阶`)
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, 0.82);
  const deckSteps = 20;
  for (let i = 0; i <= deckSteps; i++) {
    const u = i / deckSteps;
    const z = (u - 0.5) * spanZ;
    const yDeck = 0.92 + Math.pow(Math.cos((u - 0.5) * Math.PI), 1.35) * 2.15;
    shape.lineTo(z, yDeck);
  }
  shape.lineTo(halfSpan, 0.05);
  shape.lineTo(6.4, 0.05);
  const startAng = Math.acos(6.4 / archR);
  const endAng = Math.PI - startAng;
  shape.absarc(0, archCenterY, archR, startAng, endAng, false);
  shape.lineTo(-halfSpan, 0.05);
  shape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(shape, {
    depth: widthX,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 28,
  });
  archGeo.translate(0, 0, -widthX * 0.5);
  archGeo.rotateY(Math.PI * 0.5);

  const vaultMesh = new THREE.Mesh(archGeo, materials.cantoneseGranite);
  bridge.add(vaultMesh);

  // Carved Stone Arch Ring Moulding (`麻石券脸锁口石与吸水兽`)
  const ringBand = createExtrudedYZArchBand(THREE, {
    innerR: archR - 0.02,
    outerR: archR + 0.32,
    startAng,
    endAng,
    depthX: widthX + 0.16,
    mat: materials.carvedGranite,
    segs: 28,
  });
  ringBand.position.set(0, archCenterY, 0);
  bridge.add(ringBand);

  // Carved Keystone Dragon-Head Waterspout (`桥顶吸水瑞兽镇水石`) on East & West spandrels
  for (const sx of [-1, 1]) {
    const beast = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      materials.carvedGranite
    );
    beast.scale.set(1.2, 0.95, 0.95);
    beast.position.set(sx * (widthX * 0.5 + 0.12), 2.75, 0);
    bridge.add(beast);
  }

  // 3. Stepped Granite Treads along the Bridge Approaches (`拱桥麻石防滑踏步`)
  for (let i = 1; i < deckSteps; i++) {
    const u = i / deckSteps;
    const z = (u - 0.5) * spanZ;
    const yDeck = 0.92 + Math.pow(Math.cos((u - 0.5) * Math.PI), 1.35) * 2.15;
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(widthX - 0.72, 0.08, (spanZ / deckSteps) * 0.86),
      materials.carvedGranite
    );
    tread.position.set(0, yDeck + 0.03, z);
    bridge.add(tread);
  }

  // 4. Flanking Carved Granite & Cast-Iron Balustrades (`东西两侧麻石望柱与通花桥栏`)
  const postPairs = 9;
  for (const sx of [-1, 1]) {
    const bx = sx * (widthX * 0.5 - 0.20);
    const railPts = [];

    for (let p = 0; p < postPairs; p++) {
      const u = p / (postPairs - 1);
      const pz = (u - 0.5) * (spanZ - 0.8);
      const py = 0.92 + Math.pow(Math.cos((u - 0.5) * Math.PI), 1.35) * 2.15;
      railPts.push(new THREE.Vector3(bx, py + 0.78, pz));

      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.96, 0.22),
        materials.carvedGranite
      );
      post.position.set(bx, py + 0.44, pz);
      bridge.add(post);

      if (p === 0 || p === postPairs - 1 || p === Math.floor(postPairs * 0.5)) {
        const pLion = createSculptedCantoneseLion(THREE, materials, {
          scale: 0.34,
          mat: materials.carvedGranite,
          withBall: sx > 0,
        });
        pLion.position.set(bx, py + 0.92, pz);
        bridge.add(pLion);
      } else {
        const lotusCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 10, 8),
          materials.carvedGranite
        );
        lotusCap.scale.set(1, 1.25, 1);
        lotusCap.position.set(bx, py + 1.00, pz);
        bridge.add(lotusCap);
      }
    }

    const handrail = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, railPts, 0.075, 0.075, 20, 6, 0.0),
      materials.carvedGranite
    );
    bridge.add(handrail);

    const lowPts = railPts.map((pt) => new THREE.Vector3(pt.x, pt.y - 0.54, pt.z));
    const lowRail = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, lowPts, 0.065, 0.065, 20, 6, 0.0),
      materials.carvedGranite
    );
    bridge.add(lowRail);
  }

  return tagSubtree(bridge, {});
}

/**
 * 11. Waterside Octagonal Glazed Lingnan Pavilion (`荔湾南岸八角重檐琉璃荷风亭`)
 */
export function createWatersideOctagonalPavilion(THREE, materials, { radius = 2.85 } = {}) {
  const pav = new THREE.Group();

  // Octagonal carved granite plinth + 3 south/north steps
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.35, radius + 0.48, 0.52, 8),
    materials.cantoneseGranite
  );
  plinth.position.y = 0.26;
  pav.add(plinth);

  const colR = radius - 0.28;
  const colH = 3.15;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(ang) * colR;
    const cz = Math.sin(ang) * colR;

    const cBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.21, 0.22, 8),
      materials.carvedGranite
    );
    cBase.position.set(cx, 0.63, cz);
    pav.add(cBase);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.13, colH - 0.22, 10),
      materials.vermilionLacquer
    );
    col.position.set(cx, 0.74 + (colH - 0.22) * 0.5, cz);
    pav.add(col);

    // `美人靠` balustrade on 6 sides (leaving North canal side & South garden side open!)
    const nextAng = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
    const midAng = (ang + nextAng) * 0.5;
    if (Math.abs(Math.sin(midAng)) < 0.88) {
      const mx = Math.cos(midAng) * colR * 0.92;
      const mz = Math.sin(midAng) * colR * 0.92;
      const segLen = 2 * colR * Math.sin(Math.PI / 8) - 0.22;

      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(segLen, 0.42, 0.22),
        materials.limeSculpture
      );
      bench.position.set(mx, 0.73, mz);
      bench.rotation.y = -midAng + Math.PI * 0.5;
      pav.add(bench);
    }
  }

  // Ring tie-beam & gilded openwork valance
  const ringBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(colR + 0.08, colR + 0.08, 0.26, 8, 1, true),
    materials.rosewoodTimber
  );
  ringBeam.position.y = 0.52 + colH;
  pav.add(ringBeam);

  // Double-Eave Octagonal Emerald-Glazed Roof (`八角重檐绿琉璃攒尖顶`) + Upturned Ceramic Ridge Spurs & Treasure Finial
  const lowerEave = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius + 0.78, 0.92, 8),
    materials.glazedEmerald
  );
  lowerEave.position.y = 0.52 + colH + 0.56;
  lowerEave.userData.isRoof = true;
  pav.add(lowerEave);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.58, 0.58, 8),
    materials.limeSculpture
  );
  neck.position.y = 0.52 + colH + 1.24;
  neck.userData.isRoofOrnament = true;
  pav.add(neck);

  const upperRoof = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 0.92, 1.38, 8),
    materials.glazedEmerald
  );
  upperRoof.position.y = 0.52 + colH + 2.18;
  upperRoof.userData.isRoof = true;
  pav.add(upperRoof);

  // 8 Amber-Glazed Corner Ridge Ribs + Upturned `翘角` Finials
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const spur = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.34, 6),
      materials.glazedAmber
    );
    spur.position.set(
      Math.cos(ang) * (radius + 0.74),
      0.52 + colH + 0.24,
      Math.sin(ang) * (radius + 0.74)
    );
    spur.rotation.z = -Math.cos(ang) * 0.55;
    spur.rotation.x = Math.sin(ang) * 0.55;
    spur.userData.isRoofOrnament = true;
    pav.add(spur);
  }

  const finialTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.20, 12, 10),
    materials.glazedAmber
  );
  finialTop.scale.set(1, 1.45, 1);
  finialTop.position.y = 0.52 + colH + 2.98;
  finialTop.userData.isRoofOrnament = true;
  pav.add(finialTop);

  return tagSubtree(pav, {});
}

/* ============================================================================
 * PART F: BOTANICAL GROVES (BANYAN, MAGNOLIA, FEATHERED BAMBOO), BOATS & LANTERNS
 * ============================================================================ */

/**
 * 12. Ancient Lingnan Small-Leaf Banyan Tree with Curved Hanging Aerial Roots (`岭南百年细叶古榕 · 垂地气生根`)
 * Uses `createTaperedLimbGeometry`, `createOrganicCushionGeometry`, and `createCurvedSprayCardGeometry`!
 */
export function createLingnanBanyanTree(
  THREE,
  materials,
  { scale = 1.0, seed = 1, swayTargets = null } = {}
) {
  const tree = new THREE.Group();

  // 1. Fluted Buttress Roots (`盘曲板根`)
  for (let r = 0; r < 7; r++) {
    const ang = (r / 7) * Math.PI * 2 + seed * 0.35;
    const rootPts = [
      new THREE.Vector3(Math.cos(ang) * 0.26, 1.45, Math.sin(ang) * 0.26),
      new THREE.Vector3(Math.cos(ang + 0.08) * 0.76, 0.54, Math.sin(ang + 0.08) * 0.76),
      new THREE.Vector3(Math.cos(ang + 0.20) * 1.42, 0.03, Math.sin(ang + 0.20) * 1.42),
    ];
    const rootMesh = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, rootPts, 0.20, 0.065, 10, 7, 0.08),
      materials.banyanBark
    );
    rootMesh.scale.set(1.0, 1.32, 1.0);
    tree.add(rootMesh);
  }

  // 2. Gnarled Fluted Main Trunk
  const trunkPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.15 * Math.sin(seed), 1.65, 0.12 * Math.cos(seed)),
    new THREE.Vector3(-0.10 * Math.cos(seed), 3.30, 0.08 * Math.sin(seed)),
  ];
  const trunk = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, trunkPts, 0.54, 0.36, 14, 10, 0.09),
    materials.banyanBark
  );
  tree.add(trunk);

  // 3. Crown Sway Group: 7 Spreading Boughs + 20 Curved Hanging Aerial Roots (`独木成林 · 垂地气生根`) + Smooth Canopy
  const crownPivot = new THREE.Group();
  tree.add(crownPivot);
  if (swayTargets) {
    swayTargets.push({ mesh: crownPivot, amp: 0.012, speed: 0.72, phase: seed * 1.37 });
  }

  const sprayGeo = createCurvedSprayCardGeometry(THREE, 2.25, 1.85, 0.26);
  const boughCount = 7;

  for (let b = 0; b < boughCount; b++) {
    const ang = (b / boughCount) * Math.PI * 2 + seed * 0.45;
    const reach = 2.75 + (b % 3) * 0.55;
    const endX = Math.cos(ang) * reach;
    const endZ = Math.sin(ang) * reach;
    const endY = 4.40 + (b % 3) * 0.38;

    const boughPts = [
      new THREE.Vector3(0, 2.90, 0),
      new THREE.Vector3(endX * 0.48, 3.92, endZ * 0.48),
      new THREE.Vector3(endX, endY, endZ),
    ];
    const bough = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, boughPts, 0.24, 0.095, 12, 8, 0.06),
      materials.banyanBark
    );
    crownPivot.add(bough);

    // 2–3 Curved Hanging Aerial Root Strands (`垂地气生根与悬空须根`)
    const rootCount = 2 + (b % 2);
    for (let ar = 0; ar < rootCount; ar++) {
      const t = 0.44 + ar * 0.21;
      const rx = endX * t + Math.sin(b * 3 + ar) * 0.16;
      const rz = endZ * t + Math.cos(b * 5 + ar) * 0.16;
      const topY = 3.68 + ar * 0.24;
      const reachesGround = ar === 0 && b % 2 === 0;
      const botY = reachesGround ? 0.02 : 1.18 + ((b + ar) % 3) * 0.38;
      const midDriftX = Math.sin(seed + b + ar) * 0.12;
      const midDriftZ = Math.cos(seed + b * 2 + ar) * 0.12;

      const strandPts = [
        new THREE.Vector3(rx, topY, rz),
        new THREE.Vector3(rx + midDriftX, (topY + botY) * 0.52, rz + midDriftZ),
        new THREE.Vector3(rx + midDriftX * 0.4, botY, rz + midDriftZ * 0.4),
      ];
      const strand = new THREE.Mesh(
        createTaperedLimbGeometry(
          THREE,
          strandPts,
          0.032,
          reachesGround ? 0.068 : 0.012,
          8,
          6,
          0.04
        ),
        materials.banyanBark
      );
      crownPivot.add(strand);
    }

    // Smooth Multi-Harmonic Organic Canopy Cushion
    const cushion = new THREE.Mesh(
      createOrganicCushionGeometry(THREE, 2.25, 1.05, 2.15, seed * 7 + b),
      materials.banyanCanopy
    );
    cushion.position.set(endX * 0.88, endY + 0.42, endZ * 0.88);
    crownPivot.add(cushion);

    // 4 Curved Alpha-Cutout Foliage Spray Cards around each bough
    for (let sp = 0; sp < 4; sp++) {
      const sa = ang + (sp - 1.5) * 0.56;
      const card = new THREE.Mesh(sprayGeo, materials.banyanSpray);
      card.position.set(
        endX * 0.88 + Math.cos(sa) * 1.25,
        endY + 0.36 + (sp % 2) * 0.34,
        endZ * 0.88 + Math.sin(sa) * 1.25
      );
      card.rotation.y = -sa + Math.PI * 0.5;
      card.rotation.x = 0.26;
      crownPivot.add(card);
    }
  }

  // Central Upper Crown Cushion
  const topCrown = new THREE.Mesh(
    createOrganicCushionGeometry(THREE, 3.05, 1.38, 2.95, seed * 13),
    materials.banyanCanopy
  );
  topCrown.position.set(0, 5.55, 0);
  crownPivot.add(topCrown);

  tree.scale.setScalar(scale);
  return tagSubtree(tree, {});
}

/**
 * 13. Fragrant Courtyard White Champaca / Magnolia Tree (`西关庭院白兰玉堂春`)
 */
export function createCourtyardMagnoliaTree(
  THREE,
  materials,
  { scale = 1.0, seed = 1, withCurb = true, swayTargets = null } = {}
) {
  const tree = new THREE.Group();

  if (withCurb) {
    const curb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.84, 0.28, 8),
      materials.carvedGranite
    );
    curb.position.y = 0.14;
    tree.add(curb);
  }

  const trunkPts = [
    new THREE.Vector3(0, 0.18, 0),
    new THREE.Vector3(0.08 * Math.sin(seed), 1.48, 0.06 * Math.cos(seed)),
    new THREE.Vector3(-0.05, 2.82, 0.04),
  ];
  const trunk = new THREE.Mesh(
    createTaperedLimbGeometry(THREE, trunkPts, 0.20, 0.11, 10, 8, 0.06),
    materials.banyanBark
  );
  tree.add(trunk);

  const crown = new THREE.Group();
  tree.add(crown);
  if (swayTargets) {
    swayTargets.push({ mesh: crown, amp: 0.015, speed: 0.92, phase: seed * 1.9 });
  }

  const sprayGeo = createCurvedSprayCardGeometry(THREE, 1.65, 1.42, 0.20);

  for (let b = 0; b < 5; b++) {
    const ang = (b / 5) * Math.PI * 2 + seed * 0.6;
    const bx = Math.cos(ang) * 1.12;
    const bz = Math.sin(ang) * 1.12;
    const by = 3.35 + (b % 2) * 0.32;

    const limbPts = [
      new THREE.Vector3(0, 2.45, 0),
      new THREE.Vector3(bx * 0.55, 2.95, bz * 0.55),
      new THREE.Vector3(bx, by, bz),
    ];
    const limb = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, limbPts, 0.10, 0.045, 8, 6, 0.04),
      materials.banyanBark
    );
    crown.add(limb);

    const cushion = new THREE.Mesh(
      createOrganicCushionGeometry(THREE, 1.24, 0.84, 1.22, seed * 5 + b),
      materials.banyanCanopy
    );
    cushion.position.set(bx * 0.88, by + 0.24, bz * 0.88);
    crown.add(cushion);

    for (let sp = 0; sp < 3; sp++) {
      const sa = ang + (sp - 1) * 0.65;
      const card = new THREE.Mesh(sprayGeo, materials.magnoliaSpray);
      card.position.set(
        bx * 0.88 + Math.cos(sa) * 0.72,
        by + 0.26 + (sp % 2) * 0.22,
        bz * 0.88 + Math.sin(sa) * 0.72
      );
      card.rotation.y = -sa + Math.PI * 0.5;
      card.rotation.x = 0.20;
      crown.add(card);
    }
  }

  const topLobe = new THREE.Mesh(
    createOrganicCushionGeometry(THREE, 1.38, 0.95, 1.35, seed * 11),
    materials.banyanCanopy
  );
  topLobe.position.set(0, 4.12, 0);
  crown.add(topLobe);

  tree.scale.setScalar(scale);
  return tagSubtree(tree, {});
}

/**
 * 14. Lush Feathered Lingnan Bamboo Grove (`孝顺竹 / 佛肚翠竹丛` — replaces bare cylinder sticks!)
 * Features gracefully arched tapered culms, bamboo node rings (`竹节环`), bamboo shoots (`春笋`),
 * and 4 feathered `bambooSpray` leaf fans per culm!
 */
export function createLingnanBambooGrove(
  THREE,
  materials,
  { culmCount = 9, height = 5.6, spread = 1.25, seed = 1, swayTargets = null } = {}
) {
  const grove = new THREE.Group();
  const leafCardGeo = createCurvedSprayCardGeometry(THREE, 1.55, 1.38, 0.24);

  for (let c = 0; c < culmCount; c++) {
    const ang = (c * 2.39996 + seed) % (Math.PI * 2);
    const rad = 0.16 + ((c * 0.618 + seed * 0.23) % 1) * spread;
    const cx = Math.cos(ang) * rad;
    const cz = Math.sin(ang) * rad;
    const culmH = height * (0.76 + ((c * 3 + seed) % 5) * 0.08);
    const lean = 0.42 + (c % 3) * 0.22;
    const lx = Math.cos(ang) * lean;
    const lz = Math.sin(ang) * lean;

    const culmUnit = new THREE.Group();
    culmUnit.position.set(cx, 0, cz);

    const pts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lx * 0.28, culmH * 0.36, lz * 0.28),
      new THREE.Vector3(lx * 0.68, culmH * 0.72, lz * 0.68),
      new THREE.Vector3(lx, culmH, lz),
    ];
    const culmMesh = new THREE.Mesh(
      createTaperedLimbGeometry(THREE, pts, 0.056, 0.022, 10, 7, 0.02),
      materials.bambooCulm
    );
    culmUnit.add(culmMesh);

    // 4 Prominent Bamboo Node Rings (`竹节凸环`)
    const curve = new THREE.CatmullRomCurve3(pts);
    for (const nt of [0.22, 0.44, 0.66, 0.84]) {
      const np = curve.getPointAt(nt);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.056 * (1 - nt * 0.52), 0.012, 5, 8),
        materials.bambooCulm
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.copy(np);
      culmUnit.add(ring);
    }

    // 4 Feathered Bamboo Leaf Spray Fans along the upper half of each culm!
    for (let f = 0; f < 4; f++) {
      const ft = 0.56 + f * 0.14;
      const fp = curve.getPointAt(Math.min(0.99, ft));
      const fa = ang + (f - 1.5) * 1.15;
      const fan = new THREE.Mesh(leafCardGeo, materials.bambooSpray);
      fan.position.set(
        fp.x + Math.cos(fa) * 0.36,
        fp.y + 0.18,
        fp.z + Math.sin(fa) * 0.36
      );
      fan.rotation.y = -fa + Math.PI * 0.5;
      fan.rotation.x = 0.36 + (f % 2) * 0.16;
      culmUnit.add(fan);
    }

    grove.add(culmUnit);
    if (swayTargets && c % 2 === 0) {
      swayTargets.push({
        mesh: culmUnit,
        amp: 0.024,
        speed: 1.15 + (c % 3) * 0.14,
        phase: seed + c * 0.7,
      });
    }
  }

  // 3 Bamboo Shoots (`破土竹笋`) at the base of the grove
  for (let s = 0; s < 3; s++) {
    const sa = seed + s * 2.1;
    const shoot = new THREE.Mesh(
      new THREE.ConeGeometry(0.068, 0.36, 7),
      materials.bambooCulm
    );
    shoot.position.set(Math.cos(sa) * spread * 0.55, 0.18, Math.sin(sa) * spread * 0.55);
    grove.add(shoot);
  }

  return tagSubtree(grove, {});
}

/**
 * 15. Blue-and-White Porcelain Lotus & Goldfish Vat (`青花龙纹睡莲锦鲤大瓷缸`)
 */
export function createPorcelainLotusVat(THREE, materials) {
  const group = new THREE.Group();

  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.22, 8),
    materials.carvedGranite
  );
  stand.position.y = 0.11;
  group.add(stand);

  const vatPts = [
    new THREE.Vector2(0.0, 0.22),
    new THREE.Vector2(0.38, 0.22),
    new THREE.Vector2(0.57, 0.48),
    new THREE.Vector2(0.61, 0.74),
    new THREE.Vector2(0.52, 0.92),
    new THREE.Vector2(0.59, 0.98),
    new THREE.Vector2(0.46, 0.98),
    new THREE.Vector2(0.46, 0.86),
    new THREE.Vector2(0.0, 0.86),
  ];
  const vat = new THREE.Mesh(new THREE.LatheGeometry(vatPts, 22), materials.porcelainVat);
  group.add(vat);

  const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), materials.glazedEmerald);
  waterDisc.rotation.x = -Math.PI * 0.5;
  waterDisc.position.y = 0.88;
  group.add(waterDisc);

  for (const [lx, lz, lr] of [
    [-0.14, 0.08, 0.16],
    [0.15, -0.10, 0.14],
    [0.02, 0.16, 0.11],
  ]) {
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(lr, 12, 0.15, Math.PI * 1.85),
      materials.lotusPad
    );
    pad.rotation.x = -Math.PI * 0.5;
    pad.position.set(lx, 0.90, lz);
    group.add(pad);
  }

  // Sculpted multi-petal lotus blossom (`盛放红荷`)
  const flower = new THREE.Group();
  flower.position.set(0.02, 0.96, 0.02);
  for (let p = 0; p < 6; p++) {
    const pa = (p / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 6), materials.lotusFlower);
    petal.position.set(Math.cos(pa) * 0.04, 0.04, Math.sin(pa) * 0.04);
    petal.rotation.z = -Math.cos(pa) * 0.48;
    petal.rotation.x = Math.sin(pa) * 0.48;
    flower.add(petal);
  }
  group.add(flower);

  return tagSubtree(group, {});
}

/**
 * 16. Cantonese Lychee Bay Painted Flower-Boat (`西关荔枝湾满洲窗画舫红艇`)
 */
export function createLycheeFlowerBoat(THREE, materials, { scale = 1.0 } = {}) {
  const boat = new THREE.Group();

  // 1. Curved Wooden Sampan Hull (`广式翘首平底画舫船身`) + Carved Gunwales
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.55, 0.48);
  hullShape.quadraticCurveTo(-2.65, -0.20, 0, -0.24);
  hullShape.quadraticCurveTo(2.65, -0.20, 3.65, 0.52);
  hullShape.lineTo(3.05, 0.62);
  hullShape.lineTo(-2.95, 0.58);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 18,
  });
  hullGeo.translate(0, 0, -0.78);
  const hull = new THREE.Mesh(hullGeo, materials.rosewoodTimber);
  boat.add(hull);

  // Vermilion & Gilded Waterline Trim Band (`画舫描金朱红弦线`)
  const trimBand = new THREE.Mesh(
    new THREE.BoxGeometry(5.85, 0.09, 1.66),
    materials.vermilionLacquer
  );
  trimBand.position.set(0.05, 0.44, 0);
  boat.add(trimBand);

  // Fore & Aft Teak Decks + Carved Gilded Bow Finial (`船头描金龙头木雕`)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.08, 1.48),
    materials.tanglongLog
  );
  deck.position.set(0.05, 0.56, 0);
  boat.add(deck);

  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.92, 8),
      materials.vermilionLacquer
    );
    post.position.set(sx * 2.02, 1.02, 0);
    boat.add(post);
  }

  // 2. Central Cantonese `满洲窗` Tea-Cabin (`画舫套色满洲窗花厅舱`) + Gilded Openwork Valances
  const cabinW = 3.05;
  const cabinH = 1.08;
  const cabinCore = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW, cabinH, 1.28),
    materials.rosewoodTimber
  );
  cabinCore.position.set(0, 0.60 + cabinH * 0.5, 0);
  boat.add(cabinCore);

  for (const sz of [-1, 1]) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(cabinW - 0.36, cabinH - 0.28, 0.06),
      materials.manchurianWindow
    );
    win.position.set(0, 0.60 + cabinH * 0.52, sz * 0.64);
    boat.add(win);

    const valance = new THREE.Mesh(
      new THREE.PlaneGeometry(cabinW + 0.16, 0.24),
      materials.gildedWoodCutout
    );
    valance.position.set(0, 0.60 + cabinH - 0.06, sz * 0.72);
    boat.add(valance);
  }

  // 3. Arched Barrel-Vaulted Glazed Cabin Roof (`拱券绿琉璃船篷`) + Stern Sculling Oar (`摇橹`)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.88, 0);
  roofShape.quadraticCurveTo(0, 0.42, 0.88, 0);
  roofShape.lineTo(0.82, -0.09);
  roofShape.quadraticCurveTo(0, 0.30, -0.82, -0.09);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: cabinW + 0.76, bevelEnabled: false });
  roofGeo.translate(0, 0, -(cabinW + 0.76) * 0.5);
  roofGeo.rotateY(Math.PI * 0.5);
  const cabinRoof = new THREE.Mesh(roofGeo, materials.glazedEmerald);
  cabinRoof.position.set(0, 0.60 + cabinH + 0.02, 0);
  boat.add(cabinRoof);

  const roofCrest = new THREE.Mesh(
    new THREE.BoxGeometry(cabinW + 0.78, 0.08, 0.14),
    materials.gildedLacquer
  );
  roofCrest.position.set(0, 0.60 + cabinH + 0.26, 0);
  boat.add(roofCrest);

  // Sculling Wooden Oar (`船尾长橹`)
  const oar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.042, 2.55, 7),
    materials.tanglongLog
  );
  oar.position.set(-3.35, 0.42, 0.32);
  oar.rotation.z = 1.18;
  oar.rotation.y = 0.18;
  boat.add(oar);

  boat.scale.setScalar(scale);
  return tagSubtree(boat, {});
}

/**
 * 17. Hexagonal Rosewood-Ribbed Cantonese Stained-Glass Palace Lantern (`广式酸枝描金六角满洲玻璃宫灯`)
 * Preserves exact `userData.isLantern = true` on the single central glowing core so `lanterns === 72`!
 */
export function createCantoneseGlassLantern(THREE, materials, { scale = 1.0 } = {}) {
  const lantern = new THREE.Group();

  // Suspension brass chain rod (`吊链`)
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6),
    materials.gildedLacquer
  );
  chain.position.y = -0.16;
  lantern.add(chain);

  // Carved hexagonal canopy cap (`六角描金宝盖`)
  const topCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.16, 6),
    materials.rosewoodTimber
  );
  topCap.position.y = -0.36;
  lantern.add(topCap);

  const topRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.04, 6),
    materials.gildedLacquer
  );
  topRim.position.y = -0.44;
  lantern.add(topRim);

  // Glowing Hexagonal Stained-Glass Core (`isLantern = true` — exactly 1 per lantern!)
  const glassCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.17, 0.38, 6),
    materials.lanternGlow
  );
  glassCore.position.y = -0.64;
  glassCore.userData.isLantern = true;
  lantern.add(glassCore);

  // 6 Carved Rosewood Vertical Corner Ribs (`六道酸枝灯骨`)
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.40, 5),
      materials.rosewoodTimber
    );
    rib.position.set(Math.cos(ang) * 0.195, -0.64, Math.sin(ang) * 0.195);
    lantern.add(rib);
  }

  // Lower Carved Lotus Base & Vermilion Silk Tassel (`下座与朱红丝穗`)
  const botCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.09, 0.10, 6),
    materials.rosewoodTimber
  );
  botCap.position.y = -0.87;
  lantern.add(botCap);

  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 8, 8),
    materials.glazedAmber
  );
  bead.position.y = -0.95;
  lantern.add(bead);

  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.24, 8),
    materials.vermilionLacquer
  );
  tassel.rotation.x = Math.PI;
  tassel.position.y = -1.09;
  lantern.add(tassel);

  lantern.scale.setScalar(scale);
  return lantern;
}
