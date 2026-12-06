/**
 * Zhaozhou Anji Bridge (`河北赵县 · 赵州安济桥 · 隋开皇至大业 595–605`)
 * High-Fidelity Procedural Architectural Geometry & Sui-Dynasty Stone Masonry Craftsmanship
 *
 * Exact Engineering Constants (1 unit = 1 meter, Bridge axis along Z, Jiao River along X):
 *   - Clear Span L = 37.02 m (z in [-18.51, +18.51])
 *   - Arch Rise f = 7.23 m (springing y = 0.85 m -> intrados crown y = 8.08 m)
 *   - Intrados Radius R_in = 27.3093 m (center at z=0, y=-19.2293 m; central angle 85.34 deg)
 *   - Arch Ring Thickness = 1.03 m (28 independent parallel tapered longitudinal rings)
 *   - Protective Arch Hood = 0.30 m
 *   - 4 Open Spandrel Arches (`敞肩双伏四小拱`):
 *       Inner pair at z = ±11.40 m (span 2.85 m, springing y = 7.36 m, rise 0.68 m)
 *       Outer pair at z = ±16.55 m (span 3.81 m, springing y = 5.20 m, rise 1.48 m)
 *   - Tapered Bridge Width (`收分桥身`): 9.00 m at midspan widening quadratically to 9.60 m at abutments
 *   - Zero coplanar faces, watertight extruded spandrels & stairs, `noShadowCast` on sub-texel parts
 */

export const WATER_Y = 0.0;
export const BANK_Y = 3.20;

export const MAIN_HALF_SPAN = 18.51;
export const MAIN_SPRING_Y = 0.85;
export const MAIN_RISE = 7.23;
export const MAIN_CROWN_IN_Y = MAIN_SPRING_Y + MAIN_RISE; // 8.08
export const MAIN_R_IN = (MAIN_HALF_SPAN * MAIN_HALF_SPAN + MAIN_RISE * MAIN_RISE) / (2 * MAIN_RISE); // 27.3093
export const MAIN_YC = MAIN_CROWN_IN_Y - MAIN_R_IN; // -19.2293
export const MAIN_THICK = 1.03;
export const MAIN_R_OUT = MAIN_R_IN + MAIN_THICK; // 28.3393
export const MAIN_HOOD_THICK = 0.30;
export const MAIN_R_HOOD = MAIN_R_OUT + MAIN_HOOD_THICK; // 28.6393
export const BRIDGE_HALF_LEN = 25.41; // 50.82 m masonry length
export const RAMP_END_Z = 32.60;

export const SMALL_ARCH_SPECS = [
  // Inner pair (`内小拱`)
  { zCenter: -11.40, halfSpan: 1.425, springY: 7.36, rise: 0.68, thick: 0.38, isInner: true },
  { zCenter: 11.40, halfSpan: 1.425, springY: 7.36, rise: 0.68, thick: 0.38, isInner: true },
  // Outer pair (`外小拱`)
  { zCenter: -16.55, halfSpan: 1.905, springY: 5.20, rise: 1.48, thick: 0.48, isInner: false },
  { zCenter: 16.55, halfSpan: 1.905, springY: 5.20, rise: 1.48, thick: 0.48, isInner: false },
];

export function bridgeHalfWidthAt(z) {
  const t = Math.min(1, Math.abs(z) / BRIDGE_HALF_LEN);
  return 4.50 + 0.30 * t * t;
}

export function mainArchInYAt(z) {
  const az = Math.min(MAIN_HALF_SPAN, Math.abs(z));
  return MAIN_YC + Math.sqrt(Math.max(0.01, MAIN_R_IN * MAIN_R_IN - az * az));
}

export function mainArchOutYAt(z) {
  const az = Math.min(MAIN_R_OUT - 0.1, Math.abs(z));
  return MAIN_YC + Math.sqrt(Math.max(0.01, MAIN_R_OUT * MAIN_R_OUT - az * az));
}

export function mainArchHoodYAt(z) {
  const az = Math.min(MAIN_R_HOOD - 0.1, Math.abs(z));
  return MAIN_YC + Math.sqrt(Math.max(0.01, MAIN_R_HOOD * MAIN_R_HOOD - az * az));
}

export function bridgeDeckYAt(z) {
  const az = Math.abs(z);
  if (az <= BRIDGE_HALF_LEN) {
    const t = az / BRIDGE_HALF_LEN;
    return 9.56 - 4.30 * t * t; // 9.56 m at crown -> 5.26 m at bridgehead
  }
  if (az <= RAMP_END_Z) {
    const u = (az - BRIDGE_HALF_LEN) / (RAMP_END_Z - BRIDGE_HALF_LEN);
    // Smooth cubic ease down to BANK_Y (3.20 m)
    const ease = u * u * (3 - 2 * u);
    return 5.26 + (BANK_Y - 5.26) * ease;
  }
  return BANK_Y;
}

export function bridgeDeckSlopeAt(z) {
  const eps = 0.08;
  return (bridgeDeckYAt(z + eps) - bridgeDeckYAt(z - eps)) / (2 * eps);
}

