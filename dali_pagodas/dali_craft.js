/**
 * Dali Three Pagodas of Chongsheng Temple (`云南大理 · 崇圣寺三塔 · 唐南诏丰佑 824–859 / 宋大理国`)
 * High-Fidelity Procedural Architectural Craftsmanship Library (v2 — Museum-Grade Overhaul)
 *
 * Authentic Dianxi / Nanzhao / Bai Structural Modules:
 *   1. `createQianxunSquarePagoda` — 69.13m (36.8u) 16-Tier Tang Square Dense-Eave Brick Pagoda
 *      with carved marble Sumeru dual-terrace, lotus finials, parabolic entasis, dentil corbel bands,
 *      64 curved corner hip ridges, 64 bronze wind-bells, vaulted E/W Buddha portals, 60 arched upper
 *      niches, 13-ring Dharma spire, 8-rib canopy, catenary guy chains & sculpted Golden Garuda.
 *   2. `createOctagonalTwinPagoda` — 10-Tier Song Octagonal Leaning Twin Pagoda with grounded horizontal
 *      octagonal Sumeru terrace, ~1.22° historical tilt, corner pilasters, framed shrine portals,
 *      80 curved corner hip ridges, 80 wind-bells, arched niches & triple-gourd lotus spire.
 *   3. `createNanzhaoHipGableHall` — Single/Double-Eave Xieshan Hall with multi-part `斗栱`, `雀替`,
 *      polychrome architraves, extruded `歇山山花` + `博风板` + `悬鱼`, sculpted `鸱吻`/`脊兽`,
 *      under-eave rafters, optional standing `雨铜观音圣像`, and Bai stepped ear-gable walls.
 *   4. `createBaiSanfangScreenWall`, `createFourPillarDaliPaifang`, `createOctagonalBellPavilion`
 *      (with sculpted `南诏建极大钟` & striking ram), `createYongzhenSteleMonument` (sculpted `赑屃` + `螭首`),
 *      `createBronzeGuardianLion`, `createLotusMarbleBridge` (extruded semicircular stone arch vault),
 *      `createDaliStoneLantern`, `createBronzeRitualCenser`.
 *   5. `createCangshanMountainRange` & `createEastErhaiHills` — Continuous multi-octave snow-capped
 *      Cangshan massif (`点苍山十九峰十八溪`) & East Erhai hills (zero cone volcanoes!).
 *   6. `createErhaiSailboat`, `createErhaiEgretBird`, `createPoolLotusCluster`.
 */

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = c.userData && c.userData.noShadowCast ? false : cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// ---------------------------------------------------------------------------
// 0. Reusable Sculpted Architectural Primitives
// ---------------------------------------------------------------------------

/**
 * Carved Dali Marble Lotus-Bud Balustrade Finial (`仰莲望柱头`) via LatheGeometry
 */
export function createLotusFinialGeo(THREE, scale = 1.0) {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.145 * scale, 0.0),
    new THREE.Vector2(0.155 * scale, 0.055 * scale),
    new THREE.Vector2(0.105 * scale, 0.095 * scale),
    new THREE.Vector2(0.135 * scale, 0.165 * scale),
    new THREE.Vector2(0.115 * scale, 0.245 * scale),
    new THREE.Vector2(0.062 * scale, 0.305 * scale),
    new THREE.Vector2(0.01, 0.355 * scale),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Tang-Song Multi-Part `斗栱` Bracket Set (`栌斗 + 泥道栱 + 华栱 + 散斗 + 耍头`)
 */
export function createDougongBracketSet(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  // Base cap block (`栌斗`)
  const ludou = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20 * s, 0.15 * s, 0.16 * s, 4),
    materials.dianxiChestnutTimber
  );
  ludou.rotation.y = Math.PI * 0.25;
  ludou.position.y = 0.08 * s;

  // Transverse arm (`泥道栱`)
  const nidao = new THREE.Mesh(
    new THREE.BoxGeometry(0.18 * s, 0.14 * s, 0.78 * s),
    materials.paintedBracketBeam
  );
  nidao.position.y = 0.20 * s;

  // Outward cantilevered arm (`华栱`)
  const huagong = new THREE.Mesh(
    new THREE.BoxGeometry(0.62 * s, 0.14 * s, 0.18 * s),
    materials.dianxiChestnutTimber
  );
  huagong.position.set(0.10 * s, 0.24 * s, 0);

  // Upper cross arm (`慢栱`)
  const mangong = new THREE.Mesh(
    new THREE.BoxGeometry(0.18 * s, 0.13 * s, 1.02 * s),
    materials.paintedBracketBeam
  );
  mangong.position.set(0.18 * s, 0.35 * s, 0);

  // Outer gilded snout (`耍头/昂嘴`)
  const ang = new THREE.Mesh(
    new THREE.BoxGeometry(0.46 * s, 0.10 * s, 0.12 * s),
    materials.gildedSpireBronze
  );
  ang.position.set(0.32 * s, 0.34 * s, 0);
  ang.rotation.z = -0.22;

  // Flanking bearing blocks (`散斗`)
  const sandouGeo = new THREE.BoxGeometry(0.14 * s, 0.10 * s, 0.14 * s);
  for (const dz of [-0.34 * s, 0, 0.34 * s]) {
    const sd = new THREE.Mesh(sandouGeo, materials.dianxiChestnutTimber);
    sd.position.set(0.18 * s, 0.44 * s, dz);
    g.add(sd);
  }

  g.add(ludou, nidao, huagong, mangong, ang);
  return g;
}

/**
 * Sculpted Concave Polygonal Pagoda/Pavilion Eave Geometry (`密檐反宇翘角`)
 */
export function createConcavePolygonEaveGeo(
  THREE,
  {
    sides = 4,
    innerR = 4.0,
    outerR = 5.4,
    height = 0.85,
    cornerFlare = 1.08,
    cornerLift = 0.22,
    radialSegs = 6,
    subPerEdge = 5,
    yawOffset = Math.PI * 0.25,
  }
) {
  const ringPts = sides * subPerEdge;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r <= radialSegs; r++) {
    const t = r / radialSegs; // 0 = inner wall contact, 1 = outer eave drip
    const sag = Math.pow(t, 1.55);
    const yBase = height * (1 - sag);

    for (let s = 0; s <= ringPts; s++) {
      const edgeIdx = Math.floor(s / subPerEdge) % sides;
      const uEdge = (s % subPerEdge) / subPerEdge;
      const a0 = yawOffset + (edgeIdx / sides) * Math.PI * 2;
      const a1 = yawOffset + ((edgeIdx + 1) / sides) * Math.PI * 2;

      const x0 = Math.cos(a0);
      const z0 = Math.sin(a0);
      const x1 = Math.cos(a1);
      const z1 = Math.sin(a1);
      const px = x0 + (x1 - x0) * uEdge;
      const pz = z0 + (z1 - z0) * uEdge;

      // Distance from edge midpoint (`0` at center of wall, `1` at corners)
      const edgeCornerWeight = Math.pow(Math.abs(uEdge - 0.5) * 2.0, 2.35);
      const flare = 1.0 + (cornerFlare - 1.0) * edgeCornerWeight * Math.pow(t, 1.35);
      const rad = (innerR + (outerR - innerR) * t) * flare;
      const lift = cornerLift * edgeCornerWeight * Math.pow(t, 2.1);

      positions.push(px * rad, yBase + lift, pz * rad);
      uvs.push((s / subPerEdge) * 2.0, t * 1.4);
    }
  }

  const stride = ringPts + 1;
  for (let r = 0; r < radialSegs; r++) {
    for (let s = 0; s < ringPts; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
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
 * Curved Corner Hip Ridges (`戗脊与翘角脊饰`) sweeping down every corner of a polygonal eave
 */
function addPolygonCornerRidges(
  THREE,
  parent,
  mat,
  {
    sides = 4,
    innerR = 4.0,
    outerR = 5.4,
    height = 0.85,
    cornerFlare = 1.08,
    cornerLift = 0.22,
    yawOffset = Math.PI * 0.25,
    ridgeR = 0.08,
    finialMat = null,
  }
) {
  for (let c = 0; c < sides; c++) {
    const a = yawOffset + (c / sides) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const p0 = new THREE.Vector3(ca * innerR, height + ridgeR * 0.45, sa * innerR);
    const midR = (innerR + outerR) * 0.52 * (1 + (cornerFlare - 1) * 0.42);
    const p1 = new THREE.Vector3(ca * midR, height * 0.34 + cornerLift * 0.22 + ridgeR * 0.45, sa * midR);
    const tipR = outerR * cornerFlare;
    const p2 = new THREE.Vector3(ca * tipR, cornerLift + ridgeR * 0.65, sa * tipR);

    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, ridgeR, 6, false), mat);
    parent.add(tube);

    if (finialMat) {
      const tipOrn = new THREE.Mesh(
        new THREE.ConeGeometry(ridgeR * 1.15, ridgeR * 3.1, 6),
        finialMat
      );
      tipOrn.position.set(p2.x, p2.y + ridgeR * 1.2, p2.z);
      parent.add(tipOrn);
    }
  }
}

/**
 * Sculpted Seated Shakyamuni Buddha inside Pagoda Portals (`结跏趺坐鎏金佛像`)
 */
export function createSeatedBuddhaSculpture(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  // Double Lotus Throne (`仰覆莲座`)
  const thronePts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.46 * s, 0.0),
    new THREE.Vector2(0.42 * s, 0.09 * s),
    new THREE.Vector2(0.30 * s, 0.18 * s),
    new THREE.Vector2(0.44 * s, 0.29 * s),
    new THREE.Vector2(0.41 * s, 0.34 * s),
    new THREE.Vector2(0.01, 0.34 * s),
  ];
  const throne = new THREE.Mesh(new THREE.LatheGeometry(thronePts, 14), materials.gildedSpireBronze);
  g.add(throne);

  // Crossed lotus-posture legs (`结跏趺坐膝`)
  const legs = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32 * s, 0.38 * s, 0.20 * s, 12),
    materials.shrineGildedBuddha
  );
  legs.scale.set(0.86, 1.0, 1.16);
  legs.position.y = 0.44 * s;
  g.add(legs);

  // Draped torso (`佛身袈裟`)
  const torsoPts = [
    new THREE.Vector2(0.24 * s, 0.0),
    new THREE.Vector2(0.18 * s, 0.22 * s),
    new THREE.Vector2(0.25 * s, 0.44 * s),
    new THREE.Vector2(0.16 * s, 0.56 * s),
    new THREE.Vector2(0.08 * s, 0.62 * s),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 12), materials.shrineGildedBuddha);
  torso.position.y = 0.50 * s;
  g.add(torso);

  // Head + Ushnisha (`螺髻肉髻`)
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.135 * s, 12, 10),
    materials.shrineGildedBuddha
  );
  head.scale.set(0.95, 1.12, 0.95);
  head.position.y = 1.24 * s;
  const ushnisha = new THREE.Mesh(
    new THREE.SphereGeometry(0.068 * s, 8, 8),
    materials.shrineGildedBuddha
  );
  ushnisha.position.y = 1.39 * s;
  g.add(head, ushnisha);

  // Flaming Arch Mandorla (`火焰舟形背光`)
  const mandorlaShape = new THREE.Shape();
  mandorlaShape.moveTo(0, 0);
  mandorlaShape.bezierCurveTo(0.46 * s, 0.14 * s, 0.54 * s, 0.85 * s, 0, 1.48 * s);
  mandorlaShape.bezierCurveTo(-0.54 * s, 0.85 * s, -0.46 * s, 0.14 * s, 0, 0);
  const mandorlaGeo = new THREE.ExtrudeGeometry(mandorlaShape, {
    depth: 0.05 * s,
    bevelEnabled: true,
    bevelThickness: 0.02 * s,
    bevelSize: 0.02 * s,
    bevelSegments: 2,
  });
  mandorlaGeo.rotateY(Math.PI * 0.5);
  const mandorla = new THREE.Mesh(mandorlaGeo, materials.gildedSpireBronze);
  mandorla.position.set(-0.24 * s, 0.24 * s, 0);
  g.add(mandorla);

  return g;
}

/**
 * Sculpted Standing Rain-Copper Guanyin (`南诏雨铜观音圣像`) inside the Grand Hall
 */
export function createStandingGuanyinSculpture(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  // Octagonal carved marble Sumeru base (`八角须弥莲台`)
  const base1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18 * s, 1.32 * s, 0.52 * s, 8),
    materials.carvedLotusMarble
  );
  base1.position.y = 0.26 * s;
  const base2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95 * s, 1.06 * s, 0.44 * s, 8),
    materials.daliWhiteMarble
  );
  base2.position.y = 0.74 * s;
  g.add(base1, base2);

  // Double Gilded Lotus Plinth (`仰覆莲花宝座`)
  const lotusPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.94 * s, 0.0),
    new THREE.Vector2(0.86 * s, 0.18 * s),
    new THREE.Vector2(0.60 * s, 0.36 * s),
    new THREE.Vector2(0.88 * s, 0.56 * s),
    new THREE.Vector2(0.76 * s, 0.66 * s),
    new THREE.Vector2(0.02, 0.66 * s),
  ];
  const lotus = new THREE.Mesh(new THREE.LatheGeometry(lotusPts, 18), materials.gildedSpireBronze);
  lotus.position.y = 0.96 * s;
  g.add(lotus);

  // Flowing Pleated Nanzhao Robe & Slender Waist (`天衣长裙`)
  const robePts = [
    new THREE.Vector2(0.56 * s, 0.0),
    new THREE.Vector2(0.46 * s, 0.65 * s),
    new THREE.Vector2(0.34 * s, 1.45 * s),
    new THREE.Vector2(0.24 * s, 2.02 * s),
    new THREE.Vector2(0.36 * s, 2.48 * s),
    new THREE.Vector2(0.28 * s, 2.86 * s),
    new THREE.Vector2(0.13 * s, 3.04 * s),
  ];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 16), materials.shrineGildedBuddha);
  robe.position.y = 1.60 * s;
  g.add(robe);

  // Graceful Arms (right blessing mudra, left holding pure nectar bottle `净瓶`)
  for (const sz of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 4.18 * s, sz * 0.34 * s),
      new THREE.Vector3(0.14 * s, 3.68 * s, sz * 0.44 * s),
      new THREE.Vector3(0.38 * s, sz > 0 ? 3.92 * s : 3.62 * s, sz * 0.24 * s),
    ]);
    const arm = new THREE.Mesh(
      new THREE.TubeGeometry(armCurve, 10, 0.078 * s, 8, false),
      materials.shrineGildedBuddha
    );
    g.add(arm);
  }
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045 * s, 0.085 * s, 0.24 * s, 10),
    materials.gildedSpireBronze
  );
  vase.position.set(0.42 * s, 3.74 * s, -0.24 * s);
  g.add(vase);

  // Serene Head & Tall Amitabha Treasure Crown (`阿弥陀佛宝冠`)
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24 * s, 14, 12),
    materials.shrineGildedBuddha
  );
  head.scale.set(0.92, 1.15, 0.92);
  head.position.y = 4.92 * s;

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * s, 0.23 * s, 0.42 * s, 10),
    materials.gildedSpireBronze
  );
  crown.position.y = 5.26 * s;
  const crownGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.095 * s, 1),
    materials.gildedSpireBronze
  );
  crownGem.position.y = 5.54 * s;
  g.add(head, crown, crownGem);

  // Flowing Celestial Ribbon (`天衣飘带`)
  for (const sz of [-1, 1]) {
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08 * s, 4.35 * s, sz * 0.28 * s),
      new THREE.Vector3(0.04 * s, 3.55 * s, sz * 0.62 * s),
      new THREE.Vector3(-0.06 * s, 2.55 * s, sz * 0.72 * s),
      new THREE.Vector3(-0.12 * s, 1.65 * s, sz * 0.56 * s),
    ]);
    const ribbon = new THREE.Mesh(
      new THREE.TubeGeometry(ribbonCurve, 14, 0.042 * s, 6, false),
      materials.gildedSpireBronze
    );
    g.add(ribbon);
  }

  // Radiant Boat-Shaped Openwork Halo (`莲焰大背光`)
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68 * s, 0.065 * s, 10, 28),
    materials.gildedSpireBronze
  );
  haloRing.rotation.y = Math.PI * 0.5;
  haloRing.position.set(-0.28 * s, 4.94 * s, 0);

  const outerMandorlaShape = new THREE.Shape();
  outerMandorlaShape.moveTo(0, 0);
  outerMandorlaShape.bezierCurveTo(1.22 * s, 0.45 * s, 1.38 * s, 2.65 * s, 0, 4.55 * s);
  outerMandorlaShape.bezierCurveTo(-1.38 * s, 2.65 * s, -1.22 * s, 0.45 * s, 0, 0);
  const outerMandorlaGeo = new THREE.ExtrudeGeometry(outerMandorlaShape, {
    depth: 0.08 * s,
    bevelEnabled: true,
    bevelThickness: 0.03 * s,
    bevelSize: 0.03 * s,
    bevelSegments: 2,
  });
  outerMandorlaGeo.rotateY(Math.PI * 0.5);
  const outerMandorla = new THREE.Mesh(outerMandorlaGeo, materials.gildedSpireBronze);
  outerMandorla.position.set(-0.46 * s, 1.48 * s, 0);
  g.add(haloRing, outerMandorla);

  return g;
}

