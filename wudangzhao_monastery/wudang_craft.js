/**
 * Inner Mongolia Baotou Wudangzhao Monastery (`内蒙古包头 · 五当召 / 广觉寺 · 漠南流派`)
 * v2 High-Craft Pure-Tibetan Procedural Architectural Component Library (`wudang_craft.js`)
 *
 * v2 Craftsmanship Upgrades:
 *   - Projecting Tibetan painted rafter dentil rows (`出挑彩绘椽头列`) under every Bianma parapet
 *   - Sculpted 3D recessed window reveals, wooden mullions & wave-pleated Xiangbu curtains
 *   - Concave-curved gilded bronze hip-and-gable roof (`曲面起翘鎏金铜瓦歇山顶`) with corner eaves & ridge beasts
 *   - Octagonal carved granite column bases, double bow-brackets & brass-studded double doors
 *   - 3D lotus-petal rings, recessed Buddha niche & fluttering khata ribbons on Suburga White Stupas
 *   - Carved granite retaining buttresses, Imperial Quad-Lingual Stele, Mani stone piles & Tibetan courtyard lanterns
 */

/**
 * Custom inward-battered trapezoidal prism (`收分石墙体`) with exact flat normals and box-projected UVs.
 */
export function createBatteredPrismGeometry(THREE, wBottom, dBottom, wTop, dTop, height) {
  const wb = wBottom * 0.5;
  const db = dBottom * 0.5;
  const wt = wTop * 0.5;
  const dt = dTop * 0.5;
  const h = height;

  const b0 = [-wb, 0, db];
  const b1 = [wb, 0, db];
  const b2 = [wb, 0, -db];
  const b3 = [-wb, 0, -db];
  const t0 = [-wt, h, dt];
  const t1 = [wt, h, dt];
  const t2 = [wt, h, -dt];
  const t3 = [-wt, h, -dt];

  const positions = [];
  const uvs = [];
  const indices = [];

  function pushQuad(p0, p1, p2, p3, uSpan, vSpan) {
    const base = positions.length / 3;
    positions.push(...p0, ...p1, ...p2, ...p3);
    uvs.push(0, 0, uSpan, 0, uSpan, vSpan, 0, vSpan);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  const uScale = 0.12;
  const vScale = 0.14;
  pushQuad(b0, b1, t1, t0, wBottom * uScale, h * vScale);
  pushQuad(b1, b2, t2, t1, dBottom * uScale, h * vScale);
  pushQuad(b2, b3, t3, t2, wBottom * uScale, h * vScale);
  pushQuad(b3, b0, t0, t3, dBottom * uScale, h * vScale);
  pushQuad(t0, t1, t2, t3, wTop * uScale, dTop * uScale);
  pushQuad(b3, b2, b1, b0, wBottom * uScale, dBottom * uScale);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Concave-curved traditional imperial hip roof geometry (`曲面举折歇山铜瓦顶`)
 * Builds a gracefully scooped 4-slope roof with upturned corner eaves (`翼角反宇起翘`)!
 */
function createCurvedImperialRoofGeometry(THREE, wBase, dBase, wRidge, dRidge, height) {
  const rings = 7;
  const positions = [];
  const uvs = [];
  const indices = [];

  const ringVerts = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings; // 0 = eaves, 1 = ridge
    // Graceful concave Chinese-Tibetan roof curve (juzhe `举折`)
    const y = Math.pow(t, 1.38) * height;
    const hw = THREE.MathUtils.lerp(wBase * 0.5, wRidge * 0.5, Math.pow(t, 0.92));
    const hd = THREE.MathUtils.lerp(dBase * 0.5, dRidge * 0.5, Math.pow(t, 0.92));
    // Subtle corner upturn (`翼角起翘`) strongest near the eaves
    const cornerLift = (1 - t) * (1 - t) * 0.34;

    const corners = [
      [-hw, y + cornerLift, hd],
      [0, y, hd],
      [hw, y + cornerLift, hd],
      [hw, y, 0],
      [hw, y + cornerLift, -hd],
      [0, y, -hd],
      [-hw, y + cornerLift, -hd],
      [-hw, y, 0],
    ];
    ringVerts.push(corners);
  }

  for (let r = 0; r < rings; r++) {
    const rowA = ringVerts[r];
    const rowB = ringVerts[r + 1];
    const v0 = r / rings;
    const v1 = (r + 1) / rings;
    for (let s = 0; s < 8; s++) {
      const sn = (s + 1) % 8;
      const base = positions.length / 3;
      positions.push(...rowA[s], ...rowA[sn], ...rowB[sn], ...rowB[s]);
      const u0 = s * 0.5;
      const u1 = (s + 1) * 0.5;
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }

  // Cap top ridge rectangle
  const topR = ringVerts[rings];
  const baseTop = positions.length / 3;
  positions.push(...topR[0], ...topR[2], ...topR[4], ...topR[6]);
  uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
  indices.push(baseTop, baseTop + 1, baseTop + 2, baseTop, baseTop + 2, baseTop + 3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Wave-pleated 3D Xiangbu brocade curtain mesh (`立体波浪褶皱香布窗幔`)
 */
function createPleatedCurtainGeometry(THREE, width, height) {
  const geo = new THREE.PlaneGeometry(width, height, 10, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x / width + 0.5) * Math.PI * 5.0;
    const drop = 0.5 - y / height; // 0 at top hem, 1 at bottom hem
    pos.setZ(i, Math.sin(u) * 0.042 * (0.35 + drop * 0.85));
  }
  geo.computeVertexNormals();
  return geo;
}

export function enableGroupShadows(group, { cast = true, receive = true } = {}) {
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return group;
}

/**
 * v2 Sculpted Tibetan Trapezoidal Window (`梯形黑框藏窗 + 立体红木窗棂 + 叠涩彩画挑檐 + 褶皱香布幔`)
 */
export function buildTibetanWindow(THREE, materials, { width = 1.35, height = 1.85, withCurtain = true, animatedCurtains = null } = {}) {
  const g = new THREE.Group();

  const bw = width * 0.56;
  const tw = width * 0.74;
  const hh = height * 0.58;

  // 1. Trapezoidal matte-black painted masonry surround (wider at top)
  const shape = new THREE.Shape();
  shape.moveTo(-bw, -hh);
  shape.lineTo(bw, -hh);
  shape.lineTo(tw, hh);
  shape.lineTo(-tw, hh);
  shape.closePath();

  const frameMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false }),
    materials.blackFrame
  );
  frameMesh.position.z = -0.02;
  g.add(frameMesh);

  // 2. Sculpted crimson inner window casing + 3D recessed reveal (`红木窗框与立体窗棂`)
  const innerW = width * 0.74;
  const innerH = height * 0.78;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), materials.windowGlow);
  pane.position.set(0, -height * 0.02, 0.075);
  g.add(pane);

  // 3D crimson mullion bars across the glowing pane
  const barH = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.04, 0.065, 0.06), materials.crimsonWood);
  barH.position.set(0, -height * 0.02, 0.105);
  g.add(barH);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.065, innerH + 0.04, 0.06), materials.crimsonWood);
  barV.position.set(0, -height * 0.02, 0.105);
  g.add(barV);

  // 3. Three-tier stepped polychrome Tibetan rain hood (`三层叠涩挑檐窗楣`)
  const lintel1 = new THREE.Mesh(new THREE.BoxGeometry(tw * 2.08, 0.13, 0.28), materials.crimsonWood);
  lintel1.position.set(0, hh + 0.06, 0.13);
  g.add(lintel1);

  const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(tw * 2.24, 0.11, 0.38), materials.paintedBeam);
  lintel2.position.set(0, hh + 0.17, 0.16);
  g.add(lintel2);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(tw * 2.38, 0.09, 0.48), materials.darkTimber);
  cap.position.set(0, hh + 0.26, 0.20);
  g.add(cap);

  // Tiny gilded boss studs along lintel hood
  const studGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.05, 8);
  for (let s = -1; s <= 1; s++) {
    const stud = new THREE.Mesh(studGeo, materials.gildedBronze);
    stud.rotation.x = Math.PI * 0.5;
    stud.position.set(s * tw * 0.72, hh + 0.17, 0.36);
    g.add(stud);
  }

  // Dressed granite window sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(bw * 2.18, 0.11, 0.24), materials.dressedStone);
  sill.position.set(0, -hh - 0.04, 0.10);
  g.add(sill);

  // 4. Wave-pleated 3D Xiangbu tricolor brocade curtain (`波浪褶皱香布窗幔`)
  if (withCurtain) {
    const curtainPivot = new THREE.Group();
    curtainPivot.position.set(0, hh - 0.02, 0.14);
    const curtainMesh = new THREE.Mesh(
      createPleatedCurtainGeometry(THREE, width * 0.90, height * 0.46),
      materials.xiangbuCurtain
    );
    curtainMesh.position.y = -height * 0.23;
    curtainPivot.add(curtainMesh);
    g.add(curtainPivot);
    if (animatedCurtains) {
      animatedCurtains.push({
        pivot: curtainPivot,
        phase: Math.random() * Math.PI * 2,
        amp: 0.055,
      });
    }
  }

  return g;
}

