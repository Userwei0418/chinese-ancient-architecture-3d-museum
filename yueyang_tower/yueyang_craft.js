/**
 * Hunan Yueyang Tower (`湖南岳阳 · 岳阳楼 · 215 / 1880`)
 * High-Craft Hu-Xiang Procedural Architectural, Helmet-Roof (`盔顶`), Ruyi-Dougong (`如意斗拱`) & Prop Builders
 */

export function enableShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

/**
 * Evaluates the iconic Yueyang Tower Helmet Roof (`将军盔顶`) S-inflection profile:
 *   v = 0 -> ridge crown (`y = 1.0`), convex rounded warrior-helmet dome across upper/mid slope,
 *   inflecting gracefully around v ≈ 0.66 into a sweeping concave flying eave at v = 1 (`y = 0.0`).
 */
export function helmetProfileY(v) {
  const u = 1 - v;
  // Cubic Bezier with P0=1.0, P1=0.98, P2=0.14, P3=0.0
  return u * u * u * 1.0 + 3 * u * u * v * 0.98 + 3 * u * v * v * 0.14;
}

export function helmetBellyFlare(v) {
  // Subtle outward helmet swell in mid-upper body (`盔腹浑圆隆起`)
  return 1.0 + Math.sin(v * Math.PI) * 0.072 * (1 - v * 0.35);
}

/**
 * Builds the bespoke parametric General's Helmet Roof (`纯木将军盔顶`) geometry with:
 *   - 4 double-curved S-inflection slopes (convex helmet dome -> concave upturned flying corners)
 *   - Solid soffit underside thickness & outer drip fascia
 *   - Smooth vertex normals & clean cylindrical tile UVs
 */