function setShadowFlags(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function smallArchCircle(spec) {
  const rIn = (spec.halfSpan * spec.halfSpan + spec.rise * spec.rise) / (2 * spec.rise);
  const yc = spec.springY + spec.rise - rIn;
  const maxTheta = Math.asin(Math.min(0.999, spec.halfSpan / rIn));
  return { rIn, rOut: rIn + spec.thick, yc, maxTheta };
}

/**
 * Creates a watertight tapered curved arch-rib BufferGeometry spanning z along a circular arc.
 * `xFrac0` and `xFrac1` are normalized [-1, +1] fractions of `bridgeHalfWidthAt(z)`.
 */
function createTaperedArchRibGeometry(
  THREE,
  {
    zCenter = 0,
    yc,
    rIn,
    rOut,
    thetaMin,
    thetaMax,
    segments = 42,
    xFrac0 = -1,
    xFrac1 = 1,
    widthMargin = 0,
    uTileScale = 0.25,
  }
) {
  const positions = [];
  const uvs = [];
  const indices = [];

  // Helper to push a quad with outward winding
  const pushQuad = (a, b, c, d, uva, uvb, uvc, uvd) => {
    const base = positions.length / 3;
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    uvs.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1], uvd[0], uvd[1]);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  const ringPts = [];
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const th = thetaMin + (thetaMax - thetaMin) * f;
    const sinT = Math.sin(th);
    const cosT = Math.cos(th);
    const zIn = zCenter + rIn * sinT;
    const yIn = yc + rIn * cosT;
    const zOut = zCenter + rOut * sinT;
    const yOut = yc + rOut * cosT;

    const hwIn = bridgeHalfWidthAt(zIn) + widthMargin;
    const hwOut = bridgeHalfWidthAt(zOut) + widthMargin;

    ringPts.push({
      u: f * (thetaMax - thetaMin) * rIn * uTileScale,
      inL: [xFrac0 * hwIn, yIn, zIn],
      inR: [xFrac1 * hwIn, yIn, zIn],
      outL: [xFrac0 * hwOut, yOut, zOut],
      outR: [xFrac1 * hwOut, yOut, zOut],
    });
  }

  for (let i = 0; i < segments; i++) {
    const p0 = ringPts[i];
    const p1 = ringPts[i + 1];

    // Extrados (top outer curve): outward normal points (+Y, ±Z)
    pushQuad(p0.outL, p0.outR, p1.outR, p1.outL, [p0.u, 0], [p0.u, 1], [p1.u, 1], [p1.u, 0]);
    // Intrados (soffit underside): outward normal points (-Y, ∓Z)
    pushQuad(p0.inR, p0.inL, p1.inL, p1.inR, [p0.u, 0], [p0.u, 1], [p1.u, 1], [p1.u, 0]);
    // West (-X) side face: outward normal points (-X)
    pushQuad(p0.inL, p0.outL, p1.outL, p1.inL, [p0.u, 0], [p0.u, 1], [p1.u, 1], [p1.u, 0]);
    // East (+X) side face: outward normal points (+X)
    pushQuad(p0.outR, p0.inR, p1.inR, p1.outR, [p0.u, 0], [p0.u, 1], [p1.u, 1], [p1.u, 0]);
  }

  // Start & end caps (springing skewbacks)
  const first = ringPts[0];
  pushQuad(first.inL, first.inR, first.outR, first.outL, [0, 0], [1, 0], [1, 1], [0, 1]);
  const last = ringPts[segments];
  pushQuad(last.inR, last.inL, last.outL, last.outR, [0, 0], [1, 0], [1, 1], [0, 1]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 1. MAIN 28 PARALLEL TAPERED ARCH RINGS, HOOD STONE & CAST-IRON HARDWARE
// ============================================================================

export function buildMain28ArchRings(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'main-28-arch-rings';

  const maxTheta = Math.asin(MAIN_HALF_SPAN / MAIN_R_IN);
  const ringCount = 28;
  const gapFrac = 0.0045; // Crisp physical longitudinal joint gap between the 28 independent stone rings!

  for (let i = 0; i < ringCount; i++) {
    const f0 = -1 + (2 * i) / ringCount + (i === 0 ? 0 : gapFrac);
    const f1 = -1 + (2 * (i + 1)) / ringCount - (i === ringCount - 1 ? 0 : gapFrac);
    // Slight radial offset on alternate interior rings gives subtle real hand-dressed stone depth
    const microR = i === 0 || i === ringCount - 1 ? 0.015 : (i % 2 === 0 ? 0.0 : -0.008);
    const geo = createTaperedArchRibGeometry(THREE, {
      zCenter: 0,
      yc: MAIN_YC,
      rIn: MAIN_R_IN + microR,
      rOut: MAIN_R_OUT + microR,
      thetaMin: -maxTheta,
      thetaMax: maxTheta,
      segments: 44,
      xFrac0: f0,
      xFrac1: f1,
      widthMargin: i === 0 || i === ringCount - 1 ? 0.035 : 0,
      uTileScale: 0.22,
    });
    const mat =
      i === 0 || i === ringCount - 1
        ? materials.limestoneArchRing
        : i % 3 === 0
        ? materials.limestoneHood
        : materials.limestoneArchRing;
    const rib = new THREE.Mesh(geo, mat);
    rib.castShadow = true;
    rib.receiveShadow = true;
    group.add(rib);
  }

  // Protective Arch Hood Stone (`护拱石`) — bold projecting stone arch moulding over the outer faces
  const hoodGeo = createTaperedArchRibGeometry(THREE, {
    zCenter: 0,
    yc: MAIN_YC,
    rIn: MAIN_R_OUT + 0.01,
    rOut: MAIN_R_HOOD,
    thetaMin: -maxTheta * 0.99,
    thetaMax: maxTheta * 0.99,
    segments: 44,
    xFrac0: -1.0,
    xFrac1: 1.0,
    widthMargin: 0.075,
    uTileScale: 0.25,
  });
  const hoodMesh = new THREE.Mesh(hoodGeo, materials.limestoneHood);
  hoodMesh.castShadow = true;
  hoodMesh.receiveShadow = true;
  group.add(hoodMesh);

  // 9 Transverse Forged-Iron Tie-Rods (`横向铁拉杆`) & 18 Exterior Anchor Plates (`铁帽`)
  const tieCount = 9;
  const rodGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 10);
  rodGeo.rotateZ(Math.PI * 0.5);
  const plateGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.08, 8);
  plateGeo.rotateZ(Math.PI * 0.5);

  for (let i = 0; i < tieCount; i++) {
    const f = (i + 0.5) / tieCount;
    const th = -maxTheta * 0.88 + maxTheta * 1.76 * f;
    const rRod = MAIN_R_IN + MAIN_THICK * 0.48;
    const z = rRod * Math.sin(th);
    const y = MAIN_YC + rRod * Math.cos(th);
    const spanX = (bridgeHalfWidthAt(z) + 0.14) * 2;

    const rod = new THREE.Mesh(rodGeo, materials.forgedIron);
    rod.scale.set(spanX, 1, 1);
    rod.position.set(0, y, z);
    rod.castShadow = false;
    rod.receiveShadow = true;
    group.add(rod);

    for (const side of [-1, 1]) {
      const plate = new THREE.Mesh(plateGeo, materials.forgedIron);
      plate.position.set(side * (bridgeHalfWidthAt(z) + 0.08), y, z);
      plate.castShadow = false;
      plate.receiveShadow = true;
      group.add(plate);
    }
  }

  // 5 Transverse Stone Locking Beams (`横穿钩石`) beneath/across main arch
  const lockBeamGeo = new THREE.BoxGeometry(1, 0.24, 0.34);
  for (let i = 0; i < 5; i++) {
    const th = -maxTheta * 0.72 + (maxTheta * 1.44 * i) / 4;
    const rLock = MAIN_R_OUT + 0.16;
    const z = rLock * Math.sin(th);
    const y = MAIN_YC + rLock * Math.cos(th);
    const spanX = (bridgeHalfWidthAt(z) + 0.14) * 2;
    const beam = new THREE.Mesh(lockBeamGeo, materials.limestoneTrim);
    beam.scale.set(spanX, 1, 1);
    beam.position.set(0, y, z);
    beam.rotation.x = th;
    beam.castShadow = true;
    beam.receiveShadow = true;
    group.add(beam);
  }

  // Authentic Forged-Iron Dovetail Clamps (`腰铁 / 银锭榫`, 64 total across East & West outer arch faces)
  const clampShape = new THREE.Shape();
  clampShape.moveTo(-0.18, -0.075);
  clampShape.lineTo(-0.06, -0.036);
  clampShape.lineTo(0.06, -0.036);
  clampShape.lineTo(0.18, -0.075);
  clampShape.lineTo(0.18, 0.075);
  clampShape.lineTo(0.06, 0.036);
  clampShape.lineTo(-0.06, 0.036);
  clampShape.lineTo(-0.18, 0.075);
  clampShape.closePath();

  const clampGeo = new THREE.ExtrudeGeometry(clampShape, {
    depth: 0.04,
    bevelEnabled: false,
  });
  clampGeo.center();
  clampGeo.rotateY(Math.PI * 0.5);

  const clampPositions = [];
  const clampCountPerSide = 22;
  for (let i = 0; i < clampCountPerSide; i++) {
    const f = (i + 0.5) / clampCountPerSide;
    const th = -maxTheta * 0.92 + maxTheta * 1.84 * f;
    const rMid = MAIN_R_IN + MAIN_THICK * 0.76;
    const z = rMid * Math.sin(th);
    const y = MAIN_YC + rMid * Math.cos(th);
    const hw = bridgeHalfWidthAt(z) + 0.055;
    for (const side of [-1, 1]) {
      clampPositions.push({ x: side * hw, y, z, rx: -th });
    }
  }
  const clampIM = new THREE.InstancedMesh(clampGeo, materials.forgedIron, clampPositions.length);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < clampPositions.length; i++) {
    const cp = clampPositions[i];
    dummy.position.set(cp.x, cp.y, cp.z);
    dummy.rotation.set(cp.rx, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    clampIM.setMatrixAt(i, dummy.matrix);
  }
  clampIM.instanceMatrix.needsUpdate = true;
  clampIM.computeBoundingSphere();
  clampIM.castShadow = false; // Sub-texel ironwork — no shadow shimmer
  clampIM.receiveShadow = true;
  group.add(clampIM);

  return group;
}

// ============================================================================
// 2. MONOLITHIC WATERTIGHT OPEN-SPANDREL WALL, 4 SMALL ARCHES & ABUTMENTS
// ============================================================================

