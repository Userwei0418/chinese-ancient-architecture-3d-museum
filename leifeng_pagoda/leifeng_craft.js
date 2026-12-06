/**
 * Hangzhou Leifeng Pagoda & West Lake Sunset (`浙江杭州 · 雷峰塔与西湖夕照 · 吴越流派`)
 * Museum-Grade Procedural Architectural Craft Primitives (v2 Refined Detail)
 */

function enableShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function emitInstanced(THREE, parent, geo, mat, matrices, { cast = true, receive = true } = {}) {
  if (!matrices || matrices.length === 0) return null;
  const im = new THREE.InstancedMesh(geo, mat, matrices.length);
  for (let i = 0; i < matrices.length; i++) {
    im.setMatrixAt(i, matrices[i]);
  }
  im.instanceMatrix.needsUpdate = true;
  im.computeBoundingSphere();
  im.castShadow = cast;
  im.receiveShadow = receive;
  parent.add(im);
  return im;
}

export function octCorner(radius, idx, sides = 8) {
  const angle = (idx / sides) * Math.PI * 2 + Math.PI / sides;
  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, angle };
}

export function octFaceMid(radius, idx, sides = 8) {
  const a0 = (idx / sides) * Math.PI * 2 + Math.PI / sides;
  const a1 = ((idx + 1) / sides) * Math.PI * 2 + Math.PI / sides;
  const midA = (a0 + a1) * 0.5;
  const apothem = radius * Math.cos(Math.PI / sides);
  return { x: Math.cos(midA) * apothem, z: Math.sin(midA) * apothem, angle: midA, apothem };
}

/**
 * Sculpted Concave Polygonal Wu-Yue Flying-Eave Roof (`深凹曲率翘角重檐屋顶`)
 */
export function createPolygonalConcaveRoof(
  THREE,
  materials,
  {
    sides = 8,
    innerRadius = 7.4,
    outerRadius = 11.4,
    height = 2.65,
    sag = 0.52,
    cornerLift = 0.68,
    roofMat = null,
    ridgeMat = null,
    rafterMat = null,
    bellMat = null,
    tileRibsPerFace = 9,
    addWindBells = true,
    addBeasts = true,
    isPyramidal = false,
  } = {}
) {
  const g = new THREE.Group();
  g.name = `concave_roof_${sides}s`;

  const rMat = roofMat || materials.bronzeRoofTile;
  const rgMat = ridgeMat || materials.castBronze;
  const rfMat = rafterMat || materials.darkTimber;
  const bMat = bellMat || materials.gildedGold;

  const evalRoofPoint = (f, t, u) => {
    const c0 = octCorner(1, f, sides);
    const c1 = octCorner(1, f + 1, sides);
    const topR = isPyramidal ? Math.max(0.18, innerRadius) : innerRadius;
    const rad = topR + (outerRadius - topR) * t;
    const cornerDist = Math.abs(u - 0.5) * 2.0;
    const wingFlare = 1.0 + 0.052 * Math.pow(t, 2.2) * Math.pow(cornerDist, 2.0);
    const dirX = c0.x * (1 - u) + c1.x * u;
    const dirZ = c0.z * (1 - u) + c1.z * u;

    const baseY = height * Math.pow(1 - t, 1.38) - sag * Math.sin(t * Math.PI) * 0.55;
    const liftY = cornerLift * Math.pow(t, 2.4) * Math.pow(cornerDist, 2.6);

    return new THREE.Vector3(dirX * rad * wingFlare, baseY + liftY, dirZ * rad * wingFlare);
  };

  const radSegs = 9;
  const uSegs = 9;
  const verts = [];
  const uvs = [];
  const indices = [];
  let vOff = 0;

  for (let f = 0; f < sides; f++) {
    for (let ir = 0; ir <= radSegs; ir++) {
      const t = ir / radSegs;
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        const p = evalRoofPoint(f, t, u);
        verts.push(p.x, p.y, p.z);
        uvs.push(u * 2.4, (1 - t) * 1.5);
      }
    }
    const stride = uSegs + 1;
    for (let ir = 0; ir < radSegs; ir++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = vOff + ir * stride + iu;
        const b = vOff + (ir + 1) * stride + iu;
        const c = vOff + (ir + 1) * stride + (iu + 1);
        const d = vOff + ir * stride + (iu + 1);
        indices.push(a, d, b, b, d, c);
      }
    }
    vOff += (radSegs + 1) * (uSegs + 1);
  }

  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  roofGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roofGeo.setIndex(indices);
  roofGeo.computeVertexNormals();
  roofGeo.computeBoundingSphere();

  g.add(new THREE.Mesh(roofGeo, rMat));

  const soffitGeo = roofGeo.clone();
  soffitGeo.translate(0, -0.12, 0);
  g.add(new THREE.Mesh(soffitGeo, rfMat));

  // 3D Tubular Tile Ribs (`筒瓦陇`) + Round Eave Tiles (`瓦当`) + Underside Rafters (`檐椽`)
  const ribMats = [];
  const wadangMats = [];
  const rafterMats = [];
  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const dirVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  const ribGeo = new THREE.CylinderGeometry(0.056, 0.064, 1.0, 5);
  const wadangGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.065, 8);
  wadangGeo.rotateX(Math.PI * 0.5);
  const rafterGeo = new THREE.BoxGeometry(0.075, 0.09, 1.0);

  for (let f = 0; f < sides; f++) {
    for (let k = 1; k <= tileRibsPerFace; k++) {
      const u = k / (tileRibsPerFace + 1);
      const p0 = evalRoofPoint(f, 0.05, u);
      const pm = evalRoofPoint(f, 0.52, u);
      const p1 = evalRoofPoint(f, 1.0, u);

      for (const [a, b] of [
        [p0, pm],
        [pm, p1],
      ]) {
        dirVec.subVectors(b, a);
        const len = dirVec.length();
        if (len < 0.05) continue;
        dummy.position.addVectors(a, b).multiplyScalar(0.5);
        dummy.position.y += 0.048;
        quat.setFromUnitVectors(upVec, dirVec.clone().normalize());
        dummy.quaternion.copy(quat);
        dummy.scale.set(1, len, 1);
        dummy.updateMatrix();
        ribMats.push(dummy.matrix.clone());
      }

      const outDir = new THREE.Vector3().subVectors(p1, pm).normalize();
      dummy.position.copy(p1).addScaledVector(outDir, 0.025);
      dummy.position.y += 0.032;
      dummy.lookAt(dummy.position.clone().add(outDir));
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());

      const rStart = evalRoofPoint(f, 0.34, u);
      rStart.y -= 0.17;
      const rEnd = evalRoofPoint(f, 0.99, u);
      rEnd.y -= 0.17;
      const rLen = rStart.distanceTo(rEnd);
      if (rLen > 0.1) {
        dummy.position.addVectors(rStart, rEnd).multiplyScalar(0.5);
        dummy.lookAt(rEnd);
        dummy.scale.set(1, 1, rLen);
        dummy.updateMatrix();
        rafterMats.push(dummy.matrix.clone());
      }
    }
  }

  emitInstanced(THREE, g, ribGeo, rgMat, ribMats, { cast: true, receive: true });
  emitInstanced(THREE, g, wadangGeo, bMat, wadangMats, { cast: false, receive: true });
  emitInstanced(THREE, g, rafterGeo, rfMat, rafterMats, { cast: false, receive: true });

  // Sculpted Sweeping Hip Ridges (`垂脊`), Upturned Wing Tips (`翼角`), 4 Graduated Ridge Beasts (`走兽`) & Wind-Bells (`风铎`)
  const windBells = [];
  const beastGeo = new THREE.ConeGeometry(0.088, 0.25, 5);
  const beastMats = [];

  for (let f = 0; f < sides; f++) {
    const ridgePts = [];
    for (let s = 0; s <= 7; s++) {
      const t = s / 7;
      const p = evalRoofPoint(f, t, 0);
      p.y += 0.10 + (t > 0.84 ? (t - 0.84) * 0.48 : 0);
      ridgePts.push(p);
    }
    const tip = ridgePts[ridgePts.length - 1];
    const prev = ridgePts[ridgePts.length - 2];
    const ext = new THREE.Vector3().subVectors(tip, prev).normalize();
    const curlTip = tip.clone().addScaledVector(ext, 0.36);
    curlTip.y += 0.26;
    ridgePts.push(curlTip);

    const ridgeCurve = new THREE.CatmullRomCurve3(ridgePts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ridgeCurve, 14, 0.12, 6, false), rgMat));

    // Upturned gilded corner scroll finial (`角吻`)
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.165, 0), bMat);
    cap.position.copy(curlTip);
    cap.scale.set(0.85, 1.42, 0.85);
    g.add(cap);

    if (addBeasts) {
      for (const [bIdx, bt] of [0.64, 0.72, 0.80, 0.88].entries()) {
        const bp = ridgeCurve.getPoint(bt);
        dummy.position.set(bp.x, bp.y + 0.15, bp.z);
        dummy.rotation.set(0, f * ((Math.PI * 2) / sides), 0);
        dummy.scale.setScalar(bIdx === 3 ? 1.24 : 0.85 + bIdx * 0.08);
        dummy.updateMatrix();
        beastMats.push(dummy.matrix.clone());
      }
    }

    if (addWindBells) {
      const bellAnchor = new THREE.Group();
      bellAnchor.position.set(tip.x * 0.985, tip.y - 0.12, tip.z * 0.985);

      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 4), bMat);
      cord.position.y = -0.14;
      bellAnchor.add(cord);

      const bellBody = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.25, 6), bMat);
      bellBody.position.y = -0.34;
      bellAnchor.add(bellBody);

      const clapper = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.22), bMat);
      clapper.position.y = -0.54;
      bellAnchor.add(clapper);

      g.add(bellAnchor);
      windBells.push({ node: bellAnchor, phase: f * 0.85 + outerRadius * 0.3 });
    }
  }

  if (beastMats.length) {
    emitInstanced(THREE, g, beastGeo, bMat, beastMats, { cast: true, receive: true });
  }

  return { group: enableShadows(g), windBells };
}