/**
 * v2 Gilded Bronze Dharma Wheel flanked by Twin Kneeling Deer (`鎏金双鹿法轮`) with halo & flame crest
 */
export function buildDharmaWheelAndDeer(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();

  // Two-tier carved lotus plinth
  const ped1 = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.24, 0.80), materials.gildedBronze);
  ped1.position.y = 0.12;
  g.add(ped1);
  const ped2 = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.18, 0.66), materials.bianmaWall);
  ped2.position.y = 0.33;
  g.add(ped2);

  // Central Dharma Wheel (`八辐法轮`) with outer beaded halo & flame jewel
  const wheelY = 1.32;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.08, 10, 26), materials.gildedBronze);
  wheelRim.position.y = wheelY;
  g.add(wheelRim);

  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 8, 22), materials.gildedBronze);
  innerRim.position.y = wheelY;
  g.add(innerRim);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 14), materials.gildedBronze);
  hub.rotation.x = Math.PI * 0.5;
  hub.position.y = wheelY;
  g.add(hub);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 1.24, 6), materials.gildedBronze);
    spoke.position.y = wheelY;
    spoke.rotation.z = ang;
    g.add(spoke);
  }

  // Top flame finial on Dharma Wheel
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 8), materials.gildedBronze);
  crest.position.set(0, wheelY + 0.84, 0);
  g.add(crest);

  // Twin Kneeling Golden Deer (`卧鹿听经`)
  for (const side of [-1, 1]) {
    const deer = new THREE.Group();
    deer.position.set(side * 1.24, 0.42, 0);
    deer.scale.x = side;

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.68, 10), materials.gildedBronze);
    body.rotation.z = Math.PI * 0.44;
    body.position.set(0.12, 0.24, 0);
    deer.add(body);

    const foldedLeg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.24), materials.gildedBronze);
    foldedLeg.position.set(0.06, 0.06, 0);
    deer.add(foldedLeg);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.52, 8), materials.gildedBronze);
    neck.rotation.z = 0.24;
    neck.position.set(-0.20, 0.54, 0);
    deer.add(neck);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.14), materials.gildedBronze);
    head.position.set(-0.30, 0.78, 0);
    deer.add(head);

    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.28, 6), materials.gildedBronze);
    antler.rotation.z = -0.35;
    antler.position.set(-0.20, 0.92, 0);
    deer.add(antler);

    g.add(deer);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Gilded Bronze Tibetan Roof Victory Banner (`鎏金铜宝幢`)
 */
export function buildGildedDhvaja(THREE, materials, { scale = 1.0 } = {}) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.30, 0.0),
    new THREE.Vector2(0.27, 0.16),
    new THREE.Vector2(0.18, 0.25),
    new THREE.Vector2(0.23, 0.38),
    new THREE.Vector2(0.25, 1.06),
    new THREE.Vector2(0.32, 1.20),
    new THREE.Vector2(0.20, 1.32),
    new THREE.Vector2(0.14, 1.52),
    new THREE.Vector2(0.08, 1.72),
    new THREE.Vector2(0.0, 1.98),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  const mesh = new THREE.Mesh(geo, materials.gildedBronze);
  mesh.scale.setScalar(scale);
  return mesh;
}

/**
 * Black Yak-Hair Cylindrical Tibetan Victory Standard (`黑牦牛毛胜利幢 / 幢幡`)
 * Classic accent paired along monastery parapets alongside gilded Dhvaja.
 */
function buildYakHairVictoryStandard(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.22, 12), materials.stupaWhite);
  base.position.y = 0.11;
  g.add(base);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 1.28, 14), materials.yakHairBanner);
  drum.position.y = 0.85;
  g.add(drum);

  // White cotton sacred sash wrapping the center of the black yak-hair cylinder
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.26, 14), materials.stupaWhite);
  sash.position.y = 0.92;
  g.add(sash);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, 0.22, 14), materials.gildedBronze);
  cap.position.y = 1.58;
  g.add(cap);

  const finial = buildGildedDhvaja(THREE, materials, { scale: 0.32 });
  finial.position.y = 1.66;
  g.add(finial);

  g.scale.setScalar(scale);
  return g;
}

/**
 * v2 Imperial Concave-Curved Gilded Bronze Roof Pavilion (`曲面起翘鎏金铜瓦歇山宝阁`)
 * Crowns Dongkuor Yellow Hall (`洞阔尔独宫`) & Suburga Summit Mausoleum.
 */
export function buildGildedRoofPavilion(THREE, materials, { width = 5.6, depth = 4.4, height = 2.9 } = {}) {
  const g = new THREE.Group();

  // Crimson clerestory timber hall with golden lattice apertures
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, height * 0.54, depth), materials.crimsonWood);
  base.position.y = height * 0.27;
  g.add(base);

  // Glowing golden clerestory frieze windows
  const glowF = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.72, height * 0.26), materials.windowGlow);
  glowF.position.set(0, height * 0.30, depth * 0.5 + 0.03);
  g.add(glowF);

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.32, 0.36, depth + 0.32), materials.paintedBeam);
  frieze.position.y = height * 0.56;
  g.add(frieze);

  // Bracketed under-eave cornice
  const eaveUnder = new THREE.Mesh(new THREE.BoxGeometry(width + 0.88, 0.22, depth + 0.88), materials.crimsonWood);
  eaveUnder.position.y = height * 0.72;
  g.add(eaveUnder);

  // Sculpted concave-curved ribbed gilded bronze roof with upturned corner eaves (`曲面举折鎏金铜瓦顶`)
  const roofH = height * 0.64;
  const curvedRoof = new THREE.Mesh(
    createCurvedImperialRoofGeometry(THREE, width + 1.85, depth + 1.85, width * 0.54, 0.38, roofH),
    materials.gildedRoofTile
  );
  curvedRoof.position.y = height * 0.78;
  g.add(curvedRoof);

  // Main gilded ridge beam (`正脊`) + twin dragon-tail Chiwen finials (`鎏金螭吻`) + central Baoping
  const ridgeY = height * 0.78 + roofH;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(width * 0.58, 0.32, 0.34), materials.gildedBronze);
  ridge.position.y = ridgeY + 0.10;
  g.add(ridge);

  for (const sx of [-1, 1]) {
    const chiwen = buildGildedDhvaja(THREE, materials, { scale: 0.46 });
    chiwen.position.set(sx * width * 0.28, ridgeY + 0.16, 0);
    g.add(chiwen);
  }

  const centerJewel = buildGildedDhvaja(THREE, materials, { scale: 0.78 });
  centerJewel.position.set(0, ridgeY + 0.22, 0);
  g.add(centerJewel);

  // Four corner wind-bells (`四角鎏金风铎`) hanging beneath upturned eaves
  const bellGeo = new THREE.ConeGeometry(0.11, 0.26, 8);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bell = new THREE.Mesh(bellGeo, materials.gildedBronze);
      bell.position.set(sx * (width * 0.5 + 0.78), height * 0.82, sz * (depth * 0.5 + 0.78));
      g.add(bell);
    }
  }

  return g;
}