export function createHelmetRoofGeometry(
  THREE,
  {
    ridgeHX = 0.55,
    ridgeHZ = 3.10,
    outerHX = 9.40,
    outerHZ = 11.40,
    yEave = 24.30,
    riseY = 4.90,
    cornerLift = 0.92,
    thickness = 0.14,
    uSegs = 16,
    vSegs = 14,
  }
) {
  const totalU = uSegs * 4;
  const ringPoint = (sideIdx, f, hx, hz) => {
    const s = -1 + 2 * f;
    if (sideIdx === 0) return [s * hx, hz];
    if (sideIdx === 1) return [hx, -s * hz];
    if (sideIdx === 2) return [-s * hx, -hz];
    return [-hx, s * hz];
  };

  const positions = [];
  const uvs = [];
  const indices = [];
  const rows = vSegs + 1;
  const cols = totalU + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      const baseY = yEave + riseY * helmetProfileY(v);
      const belly = helmetBellyFlare(v);

      for (let c = 0; c <= totalU; c++) {
        const sideIdx = Math.min(3, Math.floor(c / uSegs));
        const f = (c - sideIdx * uSegs) / uSegs;
        const [ix, iz] = ringPoint(sideIdx, f, ridgeHX, ridgeHZ);
        const [ox, oz] = ringPoint(sideIdx, f, outerHX, outerHZ);

        const px = (ix + (ox - ix) * v) * belly;
        const pz = (iz + (oz - iz) * v) * belly;

        // Pronounced upturned flying corners (`翼角高翘飞举`)
        const cornerDist = Math.min(f, 1 - f) * 2;
        const cornerWeight = Math.pow(1 - cornerDist, 2.35);
        const lift = cornerWeight * Math.pow(v, 1.85) * cornerLift;
        const cornerFlare = 1 + cornerWeight * Math.pow(v, 2.0) * 0.082;

        positions.push(px * cornerFlare, baseY + lift + yOff, pz * cornerFlare);
        uvs.push((c / uSegs) * 2.4, v * 2.2);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
      indices.push(topCount + a, topCount + b, topCount + d, topCount + b, topCount + e, topCount + d);
    }
  }
  // Outer fascia rim connecting top tile lip to soffit underside
  const rOut = vSegs;
  for (let c = 0; c < totalU; c++) {
    const t0 = rOut * cols + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = b0 + 1;
    indices.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * 4-sided hollow concave waist-eave (`四方中空重檐腰檐`) with upturned flying corners.
 */
export function createHollowEaveSkirtGeometry(
  THREE,
  {
    innerHX,
    innerHZ,
    outerHX,
    outerHZ,
    yInner,
    yOuter,
    thickness = 0.11,
    cornerLift = 0.58,
    uSegs = 14,
    vSegs = 7,
  }
) {
  const totalU = uSegs * 4;
  const ringPoint = (sideIdx, f, hx, hz) => {
    const s = -1 + 2 * f;
    if (sideIdx === 0) return [s * hx, hz];
    if (sideIdx === 1) return [hx, -s * hz];
    if (sideIdx === 2) return [-s * hx, -hz];
    return [-hx, s * hz];
  };

  const positions = [];
  const uvs = [];
  const indices = [];
  const rows = vSegs + 1;
  const cols = totalU + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      const sag = Math.pow(1 - v, 1.62);
      const baseY = yOuter + (yInner - yOuter) * sag;

      for (let c = 0; c <= totalU; c++) {
        const sideIdx = Math.min(3, Math.floor(c / uSegs));
        const f = (c - sideIdx * uSegs) / uSegs;
        const [ix, iz] = ringPoint(sideIdx, f, innerHX, innerHZ);
        const [ox, oz] = ringPoint(sideIdx, f, outerHX, outerHZ);

        const px = ix + (ox - ix) * v;
        const pz = iz + (oz - iz) * v;

        const cornerDist = Math.min(f, 1 - f) * 2;
        const lift = Math.pow(1 - cornerDist, 2.25) * Math.pow(v, 1.7) * cornerLift;
        const flare = 1 + Math.pow(1 - cornerDist, 2.35) * Math.pow(v, 1.85) * 0.072;

        positions.push(px * flare, baseY + lift + yOff, pz * flare);
        uvs.push((c / uSegs) * 2.2, v * 1.4);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
      indices.push(topCount + a, topCount + b, topCount + d, topCount + b, topCount + e, topCount + d);
    }
  }
  const rOut = vSegs;
  for (let c = 0; c < totalU; c++) {
    const t0 = rOut * cols + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = b0 + 1;
    indices.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Adds an emerald-green glazed trim ribbon (`翠绿琉璃剪边`) along the outer eave edge of a 4-sided roof!
 */
export function addEmeraldEaveTrimBand(
  THREE,
  parent,
  materials,
  { outerHX, outerHZ, yEave, cornerLift = 0.58, bandWidth = 0.24 }
) {
  const segs = 16;
  const trimGroup = new THREE.Group();
  const buildEdgeCurve = (sideIdx) => {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const s = -1 + 2 * f;
      let px = 0;
      let pz = 0;
      if (sideIdx === 0) {
        px = s * outerHX;
        pz = outerHZ;
      } else if (sideIdx === 1) {
        px = outerHX;
        pz = -s * outerHZ;
      } else if (sideIdx === 2) {
        px = -s * outerHX;
        pz = -outerHZ;
      } else {
        px = -outerHX;
        pz = s * outerHZ;
      }
      const cornerDist = Math.min(f, 1 - f) * 2;
      const cw = Math.pow(1 - cornerDist, 2.3);
      const flare = 1 + cw * 0.076;
      const lift = cw * cornerLift;
      pts.push(new THREE.Vector3(px * flare, yEave + lift + 0.02, pz * flare));
    }
    return new THREE.CatmullRomCurve3(pts);
  };

  for (let side = 0; side < 4; side++) {
    const curve = buildEdgeCurve(side);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, bandWidth * 0.42, 6, false),
      materials.greenRidgeGlaze
    );
    trimGroup.add(tube);
  }
  enableShadows(trimGroup, { cast: true, receive: true });
  parent.add(trimGroup);
}