/**
 * Multi-Tier Octagonal/Square `斗栱` Bracket-Set Ring (`坐斗 + 泥道栱 + 华栱出跳 + 昂嘴 + 撩檐枋`)
 */
export function createOctagonalDougongRing(
  THREE,
  materials,
  {
    sides = 8,
    radius = 8.4,
    y = 0,
    setsPerFace = 5,
    scale = 1.0,
    mat = null,
    beamMat = null,
  } = {}
) {
  const g = new THREE.Group();
  const dMat = mat || materials.castBronze;
  const bMat = beamMat || materials.darkBronzeTrim;

  const douMats = [];
  const gongMats = [];
  const armMats = [];
  const angMats = [];
  const dummy = new THREE.Object3D();

  const douGeo = new THREE.BoxGeometry(0.32 * scale, 0.22 * scale, 0.32 * scale);
  const gongGeo = new THREE.BoxGeometry(0.74 * scale, 0.16 * scale, 0.22 * scale);
  const armGeo = new THREE.BoxGeometry(0.18 * scale, 0.24 * scale, 0.92 * scale);
  const angGeo = new THREE.BoxGeometry(0.13 * scale, 0.14 * scale, 1.08 * scale);

  for (let f = 0; f < sides; f++) {
    const c0 = octCorner(radius, f, sides);
    const c1 = octCorner(radius, f + 1, sides);
    const faceMid = octFaceMid(radius, f, sides);
    const faceYaw = -faceMid.angle + Math.PI * 0.5;
    const nx = Math.cos(faceMid.angle);
    const nz = Math.sin(faceMid.angle);

    for (let k = 0; k < setsPerFace; k++) {
      const t = setsPerFace === 1 ? 0.5 : (k + 0.5) / setsPerFace;
      const px = c0.x + (c1.x - c0.x) * t;
      const pz = c0.z + (c1.z - c0.z) * t;

      dummy.position.set(px, y, pz);
      dummy.rotation.set(0, faceYaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      douMats.push(dummy.matrix.clone());

      dummy.position.set(px + nx * 0.12 * scale, y + 0.18 * scale, pz + nz * 0.12 * scale);
      dummy.updateMatrix();
      gongMats.push(dummy.matrix.clone());

      dummy.position.set(px + nx * 0.30 * scale, y + 0.31 * scale, pz + nz * 0.30 * scale);
      dummy.updateMatrix();
      armMats.push(dummy.matrix.clone());

      // Projecting downward-sloped `下昂` cantilever tip
      dummy.position.set(px + nx * 0.44 * scale, y + 0.39 * scale, pz + nz * 0.44 * scale);
      dummy.rotation.set(0.22, faceYaw, 0);
      dummy.updateMatrix();
      angMats.push(dummy.matrix.clone());
    }
  }

  emitInstanced(THREE, g, douGeo, dMat, douMats, { cast: true, receive: true });
  emitInstanced(THREE, g, gongGeo, dMat, gongMats, { cast: true, receive: true });
  emitInstanced(THREE, g, armGeo, bMat, armMats, { cast: true, receive: true });
  emitInstanced(THREE, g, angGeo, dMat, angMats, { cast: false, receive: true });

  const ringBeam = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.44 * scale, 0.13 * scale, 6, sides),
    bMat
  );
  ringBeam.rotation.x = Math.PI * 0.5;
  ringBeam.rotation.z = Math.PI / sides;
  ringBeam.position.y = y + 0.48 * scale;
  g.add(ringBeam);

  return enableShadows(g);
}

/**
 * Carved Stone or Pierced Bronze Balustrade (`须弥石栏 / 回纹铜勾栏`) with Sculpted Panels & Lotus Newels
 */