/**
 * v2 Master Pure-Tibetan Multi-Story Dugong Hall Builder (`纯藏式平顶收分独宫 v2`)
 */
export function buildBatteredTibetanHall(
  THREE,
  materials,
  {
    width = 16,
    depth = 13,
    height = 10.5,
    stories = 3,
    batter = 0.62,
    wallStyle = 'white',
    frontBays = 5,
    sideBays = 4,
    porticoCols = 4,
    hasGuangjuesiPlaque = false,
    hasDharmaWheel = true,
    hasGildedPavilion = false,
    hasClerestoryMonitor = true,
    animatedCurtains = null,
  } = {}
) {
  const g = new THREE.Group();

  // 1. Deep granite foundation plinth extending 3.4m below terrace top
  const plinthH = 1.05;
  const skirtDepth = 3.4;
  const plinth = new THREE.Mesh(
    createBatteredPrismGeometry(
      THREE,
      width + 1.25,
      depth + 1.25,
      width + 0.52,
      depth + 0.52,
      plinthH + skirtDepth
    ),
    materials.graniteWall
  );
  plinth.position.y = -skirtDepth;
  g.add(plinth);

  const plinthCap = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.66, 0.24, depth + 0.66),
    materials.dressedStone
  );
  plinthCap.position.y = plinthH;
  g.add(plinthCap);

  // 2. Main inward-battered Tibetan fortress walls (`收分平顶楼身`)
  const bodyBaseY = plinthH + 0.12;
  const wTop = width - batter * 2;
  const dTop = depth - batter * 2;

  if (wallStyle === 'dongkuor-yellow') {
    const lowerH = height * 0.34;
    const midW = THREE.MathUtils.lerp(width, wTop, 0.34);
    const midD = THREE.MathUtils.lerp(depth, dTop, 0.34);

    const lowerBody = new THREE.Mesh(
      createBatteredPrismGeometry(THREE, width, depth, midW, midD, lowerH),
      materials.whiteWall
    );
    lowerBody.position.y = bodyBaseY;
    g.add(lowerBody);

    const upperBody = new THREE.Mesh(
      createBatteredPrismGeometry(THREE, midW, midD, wTop, dTop, height - lowerH),
      materials.yellowWall
    );
    upperBody.position.y = bodyBaseY + lowerH;
    g.add(upperBody);

    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(midW + 0.28, 0.28, midD + 0.28),
      materials.crimsonWood
    );
    belt.position.y = bodyBaseY + lowerH;
    g.add(belt);
  } else {
    const body = new THREE.Mesh(
      createBatteredPrismGeometry(THREE, width, depth, wTop, dTop, height),
      materials.whiteWall
    );
    body.position.y = bodyBaseY;
    g.add(body);
  }

  // 3. Projecting Tibetan Painted Timber Rafter Dentil Band (`藏式出挑彩绘椽头与线脚`) right under the Bianma frieze!
  const corniceY = bodyBaseY + height;
  const corniceStrip = new THREE.Mesh(
    new THREE.BoxGeometry(wTop + 0.42, 0.26, dTop + 0.42),
    materials.paintedBeam
  );
  corniceStrip.position.y = corniceY - 0.12;
  g.add(corniceStrip);

  // Rhythmic projecting square white-and-ochre rafter ends (`椽头列`) along all 4 sides
  const rafterGeo = new THREE.BoxGeometry(0.18, 0.16, 0.38);
  const rafterSideGeo = new THREE.BoxGeometry(0.38, 0.16, 0.18);
  const frontRafters = Math.max(10, Math.floor(wTop * 1.15));
  for (let i = 0; i < frontRafters; i++) {
    const rx = ((i + 0.5) / frontRafters - 0.5) * (wTop - 0.6);
    for (const sz of [-1, 1]) {
      const rf = new THREE.Mesh(rafterGeo, i % 2 === 0 ? materials.stupaWhite : materials.crimsonWood);
      rf.position.set(rx, corniceY - 0.26, sz * (dTop * 0.5 + 0.14));
      g.add(rf);
    }
  }
  const sideRafters = Math.max(8, Math.floor(dTop * 1.1));
  for (let i = 0; i < sideRafters; i++) {
    const rz = ((i + 0.5) / sideRafters - 0.5) * (dTop - 0.6);
    for (const sx of [-1, 1]) {
      const rf = new THREE.Mesh(rafterSideGeo, i % 2 === 0 ? materials.stupaWhite : materials.crimsonWood);
      rf.position.set(sx * (wTop * 0.5 + 0.14), corniceY - 0.26, rz);
      g.add(rf);
    }
  }

  // 4. Deep Maroon-Crimson Bianma Grass Parapet (`赭红边玛草女儿墙`) + Gilded Roundels + Wooden Rain Spouts
  const bianmaH = Math.max(1.12, height * 0.13);
  const bianmaY = corniceY + 0.02;
  const bianmaMesh = new THREE.Mesh(
    createBatteredPrismGeometry(THREE, wTop + 0.22, dTop + 0.22, wTop + 0.34, dTop + 0.34, bianmaH),
    materials.bianmaWall
  );
  bianmaMesh.position.y = bianmaY;
  g.add(bianmaMesh);

  // Projecting white lime parapet coping lip (`白灰压顶线脚`)
  const coping = new THREE.Mesh(
    new THREE.BoxGeometry(wTop + 0.64, 0.26, dTop + 0.64),
    materials.stupaWhite
  );
  coping.position.y = bianmaY + bianmaH + 0.11;
  g.add(coping);

  // Gilded bronze sun-moon roundels (`鎏金铜镜`) with raised outer rings
  const roundelY = bianmaY + bianmaH * 0.52;
  const roundelGeo = new THREE.CylinderGeometry(0.36, 0.40, 0.14, 16);
  const frontRoundels = Math.max(3, frontBays);
  for (let i = 0; i < frontRoundels; i++) {
    const t = frontRoundels === 1 ? 0 : (i / (frontRoundels - 1) - 0.5) * (wTop - 2.4);
    const disc = new THREE.Mesh(roundelGeo, materials.gildedBronze);
    disc.rotation.x = Math.PI * 0.5;
    disc.position.set(t, roundelY, dTop * 0.5 + 0.18);
    g.add(disc);
  }
  const sideRoundels = Math.max(2, sideBays - 1);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < sideRoundels; i++) {
      const tz = sideRoundels === 1 ? 0 : (i / (sideRoundels - 1) - 0.5) * (dTop - 2.6);
      const disc = new THREE.Mesh(roundelGeo, materials.gildedBronze);
      disc.rotation.z = Math.PI * 0.5;
      disc.position.set(sx * (wTop * 0.5 + 0.18), roundelY, tz);
      g.add(disc);
    }
  }

  // Carved Tibetan cantilevered wooden rain spouts (`藏式长挑木排水槽`) along side parapets
  const spoutGeo = new THREE.BoxGeometry(1.05, 0.14, 0.18);
  for (const sx of [-1, 1]) {
    for (const sz of [-0.32, 0.32]) {
      const spout = new THREE.Mesh(spoutGeo, materials.darkTimber);
      spout.position.set(sx * (wTop * 0.5 + 0.45), bianmaY + 0.18, sz * dTop);
      g.add(spout);
    }
  }

  // 5. Recessed Crimson-Columned Front Entry Portico (`深廊朱柱前廊 + 莲座柱础 + 铜钉兽环大门`)
  const porticoW = Math.min(width * 0.52, Math.max(6.0, porticoCols * 1.78));
  const porticoH = Math.min(height * 0.42, 4.25);
  const porticoD = 2.25;
  const wallFrontAtPortico = depth * 0.5 - (porticoH * 0.5 / height) * batter;

  // Portico granite entrance deck & 4 stepped stone stairs with white side cheek-walls
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(porticoW + 1.25, plinthH + 0.18, porticoD + 1.0),
    materials.dressedStone
  );
  deck.position.set(0, plinthH * 0.5, depth * 0.5 + porticoD * 0.44);
  g.add(deck);

  for (let s = 0; s < 4; s++) {
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(porticoW * 0.72, 0.24, 0.42),
      materials.dressedStone
    );
    stepMesh.position.set(0, plinthH - s * 0.25, depth * 0.5 + porticoD + 0.22 + s * 0.36);
    g.add(stepMesh);
  }
  // Low flanking stair cheek-walls (`象眼石护栏`)
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.72, 1.55),
      materials.stupaWhite
    );
    cheek.position.set(sx * (porticoW * 0.36 + 0.16), plinthH * 0.56, depth * 0.5 + porticoD + 0.72);
    cheek.rotation.x = 0.28;
    g.add(cheek);
  }

  // Recessed vermilion double temple doors with gilded brass studs & twin ring knockers (`朱漆铜钉大门`)
  const doorW = porticoW * 0.56;
  const doorH = porticoH * 0.84;
  const doorBack = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, doorH, 0.24),
    materials.crimsonWood
  );
  doorBack.position.set(0, bodyBaseY + doorH * 0.5, wallFrontAtPortico + 0.08);
  g.add(doorBack);

  const doorInnerGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(doorW * 0.46, doorH * 0.74),
    materials.windowGlow
  );
  doorInnerGlow.position.set(0, bodyBaseY + doorH * 0.48, wallFrontAtPortico + 0.21);
  g.add(doorInnerGlow);

  // Twin gilded brass door knockers (`鎏金铜铺首`)
  const knockerGeo = new THREE.TorusGeometry(0.13, 0.032, 8, 16);
  for (const sx of [-1, 1]) {
    const knocker = new THREE.Mesh(knockerGeo, materials.gildedBronze);
    knocker.position.set(sx * 0.32, bodyBaseY + doorH * 0.42, wallFrontAtPortico + 0.24);
    g.add(knocker);
  }

  // Vermilion lacquered portico columns (`朱漆列柱`) + Octagonal lotus stone bases + Double Tibetan bow-brackets
  const colZ = depth * 0.5 + porticoD * 0.70;
  for (let i = 0; i < porticoCols; i++) {
    const cx = porticoCols === 1 ? 0 : (i / (porticoCols - 1) - 0.5) * (porticoW - 0.85);
    // Octagonal carved granite lotus base (`八角莲花柱础`)
    const colBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.30, 8),
      materials.dressedStone
    );
    colBase.position.set(cx, bodyBaseY + 0.15, colZ);
    g.add(colBase);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.21, porticoH - 0.58, 12),
      materials.crimsonWood
    );
    col.position.set(cx, bodyBaseY + 0.30 + (porticoH - 0.58) * 0.5, colZ);
    g.add(col);

    // Double-tiered Tibetan bow-shaped bracket capital (`双层彩绘弓形雀替`)
    const brk1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.40), materials.crimsonWood);
    brk1.position.set(cx, bodyBaseY + porticoH - 0.32, colZ);
    g.add(brk1);

    const brk2 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.22, 0.48), materials.paintedBeam);
    brk2.position.set(cx, bodyBaseY + porticoH - 0.14, colZ);
    g.add(brk2);
  }

  // Portico polychrome entablature + projecting Bianma eave canopy
  const entablature = new THREE.Mesh(
    new THREE.BoxGeometry(porticoW + 0.76, 0.48, porticoD + 0.72),
    materials.paintedBeam
  );
  entablature.position.set(0, bodyBaseY + porticoH + 0.16, depth * 0.5 + porticoD * 0.38);
  g.add(entablature);

  const porticoBianma = new THREE.Mesh(
    new THREE.BoxGeometry(porticoW + 1.02, 0.46, porticoD + 0.94),
    materials.bianmaWall
  );
  porticoBianma.position.set(0, bodyBaseY + porticoH + 0.60, depth * 0.5 + porticoD * 0.38);
  g.add(porticoBianma);

  const porticoCoping = new THREE.Mesh(
    new THREE.BoxGeometry(porticoW + 1.18, 0.14, porticoD + 1.08),
    materials.stupaWhite
  );
  porticoCoping.position.set(0, bodyBaseY + porticoH + 0.88, depth * 0.5 + porticoD * 0.38);
  g.add(porticoCoping);

  // Pleated 3D doorway Xiangbu brocade valance
  const doorValance = new THREE.Mesh(
    createPleatedCurtainGeometry(THREE, porticoW - 0.45, 1.02),
    materials.xiangbuCurtain
  );
  doorValance.position.set(0, bodyBaseY + porticoH - 0.56, colZ + 0.24);
  g.add(doorValance);

  // Emperor Qianlong 1756 Quad-Lingual Imperial Plaque (`满汉蒙藏「广觉寺」御匾`)
  if (hasGuangjuesiPlaque) {
    const plaqueBack = new THREE.Mesh(
      new THREE.BoxGeometry(4.05, 1.84, 0.24),
      materials.gildedBronze
    );
    plaqueBack.position.set(0, bodyBaseY + porticoH + 0.70, depth * 0.5 + porticoD * 0.90);
    g.add(plaqueBack);

    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.78, 1.60),
      materials.guangjuesiPlaque
    );
    plaqueFace.position.set(0, bodyBaseY + porticoH + 0.70, depth * 0.5 + porticoD * 0.90 + 0.13);
    g.add(plaqueFace);
  }

  // 6. Multi-story Sculpted Tibetan Windows on all 4 facades
  const storyH = height / stories;
  for (let st = 0; st < stories; st++) {
    const fracY = (st + 0.54) / stories;
    const wy = bodyBaseY + fracY * height;
    const curW = THREE.MathUtils.lerp(width, wTop, fracY);
    const curD = THREE.MathUtils.lerp(depth, dTop, fracY);
    const winH = Math.min(1.82, storyH * 0.50);
    const winW = winH * 0.72;
    const tiltSlopeZ = Math.atan2(batter, height);

    for (let i = 0; i < frontBays; i++) {
      const wx = frontBays === 1 ? 0 : (i / (frontBays - 1) - 0.5) * (curW - 2.6);
      if (st === 0 && Math.abs(wx) < porticoW * 0.56) continue;
      const win = buildTibetanWindow(THREE, materials, {
        width: winW,
        height: winH,
        withCurtain: st >= 1,
        animatedCurtains,
      });
      win.position.set(wx, wy, curD * 0.5 + 0.04);
      win.rotation.x = -tiltSlopeZ;
      g.add(win);
    }

    const backCount = Math.max(2, frontBays - 1);
    for (let i = 0; i < backCount; i++) {
      const wx = backCount === 1 ? 0 : (i / (backCount - 1) - 0.5) * (curW - 3.2);
      const win = buildTibetanWindow(THREE, materials, {
        width: winW * 0.9,
        height: winH * 0.9,
        withCurtain: false,
      });
      win.position.set(wx, wy, -(curD * 0.5 + 0.04));
      win.rotation.y = Math.PI;
      win.rotation.x = -tiltSlopeZ;
      g.add(win);
    }

    for (const sx of [-1, 1]) {
      for (let i = 0; i < sideBays; i++) {
        const wz = sideBays === 1 ? 0 : (i / (sideBays - 1) - 0.5) * (curD - 2.8);
        const win = buildTibetanWindow(THREE, materials, {
          width: winW * 0.92,
          height: winH * 0.94,
          withCurtain: st >= 1 && i % 2 === 0,
          animatedCurtains,
        });
        win.position.set(sx * (curW * 0.5 + 0.04), wy, wz);
        win.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        win.rotation.x = -tiltSlopeZ;
        g.add(win);
      }
    }
  }

  // 7. Flat Agatu Terrace Roof, Corner Gilded Dhvaja, Black Yak-Hair Standards, Dharma Wheel & Golden Pavilion
  const roofY = bianmaY + bianmaH + 0.16;
  const roofSlab = new THREE.Mesh(
    new THREE.BoxGeometry(wTop - 0.32, 0.22, dTop - 0.32),
    materials.agatuRoof
  );
  roofSlab.position.y = roofY - 0.16;
  g.add(roofSlab);

  // Corner Gilded Dhvaja (`四角鎏金铜宝幢`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const dhvaja = buildGildedDhvaja(THREE, materials, { scale: 0.76 });
      dhvaja.position.set(sx * (wTop * 0.5 - 0.36), roofY + 0.04, sz * (dTop * 0.5 - 0.36));
      g.add(dhvaja);
    }
  }

  // Twin Black Yak-Hair Victory Standards (`黑牦牛毛胜利幢`) flanking the front parapet
  if (width >= 14) {
    for (const sx of [-1, 1]) {
      const yak = buildYakHairVictoryStandard(THREE, materials, { scale: 0.85 });
      yak.position.set(sx * (wTop * 0.32), roofY + 0.04, dTop * 0.5 - 0.34);
      g.add(yak);
    }
  }

  if (hasDharmaWheel) {
    const dharma = buildDharmaWheelAndDeer(THREE, materials, { scale: width >= 18 ? 1.08 : 0.84 });
    dharma.position.set(0, roofY + 0.06, dTop * 0.5 - 0.32);
    g.add(dharma);
  }

  if (hasGildedPavilion) {
    const pav = buildGildedRoofPavilion(THREE, materials, {
      width: Math.min(6.4, wTop * 0.44),
      depth: Math.min(4.8, dTop * 0.40),
      height: 2.95,
    });
    pav.position.set(0, roofY - 0.06, -0.4);
    g.add(pav);
  } else if (hasClerestoryMonitor) {
    const monW = wTop * 0.44;
    const monD = dTop * 0.38;
    const monH = 1.55;
    const monitor = new THREE.Mesh(
      createBatteredPrismGeometry(THREE, monW, monD, monW - 0.25, monD - 0.25, monH),
      wallStyle === 'dongkuor-yellow' ? materials.yellowWall : materials.whiteWall
    );
    monitor.position.set(0, roofY - 0.06, -0.35);
    g.add(monitor);

    // Clerestory glowing lantern windows
    const clGlow = new THREE.Mesh(new THREE.PlaneGeometry(monW * 0.64, 0.55), materials.windowGlow);
    clGlow.position.set(0, roofY + monH * 0.52, -0.35 + monD * 0.5);
    g.add(clGlow);

    const monBianma = new THREE.Mesh(
      new THREE.BoxGeometry(monW - 0.10, 0.40, monD - 0.10),
      materials.bianmaWall
    );
    monBianma.position.set(0, roofY + monH + 0.14, -0.35);
    g.add(monBianma);

    const monJewel = buildGildedDhvaja(THREE, materials, { scale: 0.66 });
    monJewel.position.set(0, roofY + monH + 0.34, -0.35);
    g.add(monJewel);
  }

  return enableGroupShadows(g);
}

