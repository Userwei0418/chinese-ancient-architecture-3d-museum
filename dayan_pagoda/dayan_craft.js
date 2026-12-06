/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺`)
 * Authentic High-Tang Architectural & Structural Craft Library
 *
 * Signature Craftsmanship:
 *   1. True Battered Square Brick Pagoda Stories (`棱台收分纯砖仿木楼阁`) with inclined pilasters (`隐出倚柱`),
 *      raised architraves (`阑额`), batched `InstancedMesh` brick `斗栱`, deep barrel-vaulted arched doorways (`券门`),
 *      carved bluestone Buddha-sermon lintels (`线刻说法图门楣`), dual-course 45° sawtooth dentil bricks (`菱角牙子`),
 *      6-course corbelled brick eaves (`叠涩出檐`), 3D tile-rib rain skirts & corner bronze wind-bells (`铜风铎`).
 *   2. 7th-Story Four-Slope Pyramid Roof (`四坡攒尖顶`) crowned by tiered brick `须弥座`, bronze `仰莲覆盆`,
 *      five `相轮` rings & gilded-bronze `宝瓶塔刹` reaching `64.52 m`.
 *   3. Authentic High-Tang Monastery Halls (`盛唐庑殿顶大雄宝殿 / 大遍觉堂 / 钟鼓楼`) with deep eaves,
 *      bold crimson columns, `五铺作斗栱`, white lime walls, `直棂窗`, 3D tile ribs & crescent `盛唐鸱尾` finials.
 */

export function enableShadows(root, { cast = true, receive = true } = {}) {
  root.traverse((obj) => {
    if (obj.isMesh || obj.isInstancedMesh) {
      obj.castShadow = cast;
      obj.receiveShadow = receive;
    }
  });
  return root;
}

/**
 * Creates a custom UV-mapped battered square frustum (prism tapering cleanly from `wBot` to `wTop`)
 * so Tang brick courses remain crisp and horizontal with zero UV skew.
 */
export function createBatteredSquareFrustumGeometry(THREE, wBot, wTop, height, uvScale = 0.22) {
  const hb = wBot * 0.5;
  const ht = wTop * 0.5;
  const positions = [];
  const uvs = [];
  const indices = [];

  const faces = [
    // South (+Z)
    [
      [-hb, 0, hb],
      [hb, 0, hb],
      [ht, height, ht],
      [-ht, height, ht],
    ],
    // East (+X)
    [
      [hb, 0, hb],
      [hb, 0, -hb],
      [ht, height, -ht],
      [ht, height, ht],
    ],
    // North (-Z)
    [
      [hb, 0, -hb],
      [-hb, 0, -hb],
      [-ht, height, -ht],
      [ht, height, -ht],
    ],
    // West (-X)
    [
      [-hb, 0, -hb],
      [-hb, 0, hb],
      [-ht, height, ht],
      [-ht, height, -ht],
    ],
    // Top cap (+Y)
    [
      [-ht, height, ht],
      [ht, height, ht],
      [ht, height, -ht],
      [-ht, height, -ht],
    ],
  ];

  const vRepeats = Math.max(1, height * uvScale);
  const uBotRepeats = Math.max(1, wBot * uvScale);
  const uTopRepeats = Math.max(1, wTop * uvScale);

  faces.forEach((quad, fIdx) => {
    const base = positions.length / 3;
    for (let i = 0; i < 4; i++) {
      positions.push(quad[i][0], quad[i][1], quad[i][2]);
    }
    if (fIdx < 4) {
      const du = (uBotRepeats - uTopRepeats) * 0.5;
      uvs.push(
        0, 0,
        uBotRepeats, 0,
        uBotRepeats - du, vRepeats,
        du, vRepeats
      );
    } else {
      uvs.push(0, 0, uTopRepeats, 0, uTopRepeats, uTopRepeats, 0, uTopRepeats);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpted High-Tang Owl-Tail Roof Finial (`盛唐鸱尾`)
 * Iconic sweeping inward-curved crescent silhouette crowning Tang imperial halls.
 */
function createTangChiweiFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const mat = materials.tangRidgeGrey;
  const gold = materials.gildedBronze;

  // Lower jaw gripping the main ridge
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.38), mat);
  base.position.set(0, 0.17, 0);
  g.add(base);

  // Sweeping vertical tail blade curving inward toward center of ridge (`+X` inward)
  const curvePts = [
    new THREE.Vector3(0, 0.24, 0),
    new THREE.Vector3(-0.08, 0.72, 0),
    new THREE.Vector3(-0.02, 1.18, 0),
    new THREE.Vector3(0.24, 1.48, 0),
    new THREE.Vector3(0.46, 1.44, 0),
  ];
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.14, 7, false), mat);
  body.scale.set(1.0, 1.0, 0.72);
  g.add(body);

  // Serrated dorsal fin ridge along outer edge
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.10), mat);
    fin.position.set(-0.18 + i * 0.04, 0.45 + i * 0.26, 0);
    fin.rotation.z = 0.25 - i * 0.14;
    g.add(fin);
  }

  // Gilded Tang pearl crest (`宝珠饰`)
  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), gold);
  crest.position.set(0.32, 1.56, 0);
  g.add(crest);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Authentic High-Tang Swept Hipped Roof (`盛唐平缓出檐庑殿顶`) with 3D InstancedMesh Tile Ribs & Chiwei Finials
 */
export function createTangWudianRoof(
  THREE,
  materials,
  { spanX = 20, spanZ = 12, height = 4.2, eaveOverhang = 2.1, cornerLift = 0.48, ridgeRatio = 0.56 } = {}
) {
  const g = new THREE.Group();
  const halfX = spanX * 0.5 + eaveOverhang;
  const halfZ = spanZ * 0.5 + eaveOverhang;
  const ridgeHalfX = Math.max(0.8, halfX * ridgeRatio - halfZ * 0.35);

  // Helper to evaluate gentle Tang concave roof height (`举折平缓`)
  const roofY = (u, edgeDist) => {
    // u = 0 at ridge, u = 1 at eave
    const sag = Math.pow(u, 1.42);
    const lift = Math.pow(Math.max(0, Math.min(1, edgeDist)), 2.2) * cornerLift * Math.pow(u, 1.6);
    return height * (1 - sag) + lift;
  };

  // Build 4 swept trapezoidal/triangular curved roof slopes
  const segU = 12;
  const segV = 8;

  function buildSlope(isFrontBack, sign) {
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 = ridge, 1 = eave
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU; // 0..1 across width
        const s = u * 2 - 1; // -1..1
        let x;
        let z;
        if (isFrontBack) {
          const curHalfX = ridgeHalfX + (halfX - ridgeHalfX) * v;
          x = s * curHalfX * sign;
          z = sign * (halfZ * v);
        } else {
          const curHalfZ = halfZ * v;
          x = sign * (ridgeHalfX + (halfX - ridgeHalfX) * v);
          z = -s * curHalfZ * sign;
        }
        const y = roofY(v, Math.abs(s));
        positions.push(x, y, z);
        uvs.push(u * (isFrontBack ? 6 : 3), v * 3);
      }
    }

    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * (segU + 1) + iu;
        const b = a + 1;
        const c = a + (segU + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    const m = new THREE.Mesh(geo, materials.tangTile);
    m.material.side = THREE.DoubleSide;
    return m;
  }

  g.add(buildSlope(true, 1));
  g.add(buildSlope(true, -1));
  g.add(buildSlope(false, 1));
  g.add(buildSlope(false, -1));

  // Under-eave dark timber soffit board so looking up from courtyard shows crisp rafters
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(halfX * 1.94, 0.16, halfZ * 1.94),
    materials.tangTimberDark
  );
  soffit.position.y = 0.08;
  g.add(soffit);

  // 3D InstancedMesh Cylinder Tile Ribs (`筒瓦垄`) along front/back & side slopes
  const ribMats = [];
  const dummy = new THREE.Object3D();
  const ribSpacing = 0.62;
  const frontCols = Math.max(8, Math.floor((halfX * 2) / ribSpacing));
  const slopeLenFB = Math.hypot(halfZ, height);
  const pitchFB = Math.atan2(height, halfZ);

  for (const zSign of [-1, 1]) {
    for (let i = 1; i < frontCols; i++) {
      const fx = -halfX + (i / frontCols) * halfX * 2;
      const fracX = Math.abs(fx) / halfX;
      const startFrac = Math.max(0, (Math.abs(fx) - ridgeHalfX) / Math.max(0.1, halfX - ridgeHalfX));
      if (startFrac >= 0.92) continue;
      const len = slopeLenFB * (1 - startFrac);
      const midV = (startFrac + 1) * 0.5;
      const midZ = zSign * halfZ * midV;
      const midY = roofY(midV, fracX) + 0.05;
      dummy.position.set(fx, midY, midZ);
      dummy.rotation.set(zSign * pitchFB, 0, 0);
      dummy.scale.set(1, 1, len);
      dummy.updateMatrix();
      ribMats.push(dummy.matrix.clone());
    }
  }

  if (ribMats.length > 0) {
    const ribGeo = new THREE.CylinderGeometry(0.065, 0.065, 1.0, 5);
    ribGeo.rotateX(Math.PI * 0.5);
    const ribInst = new THREE.InstancedMesh(ribGeo, materials.tangTileRib, ribMats.length);
    ribMats.forEach((m, idx) => ribInst.setMatrixAt(idx, m));
    ribInst.instanceMatrix.needsUpdate = true;
    ribInst.computeBoundingSphere();
    g.add(ribInst);
  }

  // Main Ridge (`正脊`) + 2 High-Tang Owl-Tail Chiwei Finials (`盛唐鸱尾`)
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeHalfX * 2 + 0.4, 0.42, 0.36),
    materials.tangRidgeGrey
  );
  mainRidge.position.set(0, height + 0.18, 0);
  g.add(mainRidge);

  const chiweiScale = Math.max(0.65, Math.min(1.25, spanX / 20));
  const chiweiW = createTangChiweiFinial(THREE, materials, chiweiScale);
  chiweiW.position.set(-ridgeHalfX - 0.05, height + 0.25, 0);
  g.add(chiweiW);

  const chiweiE = createTangChiweiFinial(THREE, materials, chiweiScale);
  chiweiE.position.set(ridgeHalfX + 0.05, height + 0.25, 0);
  chiweiE.rotation.y = Math.PI;
  g.add(chiweiE);

  // 4 Swept Hip Ridges (`四条垂脊`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const px = sx * (ridgeHalfX + (halfX - ridgeHalfX) * t);
        const pz = sz * (halfZ * t);
        const py = roofY(t, 1.0) + 0.14;
        pts.push(new THREE.Vector3(px, py, pz));
      }
      const ridgeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.14, 6, false);
      g.add(new THREE.Mesh(ridgeGeo, materials.tangRidgeGrey));
    }
  }

  return g;
}

/**
 * High-Tang Muscular `五铺作斗栱` Bracket Belt (Batched via InstancedMesh)
 */
export function createTangDougongBelt(
  THREE,
  materials,
  { spanX, spanZ, y, countX = 8, countZ = 4, scale = 1.0 } = {}
) {
  const g = new THREE.Group();
  const blockMats = [];
  const armMats = [];
  const dummy = new THREE.Object3D();

  const hx = spanX * 0.5;
  const hz = spanZ * 0.5;

  const pushBracket = (x, z, rotY) => {
    // 1. Massive Tang `栌斗` capital block
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(0.46 * scale, 0.28 * scale, 0.46 * scale);
    dummy.updateMatrix();
    blockMats.push(dummy.matrix.clone());

    // 2. Lower `华栱` projecting outward + transverse `泥道栱`
    dummy.position.set(x, y + 0.24 * scale, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1.18 * scale, 0.20 * scale, 0.34 * scale);
    dummy.updateMatrix();
    armMats.push(dummy.matrix.clone());

    dummy.position.set(x + Math.sin(rotY) * 0.26 * scale, y + 0.36 * scale, z + Math.cos(rotY) * 0.26 * scale);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(0.32 * scale, 0.22 * scale, 1.24 * scale);
    dummy.updateMatrix();
    armMats.push(dummy.matrix.clone());

    // 3. Upper projecting `昂/撩檐枋` bracket tier
    dummy.position.set(x + Math.sin(rotY) * 0.46 * scale, y + 0.56 * scale, z + Math.cos(rotY) * 0.46 * scale);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1.42 * scale, 0.18 * scale, 0.42 * scale);
    dummy.updateMatrix();
    blockMats.push(dummy.matrix.clone());
  };

  for (let i = 0; i <= countX; i++) {
    const x = -hx + (i / countX) * spanX;
    pushBracket(x, hz, 0);
    pushBracket(x, -hz, Math.PI);
  }
  for (let j = 1; j < countZ; j++) {
    const z = -hz + (j / countZ) * spanZ;
    pushBracket(hx, z, Math.PI * 0.5);
    pushBracket(-hx, z, -Math.PI * 0.5);
  }

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const blockInst = new THREE.InstancedMesh(boxGeo, materials.tangCrimson, blockMats.length);
  blockMats.forEach((m, idx) => blockInst.setMatrixAt(idx, m));
  blockInst.instanceMatrix.needsUpdate = true;
  blockInst.computeBoundingSphere();

  const armInst = new THREE.InstancedMesh(boxGeo, materials.tangTimberDark, armMats.length);
  armMats.forEach((m, idx) => armInst.setMatrixAt(idx, m));
  armInst.instanceMatrix.needsUpdate = true;
  armInst.computeBoundingSphere();

  g.add(blockInst, armInst);
  return g;
}

/**
 * Complete High-Tang Monastery Hall (`大雄宝殿 / 大遍觉堂 / 钟鼓楼 / 山门`)
 */
export function createTangHall(
  THREE,
  materials,
  {
    spanX = 24,
    spanZ = 13,
    baysX = 5,
    baysZ = 3,
    colH = 5.4,
    platformH = 1.65,
    isDoubleEave = false,
    plaqueMat = null,
    hasFrontStairs = true,
    hasBackStairs = false,
    openGround = false,
  } = {}
) {
  const g = new THREE.Group();

  // 1. Tiered Bluestone Platform (`须弥台基`)
  const platW = spanX + 4.4;
  const platD = spanZ + 4.4;
  const platBase = new THREE.Mesh(new THREE.BoxGeometry(platW, platformH, platD), materials.plinthBrick);
  platBase.position.y = platformH * 0.5;
  g.add(platBase);

  const platCap = new THREE.Mesh(new THREE.BoxGeometry(platW + 0.36, 0.22, platD + 0.36), materials.bluestone);
  platCap.position.y = platformH + 0.04;
  g.add(platCap);

  // Axial stone staircases (`踏道与石栏`)
  const addStairs = (zSign) => {
    const steps = Math.max(5, Math.round(platformH * 4));
    const run = platformH * 1.85;
    const stairW = Math.min(7.2, spanX * 0.34);
    for (let s = 0; s < steps; s++) {
      const f = (s + 0.5) / steps;
      const stepH = platformH * (1 - s / steps);
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(stairW, stepH, run / steps + 0.08),
        materials.bluestone
      );
      step.position.set(0, stepH * 0.5, zSign * (platD * 0.5 + f * run));
      g.add(step);
    }
    // Flanking stone cheek walls (`垂带石`)
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, platformH * 0.65, run + 0.4),
        materials.bluestone
      );
      cheek.position.set(side * (stairW * 0.5 + 0.22), platformH * 0.32, zSign * (platD * 0.5 + run * 0.5));
      g.add(cheek);
    }
  };
  if (hasFrontStairs) addStairs(1);
  if (hasBackStairs) addStairs(-1);

  const floorY = platformH + 0.14;

  // 2. Perimeter Stout Tang Crimson Columns + Stone Drum Bases (`覆盆柱础 + 朱红大柱`)
  const hx = spanX * 0.5;
  const hz = spanZ * 0.5;
  const colPositions = [];
  for (let ix = 0; ix <= baysX; ix++) {
    const x = -hx + (ix / baysX) * spanX;
    colPositions.push([x, hz], [x, -hz]);
  }
  for (let iz = 1; iz < baysZ; iz++) {
    const z = -hz + (iz / baysZ) * spanZ;
    colPositions.push([hx, z], [-hx, z]);
  }

  const colGeo = new THREE.CylinderGeometry(0.26, 0.30, colH, 10);
  const baseGeo = new THREE.CylinderGeometry(0.38, 0.44, 0.26, 10);
  const colInst = new THREE.InstancedMesh(colGeo, materials.tangCrimson, colPositions.length);
  const baseInst = new THREE.InstancedMesh(baseGeo, materials.bluestone, colPositions.length);
  const dummy = new THREE.Object3D();

  colPositions.forEach(([cx, cz], idx) => {
    dummy.position.set(cx, floorY + colH * 0.5, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    colInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, floorY + 0.13, cz);
    dummy.updateMatrix();
    baseInst.setMatrixAt(idx, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  baseInst.instanceMatrix.needsUpdate = true;
  baseInst.computeBoundingSphere();
  g.add(colInst, baseInst);

  // Horizontal crimson architraves (`阑额`)
  for (const sz of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.5, 0.44, 0.34), materials.tangCrimson);
    beam.position.set(0, floorY + colH - 0.18, sz * hz);
    g.add(beam);
  }
  for (const sx of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, spanZ + 0.5), materials.tangCrimson);
    beam.position.set(sx * hx, floorY + colH - 0.18, 0);
    g.add(beam);
  }

  // 3. Recessed White Lime Walls & Tang `直棂窗` Windows (unless openGround pavilion)
  if (!openGround) {
    const wallW = spanX - 1.4;
    const wallD = spanZ - 1.6;
    const wallCore = new THREE.Mesh(
      new THREE.BoxGeometry(wallW, colH - 0.2, wallD),
      materials.tangPlasterWall
    );
    wallCore.position.y = floorY + (colH - 0.2) * 0.5;
    g.add(wallCore);

    // Front & Back Tang Straight-Mullion Windows (`直棂窗`) + Central Crimson Temple Doors
    const bayW = spanX / baysX;
    for (let ix = 0; ix < baysX; ix++) {
      const bx = -hx + (ix + 0.5) * bayW;
      const isCenter = Math.abs(bx) < bayW * 0.6;
      for (const sz of [-1, 1]) {
        const winH = isCenter ? colH * 0.72 : colH * 0.48;
        const winY = isCenter ? floorY + winH * 0.5 : floorY + colH * 0.54;
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(bayW * 0.62, winH, 0.14),
          isCenter ? materials.tangTimberDark : materials.latticeWindow
        );
        win.position.set(bx, winY, sz * (wallD * 0.5 + 0.05));
        g.add(win);

        // Glowing transom lattice above central temple doorway
        if (isCenter) {
          const transom = new THREE.Mesh(
            new THREE.BoxGeometry(bayW * 0.60, colH * 0.18, 0.16),
            materials.latticeWindow
          );
          transom.position.set(bx, floorY + colH * 0.82, sz * (wallD * 0.5 + 0.06));
          g.add(transom);
        }
      }
    }
  }

  // 4. High-Tang `五铺作斗栱` & Roof System
  const dgY = floorY + colH + 0.06;
  g.add(
    createTangDougongBelt(THREE, materials, {
      spanX,
      spanZ,
      y: dgY,
      countX: baysX * 2,
      countZ: baysZ * 2,
      scale: 0.96,
    })
  );

  if (isDoubleEave) {
    // Lower waist-eave (`下檐腰檐`)
    const lowerRoof = createTangWudianRoof(THREE, materials, {
      spanX,
      spanZ,
      height: 2.35,
      eaveOverhang: 2.25,
      cornerLift: 0.46,
      ridgeRatio: 0.74,
    });
    lowerRoof.position.y = dgY + 0.55;
    g.add(lowerRoof);

    // Upper Clerestory Story (`上檐明间`)
    const upX = spanX * 0.72;
    const upZ = spanZ * 0.66;
    const upH = 3.15;
    const upBaseY = dgY + 2.35;
    const upWall = new THREE.Mesh(new THREE.BoxGeometry(upX - 0.4, upH, upZ - 0.4), materials.tangPlasterWall);
    upWall.position.y = upBaseY + upH * 0.5;
    g.add(upWall);

    // Upper glowing `直棂窗` band
    const upBand = new THREE.Mesh(new THREE.BoxGeometry(upX * 0.78, upH * 0.42, upZ + 0.05), materials.latticeWindow);
    upBand.position.y = upBaseY + upH * 0.52;
    g.add(upBand);

    // Upper crimson framing columns
    for (const sx of [-1, 0, 1]) {
      for (const sz of [-1, 1]) {
        const uc = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, upH, 8), materials.tangCrimson);
        uc.position.set(sx * upX * 0.46, upBaseY + upH * 0.5, sz * upZ * 0.48);
        g.add(uc);
      }
    }

    const upDgY = upBaseY + upH;
    g.add(
      createTangDougongBelt(THREE, materials, {
        spanX: upX,
        spanZ: upZ,
        y: upDgY,
        countX: Math.max(6, baysX * 2 - 2),
        countZ: 4,
        scale: 0.85,
      })
    );

    const upperRoof = createTangWudianRoof(THREE, materials, {
      spanX: upX,
      spanZ: upZ,
      height: 4.15,
      eaveOverhang: 2.15,
      cornerLift: 0.55,
      ridgeRatio: 0.56,
    });
    upperRoof.position.y = upDgY + 0.50;
    g.add(upperRoof);

    if (plaqueMat) {
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 0.16), plaqueMat);
      plaque.position.set(0, upDgY - 0.35, upZ * 0.5 + 0.52);
      g.add(plaque);
    }
  } else {
    const mainRoof = createTangWudianRoof(THREE, materials, {
      spanX,
      spanZ,
      height: Math.max(2.8, spanZ * 0.34),
      eaveOverhang: 1.95,
      cornerLift: 0.44,
      ridgeRatio: 0.58,
    });
    mainRoof.position.y = dgY + 0.52;
    g.add(mainRoof);

    if (plaqueMat) {
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.35, 0.16), plaqueMat);
      plaque.position.set(0, dgY - 0.15, spanZ * 0.5 + 0.48);
      g.add(plaque);
    }
  }

  enableShadows(g);
  return g;
}

/**
 * SIGNATURE MASTERPIECE: Single Story of Xi'an Giant Wild Goose Pagoda (`大雁塔七层方形楼阁砖砌仿木单层`)
 * Features:
 *   - True battered square brick core (`收分棱台`)
 *   - Inclined brick pilasters (`隐出倚柱`) & architraves (`阑额`) on all 4 faces
 *   - Batched InstancedMesh brick `仿木斗栱`
 *   - Deep semicircular brick-arched doorways (`四面券拱门洞`) with glowing stairwell lattice & 1F carved bluestone lintels (`说法图`)
 *   - Multi-course corbelled brick eaves (`6层叠涩出檐`) + dual-course 45° sawtooth `菱角牙子` dentil bricks (InstancedMesh!)
 *   - Sloped clay-tile rain skirt (`筒板瓦披水檐`) with 3D tile ribs & 4 corner bronze wind-bells (`铜风铎`)
 */
export function createPagodaStory(
  THREE,
  materials,
  {
    storyNum = 1,
    baseY = 4.2,
    widthBottom = 25.5,
    widthTop = 23.8,
    height = 10.6,
    bays = 9,
    hasCarvedLintels = false,
  } = {}
) {
  const g = new THREE.Group();
  g.name = `dayanta_story_${storyNum}`;
  g.position.y = baseY;

  const batterSlope = (widthBottom - widthTop) * 0.5 / height; // horizontal inward taper per meter of height
  const batterTilt = Math.atan(batterSlope);
  const eaveZoneH = Math.max(1.35, Math.min(1.85, height * 0.22));
  const wallH = height - eaveZoneH;
  const wAtEave = widthBottom - (widthBottom - widthTop) * (wallH / height);

  // 1. Battered Square Tang Kiln-Brick Wall Core (`棱台形青黄磨砖塔壁`)
  const wallGeo = createBatteredSquareFrustumGeometry(THREE, widthBottom, wAtEave, wallH, 0.24);
  const wallMesh = new THREE.Mesh(wallGeo, materials.pagodaBrick);
  g.add(wallMesh);

  // 2. Brick Imitation-Timber Architecture (`隐出倚柱 + 阑额 + 地栿 + 砖雕斗栱`) on ALL 4 Faces
  const pilasterMats = [];
  const bracketMats = [];
  const dentilMats = [];
  const tileRibMats = [];
  const dummy = new THREE.Object3D();

  const halfBot = widthBottom * 0.5;
  const halfMid = (widthBottom + wAtEave) * 0.25;
  const halfTopWall = wAtEave * 0.5;
  const pilasterH = wallH - 0.28;
  const pilasterW = Math.max(0.28, widthBottom * 0.017);
  const pilasterD = 0.24;

  for (let face = 0; face < 4; face++) {
    const faceRotY = face * Math.PI * 0.5;
    const cosR = Math.cos(faceRotY);
    const sinR = Math.sin(faceRotY);

    const placeOnFace = (localX, localY, localZ, sx, sy, sz, tiltX = 0, rotYExtra = 0) => {
      const wx = localX * cosR + localZ * sinR;
      const wz = -localX * sinR + localZ * cosR;
      dummy.position.set(wx, localY, wz);
      dummy.rotation.set(0, faceRotY + rotYExtra, 0);
      if (tiltX !== 0) dummy.rotateX(tiltX);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      return dummy.matrix.clone();
    };

    // Vertical Brick Pilasters (`倚柱`) flush along the battered slope (`bays + 1` columns per face)
    for (let i = 0; i <= bays; i++) {
      const frac = i / bays - 0.5; // -0.5 .. +0.5
      const spanMid = wAtEave * 0.5 + (widthBottom - wAtEave) * 0.25;
      const lx = frac * (spanMid * 1.94);
      const isCorner = i === 0 || i === bays;
      pilasterMats.push(
        placeOnFace(
          lx,
          wallH * 0.5,
          halfMid + 0.04,
          isCorner ? pilasterW * 1.55 : pilasterW,
          pilasterH,
          isCorner ? pilasterD * 1.35 : pilasterD,
          -batterTilt
        )
      );

      // Brick `大斗 + 栱` (`砖雕仿木斗栱`) crowning each pilaster
      bracketMats.push(
        placeOnFace(
          lx,
          wallH - 0.22,
          halfTopWall + 0.14,
          pilasterW * 2.2,
          0.26,
          0.34
        )
      );
      bracketMats.push(
        placeOnFace(
          lx,
          wallH - 0.02,
          halfTopWall + 0.26,
          pilasterW * 3.1,
          0.22,
          0.48
        )
      );
    }

    // Horizontal Brick `阑额` Architrave Beam & `地栿` Sill Band
    pilasterMats.push(
      placeOnFace(0, wallH - 0.42, halfTopWall + 0.08, wAtEave + 0.22, 0.34, 0.22)
    );
    pilasterMats.push(
      placeOnFace(0, 0.24, halfBot + 0.06, widthBottom + 0.18, 0.38, 0.20)
    );

    // 3. Recessed Semicircular Arched Brick Doorway (`四面券拱门洞`) centered on each face
    const doorW = Math.max(1.85, Math.min(3.55, widthBottom * 0.155));
    const doorH = Math.max(2.6, Math.min(5.1, wallH * 0.54));
    const archR = doorW * 0.5;
    const doorGroup = new THREE.Group();
    doorGroup.rotation.y = faceRotY;

    const doorZ = halfBot - batterSlope * (doorH * 0.35);

    // Outer recessed brick reveal frame (`券门洞深邃影框`)
    const jambH = doorH - archR;
    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, jambH, 0.56),
        hasCarvedLintels ? materials.bluestoneDark : materials.pagodaBrickTrim
      );
      jamb.position.set(side * (doorW * 0.5 + 0.16), jambH * 0.5, doorZ - 0.06);
      doorGroup.add(jamb);
    }

    // Semicircular brick-arch voussoir ring (`砖砌券脸拱圈`)
    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(archR + 0.14, 0.20, 7, 16, Math.PI),
      materials.pagodaBrickTrim
    );
    archRing.position.set(0, jambH, doorZ - 0.04);
    doorGroup.add(archRing);

    // Deep shaded vaulted arch interior backing
    const recessBack = new THREE.Mesh(
      new THREE.BoxGeometry(doorW, jambH, 0.34),
      materials.pagodaBrickShadow
    );
    recessBack.position.set(0, jambH * 0.5, doorZ - 0.24);
    doorGroup.add(recessBack);

    const archDisc = new THREE.Mesh(
      new THREE.CircleGeometry(archR, 14, 0, Math.PI),
      materials.pagodaBrickShadow
    );
    archDisc.position.set(0, jambH, doorZ - 0.06);
    doorGroup.add(archDisc);

    // Glowing recessed interior Tang lattice window / stairwell lantern glow (`塔内暖灯格扇`)
    const glowPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(doorW * 0.72, jambH * 0.78),
      materials.latticeWindow
    );
    glowPanel.position.set(0, jambH * 0.48, doorZ - 0.05);
    doorGroup.add(glowPanel);

    // Story 1 Signature Carved Bluestone Lintel (`西门楣阎立本风线刻阿弥陀佛说法图` & 四面青石门楣)
    if (hasCarvedLintels) {
      const lintelH = archR * 0.92;
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(doorW + 0.52, lintelH, 0.28),
        materials.carvedLintel
      );
      lintel.position.set(0, jambH + lintelH * 0.36, doorZ + 0.06);
      doorGroup.add(lintel);

      // Bluestone doorstep threshold (`青石门槛踏步`)
      const sill = new THREE.Mesh(new THREE.BoxGeometry(doorW + 1.1, 0.34, 0.88), materials.bluestone);
      sill.position.set(0, 0.17, doorZ + 0.32);
      doorGroup.add(sill);
    }
    g.add(doorGroup);
  }

  // 4. Multi-Course Corbelled Brick Eaves (`六层叠涩出檐 + 两层菱角牙子`)
  const maxEaveOverhang = Math.max(1.45, Math.min(2.15, widthBottom * 0.092));
  const corbelCourses = 6;
  const courseH = (eaveZoneH * 0.72) / corbelCourses;
  const corbelStartY = wallH;

  for (let c = 0; c < corbelCourses; c++) {
    const frac = (c + 1) / corbelCourses;
    const proj = maxEaveOverhang * Math.pow(frac, 1.12);
    const curW = wAtEave + proj * 2;
    const cy = corbelStartY + (c + 0.5) * courseH;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(curW, courseH * 1.04, curW),
      c % 2 === 0 ? materials.pagodaBrick : materials.pagodaBrickTrim
    );
    slab.position.y = cy;
    g.add(slab);

    // Courses 2 & 4: Authentic 45°-rotated Sawtooth Dentil Bricks (`两层菱角牙子`) batched in InstancedMesh!
    if (c === 1 || c === 3) {
      const dentilSize = Math.max(0.24, Math.min(0.34, curW * 0.015));
      const countPerSide = Math.max(14, Math.floor(curW / (dentilSize * 1.48)));
      const halfC = curW * 0.5;
      for (let side = 0; side < 4; side++) {
        const rotY = side * Math.PI * 0.5;
        const cosR = Math.cos(rotY);
        const sinR = Math.sin(rotY);
        for (let k = 0; k < countPerSide; k++) {
          const lx = -halfC + ((k + 0.5) / countPerSide) * curW;
          const lz = halfC + dentilSize * 0.18;
          const wx = lx * cosR + lz * sinR;
          const wz = -lx * sinR + lz * cosR;
          dummy.position.set(wx, cy + courseH * 0.05, wz);
          dummy.rotation.set(0, Math.PI * 0.25, 0);
          dummy.scale.set(dentilSize, courseH * 0.96, dentilSize);
          dummy.updateMatrix();
          dentilMats.push(dummy.matrix.clone());
        }
      }
    }
  }

  // 5. Sloped Top Clay-Tile Rain Skirt (`青瓦披水檐`) transitioning cleanly into next story's base
  const eaveTopW = wAtEave + maxEaveOverhang * 2 + 0.24;
  const skirtBaseY = corbelStartY + eaveZoneH * 0.72;
  const skirtH = eaveZoneH * 0.34 + 0.24;
  const skirtGeo = createBatteredSquareFrustumGeometry(THREE, eaveTopW, widthTop + 0.12, skirtH, 0.32);
  const skirtMesh = new THREE.Mesh(skirtGeo, materials.tangTile);
  skirtMesh.position.y = skirtBaseY;
  g.add(skirtMesh);

  // 3D Tile Ribs (`筒瓦垄`) along all 4 sides of the sloped eave rain-skirt
  const skirtRun = (eaveTopW - (widthTop + 0.12)) * 0.5;
  const skirtLen = Math.hypot(skirtRun, skirtH);
  const skirtPitch = Math.atan2(skirtH, Math.max(0.2, skirtRun));
  const ribCountSide = Math.max(12, Math.floor(eaveTopW / 0.78));
  const ribMidR = (eaveTopW + widthTop) * 0.25;

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    for (let i = 1; i < ribCountSide; i++) {
      const lx = -ribMidR + (i / ribCountSide) * (ribMidR * 2);
      const lz = ribMidR;
      const wx = lx * cosR + lz * sinR;
      const wz = -lx * sinR + lz * cosR;
      dummy.position.set(wx, skirtBaseY + skirtH * 0.52, wz);
      dummy.rotation.set(0, rotY, 0);
      dummy.rotateX(skirtPitch);
      dummy.scale.set(1, 1, skirtLen);
      dummy.updateMatrix();
      tileRibMats.push(dummy.matrix.clone());
    }
  }

  // 4 Corner Hip Ridges (`四角小垂脊`) + 4 Hanging Bronze Wind-Bells (`四角铜风铎`)
  const windBells = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p0 = new THREE.Vector3(sx * widthTop * 0.5, skirtBaseY + skirtH + 0.06, sz * widthTop * 0.5);
      const p1 = new THREE.Vector3(sx * eaveTopW * 0.5, skirtBaseY + 0.08, sz * eaveTopW * 0.5);
      const ridge = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 4, 0.11, 5, false),
        materials.tangRidgeGrey
      );
      g.add(ridge);

      // Hanging Bronze Wind-Bell under corner eave (`风铎`)
      const bellGroup = new THREE.Group();
      bellGroup.position.set(sx * (eaveTopW * 0.5 - 0.18), skirtBaseY - 0.10, sz * (eaveTopW * 0.5 - 0.18));
      const bellCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 7), materials.agedBronze);
      bellCone.position.y = -0.22;
      const clapper = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.14), materials.gildedBronze);
      clapper.position.y = -0.46;
      bellGroup.add(bellCone, clapper);
      g.add(bellGroup);
      windBells.push({ mesh: bellGroup, phase: storyNum * 1.1 + sx * 0.7 + sz * 1.3 });
    }
  }

  // Emit batched InstancedMeshes for this story
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  if (pilasterMats.length) {
    const im = new THREE.InstancedMesh(unitBox, materials.pagodaBrickTrim, pilasterMats.length);
    pilasterMats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }
  if (bracketMats.length) {
    const im = new THREE.InstancedMesh(unitBox, materials.pagodaBrickTrim, bracketMats.length);
    bracketMats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }
  if (dentilMats.length) {
    const im = new THREE.InstancedMesh(unitBox, materials.pagodaBrickTrim, dentilMats.length);
    dentilMats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }
  if (tileRibMats.length) {
    const ribGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.0, 5);
    ribGeo.rotateX(Math.PI * 0.5);
    const im = new THREE.InstancedMesh(ribGeo, materials.tangTileRib, tileRibMats.length);
    tileRibMats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }

  enableShadows(g);
  return { group: g, windBells };
}

/**
 * 7th-Story Four-Slope Pyramid Brick-and-Tile Roof (`四坡攒尖顶`) & Sacred Lotus-Gourd Finial (`鎏金宝瓶塔刹`)
 */
export function createPagodaRoofAndFinial(THREE, materials, { baseY = 55.2, width = 14.8 } = {}) {
  const g = new THREE.Group();
  g.name = 'dayanta_roof_and_finial';
  g.position.y = baseY;

  const roofH = 4.25;
  const topW = 2.65;

  // Gently concave 4-slope Tang pyramid roof (`四坡攒尖砖瓦顶`) built with 6 stacked concave tiers + smooth shell
  const seg = 10;
  const positions = [];
  const uvs = [];
  const indices = [];
  const halfBot = width * 0.5;
  const halfTop = topW * 0.5;

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const baseVert = positions.length / 3;

    for (let iv = 0; iv <= seg; iv++) {
      const v = iv / seg; // 0 = base eave, 1 = summit collar
      const rHalf = halfBot + (halfTop - halfBot) * v;
      // Subtle Tang parabolic sweep
      const py = roofH * Math.pow(v, 1.18);
      for (let iu = 0; iu <= seg; iu++) {
        const u = iu / seg;
        const lx = (u * 2 - 1) * rHalf;
        const lz = rHalf;
        const wx = lx * cosR + lz * sinR;
        const wz = -lx * sinR + lz * cosR;
        positions.push(wx, py, wz);
        uvs.push(u * 5, v * 4);
      }
    }
    for (let iv = 0; iv < seg; iv++) {
      for (let iu = 0; iu < seg; iu++) {
        const a = baseVert + iv * (seg + 1) + iu;
        const b = a + 1;
        const c = a + (seg + 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roofGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roofGeo.setIndex(indices);
  roofGeo.computeVertexNormals();
  roofGeo.computeBoundingSphere();

  const roofMesh = new THREE.Mesh(roofGeo, materials.tangTile);
  roofMesh.material.side = THREE.DoubleSide;
  g.add(roofMesh);

  // 3D InstancedMesh Tile Ribs converging up the 4 pyramid slopes
  const ribMats = [];
  const dummy = new THREE.Object3D();
  const slopeRun = halfBot - halfTop;
  const slopeLen = Math.hypot(slopeRun, roofH);
  const slopePitch = Math.atan2(roofH, slopeRun);
  const ribMidR = (halfBot + halfTop) * 0.5;

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    for (let i = 1; i < 14; i++) {
      const f = i / 14 - 0.5;
      const lx = f * (ribMidR * 1.9);
      const lz = ribMidR;
      const wx = lx * cosR + lz * sinR;
      const wz = -lx * sinR + lz * cosR;
      dummy.position.set(wx, roofH * 0.48, wz);
      dummy.rotation.set(0, rotY, 0);
      dummy.rotateX(slopePitch);
      dummy.scale.set(1, 1, slopeLen * (1 - Math.abs(f) * 0.55));
      dummy.updateMatrix();
      ribMats.push(dummy.matrix.clone());
    }
  }
  const ribGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 5);
  ribGeo.rotateX(Math.PI * 0.5);
  const ribInst = new THREE.InstancedMesh(ribGeo, materials.tangTileRib, ribMats.length);
  ribMats.forEach((m, idx) => ribInst.setMatrixAt(idx, m));
  ribInst.instanceMatrix.needsUpdate = true;
  ribInst.computeBoundingSphere();
  g.add(ribInst);

  // 4 Prominent Swept Corner Hip Ridges (`四条垂脊`) + Corner Beasts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        const r = halfBot + (halfTop - halfBot) * t;
        pts.push(new THREE.Vector3(sx * r, roofH * Math.pow(t, 1.18) + 0.16, sz * r));
      }
      const ridge = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.16, 6, false),
        materials.tangRidgeGrey
      );
      g.add(ridge);

      const beast = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.38), materials.tangRidgeGrey);
      beast.position.set(sx * (halfBot - 0.35), 0.36, sz * (halfBot - 0.35));
      g.add(beast);
    }
  }

  // Sacred Brick `刹座须弥座` & Gilded-Bronze Lotus-Gourd Finial (`鎏金相轮宝瓶塔刹` -> reaches Y ≈ 64.52m!)
  const finialBaseY = roofH;

  // Tiered square brick pedestal (`刹座`)
  const ped1 = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.65, 3.25), materials.pagodaBrickTrim);
  ped1.position.y = finialBaseY + 0.32;
  const pedWaist = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.58, 2.55), materials.pagodaBrickShadow);
  pedWaist.position.y = finialBaseY + 0.90;
  const ped2 = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.48, 3.05), materials.pagodaBrickTrim);
  ped2.position.y = finialBaseY + 1.42;
  g.add(ped1, pedWaist, ped2);

  // Carved bronze `覆盆` inverted bowl + `仰莲` lotus petals
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    materials.agedBronze
  );
  bowl.position.y = finialBaseY + 1.66;
  g.add(bowl);

  const lotusRing = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.72, 0.44, 14), materials.gildedBronze);
  lotusRing.position.y = finialBaseY + 2.68;
  g.add(lotusRing);

  // Central bronze mast (`刹杆`) + 5 Gilded `相轮` wheels
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 2.65, 10), materials.gildedBronze);
  mast.position.y = finialBaseY + 3.95;
  g.add(mast);

  for (let r = 0; r < 5; r++) {
    const rad = 0.76 - r * 0.10;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.065, 7, 18), materials.gildedBronze);
    wheel.rotation.x = Math.PI * 0.5;
    wheel.position.y = finialBaseY + 3.05 + r * 0.28;
    g.add(wheel);
  }

  // Crowning Gilded Sacred Gourd / Treasure Vase (`鎏金宝瓶宝珠`, top reaches `55.2 + 4.25 + 5.07 = 64.52 m`!)
  const gourdBot = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), materials.gildedBronze);
  gourdBot.scale.set(1.0, 1.18, 1.0);
  gourdBot.position.y = finialBaseY + 4.46;
  const gourdTop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), materials.gildedBronze);
  gourdTop.scale.set(1.0, 1.35, 1.0);
  gourdTop.position.y = finialBaseY + 4.86;
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 8), materials.gildedBronze);
  spireTip.position.y = finialBaseY + 5.05;
  g.add(gourdBot, gourdTop, spireTip);

  enableShadows(g);
  return g;
}

/**
 * Tang Bluestone Terrace Balustrade Segment (`寻杖望柱青石勾栏`, Batched InstancedMesh)
 */
export function createTangStoneBalustrade(
  THREE,
  materials,
  { startX, startZ, endX, endZ, y, spacing = 1.9 }
) {
  const g = new THREE.Group();
  const dx = endX - startX;
  const dz = endZ - startZ;
  const len = Math.hypot(dx, dz);
  if (len < 0.6) return g;
  const rotY = Math.atan2(dx, dz);
  const count = Math.max(2, Math.round(len / spacing) + 1);

  const postGeo = new THREE.BoxGeometry(0.22, 1.05, 0.22);
  const budGeo = new THREE.SphereGeometry(0.14, 8, 7);
  const postInst = new THREE.InstancedMesh(postGeo, materials.bluestone, count);
  const budInst = new THREE.InstancedMesh(budGeo, materials.bluestone, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const px = startX + dx * t;
    const pz = startZ + dz * t;
    dummy.position.set(px, y + 0.52, pz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, y + 1.12, pz);
    dummy.scale.set(1, 1.25, 1);
    dummy.updateMatrix();
    budInst.setMatrixAt(i, dummy.matrix);
  }
  postInst.instanceMatrix.needsUpdate = true;
  postInst.computeBoundingSphere();
  budInst.instanceMatrix.needsUpdate = true;
  budInst.computeBoundingSphere();

  // Top handrail (`寻杖`) + waist slab (`华板`) + base curb (`地栿`)
  const midX = (startX + endX) * 0.5;
  const midZ = (startZ + endZ) * 0.5;
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, len), materials.bluestone);
  railTop.position.set(midX, y + 0.92, midZ);
  railTop.rotation.y = rotY;

  const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, len), materials.bluestoneDark);
  railMid.position.set(midX, y + 0.46, midZ);
  railMid.rotation.y = rotY;

  const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, len), materials.bluestone);
  railBot.position.set(midX, y + 0.09, midZ);
  railBot.rotation.y = rotY;

  g.add(postInst, budInst, railTop, railMid, railBot);
  enableShadows(g);
  return g;
}

/**
 * Tang Imperial Bronze Tripod Incense Burner (`慈恩寺双耳三足青铜大香炉`)
 */
export function createTangBronzeCenser(THREE, materials) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.36, 12), materials.bluestone);
  base.position.y = 0.18;
  g.add(base);

  // Three cast-bronze legs (`三足`)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.92, 8), materials.patinaBronze);
    leg.position.set(Math.cos(a) * 0.66, 0.80, Math.sin(a) * 0.66);
    g.add(leg);
  }

  // Belly cauldron (`炉腹`) + rim + twin upright ears (`朝天双耳`)
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.88, 14, 10), materials.patinaBronze);
  belly.scale.set(1.0, 0.72, 1.0);
  belly.position.y = 1.48;
  g.add(belly);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.09, 7, 16), materials.gildedBronze);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 1.98;
  g.add(rim);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 12, Math.PI), materials.patinaBronze);
    ear.position.set(side * 0.76, 2.08, 0);
    g.add(ear);
  }

  // Glowing incense embers bed
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 12), materials.incenseGlow);
  embers.position.y = 1.96;
  g.add(embers);

  // Rising feathered incense wisp planes (crossed cards using feathered alphaMap — zero hard edges)
  const smokeGroup = new THREE.Group();
  smokeGroup.position.y = 2.05;
  for (let k = 0; k < 2; k++) {
    const wisp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.4), materials.incenseMist);
    wisp.position.y = 2.1;
    wisp.rotation.y = k * Math.PI * 0.5 + 0.4;
    smokeGroup.add(wisp);
  }
  g.add(smokeGroup);

  enableShadows(g);
  return { group: g, smokeGroup };
}

/**
 * Dignified Master Xuanzang Pilgrimage Bronze Monument (`玄奘法师西行求法青铜立像`)
 */
export function createXuanzangBronzeMonument(THREE, materials) {
  const g = new THREE.Group();

  // Two-tier octagonal granite lotus plinth (`八角莲花石须弥座`)
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.55, 8), materials.bluestone);
  p1.position.y = 0.275;
  const p2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 1.45, 8), materials.bluestoneDark);
  p2.position.y = 1.25;
  const p3 = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.65, 0.35, 12), materials.bluestone);
  p3.position.y = 2.15;
  g.add(p1, p2, p3);

  // Sculpted Bronze Figure of Master Xuanzang (`手持禅杖与经卷`)
  const figY = 2.32;
  const robeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.92, 2.35, 12), materials.agedBronze);
  robeBot.position.y = figY + 1.18;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.35, 12), materials.agedBronze);
  torso.position.y = figY + 2.95;
  const shawl = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.14, 7, 14), materials.agedBronze);
  shawl.rotation.x = Math.PI * 0.42;
  shawl.position.y = figY + 3.42;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), materials.agedBronze);
  head.position.y = figY + 3.92;
  g.add(robeBot, torso, shawl, head);

  // Right arm holding bronze ringed pilgrimage staff (`锡杖`)
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 4.45, 8), materials.gildedBronze);
  staff.position.set(0.68, figY + 2.22, 0.24);
  staff.rotation.z = -0.05;
  const staffRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 6, 12), materials.gildedBronze);
  staffRing.position.set(0.79, figY + 4.48, 0.24);
  g.add(staff, staffRing);

  // Left hand holding Sanskrit Buddhist sutra scroll (`梵文贝叶经卷`)
  const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 8), materials.gildedBronze);
  scroll.rotation.z = Math.PI * 0.42;
  scroll.position.set(-0.42, figY + 2.96, 0.36);
  g.add(scroll);

  enableShadows(g);
  return g;
}

/**
 * Tang Crimson Palace Lantern (`盛唐红纱宫灯`)
 */
export function createTangLantern(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 5), materials.agedBronze);
  cord.position.y = -0.21;
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.09, 8), materials.agedBronze);
  capTop.position.y = -0.44;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), materials.lanternGlow);
  body.scale.set(1.0, 1.24, 1.0);
  body.position.y = -0.76;
  const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.08, 8), materials.agedBronze);
  capBot.position.y = -1.08;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 6), materials.tangCrimson);
  tassel.position.y = -1.26;
  g.add(cord, capTop, body, capBot, tassel);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Orbiting Flock of High-Tang Wild Geese (`大雁群飞绕塔`)
 */
export function createWildGooseFlock(THREE, materials, count = 14) {
  const group = new THREE.Group();
  group.name = 'dayanta_wild_geese';
  const birds = [];

  const bodyGeo = new THREE.ConeGeometry(0.11, 0.65, 6);
  bodyGeo.rotateX(Math.PI * 0.5);
  const wingGeo = new THREE.PlaneGeometry(0.74, 0.26);
  wingGeo.translate(0.37, 0, 0);

  for (let i = 0; i < count; i++) {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, materials.wildGoose);
    const wingL = new THREE.Mesh(wingGeo, materials.wildGoose);
    wingL.rotation.x = Math.PI * 0.5;
    const wingR = new THREE.Mesh(wingGeo, materials.wildGoose);
    wingR.rotation.x = Math.PI * 0.5;
    wingR.scale.x = -1;
    bird.add(body, wingL, wingR);

    const orbitRadius = 21 + (i % 5) * 4.8;
    const altitude = 44 + (i % 4) * 5.6 + Math.sin(i * 1.9) * 2.4;
    const speed = 0.11 + (i % 3) * 0.025;
    const phase = (i / count) * Math.PI * 2;
    const flapSpeed = 5.4 + (i % 4) * 0.65;
    const scale = 0.95 + (i % 3) * 0.18;
    bird.scale.setScalar(scale);

    group.add(bird);
    birds.push({ bird, wingL, wingR, orbitRadius, altitude, speed, phase, flapSpeed });
  }

  return { group, birds };
}