export function buildOpenSpandrelBodyAndSmallArches(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'open-spandrel-and-abutments';

  // --- A. Monolithic Watertight Tapered Spandrel Wall with 4 Exact Open-Arch Cutouts ---
  // Constructed in the (z, y) plane and extruded along X in [-1, +1], then scaled smoothly by bridgeHalfWidthAt(z)!
  const spandrelShape = new THREE.Shape();
  const topSamples = 64;
  // Trace top profile along deck underside from -BRIDGE_HALF_LEN to +BRIDGE_HALF_LEN
  for (let i = 0; i <= topSamples; i++) {
    const z = -BRIDGE_HALF_LEN + (2 * BRIDGE_HALF_LEN * i) / topSamples;
    const y = bridgeDeckYAt(z) - 0.14;
    if (i === 0) spandrelShape.moveTo(z, y);
    else spandrelShape.lineTo(z, y);
  }

  // Trace down South abutment back face to riverbed seating
  spandrelShape.lineTo(BRIDGE_HALF_LEN, 0.45);
  spandrelShape.lineTo(MAIN_HALF_SPAN + 0.4, 0.45);

  // Trace back along main arch extrados (from +MAIN_HALF_SPAN to -MAIN_HALF_SPAN)
  const archSamples = 56;
  const maxTheta = Math.asin(MAIN_HALF_SPAN / MAIN_R_IN);
  for (let i = 0; i <= archSamples; i++) {
    const f = i / archSamples;
    const th = maxTheta - 2 * maxTheta * f;
    const z = (MAIN_R_OUT + 0.08) * Math.sin(th);
    const y = MAIN_YC + (MAIN_R_OUT + 0.08) * Math.cos(th);
    spandrelShape.lineTo(z, Math.max(0.45, y));
  }

  // Trace North abutment underside & back edge
  spandrelShape.lineTo(-MAIN_HALF_SPAN - 0.4, 0.45);
  spandrelShape.lineTo(-BRIDGE_HALF_LEN, 0.45);
  spandrelShape.closePath();

  // Punch exact open daylight arch holes for all 4 spandrel flood-relief arches (`敞肩四小拱`)
  for (const spec of SMALL_ARCH_SPECS) {
    const c = smallArchCircle(spec);
    const hole = new THREE.Path();
    const zL = spec.zCenter - spec.halfSpan;
    const zR = spec.zCenter + spec.halfSpan;
    const baseL = Math.max(0.95, mainArchHoodYAt(zL) + 0.10);
    const baseR = Math.max(0.95, mainArchHoodYAt(zR) + 0.10);

    // Start at left bottom pier foot on main arch extrados
    hole.moveTo(zL, baseL);
    // Up left vertical pier wall to springing
    if (spec.springY > baseL + 0.05) {
      hole.lineTo(zL, spec.springY);
    }
    // Trace circular intrados arc from -maxTheta to +maxTheta
    const segs = 22;
    for (let i = 1; i <= segs; i++) {
      const th = -c.maxTheta + (2 * c.maxTheta * i) / segs;
      const z = spec.zCenter + c.rIn * Math.sin(th);
      const y = c.yc + c.rIn * Math.cos(th);
      hole.lineTo(z, y);
    }
    // Down right vertical pier wall to main arch extrados
    if (spec.springY > baseR + 0.05) {
      hole.lineTo(zR, baseR);
    }
    // Follow main arch hood back to left pier foot
    const botSegs = 8;
    for (let i = 1; i < botSegs; i++) {
      const z = zR + ((zL - zR) * i) / botSegs;
      const y = Math.max(0.95, mainArchHoodYAt(z) + 0.10);
      hole.lineTo(z, y);
    }
    hole.closePath();
    spandrelShape.holes.push(hole);
  }

  const spandrelGeo = new THREE.ExtrudeGeometry(spandrelShape, {
    depth: 2.0,
    steps: 4,
    bevelEnabled: false,
    curveSegments: 24,
  });
  // Rotate so shape X (z-coord) maps to world +Z, shape Y maps to world +Y, extrude depth maps to world X
  // Using manual vertex remap to preserve exact coordinates & quadratic width taper!
  const posAttr = spandrelGeo.attributes.position;
  const uvAttr = spandrelGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const sx = posAttr.getX(i); // shape X = world Z
    const sy = posAttr.getY(i); // shape Y = world Y
    const sz = posAttr.getZ(i); // extrude Z in [0, 2] -> normalized xFrac in [-1, +1]
    const xFrac = sz - 1.0;
    const hw = bridgeHalfWidthAt(sx) - 0.025; // Recessed 2.5cm inside outer arch ring lip for real shadow step!
    posAttr.setXYZ(i, xFrac * hw, sy, sx);
    if (uvAttr) {
      uvAttr.setXY(i, sx * 0.12, sy * 0.24);
    }
  }
  // Flip triangle winding if coordinate reflection inverted orientation
  const index = spandrelGeo.index;
  if (index) {
    const arr = index.array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    index.needsUpdate = true;
  } else {
    for (let i = 0; i < posAttr.count; i += 3) {
      const x1 = posAttr.getX(i + 1);
      const y1 = posAttr.getY(i + 1);
      const z1 = posAttr.getZ(i + 1);
      posAttr.setXYZ(i + 1, posAttr.getX(i + 2), posAttr.getY(i + 2), posAttr.getZ(i + 2));
      posAttr.setXYZ(i + 2, x1, y1, z1);
      if (uvAttr) {
        const u1 = uvAttr.getX(i + 1);
        const v1 = uvAttr.getY(i + 1);
        uvAttr.setXY(i + 1, uvAttr.getX(i + 2), uvAttr.getY(i + 2));
        uvAttr.setXY(i + 2, u1, v1);
      }
    }
  }
  posAttr.needsUpdate = true;
  if (uvAttr) uvAttr.needsUpdate = true;
  spandrelGeo.computeVertexNormals();
  spandrelGeo.computeBoundingSphere();

  const spandrelMesh = new THREE.Mesh(spandrelGeo, materials.limestoneAshlar);
  spandrelMesh.castShadow = true;
  spandrelMesh.receiveShadow = true;
  group.add(spandrelMesh);

  // --- B. 4 Open Spandrel Small Arch Voussoir Rings (`敞肩四小拱并列券石`) ---
  for (const spec of SMALL_ARCH_SPECS) {
    const c = smallArchCircle(spec);
    const subRings = 16;
    const gap = 0.005;
    for (let r = 0; r < subRings; r++) {
      const f0 = -1 + (2 * r) / subRings + (r === 0 ? 0 : gap);
      const f1 = -1 + (2 * (r + 1)) / subRings - (r === subRings - 1 ? 0 : gap);
      const geo = createTaperedArchRibGeometry(THREE, {
        zCenter: spec.zCenter,
        yc: c.yc,
        rIn: c.rIn - 0.02,
        rOut: c.rOut,
        thetaMin: -c.maxTheta,
        thetaMax: c.maxTheta,
        segments: 18,
        xFrac0: f0,
        xFrac1: f1,
        widthMargin: r === 0 || r === subRings - 1 ? 0.035 : 0.0,
        uTileScale: 0.35,
      });
      const m = new THREE.Mesh(
        geo,
        r === 0 || r === subRings - 1 ? materials.limestoneArchRing : materials.limestoneHood
      );
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }

    // Small arch protective hood moulding (`小拱护拱石`)
    const sHoodGeo = createTaperedArchRibGeometry(THREE, {
      zCenter: spec.zCenter,
      yc: c.yc,
      rIn: c.rOut + 0.01,
      rOut: c.rOut + 0.16,
      thetaMin: -c.maxTheta * 0.96,
      thetaMax: c.maxTheta * 0.96,
      segments: 18,
      xFrac0: -1.0,
      xFrac1: 1.0,
      widthMargin: 0.065,
      uTileScale: 0.35,
    });
    const sHood = new THREE.Mesh(sHoodGeo, materials.limestoneTrim);
    sHood.castShadow = true;
    sHood.receiveShadow = true;
    group.add(sHood);

    // Small arch tie-rod & exterior iron caps
    const rodGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 8);
    rodGeo.rotateZ(Math.PI * 0.5);
    const hw = bridgeHalfWidthAt(spec.zCenter) + 0.08;
    const rod = new THREE.Mesh(rodGeo, materials.forgedIron);
    rod.scale.set(hw * 2.04, 1, 1);
    rod.position.set(0, spec.springY + spec.rise + spec.thick * 0.45, spec.zCenter);
    rod.castShadow = false;
    group.add(rod);
  }

  // --- C. Stepped 5-Course Limestone Abutments (`五层台阶式青石桥台`) & Approach Ramps ---
  for (const sign of [-1, 1]) {
    // 5 stepped ashlar courses anchored deeply below riverbed (-2.8 m up to +1.05 m)
    const tiers = [
      { yBot: -2.80, yTop: -1.35, w: 12.6, len: 10.6, zOff: 22.8 },
      { yBot: -1.35, yTop: -0.55, w: 11.8, len: 9.8, zOff: 22.6 },
      { yBot: -0.55, yTop: 0.10, w: 11.1, len: 9.0, zOff: 22.4 },
      { yBot: 0.10, yTop: 0.62, w: 10.5, len: 8.3, zOff: 22.2 },
      { yBot: 0.62, yTop: 1.08, w: 10.0, len: 7.7, zOff: 22.0 },
    ];
    for (let t = 0; t < tiers.length; t++) {
      const tr = tiers[t];
      const h = tr.yTop - tr.yBot;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(tr.w, h, tr.len),
        t < 4 ? materials.limestoneWetBase : materials.limestoneAshlar
      );
      mesh.position.set(0, tr.yBot + h * 0.5, sign * tr.zOff);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    // Solid Approach Ramp Body descending smoothly from BRIDGE_HALF_LEN (25.41) to RAMP_END_Z (32.60)
    const rampShape = new THREE.Shape();
    const rSteps = 14;
    for (let i = 0; i <= rSteps; i++) {
      const zAbs = BRIDGE_HALF_LEN + ((RAMP_END_Z - BRIDGE_HALF_LEN) * i) / rSteps;
      const y = bridgeDeckYAt(zAbs) - 0.12;
      if (i === 0) rampShape.moveTo(zAbs, y);
      else rampShape.lineTo(zAbs, y);
    }
    rampShape.lineTo(RAMP_END_Z, BANK_Y - 1.2);
    rampShape.lineTo(BRIDGE_HALF_LEN, BANK_Y - 1.2);
    rampShape.closePath();

    const rampGeo = new THREE.ExtrudeGeometry(rampShape, {
      depth: 9.64,
      bevelEnabled: false,
    });
    const rp = rampGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const zAbs = rp.getX(i);
      const y = rp.getY(i);
      const rawX = rp.getZ(i) - 4.82;
      // Gently flare bridgehead wing-ramp outward as it meets the bank plaza
      const u = Math.max(0, (zAbs - BRIDGE_HALF_LEN) / (RAMP_END_Z - BRIDGE_HALF_LEN));
      const flare = 1.0 + 0.14 * u * u;
      rp.setXYZ(i, rawX * flare, y, sign * zAbs);
    }
    if (sign > 0) {
      for (let i = 0; i < rp.count; i += 3) {
        const x1 = rp.getX(i + 1);
        const y1 = rp.getY(i + 1);
        const z1 = rp.getZ(i + 1);
        rp.setXYZ(i + 1, rp.getX(i + 2), rp.getY(i + 2), rp.getZ(i + 2));
        rp.setXYZ(i + 2, x1, y1, z1);
      }
    }
    rp.needsUpdate = true;
    rampGeo.computeVertexNormals();
    const rampMesh = new THREE.Mesh(rampGeo, materials.limestoneAshlar);
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    group.add(rampMesh);
  }

  return group;
}