/**
 * Sculpted Gilded Dragon-Fish Chiwen (`鎏金龙吻鸱尾`) biting the ridge ends.
 */
export function createSculptedChiwen(THREE, materials, dirZ = 1, scale = 1.0) {
  const g = new THREE.Group();
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.42), materials.gildedBronze);
  jaw.position.set(0, 0.16, 0);
  g.add(jaw);

  const shape = new THREE.Shape();
  shape.moveTo(-0.18, 0.08);
  shape.lineTo(0.26, 0.08);
  shape.quadraticCurveTo(0.50, 0.42, 0.28, 0.86);
  shape.quadraticCurveTo(0.14, 1.18, 0.46, 1.38);
  shape.quadraticCurveTo(0.06, 1.28, -0.08, 0.90);
  shape.quadraticCurveTo(-0.24, 0.46, -0.18, 0.08);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSize: 0.028,
    bevelThickness: 0.028,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.09);
  const body = new THREE.Mesh(geo, materials.gildedBronze);
  body.rotation.y = Math.PI * 0.5;
  g.add(body);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), materials.gildedBronze);
  pearl.position.set(0, 1.28, 0.34);
  g.add(pearl);

  g.scale.set(scale, scale, dirZ * scale);
  enableShadows(g);
  return g;
}

/**
 * Gilded Flame-Pearl Lotus Bao-Ding Finial (`鎏金宝瓶火焰葫芦刹`) crowning the Helmet Roof & Pavilions.
 */
export function createBaoDingFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.06),
    new THREE.Vector2(0.38, 0.28),
    new THREE.Vector2(0.54, 0.62),
    new THREE.Vector2(0.22, 0.98),
    new THREE.Vector2(0.38, 1.32),
    new THREE.Vector2(0.16, 1.66),
    new THREE.Vector2(0.24, 1.88),
    new THREE.Vector2(0.07, 2.24),
    new THREE.Vector2(0.0, 2.48),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), materials.gildedBronze);
  g.add(body);

  for (const [ry, rr] of [
    [0.28, 0.39],
    [0.98, 0.24],
    [1.66, 0.18],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.052, 8, 18), materials.greenRidgeGlaze);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = ry;
    g.add(ring);
  }
  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

/**
 * Hanging Bronze Wind-Bell (`檐角铜风铃`) suspended beneath upturned flying eaves.
 */
export function addBronzeWindBell(THREE, parent, materials, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.20, 5), materials.agedBronze);
  cord.position.y = -0.10;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.095, 0.18, 8), materials.agedBronze);
  bell.position.y = -0.25;
  const clapper = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.16, 0.092), materials.gildedBronze);
  clapper.position.y = -0.40;
  g.add(cord, bell, clapper);
  parent.add(g);
}

/**
 * Adds Yueyang Tower's signature Ruyi Dougong (`层叠如意斗拱`) perimeter bracket clusters:
 *   Dense, multi-tier interlocking timber arms radiating outward in blooming lotus-cloud tiers.
 */
