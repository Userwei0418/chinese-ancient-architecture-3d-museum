/**
 * Xi'an Giant Wild Goose Pagoda & Da Ci'en Temple (`陕西西安 · 大雁塔与大慈恩寺`)
 * Museum-Grade High-Tang Architectural & Sculptural Craft Library
 *
 * Upgraded Multi-Part Craftsmanship:
 *   1. True Battered Square Brick Pagoda Stories (`棱台收分纯砖仿木楼阁`) with brick `柱础`,
 *      inclined `隐出倚柱`, double `阑额 / 普拍枋`, batched `一斗三升` brick `斗栱`,
 *      deep barrel-vaulted double-voussoir arched portals (`重券拱门洞`), recessed Tang doors,
 *      true semicircular carved bluestone `阿弥陀佛说法图` tympanums, 9-course `正反叠涩` eaves
 *      with dual-course 45° `菱角牙子`, curved clay-tile rain skirts, `莲花瓦当` discs & `LatheGeometry` wind-bells.
 *   2. 7th-Story Concave Four-Slope Pyramid Roof (`四坡攒尖顶`) with corner beasts, tiered `须弥刹座`,
 *      16 sculpted 3D gilded `仰莲` petals, 7 `相轮` rings, `宝盖`, `LatheGeometry` `宝瓶宝珠` & 4 catenary `刹链`.
 *   3. Authentic High-Tang Monastery Halls (`大雄宝殿 / 大遍觉堂 / 钟鼓楼 / 山门`) with `须弥座` platforms,
 *      true diagonal `垂带石` staircases + `丹陛石`, `覆盆柱础`, `五铺作斗栱`, exposed eaves rafters (`圆椽`),
 *      4-slope tile ribs + `瓦当`, sculpted `盛唐鸱尾`, paneled `朱漆门板` & framed tilted `华带匾额`.
 *   4. Sculpted Twin Chu Suiliang Stele Shrines, Triple-Arch Qujiang Bridge, Master Xuanzang Bronze Statue,
 *      Great Bronze Bell & Ceremonial Drum Assemblies, Tripod Censers, Stone Lamp Pillars, Hexagonal Lanterns & Wild Geese.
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
 * Custom UV-mapped battered square frustum (tapering cleanly from `wBot` to `wTop`)
 * so Tang brick courses remain crisp and horizontal with zero UV skew.
 */
export function createBatteredSquareFrustumGeometry(THREE, wBot, wTop, height, uvScale = 0.22) {
  const hb = wBot * 0.5;
  const ht = wTop * 0.5;
  const positions = [];
  const uvs = [];
  const indices = [];

  const faces = [
    [
      [-hb, 0, hb],
      [hb, 0, hb],
      [ht, height, ht],
      [-ht, height, ht],
    ],
    [
      [hb, 0, hb],
      [hb, 0, -hb],
      [ht, height, -ht],
      [ht, height, ht],
    ],
    [
      [hb, 0, -hb],
      [-hb, 0, -hb],
      [-ht, height, -ht],
      [ht, height, -ht],
    ],
    [
      [-hb, 0, -hb],
      [-hb, 0, hb],
      [-ht, height, ht],
      [-ht, height, -ht],
    ],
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
      uvs.push(0, 0, uBotRepeats, 0, uBotRepeats - du, vRepeats, du, vRepeats);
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
 * Battered square pagoda wall shell with REAL semicircular arched doorway openings cut through all 4 faces!
 * Every vertex lies strictly on the battered trapezoid planes with continuous brick-course UVs,
 * allowing deep 3D barrel-vaulted portals, carved tympanums & recessed doors with ZERO wall clipping.
 */
function createBatteredPagodaWallWithPortalsGeometry(
  THREE,
  wBot,
  wTop,
  height,
  { portalW = 2.6, jambH = 2.8, archR = 1.3, uvScale = 0.25 } = {}
) {
  const hb = wBot * 0.5;
  const ht = wTop * 0.5;
  const hwAt = (y) => hb + (ht - hb) * (y / height);
  const r = Math.min(archR, portalW * 0.5);

  const positions = [];
  const uvs = [];
  const indices = [];

  const pushFaceQuad = (cosR, sinR, pts) => {
    const base = positions.length / 3;
    for (const [lx, ly] of pts) {
      const lz = hwAt(ly);
      const wx = lx * cosR + lz * sinR;
      const wz = -lx * sinR + lz * cosR;
      positions.push(wx, ly, wz);
      uvs.push((lx + hb) * uvScale, ly * uvScale);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  const arcSegs = 16;
  for (let face = 0; face < 4; face++) {
    const rotY = face * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);

    const hw0 = hwAt(0);
    const hwJ = hwAt(jambH);
    const hwH = hwAt(height);

    // 1. Left & Right lower piers beside jambs (`y: 0 -> jambH`)
    pushFaceQuad(cosR, sinR, [
      [-hw0, 0],
      [-r, 0],
      [-r, jambH],
      [-hwJ, jambH],
    ]);
    pushFaceQuad(cosR, sinR, [
      [r, 0],
      [hw0, 0],
      [hwJ, jambH],
      [r, jambH],
    ]);

    // 2. Left & Right upper flank strips (`y: jambH -> height`)
    pushFaceQuad(cosR, sinR, [
      [-hwJ, jambH],
      [-r, jambH],
      [-r, height],
      [-hwH, height],
    ]);
    pushFaceQuad(cosR, sinR, [
      [r, jambH],
      [hwJ, jambH],
      [hwH, height],
      [r, height],
    ]);

    // 3. Center spandrel directly above the semicircular arch (`x: -r -> +r`)
    for (let k = 0; k < arcSegs; k++) {
      const a0 = Math.PI - (k / arcSegs) * Math.PI;
      const a1 = Math.PI - ((k + 1) / arcSegs) * Math.PI;
      const x0 = Math.cos(a0) * r;
      const y0 = jambH + Math.sin(a0) * r;
      const x1 = Math.cos(a1) * r;
      const y1 = jambH + Math.sin(a1) * r;
      pushFaceQuad(cosR, sinR, [
        [x0, y0],
        [x1, y1],
        [x1, height],
        [x0, height],
      ]);
    }
  }

  // Top cap (+Y)
  const topBase = positions.length / 3;
  const topPts = [
    [-ht, height, ht],
    [ht, height, ht],
    [ht, height, -ht],
    [-ht, height, -ht],
  ];
  const uTop = Math.max(1, wTop * uvScale);
  for (const [x, y, z] of topPts) positions.push(x, y, z);
  uvs.push(0, 0, uTop, 0, uTop, uTop, 0, uTop);
  indices.push(topBase, topBase + 1, topBase + 2, topBase, topBase + 2, topBase + 3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Shared Sculpted Tang Lotus-Bud Balustrade Post Capital (`莲花宝珠望柱头`)
 */
function createLotusNewelCapitalGeometry(THREE, scale = 1.0) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14 * scale, 0.0),
    new THREE.Vector2(0.16 * scale, 0.04 * scale),
    new THREE.Vector2(0.11 * scale, 0.09 * scale),
    new THREE.Vector2(0.16 * scale, 0.16 * scale),
    new THREE.Vector2(0.14 * scale, 0.23 * scale),
    new THREE.Vector2(0.09 * scale, 0.29 * scale),
    new THREE.Vector2(0.03 * scale, 0.34 * scale),
    new THREE.Vector2(0.0, 0.36 * scale),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

/**
 * Authentic Tang Sloped Bluestone Staircase (`青石大踏道 + 斜坡垂带石 + 可选丹陛石与寻杖栏板`)
 * Extends outward along local `+Z` from `z = 0` (top edge at `y = height`) to `z = run` (ground `y = 0`).
 */
export function createSlopedStaircase(
  THREE,
  materials,
  {
    width = 7.4,
    height = 4.2,
    run = 7.6,
    steps = 16,
    hasDanbi = false,
    hasRail = true,
  } = {}
) {
  const g = new THREE.Group();
  const stepRun = run / steps;
  const stepRise = height / steps;

  // 1. Crisp stepped bluestone treads (`踏步条石`) with beveled nosing overhang
  const treadGeo = new THREE.BoxGeometry(width, stepRise * 1.02, stepRun + 0.08);
  const treadInst = new THREE.InstancedMesh(treadGeo, materials.bluestone, steps);
  const dummy = new THREE.Object3D();
  for (let s = 0; s < steps; s++) {
    const sh = height - s * stepRise;
    dummy.position.set(0, sh - stepRise * 0.5, (s + 0.5) * stepRun);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    treadInst.setMatrixAt(s, dummy.matrix);
  }
  treadInst.instanceMatrix.needsUpdate = true;
  treadInst.computeBoundingSphere();
  g.add(treadInst);

  // Solid sloped masonry under-carriage wedge (`踏道实心台基`) so no hollow gaps underneath
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(0, 0);
  bodyShape.lineTo(run, 0);
  bodyShape.lineTo(0, height);
  bodyShape.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: width - 0.12, bevelEnabled: false });
  bodyGeo.rotateY(-Math.PI * 0.5);
  bodyGeo.translate((width - 0.12) * 0.5, 0, 0);
  const bodyMesh = new THREE.Mesh(bodyGeo, materials.bluestoneDark);
  g.add(bodyMesh);

  // 2. True Diagonally-Sloped Cheek Walls (`斜坡垂带石` + 象眼暗面) on both flanks!
  const cheekW = Math.max(0.42, Math.min(0.62, width * 0.08));
  const cheekLip = 0.44;
  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(-0.18, 0);
  cheekShape.lineTo(run + 0.36, 0);
  cheekShape.lineTo(run + 0.36, cheekLip + 0.16);
  cheekShape.lineTo(-0.18, height + cheekLip);
  cheekShape.closePath();

  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
    depth: cheekW,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  cheekGeo.rotateY(-Math.PI * 0.5);

  const slopeAngle = Math.atan2(height, run);
  const slopeLen = Math.hypot(run + 0.35, height);
  const capGeo = new THREE.BoxGeometry(cheekW + 0.10, 0.14, slopeLen);
  const newelCapGeo = createLotusNewelCapitalGeometry(THREE, 1.08);

  for (const side of [-1, 1]) {
    const cx = side * (width * 0.5 + cheekW * 0.5);
    const cheek = new THREE.Mesh(cheekGeo, materials.bluestone);
    cheek.position.set(cx + cheekW * 0.5, 0, 0);
    g.add(cheek);

    // Molded sloped cheek coping cap (`垂带压面石`)
    const cap = new THREE.Mesh(capGeo, materials.bluestone);
    cap.position.set(cx, height * 0.5 + cheekLip + 0.04, run * 0.5 + 0.08);
    cap.rotation.x = slopeAngle;
    g.add(cap);

    // Sculpted bottom & top `望柱` newel posts with `莲花宝珠` lotus-bud capitals
    for (const [pz, py, postH] of [
      [run + 0.34, 0, cheekLip + 0.92],
      [-0.08, height, 1.05],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(cheekW * 0.88, postH, cheekW * 0.88), materials.bluestone);
      post.position.set(cx, py + postH * 0.5, pz);
      const lotus = new THREE.Mesh(newelCapGeo, materials.bluestone);
      lotus.position.set(cx, py + postH, pz);
      g.add(post, lotus);
    }

    // Sloped Tang handrail (`斜寻杖`) + intermediate baluster posts for grand staircases
    if (hasRail && height >= 2.0) {
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, slopeLen), materials.bluestone);
      railBar.position.set(cx, height * 0.5 + cheekLip + 0.62, run * 0.5 + 0.12);
      railBar.rotation.x = slopeAngle;
      g.add(railBar);

      const midCount = Math.max(2, Math.floor(run / 2.2));
      for (let m = 1; m < midCount; m++) {
        const f = m / midCount;
        const mp = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.72, 0.20), materials.bluestone);
        mp.position.set(cx, height * (1 - f) + cheekLip + 0.34, run * f + 0.12);
        const ml = new THREE.Mesh(newelCapGeo, materials.bluestone);
        ml.scale.setScalar(0.76);
        ml.position.set(cx, height * (1 - f) + cheekLip + 0.70, run * f + 0.12);
        g.add(mp, ml);
      }
    }
  }

  // 3. Optional Central Carved Tang Imperial Ramp (`青石宝相花丹陛石`)
  if (hasDanbi) {
    const danbiW = Math.min(2.35, width * 0.34);
    const danbiLen = Math.hypot(run, height);
    const danbiFrame = new THREE.Mesh(
      new THREE.BoxGeometry(danbiW + 0.24, 0.26, danbiLen + 0.08),
      materials.bluestoneDark
    );
    danbiFrame.position.set(0, height * 0.5 + 0.10, run * 0.5);
    danbiFrame.rotation.x = slopeAngle;
    g.add(danbiFrame);

    const danbiSlab = new THREE.Mesh(
      new THREE.PlaneGeometry(danbiW, danbiLen),
      materials.danbiRelief
    );
    danbiSlab.position.set(0, height * 0.5 + 0.24, run * 0.5);
    danbiSlab.rotation.x = -Math.PI * 0.5 + slopeAngle;
    g.add(danbiSlab);
  }

  return g;
}