// ============================================================================
// 3. WHEEL-RUT ROADWAY, 42 DRAGON-RELIEF BALUSTRADES, CHI-SHOU & STONE LIONS
// ============================================================================

function createSculptedStoneLion(THREE, materials, { scale = 1.0, onPedestal = false } = {}) {
  const g = new THREE.Group();
  const stone = materials.carvedWhiteMarble;
  const trim = materials.limestoneTrim;

  let yOff = 0;
  if (onPedestal) {
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 1.38), trim);
    basePlinth.position.y = 0.12;
    g.add(basePlinth);
    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.42, 1.12), materials.limestoneAshlar);
    waist.position.y = 0.45;
    g.add(waist);
    const lotusCap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.20, 1.32), stone);
    lotusCap.position.y = 0.76;
    g.add(lotusCap);
    yOff = 0.86;
  }

  // Seated lion haunches & upright muscular chest
  const plinthPad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.96), stone);
  plinthPad.position.y = yOff + 0.06;
  g.add(plinthPad);

  const haunch = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.62), stone);
  haunch.position.set(0, yOff + 0.30, -0.10);
  g.add(haunch);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.56, 10), stone);
  chest.position.set(0, yOff + 0.52, 0.12);
  chest.rotation.x = 0.16;
  g.add(chest);

  // Two stout front legs & paws
  for (const sx of [-0.18, 0.18]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.52, 8), stone);
    leg.position.set(sx, yOff + 0.34, 0.24);
    g.add(leg);
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.22), stone);
    paw.position.set(sx, yOff + 0.14, 0.30);
    g.add(paw);
  }

  // Sculpted mane collar & broad lion head
  const mane = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.28, 12), trim);
  mane.position.set(0, yOff + 0.84, 0.14);
  g.add(mane);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.40), stone);
  head.position.set(0, yOff + 0.96, 0.20);
  g.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.18), stone);
  snout.position.set(0, yOff + 0.91, 0.42);
  g.add(snout);

  // Two upright rounded ears & curled tail
  for (const sx of [-0.15, 0.15]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.08), stone);
    ear.position.set(sx, yOff + 1.15, 0.14);
    g.add(ear);
  }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.44, 8), stone);
  tail.position.set(0, yOff + 0.48, -0.40);
  tail.rotation.x = -0.35;
  g.add(tail);

  g.scale.setScalar(scale);
  return setShadowFlags(g, scale >= 0.65, true);
}

function createChiShouWaterBeast(THREE, materials) {
  // Midspan projecting Water-Absorbing Chi-Shou Dragon Head (`镇水吸水兽 / 螭首`)
  const g = new THREE.Group();
  const stone = materials.carvedWhiteMarble;
  const trim = materials.limestoneTrim;

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.56), trim);
  neck.position.set(0, 0, 0.18);
  g.add(neck);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.40, 0.54), stone);
  skull.position.set(0, 0.05, 0.58);
  g.add(skull);

  const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.44), stone);
  upperJaw.position.set(0, 0.06, 0.96);
  g.add(upperJaw);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.36), trim);
  lowerJaw.position.set(0, -0.14, 0.88);
  lowerJaw.rotation.x = 0.18;
  g.add(lowerJaw);

  // Swept-back twin dragon horns & brow ridges
  for (const sx of [-0.18, 0.18]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.42, 7), stone);
    horn.position.set(sx, 0.32, 0.46);
    horn.rotation.x = -0.72;
    horn.rotation.z = sx > 0 ? -0.18 : 0.18;
    g.add(horn);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.16), trim);
    brow.position.set(sx * 1.15, 0.19, 0.78);
    g.add(brow);
  }

  // Spine crest along neck
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.48), trim);
  crest.position.set(0, 0.24, 0.28);
  g.add(crest);

  return setShadowFlags(g, true, true);
}