/**
 * v2 Authentic Tibetan White Bottleneck Stupa (`覆钵式舍利白塔 v2`)
 * Upgraded with 3D sculpted lotus petals, deep gilded Buddha niche & fluttering ceremonial silk khata ribbons!
 */
export function buildTibetanWhiteStupa(THREE, materials, { scale = 1.0, flagAnimList = null } = {}) {
  const g = new THREE.Group();

  const skirt = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 3.8), materials.graniteWall);
  skirt.position.y = -1.2;
  g.add(skirt);

  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.68, 3.6), materials.stupaWhite);
  tier1.position.y = 0.34;
  g.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.62, 2.92), materials.stupaWhite);
  tier2.position.y = 0.99;
  g.add(tier2);

  const crimsonBand = new THREE.Mesh(new THREE.BoxGeometry(2.60, 0.28, 2.60), materials.bianmaWall);
  crimsonBand.position.y = 1.44;
  g.add(crimsonBand);

  const lotusStep = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.36, 2.38), materials.stupaWhite);
  lotusStep.position.y = 1.76;
  g.add(lotusStep);

  // Sculpted 3D upturned lotus petal ring (`立体仰莲瓣`) encircling the base of the Bumpa dome
  const petalGeo = new THREE.ConeGeometry(0.18, 0.42, 5);
  for (let p = 0; p < 16; p++) {
    const ang = (p / 16) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, p % 2 === 0 ? materials.gildedBronze : materials.stupaWhite);
    petal.position.set(Math.cos(ang) * 1.04, 2.02, Math.sin(ang) * 1.04);
    petal.rotation.z = -Math.cos(ang) * 0.28;
    petal.rotation.x = Math.sin(ang) * 0.28;
    g.add(petal);
  }

  // Lathe-turned snow-white bottleneck Bumpa dome (`覆钵塔瓶`)
  const bumpaPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.94, 0.0),
    new THREE.Vector2(1.08, 0.35),
    new THREE.Vector2(1.20, 0.96),
    new THREE.Vector2(1.16, 1.56),
    new THREE.Vector2(0.96, 2.04),
    new THREE.Vector2(0.62, 2.32),
    new THREE.Vector2(0.46, 2.44),
    new THREE.Vector2(0.0, 2.44),
  ];
  const bumpa = new THREE.Mesh(new THREE.LatheGeometry(bumpaPts, 24), materials.stupaWhite);
  bumpa.position.y = 1.94;
  g.add(bumpa);

  // Recessed arched Yanguangmen Buddha shrine (`深凹眼光门佛龛` with miniature golden Buddha silhouette)
  const nicheFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.28), materials.gildedBronze);
  nicheFrame.position.set(0, 3.16, 1.08);
  g.add(nicheFrame);

  const nicheBack = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.76), materials.windowGlow);
  nicheBack.position.set(0, 3.16, 1.23);
  g.add(nicheBack);

  const miniBuddha = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 8), materials.gildedBronze);
  miniBuddha.position.set(0, 3.08, 1.26);
  g.add(miniBuddha);

  const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.96), materials.bianmaWall);
  harmika.position.y = 4.64;
  g.add(harmika);

  // 13-Ring Gilded Bronze Xianglun Spire + Umbrella Canopy + Sun-Moon Flame Jewel
  const spirePts = [new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.47, 0.0)];
  const rings = 13;
  const spireH = 2.08;
  for (let i = 0; i < rings; i++) {
    const t0 = i / rings;
    const t1 = (i + 0.55) / rings;
    const t2 = (i + 1) / rings;
    const rOuter = THREE.MathUtils.lerp(0.45, 0.13, t0);
    const rInner = rOuter * 0.78;
    spirePts.push(new THREE.Vector2(rOuter, t0 * spireH));
    spirePts.push(new THREE.Vector2(rOuter, t1 * spireH));
    spirePts.push(new THREE.Vector2(rInner, t2 * spireH));
  }
  spirePts.push(
    new THREE.Vector2(0.46, spireH + 0.14),
    new THREE.Vector2(0.38, spireH + 0.26),
    new THREE.Vector2(0.11, spireH + 0.34),
    new THREE.Vector2(0.21, spireH + 0.54),
    new THREE.Vector2(0.14, spireH + 0.74),
    new THREE.Vector2(0.07, spireH + 0.98),
    new THREE.Vector2(0.0, spireH + 1.22)
  );
  const spire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 18), materials.gildedBronze);
  spire.position.y = 4.92;
  g.add(spire);

  // Four silk khata ceremonial ribbons (`彩绸飘带`) trailing from the golden umbrella canopy
  const ribbonGeo = new THREE.PlaneGeometry(0.14, 1.65);
  for (let r = 0; r < 4; r++) {
    const ang = (r / 4) * Math.PI * 2 + Math.PI * 0.25;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * 0.42, 4.92 + spireH + 0.14, Math.sin(ang) * 0.42);
    pivot.rotation.y = -ang;
    const rib = new THREE.Mesh(ribbonGeo, materials.prayerFlags[r % materials.prayerFlags.length]);
    rib.position.y = -0.82;
    pivot.add(rib);
    g.add(pivot);
    if (flagAnimList) {
      flagAnimList.push({ pivot, phase: r * 1.4, amp: 0.16 });
    }
  }

  g.scale.setScalar(scale);
  return enableGroupShadows(g);
}