/**
 * Sculpted High-Tang Owl-Tail Roof Finial (`盛唐鸱尾`)
 * Extruded crescent sweeping tail with dorsal serrations, inner scroll & gilded pearl crest.
 */
function createTangChiweiFinial(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const mat = materials.tangRidgeGrey;
  const gold = materials.gildedBronze;

  // Sculpted crescent body (`ExtrudeGeometry` in XY plane, inward toward `+X`)
  const shape = new THREE.Shape();
  shape.moveTo(-0.22, 0.0);
  shape.lineTo(0.32, 0.0);
  shape.quadraticCurveTo(0.24, 0.42, 0.18, 0.72);
  shape.quadraticCurveTo(0.18, 1.12, 0.48, 1.30);
  shape.quadraticCurveTo(0.56, 1.46, 0.34, 1.62);
  shape.quadraticCurveTo(0.02, 1.64, -0.18, 1.24);
  shape.quadraticCurveTo(-0.34, 0.76, -0.22, 0.0);

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -0.11);
  g.add(new THREE.Mesh(bodyGeo, mat));

  // Carved Tang outer dorsal feather-fins (`背鳍`)
  for (let i = 0; i < 5; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.11), mat);
    fin.position.set(-0.28 - Math.sin(i * 0.55) * 0.06, 0.28 + i * 0.24, 0);
    fin.rotation.z = 0.32 - i * 0.13;
    g.add(fin);
  }

  // Lower gripping collar & gilded Tang pearl crest (`宝珠饰`)
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.36), mat);
  collar.position.set(0.04, 0.12, 0);
  const crest = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), gold);
  crest.position.set(0.36, 1.66, 0);
  g.add(collar, crest);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Authentic High-Tang Swept Hipped Roof (`盛唐平缓出檐庑殿顶`)
 * Features concave 4-slope surface, exposed under-eave rafters (`圆椽`),
 * 3D tile ribs on ALL 4 slopes, circular `莲花瓦当` eave discs, `盛唐鸱尾` & corner ridge beasts.
 */
export function createTangWudianRoof(
  THREE,
  materials,
  { spanX = 20, spanZ = 12, height = 4.2, eaveOverhang = 2.1, cornerLift = 0.52, ridgeRatio = 0.56 } = {}
) {
  const g = new THREE.Group();
  const halfX = spanX * 0.5 + eaveOverhang;
  const halfZ = spanZ * 0.5 + eaveOverhang;
  const ridgeHalfX = Math.max(0.8, halfX * ridgeRatio - halfZ * 0.35);

  const roofY = (v, edgeDist) => {
    const sag = Math.pow(v, 1.44);
    const lift = Math.pow(Math.max(0, Math.min(1, edgeDist)), 2.2) * cornerLift * Math.pow(v, 1.65);
    return height * (1 - sag) + lift;
  };

  const segU = 14;
  const segV = 10;

  function buildSlope(isFrontBack, sign) {
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const s = u * 2 - 1;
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
        uvs.push(u * (isFrontBack ? 7 : 3.5), v * 3.5);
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

    return new THREE.Mesh(geo, materials.tangTile);
  }

  g.add(buildSlope(true, 1));
  g.add(buildSlope(true, -1));
  g.add(buildSlope(false, 1));
  g.add(buildSlope(false, -1));

  // Under-eave dark timber soffit board + exposed perimeter Tang eaves rafters (`圆椽`)
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(halfX * 1.92, 0.14, halfZ * 1.92),
    materials.tangTimberDark
  );
  soffit.position.y = 0.04;
  g.add(soffit);

  const dummy = new THREE.Object3D();
  const rafterMats = [];
  const rafterSpace = 0.58;
  const rxCount = Math.max(8, Math.floor((halfX * 1.88) / rafterSpace));
  const rzCount = Math.max(6, Math.floor((halfZ * 1.88) / rafterSpace));
  for (const sz of [-1, 1]) {
    for (let i = 0; i <= rxCount; i++) {
      const fx = -halfX * 0.94 + (i / rxCount) * halfX * 1.88;
      const eLift = Math.pow(Math.min(1, Math.abs(fx) / halfX), 2.2) * cornerLift * 0.72;
      dummy.position.set(fx, -0.02 + eLift, sz * (halfZ - eaveOverhang * 0.48));
      dummy.rotation.set(sz * 0.16, 0, 0);
      dummy.scale.set(1, 1, eaveOverhang * 1.02);
      dummy.updateMatrix();
      rafterMats.push(dummy.matrix.clone());
    }
  }
  for (const sx of [-1, 1]) {
    for (let i = 1; i < rzCount; i++) {
      const fz = -halfZ * 0.92 + (i / rzCount) * halfZ * 1.84;
      const eLift = Math.pow(Math.min(1, Math.abs(fz) / halfZ), 2.2) * cornerLift * 0.72;
      dummy.position.set(sx * (halfX - eaveOverhang * 0.48), -0.02 + eLift, fz);
      dummy.rotation.set(0, Math.PI * 0.5, -sx * 0.16);
      dummy.scale.set(1, 1, eaveOverhang * 1.02);
      dummy.updateMatrix();
      rafterMats.push(dummy.matrix.clone());
    }
  }
  if (rafterMats.length) {
    const rGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.0, 6);
    rGeo.rotateX(Math.PI * 0.5);
    const rInst = new THREE.InstancedMesh(rGeo, materials.tangTimberDark, rafterMats.length);
    rafterMats.forEach((m, idx) => rInst.setMatrixAt(idx, m));
    rInst.instanceMatrix.needsUpdate = true;
    rInst.computeBoundingSphere();
    g.add(rInst);
  }

  // 3D InstancedMesh Cylinder Tile Ribs (`筒瓦垄`) + Lotus `瓦当` Eave-End Discs on ALL 4 SLOPES!
  const ribMats = [];
  const wadangMats = [];
  const ribSpacing = 0.56;
  const frontCols = Math.max(10, Math.floor((halfX * 2) / ribSpacing));
  const sideCols = Math.max(6, Math.floor((halfZ * 2) / ribSpacing));

  const placeRibSegment = (x0, y0, z0, x1, y1, z1) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.25) return;
    dummy.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.05, (z0 + z1) * 0.5);
    dummy.lookAt(x1, y1 + 0.05, z1);
    dummy.scale.set(1, 1, len);
    dummy.updateMatrix();
    ribMats.push(dummy.matrix.clone());
  };

  // Front & Back slopes (2-segment curved ribs hugging concave roof)
  for (const zSign of [-1, 1]) {
    for (let i = 1; i < frontCols; i++) {
      const fx = -halfX + (i / frontCols) * halfX * 2;
      const fracX = Math.abs(fx) / halfX;
      const startV = Math.max(0, (Math.abs(fx) - ridgeHalfX) / Math.max(0.1, halfX - ridgeHalfX));
      if (startV >= 0.93) continue;
      const midV = (startV + 1) * 0.5;
      const y0 = roofY(startV, fracX);
      const yM = roofY(midV, fracX);
      const y1 = roofY(1.0, fracX);
      placeRibSegment(fx, y0, zSign * halfZ * startV, fx, yM, zSign * halfZ * midV);
      placeRibSegment(fx, yM, zSign * halfZ * midV, fx, y1, zSign * halfZ);

      // Lotus `瓦当` disc at eave mouth
      dummy.position.set(fx, y1 + 0.03, zSign * (halfZ + 0.03));
      dummy.rotation.set(0, zSign > 0 ? 0 : Math.PI, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());
    }
  }

  // East & West hipped slopes (also with 3D tile ribs & `瓦当`!)
  for (const xSign of [-1, 1]) {
    for (let i = 1; i < sideCols; i++) {
      const fz = -halfZ + (i / sideCols) * halfZ * 2;
      const fracZ = Math.abs(fz) / halfZ;
      const startV = fracZ;
      if (startV >= 0.93) continue;
      const midV = (startV + 1) * 0.5;
      const x0 = xSign * (ridgeHalfX + (halfX - ridgeHalfX) * startV);
      const xM = xSign * (ridgeHalfX + (halfX - ridgeHalfX) * midV);
      const x1 = xSign * halfX;
      const y0 = roofY(startV, fracZ);
      const yM = roofY(midV, fracZ);
      const y1 = roofY(1.0, fracZ);
      placeRibSegment(x0, y0, fz, xM, yM, fz);
      placeRibSegment(xM, yM, fz, x1, y1, fz);

      dummy.position.set(xSign * (halfX + 0.03), y1 + 0.03, fz);
      dummy.rotation.set(0, xSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());
    }
  }

  if (ribMats.length > 0) {
    const ribGeo = new THREE.CylinderGeometry(0.062, 0.062, 1.0, 6);
    ribGeo.rotateX(Math.PI * 0.5);
    const ribInst = new THREE.InstancedMesh(ribGeo, materials.tangTileRib, ribMats.length);
    ribMats.forEach((m, idx) => ribInst.setMatrixAt(idx, m));
    ribInst.instanceMatrix.needsUpdate = true;
    ribInst.computeBoundingSphere();
    g.add(ribInst);
  }

  if (wadangMats.length > 0) {
    const wdGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.06, 10);
    wdGeo.rotateX(Math.PI * 0.5);
    const wdInst = new THREE.InstancedMesh(wdGeo, materials.tangWadang, wadangMats.length);
    wadangMats.forEach((m, idx) => wdInst.setMatrixAt(idx, m));
    wdInst.instanceMatrix.needsUpdate = true;
    wdInst.computeBoundingSphere();
    g.add(wdInst);
  }

  // Main Ridge (`正脊`) with decorative top coping + Twin Sculpted `盛唐鸱尾` Finials
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeHalfX * 2 + 0.44, 0.36, 0.34),
    materials.tangRidgeGrey
  );
  mainRidge.position.set(0, height + 0.16, 0);
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeHalfX * 2 + 0.56, 0.12, 0.44),
    materials.tangTileRib
  );
  ridgeCap.position.set(0, height + 0.36, 0);
  g.add(mainRidge, ridgeCap);

  const chiweiScale = Math.max(0.68, Math.min(1.28, spanX / 19));
  const chiweiW = createTangChiweiFinial(THREE, materials, chiweiScale);
  chiweiW.position.set(-ridgeHalfX - 0.04, height + 0.24, 0);
  g.add(chiweiW);

  const chiweiE = createTangChiweiFinial(THREE, materials, chiweiScale);
  chiweiE.position.set(ridgeHalfX + 0.04, height + 0.24, 0);
  chiweiE.rotation.y = Math.PI;
  g.add(chiweiE);

  // 4 Swept Hip Ridges (`四条垂脊`) + Sculpted Corner Beasts (`垂兽 / 仙人走兽`)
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
      const ridgeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.14, 7, false);
      g.add(new THREE.Mesh(ridgeGeo, materials.tangRidgeGrey));

      // Corner upturned tip & 3 small Tang roof ridge ornaments (`蹲兽`)
      for (let b = 0; b < 3; b++) {
        const t = 0.78 + b * 0.095;
        const bx = sx * (ridgeHalfX + (halfX - ridgeHalfX) * t);
        const bz = sz * (halfZ * t);
        const by = roofY(t, 1.0) + 0.32;
        const ornament = new THREE.Mesh(
          new THREE.ConeGeometry(0.08 + (2 - b) * 0.02, 0.28 + (2 - b) * 0.06, 6),
          materials.tangRidgeGrey
        );
        ornament.position.set(bx, by, bz);
        g.add(ornament);
      }
    }
  }

  return g;
}

/**
 * High-Tang Muscular `五铺作偷心造斗栱` Bracket Belt (Batched via InstancedMesh)
 * Features `栌斗`, `泥道栱`, `散斗`, twin projecting `华栱`, angled `下昂` beak & `撩檐枋`.
 */