/**
 * Iconic Nanzhao Golden Garuda (`大鹏金翅鸟 · 镇水护法神鸟`)
 * Sculpted swept arched feather wings, curved neck, hooked beak, crest & flame tail
 */
export function createGarudaSculpture(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;
  const gold = materials.gildedSpireBronze;

  // Lotus perch orb (`莲珠底座`)
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 12, 10), gold);
  orb.position.y = 0.22 * s;
  g.add(orb);

  // Sculpted plumed breast & torso (`挺胸鸟躯`)
  const bodyPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.18 * s, 0.14 * s),
    new THREE.Vector2(0.32 * s, 0.42 * s),
    new THREE.Vector2(0.26 * s, 0.72 * s),
    new THREE.Vector2(0.15 * s, 0.96 * s),
    new THREE.Vector2(0.02, 1.06 * s),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 12), gold);
  body.position.set(0, 0.36 * s, 0);
  body.rotation.z = -0.22;
  g.add(body);

  // Curved arched neck & proud crowned head (`曲颈宝冠头`)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08 * s, 1.18 * s, 0),
    new THREE.Vector3(0.22 * s, 1.42 * s, 0),
    new THREE.Vector3(0.16 * s, 1.66 * s, 0),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 8, 0.105 * s, 8, false), gold);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 12, 10), gold);
  head.position.set(0.18 * s, 1.72 * s, 0);

  // Hooked golden beak (`利喙`)
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075 * s, 0.32 * s, 8), gold);
  beak.rotation.z = -Math.PI * 0.55;
  beak.position.set(0.38 * s, 1.69 * s, 0);

  // Flame crest plumes (`火焰冠羽`)
  for (let i = 0; i < 3; i++) {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.045 * s, (0.34 - i * 0.06) * s, 6), gold);
    plume.position.set((0.06 - i * 0.07) * s, (1.92 - i * 0.05) * s, 0);
    plume.rotation.z = 0.45 + i * 0.28;
    g.add(plume);
  }
  g.add(neck, head, beak);

  // Twin Sweeping Scalloped Wings (`展翅翱翔金翼`)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.25 * s, 0.55 * s, 0.95 * s, 1.18 * s, 1.62 * s, 1.38 * s);
  wingShape.bezierCurveTo(1.42 * s, 0.92 * s, 1.24 * s, 0.68 * s, 1.36 * s, 0.56 * s);
  wingShape.bezierCurveTo(1.06 * s, 0.48 * s, 0.92 * s, 0.34 * s, 1.02 * s, 0.24 * s);
  wingShape.bezierCurveTo(0.72 * s, 0.20 * s, 0.42 * s, 0.08 * s, 0, -0.14 * s);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.055 * s,
    bevelEnabled: true,
    bevelThickness: 0.018 * s,
    bevelSize: 0.018 * s,
    bevelSegments: 2,
  });

  for (const sz of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(0.02 * s, 0.92 * s, sz * 0.14 * s);
    const wing = new THREE.Mesh(wingGeo, gold);
    // Orient wing outward along ±Z and swept gracefully back (-X)
    wing.rotation.y = sz > 0 ? -Math.PI * 0.38 : Math.PI * 1.38;
    wing.rotation.x = sz * 0.16;
    wingPivot.add(wing);
    g.add(wingPivot);
  }

  // Sculpted Fan Flame Tail (`火焰凤尾`)
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.bezierCurveTo(-0.32 * s, 0.12 * s, -0.78 * s, 0.48 * s, -0.96 * s, 0.96 * s);
  tailShape.bezierCurveTo(-0.68 * s, 0.58 * s, -0.52 * s, 0.22 * s, -0.45 * s, -0.05 * s);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.06 * s,
    bevelEnabled: true,
    bevelThickness: 0.015 * s,
    bevelSize: 0.015 * s,
    bevelSegments: 1,
  });
  const tail = new THREE.Mesh(tailGeo, gold);
  tail.position.set(-0.14 * s, 0.56 * s, -0.03 * s);
  g.add(tail);

  // Grasping Legs & Talons (`双爪踏珠`)
  for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.038 * s, 0.34 * s, 6), gold);
    leg.position.set(0.06 * s, 0.34 * s, sz * 0.12 * s);
    g.add(leg);
  }

  return enableShadows(g);
}

/**
 * Museum-Grade Chinese Bronze Guardian Lion (`山门镇守青铜瑞狮`)
 */
export function createBronzeGuardianLion(THREE, materials, { side = 1, scale = 1.0 } = {}) {
  const g = new THREE.Group();
  const s = scale;

  // Carved Dali Marble Sumeru Pedestal (`须弥座狮台`)
  const pedBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.42 * s, 0.22 * s, 1.14 * s),
    materials.daliWhiteMarble
  );
  pedBase.position.y = 0.11 * s;
  const pedWaist = new THREE.Mesh(
    new THREE.BoxGeometry(1.18 * s, 0.44 * s, 0.92 * s),
    materials.carvedLotusMarble
  );
  pedWaist.position.y = 0.44 * s;
  const pedCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.36 * s, 0.18 * s, 1.08 * s),
    materials.daliWhiteMarble
  );
  pedCap.position.y = 0.75 * s;
  g.add(pedBase, pedWaist, pedCap);

  const bronze = materials.antiqueCastBronze;
  const gold = materials.gildedSpireBronze;
  const baseY = 0.84 * s;

  // Seated muscular haunches & arched torso (`蹲坐狮躯`)
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.34 * s, 12, 10), bronze);
  haunch.scale.set(1.15, 0.88, 0.96);
  haunch.position.set(-0.22 * s, baseY + 0.28 * s, 0);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 12, 10), bronze);
  chest.scale.set(0.95, 1.18, 0.92);
  chest.position.set(0.14 * s, baseY + 0.56 * s, 0);

  // Muscular front legs (`前肢劲立`)
  for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * s, 0.08 * s, 0.56 * s, 8), bronze);
    leg.position.set(0.28 * s, baseY + 0.28 * s, sz * 0.22 * s);
    leg.rotation.z = -0.14;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.105 * s, 8, 8), bronze);
    paw.scale.set(1.25, 0.65, 1.0);
    paw.position.set(0.36 * s, baseY + 0.06 * s, sz * 0.22 * s);
    g.add(leg, paw);
  }

  // Brocade ball (`戏绣球` on male) or play cub (`戏幼狮` on female)
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 10, 10), gold);
  orb.position.set(0.42 * s, baseY + 0.14 * s, side * 0.16 * s);

  // Lion Head, Jaws & Sculpted Curling Mane (`卷毛雄狮首`)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26 * s, 12, 10), bronze);
  head.position.set(0.26 * s, baseY + 0.94 * s, 0);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.18 * s, 0.24 * s), bronze);
  muzzle.position.set(0.42 * s, baseY + 0.89 * s, 0);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.26 * s, 0.045 * s, 8, 16), gold);
  collar.rotation.x = Math.PI * 0.5;
  collar.rotation.y = 0.28;
  collar.position.set(0.20 * s, baseY + 0.74 * s, 0);

  // Mane curls halo (`螺髻鬃毛`)
  for (let m = 0; m < 8; m++) {
    const a = (m / 8) * Math.PI * 2;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.085 * s, 7, 7), bronze);
    curl.position.set(
      0.16 * s + Math.cos(a) * 0.08 * s,
      baseY + 0.96 * s + Math.sin(a) * 0.22 * s,
      Math.cos(a) * 0.24 * s
    );
    g.add(curl);
  }

  // Sweeping S-curved lion tail (`卷尾`)
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.48 * s, baseY + 0.24 * s, 0),
    new THREE.Vector3(-0.62 * s, baseY + 0.54 * s, 0),
    new THREE.Vector3(-0.46 * s, baseY + 0.82 * s, 0),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.055 * s, 6, false), bronze);

  g.add(haunch, chest, orb, head, muzzle, collar, tail);
  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 1. Authentic Xieshan Hip-and-Gable Roof (`滇西重檐/单檐歇山顶`)
// ---------------------------------------------------------------------------

/**
 * Builds a richly detailed Chinese Xieshan (`歇山顶`) roof with:
 *   - Concave tiled front/back slopes & sweeping hip skirts
 *   - Extruded recessed `歇山山花` gable pediments, `博风板` bargeboards & gilded `悬鱼`
 *   - Exposed under-eave round `檐椽` rafters (`InstancedMesh`)
 *   - Sculpted `鸱吻` dragon ridge terminals, central `脊刹` & graduated `脊兽` hip beasts
 */
export function createHipGableRoofGroup(
  THREE,
  materials,
  {
    spanZ = 14.0,
    depthX = 8.4,
    eaveOverhang = 1.65,
    roofHeight = 3.2,
    tileMat = null,
    ridgeMat = null,
  }
) {
  const g = new THREE.Group();
  const tMat = tileMat || materials.dianxiGreyTile;
  const rMat = ridgeMat || materials.dianxiRidgeTile;
  const gold = materials.gildedSpireBronze;

  const fullZ = spanZ + eaveOverhang * 2;
  const fullX = depthX + eaveOverhang * 2;
  const ridgeZ = Math.max(2.2, spanZ * 0.54);
  const gableZ = ridgeZ * 0.5;
  const halfZ = fullZ * 0.5;
  const halfX = fullX * 0.5;

  // 1. Concave-curved front & back roof slopes (`举折反宇主坡`) via parametric quad grid
  const segsU = 14;
  const segsV = 8;
  for (const sx of [-1, 1]) {
    const pos = [];
    const uv = [];
    const idx = [];
    for (let v = 0; v <= segsV; v++) {
      const tv = v / segsV; // 0 = ridge crest, 1 = outer eave drip
      const y = roofHeight * (1 - Math.pow(tv, 1.38));
      const xBase = sx * (0.06 + (halfX - 0.06) * tv);
      const halfSpanHere = gableZ + (halfZ - gableZ) * Math.pow(tv, 1.04);

      for (let u = 0; u <= segsU; u++) {
        const tu = u / segsU; // 0 .. 1 along -Z .. +Z
        const z = -halfSpanHere + tu * halfSpanHere * 2;
        const cornerW = Math.pow(Math.abs(tu - 0.5) * 2.0, 2.5);
        const cornerLift = cornerW * Math.pow(tv, 2.0) * 0.42;
        const cornerFlare = 1.0 + cornerW * Math.pow(tv, 1.6) * 0.045;
        pos.push(xBase * cornerFlare, y + cornerLift, z * cornerFlare);
        uv.push(tu * (fullZ * 0.24), tv * 2.0);
      }
    }
    const stride = segsU + 1;
    for (let v = 0; v < segsV; v++) {
      for (let u = 0; u < segsU; u++) {
        const a = v * stride + u;
        const b = a + 1;
        const c = (v + 1) * stride + u;
        const d = c + 1;
        if (sx > 0) {
          idx.push(a, b, d, a, d, c);
        } else {
          idx.push(a, d, b, a, c, d);
        }
      }
    }
    const slopeGeo = new THREE.BufferGeometry();
    slopeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    slopeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    slopeGeo.setIndex(idx);
    slopeGeo.computeVertexNormals();
    slopeGeo.computeBoundingSphere();
    const slopeMesh = new THREE.Mesh(slopeGeo, tMat);
    g.add(slopeMesh);
  }

  // 2. Concave side hip skirts (`两侧歇山坡面`, ±Z)
  for (const sz of [-1, 1]) {
    const pos = [];
    const uv = [];
    const idx = [];
    const midY = roofHeight * 0.44;
    const midHalfX = halfX * 0.52;
    for (let v = 0; v <= 6; v++) {
      const tv = v / 6; // 0 = gable sill, 1 = outer side eave drip
      const y = midY * (1 - Math.pow(tv, 1.32));
      const z = sz * (gableZ + (halfZ - gableZ) * tv);
      const halfSpanX = midHalfX + (halfX - midHalfX) * tv;
      for (let u = 0; u <= 8; u++) {
        const tu = u / 8;
        const x = -halfSpanX + tu * halfSpanX * 2;
        const cornerW = Math.pow(Math.abs(tu - 0.5) * 2.0, 2.4);
        const lift = cornerW * Math.pow(tv, 2.0) * 0.42;
        const flare = 1.0 + cornerW * Math.pow(tv, 1.6) * 0.045;
        pos.push(x * flare, y + lift, z * flare);
        uv.push(tu * (fullX * 0.25), tv * 1.3);
      }
    }
    for (let v = 0; v < 6; v++) {
      for (let u = 0; u < 8; u++) {
        const a = v * 9 + u;
        const b = a + 1;
        const c = (v + 1) * 9 + u;
        const d = c + 1;
        if (sz > 0) {
          idx.push(a, d, b, a, c, d);
        } else {
          idx.push(a, b, d, a, d, c);
        }
      }
    }
    const sideGeo = new THREE.BufferGeometry();
    sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    sideGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    sideGeo.setIndex(idx);
    sideGeo.computeVertexNormals();
    sideGeo.computeBoundingSphere();
    g.add(new THREE.Mesh(sideGeo, tMat));

    // 3. True Recessed `歇山山花` Gable Pediment + `博风板` + Gilded `悬鱼`
    const triW = halfX * 0.52;
    const triH = roofHeight * 0.56;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-triW, 0);
    gableShape.lineTo(0, triH);
    gableShape.lineTo(triW, 0);
    gableShape.closePath();

    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.22, bevelEnabled: false });
    const gableWall = new THREE.Mesh(gableGeo, materials.baiWhiteWall);
    gableWall.position.set(0, roofHeight * 0.43, sz * (gableZ - 0.11));
    g.add(gableWall);

    // Carved Bargeboards (`博风板`) framing both slopes of the pediment
    const boardLen = Math.hypot(triW + 0.15, triH + 0.12);
    const boardAng = Math.atan2(triH, triW);
    for (const bx of [-1, 1]) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(boardLen, 0.20, 0.16),
        materials.templeCinnabarColumn
      );
      board.position.set(bx * triW * 0.5, roofHeight * 0.43 + triH * 0.5 + 0.04, sz * (gableZ + 0.04));
      board.rotation.z = -bx * boardAng;
      g.add(board);
    }

    // Gilded Hanging Pendant (`悬鱼惹草`) at the gable apex
    const xuanyu = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), gold);
    xuanyu.scale.set(0.75, 1.55, 0.35);
    xuanyu.position.set(0, roofHeight * 0.43 + triH - 0.32, sz * (gableZ + 0.14));
    g.add(xuanyu);
  }

  // 4. Solid Timber Soffit Box (cleanly recessed below concave eave slopes) & Exposed Rafters (`飞椽与檐椽`)
  const soffit = new THREE.Mesh(
    new THREE.BoxGeometry(fullX * 0.86, 0.14, fullZ * 0.86),
    materials.dianxiChestnutTimber
  );
  soffit.position.y = -0.10;
  g.add(soffit);

  const rafterCountZ = Math.max(8, Math.round(fullZ / 0.65));
  const rafterGeo = new THREE.CylinderGeometry(0.055, 0.055, eaveOverhang * 1.15, 6);
  rafterGeo.rotateZ(Math.PI * 0.5);
  const rafterIM = new THREE.InstancedMesh(rafterGeo, materials.dianxiChestnutTimber, rafterCountZ * 2);
  const dummy = new THREE.Object3D();
  let rIdx = 0;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < rafterCountZ; i++) {
      const rz = -halfZ * 0.92 + (i / Math.max(1, rafterCountZ - 1)) * fullZ * 0.92;
      dummy.position.set(sx * (halfX - eaveOverhang * 0.42), -0.06, rz);
      dummy.rotation.set(0, 0, sx * -0.18);
      dummy.updateMatrix();
      rafterIM.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  rafterIM.instanceMatrix.needsUpdate = true;
  rafterIM.computeBoundingSphere();
  rafterIM.userData.noShadowCast = true;
  g.add(rafterIM);

  // 5. Raised Main Ridge (`正脊`), Sculpted `鸱吻` Dragon Terminals & Central `宝珠脊刹`
  const mainRidge = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.40, ridgeZ + 0.4),
    rMat
  );
  mainRidge.position.y = roofHeight + 0.16;
  g.add(mainRidge);

  const ridgeCrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.14, ridgeZ + 0.2),
    materials.daliWhiteMarble
  );
  ridgeCrest.position.y = roofHeight + 0.36;
  g.add(ridgeCrest);

  // Central Gilded Ridge Finial (`鎏金火焰宝珠脊刹`)
  const centerOrb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), gold);
  centerOrb.position.y = roofHeight + 0.56;
  const centerTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 8), gold);
  centerTip.position.y = roofHeight + 0.88;
  g.add(centerOrb, centerTip);

  // Sculpted Curved `鸱吻` Dragon Ridge Ends
  for (const sz of [-1, 1]) {
    const chiwen = new THREE.Group();
    chiwen.position.set(0, roofHeight + 0.30, sz * (gableZ + 0.08));
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.36), gold);
    jaw.position.y = 0.12;
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0),
      new THREE.Vector3(0, 0.62, sz * 0.14),
      new THREE.Vector3(0, 0.88, -sz * 0.08),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.11, 6, false), gold);
    chiwen.add(jaw, tail);
    g.add(chiwen);
  }

  // 6. Four Curved Corner Hip Ridges (`戗脊`) & Graduated `脊兽` Ridge Beasts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p0 = new THREE.Vector3(0, roofHeight + 0.12, sz * gableZ);
      const p1 = new THREE.Vector3(sx * halfX * 0.58, roofHeight * 0.46, sz * (gableZ + (halfZ - gableZ) * 0.54));
      const p2 = new THREE.Vector3(sx * halfX * 1.04, 0.44, sz * halfZ * 1.04);
      const hipCurve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
      const hipMesh = new THREE.Mesh(new THREE.TubeGeometry(hipCurve, 10, 0.11, 6, false), rMat);
      g.add(hipMesh);

      // 4 graduated golden `仙人走兽` beasts near each upturned corner
      for (let b = 0; b < 4; b++) {
        const bt = 0.72 + b * 0.082;
        const pt = hipCurve.getPoint(bt);
        const bh = 0.16 + (3 - b) * 0.035;
        const beast = new THREE.Mesh(new THREE.ConeGeometry(0.068, bh, 6), gold);
        beast.position.set(pt.x, pt.y + bh * 0.5 + 0.05, pt.z);
        g.add(beast);
      }
    }
  }

  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 2. Tang-Nanzhao 16-Tier Square `千寻塔` (`崇圣寺大塔`, 36.8u tall)