function createCurvedDeckRibbonGeometry(THREE, { zStart, zEnd, segments, yOffset, widthAdjust }) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const z = zStart + (zEnd - zStart) * f;
    const y = bridgeDeckYAt(z) + yOffset;
    let hw = bridgeHalfWidthAt(z) + widthAdjust;
    if (Math.abs(z) > BRIDGE_HALF_LEN) {
      const u = Math.min(1, (Math.abs(z) - BRIDGE_HALF_LEN) / (RAMP_END_Z - BRIDGE_HALF_LEN));
      hw *= 1.0 + 0.14 * u * u;
    }
    const vCoord = f * 1.0;
    // Left (-X) & Right (+X)
    positions.push(-hw, y, z, hw, y, z);
    uvs.push(0, vCoord, 1, vCoord);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    // Top face pointing +Y
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildBridgeDeckBalustradesAndSculptures(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'deck-balustrades-sculptures';

  // 1. Continuous Structural Deck Cap Slab (`桥面承重石板`) + Millennium Wheel-Rut Roadway (`车辙青石桥面`)
  const roadGeo = createCurvedDeckRibbonGeometry(THREE, {
    zStart: -RAMP_END_Z,
    zEnd: RAMP_END_Z,
    segments: 88,
    yOffset: 0.04,
    widthAdjust: -0.18,
  });
  const roadMesh = new THREE.Mesh(roadGeo, materials.bridgeRoadway);
  roadMesh.castShadow = false;
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // Projecting Deck Cornice / Eave Stone Band (`桥面仰天压顶石`) along East & West sides
  for (const side of [-1, 1]) {
    const corniceSegs = 64;
    const pts = [];
    for (let i = 0; i <= corniceSegs; i++) {
      const z = -BRIDGE_HALF_LEN + (2 * BRIDGE_HALF_LEN * i) / corniceSegs;
      const y = bridgeDeckYAt(z) - 0.06;
      const x = side * (bridgeHalfWidthAt(z) + 0.06);
      pts.push(new THREE.Vector3(x, y, z));
    }
    const corniceCurve = new THREE.CatmullRomCurve3(pts);
    const corniceGeo = new THREE.TubeGeometry(corniceCurve, 64, 0.14, 6, false);
    const corniceMesh = new THREE.Mesh(corniceGeo, materials.limestoneTrim);
    corniceMesh.castShadow = true;
    corniceMesh.receiveShadow = true;
    group.add(corniceMesh);
  }

  // 2. 22 Pairs of Carved Newel Posts (`44 根石望柱`) + 21 Pairs of High-Relief Dragon Panels (`42 块浮雕栏板`)
  const postCount = 22; // 21 bays per side = 42 balustrade relief panels!
  const zMin = -BRIDGE_HALF_LEN - 5.4;
  const zMax = BRIDGE_HALF_LEN + 5.4;
  const zPosts = [];
  for (let i = 0; i < postCount; i++) {
    zPosts.push(zMin + ((zMax - zMin) * i) / (postCount - 1));
  }

  const postShaftGeo = new THREE.BoxGeometry(0.28, 1.24, 0.28);
  const postBaseGeo = new THREE.BoxGeometry(0.36, 0.18, 0.36);
  const postCapGeo = new THREE.BoxGeometry(0.34, 0.14, 0.34);
  const lotusBudGeo = new THREE.ConeGeometry(0.11, 0.24, 8);
  const panelGeo = new THREE.BoxGeometry(0.14, 0.84, 1.0);
  const baseRailGeo = new THREE.BoxGeometry(0.30, 0.18, 1.0);
  const topHandrailGeo = new THREE.BoxGeometry(0.24, 0.13, 1.0);

  for (const side of [-1, 1]) {
    for (let i = 0; i < postCount; i++) {
      const z = zPosts[i];
      const y = bridgeDeckYAt(z);
      let hw = bridgeHalfWidthAt(z);
      if (Math.abs(z) > BRIDGE_HALF_LEN) {
        const u = Math.min(1, (Math.abs(z) - BRIDGE_HALF_LEN) / (RAMP_END_Z - BRIDGE_HALF_LEN));
        hw *= 1.0 + 0.14 * u * u;
      }
      const x = side * (hw - 0.16);

      const postGroup = new THREE.Group();
      postGroup.position.set(x, y, z);

      const pBase = new THREE.Mesh(postBaseGeo, materials.limestoneTrim);
      pBase.position.y = 0.09;
      pBase.castShadow = true;
      pBase.receiveShadow = true;
      postGroup.add(pBase);

      const shaft = new THREE.Mesh(postShaftGeo, materials.carvedWhiteMarble);
      shaft.position.y = 0.72;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      postGroup.add(shaft);

      const cap = new THREE.Mesh(postCapGeo, materials.limestoneTrim);
      cap.position.y = 1.38;
      cap.castShadow = true;
      cap.receiveShadow = true;
      postGroup.add(cap);

      // Alternating sculpted mini stone lions & carved lotus buds (`狮头望柱 / 莲瓣望柱`)
      if (i % 2 === 0) {
        const miniLion = createSculptedStoneLion(THREE, materials, { scale: 0.34, onPedestal: false });
        miniLion.position.y = 1.45;
        miniLion.rotation.y = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        postGroup.add(miniLion);
      } else {
        const bud = new THREE.Mesh(lotusBudGeo, materials.carvedWhiteMarble);
        bud.position.y = 1.56;
        bud.castShadow = false;
        postGroup.add(bud);
      }

      group.add(postGroup);

      // Connect bay i -> i+1 with Lotus Base Curb, High-Relief Dragon Panel & Beveled Coping Rail
      if (i < postCount - 1) {
        const zNext = zPosts[i + 1];
        const yNext = bridgeDeckYAt(zNext);
        let hwNext = bridgeHalfWidthAt(zNext);
        if (Math.abs(zNext) > BRIDGE_HALF_LEN) {
          const uN = Math.min(1, (Math.abs(zNext) - BRIDGE_HALF_LEN) / (RAMP_END_Z - BRIDGE_HALF_LEN));
          hwNext *= 1.0 + 0.14 * uN * uN;
        }
        const xNext = side * (hwNext - 0.16);

        const dz = zNext - z;
        const dy = yNext - y;
        const dx = xNext - x;
        const bayLen = Math.hypot(dx, dy, dz);
        const mx = (x + xNext) * 0.5;
        const my = (y + yNext) * 0.5;
        const mz = (z + zNext) * 0.5;

        const pitch = -Math.atan2(dy, Math.hypot(dx, dz));
        const yaw = Math.atan2(dx, dz);

        const bayGroup = new THREE.Group();
        bayGroup.position.set(mx, my, mz);
        bayGroup.rotation.order = 'YXZ';
        bayGroup.rotation.y = yaw;
        bayGroup.rotation.x = pitch;

        const curb = new THREE.Mesh(baseRailGeo, materials.limestoneTrim);
        curb.scale.set(1, 1, bayLen - 0.14);
        curb.position.y = 0.09;
        curb.castShadow = true;
        curb.receiveShadow = true;
        bayGroup.add(curb);

        const reliefPanel = new THREE.Mesh(panelGeo, materials.dragonReliefPanel);
        reliefPanel.scale.set(1, 1, bayLen - 0.24);
        reliefPanel.position.y = 0.62;
        reliefPanel.castShadow = true;
        reliefPanel.receiveShadow = true;
        bayGroup.add(reliefPanel);

        const handrail = new THREE.Mesh(topHandrailGeo, materials.carvedWhiteMarble);
        handrail.scale.set(1, 1, bayLen - 0.14);
        handrail.position.y = 1.11;
        handrail.castShadow = true;
        handrail.receiveShadow = true;
        bayGroup.add(handrail);

        group.add(bayGroup);
      }
    }
  }

  // 3. Twin Midspan Water-Absorbing Chi-Shou Dragon Heads (`镇水吸水兽 / 螭首`)
  for (const side of [-1, 1]) {
    const beast = createChiShouWaterBeast(THREE, materials);
    beast.position.set(side * (bridgeHalfWidthAt(0) + 0.02), MAIN_CROWN_IN_Y + MAIN_THICK - 0.15, 0);
    beast.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    group.add(beast);
  }

  // 4. Four Monumental Seated Bridgehead Stone Lions (`镇桥大石狮`) at North & South Plaza Approaches
  for (const zSign of [-1, 1]) {
    for (const xSign of [-1, 1]) {
      const lion = createSculptedStoneLion(THREE, materials, { scale: 1.15, onPedestal: true });
      lion.position.set(xSign * 6.05, BANK_Y, zSign * (RAMP_END_Z + 1.05));
      // Face outward along the ancient imperial post road
      lion.rotation.y = zSign > 0 ? 0 : Math.PI;
      group.add(lion);
    }
  }

  return group;
}