export function addRuyiDougongRing(
  THREE,
  parent,
  materials,
  { hx, hz, yTop, countX = 5, countZ = 6, deepCantilever = 1.0 }
) {
  const group = new THREE.Group();
  const s = deepCantilever;
  const y0 = yTop - 0.62 * s;
  const y1 = yTop - 0.44 * s;
  const y2 = yTop - 0.28 * s;
  const y3 = yTop - 0.14 * s;

  const buildCluster = (bx, bz, rotY, isCorner = false) => {
    const c = new THREE.Group();
    const sc = isCorner ? 1.15 : 1.0;

    // Tier 0: LuDou base block (`栌斗`)
    const ludou = new THREE.Mesh(
      new THREE.BoxGeometry(0.28 * sc, 0.16 * s, 0.28 * sc),
      materials.crimsonPillar
    );
    ludou.position.set(0, y0, 0);
    c.add(ludou);

    // Tier 1: First outward HuaGong (`一跳华栱`) + cross-beam (`泥道栱`)
    const gong1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.16 * sc, 0.14 * s, 0.64 * s),
      materials.ruyiDougongTeal
    );
    gong1.position.set(0, y1, 0.18 * s);
    const cross1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.56 * sc, 0.13 * s, 0.16 * s),
      materials.ruyiDougongGold
    );
    cross1.position.set(0, y1, 0.26 * s);
    c.add(gong1, cross1);

    // Tier 2: Ruyi diagonal cloud-scroll arms (`如意斜栱` — signature blooming fan!)
    for (const ang of [-0.52, 0, 0.52]) {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.13 * sc, 0.13 * s, 0.88 * s),
        ang === 0 ? materials.crimsonPillar : materials.ruyiDougongTeal
      );
      arm.position.set(Math.sin(ang) * 0.22 * s, y2, 0.34 * s);
      arm.rotation.y = ang;
      c.add(arm);
    }

    // Tier 3: Upper cantilevered LingGong + sloping Ang beak (`下昂尖喙`)
    const lingGong = new THREE.Mesh(
      new THREE.BoxGeometry(0.76 * sc, 0.11 * s, 0.16 * s),
      materials.ruyiDougongGold
    );
    lingGong.position.set(0, y3, 0.58 * s);
    const angBeak = new THREE.Mesh(
      new THREE.BoxGeometry(0.14 * sc, 0.10 * s, 1.12 * s),
      materials.crimsonPillar
    );
    angBeak.position.set(0, y2 + 0.04 * s, 0.44 * s);
    angBeak.rotation.x = 0.24;
    c.add(lingGong, angBeak);

    c.position.set(bx, 0, bz);
    c.rotation.y = rotY;
    group.add(c);
  };

  // West (-X) and East (+X) sides along Z
  for (let i = 0; i < countZ; i++) {
    const f = countZ === 1 ? 0 : -1 + (2 * i) / (countZ - 1);
    const isCorner = i === 0 || i === countZ - 1;
    buildCluster(-hx, f * hz, -Math.PI * 0.5, isCorner);
    buildCluster(hx, f * hz, Math.PI * 0.5, isCorner);
  }
  // North (-Z) and South (+Z) sides along X (skipping corners already placed)
  for (let i = 1; i < countX - 1; i++) {
    const f = -1 + (2 * i) / (countX - 1);
    buildCluster(f * hx, -hz, Math.PI, false);
    buildCluster(f * hx, hz, 0, false);
  }

  enableShadows(group);
  parent.add(group);
}

/**
 * Adds exposed eave rafters (`檐椽`) beneath a 4-sided roof skirt.
 */
export function addFourSideRafters(THREE, parent, materials, { outerHX, outerHZ, yEave }) {
  const g = new THREE.Group();
  const countX = Math.max(6, Math.round((outerHX * 2) / 0.72));
  for (let i = 0; i <= countX; i++) {
    const x = (-1 + (2 * i) / countX) * (outerHX * 0.94);
    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.92), materials.nanmuPillar);
      r.position.set(x, yEave - 0.14, sz * (outerHZ - 0.42));
      r.rotation.x = sz * 0.26;
      g.add(r);
    }
  }
  const countZ = Math.max(6, Math.round((outerHZ * 2) / 0.72));
  for (let i = 0; i <= countZ; i++) {
    const z = (-1 + (2 * i) / countZ) * (outerHZ * 0.94);
    for (const sx of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.075, 0.075), materials.nanmuPillar);
      r.position.set(sx * (outerHX - 0.42), yEave - 0.14, z);
      r.rotation.z = -sx * 0.26;
      g.add(r);
    }
  }
  enableShadows(g, { cast: false, receive: true });
  parent.add(g);
}