// ---------------------------------------------------------------------------

export function createQianxunSquarePagoda(THREE, materials, { windBellList = null } = {}) {
  const root = new THREE.Group();
  root.name = 'qianxun-16-tier-pagoda';

  const lotusFinialGeo = createLotusFinialGeo(THREE, 1.0);

  // 1. Two-Tier Carved Dali White Marble Sumeru Platform (`双层须弥座台基`, y = 0 .. 1.35)
  const plat1Base = new THREE.Mesh(
    new THREE.BoxGeometry(19.6, 0.24, 19.6),
    materials.daliWhiteMarble
  );
  plat1Base.position.y = 0.12;
  const plat1Waist = new THREE.Mesh(
    new THREE.BoxGeometry(18.8, 0.40, 18.8),
    materials.carvedLotusMarble
  );
  plat1Waist.position.y = 0.44;
  const plat1Cap = new THREE.Mesh(
    new THREE.BoxGeometry(19.4, 0.16, 19.4),
    materials.daliWhiteMarble
  );
  plat1Cap.position.y = 0.72;

  const plat2Base = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 0.18, 16.0),
    materials.daliWhiteMarble
  );
  plat2Base.position.y = 0.89;
  const plat2Waist = new THREE.Mesh(
    new THREE.BoxGeometry(15.2, 0.30, 15.2),
    materials.carvedLotusMarble
  );
  plat2Waist.position.y = 1.13;
  const plat2Cap = new THREE.Mesh(
    new THREE.BoxGeometry(15.8, 0.14, 15.8),
    materials.daliWhiteMarble
  );
  plat2Cap.position.y = 1.35;
  root.add(plat1Base, plat1Waist, plat1Cap, plat2Base, plat2Waist, plat2Cap);

  // Carved Marble Balustrade around Platform 1 with Lotus-Bud Finials (`汉白玉寻杖望柱`)
  const balY = 0.80;
  const balR = 9.45;
  for (let side = 0; side < 4; side++) {
    const isEW = side < 2;
    const sgn = side % 2 === 0 ? 1 : -1;
    const segCount = 6;
    for (let i = 0; i <= segCount; i++) {
      const t = -balR + (i / segCount) * (balR * 2);
      // Leave clean East/West axial stairway openings (`|t| < 2.2`)
      if (isEW && Math.abs(t) < 2.3) continue;
      const px = isEW ? sgn * balR : t;
      const pz = isEW ? t : sgn * balR;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.86, 0.24), materials.daliWhiteMarble);
      post.position.set(px, balY + 0.43, pz);
      const fin = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
      fin.position.set(px, balY + 0.84, pz);
      root.add(post, fin);
    }
    // Continuous marble coping rails (split at E/W stairs)
    if (isEW) {
      for (const sz of [-1, 1]) {
        const span = balR - 2.3;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, span), materials.daliWhiteMarble);
        rail.position.set(sgn * balR, balY + 0.68, sz * (2.3 + span * 0.5));
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, span), materials.carvedLotusMarble);
        panel.position.set(sgn * balR, balY + 0.34, sz * (2.3 + span * 0.5));
        root.add(rail, panel);
      }
    } else {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(balR * 2, 0.14, 0.14), materials.daliWhiteMarble);
      rail.position.set(0, balY + 0.68, sgn * balR);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(balR * 2, 0.42, 0.08), materials.carvedLotusMarble);
      panel.position.set(0, balY + 0.34, sgn * balR);
      root.add(rail, panel);
    }
  }

  // Axial East & West Watertight Stepped Marble Stairways (`东西石阶御道`, zero overlapping step boxes!)
  for (const sx of [-1, 1]) {
    const stSteps = 6;
    const stRun = 2.76;
    const stStepRun = stRun / stSteps;
    const stRise = 1.40;
    const sShape = new THREE.Shape();
    sShape.moveTo(0, 0);
    sShape.lineTo(stRun, 0);
    for (let st = 0; st < stSteps; st++) {
      const xR = stRun - st * stStepRun;
      const xL = stRun - (st + 1) * stStepRun;
      const yT = ((st + 1) / stSteps) * stRise;
      sShape.lineTo(xR, yT);
      sShape.lineTo(xL, yT);
    }
    sShape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(sShape, { depth: 4.16, bevelEnabled: false });
    sGeo.translate(0, 0, -2.08);
    if (sx < 0) sGeo.rotateY(Math.PI);
    sGeo.computeVertexNormals();
    sGeo.computeBoundingSphere();
    const sMesh = new THREE.Mesh(sGeo, materials.daliWhiteMarble);
    sMesh.position.set(sx * 7.88, 0.01, 0);
    root.add(sMesh);

    for (const sz of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, 0.26), materials.carvedLotusMarble);
      cheek.position.set(sx * 9.2, 0.72, sz * 2.22);
      cheek.rotation.z = sx * -0.42;
      root.add(cheek);
    }
  }

  // 2. Pagoda Brick Shaft & 16 Dense Eaves (Tiers 1–8 in `root`; Tiers 9–16 + Spire in `upperTiersGroup`)
  const upperTiersGroup = new THREE.Group();
  upperTiersGroup.name = 'qianxun-upper-tiers-9-to-16';
  root.add(upperTiersGroup);

  const TOTAL_TIERS = 16;
  const bellGeo = new THREE.ConeGeometry(0.11, 0.24, 8);
  const bellClapperGeo = new THREE.CylinderGeometry(0.015, 0.032, 0.16, 6);
  const nicheInnerMat = new THREE.MeshStandardMaterial({
    color: 0x221712,
    roughness: 0.9,
    metalness: 0.05,
  });

  // Collect brick dentil teeth (`菱角牙子`) across Lower (1–8) and Upper (9–16) into two crisp InstancedMeshes!
  const lowerDentils = [];
  const upperDentils = [];
  const dummy = new THREE.Object3D();

  let curY = 1.42;
  let topY = curY;
  let topBodyHalf = 2.0;

  for (let tier = 0; tier < TOTAL_TIERS; tier++) {
    const targetGrp = tier < 8 ? root : upperTiersGroup;
    const u = tier / (TOTAL_TIERS - 1);

    // Tang Parabolic Entasis (`纺锤形收分弧线`)
    const entasis = 1.0 + 0.065 * Math.sin(u * Math.PI) - 0.50 * Math.pow(u, 1.42);
    const bodyW = 9.25 * entasis;
    const bodyHalf = bodyW * 0.5;
    const bodyH = tier === 0 ? 5.95 : 1.72 - u * 0.62;
    const eaveOut = tier === 0 ? 1.56 : 1.18 - u * 0.36;
    const eaveH = tier === 0 ? 0.88 : 0.66 - u * 0.16;

    // A. Limewashed Square Brick Body (`白垩灰塑塔身`)
    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW, bodyH, bodyW),
      materials.pagodaLimewash
    );
    bodyMesh.position.y = curY + bodyH * 0.5;
    targetGrp.add(bodyMesh);

    // Subtle horizontal brick stringcourse belt at base of each upper tier
    if (tier > 0) {
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW + 0.18, 0.12, bodyW + 0.18),
        materials.pagodaCorbelBrick
      );
      belt.position.y = curY + 0.06;
      targetGrp.add(belt);
    }

    // B. Tier 1 Architectural Detail: Corner Pilasters, Vaulted E/W Buddha Portals & Blind N/S Doors
    if (tier === 0) {
      // Base Sumeru plinth collar under Tier 1 walls
      const t1Collar = new THREE.Mesh(
        new THREE.BoxGeometry(bodyW + 0.64, 0.48, bodyW + 0.64),
        materials.daliWhiteMarble
      );
      t1Collar.position.y = curY + 0.24;
      targetGrp.add(t1Collar);

      // 4 Corner Square Brick Pilasters (`转角倚柱`)
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const pil = new THREE.Mesh(
            new THREE.BoxGeometry(0.56, bodyH - 0.3, 0.56),
            materials.pagodaCorbelBrick
          );
          pil.position.set(sx * (bodyHalf - 0.14), curY + bodyH * 0.5, sz * (bodyHalf - 0.14));
          targetGrp.add(pil);
        }
      }

      // East & West Vaulted Buddhist Portals (`东西券顶佛龛正门`) with Sculpted Seated Buddha
      for (const sx of [-1, 1]) {
        const portal = new THREE.Group();
        portal.position.set(sx * (bodyHalf + 0.04), curY + 0.48, 0);
        if (sx < 0) portal.rotation.y = Math.PI;

        // Stepped Dali marble portal frame & lotus sill
        const sill = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.26, 3.05),
          materials.daliWhiteMarble
        );
        sill.position.y = 0.13;
        portal.add(sill);

        for (const sz of [-1, 1]) {
          const jamb = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 3.25, 0.34),
            materials.carvedLotusMarble
          );
          jamb.position.set(0.05, 1.78, sz * 1.18);
          portal.add(jamb);
        }

        // Semicircular marble archivolt (`石券门楣`)
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(1.18, 0.20, 8, 18, Math.PI),
          materials.daliWhiteMarble
        );
        arch.rotation.y = Math.PI * 0.5;
        arch.position.set(0.06, 3.35, 0);
        portal.add(arch);

        // Recessed sanctuary chamber
        const recess = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.85, 2.02), nicheInnerMat);
        recess.position.set(-0.04, 2.15, 0);
        portal.add(recess);

        // Sculpted Gilded Shakyamuni Buddha seated inside the vaulted portal
        const buddha = createSeatedBuddhaSculpture(THREE, materials, 1.55);
        buddha.position.set(0.06, 0.28, 0);
        portal.add(buddha);

        // Inscribed `"永镇山川"` stone lintel plaque above East portal
        if (sx > 0) {
          const plaqueFrame = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.88, 2.76),
            materials.daliWhiteMarble
          );
          plaqueFrame.position.set(0.16, 4.92, 0);
          const plaqueFace = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.72, 2.52),
            materials.plaqueYongzhen
          );
          plaqueFace.position.set(0.285, 4.92, 0);
          portal.add(plaqueFrame, plaqueFace);
        }
        targetGrp.add(portal);
      }

      // North & South Recessed Blind Arched Shrine Doors (`南北假券门`)
      for (const sz of [-1, 1]) {
        const blind = new THREE.Group();
        blind.position.set(0, curY + 0.48, sz * (bodyHalf + 0.04));
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(2.15, 3.25, 0.26),
          materials.carvedLotusMarble
        );
        frame.position.y = 1.65;
        const inner = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 2.75, 0.14),
          materials.nanzhaoLatticeDoor
        );
        inner.position.set(0, 1.58, sz * 0.10);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(2.45, 0.26, 0.44),
          materials.daliWhiteMarble
        );
        cap.position.y = 3.36;
        blind.add(frame, inner, cap);
        targetGrp.add(blind);
      }
    } else {
      // C. Upper Tiers 2–16: Framed Arched Buddha Niches (E/W) & Stepped Windows (N/S)
      const nicheH = bodyH * 0.66;
      const nicheW = Math.max(0.56, bodyW * 0.17);
      const ny = curY + bodyH * 0.46;

      for (const sx of [-1, 1]) {
        const ng = new THREE.Group();
        ng.position.set(sx * (bodyHalf + 0.03), ny, 0);
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, nicheH + 0.16, nicheW + 0.24),
          materials.daliWhiteMarble
        );
        const hood = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.12, nicheW + 0.36),
          materials.pagodaCorbelBrick
        );
        hood.position.y = nicheH * 0.5 + 0.10;
        const recess = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, nicheH * 0.88, nicheW * 0.84),
          nicheInnerMat
        );
        recess.position.x = sx * 0.05;
        ng.add(frame, hood, recess);

        // Seated Gilded Buddha Miniature inside Tiers 2–12 niches
        if (tier <= 11) {
          const bScale = Math.max(0.26, nicheH * 0.48);
          const miniB = new THREE.Mesh(
            new THREE.ConeGeometry(0.22 * bScale, 0.72 * bScale, 8),
            materials.shrineGildedBuddha
          );
          miniB.position.set(sx * 0.09, -nicheH * 0.12, 0);
          const miniH = new THREE.Mesh(
            new THREE.SphereGeometry(0.14 * bScale, 8, 8),
            materials.shrineGildedBuddha
          );
          miniH.position.set(sx * 0.09, nicheH * 0.16, 0);
          ng.add(miniB, miniH);
        }
        targetGrp.add(ng);
      }

      for (const sz of [-1, 1]) {
        const winFrame = new THREE.Mesh(
          new THREE.BoxGeometry(nicheW * 0.76, nicheH * 0.78, 0.16),
          materials.pagodaCorbelBrick
        );
        winFrame.position.set(0, ny, sz * (bodyHalf + 0.06));
        const winCore = new THREE.Mesh(
          new THREE.BoxGeometry(nicheW * 0.46, nicheH * 0.62, 0.14),
          nicheInnerMat
        );
        winCore.position.set(0, ny, sz * (bodyHalf + 0.13));
        targetGrp.add(winFrame, winCore);
      }
    }

    // D. Multi-Step Brick Corbeling (`叠涩出檐`, strictly non-overlapping Y intervals!) + Batched `菱角牙子`
    const corbelY = curY + bodyH;
    const corbel1 = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.46, 0.13, bodyW + 0.46),
      materials.pagodaCorbelBrick
    );
    corbel1.position.y = corbelY - 0.135;
    const corbel2 = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.92, 0.14, bodyW + 0.92),
      materials.pagodaCorbelBrick
    );
    corbel2.position.y = corbelY + 0.01;
    targetGrp.add(corbel1, corbel2);

    // Collect `菱角牙子` dentil tooth matrices along all 4 faces
    const dentilTarget = tier < 8 ? lowerDentils : upperDentils;
    const dentilsPerFace = Math.max(6, Math.round(bodyW * 1.45));
    const dentilSpan = bodyW + 0.56;
    const dentilDist = bodyHalf + 0.34;
    for (let f = 0; f < 4; f++) {
      for (let d = 0; d < dentilsPerFace; d++) {
        const t = -0.5 + (d + 0.5) / dentilsPerFace;
        const offset = t * dentilSpan;
        if (f === 0) dummy.position.set(dentilDist, corbelY - 0.02, offset);
        else if (f === 1) dummy.position.set(-dentilDist, corbelY - 0.02, offset);
        else if (f === 2) dummy.position.set(offset, corbelY - 0.02, dentilDist);
        else dummy.position.set(offset, corbelY - 0.02, -dentilDist);
        dummy.rotation.set(0, Math.PI * 0.25, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dentilTarget.push(dummy.matrix.clone());
      }
    }

    // E. Sweeping Concave Square Eave (`唐风反宇密檐`) + 4 Curved Corner Ridges (`戗脊`)
    const innerR = bodyHalf * Math.SQRT2 * 0.96;
    const outerR = (bodyHalf + eaveOut) * Math.SQRT2;
    const eaveGeo = createConcavePolygonEaveGeo(THREE, {
      sides: 4,
      innerR,
      outerR,
      height: eaveH,
      cornerFlare: 1.07,
      cornerLift: 0.22 - u * 0.06,
      yawOffset: Math.PI * 0.25,
    });
    const eaveMesh = new THREE.Mesh(eaveGeo, materials.pagodaLimewash);
    eaveMesh.position.y = corbelY + 0.10;
    targetGrp.add(eaveMesh);

    const ridgeGrp = new THREE.Group();
    ridgeGrp.position.y = corbelY + 0.10;
    addPolygonCornerRidges(THREE, ridgeGrp, materials.pagodaCorbelBrick, {
      sides: 4,
      innerR,
      outerR,
      height: eaveH,
      cornerFlare: 1.07,
      cornerLift: 0.22 - u * 0.06,
      yawOffset: Math.PI * 0.25,
      ridgeR: Math.max(0.055, 0.095 - u * 0.03),
      finialMat: materials.daliWhiteMarble,
    });
    targetGrp.add(ridgeGrp);

    // F. 4 Patina Bronze Wind-Bells (`铜风铎`, 64 total on Qianxun Pagoda!)
    const bellR = outerR * 1.045;
    for (let c = 0; c < 4; c++) {
      const a = Math.PI * 0.25 + (c / 4) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(
        Math.cos(a) * bellR,
        corbelY + 0.10 + (0.20 - u * 0.05),
        Math.sin(a) * bellR
      );
      const bell = new THREE.Mesh(bellGeo, materials.patinaBronze);
      bell.position.y = -0.14;
      bell.userData.noShadowCast = true;
      const clapper = new THREE.Mesh(bellClapperGeo, materials.gildedSpireBronze);
      clapper.position.y = -0.30;
      clapper.userData.noShadowCast = true;
      pivot.add(bell, clapper);
      targetGrp.add(pivot);

      if (windBellList) {
        windBellList.push({ pivot, phase: tier * 0.55 + c * 1.57 });
      }
    }

    curY = corbelY + eaveH * 0.72;
    topY = curY;
    topBodyHalf = bodyHalf;
  }

  // Emit batched `菱角牙子` dentil InstancedMeshes (noShadowCast prevents sub-texel shadow shimmer!)
  const dentilGeo = new THREE.BoxGeometry(0.17, 0.14, 0.17);
  for (const [arr, parent] of [
    [lowerDentils, root],
    [upperDentils, upperTiersGroup],
  ]) {
    if (!arr.length) continue;
    const im = new THREE.InstancedMesh(dentilGeo, materials.pagodaCorbelBrick, arr.length);
    for (let i = 0; i < arr.length; i++) im.setMatrixAt(i, arr[i]);
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    im.userData.noShadowCast = true;
    parent.add(im);
  }

  // 3. Monumental Gilded Bronze Spire, 13 Dharma Rings & Golden Garuda (`十三天相轮塔刹与大鹏金翅鸟`)
  const spireGrp = new THREE.Group();
  spireGrp.position.y = topY;

  // Two-tier carved square brick spire seat (`须弥刹座`) with 4 miniature corner stupas (`山花蕉叶`)
  const seat1 = new THREE.Mesh(
    new THREE.BoxGeometry(topBodyHalf * 1.48, 0.76, topBodyHalf * 1.48),
    materials.pagodaLimewash
  );
  seat1.position.y = 0.38;
  const seat2 = new THREE.Mesh(
    new THREE.BoxGeometry(topBodyHalf * 1.12, 0.56, topBodyHalf * 1.12),
    materials.daliWhiteMarble
  );
  seat2.position.y = 1.04;
  spireGrp.add(seat1, seat2);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const miniStupa = new THREE.Mesh(lotusFinialGeo, materials.gildedSpireBronze);
      miniStupa.scale.setScalar(1.35);
      miniStupa.position.set(sx * topBodyHalf * 0.62, 0.76, sz * topBodyHalf * 0.62);
      spireGrp.add(miniStupa);
    }
  }

  // Sculpted Inverted Alms-Bowl (`鎏金覆钵`) via LatheGeometry
  const bowlPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(1.02, 0.0),
    new THREE.Vector2(1.10, 0.28),
    new THREE.Vector2(0.92, 0.72),
    new THREE.Vector2(0.54, 1.02),
    new THREE.Vector2(0.24, 1.14),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 18), materials.gildedSpireBronze);
  bowl.position.y = 1.30;
  spireGrp.add(bowl);

  // Central Gilded Spire Mast (`刹杆`)
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.20, 4.95, 12),
    materials.gildedSpireBronze
  );
  mast.position.y = 4.45;
  spireGrp.add(mast);

  // True 13 Graduated Dharma Rings (`十三天相轮`)
  for (let r = 0; r < 13; r++) {
    const t = r / 12;
    const rad = 0.74 - t * 0.34;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.068 - t * 0.015, 8, 18),
      materials.gildedSpireBronze
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 2.48 + r * 0.23;
    spireGrp.add(ring);
  }

  // Scalloped 8-Rib Lotus Umbrella Canopy (`宝盖`) + Hanging Dew Pendants
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.92, 0.44, 8),
    materials.gildedSpireBronze
  );
  canopy.position.y = 5.66;
  spireGrp.add(canopy);

  for (let c = 0; c < 8; c++) {
    const a = (c / 8) * Math.PI * 2;
    const pend = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.28, 6),
      materials.gildedSpireBronze
    );
    pend.rotation.x = Math.PI;
    pend.position.set(Math.cos(a) * 0.86, 5.36, Math.sin(a) * 0.86);
    spireGrp.add(pend);
  }

  // Sculpted Golden Garuda (`大鹏金翅鸟`) crowning the 69.13m apex
  const garuda = createGarudaSculpture(THREE, materials, 0.74);
  garuda.position.y = 5.92;
  spireGrp.add(garuda);

  // 4 Sweeping Catenary Bronze Guy Chains (`四隅铁链`) anchoring the spire to Tier 16 corners
  const cornerDist = (topBodyHalf + 0.80) * Math.SQRT2 * 0.92;
  for (let c = 0; c < 4; c++) {
    const a = Math.PI * 0.25 + (c / 4) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const chainCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ca * 0.62, 5.45, sa * 0.62),
      new THREE.Vector3(ca * cornerDist * 0.55, 2.25, sa * cornerDist * 0.55),
      new THREE.Vector3(ca * cornerDist, -0.35, sa * cornerDist)
    );
    const chain = new THREE.Mesh(
      new THREE.TubeGeometry(chainCurve, 10, 0.036, 5, false),
      materials.antiqueCastBronze
    );
    spireGrp.add(chain);
  }

  upperTiersGroup.add(spireGrp);
  root.userData.upperTiersGroup = upperTiersGroup;
  return enableShadows(root);
}