export function createTangDougongBelt(
  THREE,
  materials,
  { spanX, spanZ, y, countX = 8, countZ = 4, scale = 1.0 } = {}
) {
  const g = new THREE.Group();
  const crimsonMats = [];
  const timberMats = [];
  const dummy = new THREE.Object3D();

  const hx = spanX * 0.5;
  const hz = spanZ * 0.5;

  const pushBox = (arr, x, by, z, rotY, sx, sy, sz, tiltX = 0) => {
    dummy.position.set(x, by, z);
    dummy.rotation.set(0, rotY, 0);
    if (tiltX !== 0) dummy.rotateX(tiltX);
    dummy.scale.set(sx * scale, sy * scale, sz * scale);
    dummy.updateMatrix();
    arr.push(dummy.matrix.clone());
  };

  const pushBracket = (x, z, rotY) => {
    const nx = Math.sin(rotY);
    const nz = Math.cos(rotY);
    // 1. Massive Tang `栌斗` capital block
    pushBox(crimsonMats, x, y, z, rotY, 0.48, 0.28, 0.48);
    // 2. Transverse `泥道栱` arm + twin `散斗` sub-blocks
    pushBox(timberMats, x, y + 0.22 * scale, z, rotY, 1.24, 0.18, 0.30);
    for (const side of [-0.46, 0.46]) {
      const tx = x + Math.cos(rotY) * side * scale;
      const tz = z - Math.sin(rotY) * side * scale;
      pushBox(crimsonMats, tx, y + 0.36 * scale, tz, rotY, 0.22, 0.14, 0.24);
    }
    // 3. Lower & upper outward projecting `华栱` arms
    pushBox(timberMats, x + nx * 0.24 * scale, y + 0.28 * scale, z + nz * 0.24 * scale, rotY, 0.28, 0.20, 1.18);
    pushBox(crimsonMats, x + nx * 0.56 * scale, y + 0.42 * scale, z + nz * 0.56 * scale, rotY, 0.28, 0.16, 0.28);
    // 4. Cantilevered Tang `下昂` angled beak-arm
    pushBox(timberMats, x + nx * 0.58 * scale, y + 0.54 * scale, z + nz * 0.58 * scale, rotY, 0.24, 0.18, 1.48, 0.22);
    // 5. Upper `令栱` & `撩檐枋` cap block
    pushBox(crimsonMats, x + nx * 0.72 * scale, y + 0.64 * scale, z + nz * 0.72 * scale, rotY, 1.38, 0.18, 0.36);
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
  const blockInst = new THREE.InstancedMesh(boxGeo, materials.tangCrimson, crimsonMats.length);
  crimsonMats.forEach((m, idx) => blockInst.setMatrixAt(idx, m));
  blockInst.instanceMatrix.needsUpdate = true;
  blockInst.computeBoundingSphere();

  const armInst = new THREE.InstancedMesh(boxGeo, materials.tangTimberDark, timberMats.length);
  timberMats.forEach((m, idx) => armInst.setMatrixAt(idx, m));
  armInst.instanceMatrix.needsUpdate = true;
  armInst.computeBoundingSphere();

  g.add(blockInst, armInst);
  return g;
}

/**
 * Framed Tilted Calligraphic Monastery Plaque (`华带鎏金匾额`)
 */
function createFramedPlaque(THREE, materials, plaqueMat, w = 3.6, h = 1.48) {
  const g = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.16), materials.tangTimberDark);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), plaqueMat);
  face.position.z = 0.086;

  // Sculpted gilded corner mounts (`鎏金边条`)
  for (const sy of [-1, 1]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.30, 0.10, 0.20), materials.gildedBronze);
    bar.position.y = sy * (h * 0.5 + 0.09);
    g.add(bar);
  }
  for (const sx of [-1, 1]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.10, h + 0.28, 0.20), materials.gildedBronze);
    bar.position.x = sx * (w * 0.5 + 0.09);
    g.add(bar);
    // Suspension chains / mounting brackets
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.65, 6), materials.ironChain);
    strut.position.set(sx * (w * 0.34), h * 0.5 + 0.28, -0.14);
    strut.rotation.x = 0.35;
    g.add(strut);
  }

  g.add(back, face);
  // Traditional slight downward tilt for ground-level legibility
  g.rotation.x = 0.16;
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
    hasDanbi = false,
    hasBalustrade = false,
    openGround = false,
  } = {}
) {
  const g = new THREE.Group();

  // 1. Multi-Tier `须弥座` Sumeru Platform (`圭脚 + 束腰 + 砖台 + 青石压顶`)
  const platW = spanX + 4.8;
  const platD = spanZ + 4.8;
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(platW + 0.45, 0.32, platD + 0.45), materials.bluestoneDark);
  skirt.position.y = 0.16;
  const waist = new THREE.Mesh(
    new THREE.BoxGeometry(platW - 0.16, Math.max(0.4, platformH - 0.52), platD - 0.16),
    materials.plinthBrick
  );
  waist.position.y = 0.32 + Math.max(0.4, platformH - 0.52) * 0.5;
  const upperBand = new THREE.Mesh(new THREE.BoxGeometry(platW + 0.18, 0.24, platD + 0.18), materials.bluestoneDark);
  upperBand.position.y = platformH - 0.10;
  const platCap = new THREE.Mesh(new THREE.BoxGeometry(platW + 0.42, 0.20, platD + 0.42), materials.bluestone);
  platCap.position.y = platformH + 0.06;
  g.add(skirt, waist, upperBand, platCap);

  // True Sloped Bluestone Staircases (`斜坡垂带石踏道`)
  const stairW = Math.min(7.2, spanX * 0.34);
  if (hasFrontStairs) {
    const st = createSlopedStaircase(THREE, materials, {
      width: stairW,
      height: platformH + 0.10,
      run: platformH * 1.95,
      steps: Math.max(6, Math.round(platformH * 4.5)),
      hasDanbi,
      hasRail: platformH >= 1.5,
    });
    st.position.set(0, 0, platD * 0.5 + 0.08);
    g.add(st);
  }
  if (hasBackStairs) {
    const st = createSlopedStaircase(THREE, materials, {
      width: stairW,
      height: platformH + 0.10,
      run: platformH * 1.85,
      steps: Math.max(5, Math.round(platformH * 4)),
      hasDanbi: false,
      hasRail: false,
    });
    st.position.set(0, 0, -(platD * 0.5 + 0.08));
    st.rotation.y = Math.PI;
    g.add(st);
  }

  // Optional Perimeter Tang Stone Balustrades around Terrace
  const floorY = platformH + 0.16;
  if (hasBalustrade) {
    const bx = platW * 0.5 - 0.18;
    const bz = platD * 0.5 - 0.18;
    const gap = stairW * 0.5 + 0.65;
    if (hasFrontStairs) {
      g.add(
        createTangStoneBalustrade(THREE, materials, { startX: -bx, startZ: bz, endX: -gap, endZ: bz, y: floorY, spacing: 1.8 }),
        createTangStoneBalustrade(THREE, materials, { startX: gap, startZ: bz, endX: bx, endZ: bz, y: floorY, spacing: 1.8 })
      );
    } else {
      g.add(createTangStoneBalustrade(THREE, materials, { startX: -bx, startZ: bz, endX: bx, endZ: bz, y: floorY, spacing: 1.8 }));
    }
    if (hasBackStairs) {
      g.add(
        createTangStoneBalustrade(THREE, materials, { startX: -bx, startZ: -bz, endX: -gap, endZ: -bz, y: floorY, spacing: 1.8 }),
        createTangStoneBalustrade(THREE, materials, { startX: gap, startZ: -bz, endX: bx, endZ: -bz, y: floorY, spacing: 1.8 })
      );
    } else {
      g.add(createTangStoneBalustrade(THREE, materials, { startX: -bx, startZ: -bz, endX: bx, endZ: -bz, y: floorY, spacing: 1.8 }));
    }
    g.add(
      createTangStoneBalustrade(THREE, materials, { startX: -bx, startZ: -bz, endX: -bx, endZ: bz, y: floorY, spacing: 1.8 }),
      createTangStoneBalustrade(THREE, materials, { startX: bx, startZ: -bz, endX: bx, endZ: bz, y: floorY, spacing: 1.8 })
    );
  }

  // 2. Perimeter Stout Tang Crimson Columns + Turned Stone `覆盆柱础` Bases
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

  // Turned `覆盆柱础` lotus-bowl stone base
  const basePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.48, 0.0),
    new THREE.Vector2(0.48, 0.10),
    new THREE.Vector2(0.44, 0.16),
    new THREE.Vector2(0.38, 0.25),
    new THREE.Vector2(0.32, 0.30),
    new THREE.Vector2(0.0, 0.30),
  ];
  const baseGeo = new THREE.LatheGeometry(basePts, 12);
  const colGeo = new THREE.CylinderGeometry(0.25, 0.30, colH - 0.12, 12);
  const colInst = new THREE.InstancedMesh(colGeo, materials.tangCrimson, colPositions.length);
  const baseInst = new THREE.InstancedMesh(baseGeo, materials.bluestone, colPositions.length);
  const dummy = new THREE.Object3D();

  colPositions.forEach(([cx, cz], idx) => {
    dummy.position.set(cx, floorY + 0.12 + (colH - 0.12) * 0.5, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    colInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, floorY, cz);
    dummy.updateMatrix();
    baseInst.setMatrixAt(idx, dummy.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  baseInst.instanceMatrix.needsUpdate = true;
  baseInst.computeBoundingSphere();
  g.add(colInst, baseInst);

  // Double horizontal crimson architraves (`阑额` + `普拍枋`)
  for (const sz of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.56, 0.44, 0.34), materials.tangCrimson);
    beam.position.set(0, floorY + colH - 0.20, sz * hz);
    const pupai = new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.68, 0.16, 0.44), materials.tangTimberDark);
    pupai.position.set(0, floorY + colH + 0.06, sz * hz);
    g.add(beam, pupai);
  }
  for (const sx of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, spanZ + 0.56), materials.tangCrimson);
    beam.position.set(sx * hx, floorY + colH - 0.20, 0);
    const pupai = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, spanZ + 0.68), materials.tangTimberDark);
    pupai.position.set(sx * hx, floorY + colH + 0.06, 0);
    g.add(beam, pupai);
  }

  // 3. Recessed White Lime Walls, Panelled Crimson `板门` Doors & Framed `直棂窗` Windows
  if (!openGround) {
    const wallW = spanX - 1.5;
    const wallD = spanZ - 1.65;
    // Lower stone wall dado (`墙裙青石勒脚`) + white lime plaster core
    const dado = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.08, 0.68, wallD + 0.08), materials.bluestoneDark);
    dado.position.y = floorY + 0.34;
    const wallCore = new THREE.Mesh(new THREE.BoxGeometry(wallW, colH - 0.22, wallD), materials.tangPlasterWall);
    wallCore.position.y = floorY + (colH - 0.22) * 0.5;
    g.add(dado, wallCore);

    const bayW = spanX / baysX;
    for (let ix = 0; ix < baysX; ix++) {
      const bx = -hx + (ix + 0.5) * bayW;
      const isCenter = Math.abs(bx) < bayW * 0.6;
      for (const sz of [-1, 1]) {
        const faceZ = sz * (wallD * 0.5 + 0.04);
        if (isCenter) {
          // Deeply framed double-leaf Tang temple doors (`朱漆乳钉板门`) + stone threshold
          const doorW = bayW * 0.64;
          const doorH = colH * 0.68;
          const frame = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.32, doorH + 0.20, 0.22), materials.tangCrimson);
          frame.position.set(bx, floorY + doorH * 0.5 + 0.06, faceZ);
          const door = new THREE.Mesh(new THREE.PlaneGeometry(doorW, doorH), materials.tangDoorPanel);
          door.position.set(bx, floorY + doorH * 0.5 + 0.04, faceZ + sz * 0.118);
          if (sz < 0) door.rotation.y = Math.PI;
          const threshold = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.55, 0.18, 0.42), materials.bluestone);
          threshold.position.set(bx, floorY + 0.09, faceZ + sz * 0.10);
          const transom = new THREE.Mesh(
            new THREE.BoxGeometry(doorW + 0.12, colH * 0.18, 0.18),
            materials.latticeWindow
          );
          transom.position.set(bx, floorY + doorH + colH * 0.13, faceZ + sz * 0.03);
          g.add(frame, door, threshold, transom);
        } else {
          // Framed Tang `直棂窗` with projecting crimson sill & head trim
          const winW = bayW * 0.60;
          const winH = colH * 0.46;
          const winY = floorY + colH * 0.55;
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.22, winH + 0.22, 0.20), materials.tangCrimson);
          wFrame.position.set(bx, winY, faceZ);
          const wSill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.34, 0.12, 0.30), materials.tangTimberDark);
          wSill.position.set(bx, winY - winH * 0.5 - 0.10, faceZ + sz * 0.04);
          const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.24), materials.latticeWindow);
          win.position.set(bx, winY, faceZ + sz * 0.01);
          g.add(wFrame, wSill, win);
        }
      }
    }
  }

  // 4. High-Tang `五铺作斗栱` & Roof System
  const dgY = floorY + colH + 0.14;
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
    const lowerRoof = createTangWudianRoof(THREE, materials, {
      spanX,
      spanZ,
      height: 2.35,
      eaveOverhang: 2.30,
      cornerLift: 0.48,
      ridgeRatio: 0.74,
    });
    lowerRoof.position.y = dgY + 0.62;
    g.add(lowerRoof);

    // Upper Clerestory Story (`上檐明间`)
    const upX = spanX * 0.72;
    const upZ = spanZ * 0.66;
    const upH = 3.20;
    const upBaseY = dgY + 2.42;
    const upWall = new THREE.Mesh(new THREE.BoxGeometry(upX - 0.4, upH, upZ - 0.4), materials.tangPlasterWall);
    upWall.position.y = upBaseY + upH * 0.5;
    g.add(upWall);

    const upBand = new THREE.Mesh(new THREE.BoxGeometry(upX * 0.80, upH * 0.44, upZ + 0.05), materials.latticeWindow);
    upBand.position.y = upBaseY + upH * 0.52;
    g.add(upBand);

    for (const sx of [-1, -0.5, 0, 0.5, 1]) {
      for (const sz of [-1, 1]) {
        const uc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, upH, 10), materials.tangCrimson);
        uc.position.set(sx * upX * 0.47, upBaseY + upH * 0.5, sz * upZ * 0.48);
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
        scale: 0.86,
      })
    );

    const upperRoof = createTangWudianRoof(THREE, materials, {
      spanX: upX,
      spanZ: upZ,
      height: 4.25,
      eaveOverhang: 2.20,
      cornerLift: 0.58,
      ridgeRatio: 0.56,
    });
    upperRoof.position.y = upDgY + 0.58;
    g.add(upperRoof);

    if (plaqueMat) {
      const plaque = createFramedPlaque(THREE, materials, plaqueMat, 3.8, 1.52);
      plaque.position.set(0, upDgY - 0.30, upZ * 0.5 + 0.78);
      g.add(plaque);
    }
  } else {
    const mainRoof = createTangWudianRoof(THREE, materials, {
      spanX,
      spanZ,
      height: Math.max(2.9, spanZ * 0.35),
      eaveOverhang: 2.02,
      cornerLift: 0.48,
      ridgeRatio: 0.58,
    });
    mainRoof.position.y = dgY + 0.58;
    g.add(mainRoof);

    if (plaqueMat) {
      const plaque = createFramedPlaque(THREE, materials, plaqueMat, 3.3, 1.34);
      plaque.position.set(0, dgY - 0.14, spanZ * 0.5 + 0.72);
      g.add(plaque);
    }
  }

  enableShadows(g);
  return g;
}