/**
 * v2 Engineered Granite Retaining Terrace (`花岗岩毛石挡土驳岸 + 扶壁垛 + 望柱`)
 */
export function buildRetainingTerrace(
  THREE,
  materials,
  { w = 24, d = 18, height = 7.5, batter = 0.75, whiteParapet = true, openSouthGap = 0 } = {}
) {
  const g = new THREE.Group();

  const mass = new THREE.Mesh(
    createBatteredPrismGeometry(THREE, w + batter * 2, d + batter * 2, w, d, height),
    materials.graniteWall
  );
  mass.position.y = -height;
  g.add(mass);

  // Dressed granite vertical buttress pilasters (`石砌扶壁垛`) strengthening the south retaining wall
  const buttressCount = Math.max(2, Math.floor(w / 7.5));
  for (let i = 0; i <= buttressCount; i++) {
    const bx = (i / buttressCount - 0.5) * (w - 1.4);
    if (openSouthGap > 0 && Math.abs(bx) < openSouthGap * 0.52) continue;
    const bt = new THREE.Mesh(
      createBatteredPrismGeometry(THREE, 1.15, 0.95, 0.75, 0.48, height * 0.92),
      materials.dressedStone
    );
    bt.position.set(bx, -height * 0.92, d * 0.5 + 0.34);
    g.add(bt);
  }

  const deck = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.18, d - 0.1), materials.courtyardPaving);
  deck.position.y = -0.06;
  g.add(deck);

  if (whiteParapet) {
    const pH = 0.74;
    const pT = 0.38;
    const addWallSeg = (segW, segD, px, pz) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(segW, pH, segD), materials.whiteWall);
      wall.position.set(px, pH * 0.5, pz);
      g.add(wall);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(segW + 0.08, 0.13, segD + 0.08), materials.bianmaWall);
      cap.position.set(px, pH + 0.05, pz);
      g.add(cap);
    };

    addWallSeg(pT, d - 0.2, w * 0.5 - pT * 0.5, 0);
    addWallSeg(pT, d - 0.2, -(w * 0.5 - pT * 0.5), 0);

    if (openSouthGap > 0 && openSouthGap < w - 2) {
      const wingW = (w - openSouthGap) * 0.5;
      addWallSeg(wingW, pT, -(openSouthGap * 0.5 + wingW * 0.5), d * 0.5 - pT * 0.5);
      addWallSeg(wingW, pT, openSouthGap * 0.5 + wingW * 0.5, d * 0.5 - pT * 0.5);
    } else {
      addWallSeg(w, pT, 0, d * 0.5 - pT * 0.5);
    }

    // Carved white-stone corner finial posts (`白石望柱`)
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.18, 0.56), materials.stupaWhite);
      post.position.set(sx * (w * 0.5 - 0.22), 0.59, d * 0.5 - 0.22);
      g.add(post);
      const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.64), materials.bianmaWall);
      pCap.position.set(sx * (w * 0.5 - 0.22), 1.24, d * 0.5 - 0.22);
      g.add(pCap);
    }
  }

  return enableGroupShadows(g);
}