export function createPolygonalBalustrade(
  THREE,
  materials,
  {
    sides = 8,
    radius = 10.6,
    y = 0,
    height = 1.08,
    mat = null,
    railMat = null,
    finialMat = null,
    openCardinalFaces = false,
    openWidthRatio = 0.34,
    solidPanels = false,
  } = {}
) {
  const g = new THREE.Group();
  const pMat = mat || materials.castBronze;
  const rMat = railMat || materials.darkBronzeTrim;
  const fMat = finialMat || materials.gildedGold;

  const postMats = [];
  const finialMats = [];
  const barMats = [];
  const dummy = new THREE.Object3D();

  const postGeo = new THREE.BoxGeometry(0.20, height, 0.20);
  const finialGeo = new THREE.SphereGeometry(0.125, 8, 6);
  const picketGeo = new THREE.BoxGeometry(0.068, height * 0.62, 0.068);

  for (let f = 0; f < sides; f++) {
    const c0 = octCorner(radius, f, sides);
    const c1 = octCorner(radius, f + 1, sides);
    const dx = c1.x - c0.x;
    const dz = c1.z - c0.z;
    const faceLen = Math.hypot(dx, dz);
    const faceYaw = Math.atan2(dx, dz);

    const isCardinal = openCardinalFaces && sides === 8 && f % 2 === 1;
    const segments = isCardinal
      ? [
          [0.0, 0.5 - openWidthRatio * 0.5],
          [0.5 + openWidthRatio * 0.5, 1.0],
        ]
      : [[0.0, 1.0]];

    for (const [t0, t1] of segments) {
      const segLen = faceLen * (t1 - t0);
      if (segLen < 0.35) continue;
      const sx = c0.x + dx * t0;
      const sz = c0.z + dz * t0;
      const ex = c0.x + dx * t1;
      const ez = c0.z + dz * t1;
      const mx = (sx + ex) * 0.5;
      const mz = (sz + ez) * 0.5;

      // Top `寻杖` handrail + `地栿` curb
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, segLen), rMat);
      topRail.position.set(mx, y + height - 0.08, mz);
      topRail.rotation.y = faceYaw;
      g.add(topRail);

      const botRail = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.16, segLen), pMat);
      botRail.position.set(mx, y + 0.08, mz);
      botRail.rotation.y = faceYaw;
      g.add(botRail);

      if (solidPanels) {
        // Carved stone relief balustrade slab (`海棠池雕花栏板`)
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.09, height * 0.66, segLen - 0.12), pMat);
        panel.position.set(mx, y + height * 0.48, mz);
        panel.rotation.y = faceYaw;
        g.add(panel);
      } else {
        const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, segLen), rMat);
        midRail.position.set(mx, y + height * 0.44, mz);
        midRail.rotation.y = faceYaw;
        g.add(midRail);
        const lowRail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.065, segLen), rMat);
        lowRail.position.set(mx, y + height * 0.68, mz);
        lowRail.rotation.y = faceYaw;
        g.add(lowRail);
      }

      const numPanels = Math.max(2, Math.round(segLen / 1.42));
      for (let i = 0; i <= numPanels; i++) {
        const u = i / numPanels;
        const px = sx + (ex - sx) * u;
        const pz = sz + (ez - sz) * u;
        dummy.position.set(px, y + height * 0.5, pz);
        dummy.rotation.set(0, faceYaw, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        postMats.push(dummy.matrix.clone());

        dummy.position.set(px, y + height + 0.08, pz);
        dummy.scale.set(1, 1.38, 1);
        dummy.updateMatrix();
        finialMats.push(dummy.matrix.clone());

        if (!solidPanels && i < numPanels) {
          for (const sub of [0.28, 0.50, 0.72]) {
            const subU = (i + sub) / numPanels;
            dummy.position.set(sx + (ex - sx) * subU, y + height * 0.46, sz + (ez - sz) * subU);
            dummy.rotation.set(0, faceYaw, 0);
            dummy.scale.setScalar(1);
            dummy.updateMatrix();
            barMats.push(dummy.matrix.clone());
          }
        }
      }
    }
  }

  emitInstanced(THREE, g, postGeo, pMat, postMats, { cast: true, receive: true });
  emitInstanced(THREE, g, finialGeo, fMat, finialMats, { cast: false, receive: true });
  if (barMats.length) emitInstanced(THREE, g, picketGeo, rMat, barMats, { cast: false, receive: true });

  return enableShadows(g);
}

/**
 * Complete Octagonal Bronze Pagoda Story (`雷峰塔单层八面楼阁：平座斗栱 + 回纹铜勾栏 + 雀替明柱 + 雕花铜窗 + 彩画额枋 + 飞檐重顶`)
 */