// ============================================================================
// 4. WATERTIGHT EXTRUDED STONE STAIRCASE HELPER (ZERO Z-FIGHTING)
// ============================================================================

export function buildWatertightStoneStairs(THREE, materials, { width, height, depth, steps = 7 }) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(depth, 0);
  const stepRun = depth / steps;
  const stepRise = height / steps;
  for (let i = 0; i < steps; i++) {
    const xCurr = depth - i * stepRun;
    const yNext = (i + 1) * stepRise;
    shape.lineTo(xCurr, yNext);
    shape.lineTo(xCurr - stepRun, yNext);
  }
  shape.lineTo(0, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  geo.translate(0, 0, -width * 0.5);
  // Rotate so steps climb toward -Z (from +depth at front to 0 at terrace edge)
  geo.rotateY(-Math.PI * 0.5);

  const mesh = new THREE.Mesh(geo, materials.limestoneTrim);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const group = new THREE.Group();
  group.add(mesh);

  // Flanking sloped stone cheek walls (`垂带石`)
  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(0, 0);
  cheekShape.lineTo(depth + 0.12, 0);
  cheekShape.lineTo(depth + 0.12, 0.24);
  cheekShape.lineTo(0, height + 0.24);
  cheekShape.closePath();
  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.26, bevelEnabled: false });
  cheekGeo.translate(0, 0, -0.13);
  cheekGeo.rotateY(-Math.PI * 0.5);

  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, materials.carvedWhiteMarble);
    cheek.position.x = sx * (width * 0.5 + 0.13);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    group.add(cheek);
  }

  return group;
}

// ============================================================================
// 5. FOUR-PILLAR THREE-BAY STONE PAIFANG (`「天下第一桥」四柱三间石牌坊`)
// ============================================================================

export function buildFourPillarStonePaifang(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'paifang-tianxia-diyi-qiao';

  const marble = materials.carvedWhiteMarble;
  const trim = materials.limestoneTrim;
  const tile = materials.greyCylinderTile;

  // Low stepped stone foundation plinth
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.28, 2.4), trim);
  baseSlab.position.y = 0.14;
  g.add(baseSlab);

  // 4 Stone Pillars with Carved Drum Plinths (`抱鼓石`)
  const pillarXs = [-5.0, -2.15, 2.15, 5.0];
  const pillarHs = [5.4, 7.1, 7.1, 5.4];
  for (let i = 0; i < 4; i++) {
    const px = pillarXs[i];
    const ph = pillarHs[i];
    const isCenter = i === 1 || i === 2;

    // Drum-stone buttresses front & back
    const drum = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.05, 1.42), trim);
    drum.position.set(px, 0.78, 0);
    g.add(drum);

    const col = new THREE.Mesh(
      new THREE.BoxGeometry(isCenter ? 0.52 : 0.44, ph, isCenter ? 0.52 : 0.44),
      marble
    );
    col.position.set(px, 0.28 + ph * 0.5, 0);
    g.add(col);

    // Finial cloud-scroll crest on pillar top
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 6), marble);
    finial.position.set(px, 0.28 + ph + 0.27, 0);
    g.add(finial);
  }

  // Horizontal Carved Beams (`额枋与花板`) across Central & Side Bays
  const beamConfigs = [
    { x: 0, w: 4.3, y: 5.55, h: 0.48 },
    { x: 0, w: 4.3, y: 6.45, h: 0.44 },
    { x: -3.575, w: 2.85, y: 4.35, h: 0.40 },
    { x: 3.575, w: 2.85, y: 4.35, h: 0.40 },
    { x: -3.575, w: 2.85, y: 5.05, h: 0.34 },
    { x: 3.575, w: 2.85, y: 5.05, h: 0.34 },
  ];
  for (const bc of beamConfigs) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bc.w, bc.h, 0.38), marble);
    b.position.set(bc.x, bc.y, 0);
    g.add(b);
  }

  // Central Inscribed Stone Plaque (`天下第一桥` facing South toward bridge / `安济桥` facing North)
  const plaqueCore = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.92, 0.26), trim);
  plaqueCore.position.set(0, 6.00, 0);
  g.add(plaqueCore);

  const plaqueSouth = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 0.82), materials.plaqueTianxia);
  plaqueSouth.position.set(0, 6.00, 0.145);
  g.add(plaqueSouth);

  const plaqueNorth = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 0.82), materials.plaqueAnji);
  plaqueNorth.position.set(0, 6.00, -0.145);
  plaqueNorth.rotation.y = Math.PI;
  g.add(plaqueNorth);

  // 3 Stone Roof Canopies (`石雕重檐庑殿楼顶`) with Ridge Finials
  const roofSpecs = [
    { x: 0, y: 7.45, w: 5.4, d: 1.65, h: 1.15 },
    { x: -3.575, y: 5.78, w: 3.5, d: 1.35, h: 0.85 },
    { x: 3.575, y: 5.78, w: 3.5, d: 1.35, h: 0.85 },
  ];
  for (const rs of roofSpecs) {
    const eave = new THREE.Mesh(new THREE.BoxGeometry(rs.w, 0.22, rs.d), trim);
    eave.position.set(rs.x, rs.y, 0);
    g.add(eave);

    const roofGeo = new THREE.CylinderGeometry(rs.w * 0.28, rs.w * 0.56, rs.h, 4);
    roofGeo.rotateY(Math.PI * 0.25);
    const roof = new THREE.Mesh(roofGeo, tile);
    roof.scale.set(1.0, 1.0, rs.d / rs.w);
    roof.position.set(rs.x, rs.y + rs.h * 0.5 + 0.08, 0);
    g.add(roof);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(rs.w * 0.52, 0.22, 0.20), marble);
    ridge.position.set(rs.x, rs.y + rs.h + 0.12, 0);
    g.add(ridge);
  }

  return setShadowFlags(g, true, true);
}

// ============================================================================
// 6. OCTAGONAL DOUBLE-EAVE IMPERIAL STELE PAVILION (`御碑亭与张嘉贞《安济桥铭》碑`)
// ============================================================================