/**
 * Shared Sculpted Tang Cast-Bronze Corner Wind-Bell (`盛唐四角铜风铎`)
 */
function createTangWindBell(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 6), materials.ironChain);
  hook.position.y = -0.09;

  // Flared Tang bronze bell body (`LatheGeometry`)
  const bellPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.07, -0.02),
    new THREE.Vector2(0.10, -0.14),
    new THREE.Vector2(0.145, -0.32),
    new THREE.Vector2(0.175, -0.38),
    new THREE.Vector2(0.145, -0.38),
    new THREE.Vector2(0.09, -0.16),
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 12), materials.agedBronze);
  bell.position.y = -0.16;

  // Gilded clapper rod & leaf-shaped wind-catcher vane (`风板`)
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6), materials.gildedBronze);
  rod.position.y = -0.50;
  const vaneShape = new THREE.Shape();
  vaneShape.moveTo(0, 0);
  vaneShape.quadraticCurveTo(0.13, -0.10, 0.09, -0.26);
  vaneShape.lineTo(0, -0.34);
  vaneShape.lineTo(-0.09, -0.26);
  vaneShape.quadraticCurveTo(-0.13, -0.10, 0, 0);
  const vaneGeo = new THREE.ExtrudeGeometry(vaneShape, { depth: 0.02, bevelEnabled: false });
  vaneGeo.translate(0, 0, -0.01);
  const vane = new THREE.Mesh(vaneGeo, materials.gildedBronze);
  vane.position.y = -0.56;

  g.add(hook, bell, rod, vane);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Helper to create a true Semicircular UV-mapped Tympanum (`半圆形青石门楣`)
 * so the engraved `阿弥陀佛说法图` fits cleanly inside the brick arch lunette with zero clipping!
 */