/**
 * Hexagonal concave spire roof (`六角攒尖重檐顶`) for Xianmei Pavilion (`仙梅亭`) & Huaifu Pavilion (`怀甫亭`).
 */
export function createHexagonalSpireRoof(
  THREE,
  materials,
  { innerR = 0.16, outerR = 3.8, yEave = 4.0, riseY = 2.6, cornerLift = 0.42, tileMat, withFinial = true }
) {
  const group = new THREE.Group();
  const sides = 6;
  const segPerSide = 6;
  const vSegs = 7;
  const totalU = sides * segPerSide;
  const thickness = 0.09;

  const hexVert = (idx, radius) => {
    const a = (idx / sides) * Math.PI * 2;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
  };

  const pos = [];
  const uvs = [];
  const idx = [];
  const rows = vSegs + 1;
  const cols = totalU + 1;

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer === 0 ? 0 : -thickness;
    for (let r = 0; r <= vSegs; r++) {
      const v = r / vSegs;
      const baseY = yEave + riseY * Math.pow(1 - v, 1.56);
      for (let c = 0; c <= totalU; c++) {
        const sIdx = Math.min(sides - 1, Math.floor(c / segPerSide));
        const f = (c - sIdx * segPerSide) / segPerSide;
        const [ix0, iz0] = hexVert(sIdx, innerR);
        const [ix1, iz1] = hexVert(sIdx + 1, innerR);
        const [ox0, oz0] = hexVert(sIdx, outerR);
        const [ox1, oz1] = hexVert(sIdx + 1, outerR);
        const ix = ix0 + (ix1 - ix0) * f;
        const iz = iz0 + (iz1 - iz0) * f;
        const ox = ox0 + (ox1 - ox0) * f;
        const oz = oz0 + (oz1 - oz0) * f;
        const px = ix + (ox - ix) * v;
        const pz = iz + (oz - iz) * v;

        const cornerDist = Math.min(f, 1 - f) * 2;
        const lift = Math.pow(1 - cornerDist, 2.2) * Math.pow(v, 1.7) * cornerLift;
        const flare = 1 + Math.pow(1 - cornerDist, 2.3) * Math.pow(v, 1.85) * 0.072;
        pos.push(px * flare, baseY + lift + yOff, pz * flare);
        uvs.push((c / segPerSide) * 1.2, v * 1.4);
      }
    }
  }

  const topCount = rows * cols;
  for (let r = 0; r < vSegs; r++) {
    for (let c = 0; c < totalU; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
      idx.push(topCount + a, topCount + b, topCount + d, topCount + b, topCount + e, topCount + d);
    }
  }
  const rOut = vSegs;
  for (let c = 0; c < totalU; c++) {
    const t0 = rOut * cols + c;
    const t1 = t0 + 1;
    const b0 = topCount + t0;
    const b1 = b0 + 1;
    idx.push(t0, b0, t1, t1, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  group.add(new THREE.Mesh(geo, tileMat || materials.greenGlazedTile));

  // Six sweeping hip ridges + bells
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const tipR = outerR * 1.07;
    const tipY = yEave + cornerLift;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cos * innerR, yEave + riseY + 0.04, sin * innerR),
      new THREE.Vector3(cos * (innerR * 0.4 + tipR * 0.6), yEave + riseY * 0.34, sin * (innerR * 0.4 + tipR * 0.6)),
      new THREE.Vector3(cos * tipR, tipY + 0.08, sin * tipR),
    ]);
    const ridge = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 10, 0.068, 6, false),
      materials.goldRidgeGlaze
    );
    group.add(ridge);
    addBronzeWindBell(THREE, group, materials, cos * (tipR - 0.08), tipY - 0.08, sin * (tipR - 0.08));
  }

  if (withFinial) {
    const finial = createBaoDingFinial(THREE, materials, 0.62);
    finial.position.set(0, yEave + riseY - 0.04, 0);
    group.add(finial);
  }

  enableShadows(group);
  return group;
}