export function buildImperialStelePavilion(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'imperial-stele-pavilion';

  // Octagonal Two-Tier Bluestone Terrace
  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.55, 8), materials.limestoneAshlar);
  baseLower.position.y = 0.275;
  g.add(baseLower);

  const baseUpper = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 5.2, 0.42, 8), materials.limestoneTrim);
  baseUpper.position.y = 0.76;
  g.add(baseUpper);

  // Watertight Front & North Steps
  for (const rot of [0, Math.PI]) {
    const st = buildWatertightStoneStairs(THREE, materials, {
      width: 2.3,
      height: 0.96,
      depth: 1.55,
      steps: 5,
    });
    st.rotation.y = rot;
    st.position.set(Math.sin(rot) * 5.05, 0, Math.cos(rot) * 5.05);
    g.add(st);
  }

  const floorY = 0.97;

  // 8 Vermilion Columns with Carved Marble Column Bases (`柱础`)
  const colR = 3.85;
  const colH = 3.95;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * colR;
    const cz = Math.sin(a) * colR;

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.24, 12), materials.carvedWhiteMarble);
    plinth.position.set(cx, floorY + 0.12, cz);
    g.add(plinth);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, colH, 12), materials.vermilionWood);
    col.position.set(cx, floorY + 0.24 + colH * 0.5, cz);
    g.add(col);
  }

  // Painted Frieze Ring (`檐枋彩画`)
  const friezeRing = new THREE.Mesh(
    new THREE.CylinderGeometry(3.98, 3.98, 0.56, 8, 1, true),
    materials.paintedFrieze
  );
  friezeRing.position.y = floorY + colH - 0.12;
  g.add(friezeRing);

  // Lower Octagonal Sweeping Grey-Tile Eave (`下重檐`)
  const lowerRoof = new THREE.Mesh(new THREE.ConeGeometry(5.85, 1.85, 8), materials.greyCylinderTile);
  lowerRoof.position.y = floorY + colH + 1.05;
  g.add(lowerRoof);

  // Upper Clerestory Neck + Upper Octagonal Pyramidal Roof (`重檐八角攒尖顶`)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.95, 1.15, 8), materials.vermilionWood);
  neck.position.y = floorY + colH + 2.10;
  g.add(neck);

  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(4.25, 2.55, 8), materials.greyCylinderTile);
  upperRoof.position.y = floorY + colH + 3.65;
  g.add(upperRoof);

  // Gilded Bronze Lotus-Gourd Spire (`鎏金宝顶`)
  const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 0.28, 12), materials.gildedBronze);
  spireBase.position.y = floorY + colH + 4.98;
  g.add(spireBase);
  const spireOrb = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.26, 0.18),
    new THREE.Vector2(0.16, 0.42),
    new THREE.Vector2(0.20, 0.62),
    new THREE.Vector2(0.02, 0.96),
  ], 14), materials.gildedBronze);
  spireOrb.position.y = floorY + colH + 5.10;
  g.add(spireOrb);

  // Pavilion Plaque (`御碑亭`) facing North toward Bridge
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.58), materials.plaqueYubei);
  plaque.position.set(0, floorY + colH - 0.12, -3.72);
  plaque.rotation.y = Math.PI;
  g.add(plaque);

  // Interior Hero Artifact: Bixi Stone Tortoise (`赑屃负重碑座`) + Tang Zhang Jiazhen Stele (`《安济桥铭》巨碑`)
  const bixiShell = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.05, 0.68, 12), materials.limestoneTrim);
  bixiShell.scale.set(0.82, 1.0, 1.32);
  bixiShell.position.set(0, floorY + 0.34, 0);
  g.add(bixiShell);

  const bixiHead = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.62), materials.carvedWhiteMarble);
  bixiHead.position.set(0, floorY + 0.46, -1.25);
  g.add(bixiHead);

  const steleBody = new THREE.Mesh(new THREE.BoxGeometry(1.26, 2.75, 0.30), materials.carvedSteleStone);
  steleBody.position.set(0, floorY + 2.02, 0);
  g.add(steleBody);

  // Inscribed Calligraphic Faces (`安济桥铭`) on both North & South sides
  const faceN = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.58), materials.steleZhangFace);
  faceN.position.set(0, floorY + 2.02, -0.165);
  faceN.rotation.y = Math.PI;
  g.add(faceN);

  const faceS = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.58), materials.steleZhangFace);
  faceS.position.set(0, floorY + 2.02, 0.165);
  g.add(faceS);

  // Carved Dragon-Coil Stele Cap (`螭首碑额`)
  const steleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.34, 10), materials.carvedWhiteMarble);
  steleCap.rotation.x = Math.PI * 0.5;
  steleCap.scale.set(1.0, 1.0, 0.72);
  steleCap.position.set(0, floorY + 3.48, 0);
  g.add(steleCap);

  return setShadowFlags(g, true, true);
}

// ============================================================================
// 7. NORTH BANK LI CHUN MEMORIAL HALL & EAST/WEST STELE GALLERIES (`李春纪念祠院`)
// ============================================================================

function buildGableRoof(THREE, materials, { width, depth, ridgeHeight, eaveOverhang = 0.75 }) {
  const g = new THREE.Group();
  const rw = width + eaveOverhang * 2;
  const halfD = depth * 0.5 + eaveOverhang;
  const slopeLen = Math.hypot(halfD, ridgeHeight);
  const slopeAng = Math.atan2(ridgeHeight, halfD);

  const slopeGeo = new THREE.BoxGeometry(rw, 0.24, slopeLen);
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(slopeGeo, materials.greyCylinderTile);
    slope.position.set(0, ridgeHeight * 0.5, s * halfD * 0.5);
    slope.rotation.x = s * slopeAng;
    g.add(slope);
  }

  // Hard-gable brick end triangles (`硬山山墙`)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-depth * 0.5, 0);
  gableShape.lineTo(depth * 0.5, 0);
  gableShape.lineTo(0, ridgeHeight);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.38, bevelEnabled: false });
  gableGeo.translate(0, 0, -0.19);
  gableGeo.rotateY(Math.PI * 0.5);
  for (const sx of [-1, 1]) {
    const gable = new THREE.Mesh(gableGeo, materials.greyBrickWall);
    gable.position.set(sx * (width * 0.5 - 0.19), 0, 0);
    g.add(gable);
  }

  // Main Ridge Beam (`正脊`) & Chiwen Finials (`吻兽`)
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.12, 0.34, 0.28), materials.limestoneTrim);
  ridge.position.set(0, ridgeHeight + 0.16, 0);
  g.add(ridge);

  for (const sx of [-1, 1]) {
    const chiwen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.34), materials.limestoneTrim);
    chiwen.position.set(sx * (rw * 0.5 - 0.12), ridgeHeight + 0.42, 0);
    g.add(chiwen);
  }

  return g;
}