export function createPagodaStory(
  THREE,
  materials,
  {
    baseY = 24.4,
    storyHeight = 6.2,
    coreRadius = 8.4,
    balconyRadius = 9.9,
    eaveOuterRadius = 12.1,
    eaveHeight = 2.45,
    addRoof = true,
    isTopStory = false,
  } = {}
) {
  const g = new THREE.Group();
  const windBells = [];

  // 1. Projecting Pingzuo Bracket Ring (`平座出跳斗栱`)
  g.add(
    createOctagonalDougongRing(THREE, materials, {
      sides: 8,
      radius: coreRadius + 0.25,
      y: baseY - 0.56,
      setsPerFace: 5,
      scale: 0.94,
      mat: materials.castBronze,
      beamMat: materials.darkBronzeTrim,
    })
  );

  // 2. Octagonal Balcony Floor Deck + Bronze Drip Edge Molding
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(balconyRadius, balconyRadius - 0.18, 0.36, 8),
    materials.darkBronzeTrim
  );
  deck.rotation.y = Math.PI / 8;
  deck.position.y = baseY + 0.14;
  g.add(deck);

  // 3. Pierced Bronze Balustrade (`八面回纹青铜勾栏`)
  g.add(
    createPolygonalBalustrade(THREE, materials, {
      sides: 8,
      radius: balconyRadius - 0.16,
      y: baseY + 0.30,
      height: 1.06,
      mat: materials.castBronze,
      railMat: materials.darkBronzeTrim,
      finialMat: materials.gildedGold,
    })
  );

  // 4. Inner Octagonal Core Wall + Crimson-Bronze Columns + Carved Spandrel Brackets (`雀替`) + Glowing Windows
  const wallH = storyHeight - 1.15;
  const wallCenterY = baseY + 0.30 + wallH * 0.5;
  const coreWall = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius * 0.97, coreRadius * 0.99, wallH, 8),
    materials.castBronze
  );
  coreWall.rotation.y = Math.PI / 8;
  coreWall.position.y = wallCenterY;
  g.add(coreWall);

  const colGeo = new THREE.CylinderGeometry(0.24, 0.27, wallH + 0.25, 10);
  const colBaseGeo = new THREE.CylinderGeometry(0.34, 0.40, 0.30, 10);
  const quetiGeo = new THREE.BoxGeometry(0.86, 0.28, 0.20);
  const colMats = [];
  const colBaseMats = [];
  const quetiMats = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 8; i++) {
    const c0 = octCorner(coreRadius, i, 8);
    const c1 = octCorner(coreRadius, i + 1, 8);
    const mid = octFaceMid(coreRadius, i, 8);
    const faceLen = Math.hypot(c1.x - c0.x, c1.z - c0.z);
    const faceYaw = -mid.angle + Math.PI * 0.5;

    // Corner column & base
    dummy.position.set(c0.x, wallCenterY, c0.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    colMats.push(dummy.matrix.clone());

    dummy.position.set(c0.x, baseY + 0.44, c0.z);
    dummy.updateMatrix();
    colBaseMats.push(dummy.matrix.clone());

    // Two intermediate bay framing columns (`间柱`) + carved `雀替` brackets
    for (const frac of [0.29, 0.71]) {
      const ix = c0.x + (c1.x - c0.x) * frac;
      const iz = c0.z + (c1.z - c0.z) * frac;
      dummy.position.set(ix, wallCenterY, iz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.78, 1.0, 0.78);
      dummy.updateMatrix();
      colMats.push(dummy.matrix.clone());

      dummy.position.set(ix, baseY + 0.42, iz);
      dummy.scale.set(0.78, 0.85, 0.78);
      dummy.updateMatrix();
      colBaseMats.push(dummy.matrix.clone());

      dummy.position.set(ix, baseY + 0.30 + wallH - 0.72, iz);
      dummy.rotation.set(0, faceYaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      quetiMats.push(dummy.matrix.clone());
    }

    // Center bay luminous carved lattice door-window (`雕花铜格扇门窗`) with gilded transom lintel
    const winW = faceLen * 0.37;
    const winH = wallH * 0.66;
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.28, winH + 0.28, 0.24),
      materials.darkBronzeTrim
    );
    winFrame.position.set(
      mid.x + Math.cos(mid.angle) * 0.06,
      baseY + 0.30 + winH * 0.5 + 0.28,
      mid.z + Math.sin(mid.angle) * 0.06
    );
    winFrame.rotation.y = faceYaw;
    g.add(winFrame);

    const winPane = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), materials.latticeWindow);
    winPane.position.set(
      mid.x + Math.cos(mid.angle) * 0.20,
      baseY + 0.30 + winH * 0.5 + 0.28,
      mid.z + Math.sin(mid.angle) * 0.20
    );
    winPane.rotation.y = faceYaw;
    g.add(winPane);

    // Side bay carved bronze lattice windows
    for (const sideSign of [-1, 1]) {
      const tPos = 0.5 + sideSign * 0.35;
      const sx = c0.x + (c1.x - c0.x) * tPos + Math.cos(mid.angle) * 0.09;
      const sz = c0.z + (c1.z - c0.z) * tPos + Math.sin(mid.angle) * 0.09;
      const sideFrame = new THREE.Mesh(
        new THREE.BoxGeometry(faceLen * 0.20, winH * 0.76, 0.18),
        materials.darkBronzeTrim
      );
      sideFrame.position.set(sx, baseY + 0.30 + winH * 0.54 + 0.34, sz);
      sideFrame.rotation.y = faceYaw;
      g.add(sideFrame);

      const sidePane = new THREE.Mesh(
        new THREE.PlaneGeometry(faceLen * 0.17, winH * 0.68),
        materials.latticeWindow
      );
      sidePane.position.set(
        sx + Math.cos(mid.angle) * 0.10,
        baseY + 0.30 + winH * 0.54 + 0.34,
        sz + Math.sin(mid.angle) * 0.10
      );
      sidePane.rotation.y = faceYaw;
      g.add(sidePane);
    }

    // Su-Style Polychrome Painted Architrave (`苏式青绿金线彩画额枋`)
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(faceLen * 0.98, 0.60, 0.30),
      materials.suStyleArchitrave
    );
    lintel.position.set(
      mid.x + Math.cos(mid.angle) * 0.09,
      baseY + 0.30 + wallH - 0.32,
      mid.z + Math.sin(mid.angle) * 0.09
    );
    lintel.rotation.y = faceYaw;
    g.add(lintel);
  }

  emitInstanced(THREE, g, colGeo, materials.crimsonLacquer, colMats, { cast: true, receive: true });
  emitInstanced(THREE, g, colBaseGeo, materials.whiteMarble, colBaseMats, { cast: true, receive: true });
  emitInstanced(THREE, g, quetiGeo, materials.gildedGold, quetiMats, { cast: false, receive: true });

  // 5. Upper Eave Bracket-Set Ring (`檐下斗栱铺作`)
  const eaveY = baseY + storyHeight - 0.85;
  g.add(
    createOctagonalDougongRing(THREE, materials, {
      sides: 8,
      radius: coreRadius + 0.14,
      y: eaveY - 0.12,
      setsPerFace: isTopStory ? 6 : 5,
      scale: isTopStory ? 1.08 : 1.0,
      mat: materials.castBronze,
      beamMat: materials.darkBronzeTrim,
    })
  );

  // 6. Sweeping Concave Bronze Roof Eaves
  if (addRoof) {
    const roofRes = createPolygonalConcaveRoof(THREE, materials, {
      sides: 8,
      innerRadius: isTopStory ? 0.25 : coreRadius * 0.86,
      outerRadius: eaveOuterRadius,
      height: eaveHeight,
      sag: isTopStory ? 1.15 : 0.50,
      cornerLift: isTopStory ? 0.98 : 0.66,
      roofMat: materials.bronzeRoofTile,
      ridgeMat: materials.castBronze,
      rafterMat: materials.darkBronzeTrim,
      bellMat: materials.gildedGold,
      tileRibsPerFace: isTopStory ? 12 : 10,
      addWindBells: true,
      addBeasts: true,
      isPyramidal: isTopStory,
    });
    roofRes.group.position.y = eaveY + 0.28;
    g.add(roofRes.group);
    windBells.push(...roofRes.windBells);
  }

  return { group: enableShadows(g), windBells };
}

/**
 * Precision `LatheGeometry` Gilded Nine-Ring Phase-Wheel Spire (`鎏金九重相轮塔刹与八道金链`)
 */
export function createGildedSpire(THREE, materials, { baseY = 54.4, roofCornerY = 50.4, roofCornerR = 10.6 } = {}) {
  const g = new THREE.Group();
  g.name = 'leifeng_gilded_spire';

  const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.88, 0.72, 8), materials.castBronze);
  ped1.rotation.y = Math.PI / 8;
  ped1.position.y = baseY + 0.22;
  g.add(ped1);

  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.38, 0.56, 8), materials.gildedGold);
  ped2.rotation.y = Math.PI / 8;
  ped2.position.y = baseY + 0.84;
  g.add(ped2);

  const pts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(1.22, 0.05),
    new THREE.Vector2(1.16, 0.48),
    new THREE.Vector2(0.76, 0.92),
    new THREE.Vector2(0.98, 1.18),
    new THREE.Vector2(0.56, 1.48),
  ];

  for (let i = 0; i < 9; i++) {
    const y0 = 1.62 + i * 0.40;
    const outerR = 0.78 - i * 0.044;
    const innerR = 0.36 - i * 0.018;
    pts.push(new THREE.Vector2(innerR, y0));
    pts.push(new THREE.Vector2(outerR, y0 + 0.09));
    pts.push(new THREE.Vector2(outerR * 0.96, y0 + 0.21));
    pts.push(new THREE.Vector2(innerR, y0 + 0.28));
  }

  pts.push(
    new THREE.Vector2(0.26, 5.38),
    new THREE.Vector2(0.95, 5.54),
    new THREE.Vector2(0.80, 5.74),
    new THREE.Vector2(0.24, 5.92),
    new THREE.Vector2(0.48, 6.22),
    new THREE.Vector2(0.22, 6.56),
    new THREE.Vector2(0.44, 6.86),
    new THREE.Vector2(0.28, 7.22),
    new THREE.Vector2(0.02, 7.66)
  );

  const spireGeo = new THREE.LatheGeometry(pts, 24);
  spireGeo.computeVertexNormals();
  const spireMesh = new THREE.Mesh(spireGeo, materials.gildedGold);
  spireMesh.position.y = baseY + 1.05;
  g.add(spireMesh);

  const chainTopY = baseY + 6.45;
  for (let i = 0; i < 8; i++) {
    const cTop = octCorner(0.78, i, 8);
    const cBot = octCorner(roofCornerR * 0.86, i, 8);
    const midX = (cTop.x + cBot.x) * 0.5;
    const midZ = (cTop.z + cBot.z) * 0.5;
    const midY = (chainTopY + roofCornerY) * 0.5 - 0.85;

    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cTop.x, chainTopY, cTop.z),
      new THREE.Vector3(midX, midY, midZ),
      new THREE.Vector3(cBot.x, roofCornerY + 0.45, cBot.z),
    ]);
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 14, 0.044, 5, false), materials.gildedGold)
    );
  }

  return enableShadows(g);
}