// ---------------------------------------------------------------------------
// 3. Song-Dynasty 10-Tier Octagonal Leaning Twin Pagoda (`南北十级八角砖塔`, 24.5u)
// ---------------------------------------------------------------------------

export function createOctagonalTwinPagoda(
  THREE,
  materials,
  { leanRadX = 0.015, leanRadZ = -0.016, windBellList = null } = {}
) {
  const root = new THREE.Group();
  root.name = 'song-octagonal-twin-pagoda';

  const lotusFinialGeo = createLotusFinialGeo(THREE, 0.86);

  // 1. Grounded Horizontal Two-Tier Octagonal Marble Sumeru Pedestal (`八角须弥石台`, strict non-overlapping heights!)
  const base1 = new THREE.Mesh(
    new THREE.CylinderGeometry(6.25, 6.65, 0.54, 8),
    materials.carvedLotusMarble
  );
  base1.rotation.y = Math.PI / 8;
  base1.position.y = 0.27;
  const base1Cap = new THREE.Mesh(
    new THREE.CylinderGeometry(6.42, 6.42, 0.14, 8),
    materials.daliWhiteMarble
  );
  base1Cap.rotation.y = Math.PI / 8;
  base1Cap.position.y = 0.61;

  const base2 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.92, 5.24, 0.54, 8),
    materials.daliWhiteMarble
  );
  base2.rotation.y = Math.PI / 8;
  base2.position.y = 0.95;
  root.add(base1, base1Cap, base2);

  // Octagonal Marble Perimeter Balustrade (`八角汉白玉栏杆`) + 4 Cardinal Entry Steps
  const railR = 6.08;
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI / 8 + (i / 8) * Math.PI * 2;
    const a1 = Math.PI / 8 + ((i + 1) / 8) * Math.PI * 2;
    const x0 = Math.cos(a0) * railR;
    const z0 = Math.sin(a0) * railR;
    const x1 = Math.cos(a1) * railR;
    const z1 = Math.sin(a1) * railR;

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.72, 0.20), materials.daliWhiteMarble);
    post.position.set(x0, 0.68 + 0.36, z0);
    const fin = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
    fin.position.set(x0, 0.68 + 0.71, z0);
    root.add(post, fin);

    // Leave East face (`i === 7`) open for steps; add carved rails on remaining faces
    if (i !== 7) {
      const segLen = Math.hypot(x1 - x0, z1 - z0);
      const yaw = Math.atan2(x1 - x0, z1 - z0);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, segLen), materials.daliWhiteMarble);
      rail.position.set((x0 + x1) * 0.5, 0.68 + 0.58, (z0 + z1) * 0.5);
      rail.rotation.y = yaw;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, segLen), materials.carvedLotusMarble);
      panel.position.set((x0 + x1) * 0.5, 0.68 + 0.30, (z0 + z1) * 0.5);
      panel.rotation.y = yaw;
      root.add(rail, panel);
    }
  }

  // Watertight East entry marble stairs (`单块挤出踏跺`)
  {
    const stSteps = 4;
    const stRun = 1.65;
    const stStepRun = stRun / stSteps;
    const stRise = 0.66;
    const sShape = new THREE.Shape();
    sShape.moveTo(0, 0);
    sShape.lineTo(stRun, 0);
    for (let st = 0; st < stSteps; st++) {
      const xR = stRun - st * stStepRun;
      const xL = stRun - (st + 1) * stStepRun;
      const yT = ((st + 1) / stSteps) * stRise;
      sShape.lineTo(xR, yT);
      sShape.lineTo(xL, yT);
    }
    sShape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(sShape, { depth: 2.6, bevelEnabled: false });
    sGeo.translate(0, 0, -1.3);
    sGeo.computeVertexNormals();
    sGeo.computeBoundingSphere();
    const sMesh = new THREE.Mesh(sGeo, materials.daliWhiteMarble);
    sMesh.position.set(5.88, 0.01, 0);
    root.add(sMesh);
  }

  // 2. Authentic Historical Lean Pivot (`宋塔千年微倾`, ~1.22°)
  const leanGroup = new THREE.Group();
  leanGroup.position.y = 1.22;
  leanGroup.rotation.x = leanRadX;
  leanGroup.rotation.z = leanRadZ;
  root.add(leanGroup);

  const TOTAL_TIERS = 10;
  const bellGeo = new THREE.ConeGeometry(0.085, 0.20, 7);
  const nicheInnerMat = new THREE.MeshStandardMaterial({
    color: 0x241914,
    roughness: 0.9,
    metalness: 0.05,
  });

  const dentilMatrices = [];
  const dummy = new THREE.Object3D();

  let curY = 0;
  let topR = 1.5;

  for (let tier = 0; tier < TOTAL_TIERS; tier++) {
    const u = tier / (TOTAL_TIERS - 1);
    const rBody = 3.24 * (1 - 0.50 * Math.pow(u, 1.32));
    const hBody = tier === 0 ? 3.92 : 1.54 - u * 0.44;
    const eaveOut = tier === 0 ? 1.15 : 0.92 - u * 0.28;
    const eaveH = tier === 0 ? 0.64 : 0.52 - u * 0.14;

    // Octagonal Limewashed Brick Shaft (`八角白垩塔身`)
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(rBody * 0.985, rBody, hBody, 8),
      materials.pagodaLimewash
    );
    shaft.rotation.y = Math.PI / 8;
    shaft.position.y = curY + hBody * 0.5;
    leanGroup.add(shaft);

    // Tier 1 Detail: 8 Corner Octagonal Pilasters + 4 Framed Arched Shrine Doors
    if (tier === 0) {
      for (let c = 0; c < 8; c++) {
        const a = Math.PI / 8 + (c / 8) * Math.PI * 2;
        const pil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.18, hBody - 0.16, 6),
          materials.pagodaCorbelBrick
        );
        pil.position.set(Math.cos(a) * (rBody - 0.04), curY + hBody * 0.5, Math.sin(a) * (rBody - 0.04));
        leanGroup.add(pil);
      }

      const apothem = rBody * Math.cos(Math.PI / 8);
      for (let f = 0; f < 4; f++) {
        const fa = (f / 4) * Math.PI * 2;
        const doorGrp = new THREE.Group();
        doorGrp.position.set(Math.cos(fa) * (apothem + 0.03), curY + 0.12, Math.sin(fa) * (apothem + 0.03));
        doorGrp.rotation.y = -fa;

        const dFrame = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 2.38, 1.48),
          materials.carvedLotusMarble
        );
        dFrame.position.y = 1.19;
        const dArch = new THREE.Mesh(
          new THREE.TorusGeometry(0.56, 0.12, 6, 12, Math.PI),
          materials.daliWhiteMarble
        );
        dArch.rotation.y = Math.PI * 0.5;
        dArch.position.set(0.06, 2.24, 0);
        const dInner = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 2.10, 1.06),
          nicheInnerMat
        );
        dInner.position.set(0.04, 1.14, 0);
        const miniBuddha = createSeatedBuddhaSculpture(THREE, materials, 0.86);
        miniBuddha.position.set(0.06, 0.14, 0);
        doorGrp.add(dFrame, dArch, dInner, miniBuddha);
        leanGroup.add(doorGrp);
      }
    } else {
      // Upper Tiers 2–10: Framed Arched Buddha Niches on alternating 4 cardinal faces
      const apothem = rBody * Math.cos(Math.PI / 8);
      const nh = hBody * 0.62;
      const nw = Math.max(0.42, rBody * 0.36);
      const angleShift = (tier % 2) * (Math.PI / 4);
      for (let f = 0; f < 4; f++) {
        const fa = angleShift + (f / 4) * Math.PI * 2;
        const ng = new THREE.Group();
        ng.position.set(
          Math.cos(fa) * (apothem + 0.03),
          curY + hBody * 0.46,
          Math.sin(fa) * (apothem + 0.03)
        );
        ng.rotation.y = -fa;

        const nf = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, nh + 0.12, nw + 0.16),
          materials.daliWhiteMarble
        );
        const nhood = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.09, nw + 0.24),
          materials.pagodaCorbelBrick
        );
        nhood.position.y = nh * 0.5 + 0.08;
        const nrec = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, nh * 0.84, nw * 0.78),
          nicheInnerMat
        );
        nrec.position.x = 0.04;
        ng.add(nf, nhood, nrec);

        if (tier <= 7) {
          const bH = Math.max(0.22, nh * 0.52);
          const bud = new THREE.Mesh(
            new THREE.ConeGeometry(0.11, bH, 6),
            materials.shrineGildedBuddha
          );
          bud.position.set(0.06, -nh * 0.10, 0);
          ng.add(bud);
        }
        leanGroup.add(ng);
      }
    }

    // Stepped Octagonal Brick Corbel Ring (`八角叠涩砖檐`) + Dentil Teeth
    const corbY = curY + hBody;
    const corbel = new THREE.Mesh(
      new THREE.CylinderGeometry(rBody + 0.34, rBody + 0.08, 0.22, 8),
      materials.pagodaCorbelBrick
    );
    corbel.rotation.y = Math.PI / 8;
    corbel.position.y = corbY + 0.04;
    leanGroup.add(corbel);

    const apothemC = (rBody + 0.22) * Math.cos(Math.PI / 8);
    for (let f = 0; f < 8; f++) {
      const fa = (f / 8) * Math.PI * 2;
      for (const ds of [-0.32, 0, 0.32]) {
        const tx = Math.cos(fa) * apothemC - Math.sin(fa) * ds * rBody * 0.55;
        const tz = Math.sin(fa) * apothemC + Math.cos(fa) * ds * rBody * 0.55;
        dummy.position.set(tx, corbY - 0.02, tz);
        dummy.rotation.set(0, -fa + Math.PI * 0.25, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dentilMatrices.push(dummy.matrix.clone());
      }
    }

    // Sweeping Octagonal Concave Eave (`八角密檐翘角`) + 8 Curved Corner Hip Ridges (`八隅戗脊`)
    const eaveGeo = createConcavePolygonEaveGeo(THREE, {
      sides: 8,
      innerR: rBody * 0.96,
      outerR: rBody + eaveOut,
      height: eaveH,
      cornerFlare: 1.06,
      cornerLift: 0.18 - u * 0.04,
      yawOffset: Math.PI / 8,
    });
    const eaveMesh = new THREE.Mesh(eaveGeo, materials.pagodaLimewash);
    eaveMesh.position.y = corbY + 0.12;
    leanGroup.add(eaveMesh);

    const ridgeGrp = new THREE.Group();
    ridgeGrp.position.y = corbY + 0.12;
    addPolygonCornerRidges(THREE, ridgeGrp, materials.pagodaCorbelBrick, {
      sides: 8,
      innerR: rBody * 0.96,
      outerR: rBody + eaveOut,
      height: eaveH,
      cornerFlare: 1.06,
      cornerLift: 0.18 - u * 0.04,
      yawOffset: Math.PI / 8,
      ridgeR: Math.max(0.045, 0.072 - u * 0.022),
    });
    leanGroup.add(ridgeGrp);

    // 8 Hanging Bronze Wind-Bells (`八角铜风铎`, 80 per twin pagoda!)
    const bellR = (rBody + eaveOut) * 1.04;
    for (let c = 0; c < 8; c++) {
      const ca = Math.PI / 8 + (c / 8) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(
        Math.cos(ca) * bellR,
        corbY + 0.12 + (0.16 - u * 0.04),
        Math.sin(ca) * bellR
      );
      const bell = new THREE.Mesh(bellGeo, materials.patinaBronze);
      bell.position.y = -0.12;
      bell.userData.noShadowCast = true;
      pivot.add(bell);
      leanGroup.add(pivot);
      if (windBellList) {
        windBellList.push({ pivot, phase: tier * 0.65 + c * 0.78 });
      }
    }

    curY = corbY + eaveH * 0.72;
    topR = rBody;
  }

  // Emit batched octagonal dentil InstancedMesh (noShadowCast prevents sub-texel shadow shimmer!)
  if (dentilMatrices.length) {
    const dGeo = new THREE.BoxGeometry(0.14, 0.11, 0.14);
    const im = new THREE.InstancedMesh(dGeo, materials.pagodaCorbelBrick, dentilMatrices.length);
    for (let i = 0; i < dentilMatrices.length; i++) im.setMatrixAt(i, dentilMatrices[i]);
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    im.userData.noShadowCast = true;
    leanGroup.add(im);
  }

  // 3. Sculpted Octagonal Lotus & Triple-Gourd Spire (`宋代八角莲花宝葫芦铜刹`)
  const spire = new THREE.Group();
  spire.position.y = curY;

  const sSeat = new THREE.Mesh(
    new THREE.CylinderGeometry(topR * 0.78, topR * 0.94, 0.56, 8),
    materials.daliWhiteMarble
  );
  sSeat.rotation.y = Math.PI / 8;
  sSeat.position.y = 0.28;
  spire.add(sSeat);

  // Triple-Gourd + Inverted Bowl + 7 Dharma Rings (`三叠宝葫芦铜刹`) via LatheGeometry
  const gourdPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.76, 0.0),
    new THREE.Vector2(0.84, 0.24),
    new THREE.Vector2(0.56, 0.62),
    new THREE.Vector2(0.28, 0.88),
    new THREE.Vector2(0.46, 1.32),
    new THREE.Vector2(0.20, 1.72),
    new THREE.Vector2(0.36, 2.18),
    new THREE.Vector2(0.16, 2.54),
    new THREE.Vector2(0.26, 2.94),
    new THREE.Vector2(0.09, 3.45),
    new THREE.Vector2(0.015, 4.15),
  ];
  const gourd = new THREE.Mesh(new THREE.LatheGeometry(gourdPts, 16), materials.gildedSpireBronze);
  gourd.position.y = 0.54;
  spire.add(gourd);

  for (let r = 0; r < 7; r++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.48 - r * 0.036, 0.045, 7, 16),
      materials.gildedSpireBronze
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 1.48 + r * 0.20;
    spire.add(ring);
  }

  // 4 Catenary Chains anchoring the spire
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + Math.PI / 8;
    const cc = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.cos(a) * 0.36, 3.05, Math.sin(a) * 0.36),
      new THREE.Vector3(Math.cos(a) * (topR + 0.28) * 0.62, 1.25, Math.sin(a) * (topR + 0.28) * 0.62),
      new THREE.Vector3(Math.cos(a) * (topR + 0.52), -0.25, Math.sin(a) * (topR + 0.52))
    );
    spire.add(new THREE.Mesh(new THREE.TubeGeometry(cc, 8, 0.028, 5, false), materials.antiqueCastBronze));
  }

  leanGroup.add(spire);
  return enableShadows(root);
}