function createSemicircleTympanumGeometry(THREE, radius, segments = 28) {
  const positions = [0, 0, 0];
  const uvs = [0.5, 0.04];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI; // 0 (right) -> PI (left)
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    positions.push(x, y, 0);
    // Map semicircle cleanly onto [0.03..0.97] x [0.04..0.96] of the carved lintel texture
    uvs.push(0.5 + Math.cos(a) * 0.47, 0.04 + Math.sin(a) * 0.92);
  }
  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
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
 * SIGNATURE MASTERPIECE: Single Story of Xi'an Giant Wild Goose Pagoda (`大雁塔七层方形楼阁砖砌仿木单层`)
 * Upgraded details on EVERY layer:
 *   - True battered square brick core (`收分棱台`) + brick `地栿` base molding & `柱础` plinths
 *   - Inclined `隐出倚柱` pilasters, double `阑额 / 普拍枋` beams & authentic `一斗三升` brick brackets (`斗栱`)
 *   - Deep 3D barrel-vaulted double-voussoir arched portals (`重券砖拱门洞`) with wedge voussoirs & keystone,
 *     true semicircular 1F carved bluestone `阿弥陀佛说法图` tympanum, recessed double Tang doors, stone guard bases,
 *     and recessed 2F–7F stairwell balconies & warm lattice windows
 *   - 9-course `正反叠涩` corbelled brick eaves + dual-course 45° `菱角牙子` sawtooth dentil bricks
 *   - Curved concave Tang clay-tile rain skirt (`弧面青瓦披水檐`), 3D tile ribs, `莲花瓦当` discs,
 *     upturned corner hip ridges & `LatheGeometry` corner bronze wind-bells (`四角铜风铎`)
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

  const batterSlope = ((widthBottom - widthTop) * 0.5) / height;
  const batterTilt = Math.atan(batterSlope);
  const eaveZoneH = Math.max(1.52, Math.min(2.10, height * 0.235));
  const wallH = height - eaveZoneH;
  const wAtEave = widthBottom - (widthBottom - widthTop) * (wallH / height);

  const doorW = Math.max(1.90, Math.min(3.65, widthBottom * 0.155));
  const doorH = Math.max(2.75, Math.min(5.25, wallH * 0.55));
  const archR = doorW * 0.5;
  const jambH = doorH - archR;

  // 1. Battered Square Tang Kiln-Brick Wall Core with REAL Arched Portal Openings on All 4 Faces!
  const wallGeo = createBatteredPagodaWallWithPortalsGeometry(THREE, widthBottom, wAtEave, wallH, {
    portalW: doorW,
    jambH,
    archR,
    uvScale: 0.25,
  });
  const wallMesh = new THREE.Mesh(wallGeo, materials.pagodaBrick);
  g.add(wallMesh);

  // 2. Brick Imitation-Timber Architecture (`隐出倚柱 + 柱础 + 阑额 + 普拍枋 + 一斗三升砖雕斗栱`) on ALL 4 Faces
  const pilasterMats = [];
  const shadowTrimMats = [];
  const bracketMats = [];
  const dentilMats = [];
  const tileRibMats = [];
  const wadangMats = [];
  const dummy = new THREE.Object3D();

  const halfBot = widthBottom * 0.5;
  const halfMid = (widthBottom + wAtEave) * 0.25;
  const halfTopWall = wAtEave * 0.5;
  const pilasterH = wallH - 0.56;
  const pilasterW = Math.max(0.28, widthBottom * 0.0165);
  const pilasterD = 0.26;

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

    const spanMid = wAtEave * 0.5 + (widthBottom - wAtEave) * 0.25;

    // Vertical Brick Pilasters (`倚柱`) + `柱础` base blocks + `一斗三升` brick Dougong
    for (let i = 0; i <= bays; i++) {
      const frac = i / bays - 0.5;
      const lxBot = frac * (widthBottom * 0.965);
      const lxMid = frac * (spanMid * 1.94);
      const lxTop = frac * (wAtEave * 0.965);
      const isCorner = i === 0 || i === bays;

      // Pilaster shaft tilted smoothly along wall batter
      pilasterMats.push(
        placeOnFace(
          lxMid,
          wallH * 0.5 - 0.08,
          halfMid + 0.05,
          isCorner ? pilasterW * 1.62 : pilasterW,
          pilasterH,
          isCorner ? pilasterD * 1.42 : pilasterD,
          -batterTilt
        )
      );

      // Brick `柱础` base plinth block at bottom of each pilaster
      shadowTrimMats.push(
        placeOnFace(
          lxBot,
          0.34,
          halfBot + 0.08,
          isCorner ? pilasterW * 2.1 : pilasterW * 1.45,
          0.26,
          pilasterD * 1.35
        )
      );

      // Authentic Tang `一斗三升` brick-carved Dougong crowning each pilaster:
      // 1) `栌斗` capital block
      bracketMats.push(
        placeOnFace(lxTop, wallH - 0.36, halfTopWall + 0.14, pilasterW * 1.85, 0.22, 0.34)
      );
      // 2) `泥道栱` horizontal brick bracket arm
      bracketMats.push(
        placeOnFace(lxTop, wallH - 0.16, halfTopWall + 0.22, pilasterW * 3.5, 0.18, 0.42)
      );
      // 3) Three `散斗` sub-blocks (`三升`) on top of the bracket arm
      for (const dOff of [-1.25, 0, 1.25]) {
        shadowTrimMats.push(
          placeOnFace(
            lxTop + dOff * pilasterW,
            wallH + 0.01,
            halfTopWall + 0.28,
            pilasterW * 0.78,
            0.15,
            0.46
          )
        );
      }

      // Inter-columnar `补间铺作` (`间斗`) centered in every bay between pilasters!
      if (i < bays) {
        const nextFrac = (i + 1) / bays - 0.5;
        const midBayX = ((frac + nextFrac) * 0.5) * (wAtEave * 0.965);
        bracketMats.push(
          placeOnFace(midBayX, wallH - 0.18, halfTopWall + 0.18, pilasterW * 1.5, 0.16, 0.32)
        );
        shadowTrimMats.push(
          placeOnFace(midBayX, wallH - 0.02, halfTopWall + 0.24, pilasterW * 2.1, 0.14, 0.38)
        );
      }
    }

    // Horizontal Brick `阑额` Architrave + `普拍枋` Tie-Beam + `地栿` Sill Band
    pilasterMats.push(
      placeOnFace(0, wallH - 0.56, halfTopWall + 0.08, wAtEave + 0.26, 0.34, 0.22)
    );
    shadowTrimMats.push(
      placeOnFace(0, wallH - 0.36, halfTopWall + 0.11, wAtEave + 0.34, 0.14, 0.28)
    );
    pilasterMats.push(
      placeOnFace(0, 0.18, halfBot + 0.06, widthBottom + 0.22, 0.34, 0.22)
    );

    // 3. Deeply Recessed 3D Barrel-Vaulted Semicircular Arched Doorway (`四面重券拱门洞`)
    const doorGroup = new THREE.Group();
    doorGroup.rotation.y = faceRotY;

    const zAtY = (y) => halfBot - batterSlope * y;
    const zFront = zAtY(jambH * 0.5);
    const zArchMid = zAtY(jambH + archR * 0.55);
    const tunnelDepth = hasCarvedLintels ? 1.45 : 1.05;
    const zBack = zArchMid - tunnelDepth;

    // Outer recessed brick/stone portal surround (`门洞外框`) tilted along the battered facade
    const jambMat = hasCarvedLintels ? materials.bluestoneDark : materials.pagodaBrickTrim;
    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.36, jambH, 0.36), jambMat);
      jamb.position.set(side * (doorW * 0.5 + 0.17), jambH * 0.5, zFront + 0.04);
      jamb.rotation.x = -batterTilt;
      doorGroup.add(jamb);

      // Deep splayed brick interior reveal wall (`券洞深壁`) extending smoothly from front edge to back chamber
      const wallDepth = zAtY(0) - zBack + 0.12;
      const revealWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, jambH + 0.08, wallDepth),
        materials.pagodaBrickShadow
      );
      revealWall.position.set(side * (doorW * 0.5 + 0.04), jambH * 0.5, (zAtY(0) + zBack) * 0.5);
      doorGroup.add(revealWall);
    }

    // True Cylindrical Barrel-Vault Ceiling (`半圆券洞顶`) bridging through wall thickness
    const vaultLen = zAtY(jambH) - zBack + 0.10;
    const vaultGeo = new THREE.CylinderGeometry(archR, archR, vaultLen, 20, 1, true, 0, Math.PI);
    vaultGeo.rotateZ(Math.PI * 0.5);
    vaultGeo.rotateY(Math.PI * 0.5);
    const vaultMesh = new THREE.Mesh(vaultGeo, materials.pagodaBrickShadow);
    vaultMesh.material.side = THREE.DoubleSide;
    vaultMesh.position.set(0, jambH, (zAtY(jambH) + zBack) * 0.5);
    doorGroup.add(vaultMesh);

    // Articulated Concentric Double-Ring Brick Voussoir Arch (`重券砖拱块 + 拱心石`) batched in InstancedMesh!
    const voussoirCount = 13;
    const placeArchBlock = (arr, lx, ly, lz, sx, sy, sz, rotZ) => {
      const wx = lx * cosR + lz * sinR;
      const wz = -lx * sinR + lz * cosR;
      dummy.position.set(wx, ly, wz);
      dummy.rotation.set(0, faceRotY, 0);
      dummy.rotateZ(rotZ);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      arr.push(dummy.matrix.clone());
    };
    for (let v = 0; v < voussoirCount; v++) {
      const a = ((v + 0.5) / voussoirCount) * Math.PI;
      const isKeystone = v === Math.floor(voussoirCount / 2);
      const vx = Math.cos(a) * (archR + 0.15);
      const vy = jambH + Math.sin(a) * (archR + 0.15);
      placeArchBlock(
        v % 2 === 0 ? pilasterMats : shadowTrimMats,
        vx,
        vy,
        zAtY(vy) + (isKeystone ? 0.11 : 0.05),
        isKeystone ? 0.34 : 0.24,
        isKeystone ? 0.44 : 0.34,
        isKeystone ? 0.38 : 0.28,
        a - Math.PI * 0.5
      );

      const ox = Math.cos(a) * (archR + 0.39);
      const oy = jambH + Math.sin(a) * (archR + 0.39);
      placeArchBlock(
        pilasterMats,
        ox,
        oy,
        zAtY(oy) + 0.03,
        0.28,
        0.20,
        0.20,
        a - Math.PI * 0.5
      );
    }

    // Deep dark interior chamber backing
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.1, jambH + 0.1, 0.18), materials.vaultDark);
    backWall.position.set(0, jambH * 0.5, zBack);
    const backArch = new THREE.Mesh(new THREE.CircleGeometry(archR + 0.04, 18, 0, Math.PI), materials.vaultDark);
    backArch.position.set(0, jambH, zBack + 0.10);
    doorGroup.add(backWall, backArch);

    if (hasCarvedLintels) {
      // 1F SIGNATURE: True Semicircular Engraved Bluestone Tympanum (`西门楣阿弥陀佛说法图` & 四面石门楣)
      const tympZ = zAtY(jambH + archR * 0.5) - 0.18;
      const tympGeo = createSemicircleTympanumGeometry(THREE, archR - 0.02, 28);
      const tympMesh = new THREE.Mesh(tympGeo, materials.carvedLintel);
      tympMesh.position.set(0, jambH, tympZ);
      doorGroup.add(tympMesh);

      // Carved horizontal bluestone lintel beam (`青石门额`) directly beneath the semicircular tympanum
      const lintelBeam = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.52, 0.32, 0.44), materials.bluestoneDark);
      lintelBeam.position.set(0, jambH - 0.12, tympZ + 0.06);
      doorGroup.add(lintelBeam);

      // Deeply recessed Double-Leaf Tang Temple Doors (`朱漆乳钉大门`), slightly ajar revealing warm interior glow!
      const leafW = doorW * 0.46;
      const leafH = jambH - 0.34;
      const doorPlaneZ = tympZ - 0.24;
      for (const side of [-1, 1]) {
        const pivot = new THREE.Group();
        pivot.position.set(side * (doorW * 0.48), 0.24, doorPlaneZ);
        pivot.rotation.y = face === 0 ? -side * 0.32 : -side * 0.10;
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.12), materials.tangDoorPanel);
        leaf.position.set(-side * leafW * 0.5, leafH * 0.5, 0);
        pivot.add(leaf);
        doorGroup.add(pivot);
      }

      // Warm sanctuary lantern glow peeking from inside the ajar 1F portal
      const innerGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(doorW * 0.60, leafH * 0.86),
        materials.latticeWindow
      );
      innerGlow.position.set(0, leafH * 0.5 + 0.24, zBack + 0.16);
      doorGroup.add(innerGlow);

      // Stepped Bluestone Threshold (`青石门槛`) + Twin Carved `门枕石 / 抱鼓石` Door Guard Stones
      const sillZ = zAtY(0);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(doorW + 1.35, 0.32, 1.35), materials.bluestone);
      sill.position.set(0, 0.16, sillZ + 0.15);
      doorGroup.add(sill);

      for (const side of [-1, 1]) {
        const guardBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.72), materials.bluestone);
        guardBase.position.set(side * (doorW * 0.5 + 0.32), 0.52, sillZ + 0.38);
        const guardDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 12), materials.bluestone);
        guardDrum.rotation.z = Math.PI * 0.5;
        guardDrum.position.set(side * (doorW * 0.5 + 0.32), 0.80, sillZ + 0.48);
        doorGroup.add(guardBase, guardDrum);
      }
    } else {
      // 2F–7F: Deeply recessed warm Tang arched stairwell screen + low viewing guardrail (`塔室格扇与扶栏`)
      const glowPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(doorW * 0.84, jambH * 0.90),
        materials.latticeWindow
      );
      glowPanel.position.set(0, jambH * 0.48, zBack + 0.18);
      doorGroup.add(glowPanel);

      const archLattice = new THREE.Mesh(
        new THREE.CircleGeometry(archR * 0.90, 18, 0, Math.PI),
        materials.latticeWindow
      );
      archLattice.position.set(0, jambH, zBack + 0.18);
      doorGroup.add(archLattice);

      // Low recessed timber balcony rail inside upper arched portal
      const railZ = zAtY(0.6) - 0.26;
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.96, 0.12, 0.14), materials.tangTimberDark);
      railTop.position.set(0, 0.92, railZ);
      doorGroup.add(railTop);
      for (let b = -2; b <= 2; b++) {
        const bal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 0.08), materials.tangTimberDark);
        bal.position.set(b * (doorW * 0.18), 0.46, railZ);
        doorGroup.add(bal);
      }

      // Stone portal sill bridging the recess floor
      const sill = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.65, 0.22, 1.15), materials.bluestone);
      sill.position.set(0, 0.11, zAtY(0) - 0.18);
      doorGroup.add(sill);
    }

    g.add(doorGroup);
  }

  // 4. Authentic 9-Course Corbelled Brick Eaves (`正反叠涩砖檐 + 双层菱角牙子`)
  const maxEaveOverhang = Math.max(1.55, Math.min(2.25, widthBottom * 0.095));
  const corbelCourses = 8;
  const corbelZoneH = eaveZoneH * 0.68;
  const courseH = corbelZoneH / corbelCourses;
  const corbelStartY = wallH;

  // Authentic Dayanta alternating stepped corbel profile (with crisp shadow undercuts)
  const projCurve = [0.14, 0.24, 0.38, 0.50, 0.64, 0.78, 0.90, 1.0];
  for (let c = 0; c < corbelCourses; c++) {
    const proj = maxEaveOverhang * projCurve[c];
    const curW = wAtEave + proj * 2;
    const cy = corbelStartY + (c + 0.5) * courseH;

    const slabMat =
      c === 0 || c === 3 || c === 6
        ? materials.pagodaBrickShadow
        : c % 2 === 1
          ? materials.pagodaBrickTrim
          : materials.pagodaBrick;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(curW, courseH * 1.04, curW), slabMat);
    slab.position.y = cy;
    g.add(slab);

    // Courses 2 & 5: Iconic Dual-Course 45° Sawtooth Dentil Bricks (`双层菱角牙子`) batched in InstancedMesh!
    if (c === 1 || c === 4) {
      const dentilSize = Math.max(0.24, Math.min(0.34, curW * 0.0145));
      const countPerSide = Math.max(16, Math.floor(curW / (dentilSize * 1.44)));
      const halfC = curW * 0.5;
      for (let side = 0; side < 4; side++) {
        const rotY = side * Math.PI * 0.5;
        const cosR = Math.cos(rotY);
        const sinR = Math.sin(rotY);
        for (let k = 0; k < countPerSide; k++) {
          const lx = -halfC + ((k + 0.5) / countPerSide) * curW;
          const lz = halfC + dentilSize * 0.16;
          const wx = lx * cosR + lz * sinR;
          const wz = -lx * sinR + lz * cosR;
          dummy.position.set(wx, cy + courseH * 0.04, wz);
          dummy.rotation.set(0, Math.PI * 0.25, 0);
          dummy.scale.set(dentilSize, courseH * 0.98, dentilSize);
          dummy.updateMatrix();
          dentilMats.push(dummy.matrix.clone());
        }
      }
    }
  }

  // 5. Gently Concave Tang Clay-Tile Rain Skirt (`弧面青瓦披水檐`) with 3D Tile Ribs & `莲花瓦当` Discs
  const eaveTopW = wAtEave + maxEaveOverhang * 2 + 0.30;
  const skirtBaseY = corbelStartY + corbelZoneH;
  const skirtH = eaveZoneH * 0.36 + 0.28;
  const halfSkirtBot = eaveTopW * 0.5;
  const halfSkirtTop = (widthTop + 0.14) * 0.5;
  const cornerUp = Math.min(0.24, widthBottom * 0.011);

  // Build concave 4-slope rain skirt BufferGeometry
  const sSegU = 10;
  const sSegV = 6;
  const sPos = [];
  const sUv = [];
  const sIdx = [];
  const evalSkirtY = (v, edgeFrac) => {
    // v = 0 at outer eave edge, v = 1 at upper wall seam
    const curveY = skirtH * Math.pow(v, 1.24);
    const lift = Math.pow(edgeFrac, 2.2) * cornerUp * (1 - v);
    return curveY + lift;
  };

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const baseV = sPos.length / 3;
    for (let iv = 0; iv <= sSegV; iv++) {
      const v = iv / sSegV;
      const rHalf = halfSkirtBot + (halfSkirtTop - halfSkirtBot) * v;
      for (let iu = 0; iu <= sSegU; iu++) {
        const u = iu / sSegU;
        const s = u * 2 - 1;
        const lx = s * rHalf;
        const lz = rHalf;
        const wx = lx * cosR + lz * sinR;
        const wz = -lx * sinR + lz * cosR;
        sPos.push(wx, evalSkirtY(v, Math.abs(s)), wz);
        sUv.push(u * 6, v * 2.5);
      }
    }
    for (let iv = 0; iv < sSegV; iv++) {
      for (let iu = 0; iu < sSegU; iu++) {
        const a = baseV + iv * (sSegU + 1) + iu;
        const b = a + 1;
        const c = a + (sSegU + 1);
        const d = c + 1;
        sIdx.push(a, b, c, b, d, c);
      }
    }
  }
  const skirtGeo = new THREE.BufferGeometry();
  skirtGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
  skirtGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sUv, 2));
  skirtGeo.setIndex(sIdx);
  skirtGeo.computeVertexNormals();
  skirtGeo.computeBoundingSphere();

  const skirtMesh = new THREE.Mesh(skirtGeo, materials.tangTile);
  skirtMesh.position.y = skirtBaseY;
  g.add(skirtMesh);

  // 3D Tile Ribs (`筒瓦垄`) + Circular Lotus `瓦当` Eave-End Discs along all 4 sides
  const ribCountSide = Math.max(14, Math.floor(eaveTopW / 0.68));
  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    for (let i = 1; i < ribCountSide; i++) {
      const s = (i / ribCountSide) * 2 - 1;
      const edgeFrac = Math.abs(s);
      const lx0 = s * halfSkirtBot;
      const lz0 = halfSkirtBot;
      const lx1 = Math.max(-halfSkirtTop, Math.min(halfSkirtTop, lx0));
      const vStop = Math.min(1, (halfSkirtBot - Math.abs(lx0)) / Math.max(0.1, halfSkirtBot - halfSkirtTop));
      if (vStop < 0.15) continue;
      const rEnd = halfSkirtBot + (halfSkirtTop - halfSkirtBot) * vStop;
      const y0 = skirtBaseY + evalSkirtY(0, edgeFrac) + 0.04;
      const y1 = skirtBaseY + evalSkirtY(vStop, edgeFrac) + 0.04;

      const x0w = lx0 * cosR + lz0 * sinR;
      const z0w = -lx0 * sinR + lz0 * cosR;
      const x1w = lx0 * cosR + rEnd * sinR;
      const z1w = -lx0 * sinR + rEnd * cosR;

      const len = Math.hypot(x1w - x0w, y1 - y0, z1w - z0w);
      dummy.position.set((x0w + x1w) * 0.5, (y0 + y1) * 0.5, (z0w + z1w) * 0.5);
      dummy.lookAt(x1w, y1, z1w);
      dummy.scale.set(1, 1, len);
      dummy.updateMatrix();
      tileRibMats.push(dummy.matrix.clone());

      // Circular `莲花瓦当` at eave edge
      dummy.position.set(x0w + sinR * 0.04, y0 - 0.02, z0w + cosR * 0.04);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());
    }
  }

  // 4 Curved Corner Hip Ridges (`四角小垂脊`) + Corner Ornaments + Sculpted `铜风铎` Wind-Bells
  const windBells = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const v = k / 5;
        const r = halfSkirtBot + (halfSkirtTop - halfSkirtBot) * v;
        pts.push(new THREE.Vector3(sx * r, skirtBaseY + evalSkirtY(v, 1.0) + 0.09, sz * r));
      }
      const ridge = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.11, 6, false),
        materials.tangRidgeGrey
      );
      g.add(ridge);

      // Corner ridge ornament (`套兽`)
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.30, 6), materials.tangRidgeGrey);
      tip.position.set(sx * (halfSkirtBot - 0.12), skirtBaseY + cornerUp + 0.24, sz * (halfSkirtBot - 0.12));
      g.add(tip);

      // Sculpted Cast-Bronze Corner Wind-Bell (`铜风铎`)
      const bellGroup = createTangWindBell(THREE, materials, Math.max(0.82, 1.15 - storyNum * 0.045));
      bellGroup.position.set(sx * (halfSkirtBot - 0.20), skirtBaseY + cornerUp - 0.08, sz * (halfSkirtBot - 0.20));
      g.add(bellGroup);
      windBells.push({ mesh: bellGroup, phase: storyNum * 1.15 + sx * 0.7 + sz * 1.3 });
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
  if (shadowTrimMats.length) {
    const im = new THREE.InstancedMesh(unitBox, materials.pagodaBrickShadow, shadowTrimMats.length);
    shadowTrimMats.forEach((m, i) => im.setMatrixAt(i, m));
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
    const ribGeo = new THREE.CylinderGeometry(0.052, 0.052, 1.0, 6);
    ribGeo.rotateX(Math.PI * 0.5);
    const im = new THREE.InstancedMesh(ribGeo, materials.tangTileRib, tileRibMats.length);
    tileRibMats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }
  if (wadangMats.length) {
    const wdGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.06, 10);
    wdGeo.rotateX(Math.PI * 0.5);
    const im = new THREE.InstancedMesh(wdGeo, materials.tangWadang, wadangMats.length);
    wadangMats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    g.add(im);
  }

  enableShadows(g);
  return { group: g, windBells };
}