/**
 * Stepped Granite Mountain Stairway (`盘山石阶与白墙红顶护栏`)
 */
export function buildSteppedStairway(THREE, materials, { x1, y1, z1, x2, y2, z2, width = 3.6 } = {}) {
  const g = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const horizLen = Math.hypot(dx, dz);
  if (horizLen < 0.5) return g;

  const dy = y2 - y1;
  const yaw = Math.atan2(dx, dz);
  const steps = Math.max(5, Math.round(Math.max(horizLen / 0.55, Math.abs(dy) / 0.26)));
  const treadD = horizLen / steps;
  const stepRise = dy / steps;

  const flight = new THREE.Group();
  flight.position.set(x1, y1, z1);
  flight.rotation.y = yaw;

  const treadGeo = new THREE.BoxGeometry(width, Math.abs(stepRise) + 0.35, treadD + 0.08);
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const step = new THREE.Mesh(treadGeo, materials.dressedStone);
    step.position.set(0, t * dy - 0.14, t * horizLen);
    flight.add(step);
  }

  const slopeLen = Math.hypot(horizLen, dy);
  const slopeAngle = Math.atan2(dy, horizLen);
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.45, 2.4, slopeLen + 0.6),
    materials.graniteWall
  );
  spine.position.set(0, dy * 0.5 - 1.32, horizLen * 0.5);
  spine.rotation.x = -slopeAngle;
  flight.add(spine);

  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, slopeLen + 0.4), materials.whiteWall);
    rail.position.set(sx * (width * 0.5 + 0.16), dy * 0.5 + 0.36, horizLen * 0.5);
    rail.rotation.x = -slopeAngle;
    flight.add(rail);

    const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, slopeLen + 0.45), materials.bianmaWall);
    railCap.position.set(sx * (width * 0.5 + 0.16), dy * 0.5 + 0.85, horizLen * 0.5);
    railCap.rotation.x = -slopeAngle;
    flight.add(railCap);
  }

  g.add(flight);
  return enableGroupShadows(g);
}

/**
 * Tibetan Octagonal Bronze Courtyard Lantern (`藏式八角铜宫灯`) — illuminates stairs & plazas at dusk/night!
 */
export function buildTibetanCourtyardLantern(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.38, 0.36, 8), materials.dressedStone);
  base.position.y = 0.18;
  g.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.85, 8), materials.crimsonWood);
  post.position.y = 1.25;
  g.add(post);

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.14, 8), materials.agedBronze);
  tray.position.y = 2.22;
  g.add(tray);

  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.56, 8), materials.lanternGlass);
  lanternGlass.position.y = 2.56;
  g.add(lanternGlass);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.34, 8), materials.gildedBronze);
  cap.position.y = 2.98;
  g.add(cap);

  g.scale.setScalar(scale);
  return enableGroupShadows(g);
}