// ---------------------------------------------------------------------------
// 4. Nanzhao & Bai Hip-Gable Hall (`崇圣寺山门 · 雨铜观音殿 · 白族耳墙配殿`)
// ---------------------------------------------------------------------------

export function createNanzhaoHipGableHall(
  THREE,
  materials,
  {
    baysZ = 5,
    bayWidthZ = 3.4,
    depthX = 9.0,
    stylobateH = 1.15,
    colHeight = 4.6,
    doubleEave = true,
    upperColHeight = 2.55,
    plaqueMat = null,
    hasGuanyinStatue = false,
    baiGableWalls = false,
    hasFrontBackStairs = true,
    hasSideBalustrade = true,
  }
) {
  const g = new THREE.Group();
  const spanZ = baysZ * bayWidthZ;
  const platZ = spanZ + 4.4;
  const platX = depthX + 4.2;
  const lotusFinialGeo = createLotusFinialGeo(THREE, 0.88);

  // 1. Two-Step Carved Dali Marble Sumeru Stylobate (`须弥台基`)
  const stBase = new THREE.Mesh(
    new THREE.BoxGeometry(platX + 0.6, stylobateH * 0.34, platZ + 0.6),
    materials.daliWhiteMarble
  );
  stBase.position.y = stylobateH * 0.17;
  const stWaist = new THREE.Mesh(
    new THREE.BoxGeometry(platX, stylobateH * 0.50, platZ),
    materials.carvedLotusMarble
  );
  stWaist.position.y = stylobateH * 0.59;
  const stCap = new THREE.Mesh(
    new THREE.BoxGeometry(platX + 0.4, stylobateH * 0.16, platZ + 0.4),
    materials.daliWhiteMarble
  );
  stCap.position.y = stylobateH * 0.92;
  g.add(stBase, stWaist, stCap);

  // Perimeter Marble Balustrades with Lotus Finials
  if (hasSideBalustrade) {
    const halfPZ = platZ * 0.5 - 0.25;
    const halfPX = platX * 0.5 - 0.25;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const span = halfPZ - 2.3;
        if (span > 0.6) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, span), materials.daliWhiteMarble);
          rail.position.set(sx * halfPX, stylobateH + 0.74, sz * (2.3 + span * 0.5));
          const pan = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, span), materials.carvedLotusMarble);
          pan.position.set(sx * halfPX, stylobateH + 0.36, sz * (2.3 + span * 0.5));
          g.add(rail, pan);
        }
        const postCount = Math.max(2, Math.round(span / 2.2));
        for (let p = 0; p <= postCount; p++) {
          const pz = sz * (2.3 + (p / postCount) * span);
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.84, 0.20), materials.daliWhiteMarble);
          post.position.set(sx * halfPX, stylobateH + 0.42, pz);
          const fin = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
          fin.position.set(sx * halfPX, stylobateH + 0.83, pz);
          g.add(post, fin);
        }
      }
    }
    for (const sz of [-1, 1]) {
      const sideRail = new THREE.Mesh(new THREE.BoxGeometry(platX - 0.5, 0.12, 0.14), materials.daliWhiteMarble);
      sideRail.position.set(0, stylobateH + 0.74, sz * halfPZ);
      const sidePan = new THREE.Mesh(new THREE.BoxGeometry(platX - 0.5, 0.44, 0.08), materials.carvedLotusMarble);
      sidePan.position.set(0, stylobateH + 0.36, sz * halfPZ);
      g.add(sideRail, sidePan);
    }
  }

  // Front & Back Watertight Stepped Marble Stairways (`前后踏跺`, zero overlapping boxes!)
  if (hasFrontBackStairs) {
    const steps = Math.max(4, Math.round(stylobateH / 0.22));
    const stRun = steps * 0.42;
    const stStepRun = stRun / steps;
    for (const sx of [-1, 1]) {
      const sShape = new THREE.Shape();
      sShape.moveTo(0, 0);
      sShape.lineTo(stRun, 0);
      for (let i = 0; i < steps; i++) {
        const xR = stRun - i * stStepRun;
        const xL = stRun - (i + 1) * stStepRun;
        const yT = ((i + 1) / steps) * (stylobateH - 0.02);
        sShape.lineTo(xR, yT);
        sShape.lineTo(xL, yT);
      }
      sShape.closePath();
      const sGeo = new THREE.ExtrudeGeometry(sShape, { depth: 4.16, bevelEnabled: false });
      sGeo.translate(0, 0, -2.08);
      if (sx < 0) sGeo.rotateY(Math.PI);
      sGeo.computeVertexNormals();
      sGeo.computeBoundingSphere();
      const sMesh = new THREE.Mesh(sGeo, materials.daliWhiteMarble);
      sMesh.position.set(sx * (platX * 0.5 + 0.02), 0.01, 0);
      g.add(sMesh);

      for (const sz of [-1, 1]) {
        const cheek = new THREE.Mesh(
          new THREE.BoxGeometry(steps * 0.45 + 0.3, 0.42, 0.24),
          materials.carvedLotusMarble
        );
        cheek.position.set(sx * (platX * 0.5 + steps * 0.21), stylobateH * 0.52, sz * 2.22);
        cheek.rotation.z = sx * -Math.atan2(stylobateH, steps * 0.44);
        g.add(cheek);
      }
    }
  }

  // 2. Lacquered Cinnabar Columns, Marble Drum Bases (`柱础`), Polychrome Architraves & `雀替` + `斗栱`
  const halfZ = spanZ * 0.5;
  const halfX = depthX * 0.5;
  const colGeo = new THREE.CylinderGeometry(0.24, 0.27, colHeight, 12);
  const drumBaseGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.26, 12);
  const colY = stylobateH + colHeight * 0.5;
  const beamY = stylobateH + colHeight;

  for (const sx of [-1, 1]) {
    for (let i = 0; i <= baysZ; i++) {
      const cz = -halfZ + i * bayWidthZ;
      const col = new THREE.Mesh(colGeo, materials.templeCinnabarColumn);
      col.position.set(sx * halfX, colY, cz);
      const drum = new THREE.Mesh(drumBaseGeo, materials.daliWhiteMarble);
      drum.position.set(sx * halfX, stylobateH + 0.13, cz);
      g.add(col, drum);

      // Multi-part `斗栱` bracket set atop every perimeter column
      const dg = createDougongBracketSet(THREE, materials, 0.85);
      dg.position.set(sx * halfX, beamY - 0.10, cz);
      if (sx < 0) dg.rotation.y = Math.PI;
      g.add(dg);

      // Inter-columnar `平身科斗栱` & Carved Gilded `雀替` Spandrels
      if (i < baysZ) {
        const midZ = cz + bayWidthZ * 0.5;
        const midDg = createDougongBracketSet(THREE, materials, 0.78);
        midDg.position.set(sx * halfX, beamY - 0.10, midZ);
        if (sx < 0) midDg.rotation.y = Math.PI;
        g.add(midDg);

        for (const qz of [-1, 1]) {
          const queti = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.30, 0.54),
            materials.gildedSpireBronze
          );
          queti.position.set(sx * halfX, beamY - 0.54, midZ + qz * (bayWidthZ * 0.5 - 0.42));
          g.add(queti);
        }
      }
    }

    // Polychrome Architrave (`青绿点金彩画额枋`) & Tie-Beam (`平板枋`)
    const architrave = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.52, spanZ + 0.4),
      materials.paintedBracketBeam
    );
    architrave.position.set(sx * halfX, beamY - 0.24, 0);
    g.add(architrave);
  }

  // Side Gable Columns & Polychrome Side Beams
  for (const sz of [-1, 1]) {
    const midCol = new THREE.Mesh(colGeo, materials.templeCinnabarColumn);
    midCol.position.set(0, colY, sz * halfZ);
    const midDrum = new THREE.Mesh(drumBaseGeo, materials.daliWhiteMarble);
    midDrum.position.set(0, stylobateH + 0.13, sz * halfZ);
    const sideBeam = new THREE.Mesh(
      new THREE.BoxGeometry(depthX + 0.4, 0.48, 0.34),
      materials.paintedBracketBeam
    );
    sideBeam.position.set(0, beamY - 0.24, sz * halfZ);
    g.add(midCol, midDrum, sideBeam);
  }

  // 3. Recessed Hall Enclosure, Carved Golden Lattice Doors (`格子门`) & Interior Sanctuary
  const coreX = depthX - 2.2;
  const coreZ = spanZ - 0.7;
  const hallCore = new THREE.Mesh(
    new THREE.BoxGeometry(coreX, colHeight - 0.12, coreZ),
    materials.baiWhiteWall
  );
  hallCore.position.y = stylobateH + (colHeight - 0.12) * 0.5;
  g.add(hallCore);

  // Carved Lattice Doors along East & West facades
  for (const sx of [-1, 1]) {
    for (let i = 0; i < baysZ; i++) {
      const bz = -halfZ + (i + 0.5) * bayWidthZ;
      const isCenter = i === Math.floor(baysZ / 2);
      if (hasGuanyinStatue && sx > 0 && isCenter) continue; // Open central sanctuary vista to Guanyin!
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, colHeight - 0.72, bayWidthZ - 0.52),
        materials.nanzhaoLatticeDoor
      );
      door.position.set(sx * (coreX * 0.5 + 0.04), stylobateH + (colHeight - 0.72) * 0.5, bz);
      g.add(door);
    }
  }

  // Sculpted Standing Rain-Copper Guanyin (`雨铜观音圣像`) visible in the open central shrine
  if (hasGuanyinStatue) {
    const shrineBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, colHeight - 0.4, bayWidthZ * 1.45),
      new THREE.MeshStandardMaterial({ color: 0x261510, roughness: 0.9 })
    );
    shrineBack.position.set(coreX * 0.5 - 1.85, stylobateH + (colHeight - 0.4) * 0.5, 0);
    g.add(shrineBack);

    const guanyin = createStandingGuanyinSculpture(THREE, materials, 0.76);
    guanyin.position.set(coreX * 0.5 - 0.45, stylobateH + 0.02, 0);
    g.add(guanyin);
  }

  // Optional Bai Whitewashed Stepped Ear-Gable Walls (`白族三滴水翘角耳墙`)
  if (baiGableWalls) {
    for (const sz of [-1, 1]) {
      const earWall = new THREE.Mesh(
        new THREE.BoxGeometry(depthX + 1.35, colHeight + 1.65, 0.46),
        materials.baiWhiteWall
      );
      earWall.position.set(0, stylobateH + (colHeight + 1.65) * 0.5, sz * (halfZ + 0.42));
      const friezeBand = new THREE.Mesh(
        new THREE.BoxGeometry(depthX + 0.95, 0.72, 0.58),
        materials.baiInkFrieze
      );
      friezeBand.position.set(0, stylobateH + colHeight + 0.45, sz * (halfZ + 0.42));
      const earCoping = new THREE.Mesh(
        new THREE.BoxGeometry(depthX + 1.85, 0.24, 0.88),
        materials.dianxiGreyTile
      );
      earCoping.position.set(0, stylobateH + colHeight + 1.72, sz * (halfZ + 0.42));
      g.add(earWall, friezeBand, earCoping);

      // Upturned Bai gable corner horns (`翘角马头`)
      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.42, 0.78),
          materials.dianxiRidgeTile
        );
        horn.position.set(sx * (depthX * 0.5 + 0.82), stylobateH + colHeight + 1.96, sz * (halfZ + 0.42));
        horn.rotation.z = sx * 0.34;
        g.add(horn);
      }
    }
  }

  // 4. Lower Eave & Upper Pavilion Clerestory + Main Xieshan Roof (`重檐/单檐歇山顶`)
  if (doubleEave) {
    // Lower skirt eave (`下檐腰檐`) via concave polygonal roof skirt
    const lowerRoof = createHipGableRoofGroup(THREE, materials, {
      spanZ: spanZ + 0.2,
      depthX: depthX + 0.2,
      eaveOverhang: 1.72,
      roofHeight: 1.52,
    });
    lowerRoof.position.y = beamY + 0.36;
    g.add(lowerRoof);

    // Upper Clerestory Story (`上檐明间重楼`)
    const upSpanZ = spanZ * 0.76;
    const upDepthX = depthX * 0.74;
    const upBaseY = beamY + 1.25;
    const upCore = new THREE.Mesh(
      new THREE.BoxGeometry(upDepthX, upperColHeight, upSpanZ),
      materials.templeCinnabarColumn
    );
    upCore.position.y = upBaseY + upperColHeight * 0.5;
    g.add(upCore);

    // Upper Polychrome Frieze & `斗栱` Band
    for (const sx of [-1, 1]) {
      const upBeam = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.46, upSpanZ + 0.3),
        materials.paintedBracketBeam
      );
      upBeam.position.set(sx * (upDepthX * 0.5 + 0.04), upBaseY + upperColHeight - 0.18, 0);
      g.add(upBeam);

      const upDgCount = Math.max(4, baysZ);
      for (let i = 0; i <= upDgCount; i++) {
        const uz = -upSpanZ * 0.5 + (i / upDgCount) * upSpanZ;
        const udg = createDougongBracketSet(THREE, materials, 0.72);
        udg.position.set(sx * (upDepthX * 0.5 + 0.04), upBaseY + upperColHeight - 0.02, uz);
        if (sx < 0) udg.rotation.y = Math.PI;
        g.add(udg);
      }
    }

    // Grand Upper Xieshan Roof (`上檐重檐歇山大顶`)
    const upperRoof = createHipGableRoofGroup(THREE, materials, {
      spanZ: upSpanZ,
      depthX: upDepthX,
      eaveOverhang: 1.85,
      roofHeight: 3.35,
    });
    upperRoof.position.y = upBaseY + upperColHeight + 0.32;
    g.add(upperRoof);

    // Inscribed Golden Temple Plaque (`御赐金匾`) beneath upper eave
    if (plaqueMat) {
      const pFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.12, 3.25),
        materials.gildedSpireBronze
      );
      pFrame.position.set(upDepthX * 0.5 + 0.38, upBaseY + upperColHeight - 0.45, 0);
      const pFace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 3.05), plaqueMat);
      pFace.position.set(upDepthX * 0.5 + 0.50, upBaseY + upperColHeight - 0.45, 0);
      g.add(pFrame, pFace);
    }
  } else {
    const mainRoof = createHipGableRoofGroup(THREE, materials, {
      spanZ,
      depthX,
      eaveOverhang: 1.55,
      roofHeight: 2.65,
    });
    mainRoof.position.y = beamY + 0.34;
    g.add(mainRoof);

    if (plaqueMat) {
      const pFace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.88, 2.75), plaqueMat);
      pFace.position.set(halfX + 0.25, beamY - 0.42, 0);
      g.add(pFace);
    }
  }

  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 5. Bai `"三滴水"` Sacred Garuda Screen Wall (`白族三滴水金翅鸟照壁`)