export function buildLiChunMemorialComplex(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'lichun-memorial-courtyard';

  // --- A. Main 5-Bay Hall (`李春祠正殿`) ---
  const mainHall = new THREE.Group();
  mainHall.position.set(0, 0, -14.5);

  const terrace = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.05, 11.4), materials.limestoneAshlar);
  terrace.position.y = 0.525;
  mainHall.add(terrace);

  const terraceCap = new THREE.Mesh(new THREE.BoxGeometry(20.9, 0.14, 11.7), materials.limestoneTrim);
  terraceCap.position.y = 1.12;
  mainHall.add(terraceCap);

  const mainStairs = buildWatertightStoneStairs(THREE, materials, {
    width: 4.4,
    height: 1.18,
    depth: 2.1,
    steps: 6,
  });
  mainStairs.position.set(0, 0, 5.85);
  mainHall.add(mainStairs);

  const floorY = 1.19;
  const hallW = 17.6;
  const hallD = 8.4;
  const wallH = 4.4;

  // Rear & Side Grey-Brick Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(hallW, wallH, 0.46), materials.greyBrickWall);
  backWall.position.set(0, floorY + wallH * 0.5, -hallD * 0.5 + 0.23);
  mainHall.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.46, wallH, hallD), materials.greyBrickWall);
    sideWall.position.set(sx * (hallW * 0.5 - 0.23), floorY + wallH * 0.5, 0);
    mainHall.add(sideWall);
  }

  // Front Lattice Screen Wall & Warm Timber Doors
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(hallW - 1.0, wallH - 0.5, 0.28), materials.warmLatticeDoor);
  frontWall.position.set(0, floorY + (wallH - 0.5) * 0.5, hallD * 0.5 - 1.35);
  mainHall.add(frontWall);

  // 6 Front Colonnade Vermilion Pillars
  for (let i = 0; i < 6; i++) {
    const px = -hallW * 0.5 + 0.5 + ((hallW - 1.0) * i) / 5;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 10), materials.carvedWhiteMarble);
    plinth.position.set(px, floorY + 0.11, hallD * 0.5 - 0.26);
    mainHall.add(plinth);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, wallH, 12), materials.vermilionWood);
    col.position.set(px, floorY + wallH * 0.5, hallD * 0.5 - 0.26);
    mainHall.add(col);
  }

  // Painted Frieze Lintel + Calligraphic Plaque (`李春祠`)
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(hallW, 0.62, 0.42), materials.paintedFrieze);
  frieze.position.set(0, floorY + wallH - 0.18, hallD * 0.5 - 0.26);
  mainHall.add(frieze);

  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.96, 0.14), materials.darkTimberBeam);
  plaqueFrame.position.set(0, floorY + wallH - 0.15, hallD * 0.5 + 0.04);
  mainHall.add(plaqueFrame);

  const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 0.84), materials.plaqueLiChun);
  plaqueFace.position.set(0, floorY + wallH - 0.15, hallD * 0.5 + 0.125);
  mainHall.add(plaqueFace);

  // Hard-Gable Grey-Tile Roof (`硬山灰瓦顶`)
  const mainRoof = buildGableRoof(THREE, materials, {
    width: hallW,
    depth: hallD,
    ridgeHeight: 3.15,
    eaveOverhang: 0.95,
  });
  mainRoof.position.set(0, floorY + wallH, 0);
  mainHall.add(mainRoof);

  g.add(mainHall);

  // --- B. East & West Historical Repair Stele Galleries (`历代修桥碑廊`) ---
  for (const sx of [-1, 1]) {
    const gallery = new THREE.Group();
    gallery.position.set(sx * 14.8, 0, -2.5);
    gallery.rotation.y = sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;

    const gBase = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.52, 4.4), materials.limestoneAshlar);
    gBase.position.y = 0.26;
    gallery.add(gBase);

    const gBack = new THREE.Mesh(new THREE.BoxGeometry(13.4, 3.2, 0.36), materials.greyBrickWall);
    gBack.position.set(0, 0.52 + 1.6, -1.75);
    gallery.add(gBack);

    // 5 Front Columns + 4 Mounted Historical Stone Steles inside the gallery
    for (let i = 0; i < 5; i++) {
      const cx = -6.0 + i * 3.0;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 10), materials.vermilionWood);
      col.position.set(cx, 0.52 + 1.6, 1.55);
      gallery.add(col);
    }
    for (let s = 0; s < 4; s++) {
      const sxStele = -4.5 + s * 3.0;
      const stBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.54), materials.limestoneTrim);
      stBase.position.set(sxStele, 0.69, -0.95);
      gallery.add(stBase);
      const stSlab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.78, 0.18), materials.carvedSteleStone);
      stSlab.position.set(sxStele, 1.75, -0.95);
      gallery.add(stSlab);
    }

    const gFrieze = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.42, 0.28), materials.paintedFrieze);
    gFrieze.position.set(0, 0.52 + 3.05, 1.55);
    gallery.add(gFrieze);

    const gRoof = buildGableRoof(THREE, materials, {
      width: 13.6,
      depth: 4.1,
      ridgeHeight: 1.75,
      eaveOverhang: 0.65,
    });
    gRoof.position.set(0, 0.52 + 3.2, 0);
    gallery.add(gRoof);

    g.add(gallery);
  }

  // Courtyard Grey-Brick Enclosing Wing Walls connecting Galleries to Main Hall
  for (const sx of [-1, 1]) {
    const connWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.55, 0.42), materials.greyBrickWall);
    connWall.position.set(sx * 12.6, 1.275, -11.5);
    g.add(connWall);

    const wallCoping = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 0.68), materials.greyCylinderTile);
    wallCoping.position.set(sx * 12.6, 2.66, -11.5);
    g.add(wallCoping);
  }

  return setShadowFlags(g, true, true);
}

// ============================================================================
// 8. HEXAGONAL RIVERSIDE POST PAVILION (`古驿歇脚凉亭`)
// ============================================================================

export function buildPostRestPavilion(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'post-rest-pavilion';

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.15, 0.55, 6), materials.limestoneAshlar);
  plinth.position.y = 0.275;
  g.add(plinth);

  const floorY = 0.55;
  const colR = 2.95;
  const colH = 3.25;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = Math.cos(a) * colR;
    const cz = Math.sin(a) * colR;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, colH, 10), materials.vermilionWood);
    col.position.set(cx, floorY + colH * 0.5, cz);
    g.add(col);

    // Timber Perimeter Benches (`美人靠`) on 4 of 6 sides (leaving 2 entrance openings)
    if (i !== 1 && i !== 4) {
      const aNext = ((i + 1) / 6) * Math.PI * 2;
      const mx = (cx + Math.cos(aNext) * colR) * 0.5;
      const mz = (cz + Math.sin(aNext) * colR) * 0.5;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.42, 0.52), materials.darkTimberBeam);
      bench.position.set(mx, floorY + 0.34, mz);
      bench.rotation.y = -(a + Math.PI / 6) + Math.PI * 0.5;
      g.add(bench);
    }
  }

  const frieze = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 0.42, 6, 1, true), materials.paintedFrieze);
  frieze.position.y = floorY + colH - 0.12;
  g.add(frieze);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.55, 2.35, 6), materials.greyCylinderTile);
  roof.position.y = floorY + colH + 1.25;
  g.add(roof);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 8), materials.patinatedBronze);
  finial.position.y = floorY + colH + 2.68;
  g.add(finial);

  return setShadowFlags(g, true, true);
}

// ============================================================================
// 9. NORTH-CHINA WOODEN CANAL BOAT (`北地古渡漕船`) & STONE LANTERN (`石宫灯`)
// ============================================================================

export function buildNorthChinaCanalBoat(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'jiao-river-canal-boat';

  // Curved wooden hull using extruded boat silhouette
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-4.4, 0.15);
  hullShape.quadraticCurveTo(-2.4, -0.35, 0, -0.35);
  hullShape.quadraticCurveTo(2.4, -0.35, 4.4, 0.25);
  hullShape.lineTo(3.9, 0.72);
  hullShape.quadraticCurveTo(0, 0.48, -3.9, 0.68);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.85, bevelEnabled: false });
  hullGeo.translate(0, 0, -0.925);
  const hull = new THREE.Mesh(hullGeo, materials.boatHullWood);
  g.add(hull);

  // Inner recessed deck floor
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.10, 1.56), materials.darkTimberBeam);
  deck.position.set(0, 0.34, 0);
  g.add(deck);

  // Arched woven bamboo awning (`竹篷`)
  const canopyGeo = new THREE.CylinderGeometry(1.02, 1.02, 3.4, 14, 1, true, 0, Math.PI);
  canopyGeo.rotateZ(Math.PI * 0.5);
  const canopy = new THREE.Mesh(canopyGeo, materials.boatCanopyMat);
  canopy.position.set(-0.2, 0.68, 0);
  g.add(canopy);

  // Warm Hanging Bow Lantern (`船头暖灯`)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 6), materials.darkTimberBeam);
  pole.position.set(3.2, 1.12, 0);
  g.add(pole);

  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.28, 8), materials.lanternGlow);
  lamp.position.set(3.45, 1.48, 0);
  lamp.castShadow = false;
  g.add(lamp);

  // Stern Steering Oar (`木橹`)
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 6), materials.boatHullWood);
  oar.position.set(-4.35, 0.52, 0.45);
  oar.rotation.z = 1.15;
  g.add(oar);

  return setShadowFlags(g, true, true);
}

export function buildStoneLantern(THREE, materials) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.26, 6), materials.limestoneTrim);
  base.position.y = 0.13;
  g.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.65, 6), materials.carvedWhiteMarble);
  shaft.position.y = 1.08;
  g.add(shaft);

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.22, 0.18, 6), materials.limestoneTrim);
  tray.position.y = 1.98;
  g.add(tray);

  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.42, 6), materials.lanternGlow);
  glow.position.y = 2.28;
  glow.castShadow = false;
  g.add(glow);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.34, 6), materials.greyCylinderTile);
  cap.position.y = 2.66;
  g.add(cap);

  return setShadowFlags(g, false, true);
}