/**
 * Emperor Qianlong Quad-Lingual Commemorative Stone Stele (`乾隆御制满汉蒙藏四体文石碑`)
 */
export function buildImperialStoneStele(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.52, 1.45), materials.dressedStone);
  plinth.position.y = 0.26;
  g.add(plinth);

  const lotusSeat = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.36, 0.96), materials.stupaWhite);
  lotusSeat.position.y = 0.70;
  g.add(lotusSeat);

  const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.75, 0.36), materials.dressedStone);
  tablet.position.y = 2.24;
  g.add(tablet);

  for (const sz of [-1, 1]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 2.50), materials.steleFace);
    face.position.set(0, 2.24, sz * 0.19);
    if (sz < 0) face.rotation.y = Math.PI;
    g.add(face);
  }

  // Carved dragon-cloud stele crown (`螭首碑额`)
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.44, 12), materials.dressedStone);
  crown.rotation.x = Math.PI * 0.5;
  crown.position.y = 3.68;
  g.add(crown);

  const finial = buildGildedDhvaja(THREE, materials, { scale: 0.34 });
  finial.position.y = 4.24;
  g.add(finial);

  g.scale.setScalar(scale);
  return enableGroupShadows(g);
}

/**
 * Carved Tibetan Mani Stone Pile (`玛尼堆经石`) along pilgrim slopes (ZERO spheres!)
 */
export function buildManiStonePile(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const slabGeo = new THREE.DodecahedronGeometry(0.42, 0);
  const tiers = [
    { count: 9, r: 1.05, y: 0.22, s: 1.0 },
    { count: 6, r: 0.65, y: 0.60, s: 0.85 },
    { count: 3, r: 0.28, y: 0.94, s: 0.72 },
  ];
  tiers.forEach((tier, ti) => {
    for (let i = 0; i < tier.count; i++) {
      const ang = (i / tier.count) * Math.PI * 2 + ti * 0.7;
      const mat = i % 3 === 0 ? materials.stupaWhite : i % 3 === 1 ? materials.dressedStone : materials.graniteBoulder;
      const slab = new THREE.Mesh(slabGeo, mat);
      slab.position.set(Math.cos(ang) * tier.r, tier.y, Math.sin(ang) * tier.r);
      slab.scale.set(1.25 * tier.s, 0.48 * tier.s, 0.95 * tier.s);
      slab.rotation.set(0.15 * ti, ang, 0.1 * i);
      g.add(slab);
    }
  });

  // Standing inscribed prayer tablet atop the Mani cairn
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.74, 0.14), materials.stupaWhite);
  topSlab.position.y = 1.38;
  topSlab.rotation.y = 0.25;
  g.add(topSlab);

  g.scale.setScalar(scale);
  return enableGroupShadows(g);
}

/**
 * Covered Tibetan Prayer-Wheel Corridor (`六字真言铜转经廊`)
 */
export function buildPrayerWheelGallery(THREE, materials, { count = 14, length = 12.2 } = {}) {
  const g = new THREE.Group();
  const wheels = [];

  const base = new THREE.Mesh(new THREE.BoxGeometry(length + 0.8, 0.7, 1.9), materials.dressedStone);
  base.position.y = 0.2;
  g.add(base);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(length + 0.4, 2.3, 0.32), materials.whiteWall);
  backWall.position.set(0, 1.55, -0.68);
  g.add(backWall);

  const postCount = 5;
  for (let i = 0; i < postCount; i++) {
    const px = (i / (postCount - 1) - 0.5) * length;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.25, 10), materials.crimsonWood);
    post.position.set(px, 1.58, 0.62);
    g.add(post);
  }

  const beam = new THREE.Mesh(new THREE.BoxGeometry(length + 0.6, 0.24, 1.85), materials.paintedBeam);
  beam.position.set(0, 2.74, 0);
  g.add(beam);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(length + 0.9, 0.32, 2.15), materials.bianmaWall);
  roof.position.set(0, 3.00, 0);
  g.add(roof);

  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.68, 16);
  const capGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.06, 16);
  const spindleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8);

  for (let i = 0; i < count; i++) {
    const wx = ((i + 0.5) / count - 0.5) * (length - 0.8);
    const pivot = new THREE.Group();
    pivot.position.set(wx, 1.35, 0.04);

    pivot.add(new THREE.Mesh(wheelGeo, materials.prayerWheel));
    const topCap = new THREE.Mesh(capGeo, materials.gildedBronze);
    topCap.position.y = 0.36;
    pivot.add(topCap);
    const botCap = new THREE.Mesh(capGeo, materials.gildedBronze);
    botCap.position.y = -0.36;
    pivot.add(botCap);
    pivot.add(new THREE.Mesh(spindleGeo, materials.darkTimber));

    g.add(pivot);
    wheels.push({ pivot, speed: 0.72 + (i % 3) * 0.18 });
  }

  return { group: enableGroupShadows(g), wheels };
}

/**
 * Tibetan Weisang Pine-Incense Furnace (`煨桑炉`) with glowing embers & animated smoke cards
 */
export function buildWeisangBurner(THREE, materials, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const smokePuffs = [];

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.65, 2.15), materials.dressedStone);
  base.position.y = 0.22;
  g.add(base);

  const hearth = new THREE.Mesh(
    createBatteredPrismGeometry(THREE, 1.68, 1.68, 1.32, 1.32, 1.65),
    materials.stupaWhite
  );
  hearth.position.y = 0.54;
  g.add(hearth);

  const fireFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.18), materials.agedBronze);
  fireFrame.position.set(0, 1.25, 0.75);
  g.add(fireFrame);

  const ember = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.62), materials.emberGlow);
  ember.position.set(0, 1.24, 0.85);
  g.add(ember);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.26, 1.56), materials.bianmaWall);
  collar.position.y = 2.30;
  g.add(collar);

  const hood = new THREE.Mesh(
    createBatteredPrismGeometry(THREE, 1.72, 1.72, 0.72, 0.72, 0.88),
    materials.agedBronze
  );
  hood.position.y = 2.43;
  g.add(hood);

  const finial = buildGildedDhvaja(THREE, materials, { scale: 0.44 });
  finial.position.y = 3.28;
  g.add(finial);

  const puffGeo = new THREE.PlaneGeometry(1.45, 1.45);
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(puffGeo, materials.incenseSmoke);
    puff.position.set(0, 3.6 + i * 0.7, 0);
    g.add(puff);
    smokePuffs.push({ mesh: puff, phase: i / 6, driftSeed: i * 1.7 + 0.5 });
  }

  g.scale.setScalar(scale);
  return { group: enableGroupShadows(g), smokePuffs };
}

/**
 * Inner Mongolian Yinshan Stone Aobao Cairn & Five-Color Wind-Horse Prayer Flags (`阴山蒙古敖包与五彩经幡阵`)
 */