/**
 * Classic Xieshan Hip-and-Gable Roof (`歇山顶`) for Sanzui Pavilion (`三醉亭`) & Baling Archway.
 */
export function createXieshanRoof(
  THREE,
  materials,
  { outerHX = 4.4, outerHZ = 4.2, yEave = 4.2, riseY = 2.6, ridgeHalfZ = 1.6, cornerLift = 0.48, tileMat }
) {
  const group = new THREE.Group();
  const mat = tileMat || materials.goldenGlazedTile;
  const gableHX = outerHX * 0.36;
  const yGable = yEave + riseY * 0.62;
  const yRidge = yEave + riseY;

  const skirtGeo = createHollowEaveSkirtGeometry(THREE, {
    innerHX: gableHX,
    innerHZ: ridgeHalfZ,
    outerHX,
    outerHZ,
    yInner: yGable,
    yOuter: yEave,
    cornerLift,
    thickness: 0.095,
    uSegs: 12,
    vSegs: 6,
  });
  group.add(new THREE.Mesh(skirtGeo, mat));

  // Upper gable roof slopes along Z ridge
  const uSegs = 10;
  const vSegs = 6;
  const pos = [];
  const uvs = [];
  const idx = [];
  const topSpanZ = ridgeHalfZ + 0.22;
  const topSpanX = gableHX + 0.08;

  for (const side of [-1, 1]) {
    const baseV = pos.length / 3;
    for (let layer = 0; layer < 2; layer++) {
      const yOff = layer === 0 ? 0 : -0.09;
      for (let r = 0; r <= vSegs; r++) {
        const v = r / vSegs;
        const x = side * topSpanX * v;
        const cy = yGable + (yRidge - yGable) * Math.pow(1 - v, 1.4);
        for (let c = 0; c <= uSegs; c++) {
          const u = c / uSegs;
          const z = (-1 + 2 * u) * topSpanZ;
          const endLift = Math.pow(Math.abs(-1 + 2 * u), 2.4) * 0.16 * (1 - v * 0.5);
          pos.push(x, cy + endLift + yOff, z);
          uvs.push(u * 2.2, v * 1.4);
        }
      }
    }
    const cols = uSegs + 1;
    const layerCount = (vSegs + 1) * cols;
    for (let r = 0; r < vSegs; r++) {
      for (let c = 0; c < uSegs; c++) {
        const a = baseV + r * cols + c;
        const b = a + 1;
        const d = baseV + (r + 1) * cols + c;
        const e = d + 1;
        if (side > 0) {
          idx.push(a, b, d, b, e, d);
          idx.push(layerCount + a, layerCount + d, layerCount + b, layerCount + b, layerCount + d, layerCount + e);
        } else {
          idx.push(a, d, b, b, d, e);
          idx.push(layerCount + a, layerCount + b, layerCount + d, layerCount + b, layerCount + e, layerCount + d);
        }
      }
    }
  }
  const upperGeo = new THREE.BufferGeometry();
  upperGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  upperGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  upperGeo.setIndex(idx);
  upperGeo.computeVertexNormals();
  upperGeo.computeBoundingSphere();
  group.add(new THREE.Mesh(upperGeo, mat));

  // Gable triangles & Main Ridge with twin Chiwen
  for (const sz of [-1, 1]) {
    const gShape = new THREE.Shape();
    gShape.moveTo(-gableHX, 0);
    gShape.lineTo(gableHX, 0);
    gShape.lineTo(0, yRidge - yGable);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.08, bevelEnabled: false });
    const panel = new THREE.Mesh(gGeo, materials.polychromeBeam);
    panel.position.set(0, yGable, sz * (ridgeHalfZ - 0.04));
    group.add(panel);
  }

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.28, topSpanZ * 2 + 0.24),
    materials.goldRidgeGlaze
  );
  ridge.position.set(0, yRidge + 0.14, 0);
  group.add(ridge);

  for (const sz of [-1, 1]) {
    const cw = createSculptedChiwen(THREE, materials, sz, 0.52);
    cw.position.set(0, yRidge + 0.20, sz * (topSpanZ + 0.04));
    group.add(cw);
  }

  // Four hip ridges + wind bells
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * gableHX, yGable + 0.05, sz * ridgeHalfZ),
        new THREE.Vector3(sx * (gableHX * 0.4 + outerHX * 0.6), yEave + (yGable - yEave) * 0.35, sz * (ridgeHalfZ * 0.4 + outerHZ * 0.6)),
        new THREE.Vector3(sx * outerHX * 1.07, yEave + cornerLift + 0.08, sz * outerHZ * 1.07),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.068, 6, false), materials.goldRidgeGlaze));
      addBronzeWindBell(THREE, group, materials, sx * outerHX * 1.04, yEave + cornerLift - 0.08, sz * outerHZ * 1.04);
    }
  }

  enableShadows(group);
  return group;
}