/**
 * Sculpted Kangxi Imperial Tortoise Stele (`康熙御笔赑屃驮碑 · 雷峰夕照`)
 * Multi-part carved stone tortoise (carapace, 4 clawed legs, arched dragon-turtle head & neck, tail),
 * inscribed white-marble stele body (front + back calligraphy), and carved twin-dragon `螭首` arch crown!
 */
export function createImperialTortoiseStele(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'kangxi_tortoise_stele';

  // 1. Carved Stone Base Plinth (`须弥海墁石座`)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 2.35), materials.bluestone);
  plinth.position.y = 0.12;
  g.add(plinth);

  // 2. Sculpted Stone Tortoise (`赑屃龟趺`)
  const shellGeo = new THREE.SphereGeometry(0.74, 14, 10);
  shellGeo.scale(1.0, 0.54, 1.32);
  const shell = new THREE.Mesh(shellGeo, materials.whiteMarble);
  shell.position.set(0, 0.58, 0.06);
  g.add(shell);

  // Carved rim skirt around carapace (`龟甲裙边`)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.16, 10), materials.bluestone);
  skirt.scale.set(1.0, 1.0, 1.28);
  skirt.position.set(0, 0.42, 0.06);
  g.add(skirt);

  // Four stout clawed tortoise feet (`四足踏座`)
  for (const [fx, fz] of [
    [-0.54, -0.58],
    [0.54, -0.58],
    [-0.52, 0.62],
    [0.52, 0.62],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.36, 8), materials.whiteMarble);
    leg.position.set(fx, 0.34, fz);
    g.add(leg);
  }

  // Arched dragon-turtle neck & sculpted head facing north (-Z)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.54, -0.68),
    new THREE.Vector3(0, 0.66, -1.04),
    new THREE.Vector3(0, 0.80, -1.26),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 8, 0.19, 8, false), materials.whiteMarble));

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.42), materials.whiteMarble);
  snout.position.set(0, 0.82, -1.36);
  g.add(snout);

  // Stele socket saddle on tortoise back (`碑榫座`)
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 0.52), materials.whiteMarble);
  saddle.position.set(0, 0.94, 0.02);
  g.add(saddle);

  // 3. Tall White-Marble Stele Body with Front & Back Kangxi `雷峰夕照` Inscribed Faces
  const steleBody = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.45, 0.30), materials.whiteMarble);
  steleBody.position.set(0, 2.26, 0.02);
  g.add(steleBody);

  // Front (-Z) and Back (+Z) calligraphic faces offset cleanly by ±0.162m (zero Z-fighting!)
  const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.24), materials.plaqueStele);
  faceFront.position.set(0, 2.26, 0.02 - 0.162);
  faceFront.rotation.y = Math.PI;
  g.add(faceFront);

  const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.24), materials.plaqueStele);
  faceBack.position.set(0, 2.26, 0.02 + 0.162);
  g.add(faceBack);

  // 4. Sculpted Twin-Dragon Crown (`螭首碑额`)
  const crownArch = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.38, 16), materials.whiteMarble);
  crownArch.rotation.x = Math.PI * 0.5;
  crownArch.scale.set(1.0, 1.0, 0.72);
  crownArch.position.set(0, 3.52, 0.02);
  g.add(crownArch);

  const crownBead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), materials.gildedGold);
  crownBead.position.set(0, 3.98, 0.02);
  g.add(crownBead);

  return enableShadows(g);
}

/**
 * Authentic 4-Pillar 3-Bay 3-Roof Jiangnan Memorial Archway (`夕照胜境 · 四柱三间三楼重檐牌坊`)
 * Replaces plain boxes + cones with carved drum braces, double lintels, `斗栱` rows & concave curved `歇山` roofs!
 */