export function buildAobaoAndPrayerFlags(THREE, materials, { scale = 1.0, flagAnimList = null } = {}) {
  const g = new THREE.Group();

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 3.35, 1.15, 10), materials.graniteWall);
  tier1.position.y = 0.45;
  g.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.35, 1.05, 9), materials.graniteBoulder);
  tier2.position.y = 1.50;
  g.add(tier2);

  const rockGeo = new THREE.DodecahedronGeometry(0.45, 0);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const rad = i % 2 === 0 ? 2.85 : 1.95;
    const rock = new THREE.Mesh(rockGeo, materials.graniteBoulder);
    rock.position.set(Math.cos(ang) * rad, i % 2 === 0 ? 0.35 : 1.25, Math.sin(ang) * rad);
    rock.scale.set(1.2, 0.72, 0.95);
    rock.rotation.set(i * 0.5, ang, i * 0.3);
    g.add(rock);
  }

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 7.8, 8), materials.birchBark);
  mast.position.y = 4.3;
  g.add(mast);

  const spear = buildGildedDhvaja(THREE, materials, { scale: 0.45 });
  spear.position.y = 8.15;
  g.add(spear);

  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 2.9, 5), materials.darkTimber);
    twig.position.set(Math.cos(ang) * 0.35, 2.75, Math.sin(ang) * 0.35);
    twig.rotation.z = -Math.cos(ang) * 0.24;
    twig.rotation.x = Math.sin(ang) * 0.24;
    g.add(twig);
  }

  const lines = 6;
  const flagGeo = new THREE.PlaneGeometry(0.46, 0.58);
  for (let l = 0; l < lines; l++) {
    const ang = (l / lines) * Math.PI * 2 + 0.25;
    const anchorR = 7.4;
    const ax = Math.cos(ang) * anchorR;
    const az = Math.sin(ang) * anchorR;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), materials.darkTimber);
    post.position.set(ax, 0.9, az);
    g.add(post);

    const start = new THREE.Vector3(0, 7.3, 0);
    const mid = new THREE.Vector3(ax * 0.52, 3.85, az * 0.52);
    const end = new THREE.Vector3(ax, 1.85, az);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);

    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.02, 5, false), materials.darkTimber));

    const flagsPerLine = 9;
    for (let f = 0; f < flagsPerLine; f++) {
      const t = (f + 0.7) / (flagsPerLine + 0.6);
      const pt = curve.getPoint(t);
      const pivot = new THREE.Group();
      pivot.position.copy(pt);
      pivot.rotation.y = -ang;

      const flagMat = materials.prayerFlags[(l + f) % materials.prayerFlags.length];
      const flag = new THREE.Mesh(flagGeo, flagMat);
      flag.position.y = -0.30;
      pivot.add(flag);
      g.add(pivot);

      if (flagAnimList) {
        flagAnimList.push({ pivot, phase: l * 1.1 + f * 0.55, amp: 0.22 + (f % 3) * 0.04 });
      }
    }
  }

  g.scale.setScalar(scale);
  return enableGroupShadows(g);
}

/**
 * Tibetan-Mongolian Single-Arch Stone & Crimson-Timber Creek Bridge (`五当沟石木拱桥`)
 */
export function buildCreekStoneBridge(THREE, materials, { span = 14.5, width = 5.2 } = {}) {
  const g = new THREE.Group();

  for (const sz of [-1, 1]) {
    const abut = new THREE.Mesh(
      createBatteredPrismGeometry(THREE, width + 1.8, 3.8, width + 0.8, 2.8, 4.4),
      materials.graniteWall
    );
    abut.position.set(0, -3.2, sz * (span * 0.5 + 1.1));
    g.add(abut);
  }

  const segs = 14;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const tm = (t0 + t1) * 0.5;
    const z = (tm - 0.5) * span;
    const archY = Math.sin(tm * Math.PI) * 1.38;
    const slope = Math.cos(tm * Math.PI) * (1.38 * Math.PI / span);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.56, span / segs + 0.16), materials.dressedStone);
    slab.position.set(0, archY + 0.85, z);
    slab.rotation.x = -Math.atan(slope);
    g.add(slab);

    const rib = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.44, span / segs + 0.12), materials.graniteWall);
    rib.position.set(0, archY + 0.42, z);
    rib.rotation.x = -Math.atan(slope);
    g.add(rib);

    if (i % 2 === 0 || i === segs - 1) {
      for (const sx of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), materials.crimsonWood);
        post.position.set(sx * (width * 0.5 - 0.14), archY + 1.52, z);
        g.add(post);
      }
    }
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, span / segs + 0.12), materials.crimsonWood);
      rail.position.set(sx * (width * 0.5 - 0.14), archY + 1.98, z);
      rail.rotation.x = -Math.atan(slope);
      g.add(rail);
    }
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.85, 0.56), materials.stupaWhite);
      pillar.position.set(sx * (width * 0.5 + 0.16), 1.65, sz * (span * 0.5 + 0.3));
      g.add(pillar);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.20, 0.66), materials.bianmaWall);
      cap.position.set(sx * (width * 0.5 + 0.16), 2.62, sz * (span * 0.5 + 0.3));
      g.add(cap);

      const jewel = buildGildedDhvaja(THREE, materials, { scale: 0.34 });
      jewel.position.set(sx * (width * 0.5 + 0.16), 2.72, sz * (span * 0.5 + 0.3));
      g.add(jewel);
    }
  }

  return enableGroupShadows(g);
}

/**
 * Terraced Snow-White Flat-Roofed Tibetan Monk Residence Courtyard (`环山白墙平顶僧舍`)
 */
export function buildMonkCourtyardHouse(
  THREE,
  materials,
  { w = 8.4, d = 6.2, stories = 2, hasCourtyard = true } = {}
) {
  const g = new THREE.Group();
  const h = stories === 2 ? 5.6 : 3.2;

  const plinth = new THREE.Mesh(
    createBatteredPrismGeometry(THREE, w + 0.9, d + 0.9, w + 0.25, d + 0.25, 3.4),
    materials.graniteWall
  );
  plinth.position.y = -2.8;
  g.add(plinth);

  const body = new THREE.Mesh(
    createBatteredPrismGeometry(THREE, w, d, w - 0.42, d - 0.42, h),
    materials.whiteWall
  );
  body.position.y = 0.6;
  g.add(body);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w - 0.28, 0.48, d - 0.28), materials.bianmaWall);
  trim.position.y = 0.6 + h + 0.23;
  g.add(trim);

  const coping = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.12, d - 0.18), materials.stupaWhite);
  coping.position.y = 0.6 + h + 0.50;
  g.add(coping);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(w - 0.52, 0.16, d - 0.52), materials.agatuRoof);
  roof.position.y = 0.6 + h + 0.40;
  g.add(roof);

  const bays = Math.max(2, Math.floor(w / 2.6));
  for (let st = 0; st < stories; st++) {
    const wy = 0.6 + ((st + 0.55) / stories) * h;
    for (let i = 0; i < bays; i++) {
      const wx = bays === 1 ? 0 : (i / (bays - 1) - 0.5) * (w - 2.4);
      if (st === 0 && i === Math.floor(bays / 2)) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.95, 0.18), materials.crimsonWood);
        door.position.set(wx, 1.55, d * 0.5);
        g.add(door);
        continue;
      }
      const win = buildTibetanWindow(THREE, materials, { width: 0.92, height: 1.18, withCurtain: false });
      win.position.set(wx, wy, d * 0.5 - st * 0.12 + 0.02);
      g.add(win);
    }
  }

  if (hasCourtyard) {
    const cw = w + 1.0;
    const cd = 3.2;
    const cz = d * 0.5 + cd * 0.5;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(cw, 2.4, cd), materials.graniteWall);
    floor.position.set(0, -0.65, cz);
    g.add(floor);

    for (const sx of [-1, 1]) {
      const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, cd), materials.whiteWall);
      sideW.position.set(sx * (cw * 0.5 - 0.14), 1.12, cz);
      g.add(sideW);
    }
    const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.36, 1.15, 0.28), materials.whiteWall);
    frontWallL.position.set(-cw * 0.32, 1.12, d * 0.5 + cd - 0.14);
    g.add(frontWallL);

    const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.36, 1.15, 0.28), materials.whiteWall);
    frontWallR.position.set(cw * 0.32, 1.12, d * 0.5 + cd - 0.14);
    g.add(frontWallR);
  }

  return enableGroupShadows(g);
}