/**
 * 7th-Story Concave Four-Slope Pyramid Roof (`四坡攒尖顶`) & Masterwork Sacred Finial (`鎏金莲座宝瓶塔刹`)
 * Includes curved tile ribs, `莲花瓦当`, corner beasts, tiered `须弥刹座`, 16 sculpted 3D `仰莲` petals,
 * 7 `相轮` rings, `宝盖` canopy with mini bells, `LatheGeometry` `宝瓶宝珠` & 4 catenary `刹链` chains!
 */
export function createPagodaRoofAndFinial(THREE, materials, { baseY = 55.2, width = 14.9 } = {}) {
  const g = new THREE.Group();
  g.name = 'dayanta_roof_and_finial';
  g.position.y = baseY;

  const roofH = 4.30;
  const topW = 2.85;
  const halfBot = width * 0.5;
  const halfTop = topW * 0.5;
  const cornerLift = 0.34;

  const evalPyrY = (v, edgeFrac) => {
    // v = 0 at base eave, v = 1 at summit collar
    return roofH * Math.pow(v, 1.24) + Math.pow(edgeFrac, 2.2) * cornerLift * (1 - v);
  };

  // 1. Gently Concave 4-Slope Tang Pyramid Roof (`四坡攒尖砖瓦顶`)
  const seg = 12;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const baseVert = positions.length / 3;

    for (let iv = 0; iv <= seg; iv++) {
      const v = iv / seg;
      const rHalf = halfBot + (halfTop - halfBot) * v;
      for (let iu = 0; iu <= seg; iu++) {
        const u = iu / seg;
        const s = u * 2 - 1;
        const lx = s * rHalf;
        const lz = rHalf;
        const wx = lx * cosR + lz * sinR;
        const wz = -lx * sinR + lz * cosR;
        positions.push(wx, evalPyrY(v, Math.abs(s)), wz);
        uvs.push(u * 5.5, v * 4.5);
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

  g.add(new THREE.Mesh(roofGeo, materials.tangTile));

  // 2. Curved 2-Segment 3D Tile Ribs & Perimeter `莲花瓦当` hugging the concave pyramid slopes
  const ribMats = [];
  const wadangMats = [];
  const dummy = new THREE.Object3D();

  const pushSeg = (x0, y0, z0, x1, y1, z1) => {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    if (len < 0.2) return;
    dummy.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 + 0.05, (z0 + z1) * 0.5);
    dummy.lookAt(x1, y1 + 0.05, z1);
    dummy.scale.set(1, 1, len);
    dummy.updateMatrix();
    ribMats.push(dummy.matrix.clone());
  };

  for (let side = 0; side < 4; side++) {
    const rotY = side * Math.PI * 0.5;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const cols = 16;
    for (let i = 1; i < cols; i++) {
      const s = (i / cols) * 2 - 1;
      const edgeFrac = Math.abs(s);
      const lx0 = s * halfBot;
      const vEnd = Math.min(1, (halfBot - Math.abs(lx0)) / Math.max(0.1, halfBot - halfTop));
      if (vEnd < 0.14) continue;
      const vMid = vEnd * 0.5;

      const r0 = halfBot;
      const rM = halfBot + (halfTop - halfBot) * vMid;
      const r1 = halfBot + (halfTop - halfBot) * vEnd;

      const toW = (lx, lz) => [lx * cosR + lz * sinR, -lx * sinR + lz * cosR];
      const [x0, z0] = toW(lx0, r0);
      const [xM, zM] = toW(lx0, rM);
      const [x1, z1] = toW(lx0, r1);

      const y0 = evalPyrY(0, edgeFrac);
      const yM = evalPyrY(vMid, edgeFrac);
      const y1 = evalPyrY(vEnd, edgeFrac);

      pushSeg(x0, y0, z0, xM, yM, zM);
      pushSeg(xM, yM, zM, x1, y1, z1);

      dummy.position.set(x0 + sinR * 0.04, y0 + 0.02, z0 + cosR * 0.04);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      wadangMats.push(dummy.matrix.clone());
    }
  }

  const ribGeo = new THREE.CylinderGeometry(0.058, 0.058, 1.0, 6);
  ribGeo.rotateX(Math.PI * 0.5);
  const ribInst = new THREE.InstancedMesh(ribGeo, materials.tangTileRib, ribMats.length);
  ribMats.forEach((m, idx) => ribInst.setMatrixAt(idx, m));
  ribInst.instanceMatrix.needsUpdate = true;
  ribInst.computeBoundingSphere();
  g.add(ribInst);

  const wdGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.06, 10);
  wdGeo.rotateX(Math.PI * 0.5);
  const wdInst = new THREE.InstancedMesh(wdGeo, materials.tangWadang, wadangMats.length);
  wadangMats.forEach((m, idx) => wdInst.setMatrixAt(idx, m));
  wdInst.instanceMatrix.needsUpdate = true;
  wdInst.computeBoundingSphere();
  g.add(wdInst);

  // 3. Four Swept Corner Hip Ridges (`四条垂脊`) + Sculpted `垂兽` & Corner `蹲兽`
  const cornerAnchorPts = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const r = halfBot + (halfTop - halfBot) * t;
        pts.push(new THREE.Vector3(sx * r, evalPyrY(t, 1.0) + 0.16, sz * r));
      }
      const ridge = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.16, 7, false),
        materials.tangRidgeGrey
      );
      g.add(ridge);

      // Anchor point near corner for finial guy-chain (`刹链`)
      cornerAnchorPts.push(new THREE.Vector3(sx * (halfBot - 0.55), evalPyrY(0.08, 1.0) + 0.34, sz * (halfBot - 0.55)));

      // Sculpted corner ridge beasts (`垂兽 + 走兽`)
      for (let b = 0; b < 4; b++) {
        const t = 0.05 + b * 0.075;
        const r = halfBot + (halfTop - halfBot) * t;
        const by = evalPyrY(t, 1.0) + 0.36;
        const beast = new THREE.Mesh(
          new THREE.ConeGeometry(0.11 + (b === 3 ? 0.06 : 0), 0.32 + (b === 3 ? 0.16 : 0), 7),
          materials.tangRidgeGrey
        );
        beast.position.set(sx * r, by, sz * r);
        g.add(beast);
      }
    }
  }

  // 4. Sacred Brick `刹座须弥座` & Gilded-Bronze Masterwork Finial (`鎏金仰莲相轮宝瓶塔刹` -> reaches 64.52 m!)
  const finialBaseY = roofH;

  // Multi-tier brick `须弥刹座` with recessed waist & corner brick pillars
  const pedBot = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.52, 3.48), materials.pagodaBrickTrim);
  pedBot.position.y = finialBaseY + 0.26;
  const pedWaist = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.64, 2.68), materials.pagodaBrickShadow);
  pedWaist.position.y = finialBaseY + 0.84;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.66, 0.28), materials.pagodaBrickTrim);
      cp.position.set(sx * 1.32, finialBaseY + 0.84, sz * 1.32);
      g.add(cp);
    }
  }
  const pedMid = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.26, 3.16), materials.pagodaBrickTrim);
  pedMid.position.y = finialBaseY + 1.28;
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.34, 3.38), materials.bluestone);
  pedTop.position.y = finialBaseY + 1.56;
  g.add(pedBot, pedWaist, pedMid, pedTop);

  // Sculpted cast-bronze `覆盆` inverted lotus bowl (`LatheGeometry`)
  const bowlPts = [
    new THREE.Vector2(1.26, 0.0),
    new THREE.Vector2(1.22, 0.26),
    new THREE.Vector2(1.06, 0.56),
    new THREE.Vector2(0.76, 0.78),
    new THREE.Vector2(0.54, 0.88),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), materials.agedBronze);
  bowl.position.y = finialBaseY + 1.72;
  g.add(bowl);

  // 16 Individually Sculpted 3D Gilded `仰莲` Lotus Petals arranged radially!
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.20, 0.22, 0.14, 0.54);
  petalShape.quadraticCurveTo(0.05, 0.72, 0, 0.78);
  petalShape.quadraticCurveTo(-0.05, 0.72, -0.14, 0.54);
  petalShape.quadraticCurveTo(-0.20, 0.22, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  petalGeo.translate(0, 0, -0.03);

  const petalCount = 16;
  for (let p = 0; p < petalCount; p++) {
    const a = (p / petalCount) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, materials.gildedBronze);
    const rad = 0.62;
    petal.position.set(Math.cos(a) * rad, finialBaseY + 2.38, Math.sin(a) * rad);
    petal.rotation.y = -a + Math.PI * 0.5;
    petal.rotation.x = 0.44;
    g.add(petal);
  }

  // Central gilded bronze mast (`刹杆`) + 7 Graduated `相轮` Sacred Chakra Rings
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.17, 2.75, 14), materials.gildedBronze);
  mast.position.y = finialBaseY + 3.88;
  g.add(mast);

  for (let r = 0; r < 7; r++) {
    const rad = 0.78 - r * 0.075;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.055, 8, 22), materials.gildedBronze);
    wheel.rotation.x = Math.PI * 0.5;
    wheel.position.y = finialBaseY + 2.86 + r * 0.20;
    g.add(wheel);
  }

  // Ornate Octagonal Gilded `宝盖` Canopy with 4 Catenary Bronze Guy-Chains (`四条刹链`)!
  const canopyY = finialBaseY + 4.24;
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.30, 8), materials.gildedBronze);
  canopy.position.y = canopyY;
  const canopyRim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.045, 8, 20), materials.gildedBronze);
  canopyRim.rotation.x = Math.PI * 0.5;
  canopyRim.position.y = canopyY - 0.14;
  g.add(canopy, canopyRim);

  // 4 Graceful Catenary Guy Chains (`刹链`) sweeping from canopy to the 4 corner hip ridges
  for (const anchor of cornerAnchorPts) {
    const sx = Math.sign(anchor.x);
    const sz = Math.sign(anchor.z);
    const pStart = new THREE.Vector3(sx * 0.56, canopyY - 0.12, sz * 0.56);
    const pMid = pStart.clone().lerp(anchor, 0.5);
    pMid.y -= 0.75; // authentic gravity catenary sag
    const chainCurve = new THREE.QuadraticBezierCurve3(pStart, pMid, anchor);
    const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 14, 0.038, 6, false), materials.ironChain);
    g.add(chain);
  }

  // Sculpted `LatheGeometry` Crowning Sacred Gourd / Treasure Vase (`鎏金宝瓶火焰宝珠`, summit at `64.52 m`!)
  const vasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.46, 0.26),
    new THREE.Vector2(0.40, 0.48),
    new THREE.Vector2(0.18, 0.62),
    new THREE.Vector2(0.28, 0.78),
    new THREE.Vector2(0.22, 0.96),
    new THREE.Vector2(0.10, 1.12),
    new THREE.Vector2(0.0, 1.30),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 18), materials.gildedBronze);
  vase.position.y = finialBaseY + 4.32;
  g.add(vase);

  enableShadows(g);
  return g;
}