export function createJiangnanPaifang(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'xizhao_jiangnan_paifang';

  // Helper: true concave curved Jiangnan rectangular hip-and-gable archway roof (`歇山翘角牌楼顶`)
  const buildPaifangRoof = (spanW, depthD, heightH) => {
    const rg = new THREE.Group();
    const uSegs = 10;
    const vSegs = 6;
    const verts = [];
    const uvs = [];
    const indices = [];

    // Two sloped roof faces (front & back) with concave curve & upturned gable ends
    let vOff = 0;
    for (const side of [-1, 1]) {
      for (let iv = 0; iv <= vSegs; iv++) {
        const t = iv / vSegs; // 0 = ridge, 1 = eave
        for (let iu = 0; iu <= uSegs; iu++) {
          const u = iu / uSegs; // 0..1 along width
          const xNorm = (u - 0.5) * 2.0; // -1..1
          const wingFlare = 1.0 + 0.10 * Math.pow(t, 1.8) * Math.pow(Math.abs(xNorm), 2.0);
          const x = xNorm * (spanW * 0.5) * wingFlare;
          const z = side * t * (depthD * 0.5) * (1.0 + 0.06 * Math.pow(Math.abs(xNorm), 2.0));
          const y =
            heightH * Math.pow(1 - t, 1.42) -
            0.22 * Math.sin(t * Math.PI) +
            0.34 * Math.pow(t, 2.2) * Math.pow(Math.abs(xNorm), 2.4);
          verts.push(x, y, z);
          uvs.push(u * 3.0, (1 - t) * 1.4);
        }
      }
      const stride = uSegs + 1;
      for (let iv = 0; iv < vSegs; iv++) {
        for (let iu = 0; iu < uSegs; iu++) {
          const a = vOff + iv * stride + iu;
          const b = vOff + (iv + 1) * stride + iu;
          const c = vOff + (iv + 1) * stride + (iu + 1);
          const d = vOff + iv * stride + (iu + 1);
          if (side > 0) indices.push(a, b, d, b, c, d);
          else indices.push(a, d, b, b, d, c);
        }
      }
      vOff += (vSegs + 1) * (uSegs + 1);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    rg.add(new THREE.Mesh(geo, materials.jiangnanTile));
    const soffit = geo.clone();
    soffit.translate(0, -0.08, 0);
    rg.add(new THREE.Mesh(soffit, materials.darkTimber));

    // Main sculpted ridge beam (`正脊`) + two upturned gilded `鸱吻` ridge finials
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(spanW * 0.94, 0.22, 0.20), materials.bluestoneDark);
    ridge.position.y = heightH + 0.08;
    rg.add(ridge);

    for (const s of [-1, 1]) {
      const chiwen = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.44, 5), materials.gildedGold);
      chiwen.position.set(s * (spanW * 0.46), heightH + 0.30, 0);
      chiwen.rotation.z = -s * 0.24;
      rg.add(chiwen);
    }

    // Miniature `斗栱` bracket bar underneath roof
    const bracketCount = Math.max(4, Math.round(spanW / 0.72));
    for (let i = 0; i < bracketCount; i++) {
      const bx = -spanW * 0.38 + (i / (bracketCount - 1)) * (spanW * 0.76);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.68), materials.castBronze);
      bk.position.set(bx, -0.14, 0);
      rg.add(bk);
    }

    return rg;
  };

  // Raised continuous bluestone threshold plinth
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.36, 2.6), materials.bluestone);
  baseSlab.position.y = 0.18;
  g.add(baseSlab);

  // 4 Carved Stone Piers (`四柱`) with Sumeru Plinths, Drum Braces (`抱鼓石`) & Stone Lion Cubs
  const pXs = [-5.4, -2.35, 2.35, 5.4];
  const pHs = [5.15, 6.65, 6.65, 5.15];
  for (let i = 0; i < 4; i++) {
    const px = pXs[i];
    const ph = pHs[i];

    const colPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.52, 0.84), materials.bluestone);
    colPlinth.position.set(px, 0.56, 0);
    g.add(colPlinth);

    const col = new THREE.Mesh(new THREE.BoxGeometry(0.48, ph, 0.48), materials.whiteMarble);
    col.position.set(px, 0.36 + ph * 0.5, 0);
    g.add(col);

    // Sculpted front/back `夹杆抱鼓石` + curled drum medallions
    for (const s of [-1, 1]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.25, 0.92), materials.whiteMarble);
      brace.position.set(px, 0.96, s * 0.58);
      g.add(brace);

      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.38, 12), materials.whiteMarble);
      drum.rotation.z = Math.PI * 0.5;
      drum.position.set(px, 1.38, s * 0.88);
      g.add(drum);
    }
  }

  // Center Bay Double Lintels + Su-Style Painted Panel + `夕照胜境` Calligraphic Plaque + Concave Roof
  const mainLowerBeam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.42, 0.44), materials.whiteMarble);
  mainLowerBeam.position.set(0, 5.15, 0);
  g.add(mainLowerBeam);

  const mainPaintedBand = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.68, 0.38), materials.suStyleArchitrave);
  mainPaintedBand.position.set(0, 5.72, 0);
  g.add(mainPaintedBand);

  const mainUpperBeam = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.38, 0.48), materials.whiteMarble);
  mainUpperBeam.position.set(0, 6.26, 0);
  g.add(mainUpperBeam);

  const mainRoof = buildPaifangRoof(6.1, 2.5, 1.55);
  mainRoof.position.set(0, 6.72, 0);
  g.add(mainRoof);

  // North & South Calligraphic Plaques (`夕照胜境`)
  for (const s of [-1, 1]) {
    const plq = createCalligraphyPlaque(THREE, materials, materials.plaqueGate, {
      width: 2.35,
      height: 0.86,
    });
    plq.position.set(0, 5.72, s * 0.28);
    if (s < 0) plq.rotation.y = Math.PI;
    g.add(plq);
  }

  // Left & Right Side Bays: Double Lintels + Carved `雀替` + Concave Side Roofs
  for (const s of [-1, 1]) {
    const cx = s * 3.88;
    const sLow = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.34, 0.38), materials.whiteMarble);
    sLow.position.set(cx, 4.05, 0);
    g.add(sLow);

    const sBand = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.50, 0.32), materials.suStyleArchitrave);
    sBand.position.set(cx, 4.48, 0);
    g.add(sBand);

    const sTop = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.32, 0.42), materials.whiteMarble);
    sTop.position.set(cx, 4.92, 0);
    g.add(sTop);

    const sideRoof = buildPaifangRoof(3.8, 2.05, 1.15);
    sideRoof.position.set(cx, 5.30, 0);
    g.add(sideRoof);
  }

  return enableShadows(g);
}

/**
 * Graceful Single-Span Jiangnan Stone Arch Bridge (`西湖映波单孔青石拱桥`)
 * Spans along local Z from `-length/2` to `+length/2` with real semicircular stone arch,
 * radial voussoir ring, stepped stone deck, and carved marble side parapets + lotus newels!
 */
export function createStoneArchBridge(
  THREE,
  materials,
  { length = 11.6, width = 3.2, archRise = 2.05, deckBaseY = 1.05 } = {}
) {
  const g = new THREE.Group();
  g.name = 'westlake_stone_arch_bridge';

  const halfL = length * 0.5;
  const archR = length * 0.29;
  const deckYAt = (z) => {
    const u = Math.min(1, Math.abs(z) / halfL);
    return deckBaseY + Math.cos(u * Math.PI * 0.5) * archRise;
  };

  // 1. Extruded Stone Spandrel Side Walls with True Semicircular Water Arch Cutout
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-halfL, -2.2);
  sideShape.lineTo(-archR, -2.2);
  sideShape.lineTo(-archR, 0.15);
  sideShape.absarc(0, 0.15, archR, Math.PI, 0, true);
  sideShape.lineTo(archR, -2.2);
  sideShape.lineTo(halfL, -2.2);
  const segs = 20;
  for (let i = 0; i <= segs; i++) {
    const z = halfL - (i / segs) * length;
    sideShape.lineTo(z, deckYAt(z));
  }
  sideShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: width,
    bevelEnabled: false,
  });
  // Extrude is in XY with depth along Z -> rotate Y so profile X maps to Z and depth maps to X!
  bodyGeo.rotateY(-Math.PI * 0.5);
  bodyGeo.translate(width * 0.5, 0, 0);
  g.add(new THREE.Mesh(bodyGeo, materials.bluestone));

  // 2. Sculpted White-Marble Arch Voussoir Trim Ring (`拱券石边饰`) on Both Sides
  const voussoirGeo = new THREE.TorusGeometry(archR + 0.08, 0.14, 6, 20, Math.PI);
  voussoirGeo.rotateY(Math.PI * 0.5);
  for (const s of [-1, 1]) {
    const vRing = new THREE.Mesh(voussoirGeo, materials.whiteMarble);
    vRing.position.set(s * (width * 0.5 + 0.03), 0.15, 0);
    g.add(vRing);
  }

  // 3. Stepped Bluestone Bridge Treads + Carved Marble Curved Parapets & Lotus Newels (`石栏望柱`)
  const stepCount = 24;
  const stepD = length / stepCount;
  for (let i = 0; i < stepCount; i++) {
    const z = -halfL + (i + 0.5) * stepD;
    const sy = deckYAt(z);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(width - 0.42, 0.18, stepD + 0.06), materials.bluestoneDark);
    tread.position.set(0, sy + 0.06, z);
    g.add(tread);
  }

  const postCount = 9;
  for (const side of [-1, 1]) {
    const px = side * (width * 0.5 - 0.14);
    const railPts = [];
    for (let i = 0; i < postCount; i++) {
      const z = -halfL + (i / (postCount - 1)) * length;
      const py = deckYAt(z);
      railPts.push(new THREE.Vector3(px, py + 0.86, z));

      // Vertical carved marble newel post + lotus bud
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.96, 0.22), materials.whiteMarble);
      post.position.set(px, py + 0.48, z);
      g.add(post);

      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), materials.whiteMarble);
      bud.scale.set(1, 1.32, 1);
      bud.position.set(px, py + 1.04, z);
      g.add(bud);

      // Solid carved balustrade stone slab between posts
      if (i < postCount - 1) {
        const zNext = -halfL + ((i + 1) / (postCount - 1)) * length;
        const pyNext = deckYAt(zNext);
        const segLen = Math.hypot(zNext - z, pyNext - py);
        const pitch = Math.atan2(pyNext - py, zNext - z);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, segLen), materials.whiteMarble);
        slab.position.set(px, (py + pyNext) * 0.5 + 0.44, (z + zNext) * 0.5);
        slab.rotation.x = -pitch;
        g.add(slab);
      }
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 22, 0.09, 6, false), materials.whiteMarble));
  }

  return enableShadows(g);
}