// ---------------------------------------------------------------------------

export function createBaiSanfangScreenWall(THREE, materials) {
  const g = new THREE.Group();

  // Carved Dali Marble Sumeru Base (`须弥石座`)
  const plinthBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.32, 13.8),
    materials.daliWhiteMarble
  );
  plinthBase.position.y = 0.16;
  const plinthWaist = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.56, 13.2),
    materials.carvedLotusMarble
  );
  plinthWaist.position.y = 0.60;
  const plinthCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.98, 0.20, 13.6),
    materials.daliWhiteMarble
  );
  plinthCap.position.y = 0.98;
  g.add(plinthBase, plinthWaist, plinthCap);

  // Center Elevated Wall & Two Stepped Wing Walls (`一正两耳三滴水`)
  const bays = [
    { z: 0, wZ: 6.2, h: 4.55, ridgeH: 1.05 },
    { z: -4.85, wZ: 3.45, h: 3.65, ridgeH: 0.82 },
    { z: 4.85, wZ: 3.45, h: 3.65, ridgeH: 0.82 },
  ];

  for (const b of bays) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, b.h, b.wZ),
      materials.baiWhiteWall
    );
    wall.position.set(0, 1.08 + b.h * 0.5, b.z);
    g.add(wall);

    // Carved marble wainscot frame & divider pilasters
    for (const sz of [-1, 1]) {
      const pil = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, b.h, 0.24),
        materials.daliWhiteMarble
      );
      pil.position.set(0, 1.08 + b.h * 0.5, b.z + sz * (b.wZ * 0.5 - 0.10));
      g.add(pil);
    }

    // Painted Bai Ink-Wash Shanshui Frieze (`青花水墨苍洱彩绘`) on both E/W faces
    for (const sx of [-1, 1]) {
      const frieze = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 1.08, b.wZ - 0.58),
        materials.baiInkFrieze
      );
      frieze.position.set(sx * 0.50, 1.08 + b.h - 0.78, b.z);
      g.add(frieze);
    }

    // Stepped Upturned Tile Roof Canopy (`三滴水青瓦飞檐`)
    const roof = createHipGableRoofGroup(THREE, materials, {
      spanZ: b.wZ + 0.15,
      depthX: 1.15,
      eaveOverhang: 0.62,
      roofHeight: b.ridgeH,
    });
    roof.position.set(0, 1.08 + b.h + 0.08, b.z);
    g.add(roof);
  }

  // Sculpted Golden Garuda Emblem & `"永镇山川"` Calligraphy on East Face
  const garuda = createGarudaSculpture(THREE, materials, 0.68);
  garuda.position.set(0.68, 2.75, 0);
  g.add(garuda);

  const backPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.08, 3.35),
    materials.plaqueYongzhen
  );
  backPlaque.position.set(-0.51, 3.25, 0);
  g.add(backPlaque);

  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 6. Four-Pillar `"崇圣寺"` Dali Marble Paifang (`四柱三间冲天石牌坊`)
// ---------------------------------------------------------------------------

export function createFourPillarDaliPaifang(THREE, materials) {
  const g = new THREE.Group();
  const zCoords = [-6.2, -2.55, 2.55, 6.2];

  // 4 Towering Dali Marble Pillars with Scrolled Drum Stones (`抱鼓石`) & Guarding Finials
  for (let i = 0; i < zCoords.length; i++) {
    const z = zCoords[i];
    const isInner = i === 1 || i === 2;
    const h = isInner ? 8.8 : 7.4;

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.58, 1.12),
      materials.carvedLotusMarble
    );
    plinth.position.set(0, 0.29, z);

    // Carved Drum-Stone Buttresses (`抱鼓石`) fore & aft
    for (const sx of [-1, 1]) {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.34, 14),
        materials.daliWhiteMarble
      );
      drum.rotation.x = Math.PI * 0.5;
      drum.position.set(sx * 0.56, 0.78, z);
      g.add(drum);
    }

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.34, h, 8),
      materials.daliWhiteMarble
    );
    pillar.rotation.y = Math.PI / 8;
    pillar.position.set(0, 0.58 + h * 0.5, z);

    // Cloud-plate & Golden Guardian Finial atop each `冲天柱`
    const cloudCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.22, 0.76),
      materials.carvedLotusMarble
    );
    cloudCap.position.set(0, 0.58 + h + 0.11, z);
    const finial = new THREE.Mesh(
      createLotusFinialGeo(THREE, 1.25),
      materials.gildedSpireBronze
    );
    finial.position.set(0, 0.58 + h + 0.22, z);

    g.add(plinth, pillar, cloudCap, finial);
  }

  // Three Bays: Polychrome Lintels, Carved Marble Flower Boards (`花板`), `斗栱` & 3 Tiered Roofs
  const bayDefs = [
    { z: 0, w: 4.85, beamY: 6.45, roofY: 7.75, roofH: 1.55, isCenter: true },
    { z: -4.375, w: 3.35, beamY: 5.35, roofY: 6.45, roofH: 1.22, isCenter: false },
    { z: 4.375, w: 3.35, beamY: 5.35, roofY: 6.45, roofH: 1.22, isCenter: false },
  ];

  for (const b of bayDefs) {
    const lowerBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.44, b.w),
      materials.daliWhiteMarble
    );
    lowerBeam.position.set(0, b.beamY, b.z);
    const flowerBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.62, b.w - 0.18),
      materials.paintedBracketBeam
    );
    flowerBoard.position.set(0, b.beamY + 0.56, b.z);
    const upperBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.34, b.w + 0.12),
      materials.carvedLotusMarble
    );
    upperBeam.position.set(0, b.beamY + 1.02, b.z);
    g.add(lowerBeam, flowerBoard, upperBeam);

    // Multi-part `斗栱` bracket sets under each paifang canopy
    for (const sx of [-1, 1]) {
      for (const dz of [-b.w * 0.28, 0, b.w * 0.28]) {
        const dg = createDougongBracketSet(THREE, materials, 0.62);
        dg.position.set(sx * 0.18, b.roofY - 0.36, b.z + dz);
        if (sx < 0) dg.rotation.y = Math.PI;
        g.add(dg);
      }
    }

    const roof = createHipGableRoofGroup(THREE, materials, {
      spanZ: b.w + 0.3,
      depthX: 1.45,
      eaveOverhang: 0.72,
      roofHeight: b.roofH,
    });
    roof.position.set(0, b.roofY, b.z);
    g.add(roof);
  }

  // East `"崇圣寺"` & West `"佛都"` Inscribed Plaques
  const eastPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.04, 2.85), materials.plaqueChongsheng);
  eastPlaque.position.set(0.24, 7.04, 0);
  const westPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.04, 2.35), materials.plaqueFodu);
  westPlaque.position.set(-0.24, 7.04, 0);
  g.add(eastPlaque, westPlaque);

  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 7. Octagonal Jianji Giant Bell Pavilion & Imperial Stele Pavilion (`建极大钟楼`)