/**
 * Authentic Tang Bluestone Terrace Balustrade Segment (`寻杖望柱莲瓣青石勾栏`, Batched InstancedMesh)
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

  const postGeo = new THREE.BoxGeometry(0.22, 1.06, 0.22);
  const budGeo = createLotusNewelCapitalGeometry(THREE, 0.88);
  const postInst = new THREE.InstancedMesh(postGeo, materials.bluestone, count);
  const budInst = new THREE.InstancedMesh(budGeo, materials.bluestone, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const px = startX + dx * t;
    const pz = startZ + dz * t;
    dummy.position.set(px, y + 0.53, pz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, y + 1.06, pz);
    dummy.updateMatrix();
    budInst.setMatrixAt(i, dummy.matrix);
  }
  postInst.instanceMatrix.needsUpdate = true;
  postInst.computeBoundingSphere();
  budInst.instanceMatrix.needsUpdate = true;
  budInst.computeBoundingSphere();

  const midX = (startX + endX) * 0.5;
  const midZ = (startZ + endZ) * 0.5;

  // Molded `寻杖` handrail + upper rail (`盆唇`) + recessed `华板` panel + `地栿` curb
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, len), materials.bluestone);
  railTop.position.set(midX, y + 0.94, midZ);
  railTop.rotation.y = rotY;

  const railUpper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, len), materials.bluestone);
  railUpper.position.set(midX, y + 0.72, midZ);
  railUpper.rotation.y = rotY;

  const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, len), materials.bluestoneDark);
  railMid.position.set(midX, y + 0.46, midZ);
  railMid.rotation.y = rotY;

  const railBot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, len), materials.bluestone);
  railBot.position.set(midX, y + 0.10, midZ);
  railBot.rotation.y = rotY;

  // Carved `蜀柱` intermediate vertical mullions inside each balustrade panel
  if (count > 1) {
    const mullionGeo = new THREE.BoxGeometry(0.12, 0.48, 0.10);
    const mullionInst = new THREE.InstancedMesh(mullionGeo, materials.bluestone, (count - 1) * 2);
    let mIdx = 0;
    for (let i = 0; i < count - 1; i++) {
      for (const fSub of [0.33, 0.67]) {
        const t = (i + fSub) / (count - 1);
        dummy.position.set(startX + dx * t, y + 0.46, startZ + dz * t);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mullionInst.setMatrixAt(mIdx++, dummy.matrix);
      }
    }
    mullionInst.instanceMatrix.needsUpdate = true;
    mullionInst.computeBoundingSphere();
    g.add(mullionInst);
  }

  g.add(postInst, budInst, railTop, railUpper, railMid, railBot);
  enableShadows(g);
  return g;
}

/**
 * Sculpted Twin Imperial Stele Pavilion Niche (`大唐三藏圣教序 / 序记` 褚遂良砖雕券顶碑龛)
 */
export function createImperialSteleShrine(THREE, materials, steleMat) {
  const g = new THREE.Group();

  // 1. Stepped Bluestone `须弥座` Base & Carved Lotus Pedestal (`碑趺`)
  const stepBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 1.55), materials.bluestone);
  stepBase.position.set(0, 0.14, 0.06);
  const waistPed = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.34, 0.94), materials.bluestoneDark);
  waistPed.position.set(0, 0.45, 0.08);
  const topPed = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.20, 1.06), materials.bluestone);
  topPed.position.set(0, 0.72, 0.08);
  g.add(stepBase, waistPed, topPed);

  // 2. Recessed Brick Arch Niche (`砖雕碑龛`) with Flanking Pilasters & Corbelled Brick Cornice
  const nicheBack = new THREE.Mesh(new THREE.BoxGeometry(2.78, 4.25, 0.46), materials.pagodaBrickShadow);
  nicheBack.position.set(0, 2.26, -0.46);
  g.add(nicheBack);

  for (const side of [-1, 1]) {
    const flank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.25, 0.96), materials.pagodaBrickTrim);
    flank.position.set(side * 1.24, 2.26, -0.18);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 1.08), materials.pagodaBrickTrim);
    cap.position.set(side * 1.24, 4.28, -0.16);
    g.add(flank, cap);
  }

  // Miniature 3-course corbelled brick eaves crowning the shrine
  for (let c = 0; c < 3; c++) {
    const cw = 2.95 + c * 0.24;
    const cd = 1.24 + c * 0.18;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.14, cd), materials.pagodaBrickTrim);
    slab.position.set(0, 4.44 + c * 0.14, -0.12);
    g.add(slab);
  }

  // True Pitched Tang Grey-Tile Canopy Roof with Ridge Beam & Mini `鸱尾` Finials
  const roof = createTangWudianRoof(THREE, materials, {
    spanX: 2.55,
    spanZ: 1.05,
    height: 0.95,
    eaveOverhang: 0.62,
    cornerLift: 0.18,
    ridgeRatio: 0.62,
  });
  roof.position.set(0, 4.82, -0.12);
  g.add(roof);

  // 3. Polished Chu Suiliang Calligraphic Stele (`褚遂良楷书圣教序碑`)
  const steleBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.74, 0.26), materials.bluestoneDark);
  steleBody.position.set(0, 2.18, 0.08);
  const steleFace = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.68), steleMat);
  steleFace.position.set(0, 2.18, 0.215);
  g.add(steleBody, steleFace);

  // Sculpted Semicircular Intertwined Twin-Dragon `螭首` Stele Crown (`ExtrudeGeometry`)
  const crownShape = new THREE.Shape();
  crownShape.moveTo(-0.78, 0);
  crownShape.absarc(0, 0, 0.78, Math.PI, 0, true);
  crownShape.closePath();
  const crownGeo = new THREE.ExtrudeGeometry(crownShape, {
    depth: 0.30,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  crownGeo.translate(0, 0, -0.15);
  const crown = new THREE.Mesh(crownGeo, materials.bluestoneDark);
  crown.position.set(0, 3.52, 0.08);
  // Central `篆额` carved seal-tablet inset on the dragon crown
  const sealPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.08), materials.bluestone);
  sealPlaque.position.set(0, 3.84, 0.24);
  g.add(crown, sealPlaque);

  enableShadows(g);
  return g;
}

/**
 * True Triple-Arch Tang Bluestone Bridge across Qujiang Reflecting Pool (`曲江三孔青石拱桥`)
 */
export function createQujiangArchBridge(THREE, materials, { width = 10.6, length = 14.2 } = {}) {
  const g = new THREE.Group();

  // Extruded bridge profile with 3 authentic semicircular stone arches (`三孔券洞`)!
  const halfL = length * 0.5;
  const crownH = 1.82;
  const endH = 0.54;
  const shape = new THREE.Shape();
  shape.moveTo(-halfL, -0.45);
  shape.lineTo(-halfL, endH);
  shape.quadraticCurveTo(0, crownH + 0.42, halfL, endH);
  shape.lineTo(halfL, -0.45);

  // Carve 3 semicircular arch openings along the underside (right -> left)
  const archSpecs = [
    { z: 3.65, r: 1.32 },
    { z: 0.0, r: 1.56 },
    { z: -3.65, r: 1.32 },
  ];
  for (const a of archSpecs) {
    shape.lineTo(a.z + a.r, -0.45);
    shape.absarc(a.z, -0.24, a.r, 0, Math.PI, false);
    shape.lineTo(a.z - a.r, -0.45);
  }
  shape.closePath();

  const bridgeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  bridgeGeo.rotateY(-Math.PI * 0.5);
  bridgeGeo.translate(width * 0.5, 0, 0);
  const bridgeMesh = new THREE.Mesh(bridgeGeo, materials.bluestone);
  g.add(bridgeMesh);

  // Articulated stone arch voussoir rings (`桥券石拱圈`) & pointed cutwater piers (`分水桥墩`)
  for (const a of archSpecs) {
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(a.r + 0.06, 0.11, 7, 18, Math.PI),
        materials.bluestoneDark
      );
      ring.rotation.y = Math.PI * 0.5;
      ring.position.set(sx * (width * 0.5 + 0.04), -0.24, a.z);
      g.add(ring);
    }
  }
  for (const pz of [-2.02, 2.02]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 1.35, 6), materials.bluestoneDark);
    pier.scale.set(1.0, 1.0, 0.65);
    pier.position.set(0, -0.18, pz);
    const pierW = new THREE.Mesh(new THREE.BoxGeometry(width + 0.85, 0.95, 0.68), materials.bluestoneDark);
    pierW.position.set(0, -0.18, pz);
    g.add(pier, pierW);
  }

  // Arched stone bridge balustrades with lotus `望柱` posts along both sides!
  const postCount = 9;
  const lotusGeo = createLotusNewelCapitalGeometry(THREE, 0.86);
  const evalDeckY = (z) => {
    const u = Math.max(-1, Math.min(1, z / halfL));
    return endH + (crownH - endH) * (1 - u * u) * 0.72;
  };
  for (const sx of [-1, 1]) {
    const bx = sx * (width * 0.5 - 0.16);
    const railPts = [];
    for (let i = 0; i < postCount; i++) {
      const t = i / (postCount - 1);
      const pz = -halfL + 0.35 + t * (length - 0.7);
      const py = evalDeckY(pz);
      railPts.push(new THREE.Vector3(bx, py + 0.92, pz));

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.02, 0.22), materials.bluestone);
      post.position.set(bx, py + 0.51, pz);
      const cap = new THREE.Mesh(lotusGeo, materials.bluestone);
      cap.position.set(bx, py + 1.02, pz);
      g.add(post, cap);
    }
    const handrail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 18, 0.09, 6, false),
      materials.bluestone
    );
    const panelPts = railPts.map((p) => new THREE.Vector3(p.x, p.y - 0.44, p.z));
    const midRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(panelPts), 18, 0.16, 4, false),
      materials.bluestoneDark
    );
    g.add(handrail, midRail);
  }

  enableShadows(g);
  return g;
}

/**
 * Great Tang Cast-Bronze Temple Bell Assembly (`雁塔晨钟 · 大梵钟与钟架撞木`)
 */
export function createTangTempleBellAssembly(THREE, materials) {
  const g = new THREE.Group();

  // Heavy crimson timber bell frame (`钟架`)
  for (const sx of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.7, 10), materials.tangCrimson);
    post.position.set(sx, 1.85, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 1.25), materials.bluestone);
    foot.position.set(sx, 0.14, 0);
    g.add(post, foot);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 0.30), materials.tangTimberDark);
  beam.position.set(0, 3.62, 0);
  g.add(beam);

  // Flared Tang Bronze Bell (`LatheGeometry` with lotus-scallop rim)
  const bellPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.48, -0.04),
    new THREE.Vector2(0.62, -0.32),
    new THREE.Vector2(0.70, -1.10),
    new THREE.Vector2(0.86, -1.78),
    new THREE.Vector2(1.02, -2.06),
    new THREE.Vector2(0.92, -2.06),
    new THREE.Vector2(0.76, -1.68),
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 20), materials.patinaBronze);
  bell.position.set(0, 3.12, 0);
  g.add(bell);

  // `蒲牢` double-dragon suspension loop + raised decorative bronze boss bands (`箍带`)
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 14, Math.PI), materials.agedBronze);
  loop.position.set(0, 3.14, 0);
  g.add(loop);

  for (const by of [2.56, 1.98, 1.46]) {
    const rad = by > 2.2 ? 0.66 : by > 1.7 ? 0.76 : 0.88;
    const band = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.032, 6, 20), materials.gildedBronze);
    band.rotation.x = Math.PI * 0.5;
    band.position.y = by;
    g.add(band);
  }

  // Suspended horizontal wooden striking beam (`撞木`) hanging by twin chains
  const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 2.25, 10), materials.tangTimberDark);
  striker.rotation.x = Math.PI * 0.5;
  striker.position.set(0, 1.38, 1.95);
  for (const sz of [1.35, 2.55]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 6), materials.ironChain);
    chain.position.set(0, 2.45, sz);
    g.add(chain);
  }
  g.add(striker);

  enableShadows(g);
  return g;
}

/**
 * Great Tang Ceremonial Temple Drum Assembly (`慈恩暮鼓 · 朱漆大法鼓与雕花鼓架`)
 */
export function createTangCeremonialDrumAssembly(THREE, materials) {
  const g = new THREE.Group();

  // Carved four-legged crimson timber drum cradle (`鼓架`)
  const cradleBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 2.1), materials.bluestone);
  cradleBase.position.y = 0.12;
  g.add(cradleBase);
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.68, 0.68]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 0.18), materials.tangCrimson);
      leg.position.set(sx, 0.85, sz);
      leg.rotation.z = sx > 0 ? -0.18 : 0.18;
      g.add(leg);
    }
  }

  // Barrel-curved `LatheGeometry` crimson drum shell (`朱漆大鼓`)
  const drumPts = [
    new THREE.Vector2(0.84, -0.78),
    new THREE.Vector2(0.98, -0.52),
    new THREE.Vector2(1.08, 0.0),
    new THREE.Vector2(0.98, 0.52),
    new THREE.Vector2(0.84, 0.78),
  ];
  const shell = new THREE.Mesh(new THREE.LatheGeometry(drumPts, 20), materials.tangCrimson);
  shell.rotation.z = Math.PI * 0.5;
  shell.position.y = 1.98;
  g.add(shell);

  // Taut parchment drumheads + twin gilded brass rivet rings
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 1.60, 20), materials.tangPlasterWall);
  head.rotation.z = Math.PI * 0.5;
  head.position.y = 1.98;
  g.add(head);

  for (const sx of [-0.74, 0.74]) {
    const rivetRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.04, 8, 20), materials.gildedBronze);
    rivetRing.rotation.y = Math.PI * 0.5;
    rivetRing.position.set(sx, 1.98, 0);
    g.add(rivetRing);
  }

  enableShadows(g);
  return g;
}