/**
 * Carved Jiangnan Hexagonal Stone Pathway Lantern (`江南六角石灯笼`)
 */
export function createStoneGardenLantern(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.28, 6), materials.bluestone);
  base.position.y = 0.14;
  g.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.05, 6), materials.whiteMarble);
  shaft.position.y = 0.80;
  g.add(shaft);

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.24, 0.22, 6), materials.whiteMarble);
  tray.position.y = 1.42;
  g.add(tray);

  const fireBox = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.46, 6), materials.lanternGlow);
  fireBox.position.y = 1.76;
  g.add(fireBox);

  // 6 tiny stone corner ribs around firebox
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), materials.whiteMarble);
    rib.position.set(Math.cos(a) * 0.27, 1.76, Math.sin(a) * 0.27);
    g.add(rib);
  }

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.44, 6), materials.bluestone);
  cap.position.y = 2.20;
  g.add(cap);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), materials.whiteMarble);
  pearl.position.y = 2.48;
  g.add(pearl);

  g.scale.setScalar(scale);
  return enableShadows(g);
}

/**
 * Continuous Painterly Distant West Lake Rolling Mountain Ring (`西湖群山层峦叠嶂`)
 * Smooth multi-octave undulating horizon ridges with soft atmospheric vertex colors (ZERO sharp pyramids!)
 * Plus delicate distant Baochu Pagoda (`宝石山保俶塔`) silhouette across northern West Lake!
 */
export function createOrganicWestLakeHorizon(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'westlake_organic_horizon';

  // Two concentric atmospheric mountain ridge rings (mid-distant & far-distant)
  const ringConfigs = [
    { innerR: 185, outerR: 255, baseH: 22, amp: 16, seed: 1.3, lowCol: 0x62737c, highCol: 0x3b4d5a },
    { innerR: 245, outerR: 350, baseH: 34, amp: 24, seed: 4.7, lowCol: 0x77828d, highCol: 0x4b5c6d },
  ];

  const colLow = new THREE.Color();
  const colHigh = new THREE.Color();
  const cTmp = new THREE.Color();

  for (const cfg of ringConfigs) {
    const angSegs = 128;
    const radSegs = 6;
    const verts = [];
    const colors = [];
    const indices = [];
    colLow.setHex(cfg.lowCol);
    colHigh.setHex(cfg.highCol);

    for (let ir = 0; ir <= radSegs; ir++) {
      const rt = ir / radSegs;
      const rad = cfg.innerR + (cfg.outerR - cfg.innerR) * rt;
      // Bell-curve ridge profile peaking in middle of ring, dipping cleanly below water at edges
      const ridgeEnv = Math.sin(rt * Math.PI);

      for (let ia = 0; ia <= angSegs; ia++) {
        const a = (ia / angSegs) * Math.PI * 2;
        const wave =
          0.52 +
          0.26 * Math.sin(a * 3 + cfg.seed) +
          0.16 * Math.sin(a * 7 - cfg.seed * 1.4) +
          0.11 * Math.cos(a * 11 + cfg.seed * 2.1) +
          0.06 * Math.sin(a * 19 + cfg.seed * 0.7);
        // Gentle dip on far northeast (downtown Hangzhou lakeside opening) & higher hills south/west
        const azMod = 0.72 + 0.42 * Math.sin(a * 1.0 - 0.6);
        const h = -2.2 + ridgeEnv * (cfg.baseH + cfg.amp * wave) * azMod;

        verts.push(Math.cos(a) * rad, h, Math.sin(a) * rad);
        const ct = Math.max(0, Math.min(1, h / (cfg.baseH + cfg.amp)));
        cTmp.copy(colLow).lerp(colHigh, ct);
        colors.push(cTmp.r, cTmp.g, cTmp.b);
      }
    }

    const stride = angSegs + 1;
    for (let ir = 0; ir < radSegs; ir++) {
      for (let ia = 0; ia < angSegs; ia++) {
        const a = ir * stride + ia;
        const b = (ir + 1) * stride + ia;
        const c = (ir + 1) * stride + (ia + 1);
        const d = ir * stride + (ia + 1);
        indices.push(a, d, b, b, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    const mesh = new THREE.Mesh(geo, materials.distantMountain);
    mesh.receiveShadow = false;
    mesh.castShadow = false;
    g.add(mesh);
  }

  // Delicate Distant Baochu Pagoda (`北岸宝石山保俶塔远影`, slender needle-like silhouette across the lake!)
  const baochu = new THREE.Group();
  const baAng = -Math.PI * 0.56;
  baochu.position.set(Math.cos(baAng) * 212, 26.5, Math.sin(baAng) * 212);
  const bShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 11.5, 8), materials.bluestoneDark);
  bShaft.position.y = 5.75;
  baochu.add(bShaft);
  const bSpire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 4.8, 8), materials.castBronze);
  bSpire.position.y = 13.8;
  baochu.add(bSpire);
  g.add(baochu);

  return g;
}

/**
 * Carved Stone Staircase with Sloped `垂带石` Cheeks, Lotus Newels & Optional Central Carved Ramp (`丹陛石`)
 */
export function createStoneStaircase(
  THREE,
  materials,
  {
    width = 4.6,
    run = 5.4,
    rise = 2.8,
    steps = 12,
    stepMat = null,
    cheekMat = null,
    addDanbi = false,
  } = {}
) {
  const g = new THREE.Group();
  const sMat = stepMat || materials.bluestone;
  const cMat = cheekMat || materials.whiteMarble;

  const stepH = rise / steps;
  const stepD = run / steps;

  for (let i = 0; i < steps; i++) {
    const h = rise - i * stepH;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, h, stepD + 0.04), sMat);
    mesh.position.set(0, h * 0.5, i * stepD + stepD * 0.5);
    g.add(mesh);
  }

  const diagLen = Math.hypot(run, rise);
  const slopeAng = Math.atan2(rise, run);

  // Optional central carved cloud-dragon ramp (`丹陛御路石`)
  if (addDanbi) {
    const danbi = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, 0.24, diagLen + 0.1), cMat);
    danbi.position.set(0, rise * 0.5 + 0.14, run * 0.5);
    danbi.rotation.x = slopeAng;
    g.add(danbi);
  }

  for (const side of [-1, 1]) {
    const x = side * (width * 0.5 + 0.24);
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.96, diagLen + 0.4), cMat);
    cheek.position.set(x, rise * 0.5 + 0.36, run * 0.5);
    cheek.rotation.x = slopeAng;
    g.add(cheek);

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.44, 12), cMat);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(x, 0.44, run + 0.16);
    g.add(drum);

    const topPost = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.25, 0.38), cMat);
    topPost.position.set(x, rise + 0.62, 0.05);
    g.add(topPost);

    const topPearl = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), cMat);
    topPearl.scale.set(1, 1.28, 1);
    topPearl.position.set(x, rise + 1.38, 0.05);
    g.add(topPearl);
  }

  return enableShadows(g);
}