// ---------------------------------------------------------------------------

export function createOctagonalBellPavilion(
  THREE,
  materials,
  { hasGiantBell = true } = {}
) {
  const g = new THREE.Group();
  const lotusFinialGeo = createLotusFinialGeo(THREE, 0.85);

  // Octagonal Marble Sumeru Pedestal (`八角石基`) + 4 Cardinal Steps
  const base1 = new THREE.Mesh(
    new THREE.CylinderGeometry(4.55, 4.88, 0.68, 8),
    materials.carvedLotusMarble
  );
  base1.rotation.y = Math.PI / 8;
  base1.position.y = 0.34;
  const baseCap = new THREE.Mesh(
    new THREE.CylinderGeometry(4.72, 4.72, 0.14, 8),
    materials.daliWhiteMarble
  );
  baseCap.rotation.y = Math.PI / 8;
  baseCap.position.y = 0.75;
  g.add(base1, baseCap);

  // 8 Lacquered Cinnabar Columns, Drum Bases, Polychrome Lintels & `斗栱`
  const colR = 3.55;
  const colH = 4.25;
  const colGeo = new THREE.CylinderGeometry(0.20, 0.22, colH, 10);
  const drumGeo = new THREE.CylinderGeometry(0.27, 0.32, 0.22, 10);

  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + (i / 8) * Math.PI * 2;
    const cx = Math.cos(a) * colR;
    const cz = Math.sin(a) * colR;
    const col = new THREE.Mesh(colGeo, materials.templeCinnabarColumn);
    col.position.set(cx, 0.82 + colH * 0.5, cz);
    const drum = new THREE.Mesh(drumGeo, materials.daliWhiteMarble);
    drum.position.set(cx, 0.93, cz);

    const dg = createDougongBracketSet(THREE, materials, 0.76);
    dg.position.set(cx, 0.82 + colH - 0.08, cz);
    dg.rotation.y = -a;
    g.add(col, drum, dg);

    // Polychrome tie beam & ornamental fretwork valance (`挂落`) to next column
    const a2 = Math.PI / 8 + ((i + 1) / 8) * Math.PI * 2;
    const nx = Math.cos(a2) * colR;
    const nz = Math.sin(a2) * colR;
    const segLen = Math.hypot(nx - cx, nz - cz);
    const yaw = Math.atan2(nx - cx, nz - cz);

    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.42, segLen),
      materials.paintedBracketBeam
    );
    lintel.position.set((cx + nx) * 0.5, 0.82 + colH - 0.24, (cz + nz) * 0.5);
    lintel.rotation.y = yaw;
    g.add(lintel);

    // Marble balustrade post at corners
    const px = Math.cos(a) * 4.32;
    const pz = Math.sin(a) * 4.32;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.68, 0.18), materials.daliWhiteMarble);
    post.position.set(px, 0.82 + 0.34, pz);
    const fin = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
    fin.position.set(px, 0.82 + 0.68, pz);
    g.add(post, fin);
  }

  // Double Octagonal Concave Upturned Tile Eaves (`重檐八角攒尖顶`) + 8 Curved Hip Ridges
  const lowerEaveY = 0.82 + colH + 0.28;
  const eave1 = new THREE.Mesh(
    createConcavePolygonEaveGeo(THREE, {
      sides: 8,
      innerR: 2.95,
      outerR: 5.25,
      height: 1.45,
      cornerFlare: 1.09,
      cornerLift: 0.34,
      yawOffset: Math.PI / 8,
    }),
    materials.dianxiGreyTile
  );
  eave1.position.y = lowerEaveY;
  g.add(eave1);

  const r1 = new THREE.Group();
  r1.position.y = lowerEaveY;
  addPolygonCornerRidges(THREE, r1, materials.dianxiRidgeTile, {
    sides: 8,
    innerR: 2.95,
    outerR: 5.25,
    height: 1.45,
    cornerFlare: 1.09,
    cornerLift: 0.34,
    yawOffset: Math.PI / 8,
    ridgeR: 0.085,
    finialMat: materials.gildedSpireBronze,
  });
  g.add(r1);

  // Upper Octagonal Drum & Top Tent Roof
  const upDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.72, 1.42, 8),
    materials.paintedBracketBeam
  );
  upDrum.rotation.y = Math.PI / 8;
  upDrum.position.y = lowerEaveY + 1.55;
  g.add(upDrum);

  const upperEaveY = lowerEaveY + 2.15;
  const eave2 = new THREE.Mesh(
    createConcavePolygonEaveGeo(THREE, {
      sides: 8,
      innerR: 0.24,
      outerR: 4.15,
      height: 2.35,
      cornerFlare: 1.09,
      cornerLift: 0.36,
      yawOffset: Math.PI / 8,
    }),
    materials.dianxiGreyTile
  );
  eave2.position.y = upperEaveY;
  g.add(eave2);

  const r2 = new THREE.Group();
  r2.position.y = upperEaveY;
  addPolygonCornerRidges(THREE, r2, materials.dianxiRidgeTile, {
    sides: 8,
    innerR: 0.24,
    outerR: 4.15,
    height: 2.35,
    cornerFlare: 1.09,
    cornerLift: 0.36,
    yawOffset: Math.PI / 8,
    ridgeR: 0.08,
    finialMat: materials.gildedSpireBronze,
  });
  g.add(r2);

  // Gilded Tent-Roof Finial (`鎏金宝顶`)
  const spirePts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.32, 0.32),
    new THREE.Vector2(0.42, 0.68),
    new THREE.Vector2(0.18, 1.05),
    new THREE.Vector2(0.02, 1.52),
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 14), materials.gildedSpireBronze);
  spire.position.y = upperEaveY + 2.32;
  g.add(spire);

  // Centerpiece: Sculpted Nanzhao Jianji Giant Bronze Bell (`南诏建极大钟`) OR Imperial Stele
  if (hasGiantBell) {
    const bellPts = [
      new THREE.Vector2(1.08, 0.0),
      new THREE.Vector2(1.18, 0.14),
      new THREE.Vector2(0.96, 0.62),
      new THREE.Vector2(0.84, 1.38),
      new THREE.Vector2(0.76, 1.98),
      new THREE.Vector2(0.56, 2.28),
      new THREE.Vector2(0.22, 2.40),
    ];
    const giantBell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 24), materials.antiqueCastBronze);
    giantBell.position.y = 1.62;

    // Sculpted Pulao Twin-Dragon Bell Crown (`蒲牢钟钮`)
    const bellCrown = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.09, 8, 14, Math.PI),
      materials.gildedSpireBronze
    );
    bellCrown.position.y = 4.02;

    // Horizontal Wooden Bell-Striking Ram (`悬吊撞钟木杵`)
    const striker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 2.45, 10),
      materials.templeCinnabarColumn
    );
    striker.rotation.z = Math.PI * 0.5;
    striker.position.set(1.85, 2.42, 0);

    // Plaque `"建极大钟"`
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 2.15), materials.plaqueJianji);
    plaque.position.set(colR + 0.12, 0.82 + colH - 0.42, 0);

    g.add(giantBell, bellCrown, striker, plaque);
  } else {
    const stele = createYongzhenSteleMonument(THREE, materials, 0.82);
    stele.position.y = 0.82;
    g.add(stele);
  }

  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 8. Ming `"永镇山川"` Bixi Dragon-Tortoise Stele (`赑屃负碑`)
// ---------------------------------------------------------------------------

export function createYongzhenSteleMonument(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  // Carved Stone Pedestal Slab (`海墁石座`)
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(2.65 * s, 0.24 * s, 1.85 * s),
    materials.daliWhiteMarble
  );
  slab.position.y = 0.12 * s;
  g.add(slab);

  // Sculpted Bixi Dragon-Tortoise (`赑屃龟趺`)
  const bixi = new THREE.Group();
  bixi.position.y = 0.24 * s;
  const carapace = new THREE.Mesh(
    new THREE.SphereGeometry(0.88 * s, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    materials.carvedLotusMarble
  );
  carapace.scale.set(1.32, 0.78, 0.94);
  carapace.position.y = 0.12 * s;

  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06 * s, 1.12 * s, 0.18 * s, 14),
    materials.daliWhiteMarble
  );
  skirt.scale.set(1.18, 1.0, 0.84);
  skirt.position.y = 0.12 * s;

  // Four Clawed Legs (`四爪踏石`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16 * s, 0.20 * s, 0.28 * s, 8),
        materials.daliWhiteMarble
      );
      leg.position.set(sx * 0.74 * s, 0.14 * s, sz * 0.58 * s);
      bixi.add(leg);
    }
  }

  // Arched Dragon Neck & Horned Head facing East (`+X`)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.86 * s, 0.28 * s, 0),
    new THREE.Vector3(1.18 * s, 0.44 * s, 0),
    new THREE.Vector3(1.36 * s, 0.62 * s, 0),
  ]);
  const neck = new THREE.Mesh(
    new THREE.TubeGeometry(neckCurve, 8, 0.18 * s, 8, false),
    materials.carvedLotusMarble
  );
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.46 * s, 0.34 * s, 0.38 * s),
    materials.daliWhiteMarble
  );
  head.position.set(1.48 * s, 0.64 * s, 0);
  const snout = new THREE.Mesh(
    new THREE.BoxGeometry(0.24 * s, 0.22 * s, 0.28 * s),
    materials.daliWhiteMarble
  );
  snout.position.set(1.74 * s, 0.58 * s, 0);
  bixi.add(carapace, skirt, neck, head, snout);
  g.add(bixi);

  // Mortised Stone Tablet (`碑身`) with Cleanly Offset Front/Back Calligraphy Faces (Zero Z-Fight!)
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.36 * s, 3.05 * s, 1.48 * s),
    materials.cangshanAshlarWall
  );
  body.position.y = 2.28 * s;

  const frontFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32 * s, 2.86 * s),
    materials.yongzhenSteleFace
  );
  frontFace.rotation.y = Math.PI * 0.5;
  frontFace.position.set(0.188 * s, 2.28 * s, 0);

  const backFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32 * s, 2.86 * s),
    materials.yongzhenSteleFace
  );
  backFace.rotation.y = -Math.PI * 0.5;
  backFace.position.set(-0.188 * s, 2.28 * s, 0);

  // Sculpted Intertwining Twin-Dragon Crown (`蟠螭碑额`)
  const capShape = new THREE.Shape();
  capShape.moveTo(-0.82 * s, 0);
  capShape.bezierCurveTo(-0.88 * s, 0.52 * s, -0.52 * s, 0.98 * s, 0, 1.06 * s);
  capShape.bezierCurveTo(0.52 * s, 0.98 * s, 0.88 * s, 0.52 * s, 0.82 * s, 0);
  capShape.closePath();
  const capGeo = new THREE.ExtrudeGeometry(capShape, {
    depth: 0.46 * s,
    bevelEnabled: true,
    bevelThickness: 0.05 * s,
    bevelSize: 0.04 * s,
    bevelSegments: 2,
  });
  capGeo.rotateY(Math.PI * 0.5);
  const crown = new THREE.Mesh(capGeo, materials.carvedLotusMarble);
  crown.position.set(-0.23 * s, 3.74 * s, 0);

  g.add(body, frontFace, backFace, crown);
  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 9. Extruded Semicircular Marble Arch Bridge (`三塔聚影池汉白玉单孔拱桥`)
// ---------------------------------------------------------------------------

export function createLotusMarbleBridge(
  THREE,
  materials,
  { length = 18.6, width = 3.2, archRise = 1.62 } = {}
) {
  const g = new THREE.Group();
  const halfL = length * 0.5;
  const archSpanR = Math.min(length * 0.29, 5.2);
  const deckAt = (z) => {
    const u = Math.min(1, Math.abs(z) / halfL);
    return archRise * Math.pow(Math.cos(u * Math.PI * 0.5), 1.45);
  };

  // 1. Extruded Semicircular Stone Masonry Arch Vault (`实石券拱桥体`, water flows cleanly under arch!)
  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-halfL, -1.75);
  bridgeShape.lineTo(-archSpanR, -1.75);
  // Semicircular stone arch cutout (`单孔圆券洞`)
  const archSegs = 22;
  for (let i = 0; i <= archSegs; i++) {
    const a = Math.PI - (i / archSegs) * Math.PI; // PI -> 0
    const az = Math.cos(a) * archSpanR;
    const ay = -1.65 + Math.sin(a) * (archRise + 1.12);
    bridgeShape.lineTo(az, ay);
  }
  bridgeShape.lineTo(halfL, -1.75);
  // Curved upper deck back from +halfL -> -halfL
  const topSegs = 26;
  for (let i = topSegs; i >= 0; i--) {
    const tz = -halfL + (i / topSegs) * length;
    bridgeShape.lineTo(tz, deckAt(tz));
  }
  bridgeShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(bridgeShape, {
    depth: width,
    bevelEnabled: false,
  });
  archGeo.translate(0, 0, -width * 0.5);
  archGeo.rotateY(Math.PI * 0.5); // Bridge spans along Z, thickness along X!
  const archMesh = new THREE.Mesh(archGeo, materials.daliWhiteMarble);
  g.add(archMesh);

  // Carved Marble Voussoir Arch Ring (`拱券石饰边`) on both East/West faces
  for (const sx of [-1, 1]) {
    const ringCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 15 }, (_, i) => {
        const a = Math.PI - (i / 14) * Math.PI;
        return new THREE.Vector3(
          sx * (width * 0.5 + 0.04),
          -1.65 + Math.sin(a) * (archRise + 1.14),
          Math.cos(a) * (archSpanR + 0.06)
        );
      })
    );
    const voussoir = new THREE.Mesh(
      new THREE.TubeGeometry(ringCurve, 20, 0.14, 6, false),
      materials.carvedLotusMarble
    );
    g.add(voussoir);
  }

  // 2. Curved Stepped Stone Treads along the Deck (`弧形石阶桥面`)
  const stepCount = 34;
  const dz = length / stepCount;
  for (let i = 0; i < stepCount; i++) {
    const z = -halfL + (i + 0.5) * dz;
    const y = deckAt(z);
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.36, 0.10, dz * 0.92),
      materials.cangshanFlagstone
    );
    tread.position.set(0, y + 0.04, z);
    g.add(tread);
  }

  // 3. Continuous Curved Marble Handrails, Carved Panels & Lotus-Bud Newels (`汉白玉望柱栏板`)
  const lotusFinialGeo = createLotusFinialGeo(THREE, 0.92);
  const postCount = 12;
  for (const sx of [-1, 1]) {
    const rx = sx * (width * 0.5 - 0.14);
    const railPts = [];
    for (let i = 0; i <= postCount; i++) {
      const z = -halfL + (i / postCount) * length;
      const y = deckAt(z);
      railPts.push(new THREE.Vector3(rx, y + 0.82, z));

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.90, 0.20), materials.daliWhiteMarble);
      post.position.set(rx, y + 0.45, z);
      const fin = new THREE.Mesh(lotusFinialGeo, materials.daliWhiteMarble);
      fin.position.set(rx, y + 0.89, z);
      g.add(post, fin);

      if (i < postCount) {
        const zNext = -halfL + ((i + 1) / postCount) * length;
        const yNext = deckAt(zNext);
        const spanL = Math.hypot(zNext - z, yNext - y);
        const pitch = Math.atan2(yNext - y, zNext - z);
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.44, spanL - 0.16),
          materials.carvedLotusMarble
        );
        panel.position.set(rx, (y + yNext) * 0.5 + 0.38, (z + zNext) * 0.5);
        panel.rotation.x = -pitch;
        g.add(panel);
      }
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    const railMesh = new THREE.Mesh(
      new THREE.TubeGeometry(railCurve, 28, 0.075, 6, false),
      materials.daliWhiteMarble
    );
    g.add(railMesh);
  }

  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 10. Tang-Nanzhao Hexagonal Stone Lantern & Bronze Ritual Censer