/**
 * Tang Imperial Bronze Tripod Incense Burner (`慈恩寺双耳兽足青铜大香炉`)
 */
export function createTangBronzeCenser(THREE, materials) {
  const g = new THREE.Group();

  // Tiered octagonal carved bluestone pedestal (`八角须弥石座`)
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.54, 0.24, 8), materials.bluestone);
  b1.position.y = 0.12;
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.28, 8), materials.bluestoneDark);
  b2.position.y = 0.36;
  g.add(b1, b2);

  // Three curved cast-bronze cabriole beast-legs (`兽面三足`)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const pts = [
      new THREE.Vector3(Math.cos(a) * 0.78, 0.50, Math.sin(a) * 0.78),
      new THREE.Vector3(Math.cos(a) * 0.62, 0.92, Math.sin(a) * 0.62),
      new THREE.Vector3(Math.cos(a) * 0.72, 1.38, Math.sin(a) * 0.72),
    ];
    const leg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.11, 8, false), materials.patinaBronze);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), materials.gildedBronze);
    knee.position.set(Math.cos(a) * 0.72, 1.34, Math.sin(a) * 0.72);
    g.add(leg, knee);
  }

  // Sculpted `LatheGeometry` bronze cauldron belly + constricted neck + flared lip
  const bellyPts = [
    new THREE.Vector2(0.0, 1.06),
    new THREE.Vector2(0.58, 1.12),
    new THREE.Vector2(0.94, 1.44),
    new THREE.Vector2(0.96, 1.72),
    new THREE.Vector2(0.76, 1.94),
    new THREE.Vector2(0.88, 2.10),
    new THREE.Vector2(0.74, 2.12),
    new THREE.Vector2(0.68, 1.94),
  ];
  const belly = new THREE.Mesh(new THREE.LatheGeometry(bellyPts, 20), materials.patinaBronze);
  g.add(belly);

  // Raised gilded equatorial decorative band & rim
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.036, 7, 22), materials.gildedBronze);
  band.rotation.x = Math.PI * 0.5;
  band.position.y = 1.64;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.055, 7, 22), materials.gildedBronze);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 2.10;
  g.add(band, rim);

  // Twin upright Tang square-loop ears (`朝天双耳`)
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 7, 14, Math.PI), materials.patinaBronze);
    ear.position.set(side * 0.80, 2.18, 0);
    g.add(ear);
  }

  // Glowing embers bed + bundle of burning sandalwood incense sticks (`檀香`)
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 14), materials.incenseGlow);
  embers.position.y = 2.04;
  g.add(embers);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 5), materials.agedBronze);
    stick.position.set(Math.cos(a) * 0.14, 2.24, Math.sin(a) * 0.14);
    stick.rotation.set(Math.sin(a) * 0.14, 0, Math.cos(a) * 0.14);
    g.add(stick);
  }

  // Rising feathered incense smoke wisps
  const smokeGroup = new THREE.Group();
  smokeGroup.position.y = 2.18;
  for (let k = 0; k < 2; k++) {
    const wisp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.6), materials.incenseMist);
    wisp.position.y = 2.2;
    wisp.rotation.y = k * Math.PI * 0.5 + 0.4;
    smokeGroup.add(wisp);
  }
  g.add(smokeGroup);

  enableShadows(g);
  return { group: g, smokeGroup };
}

/**
 * Carved Tang Hexagonal Stone Lamp Pillar (`盛唐六角镂空石灯幢`)
 */
export function createTangStoneLampPillar(THREE, materials) {
  const g = new THREE.Group();

  // Octagonal stepped lotus base (`覆莲石座`)
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.24, 8), materials.bluestoneDark);
  b1.position.y = 0.12;
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.72, 0.30, 8), materials.bluestone);
  b2.position.y = 0.38;

  // Chamfered octagonal inscribed shaft (`幢身`)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.15, 8), materials.bluestone);
  shaft.position.y = 1.60;

  // Flared `仰莲` lotus support bowl (`灯托`)
  const bowlPts = [
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.52, 0.14),
    new THREE.Vector2(0.64, 0.34),
    new THREE.Vector2(0.58, 0.38),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 8), materials.bluestone);
  bowl.position.y = 2.66;

  // Hollowed 6-column hexagonal firebox (`六角灯室`) with glowing warm flame core
  const fireY = 3.38;
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.64, 6), materials.latticeWindow);
  core.position.y = fireY;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.72, 6), materials.bluestoneDark);
    col.position.set(Math.cos(a) * 0.44, fireY, Math.sin(a) * 0.44);
    g.add(col);
  }

  // Sweeping hexagonal stone canopy roof (`六角攒尖石盖`) + lotus-bud finial (`宝珠`)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.56, 6), materials.bluestone);
  roof.position.y = 4.02;
  const finial = new THREE.Mesh(createLotusNewelCapitalGeometry(THREE, 0.95), materials.bluestone);
  finial.position.y = 4.28;

  g.add(b1, b2, shaft, bowl, core, roof, finial);
  enableShadows(g);
  return g;
}

/**
 * Dignified Master Xuanzang Pilgrimage Bronze Monument (`玄奘法师西行求法青铜立像`)
 * Sculpted `LatheGeometry` draped Tang kasaya robe, shoulder mantle, poised forearms,
 * serene head, six-ring gilded `锡杖` staff & Sanskrit sutra scroll atop a 3-tier octagonal `须弥莲座`.
 */
export function createXuanzangBronzeMonument(THREE, materials) {
  const g = new THREE.Group();

  // 1. Three-Tier Octagonal Granite Sumeru Plinth (`八角莲花石须弥座` + 铜铭牌)
  const p0 = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.65, 0.30, 8), materials.bluestone);
  p0.position.y = 0.15;
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.10, 0.48, 8), materials.bluestoneDark);
  p1.position.y = 0.54;
  const p2 = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 1.38, 8), materials.bluestone);
  p2.position.y = 1.46;
  const p3 = new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.12, 0.34, 8), materials.bluestoneDark);
  p3.position.y = 2.30;
  // Front gilded bronze inscription plaque on the pedestal (`玄奘法师像铭`)
  const inscr = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.08), materials.agedBronze);
  inscr.position.set(0, 1.48, 2.18);
  const inscrBorder = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.80, 0.04), materials.gildedBronze);
  inscrBorder.position.set(0, 1.48, 2.15);
  g.add(p0, p1, p2, p3, inscr, inscrBorder);

  // 2. Sculpted Bronze Figure of Master Xuanzang (`LatheGeometry` flowing kasaya robe)
  const figY = 2.48;
  const robePts = [
    new THREE.Vector2(1.06, 0.0),
    new THREE.Vector2(0.96, 0.35),
    new THREE.Vector2(0.80, 1.15),
    new THREE.Vector2(0.64, 1.95),
    new THREE.Vector2(0.56, 2.65),
    new THREE.Vector2(0.62, 3.15),
    new THREE.Vector2(0.48, 3.48),
    new THREE.Vector2(0.24, 3.60),
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 18), materials.agedBronze);
  robe.position.y = figY;
  g.add(robe);

  // Sculpted diagonal monastic kasaya drape (`斜披袈裟褶皱`) + flowing broad sleeves
  const drape = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.14, 10, 18), materials.agedBronze);
  drape.rotation.set(Math.PI * 0.34, 0.25, 0.42);
  drape.position.set(0.02, figY + 2.95, 0.08);
  g.add(drape);

  for (const side of [-1, 1]) {
    const sleeve = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.92, 10), materials.agedBronze);
    sleeve.position.set(side * 0.54, figY + 2.68, 0.14);
    sleeve.rotation.z = side * 0.42;
    sleeve.rotation.x = -0.28;
    g.add(sleeve);
  }

  // Serene sculpted head + neck + ears + calm monastic crown
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.28, 10), materials.agedBronze);
  neck.position.y = figY + 3.64;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), materials.agedBronze);
  head.scale.set(0.92, 1.12, 0.98);
  head.position.y = figY + 3.98;
  g.add(neck, head);

  // Right hand holding ornate six-ring bronze pilgrimage staff (`六环金锡杖`)
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 4.65, 10), materials.gildedBronze);
  staff.position.set(0.72, figY + 2.30, 0.26);
  staff.rotation.z = -0.05;
  const staffLoop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 16), materials.gildedBronze);
  staffLoop.position.set(0.84, figY + 4.68, 0.26);
  g.add(staff, staffLoop);
  for (const s of [-1, 1]) {
    const rTiny = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 10), materials.gildedBronze);
    rTiny.position.set(0.84 + s * 0.15, figY + 4.58, 0.26);
    g.add(rTiny);
  }

  // Left hand clasping gilded Sanskrit Buddhist sutra scroll (`梵文贝叶经卷`)
  const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.68, 10), materials.gildedBronze);
  scroll.rotation.set(0.15, 0.2, Math.PI * 0.40);
  scroll.position.set(-0.46, figY + 2.86, 0.36);
  g.add(scroll);

  enableShadows(g);
  return g;
}

/**
 * Ornate Hexagonal Tang Crimson Palace Lantern (`盛唐六角红纱宫灯`)
 */
export function createTangLantern(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 6), materials.ironChain);
  cord.position.y = -0.19;

  // Upturned hexagonal darkwood rooflet cap
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.16, 6), materials.tangTimberDark);
  roof.position.y = -0.44;
  const capGold = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 6), materials.gildedBronze);
  capGold.position.y = -0.53;

  // Glowing hexagonal silk lantern body framed by 6 darkwood vertical ribs
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.56, 6), materials.lanternGlow);
  body.position.y = -0.82;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.58, 0.025), materials.tangTimberDark);
    rib.position.set(Math.cos(a) * 0.25, -0.82, Math.sin(a) * 0.25);
    g.add(rib);
  }

  const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.08, 6), materials.gildedBronze);
  capBot.position.y = -1.14;
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.30, 8), materials.tangCrimson);
  tassel.position.y = -1.32;

  g.add(cord, roof, capGold, body, capBot, tassel);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Orbiting Flock of Sculpted High-Tang Wild Geese (`大雁群飞绕塔`)
 * Features tapered `LatheGeometry` goose bodies with outstretched neck & fanned tail,
 * plus sculpted swept feathered wings (`ShapeGeometry`)!
 */
export function createWildGooseFlock(THREE, materials, count = 14) {
  const group = new THREE.Group();
  group.name = 'dayanta_wild_geese';
  const birds = [];

  // Tapered sculpted goose body + long outstretched neck + beak (`LatheGeometry` oriented along `+Z`)
  const bodyPts = [
    new THREE.Vector2(0.0, -0.48),  // tail tip
    new THREE.Vector2(0.11, -0.34), // fanned tail
    new THREE.Vector2(0.08, -0.22),
    new THREE.Vector2(0.14, 0.0),   // chest
    new THREE.Vector2(0.09, 0.24),
    new THREE.Vector2(0.045, 0.42), // slender neck
    new THREE.Vector2(0.055, 0.56), // head
    new THREE.Vector2(0.0, 0.68),   // beak
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 8);
  bodyGeo.rotateX(Math.PI * 0.5);

  // Swept feathered goose wing silhouette (`ShapeGeometry` extending along `+X`)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.16);
  wingShape.quadraticCurveTo(0.32, 0.22, 0.58, 0.08);
  wingShape.quadraticCurveTo(0.88, -0.04, 1.02, -0.18);
  wingShape.quadraticCurveTo(0.74, -0.22, 0.42, -0.14);
  wingShape.quadraticCurveTo(0.18, -0.18, 0, -0.12);
  wingShape.closePath();
  const wingGeo = new THREE.ShapeGeometry(wingShape);
  wingGeo.rotateX(-Math.PI * 0.5);

  for (let i = 0; i < count; i++) {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, materials.wildGoose);

    const wingL = new THREE.Mesh(wingGeo, materials.wildGoose);
    const wingR = new THREE.Mesh(wingGeo, materials.wildGoose);
    wingR.scale.x = -1;
    bird.add(body, wingL, wingR);

    const orbitRadius = 21 + (i % 5) * 4.8;
    const altitude = 44 + (i % 4) * 5.6 + Math.sin(i * 1.9) * 2.4;
    const speed = 0.11 + (i % 3) * 0.025;
    const phase = (i / count) * Math.PI * 2;
    const flapSpeed = 5.4 + (i % 4) * 0.65;
    const scale = 0.92 + (i % 3) * 0.18;
    bird.scale.setScalar(scale);

    group.add(bird);
    birds.push({ bird, wingL, wingR, orbitRadius, altitude, speed, phase, flapSpeed });
  }

  return { group, birds };
}