/**
 * Framed Calligraphic Gold-on-Black Plaque (`黑漆贴金御题匾额`)
 */
export function createCalligraphyPlaque(THREE, materials, plaqueMat, { width = 3.2, height = 1.15 } = {}) {
  const g = new THREE.Group();
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, height + 0.18, 0.14), materials.gildedGold);
  g.add(backing);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), plaqueMat);
  face.position.z = 0.078;
  g.add(face);
  return enableShadows(g);
}

/**
 * Hanging Red Silk Palace Lantern (`六角朱红宫灯`)
 */
export function createHangingLantern(THREE, materials, { scale = 1.0 } = {}) {
  const pivot = new THREE.Group();

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 5), materials.darkBronzeTrim);
  cord.position.y = -0.21;
  pivot.add(cord);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 6), materials.darkBronzeTrim);
  cap.position.y = -0.46;
  pivot.add(cap);

  const globe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.52, 6), materials.lanternGlow);
  globe.position.y = -0.78;
  pivot.add(globe);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.12, 6), materials.gildedGold);
  base.position.y = -1.08;
  pivot.add(base);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 5), materials.crimsonLacquer);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -1.30;
  pivot.add(tassel);

  pivot.scale.setScalar(scale);
  return pivot;
}

/**
 * Ceremonial Cast-Bronze Tripod Incense Censer (`青铜双耳三足宝鼎香炉`)
 */
export function createBronzeCenser(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.42, 8), materials.whiteMarble);
  plinth.position.y = 0.21;
  g.add(plinth);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.82, 8), materials.castBronze);
    leg.position.set(Math.cos(a) * 0.52, 0.78, Math.sin(a) * 0.52);
    leg.rotation.z = -Math.cos(a) * 0.14;
    leg.rotation.x = Math.sin(a) * 0.14;
    g.add(leg);
  }

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12), materials.castBronze);
  belly.scale.set(1.0, 0.72, 1.0);
  belly.position.y = 1.48;
  g.add(belly);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 8, 18), materials.gildedGold);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 1.88;
  g.add(rim);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 12, Math.PI), materials.castBronze);
    ear.position.set(s * 0.74, 2.02, 0);
    g.add(ear);
  }

  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.64, 8), materials.verdigrisBronze);
  lid.position.y = 2.24;
  g.add(lid);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), materials.gildedGold);
  knob.position.y = 2.64;
  g.add(knob);

  g.scale.setScalar(scale);
  return enableShadows(g);
}

/**
 * Sculpted Taihu Limestone Garden Rockery Cluster (`西湖太湖石叠石景群`)
 */
export function createTaihuRockCluster(THREE, materials, { scale = 1.0, seed = 0 } = {}) {
  const g = new THREE.Group();
  const count = 4;
  for (let i = 0; i < count; i++) {
    const geo = new THREE.DodecahedronGeometry(0.95 - i * 0.14, 1);
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const vx = pos.getX(v);
      const vy = pos.getY(v);
      const vz = pos.getZ(v);
      const n =
        1.0 +
        0.24 * Math.sin(vx * 3.1 + seed + i) * Math.cos(vy * 2.7 + i) +
        0.14 * Math.sin(vz * 4.2 + seed * 2);
      pos.setXYZ(v, vx * n * (i === 0 ? 0.82 : 1.15), vy * n * (i === 0 ? 1.55 : 0.85), vz * n);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, materials.taihuRock);
    const a = (i / count) * Math.PI * 2 + seed;
    const dist = i === 0 ? 0 : 0.85 + (i % 2) * 0.4;
    m.position.set(Math.cos(a) * dist, i === 0 ? 1.15 : 0.45 + (i % 2) * 0.2, Math.sin(a) * dist);
    m.rotation.set(i * 0.4, a, i * 0.25);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return enableShadows(g);
}

/**
 * Authentic West Lake Wooden Painted Pleasure Boat (`西湖古风木质画舫游船`)
 */
export function createWestLakeBoat(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  g.name = 'west_lake_pleasure_boat';

  const hullPts = [
    new THREE.Vector2(0.0, -3.9),
    new THREE.Vector2(0.75, -2.9),
    new THREE.Vector2(1.22, -1.4),
    new THREE.Vector2(1.28, 0.0),
    new THREE.Vector2(1.18, 1.5),
    new THREE.Vector2(0.72, 2.9),
    new THREE.Vector2(0.0, 3.8),
  ];
  const hullShape = new THREE.Shape();
  hullShape.moveTo(hullPts[0].x, hullPts[0].y);
  for (let i = 1; i < hullPts.length; i++) hullShape.lineTo(hullPts[i].x, hullPts[i].y);
  for (let i = hullPts.length - 2; i >= 0; i--) hullShape.lineTo(-hullPts[i].x, hullPts[i].y);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.10,
    bevelSegments: 2,
  });
  hullGeo.rotateX(Math.PI * 0.5);
  hullGeo.translate(0, 0.48, 0);
  g.add(new THREE.Mesh(hullGeo, materials.boatWood));

  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 5.2), materials.crimsonLacquer);
    rail.position.set(s * 1.18, 0.68, 0);
    g.add(rail);
  }

  for (const [cx, cz] of [
    [-0.95, -1.35],
    [0.95, -1.35],
    [-0.95, 1.25],
    [0.95, 1.25],
    [-0.95, 0.0],
    [0.95, 0.0],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 1.55, 8), materials.crimsonLacquer);
    col.position.set(cx, 1.32, cz);
    g.add(col);
  }

  const cabinCore = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.12, 2.42), materials.latticeWindow);
  cabinCore.position.set(0, 1.28, -0.05);
  g.add(cabinCore);

  const roofCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.32, 2.02, 0),
    new THREE.Vector3(-0.72, 2.48, 0),
    new THREE.Vector3(0.0, 2.66, 0),
    new THREE.Vector3(0.72, 2.48, 0),
    new THREE.Vector3(1.32, 2.02, 0),
  ]);
  const canopyShape = new THREE.Shape();
  const rPts = roofCurve.getPoints(12);
  canopyShape.moveTo(rPts[0].x, rPts[0].y);
  for (let i = 1; i < rPts.length; i++) canopyShape.lineTo(rPts[i].x, rPts[i].y);
  for (let i = rPts.length - 1; i >= 0; i--) canopyShape.lineTo(rPts[i].x, rPts[i].y - 0.14);
  canopyShape.closePath();

  const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
    depth: 3.4,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  canopyGeo.translate(0, 0, -1.75);
  g.add(new THREE.Mesh(canopyGeo, materials.jiangnanTile));

  const lantern = createHangingLantern(THREE, materials, { scale: 0.62 });
  lantern.position.set(0, 2.15, -2.25);
  g.add(lantern);

  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 2.8, 6), materials.darkTimber);
  oar.position.set(0.32, 0.65, 3.35);
  oar.rotation.x = 1.15;
  oar.rotation.z = -0.22;
  g.add(oar);

  g.scale.setScalar(scale);
  return enableShadows(g);
}