/**
 * Multi-part Palace Lantern (`巴陵描金六角红纱宫灯`)
 */
export function createPalaceLantern(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), materials.agedBronze);
  cord.position.y = -0.17;
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.24, 0.12, 6), materials.gildedBronze);
  topCap.position.y = -0.38;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.46, 6), materials.lanternGlow);
  body.position.y = -0.66;
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.08, 0.10, 6), materials.gildedBronze);
  botCap.position.y = -0.94;
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.015, 0.26, 6), materials.crimsonPillar);
  tassel.position.y = -1.12;
  g.add(cord, topCap, body, botCap, tassel);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Multi-Part Traditional Dongting Lake Ribbed-Sail Fishing Boat (`洞庭硬篷风帆渔舟`)
 */
export function createDongtingSailboat(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();

  // Curved sampan hull (`湘楚翘头木舟`)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.8, 0.35);
  hullShape.quadraticCurveTo(-2.6, -0.45, 0, -0.52);
  hullShape.quadraticCurveTo(2.6, -0.45, 4.1, 0.55);
  hullShape.lineTo(3.5, 0.85);
  hullShape.quadraticCurveTo(0, 0.38, -3.4, 0.72);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.75,
    bevelEnabled: true,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    bevelSegments: 2,
  });
  hullGeo.translate(0, 0, -0.875);
  const hull = new THREE.Mesh(hullGeo, materials.boatHull);
  hull.position.y = 0.28;
  g.add(hull);

  // Deck plank & arched bamboo cabin (`乌篷船舱`)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 1.56), materials.nanmuPillar);
  deck.position.set(0, 0.74, 0);
  const cabin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.84, 2.35, 10, 1, false, 0, Math.PI),
    materials.greyClayTile
  );
  cabin.rotation.z = Math.PI * 0.5;
  cabin.rotation.y = Math.PI * 0.5;
  cabin.position.set(-0.95, 0.78, 0);
  g.add(deck, cabin);

  // Tall wooden mast + ribbed Chinese lug-sail (`硬篷竹骨风帆`)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 6.8, 8), materials.nanmuPillar);
  mast.position.set(0.95, 4.0, 0);
  g.add(mast);

  const sailGroup = new THREE.Group();
  sailGroup.position.set(0.95, 4.15, 0);
  sailGroup.rotation.y = 0.26;
  const sailGeo = new THREE.PlaneGeometry(3.2, 4.4, 8, 8);
  const sPos = sailGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i);
    const sy = sPos.getY(i);
    // Wind-bellied curve + slight trapezoid taper at top
    const topTaper = 1.0 - Math.max(0, sy / 2.2) * 0.18;
    const belly = Math.cos((sx / 1.6) * Math.PI * 0.5) * Math.cos((sy / 2.2) * Math.PI * 0.45) * 0.42;
    sPos.setXYZ(i, sx * topTaper, sy, belly);
  }
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(sailGeo, materials.boatSail);
  sailGroup.add(sail);

  // Horizontal bamboo sail battens (`风帆横竹骨`)
  for (let b = -3; b <= 3; b++) {
    const by = b * 0.62;
    const batten = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.05, 5), materials.nanmuPillar);
    batten.rotation.z = Math.PI * 0.5;
    batten.position.set(0, by, 0.22 * Math.cos((by / 2.4) * Math.PI * 0.45));
    sailGroup.add(batten);
  }
  g.add(sailGroup);

  // Warm bow fishing lantern (`船头渔火`)
  const bowPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.35, 6), materials.nanmuPillar);
  bowPost.position.set(3.25, 1.35, 0);
  const bowLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), materials.lanternGlow);
  bowLamp.position.set(3.45, 1.85, 0);
  g.add(bowPost, bowLamp);

  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