// ---------------------------------------------------------------------------

export function createDaliStoneLantern(THREE, materials) {
  const g = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.58, 0.32, 6),
    materials.carvedLotusMarble
  );
  base.position.y = 0.16;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 1.38, 6),
    materials.daliWhiteMarble
  );
  shaft.position.y = 1.00;
  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.22, 0.22, 6),
    materials.carvedLotusMarble
  );
  table.position.y = 1.78;

  // 6-pillar pierced fire chamber with warm glowing inner core (`六角镂空火袋`)
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.52, 6),
    materials.lanternGlow
  );
  core.position.y = 2.15;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const mullion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.56, 5),
      materials.daliWhiteMarble
    );
    mullion.position.set(Math.cos(a) * 0.32, 2.16, Math.sin(a) * 0.32);
    g.add(mullion);
  }

  // Concave upturned hexagonal stone cap (`六角翘檐笠盖`)
  const cap = new THREE.Mesh(
    createConcavePolygonEaveGeo(THREE, {
      sides: 6,
      innerR: 0.06,
      outerR: 0.62,
      height: 0.36,
      cornerFlare: 1.08,
      cornerLift: 0.08,
      yawOffset: 0,
    }),
    materials.daliWhiteMarble
  );
  cap.position.y = 2.40;
  const tip = new THREE.Mesh(createLotusFinialGeo(THREE, 0.72), materials.gildedSpireBronze);
  tip.position.y = 2.74;

  g.add(base, shaft, table, core, cap, tip);
  return enableShadows(g);
}

export function createBronzeRitualCenser(THREE, materials) {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 1.06, 0.34, 8),
    materials.carvedLotusMarble
  );
  plinth.position.y = 0.17;

  // Three Sculpted Lion-Paw Cabriole Legs (`三足兽蹄鼎足`)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.46, 0.34, Math.sin(a) * 0.46),
      new THREE.Vector3(Math.cos(a) * 0.58, 0.78, Math.sin(a) * 0.58),
      new THREE.Vector3(Math.cos(a) * 0.42, 1.18, Math.sin(a) * 0.42),
    ]);
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(legCurve, 8, 0.085, 7, false), materials.antiqueCastBronze)
    );
  }

  // Sculpted LatheGeometry Bronze Cauldron Belly & Rim (`青铜宝鼎炉腹`)
  const bellyPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.46, 0.05),
    new THREE.Vector2(0.76, 0.36),
    new THREE.Vector2(0.72, 0.76),
    new THREE.Vector2(0.56, 0.96),
    new THREE.Vector2(0.68, 1.08),
    new THREE.Vector2(0.58, 1.12),
  ];
  const belly = new THREE.Mesh(new THREE.LatheGeometry(bellyPts, 20), materials.antiqueCastBronze);
  belly.position.y = 0.88;

  // Twin S-Curved Dragon Handles (`双龙耳`)
  for (const sz of [-1, 1]) {
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.38, sz * 0.72),
      new THREE.Vector3(0, 1.88, sz * 0.96),
      new THREE.Vector3(0, 2.22, sz * 0.68),
      new THREE.Vector3(0, 1.98, sz * 0.56),
    ]);
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(hCurve, 12, 0.058, 7, false), materials.gildedSpireBronze)
    );
  }

  // Stepped Pierced Bronze Lid & Flame Finial (`宝盖炉顶`)
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.64, 0.54, 12),
    materials.antiqueCastBronze
  );
  lid.position.y = 2.24;
  const fin = new THREE.Mesh(createLotusFinialGeo(THREE, 1.15), materials.gildedSpireBronze);
  fin.position.y = 2.50;

  g.add(plinth, belly, lid, fin);
  return enableShadows(g);
}

// ---------------------------------------------------------------------------
// 11. Continuous Snow-Capped Cangshan Massif (`点苍山十九峰十八溪`) & East Erhai Hills
// ---------------------------------------------------------------------------

/**
 * Replaces blocky cone peaks with a continuous, multi-octave alpine ridge massif
 * featuring the famous peaks behind Chongsheng Temple (兰峰, 雪人峰, 应乐峰, 玉局峰, 马龙峰)
 * carved by glacial ravines (`十八溪`), deep fir slopes, slate cliffs & crisp snowcaps (`苍山雪`).
 */
export function createCangshanMountainRange(THREE, materials) {
  const spanX = 165;
  const spanZ = 520;
  const geo = new THREE.PlaneGeometry(spanX, spanZ, 54, 120);
  geo.rotateX(-Math.PI * 0.5);

  const peaks = [
    { x: -168, z: -182, rx: 56, rz: 66, h: 92 }, // 沧浪/兰峰
    { x: -158, z: -88, rx: 54, rz: 58, h: 96 },  // 雪人峰
    { x: -150, z: 0, rx: 56, rz: 56, h: 108 },   // 应乐峰 (directly behind Three Pagodas!)
    { x: -156, z: 86, rx: 54, rz: 62, h: 100 },  // 玉局峰
    { x: -166, z: 184, rx: 58, rz: 68, h: 94 },  // 马龙峰
  ];

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cForest = new THREE.Color(0x284336);
  const cPine = new THREE.Color(0x365445);
  const cGranite = new THREE.Color(0x646e78);
  const cAlpineMist = new THREE.Color(0xaab8c6);
  const cSnow = new THREE.Color(0xf6f9fc);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i); // -82.5 .. +82.5
    const lz = pos.getZ(i); // -260 .. +260
    const wx = -172 + lx;   // world X ≈ -254 .. -90
    const wz = lz;

    // Smooth east-to-west massif envelope (tapers cleanly into western piedmont at x = -90)
    const eastFade = Math.max(0, Math.min(1, (-94 - wx) / 48));
    const westFade = Math.max(0, Math.min(1, (wx - -254) / 36));
    const zFade = Math.max(0, Math.min(1, (258 - Math.abs(wz)) / 42));
    const mask = Math.pow(eastFade, 1.35) * Math.pow(westFade, 0.75) * zFade;

    // Sum continuous alpine peak ridges
    let h = 22.0 * mask;
    for (const pk of peaks) {
      const dx = (wx - pk.x) / pk.rx;
      const dz = (wz - pk.z) / pk.rz;
      const d2 = dx * dx + dz * dz;
      // Sharp alpine ridge crest profile (`1 / (1 + d2)^1.45`)
      h += pk.h * Math.exp(-d2 * 1.15) * (0.45 + 0.55 * eastFade);
    }

    // Carved glacial ravines (`十八溪`) + ridged fBM crags
    const ravine = Math.abs(Math.sin(wz * 0.048 + Math.sin(wx * 0.025) * 1.4));
    const ridge1 = 1.0 - Math.abs(Math.sin(wx * 0.055 + wz * 0.032));
    const ridge2 = 1.0 - Math.abs(Math.cos(wx * 0.115 - wz * 0.088));
    const micro = (hash2(Math.round(wx * 0.5), Math.round(wz * 0.5)) - 0.5) * 2.2;

    const sculptedY =
      (h * (0.86 + 0.18 * ravine) + (ridge1 * 9.5 + ridge2 * 4.2 + micro) * mask) * zFade;
    const finalY = Math.max(4.0, sculptedY);
    pos.setY(i, finalY);

    // Elevation-driven snowline (`苍山玉带雪线`) with organic gully snow tongues
    const snowNoise = Math.sin(wz * 0.09) * 5.2 + Math.cos(wx * 0.12 + wz * 0.07) * 3.8;
    const snowLine = 64.0 + snowNoise;

    if (finalY < 32) {
      tmp.copy(cForest).lerp(cPine, Math.max(0, (finalY - 8) / 24));
    } else if (finalY < snowLine - 10) {
      tmp.copy(cPine).lerp(cGranite, Math.min(1, (finalY - 32) / 26));
    } else if (finalY < snowLine + 6) {
      const t = (finalY - (snowLine - 10)) / 16;
      tmp.copy(cGranite).lerp(cAlpineMist, Math.min(1, t));
    } else {
      const t = Math.min(1, (finalY - (snowLine + 4)) / 14);
      tmp.copy(cAlpineMist).lerp(cSnow, t);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.cangshanPeakVertex);
  mesh.position.set(-172, 0, 0);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Continuous Distant East-Erhai Misty Hills (`海东青山远黛`) across the eastern water horizon
 */
export function createEastErhaiHills(THREE, materials) {
  const geo = new THREE.PlaneGeometry(110, 500, 26, 80);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cShore = new THREE.Color(0x4b635a);
  const cRidge = new THREE.Color(0x5f7b82);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i); // -55 .. +55
    const lz = pos.getZ(i);
    const fadeX = Math.max(0, Math.min(1, (lx + 52) / 36));
    const fadeZ = Math.max(0, Math.min(1, (248 - Math.abs(lz)) / 48));
    const h =
      (16.0 +
        Math.sin(lz * 0.024) * 11.5 +
        Math.cos(lz * 0.052 + lx * 0.03) * 6.8 +
        Math.sin(lz * 0.011 + 1.2) * 8.5) *
      fadeX *
      fadeZ;
    const vy = Math.max(-2.2, h - 2.0);
    pos.setY(i, vy);
    tmp.copy(cShore).lerp(cRidge, Math.min(1, Math.max(0, vy / 34)));
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mesh = new THREE.Mesh(geo, materials.cangshanPeakVertex);
  mesh.position.set(274, 0, 0);
  return mesh;
}

// ---------------------------------------------------------------------------
// 12. Poetic Living Props: Erhai Sailboat, White Egret & Reflection Pool Lotus
// ---------------------------------------------------------------------------

export function createErhaiSailboat(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  // Sculpted Curved Bai Wooden Hull (`白族尖头木船`)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 2.35 * s);
  hullShape.quadraticCurveTo(0.84 * s, 0.95 * s, 0.72 * s, -1.75 * s);
  hullShape.lineTo(-0.72 * s, -1.75 * s);
  hullShape.quadraticCurveTo(-0.84 * s, 0.95 * s, 0, 2.35 * s);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.44 * s,
    bevelEnabled: true,
    bevelThickness: 0.08 * s,
    bevelSize: 0.06 * s,
    bevelSegments: 2,
  });
  hullGeo.rotateX(Math.PI * 0.5);
  const hull = new THREE.Mesh(hullGeo, materials.sailboatHull);
  hull.position.y = 0.28 * s;

  // Bamboo-arched Boat Cabin (`竹篷船舱`)
  const cabin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46 * s, 0.52 * s, 1.35 * s, 10, 1, false, 0, Math.PI),
    materials.dianxiChestnutTimber
  );
  cabin.rotation.z = Math.PI * 0.5;
  cabin.rotation.y = Math.PI * 0.5;
  cabin.position.set(0, 0.36 * s, -0.58 * s);

  // Tall Wooden Mast & Billowing Battened Bai Lugsail (`洱海白帆与竹骨帆桁`)
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * s, 0.08 * s, 4.45 * s, 8),
    materials.dianxiChestnutTimber
  );
  mast.position.set(0, 2.38 * s, 0.25 * s);

  const sailGeo = new THREE.PlaneGeometry(1.95 * s, 3.05 * s, 6, 8);
  const sp = sailGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const sx = sp.getX(i);
    const sy = sp.getY(i);
    const billow = Math.cos((sy / (1.55 * s)) * Math.PI * 0.48) * 0.34 * s;
    const taper = 1.0 - (sy + 1.52 * s) / (3.05 * s) * 0.24;
    sp.setX(i, sx * taper);
    sp.setZ(i, billow);
  }
  sailGeo.computeVertexNormals();
  sailGeo.computeBoundingSphere();
  const sail = new THREE.Mesh(sailGeo, materials.sailboatCanvas);
  sail.rotation.y = Math.PI * 0.44;
  sail.position.set(0.18 * s, 2.72 * s, 0.12 * s);

  // Warm Glowing Bow Lantern (`船头渔火`)
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.11 * s, 8, 8),
    materials.lanternGlow
  );
  lantern.position.set(0, 0.92 * s, 1.95 * s);

  g.add(hull, cabin, mast, sail, lantern);
  return enableShadows(g);
}

export function createErhaiEgretBird(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.12 * s, 0.54 * s, 4, 8),
    materials.egretWhite
  );
  body.rotation.x = Math.PI * 0.5;
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 0.36 * s, 6),
    materials.egretWhite
  );
  neck.rotation.x = Math.PI * 0.35;
  neck.position.set(0, 0.08 * s, 0.42 * s);
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.03 * s, 0.22 * s, 5),
    materials.gildedSpireBronze
  );
  beak.rotation.x = Math.PI * 0.5;
  beak.position.set(0, 0.14 * s, 0.64 * s);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(0.42 * s, 0.18 * s, 1.05 * s, 0.02 * s);
  wingShape.quadraticCurveTo(0.55 * s, -0.26 * s, 0, -0.22 * s);
  wingShape.closePath();
  const wingGeo = new THREE.ShapeGeometry(wingShape);
  wingGeo.rotateX(-Math.PI * 0.5);

  const wingL = new THREE.Group();
  const wlMesh = new THREE.Mesh(wingGeo, materials.egretWhite);
  wingL.add(wlMesh);

  const wingR = new THREE.Group();
  const wrMesh = new THREE.Mesh(wingGeo, materials.egretWhite);
  wrMesh.scale.x = -1;
  wingR.add(wrMesh);

  g.add(body, neck, beak, wingL, wingR);
  g.userData.wingL = wingL;
  g.userData.wingR = wingR;
  return g;
}

/**
 * Floating Water Lily Pads & Pink Lotus Blossoms (`聚影池青莲荷叶`)
 */
export function createPoolLotusCluster(THREE, materials, { count = 7, seed = 0 } = {}) {
  const g = new THREE.Group();
  const padGeo = new THREE.CircleGeometry(0.46, 14, 0.18, Math.PI * 1.88);
  padGeo.rotateX(-Math.PI * 0.5);

  for (let i = 0; i < count; i++) {
    const a = hash2(seed + i, 1.7) * Math.PI * 2;
    const r = (0.3 + hash2(seed + i, 4.3) * 1.45);
    const sc = 0.62 + hash2(seed + i, 7.9) * 0.65;
    const pad = new THREE.Mesh(padGeo, materials.lilyPadGreen);
    pad.scale.setScalar(sc);
    pad.rotation.y = hash2(seed + i, 2.5) * Math.PI * 2;
    pad.position.set(Math.cos(a) * r, 0.025 + (i % 3) * 0.004, Math.sin(a) * r);
    g.add(pad);

    // Add pink lotus blossom on ~40% of lily pads
    if (i % 3 === 0) {
      const lotus = new THREE.Group();
      lotus.position.set(pad.position.x, 0.06, pad.position.z);
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(
          new THREE.ConeGeometry(0.08 * sc, 0.22 * sc, 5),
          materials.lotusPinkPetal
        );
        petal.position.set(Math.cos(pa) * 0.08 * sc, 0.08 * sc, Math.sin(pa) * 0.08 * sc);
        petal.rotation.z = -Math.cos(pa) * 0.45;
        petal.rotation.x = Math.sin(pa) * 0.45;
        lotus.add(petal);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.055 * sc, 6, 6),
        materials.gildedSpireBronze
      );
      center.position.y = 0.09 * sc;
      lotus.add(center);
      g.add(lotus);
    }
  }
  return g;
}