/**
 * Articulated Lake Gull (`洞庭沙鸥`) with flapping left/right wing pivots.
 */
export function createLakeGull(THREE, materials) {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 4, 8), materials.gullWhite);
  body.rotation.x = Math.PI * 0.5;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 5), materials.gildedBronze);
  beak.rotation.x = Math.PI * 0.5;
  beak.position.set(0, 0.01, 0.28);
  root.add(body, beak);

  const wings = [];
  for (const sign of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 0.06, 0.02, 0.02);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.16), materials.gullWhite);
    inner.position.set(sign * 0.21, 0, 0);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.11), materials.gullTip);
    tip.position.set(sign * 0.52, -0.02, -0.04);
    tip.rotation.y = -sign * 0.22;
    pivot.add(inner, tip);
    root.add(pivot);
    wings.push({ pivot, sign });
  }
  return { mesh: root, wings };
}

/**
 * Multi-part Ancient Hunan Camphor Tree (`湖湘古香樟`)
 */
export function createAncientCamphor(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.62, 3.8, 9), materials.treeTrunk);
  trunk.position.y = 1.85;
  g.add(trunk);

  const crownMat = materials.foliageCanopy.clone();
  crownMat.color.setHex(0x2c5e35);
  const puffs = [
    [0, 5.2, 0, 2.9, 1.8],
    [-1.7, 4.5, 1.0, 2.2, 1.4],
    [1.8, 4.6, -0.9, 2.3, 1.45],
    [-1.0, 4.6, -1.6, 2.0, 1.35],
    [1.1, 4.4, 1.6, 2.1, 1.35],
    [0.1, 6.1, -0.2, 2.0, 1.25],
  ];
  for (const [px, py, pz, rx, ry] of puffs) {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), crownMat);
    c.position.set(px, py, pz);
    c.scale.set(rx, ry, rx * 0.94);
    g.add(c);
  }
  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}

/**
 * Multi-part Lakeside Weeping Willow (`洞庭烟柳`)
 */
export function createLakesideWillow(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 3.6, 8), materials.treeTrunk);
  trunk.position.y = 1.75;
  trunk.rotation.z = 0.16;
  g.add(trunk);

  const willowMat = materials.foliageCanopy.clone();
  willowMat.color.setHex(0x528844);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), willowMat);
  dome.scale.set(1.15, 0.72, 1.15);
  dome.position.set(0.32, 4.2, 0);
  g.add(dome);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1.38 + (i % 2) * 0.42;
    const strand = new THREE.Mesh(new THREE.ConeGeometry(0.26, 2.75, 6), willowMat);
    strand.rotation.x = Math.PI;
    strand.position.set(0.32 + Math.cos(a) * r, 2.90, Math.sin(a) * r);
    g.add(strand);
  }
  g.scale.setScalar(scale);
  enableShadows(g);
  return g;
}
