/**
 * Temple of Heaven (北京天坛 · 1420) Museum-Grade Circular & Sacrificial Architecture Builders
 *
 * Procedurally constructs authentic Ming/Qing imperial sacrificial monuments with rich 3D detail
 * while maintaining high frame rates via `InstancedMesh` batching:
 *   1. Swept Concave Circular Roofs (`createCircularSweptRoofGeometry`) + 3D Instanced Radial
 *      Glazed Roof Ribs & Eave Drip-Tile Medallions (`addCircularRoofRibsAndEaveTiles`)
 *   2. 4-Part Stepped Circular Dougong Brackets & Double-Layer Radial Rafters (`addCircularDougongAndRafters`)
 *   3. Sculpted `LatheGeometry` Gilded Flame Finial (`buildGildedTempleFinial` — 鎏金宝顶)
 *   4. Three-Tier Circular White Marble Sumeru Altars (`buildCircularMarbleAltar`) with Concentric
 *      Altar Paving, 3-Part Sculpted Balustrade Posts & 2-Part Curved Dragon Spouts (`螭首`)
 *   5. Hall of Prayer for Good Harvests (`buildHallOfPrayerForGoodHarvests` — 祈年殿:
 *      Spiraling Dragon-Coiled Dragon-Well Pillars, 3D Stepped Coffered Dragon Caisson,
 *      Clerestory Diamond-Lattice Windows on 2nd & 3rd Drums, Triple Cobalt Glazed Roofs)
 *   6. Imperial Vault of Heaven & Smooth Swept-Roof Circular Echo Wall (`buildImperialVaultOfHeaven`)
 *   7. Sculpted White Marble Lingxing Gateways (`buildLingxingGate`), Green-Glazed Kiln Furnace
 *      (`buildBurntOfferingFurnace`), Openwork Iron Offering Braziers (`buildIronBrazier`) & Sky-Lantern Poles
 */

/**
 * Computes a point along the concave `举折` circular roof profile for parameter v ∈ [0, 1].
 */
function sampleCircularRoofProfile(v, { outerR, innerR, height, sag, eaveLift }) {
  const r = outerR + (innerR - outerR) * v;
  const flare = Math.pow(1 - v, 2.2) * 0.45;
  const radius = r + flare;
  const y = height * Math.pow(v, 1.46 + sag) + Math.pow(1 - v, 3.0) * eaveLift;
  return { radius, y };
}

/**
 * Generates a rotational concave-swept Chinese circular roof (圆形攒尖顶 / 圆形重檐裙顶)
 * with authentic `举折` curvature, upturned eave lip, and radial tile UV mapping.
 */
export function createCircularSweptRoofGeometry(THREE, {
  outerR = 18.0,
  innerR = 0.25,
  height = 7.2,
  sag = 0.26,
  eaveLift = 0.68,
  radialSegs = 56,
  ringSegs = 12,
  tileWrapU = 14,
  tileWrapV = 1.6,
} = {}) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= ringSegs; iv++) {
    const v = iv / ringSegs;
    const { radius, y } = sampleCircularRoofProfile(v, { outerR, innerR, height, sag, eaveLift });

    for (let iu = 0; iu <= radialSegs; iu++) {
      const u = iu / radialSegs;
      const theta = u * Math.PI * 2;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      positions.push(x, y, z);
      uvs.push(u * tileWrapU, v * tileWrapV);
    }
  }

  const stride = radialSegs + 1;
  for (let iv = 0; iv < ringSegs; iv++) {
    for (let iu = 0; iu < radialSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Adds real 3D instanced curved radial glazed tile ribs (`琉璃筒瓦垄`) sweeping down a circular roof
 * plus instanced circular eave drip-tile medallions (`勾头瓦当与滴水`) ringing the outer lip.
 */
export function addCircularRoofRibsAndEaveTiles(THREE, parent, {
  outerR = 18.0,
  innerR = 11.4,
  height = 4.6,
  sag = 0.24,
  eaveLift = 0.65,
  yBase = 0,
  ribCount = 48,
  ribRadius = 0.085,
  mats,
}) {
  const pts = [];
  const segs = 9;
  for (let i = 0; i <= segs; i++) {
    const v = i / segs;
    const { radius, y } = sampleCircularRoofProfile(v, { outerR, innerR, height, sag, eaveLift });
    pts.push(new THREE.Vector3(radius, y + ribRadius * 0.72, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const ribGeo = new THREE.TubeGeometry(curve, 10, ribRadius, 5, false);
  const ribInst = new THREE.InstancedMesh(ribGeo, mats.blueRidge, ribCount);

  // Circular eave tile medallions (瓦当) & pendant drip lips (滴水) around the outer eave edge
  const edge = sampleCircularRoofProfile(0, { outerR, innerR, height, sag, eaveLift });
  const wadangGeo = new THREE.CylinderGeometry(ribRadius * 1.45, ribRadius * 1.45, 0.14, 8);
  wadangGeo.rotateX(Math.PI * 0.5);
  const wadangInst = new THREE.InstancedMesh(wadangGeo, mats.blueRidge, ribCount);

  const dripGeo = new THREE.ConeGeometry(ribRadius * 1.15, 0.26, 4);
  dripGeo.rotateX(Math.PI);
  const dripInst = new THREE.InstancedMesh(dripGeo, mats.goldRidge, ribCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribCount; i++) {
    const theta = (i / ribCount) * Math.PI * 2;
    dummy.position.set(0, yBase, 0);
    dummy.rotation.set(0, theta, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ribInst.setMatrixAt(i, dummy.matrix);

    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const rotY = Math.atan2(cos, -sin);
    const eaveR = edge.radius + 0.06;
    dummy.position.set(cos * eaveR, yBase + edge.y + ribRadius * 0.65, -sin * eaveR);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    wadangInst.setMatrixAt(i, dummy.matrix);

    // Drip lips sit halfway between adjacent barrel ribs
    const halfTheta = ((i + 0.5) / ribCount) * Math.PI * 2;
    const hCos = Math.cos(halfTheta);
    const hSin = Math.sin(halfTheta);
    dummy.position.set(hCos * (eaveR + 0.02), yBase + edge.y - 0.06, -hSin * (eaveR + 0.02));
    dummy.rotation.set(0, Math.atan2(hCos, -hSin), 0);
    dummy.updateMatrix();
    dripInst.setMatrixAt(i, dummy.matrix);
  }

  for (const inst of [ribInst, wadangInst, dripInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }
}

/**
 * Adds a 360° Instanced Ring of 4-Part Stepped Circular Dougong Brackets (四重环形立体斗拱群:
 * 坐斗 + 正心拱 + 翘昂 + 鎏金耍头) and Double-Layer Radial Eave Rafters (双层辐射檐椽飞椽与金椽头).
 */
export function addCircularDougongAndRafters(THREE, parent, {
  radius = 15.0,
  yBase = 8.0,
  tierH = 1.25,
  overhang = 2.6,
  bracketCount = 36,
  mats,
  includeRafters = true,
}) {
  const dummy = new THREE.Object3D();

  // 1. 4-Part Stepped Dougong Cluster (坐斗 + 横向正心拱 + 倾斜翘昂 + 鎏金耍头)
  const capBlockGeo = new THREE.BoxGeometry(0.42, tierH * 0.28, 0.56);
  const crossArmGeo = new THREE.BoxGeometry(0.92, tierH * 0.26, 0.42);
  const cantileverGeo = new THREE.BoxGeometry(0.32, tierH * 0.30, 1.38);
  const gildedTipGeo = new THREE.BoxGeometry(0.38, tierH * 0.24, 0.44);

  const capInst = new THREE.InstancedMesh(capBlockGeo, mats.dougongBlueGreen, bracketCount);
  const armInst = new THREE.InstancedMesh(crossArmGeo, mats.dougongBlueGreen, bracketCount);
  const cantInst = new THREE.InstancedMesh(cantileverGeo, mats.hexiFrieze, bracketCount);
  const tipInst = new THREE.InstancedMesh(gildedTipGeo, mats.gildedBronze, bracketCount);

  for (let i = 0; i < bracketCount; i++) {
    const theta = (i / bracketCount) * Math.PI * 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const rotY = Math.atan2(cos, sin);

    // 坐斗 (Base cap block)
    dummy.position.set(cos * (radius + 0.16), yBase + tierH * 0.16, sin * (radius + 0.16));
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);

    // 正心拱 (Transverse blue-green arm)
    dummy.position.set(cos * (radius + 0.40), yBase + tierH * 0.44, sin * (radius + 0.40));
    dummy.updateMatrix();
    armInst.setMatrixAt(i, dummy.matrix);

    // 翘昂 (Projecting pitched cantilever beam)
    dummy.position.set(cos * (radius + 0.80), yBase + tierH * 0.68, sin * (radius + 0.80));
    dummy.rotation.set(-0.14, rotY, 0);
    dummy.updateMatrix();
    cantInst.setMatrixAt(i, dummy.matrix);

    // 鎏金耍头 (Gilded finial tip)
    dummy.position.set(cos * (radius + 1.34), yBase + tierH * 0.80, sin * (radius + 1.34));
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    tipInst.setMatrixAt(i, dummy.matrix);
  }

  for (const inst of [capInst, armInst, cantInst, tipInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // 2. Double-Layer Radial Exposed Eave Rafters (下层圆檐椽 + 上层方飞椽 + 金饰椽头)
  if (includeRafters) {
    const rCount = bracketCount * 3;
    const lowerRafterGeo = new THREE.CylinderGeometry(0.08, 0.08, overhang * 0.82, 6);
    lowerRafterGeo.rotateX(Math.PI * 0.5);
    const upperRafterGeo = new THREE.BoxGeometry(0.14, 0.17, overhang * 0.96);
    const capTipGeo = new THREE.BoxGeometry(0.16, 0.18, 0.10);

    const lowerInst = new THREE.InstancedMesh(lowerRafterGeo, mats.rafterWood, rCount);
    const upperInst = new THREE.InstancedMesh(upperRafterGeo, mats.rafterWood, rCount);
    const rafterTipInst = new THREE.InstancedMesh(capTipGeo, mats.goldRidge, rCount);

    const rLow = radius + overhang * 0.42;
    const rHigh = radius + overhang * 0.52;
    const rTip = radius + overhang * 0.99;

    for (let i = 0; i < rCount; i++) {
      const theta = (i / rCount) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      const rotY = Math.atan2(cos, sin);

      dummy.position.set(cos * rLow, yBase + tierH * 0.90, sin * rLow);
      dummy.rotation.set(0.06, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lowerInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cos * rHigh, yBase + tierH * 1.04, sin * rHigh);
      dummy.rotation.set(-0.08, rotY, 0);
      dummy.updateMatrix();
      upperInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cos * rTip, yBase + tierH * 1.09, sin * rTip);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      rafterTipInst.setMatrixAt(i, dummy.matrix);
    }

    for (const inst of [lowerInst, upperInst, rafterTipInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      parent.add(inst);
    }
  }
}

/**
 * Builds a sculpted LatheGeometry Ming/Qing Gilded Bronze Flame Finial (天坛鎏金宝顶)
 * with cobalt-blue glazed lotus base, double lotus collar, ribbed waist, pearl orb, and flame spire.
 */
export function buildGildedTempleFinial(THREE, mats, { scale = 1.0 } = {}) {
  const g = new THREE.Group();
  g.name = 'gilded_temple_finial';

  // Cobalt-blue glazed tiered lotus roof-cap collar (琉璃宝顶座)
  const basePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(2.22, 0.0),
    new THREE.Vector2(1.96, 0.34),
    new THREE.Vector2(1.52, 0.58),
    new THREE.Vector2(1.62, 0.78),
    new THREE.Vector2(1.32, 0.92),
    new THREE.Vector2(0.0, 0.92),
  ];
  const baseGeo = new THREE.LatheGeometry(basePts, 28);
  const baseMesh = new THREE.Mesh(baseGeo, mats.blueRidge);
  baseMesh.castShadow = true;
  g.add(baseMesh);

  // Sculpted gilded bronze lotus-urn, pearl orb, flame collar & jewel spire (鎏金莲座宝珠火顶)
  const goldPts = [
    new THREE.Vector2(0.0, 0.88),
    new THREE.Vector2(1.36, 0.92),
    new THREE.Vector2(1.56, 1.24), // lower inverted lotus petals
    new THREE.Vector2(1.12, 1.56), // Sumeru waist
    new THREE.Vector2(1.42, 1.88), // upper upright lotus petals
    new THREE.Vector2(0.92, 2.16), // pearl neck
    new THREE.Vector2(1.16, 2.66), // lower belly of pearl orb
    new THREE.Vector2(1.18, 3.06), // equator of pearl orb
    new THREE.Vector2(0.92, 3.52), // crown of pearl orb
    new THREE.Vector2(0.56, 3.74), // collar ring
    new THREE.Vector2(0.76, 3.96), // scalloped flame flange
    new THREE.Vector2(0.38, 4.30), // flame body base
    new THREE.Vector2(0.24, 4.92), // slender taper
    new THREE.Vector2(0.02, 5.75), // jewel tip
  ];
  const goldGeo = new THREE.LatheGeometry(goldPts, 28);
  const goldMesh = new THREE.Mesh(goldGeo, mats.gildedBronze);
  goldMesh.castShadow = true;
  g.add(goldMesh);

  // Equator raised gilded band ring
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.075, 8, 28), mats.goldRidge);
  band.rotation.x = Math.PI * 0.5;
  band.position.y = 2.86;
  g.add(band);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Helper: Builds a cardinal stepped white marble stairway radiating outward from a circular altar
 * with instanced treads, sculpted cloud-capped balustrade posts, and optional Dragon-Phoenix relief ramp.
 */
function buildRadialStairway(THREE, mats, {
  width = 8.4,
  height = 6.0,
  length = 12.0,
  hasDragonRamp = true,
} = {}) {
  const group = new THREE.Group();
  const slopeAngle = Math.atan2(height, length);
  const hyp = Math.hypot(height, length);

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(length, 0);
  shape.lineTo(0, Math.max(0.2, height - 0.16));
  shape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: width - 0.2, bevelEnabled: false });
  wedgeGeo.translate(0, 0, -(width - 0.2) * 0.5);
  wedgeGeo.rotateY(-Math.PI * 0.5);
  const wedge = new THREE.Mesh(wedgeGeo, mats.whiteMarble);
  wedge.castShadow = true;
  wedge.receiveShadow = true;
  group.add(wedge);

  // Instanced Stepped Marble Treads (石阶踏步)
  const numSteps = Math.max(9, Math.round(height * 3.6));
  const stepRise = height / numSteps;
  const stepRun = length / numSteps;
  const dummy = new THREE.Object3D();
  const rampW = hasDragonRamp ? Math.min(width * 0.36, 3.5) : 0;

  if (hasDragonRamp) {
    const flankW = Math.max(1.0, (width - rampW - 1.1) * 0.5);
    const treadGeo = new THREE.BoxGeometry(flankW, stepRise * 1.16, stepRun * 1.16);
    const treadInst = new THREE.InstancedMesh(treadGeo, mats.whiteMarble, numSteps * 2);
    treadInst.receiveShadow = true;
    treadInst.castShadow = true;
    let idx = 0;
    for (let s = 0; s < numSteps; s++) {
      const sy = (s + 0.5) * stepRise;
      const sz = length - (s + 0.5) * stepRun;
      for (const dir of [-1, 1]) {
        dummy.position.set(dir * (rampW * 0.5 + 0.36 + flankW * 0.5), sy, sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        treadInst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    treadInst.instanceMatrix.needsUpdate = true;
    treadInst.computeBoundingSphere();
    group.add(treadInst);
  } else {
    const treadGeo = new THREE.BoxGeometry(width - 0.85, stepRise * 1.16, stepRun * 1.16);
    const treadInst = new THREE.InstancedMesh(treadGeo, mats.whiteMarble, numSteps);
    treadInst.receiveShadow = true;
    treadInst.castShadow = true;
    for (let s = 0; s < numSteps; s++) {
      dummy.position.set(0, (s + 0.5) * stepRise, length - (s + 0.5) * stepRun);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      treadInst.setMatrixAt(s, dummy.matrix);
    }
    treadInst.instanceMatrix.needsUpdate = true;
    treadInst.computeBoundingSphere();
    group.add(treadInst);
  }

  // Flanking sloped marble rails + mid-tier & end carved cloud-capped posts
  const addRail = (xPos, thick = 0.44, railH = 0.98) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(thick, railH, hyp + 0.16), mats.marbleRelief);
    wall.position.set(xPos, height * 0.5 + railH * 0.44, length * 0.5);
    wall.rotation.x = slopeAngle;
    wall.castShadow = true;
    group.add(wall);

    const handrail = new THREE.Mesh(new THREE.BoxGeometry(thick + 0.12, 0.16, hyp + 0.2), mats.whiteMarble);
    handrail.position.set(xPos, height * 0.5 + railH * 0.95, length * 0.5);
    handrail.rotation.x = slopeAngle;
    group.add(handrail);

    const postStops = length > 10 ? [0.02, 0.36, 0.68, 0.98] : [0.03, 0.97];
    for (const frac of postStops) {
      const pz = length * frac;
      const py = height * (1 - frac) + 0.62;
      const post = new THREE.Mesh(new THREE.BoxGeometry(thick + 0.14, 1.34, thick + 0.14), mats.whiteMarble);
      post.position.set(xPos, py, pz);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.16, 8), mats.marbleRelief);
      collar.position.set(xPos, py + 0.72, pz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 0.36, 8), mats.marbleRelief);
      cap.position.set(xPos, py + 0.96, pz);
      group.add(post, collar, cap);
    }
  };

  addRail(-(width * 0.5 - 0.22), 0.46, 1.0);
  addRail(width * 0.5 - 0.22, 0.46, 1.0);

  if (hasDragonRamp) {
    const rampBody = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.34, hyp + 0.16), mats.whiteMarble);
    rampBody.position.set(0, height * 0.5 + 0.16, length * 0.5);
    rampBody.rotation.x = slopeAngle;
    group.add(rampBody);

    const relief = new THREE.Mesh(
      new THREE.PlaneGeometry(rampW - 0.12, hyp + 0.06),
      mats.dragonRampRelief || mats.marbleRelief
    );
    relief.position.set(0, height * 0.5 + 0.35, length * 0.5);
    relief.rotation.x = -Math.PI * 0.5 + slopeAngle;
    relief.receiveShadow = true;
    group.add(relief);

    addRail(-(rampW * 0.5 + 0.18), 0.30, 0.82);
    addRail(rampW * 0.5 + 0.18, 0.30, 0.82);
  }

  return group;
}

/**
 * Builds a 1-to-3 Tier Circular White Marble Sumeru Altar (圆形汉白玉须弥座坛台)
 * with concentric radial stone decks, 3-part sculpted balustrade finials (望柱身+莲颈+雕龙柱头),
 * 2-part curved Dragon Water Spouts (螭首曲颈与昂首龙头), and cardinal stepped stairways.
 */
export function buildCircularMarbleAltar(THREE, mats, {
  name = 'circular_marble_altar',
  tierRadii = [44, 38, 32],
  tierHeights = [2.0, 2.0, 2.0],
  stairWidth = 9.0,
  hasFourStairs = true,
  hasSouthOnlyStair = false,
  hasDragonRamps = true,
  includeDragonSpouts = true,
  hasHeavenHeartStone = false,
} = {}) {
  const root = new THREE.Group();
  root.name = name;
  const tierGroups = [];

  const totalHeight = tierHeights.reduce((a, b) => a + b, 0);
  let accumY = 0;
  const dummy = new THREE.Object3D();

  for (let t = 0; t < tierRadii.length; t++) {
    const tg = new THREE.Group();
    tg.name = `${name}_tier_${t + 1}`;
    const R = tierRadii[t];
    const H = tierHeights[t];
    const topY = accumY + H;

    // 4-step circular Sumeru molding (圭角、束腰、仰莲、压面石)
    const footH = Math.min(0.42, H * 0.20);
    const capH = Math.min(0.42, H * 0.20);
    const waistH = Math.max(0.35, H - footH - capH);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.45, R + 0.58, footH, 64), mats.marbleRelief);
    foot.position.y = accumY + footH * 0.5;
    foot.receiveShadow = true;

    const waist = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.14, R - 0.14, waistH, 64), mats.whiteMarble);
    waist.position.y = accumY + footH + waistH * 0.5;
    waist.castShadow = true;
    waist.receiveShadow = true;

    const lotusBand = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.34, R + 0.10, capH * 0.48, 64), mats.marbleRelief);
    lotusBand.position.y = topY - capH * 0.72;

    const coping = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.55, R + 0.32, capH * 0.52, 64), mats.whiteMarble);
    coping.position.y = topY - capH * 0.26;
    coping.castShadow = true;
    coping.receiveShadow = true;

    tg.add(foot, waist, lotusBand, coping);

    // Concentric radial stone deck paving on every tier!
    const isHuanqiuTop = hasHeavenHeartStone && t === tierRadii.length - 1;
    const deckMat = isHuanqiuTop ? mats.heavenHeartFloor : (mats.qiguAltarDeck || mats.imperialWalkway);
    const deckDisc = new THREE.Mesh(new THREE.CircleGeometry(R - 0.32, 64), deckMat);
    deckDisc.rotation.x = -Math.PI * 0.5;
    deckDisc.position.y = topY + 0.035;
    deckDisc.receiveShadow = true;
    tg.add(deckDisc);

    if (isHuanqiuTop) {
      // Raised central Heavenly Heart Stone (天心石 / 太极石) with carved outer ring groove
      const heartStone = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.26, 0.09, 28),
        mats.marbleRelief
      );
      heartStone.position.y = topY + 0.07;
      const heartRing = new THREE.Mesh(new THREE.TorusGeometry(1.30, 0.035, 6, 32), mats.stoneBase);
      heartRing.rotation.x = Math.PI * 0.5;
      heartRing.position.y = topY + 0.05;
      tg.add(heartStone, heartRing);
    }

    // Angular gaps for cardinal stairways
    const stairAngles = hasFourStairs
      ? [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]
      : hasSouthOnlyStair
      ? [Math.PI * 0.5]
      : [];
    const halfGapRad = Math.asin(Math.min(0.45, (stairWidth * 0.55) / R));

    const isInsideGap = (ang) => {
      for (const sa of stairAngles) {
        let diff = Math.abs(ang - sa);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < halfGapRad) return true;
      }
      return false;
    };

    // Instanced 3-Part Sculpted Balustrade Posts (望柱身 + 莲花颈环 + 雕龙柱头) & 2-Part Curved Dragon Spouts (螭首)
    const totalPosts = Math.max(24, Math.round((2 * Math.PI * R) / 2.85));
    const railR = R - 0.22;
    const railH = 0.98;
    const validAngles = [];
    for (let i = 0; i < totalPosts; i++) {
      const ang = (i / totalPosts) * Math.PI * 2;
      if (!isInsideGap(ang)) validAngles.push(ang);
    }

    const postGeo = new THREE.BoxGeometry(0.30, railH + 0.26, 0.30);
    const neckGeo = new THREE.CylinderGeometry(0.22, 0.18, 0.16, 8);
    const capGeo = new THREE.CylinderGeometry(0.09, 0.20, 0.36, 8);
    const postInst = new THREE.InstancedMesh(postGeo, mats.whiteMarble, validAngles.length);
    const neckInst = new THREE.InstancedMesh(neckGeo, mats.marbleRelief, validAngles.length);
    const capInst = new THREE.InstancedMesh(capGeo, mats.marbleRelief, validAngles.length);

    let spoutNeckInst = null;
    let spoutHeadInst = null;
    if (includeDragonSpouts) {
      const spoutNeckGeo = new THREE.BoxGeometry(0.24, 0.22, 0.88);
      const spoutHeadGeo = new THREE.BoxGeometry(0.32, 0.30, 0.34);
      spoutNeckInst = new THREE.InstancedMesh(spoutNeckGeo, mats.marbleRelief, validAngles.length);
      spoutHeadInst = new THREE.InstancedMesh(spoutHeadGeo, mats.whiteMarble, validAngles.length);
    }

    // Balustrade panel chords (华板 + 底枋 + 寻杖扶手)
    const chordLen = (2 * Math.PI * railR) / totalPosts;
    const panelSegments = [];
    for (let i = 0; i < totalPosts; i++) {
      const a0 = (i / totalPosts) * Math.PI * 2;
      const a1 = ((i + 1) / totalPosts) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      if (!isInsideGap(a0) && !isInsideGap(a1) && !isInsideGap(am)) {
        panelSegments.push(am);
      }
    }
    const baseRailGeo = new THREE.BoxGeometry(chordLen + 0.08, 0.16, 0.28);
    const panelGeo = new THREE.BoxGeometry(chordLen + 0.04, railH * 0.54, 0.16);
    const handrailGeo = new THREE.BoxGeometry(chordLen + 0.10, 0.16, 0.28);
    const baseRailInst = new THREE.InstancedMesh(baseRailGeo, mats.marbleRelief, panelSegments.length);
    const panelInst = new THREE.InstancedMesh(panelGeo, mats.whiteMarble, panelSegments.length);
    const handrailInst = new THREE.InstancedMesh(handrailGeo, mats.marbleRelief, panelSegments.length);

    validAngles.forEach((ang, idx) => {
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const rotY = Math.atan2(cos, sin);

      dummy.position.set(cos * railR, topY + (railH + 0.26) * 0.5, sin * railR);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(cos * railR, topY + railH + 0.32, sin * railR);
      dummy.updateMatrix();
      neckInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(cos * railR, topY + railH + 0.56, sin * railR);
      dummy.updateMatrix();
      capInst.setMatrixAt(idx, dummy.matrix);

      if (spoutNeckInst && spoutHeadInst) {
        dummy.position.set(cos * (R + 0.62), topY - 0.18, sin * (R + 0.62));
        dummy.rotation.set(0.08, rotY, 0);
        dummy.updateMatrix();
        spoutNeckInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(cos * (R + 1.12), topY - 0.14, sin * (R + 1.12));
        dummy.rotation.set(-0.22, rotY, 0);
        dummy.updateMatrix();
        spoutHeadInst.setMatrixAt(idx, dummy.matrix);
      }
    });

    panelSegments.forEach((ang, idx) => {
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const rotY = Math.atan2(cos, sin);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.set(cos * railR, topY + 0.08, sin * railR);
      dummy.updateMatrix();
      baseRailInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(cos * railR, topY + 0.44, sin * railR);
      dummy.updateMatrix();
      panelInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(cos * railR, topY + railH * 0.82, sin * railR);
      dummy.updateMatrix();
      handrailInst.setMatrixAt(idx, dummy.matrix);
    });

    for (const inst of [postInst, neckInst, capInst, baseRailInst, panelInst, handrailInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      tg.add(inst);
    }
    if (spoutNeckInst && spoutHeadInst) {
      spoutNeckInst.instanceMatrix.needsUpdate = true;
      spoutHeadInst.instanceMatrix.needsUpdate = true;
      spoutNeckInst.computeBoundingSphere();
      spoutHeadInst.computeBoundingSphere();
      tg.add(spoutNeckInst, spoutHeadInst);
    }

    tg.userData.restY = 0;
    root.add(tg);
    tierGroups.push(tg);
    accumY = topY;
  }

  // Cardinal Stairways (四向踏步与丹陛石雕)
  const outerR = tierRadii[0];
  const innerR = tierRadii[tierRadii.length - 1];
  const stairLen = Math.max(8.5, outerR - innerR + 7.5);
  const dirs = hasFourStairs
    ? [
        { rotY: 0, dragon: hasDragonRamps }, // South (+Z)
        { rotY: Math.PI, dragon: hasDragonRamps }, // North (-Z)
        { rotY: Math.PI * 0.5, dragon: false }, // East (+X)
        { rotY: -Math.PI * 0.5, dragon: false }, // West (-X)
      ]
    : hasSouthOnlyStair
    ? [{ rotY: 0, dragon: hasDragonRamps }]
    : [];

  for (const d of dirs) {
    const st = buildRadialStairway(THREE, mats, {
      width: d.dragon ? stairWidth : stairWidth * 0.82,
      height: totalHeight,
      length: stairLen,
      hasDragonRamp: d.dragon,
    });
    st.rotation.y = d.rotY;
    const radStart = innerR - 0.4;
    st.position.set(Math.sin(d.rotY) * radStart, 0, Math.cos(d.rotY) * radStart);
    root.add(st);
  }

  root.userData = { tierGroups, totalHeight };
  return root;
}

/**
 * Helper: Builds a sculpted spiraling golden dragon relief coil wrapping a Dragon-Well Pillar.
 */
function createSpiralDragonCoilGeometry(THREE, { radius = 0.66, height = 14.5, turns = 3.2 } = {}) {
  const pts = [];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 2 * turns;
    const r = radius + Math.sin(t * Math.PI * 6) * 0.03;
    pts.push(new THREE.Vector3(Math.cos(ang) * r, t * height, Math.sin(ang) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 48, 0.11, 6, false);
}

/**
 * Builds the Hero Centerpiece: HALL OF PRAYER FOR GOOD HARVESTS (北京天坛 · 祈年殿)
 * Grounded at y = 0 (sits atop the 6.0m Three-Tier Qigu Marble Altar).
 *
 * Exposes 5 construction kinematic sub-groups (`root.userData`):
 *   - `plinthGroup`          — Circular carved marble sub-plinth, radial floor & threshold
 *   - `innerPillarsGroup`    — 4 Spiraling Dragon-Well Pillars (四季), 12 Golden Pillars (十二月),
 *                              12 Eave Pillars (十二时辰), 24 Radial Timber Ceiling Beams,
 *                              3D Stepped Coffered Dragon Caisson Ceiling & Imperial Heaven-Tablet Shrine
 *   - `lowerEaveGroup`       — Crimson lattice enclosure, ajar doors, 4-part dougong & 1st Ribbed Cobalt Roof
 *   - `middleEaveGroup`      — 2nd recessed Clerestory Lattice Window Drum, 12 columns, 4-part dougong & 2nd Ribbed Roof
 *   - `upperEaveGroup`       — 3rd recessed Clerestory Drum, 「祈年殿」Plaque, 3rd Ribbed Conical Roof & Sculpted Finial
 */
export function buildHallOfPrayerForGoodHarvests(THREE, mats) {
  const root = new THREE.Group();
  root.name = 'hall_of_prayer_for_good_harvests_qiniandian';

  const plinthGroup = new THREE.Group();
  const innerPillarsGroup = new THREE.Group();
  const lowerEaveGroup = new THREE.Group();
  const middleEaveGroup = new THREE.Group();
  const upperEaveGroup = new THREE.Group();
  root.add(plinthGroup, innerPillarsGroup, lowerEaveGroup, middleEaveGroup, upperEaveGroup);

  const plinthH = 1.25;

  // 1. CIRCULAR CARVED SUB-PLINTH, STEPPED THRESHOLD & RADIAL FLOOR
  const subPlinthFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(17.2, 17.6, 0.35, 56),
    mats.marbleRelief
  );
  subPlinthFoot.position.y = 0.175;
  const subPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(16.75, 17.0, plinthH - 0.35, 56),
    mats.whiteMarble
  );
  subPlinth.position.y = 0.35 + (plinthH - 0.35) * 0.5;
  subPlinth.castShadow = true;
  subPlinth.receiveShadow = true;
  plinthGroup.add(subPlinthFoot, subPlinth);

  const subFloor = new THREE.Mesh(
    new THREE.CircleGeometry(16.65, 56),
    mats.qiguAltarDeck || mats.imperialWalkway
  );
  subFloor.rotation.x = -Math.PI * 0.5;
  subFloor.position.y = plinthH + 0.03;
  subFloor.receiveShadow = true;
  plinthGroup.add(subFloor);

  // Carved marble entrance threshold steps on South (+Z) leading into the sanctuary
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(5.6 - s * 0.25, 0.34, 0.55),
      mats.marbleRelief
    );
    step.position.set(0, 0.17 + s * 0.34, 17.75 - s * 0.45);
    plinthGroup.add(step);
  }

  // 2. COSMOLOGICAL 28-PILLAR TIMBER STRUCTURE (四根龙井柱 + 十二金柱 + 十二檐柱 = 二十八宿)
  const dummy = new THREE.Object3D();

  // 2A. 4 Inner Gilded Dragon-Well Pillars (龙井柱 — Four Seasons, H = 19.4m) with Spiraling Dragon Relief Coils!
  const dragonPillarH = 19.4;
  const dragonPillarR = 5.4;
  const dragonGeo = new THREE.CylinderGeometry(0.56, 0.64, dragonPillarH, 18);
  const dragonCoilGeo = createSpiralDragonCoilGeometry(THREE, { radius: 0.66, height: 15.2, turns: 3.4 });
  const dragonBaseLowGeo = new THREE.CylinderGeometry(1.06, 1.18, 0.28, 16);
  const dragonBaseHighGeo = new THREE.CylinderGeometry(0.76, 0.96, 0.32, 16);
  const dragonCollarGeo = new THREE.TorusGeometry(0.66, 0.12, 8, 18);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const px = Math.cos(a) * dragonPillarR;
    const pz = Math.sin(a) * dragonPillarR;

    const col = new THREE.Mesh(dragonGeo, mats.gildedColumn);
    col.position.set(px, plinthH + dragonPillarH * 0.5, pz);
    col.castShadow = true;

    const coil = new THREE.Mesh(dragonCoilGeo, mats.gildedBronze);
    coil.position.set(px, plinthH + 1.6, pz);
    coil.rotation.y = a;

    const base1 = new THREE.Mesh(dragonBaseLowGeo, mats.whiteMarble);
    base1.position.set(px, plinthH + 0.14, pz);
    const base2 = new THREE.Mesh(dragonBaseHighGeo, mats.marbleRelief);
    base2.position.set(px, plinthH + 0.42, pz);

    const collar = new THREE.Mesh(dragonCollarGeo, mats.gildedBronze);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(px, plinthH + dragonPillarH - 1.1, pz);

    innerPillarsGroup.add(col, coil, base1, base2, collar);
  }

  // 3D Recessed Stepped Coffered Dragon Caisson Ceiling (立体叠涩鎏金团龙藻井 + 24 根辐射天花椽)
  const caissonY = plinthH + dragonPillarH - 0.5;
  const ringRadii = [dragonPillarR + 0.1, dragonPillarR * 0.78, dragonPillarR * 0.52];
  ringRadii.forEach((rr, idx) => {
    const stepRing = new THREE.Mesh(
      new THREE.TorusGeometry(rr, 0.34 - idx * 0.06, 8, idx === 0 ? 32 : 8),
      idx % 2 === 0 ? mats.gildedBronze : mats.dougongBlueGreen
    );
    stepRing.rotation.x = Math.PI * 0.5;
    stepRing.position.y = caissonY + idx * 0.32;
    innerPillarsGroup.add(stepRing);
  });

  const caisson = new THREE.Mesh(
    new THREE.CircleGeometry(dragonPillarR + 0.15, 36),
    mats.caissonCeiling
  );
  caisson.rotation.x = Math.PI * 0.5;
  caisson.position.y = caissonY + 0.65;
  innerPillarsGroup.add(caisson);

  // Suspended golden Xuanyuan mirror pearl (轩辕镜宝珠) at the center of the caisson
  const mirrorPearl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), mats.gildedBronze);
  mirrorPearl.position.set(0, caissonY + 0.25, 0);
  innerPillarsGroup.add(mirrorPearl);

  // 24 Radial Gilded Intersecting Ceiling Beams (象征二十四节气) connecting middle 12-pillar ring to inner 4-pillar ring
  const beamGeo = new THREE.BoxGeometry(0.24, 0.38, 5.4);
  const beamInst = new THREE.InstancedMesh(beamGeo, mats.gildedBronze, 24);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const midR = 7.9;
    dummy.position.set(Math.cos(a) * midR, plinthH + 13.4, Math.sin(a) * midR);
    dummy.rotation.set(0, Math.atan2(Math.cos(a), Math.sin(a)), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    beamInst.setMatrixAt(i, dummy.matrix);
  }
  beamInst.instanceMatrix.needsUpdate = true;
  beamInst.computeBoundingSphere();
  innerPillarsGroup.add(beamInst);

  // 2B. 12 Middle Golden Pillars (十二根金柱 — Twelve Months, R = 10.6m, H = 13.8m) + 2-Tier Bases
  const midPillarH = 13.8;
  const midPillarR = 10.6;
  const midGeo = new THREE.CylinderGeometry(0.42, 0.48, midPillarH, 14);
  const midBaseGeo = new THREE.CylinderGeometry(0.62, 0.78, 0.38, 12);
  const midInst = new THREE.InstancedMesh(midGeo, mats.lacquerColumn, 12);
  const midBaseInst = new THREE.InstancedMesh(midBaseGeo, mats.whiteMarble, 12);
  midInst.castShadow = true;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const mx = Math.cos(a) * midPillarR;
    const mz = Math.sin(a) * midPillarR;
    dummy.position.set(mx, plinthH + midPillarH * 0.5, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    midInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(mx, plinthH + 0.19, mz);
    dummy.updateMatrix();
    midBaseInst.setMatrixAt(i, dummy.matrix);
  }
  midInst.instanceMatrix.needsUpdate = true;
  midBaseInst.instanceMatrix.needsUpdate = true;
  midInst.computeBoundingSphere();
  midBaseInst.computeBoundingSphere();
  innerPillarsGroup.add(midInst, midBaseInst);

  const midBeamRing = new THREE.Mesh(
    new THREE.TorusGeometry(midPillarR, 0.44, 8, 40),
    mats.hexiFrieze
  );
  midBeamRing.rotation.x = Math.PI * 0.5;
  midBeamRing.position.y = plinthH + midPillarH - 0.4;
  innerPillarsGroup.add(midBeamRing);

  // 2C. 12 Outer Eave Pillars (十二根檐柱 — Twelve Traditional Hours, R = 15.1m, H = 8.4m) + 2-Tier Bases & Corner Struts (雀替)
  const outerPillarH = 8.4;
  const outerPillarR = 15.1;
  const outerGeo = new THREE.CylinderGeometry(0.36, 0.42, outerPillarH, 14);
  const outerBaseLowGeo = new THREE.CylinderGeometry(0.62, 0.74, 0.22, 12);
  const outerBaseHighGeo = new THREE.CylinderGeometry(0.46, 0.58, 0.22, 12);
  const quetiGeo = new THREE.BoxGeometry(1.45, 0.42, 0.24);

  const outerInst = new THREE.InstancedMesh(outerGeo, mats.lacquerColumn, 12);
  const outerBase1Inst = new THREE.InstancedMesh(outerBaseLowGeo, mats.whiteMarble, 12);
  const outerBase2Inst = new THREE.InstancedMesh(outerBaseHighGeo, mats.marbleRelief, 12);
  const quetiInst = new THREE.InstancedMesh(quetiGeo, mats.gildedBronze, 12);
  outerInst.castShadow = true;

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const x = Math.cos(a) * outerPillarR;
    const z = Math.sin(a) * outerPillarR;
    const rotY = Math.atan2(Math.cos(a), Math.sin(a));

    dummy.position.set(x, plinthH + outerPillarH * 0.5, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    outerInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, plinthH + 0.11, z);
    dummy.updateMatrix();
    outerBase1Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, plinthH + 0.32, z);
    dummy.updateMatrix();
    outerBase2Inst.setMatrixAt(i, dummy.matrix);

    // Sculpted gilded wooden spandrel bracket (雀替) beneath architrave
    dummy.position.set(x, plinthH + outerPillarH - 1.38, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    quetiInst.setMatrixAt(i, dummy.matrix);
  }
  for (const inst of [outerInst, outerBase1Inst, outerBase2Inst, quetiInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    innerPillarsGroup.add(inst);
  }

  // 2D. Ornate Central Imperial Heaven-Tablet Sanctuary (皇天上帝神位宝座、五扇鎏金屏风与神龛亭)
  const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.6, 0.48, 28), mats.whiteMarble);
  dais1.position.y = plinthH + 0.24;
  const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.85, 0.44, 28), mats.marbleRelief);
  dais2.position.y = plinthH + 0.70;
  const dais3 = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.38, 28), mats.gildedBronze);
  dais3.position.y = plinthH + 1.11;
  innerPillarsGroup.add(dais1, dais2, dais3);

  // Miniature golden perimeter balustrade posts around the imperial sanctuary dais
  const miniPostGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.62, 6);
  const miniPostInst = new THREE.InstancedMesh(miniPostGeo, mats.gildedBronze, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI * 0.22;
    // Leave south access open
    if (Math.sin(a) > 0.75) {
      dummy.scale.set(0, 0, 0);
    } else {
      dummy.scale.set(1, 1, 1);
    }
    dummy.position.set(Math.cos(a) * 3.45, plinthH + 1.22, Math.sin(a) * 3.45);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    miniPostInst.setMatrixAt(i, dummy.matrix);
  }
  miniPostInst.instanceMatrix.needsUpdate = true;
  miniPostInst.computeBoundingSphere();
  innerPillarsGroup.add(miniPostInst);

  // 5-panel angled gilded imperial dragon folding screen (五扇鎏金龙纹屏风)
  const screenConfigs = [
    { x: 0, z: -1.65, w: 1.45, h: 3.8, ry: 0 },
    { x: -1.32, z: -1.42, w: 1.15, h: 3.45, ry: 0.34 },
    { x: 1.32, z: -1.42, w: 1.15, h: 3.45, ry: -0.34 },
    { x: -2.28, z: -0.82, w: 1.0, h: 3.05, ry: 0.68 },
    { x: 2.28, z: -0.82, w: 1.0, h: 3.05, ry: -0.68 },
  ];
  for (const sc of screenConfigs) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(sc.w, sc.h, 0.16), mats.gildedBronze);
    panel.position.set(sc.x, plinthH + 1.3 + sc.h * 0.5, sc.z);
    panel.rotation.y = sc.ry;
    innerPillarsGroup.add(panel);
  }

  // Miniature golden canopy shrine (皇天上帝神龛亭) + flanking miniature incense burners
  const shrineBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 1.15), mats.lacquerColumn);
  shrineBase.position.set(0, plinthH + 1.78, 0.05);
  const shrineBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.75, 0.88), mats.gildedBronze);
  shrineBody.position.set(0, plinthH + 3.05, 0.05);
  const shrineRoof = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.95, 4), mats.goldRidge);
  shrineRoof.rotation.y = Math.PI * 0.25;
  shrineRoof.position.set(0, plinthH + 4.35, 0.05);
  innerPillarsGroup.add(shrineBase, shrineBody, shrineRoof);

  for (const dir of [-1, 1]) {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.82, 10), mats.gildedBronze);
    burner.position.set(dir * 1.48, plinthH + 1.72, 1.35);
    innerPillarsGroup.add(burner);
  }

  // 3. LOWER ENCLOSURE WALL, OPEN SOUTHERN LATTICE DOORS, 4-PART DOUGONG & 1ST RIBBED COBALT ROOF
  const wallR = 14.3;
  const wallH = outerPillarH - 0.5;
  const openArc = 0.44;
  const wallGeo = new THREE.CylinderGeometry(
    wallR,
    wallR,
    wallH,
    48,
    1,
    true,
    openArc * 0.5,
    Math.PI * 2 - openArc
  );
  const wallMesh = new THREE.Mesh(wallGeo, mats.latticeDoor);
  wallMesh.position.y = plinthH + wallH * 0.5;
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  lowerEaveGroup.add(wallMesh);

  // Lower crimson brick dado skirt around outer wall
  const dadoGeo = new THREE.CylinderGeometry(
    wallR + 0.14,
    wallR + 0.18,
    wallH * 0.30,
    48,
    1,
    true,
    openArc * 0.5,
    Math.PI * 2 - openArc
  );
  const dadoMesh = new THREE.Mesh(dadoGeo, mats.vermilionWall);
  dadoMesh.position.y = plinthH + wallH * 0.15;
  lowerEaveGroup.add(dadoMesh);

  // Carved vermilion & gold doorway frame + pair of ajar crimson diamond-lattice doors
  for (const dir of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH, 0.36), mats.lacquerColumn);
    jamb.position.set(dir * 3.12, plinthH + wallH * 0.5, wallR - 0.35);
    const ajar = new THREE.Mesh(new THREE.BoxGeometry(2.55, wallH * 0.84, 0.18), mats.latticeDoor);
    ajar.position.set(dir * 3.05, plinthH + wallH * 0.43, wallR - 1.35);
    ajar.rotation.y = dir * 0.92;
    lowerEaveGroup.add(jamb, ajar);
  }

  // Lower Hexi Painted Architrave Drum (一层金龙和玺彩画额枋)
  const lowerFriezeY = plinthH + outerPillarH - 0.65;
  const lowerFrieze = new THREE.Mesh(
    new THREE.CylinderGeometry(15.35, 15.35, 1.55, 56),
    mats.hexiFrieze
  );
  lowerFrieze.position.y = lowerFriezeY;
  lowerEaveGroup.add(lowerFrieze);

  // Lower 4-Part Circular Dougong Ring & Double-Layer Radial Rafters
  const lowerDougongY = lowerFriezeY + 0.76;
  addCircularDougongAndRafters(THREE, lowerEaveGroup, {
    radius: 15.3,
    yBase: lowerDougongY,
    tierH: 1.28,
    overhang: 3.15,
    bracketCount: 36,
    mats,
    includeRafters: true,
  });

  // First Cobalt-Blue Swept Circular Roof Skirt (第一重霁蓝琉璃下檐) + 3D Glazed Tile Ribs & Drip Tiles
  const roof1Y = lowerDougongY + 1.24;
  const roof1H = 4.6;
  const roof1Params = {
    outerR: 18.85,
    innerR: 11.4,
    height: roof1H,
    sag: 0.24,
    eaveLift: 0.68,
    radialSegs: 56,
    ringSegs: 10,
    tileWrapU: 16,
    tileWrapV: 1.4,
  };
  const roof1 = new THREE.Mesh(createCircularSweptRoofGeometry(THREE, roof1Params), mats.blueCircularTile);
  roof1.position.y = roof1Y;
  roof1.castShadow = true;
  roof1.receiveShadow = true;
  lowerEaveGroup.add(roof1);

  addCircularRoofRibsAndEaveTiles(THREE, lowerEaveGroup, {
    ...roof1Params,
    yBase: roof1Y,
    ribCount: 48,
    ribRadius: 0.088,
    mats,
  });

  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(19.26, 0.14, 8, 60), mats.blueRidge);
  rim1.rotation.x = Math.PI * 0.5;
  rim1.position.y = roof1Y + 0.64;
  lowerEaveGroup.add(rim1);

  // 4. SECOND TIER CLERESTORY LATTICE WINDOWS, 12 COLUMNS, 4-PART DOUGONG & MIDDLE RIBBED ROOF (第二重中檐)
  const midDrumY = roof1Y + roof1H - 0.2;
  const midWindowH = 1.65;
  const midFriezeH = 1.25;
  const midDrumH = midWindowH + midFriezeH;

  // Recessed diamond-lattice clerestory window drum (二层明层菱花槛窗)
  const midWindowDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(10.85, 10.85, midWindowH, 48),
    mats.clerestoryLattice || mats.latticeDoor
  );
  midWindowDrum.position.y = midDrumY + midWindowH * 0.5;
  middleEaveGroup.add(midWindowDrum);

  // 12 instanced perimeter vermilion columns framing the 2nd-tier clerestory windows
  const midColGeo = new THREE.CylinderGeometry(0.24, 0.26, midWindowH + 0.2, 10);
  const midColInst = new THREE.InstancedMesh(midColGeo, mats.lacquerColumn, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    dummy.position.set(Math.cos(a) * 11.2, midDrumY + midWindowH * 0.5, Math.sin(a) * 11.2);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    midColInst.setMatrixAt(i, dummy.matrix);
  }
  midColInst.instanceMatrix.needsUpdate = true;
  midColInst.computeBoundingSphere();
  middleEaveGroup.add(midColInst);

  // 2nd-tier Hexi painted architrave band
  const midDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(11.35, 11.35, midFriezeH, 52),
    mats.hexiFrieze
  );
  midDrum.position.y = midDrumY + midWindowH + midFriezeH * 0.5;
  midDrum.castShadow = true;
  middleEaveGroup.add(midDrum);

  const midDougongY = midDrumY + midDrumH - 0.12;
  addCircularDougongAndRafters(THREE, middleEaveGroup, {
    radius: 11.38,
    yBase: midDougongY,
    tierH: 1.18,
    overhang: 2.85,
    bracketCount: 30,
    mats,
    includeRafters: true,
  });

  const roof2Y = midDougongY + 1.14;
  const roof2H = 4.4;
  const roof2Params = {
    outerR: 14.55,
    innerR: 8.1,
    height: roof2H,
    sag: 0.26,
    eaveLift: 0.64,
    radialSegs: 52,
    ringSegs: 10,
    tileWrapU: 14,
    tileWrapV: 1.35,
  };
  const roof2 = new THREE.Mesh(createCircularSweptRoofGeometry(THREE, roof2Params), mats.blueCircularTile);
  roof2.position.y = roof2Y;
  roof2.castShadow = true;
  roof2.receiveShadow = true;
  middleEaveGroup.add(roof2);

  addCircularRoofRibsAndEaveTiles(THREE, middleEaveGroup, {
    ...roof2Params,
    yBase: roof2Y,
    ribCount: 40,
    ribRadius: 0.082,
    mats,
  });

  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(14.96, 0.13, 8, 56), mats.blueRidge);
  rim2.rotation.x = Math.PI * 0.5;
  rim2.position.y = roof2Y + 0.60;
  middleEaveGroup.add(rim2);

  // 5. THIRD TIER CLERESTORY, 「祈年殿」PLAQUE, UPPER RIBBED CONICAL ROOF & SCULPTED FINIAL (第三重上檐攒尖顶)
  const topDrumY = roof2Y + roof2H - 0.2;
  const topWindowH = 1.55;
  const topFriezeH = 1.15;
  const topDrumH = topWindowH + topFriezeH;

  // Recessed diamond-lattice clerestory window drum (三层明层菱花槛窗)
  const topWindowDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(7.65, 7.65, topWindowH, 44),
    mats.clerestoryLattice || mats.latticeDoor
  );
  topWindowDrum.position.y = topDrumY + topWindowH * 0.5;
  upperEaveGroup.add(topWindowDrum);

  const topColGeo = new THREE.CylinderGeometry(0.20, 0.22, topWindowH + 0.18, 10);
  const topColInst = new THREE.InstancedMesh(topColGeo, mats.lacquerColumn, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    dummy.position.set(Math.cos(a) * 7.95, topDrumY + topWindowH * 0.5, Math.sin(a) * 7.95);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    topColInst.setMatrixAt(i, dummy.matrix);
  }
  topColInst.instanceMatrix.needsUpdate = true;
  topColInst.computeBoundingSphere();
  upperEaveGroup.add(topColInst);

  const topDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(8.08, 8.08, topFriezeH, 48),
    mats.hexiFrieze
  );
  topDrum.position.y = topDrumY + topWindowH + topFriezeH * 0.5;
  topDrum.castShadow = true;
  upperEaveGroup.add(topDrum);

  // Authentic Blue-Ground Gold-Calligraphy「祈年殿」Imperial Plaque facing South (+Z)
  if (mats.getPlaque) {
    const plaqueGroup = new THREE.Group();
    const pw = 2.45;
    const ph = 3.05;
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.42, ph + 0.42, 0.30), mats.gildedBronze);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mats.getPlaque('祈年殿'));
    face.position.z = 0.16;
    plaqueGroup.add(outerFrame, face);
    plaqueGroup.position.set(0, topDrumY + topDrumH * 0.56, 8.34);
    plaqueGroup.rotation.x = 0.16;
    upperEaveGroup.add(plaqueGroup);
  }

  const topDougongY = topDrumY + topDrumH - 0.12;
  addCircularDougongAndRafters(THREE, upperEaveGroup, {
    radius: 8.12,
    yBase: topDougongY,
    tierH: 1.08,
    overhang: 2.55,
    bracketCount: 24,
    mats,
    includeRafters: true,
  });

  const roof3Y = topDougongY + 1.04;
  const roof3H = 8.4;
  const roof3Params = {
    outerR: 11.15,
    innerR: 0.35,
    height: roof3H,
    sag: 0.30,
    eaveLift: 0.66,
    radialSegs: 52,
    ringSegs: 12,
    tileWrapU: 12,
    tileWrapV: 2.1,
  };
  const roof3 = new THREE.Mesh(createCircularSweptRoofGeometry(THREE, roof3Params), mats.blueCircularTile);
  roof3.position.y = roof3Y;
  roof3.castShadow = true;
  roof3.receiveShadow = true;
  upperEaveGroup.add(roof3);

  addCircularRoofRibsAndEaveTiles(THREE, upperEaveGroup, {
    ...roof3Params,
    yBase: roof3Y,
    ribCount: 36,
    ribRadius: 0.078,
    mats,
  });

  const rim3 = new THREE.Mesh(new THREE.TorusGeometry(11.56, 0.12, 8, 52), mats.blueRidge);
  rim3.rotation.x = Math.PI * 0.5;
  rim3.position.y = roof3Y + 0.62;
  upperEaveGroup.add(rim3);

  // Iconic Sculpted LatheGeometry Gilded Bronze Flame Finial (祈年殿鎏金宝顶)
  const finial = buildGildedTempleFinial(THREE, mats, { scale: 0.96 });
  finial.position.y = roof3Y + roof3H - 0.15;
  upperEaveGroup.add(finial);

  // Hanging hexagonal palace lanterns with golden caps & crimson tassels around the southern portico
  const lGeo = new THREE.CylinderGeometry(0.35, 0.27, 0.74, 6);
  const capGeo = new THREE.ConeGeometry(0.44, 0.25, 6);
  const tasselGeo = new THREE.CylinderGeometry(0.04, 0.08, 0.34, 6);
  for (const ang of [Math.PI * 0.36, Math.PI * 0.44, Math.PI * 0.56, Math.PI * 0.64]) {
    const lx = Math.cos(ang) * 15.8;
    const lz = Math.sin(ang) * 15.8;
    const ly = plinthH + outerPillarH - 1.48;
    const lamp = new THREE.Mesh(lGeo, mats.lanternPaper);
    lamp.position.set(lx, ly, lz);
    const cap = new THREE.Mesh(capGeo, mats.gildedBronze);
    cap.position.set(lx, ly + 0.46, lz);
    const tassel = new THREE.Mesh(tasselGeo, mats.lacquerColumn);
    tassel.position.set(lx, ly - 0.52, lz);
    lowerEaveGroup.add(lamp, cap, tassel);
  }

  plinthGroup.userData.restY = 0;
  innerPillarsGroup.userData.restY = 0;
  lowerEaveGroup.userData.restY = 0;
  middleEaveGroup.userData.restY = 0;
  upperEaveGroup.userData.restY = 0;

  root.userData = {
    plinthGroup,
    innerPillarsGroup,
    lowerEaveGroup,
    middleEaveGroup,
    upperEaveGroup,
  };
  return root;
}

/**
 * Generates a smooth swept double-sloped cobalt-blue glazed tile coping roof
 * wrapping an open circular wall (for the Circular Echo Wall / 回音壁).
 */
function createCircularWallCopingGeometry(THREE, {
  radius = 31.0,
  yBottom = 3.85,
  halfWidth = 0.85,
  ridgeHeight = 0.68,
  gapRad = 0.56,
  segs = 72,
} = {}) {
  const startTheta = gapRad * 0.5;
  const totalArc = Math.PI * 2 - gapRad;
  // Cross-section from outer eave -> outer slope -> top ridge -> inner slope -> inner eave
  const prof = [
    { dr: halfWidth, dy: 0.0 },
    { dr: halfWidth * 0.92, dy: 0.16 },
    { dr: 0.0, dy: ridgeHeight },
    { dr: -halfWidth * 0.92, dy: 0.16 },
    { dr: -halfWidth, dy: 0.0 },
  ];

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const theta = startTheta + u * totalArc;
    // Match THREE.CylinderGeometry convention: x = sin(theta)*R, z = cos(theta)*R (theta=0 is +Z South)
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);

    for (let p = 0; p < prof.length; p++) {
      const r = radius + prof[p].dr;
      positions.push(sin * r, yBottom + prof[p].dy, cos * r);
      uvs.push(u * 28, p / (prof.length - 1));
    }
  }

  const stride = prof.length;
  for (let i = 0; i < segs; i++) {
    for (let p = 0; p < stride - 1; p++) {
      const a = i * stride + p;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the IMPERIAL VAULT OF HEAVEN (皇穹宇) & CIRCULAR ECHO WALL (回音壁)
 * with open southern sanctuary doorway, interior golden Spirit-Tablet Shrine,
 * 3D ribbed cobalt conical roof, smooth swept Echo Wall glazed coping,
 * Three Echo Stones (三音石), Dialogue Stone (对话石), and triple-arch Southern Gate.
 */
export function buildImperialVaultOfHeaven(THREE, mats, buildRectHall) {
  const root = new THREE.Group();
  root.name = 'imperial_vault_of_heaven_huangqiongyu';

  // 1. Single-tier Circular White Marble Sumeru Terrace (皇穹宇汉白玉圆台)
  const terrace = buildCircularMarbleAltar(THREE, mats, {
    name: 'huangqiongyu_terrace',
    tierRadii: [13.2],
    tierHeights: [2.2],
    stairWidth: 6.4,
    hasFourStairs: false,
    hasSouthOnlyStair: true,
    hasDragonRamps: true,
    includeDragonSpouts: true,
    hasHeavenHeartStone: false,
  });
  root.add(terrace);

  const baseY = 2.2;
  const wallH = 6.8;
  const colR = 8.4;

  // 2. Circular Crimson Sanctuary with Open South Doorway + Interior Golden Heaven-Tablet Shrine
  const openArc = 0.46;
  const coreGeo = new THREE.CylinderGeometry(
    7.7,
    7.7,
    wallH,
    40,
    1,
    true,
    openArc * 0.5,
    Math.PI * 2 - openArc
  );
  const core = new THREE.Mesh(coreGeo, mats.latticeDoor);
  core.position.y = baseY + wallH * 0.5;
  core.castShadow = true;
  root.add(core);

  // Pair of ajar crimson doors on South (+Z)
  for (const dir of [-1, 1]) {
    const ajar = new THREE.Mesh(new THREE.BoxGeometry(1.65, wallH * 0.78, 0.14), mats.latticeDoor);
    ajar.position.set(dir * 1.72, baseY + wallH * 0.40, 7.15);
    ajar.rotation.y = dir * 0.90;
    root.add(ajar);
  }

  // Interior Golden Spirit-Tablet Shrine (皇天上帝神位石台与鎏金神龛)
  const shrineDais = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.72, 20), mats.whiteMarble);
  shrineDais.position.set(0, baseY + 0.36, -0.5);
  const shrineBox = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.5, 1.0), mats.gildedBronze);
  shrineBox.position.set(0, baseY + 1.95, -0.6);
  const shrineCap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.85, 4), mats.goldRidge);
  shrineCap.rotation.y = Math.PI * 0.25;
  shrineCap.position.set(0, baseY + 3.6, -0.6);
  root.add(shrineDais, shrineBox, shrineCap);

  // 8 Perimeter Vermilion Columns + 2-Tier Carved Marble Bases (八根金柱)
  const colGeo = new THREE.CylinderGeometry(0.32, 0.36, wallH, 14);
  const colBaseGeo = new THREE.CylinderGeometry(0.52, 0.64, 0.34, 12);
  const colInst = new THREE.InstancedMesh(colGeo, mats.lacquerColumn, 8);
  const colBaseInst = new THREE.InstancedMesh(colBaseGeo, mats.whiteMarble, 8);
  colInst.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * colR;
    const z = Math.sin(a) * colR;
    dummy.position.set(x, baseY + wallH * 0.5, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    colInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, baseY + 0.17, z);
    dummy.updateMatrix();
    colBaseInst.setMatrixAt(i, dummy.matrix);
  }
  colInst.instanceMatrix.needsUpdate = true;
  colBaseInst.instanceMatrix.needsUpdate = true;
  colInst.computeBoundingSphere();
  colBaseInst.computeBoundingSphere();
  root.add(colInst, colBaseInst);

  // Hexi Frieze + 4-Part Circular Dougong Ring & Double-Layer Radial Rafters
  const frieze = new THREE.Mesh(new THREE.CylinderGeometry(8.62, 8.62, 1.38, 44), mats.hexiFrieze);
  frieze.position.y = baseY + wallH - 0.55;
  root.add(frieze);

  addCircularDougongAndRafters(THREE, root, {
    radius: 8.58,
    yBase: baseY + wallH + 0.14,
    tierH: 1.08,
    overhang: 2.65,
    bracketCount: 24,
    mats,
    includeRafters: true,
  });

  // 「皇穹宇」Plaque facing South
  if (mats.getPlaque) {
    const pg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.65, 0.24), mats.gildedBronze);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 2.35), mats.getPlaque('皇穹宇'));
    face.position.z = 0.13;
    pg.add(frame, face);
    pg.position.set(0, baseY + wallH - 0.35, 8.9);
    pg.rotation.x = 0.15;
    root.add(pg);
  }

  // Swept Single-Eave Cobalt-Blue Conical Roof (单檐蓝琉璃攒尖顶) + 3D Glazed Ribs & Sculpted Gilded Finial
  const roofY = baseY + wallH + 1.12;
  const roofH = 7.6;
  const roofParams = {
    outerR: 11.45,
    innerR: 0.30,
    height: roofH,
    sag: 0.28,
    eaveLift: 0.66,
    radialSegs: 48,
    ringSegs: 11,
    tileWrapU: 12,
    tileWrapV: 1.9,
  };
  const roof = new THREE.Mesh(createCircularSweptRoofGeometry(THREE, roofParams), mats.blueCircularTile);
  roof.position.y = roofY;
  roof.castShadow = true;
  roof.receiveShadow = true;
  root.add(roof);

  addCircularRoofRibsAndEaveTiles(THREE, root, {
    ...roofParams,
    yBase: roofY,
    ribCount: 36,
    ribRadius: 0.078,
    mats,
  });

  const rim = new THREE.Mesh(new THREE.TorusGeometry(11.88, 0.12, 8, 48), mats.blueRidge);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = roofY + 0.62;
  root.add(rim);

  const vaultFinial = buildGildedTempleFinial(THREE, mats, { scale: 0.78 });
  vaultFinial.position.y = roofY + roofH - 0.14;
  root.add(vaultFinial);

  // 3. FAMOUS CIRCULAR ECHO WALL (回音壁, R = 31m, H = 3.9m, Stone Plinth + Smooth Swept Blue Coping Roof!)
  const echoR = 31.0;
  const echoH = 3.9;
  const gateGapRad = 0.56;

  // Grey stone foundation plinth base around outer & inner wall faces
  const plinthOutGeo = new THREE.CylinderGeometry(
    echoR + 0.64,
    echoR + 0.72,
    0.52,
    72,
    1,
    true,
    gateGapRad * 0.5,
    Math.PI * 2 - gateGapRad
  );
  const plinthInGeo = new THREE.CylinderGeometry(
    echoR - 0.64,
    echoR - 0.72,
    0.52,
    72,
    1,
    true,
    gateGapRad * 0.5,
    Math.PI * 2 - gateGapRad
  );
  const plinthOut = new THREE.Mesh(plinthOutGeo, mats.stoneBase);
  plinthOut.position.y = 0.26;
  const plinthInMat = mats.stoneBase.clone();
  plinthInMat.side = THREE.BackSide;
  const plinthIn = new THREE.Mesh(plinthInGeo, plinthInMat);
  plinthIn.position.y = 0.26;
  root.add(plinthOut, plinthIn);

  const wallOuterGeo = new THREE.CylinderGeometry(
    echoR + 0.45,
    echoR + 0.54,
    echoH - 0.5,
    72,
    1,
    true,
    gateGapRad * 0.5,
    Math.PI * 2 - gateGapRad
  );
  const wallInnerGeo = new THREE.CylinderGeometry(
    echoR - 0.45,
    echoR - 0.54,
    echoH - 0.5,
    72,
    1,
    true,
    gateGapRad * 0.5,
    Math.PI * 2 - gateGapRad
  );
  const echoOuter = new THREE.Mesh(wallOuterGeo, mats.vermilionWall);
  echoOuter.position.y = 0.5 + (echoH - 0.5) * 0.5;
  echoOuter.castShadow = true;
  echoOuter.receiveShadow = true;
  const echoInnerMat = mats.vermilionWall.clone();
  echoInnerMat.side = THREE.BackSide;
  const echoInner = new THREE.Mesh(wallInnerGeo, echoInnerMat);
  echoInner.position.y = 0.5 + (echoH - 0.5) * 0.5;
  root.add(echoOuter, echoInner);

  // Smooth continuous double-sloped cobalt-blue glazed roof coping atop the Echo Wall
  const smoothCopingGeo = createCircularWallCopingGeometry(THREE, {
    radius: echoR,
    yBottom: echoH,
    halfWidth: 0.92,
    ridgeHeight: 0.68,
    gapRad: gateGapRad,
    segs: 72,
  });
  const smoothCoping = new THREE.Mesh(smoothCopingGeo, mats.blueCircularTile);
  smoothCoping.castShadow = true;
  smoothCoping.receiveShadow = true;
  root.add(smoothCoping);

  // Crisp blue glazed ridge rail crowning the swept Echo Wall coping
  const ridgeArc = new THREE.Mesh(
    new THREE.TorusGeometry(echoR, 0.14, 8, 72, Math.PI * 2 - gateGapRad),
    mats.blueRidge
  );
  ridgeArc.rotation.x = Math.PI * 0.5;
  // Align torus gap with CylinderGeometry +Z south opening
  ridgeArc.rotation.z = Math.PI * 0.5 + gateGapRad * 0.5;
  ridgeArc.position.y = echoH + 0.68;
  root.add(ridgeArc);

  // 4. Three Echo Stones (三音石) & Dialogue Stone (对话石) inset along the central stoneway
  for (let i = 0; i < 3; i++) {
    const border = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.08, 1.65), mats.stoneBase);
    border.position.set(0, 0.05, 17.2 + i * 2.15);
    const stone = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 1.32), mats.marbleRelief);
    stone.position.set(0, 0.08, 17.2 + i * 2.15);
    root.add(border, stone);
  }
  // Dialogue Stone (对话石) slightly further south near the courtyard entrance
  const dialogueBorder = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.5), mats.stoneBase);
  dialogueBorder.position.set(0, 0.05, 24.4);
  const dialogueStone = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.2), mats.whiteMarble);
  dialogueStone.position.set(0, 0.08, 24.4);
  root.add(dialogueBorder, dialogueStone);

  // 5. Flanking East & West Annex Halls (皇穹宇东西配殿) & Triple-Arch Southern Gate (皇穹宇门)
  if (typeof buildRectHall === 'function') {
    for (const dir of [-1, 1]) {
      const annex = buildRectHall(THREE, mats, {
        name: `huangqiongyu_annex_${dir > 0 ? 'e' : 'w'}`,
        width: 17,
        depth: 8.5,
        wallHeight: 4.4,
        doubleEave: false,
        hipAndGable: true,
        baysX: 5,
        baysZ: 2,
        roofHeight: 3.4,
        roofMat: mats.blueTile,
        hasSubPlinth: true,
        plinthHeight: 0.75,
        beastCount: 5,
        detailedDougong: true,
      });
      annex.rotation.y = dir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      annex.position.set(dir * 20.5, 0, 5.5);
      root.add(annex);
    }

    // Southern 3-Bay Triple-Arch Ceremonial Gate (皇穹宇门) with 81-stud crimson doors
    const southGate = buildRectHall(THREE, mats, {
      name: 'huangqiongyu_south_gate',
      width: 17.5,
      depth: 7.8,
      wallHeight: 4.9,
      doubleEave: false,
      hipAndGable: true,
      baysX: 3,
      baysZ: 2,
      roofHeight: 3.7,
      roofMat: mats.blueTile,
      hasSubPlinth: true,
      plinthHeight: 0.65,
      plaqueText: '皇穹宇门',
      beastCount: 5,
      detailedDougong: true,
    });
    southGate.position.set(0, 0, echoR - 0.2);
    root.add(southGate);

    // 3 arched marble door frames + 81-stud crimson gates on South facade of Huangqiongyu Gate
    for (const gx of [-4.4, 0, 4.4]) {
      const archFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.85, 3.65, 0.35),
        mats.whiteMarble
      );
      archFrame.position.set(gx, 2.45, echoR + 3.25);
      const gateDoor = new THREE.Mesh(
        new THREE.BoxGeometry(2.35, 3.35, 0.42),
        mats.palaceGateDoor
      );
      gateDoor.position.set(gx, 2.32, echoR + 3.26);
      root.add(archFrame, gateDoor);
    }
  }

  return root;
}

/**
 * Builds an authentic sculpted 3-Bay, 4-Pier White Marble Lingxing Ceremonial Gateway (汉白玉三间六柱棂星门)
 * with octagonal shafts, carved drum pedestals, cloud-scroll spandrels (云牙雀替),
 * crouching mythical beasts (望天吼) atop every pillar, and 81-stud crimson lattice gates.
 */
export function buildLingxingGate(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'white_marble_lingxing_gate';

  const pillarX = [-6.2, -2.2, 2.2, 6.2];
  for (let i = 0; i < pillarX.length; i++) {
    const px = pillarX[i];
    const isInner = i === 1 || i === 2;
    const h = isInner ? 6.8 : 6.15;

    // Carved stone drum pedestal (夹杆抱鼓石座)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 1.85), mats.marbleRelief);
    plinth.position.set(px, 0.275, 0);
    const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.85, 10), mats.whiteMarble);
    drumBase.rotation.z = Math.PI * 0.5;
    drumBase.position.set(px, 0.72, 0);

    // Octagonal chamfered white marble shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, h, 8), mats.whiteMarble);
    shaft.position.set(px, 0.55 + h * 0.5, 0);
    shaft.castShadow = true;

    // Sculpted cloud-wing board (云板) + lotus cap + crouching celestial beast (望天吼)
    const cloud = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.42, 0.22), mats.marbleRelief);
    cloud.position.set(px, 0.55 + h - 0.55, 0);
    const lotusCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.26, 8), mats.marbleRelief);
    lotusCap.position.set(px, 0.55 + h + 0.13, 0);
    const beastBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.whiteMarble);
    beastBody.scale.set(0.85, 1.15, 1.25);
    beastBody.position.set(px, 0.55 + h + 0.50, 0);
    const beastHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mats.marbleRelief);
    beastHead.position.set(px, 0.55 + h + 0.78, 0.12);

    g.add(plinth, drumBase, shaft, cloud, lotusCap, beastBody, beastHead);
  }

  // Carved double marble lintels, cloud-scroll spandrel brackets (雀替) & 81-stud crimson gates
  const spans = [
    { x: -4.2, w: 3.8, y: 4.55 },
    { x: 0, w: 4.2, y: 5.25 },
    { x: 4.2, w: 3.8, y: 4.55 },
  ];
  for (const sp of spans) {
    const lintel1 = new THREE.Mesh(new THREE.BoxGeometry(sp.w, 0.42, 0.44), mats.whiteMarble);
    lintel1.position.set(sp.x, sp.y, 0);
    const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(sp.w, 0.36, 0.38), mats.marbleRelief);
    lintel2.position.set(sp.x, sp.y + 0.76, 0);
    // Decorative cloud-scroll medallions between the double lintels
    for (const dx of [-sp.w * 0.28, 0, sp.w * 0.28]) {
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 8), mats.marbleRelief);
      scroll.rotation.x = Math.PI * 0.5;
      scroll.position.set(sp.x + dx, sp.y + 0.38, 0);
      g.add(scroll);
    }
    const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(sp.w - 0.34, sp.y - 0.52, 0.18), mats.palaceGateDoor);
    gateDoor.position.set(sp.x, (sp.y - 0.52) * 0.5, 0);
    g.add(lintel1, lintel2, gateDoor);
  }

  return g;
}

/**
 * Builds the Green-Glazed Burnt-Offering Kiln Furnace (绿琉璃燔柴炉) with kiln brickwork,
 * recessed arched furnace mouth, flared green-glazed cornice, and 3 stepped staircases.
 */
export function buildBurntOfferingFurnace(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'burnt_offering_furnace_fanchailu';

  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.75, 0.85, 20), mats.whiteMarble);
  base.position.y = 0.425;
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.75, 3.35, 20),
    mats.greenKilnBrick || mats.greenTile
  );
  drum.position.y = 2.52;
  drum.castShadow = true;

  // Molded green-glazed cornice & crenelated upper lip
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(2.92, 2.58, 0.42, 20), mats.greenTile);
  cornice.position.y = 4.32;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.24, 8, 24), mats.greenTile);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 4.60;

  // Dark inner kiln cavity
  const interior = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.4, 16), mats.darkTimber);
  interior.position.y = 4.46;

  // Recessed arched furnace fire-mouth (炉门券洞) facing West (-X toward the altar)
  const mouthFrame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.85, 1.45), mats.greenTile);
  mouthFrame.position.set(-2.55, 1.75, 0);
  const mouthVoid = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.45, 0.98), mats.darkTimber);
  mouthVoid.position.set(-2.58, 1.62, 0);

  g.add(base, drum, cornice, rim, interior, mouthFrame, mouthVoid);

  // 3 stepped stone stairs with green-glazed side parapets
  for (const rot of [0, Math.PI * 0.67, Math.PI * 1.33]) {
    const sg = new THREE.Group();
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.36, 0.48), mats.stoneBase);
      step.position.set(0, 0.18 + s * 0.36, 4.45 - s * 0.42);
      sg.add(step);
    }
    for (const dir of [-1, 1]) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 2.2), mats.greenTile);
      parapet.position.set(dir * 0.78, 1.15, 3.45);
      parapet.rotation.x = 0.58;
      sg.add(parapet);
    }
    sg.rotation.y = rot;
    g.add(sg);
  }

  return g;
}

/**
 * Builds a sculpted Openwork Cast-Iron / Aged-Bronze Offering Brazier (天坛铁燎炉)
 * — 8 of these stand in an orderly row beside the Burnt-Offering Furnace at Huanqiu Altar.
 */
export function buildIronBrazier(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'iron_offering_brazier_liaolu';

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.35, 10), mats.whiteMarble);
  plinth.position.y = 0.175;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.68, 0.55, 12), mats.agedBronze);
  bowl.position.y = 0.68;
  const cageTop = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.08, 6, 16), mats.agedBronze);
  cageTop.rotation.x = Math.PI * 0.5;
  cageTop.position.y = 2.05;
  const cageMid = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.06, 6, 16), mats.agedBronze);
  cageMid.rotation.x = Math.PI * 0.5;
  cageMid.position.y = 1.48;
  g.add(plinth, bowl, cageTop, cageMid);

  // 8 openwork vertical bronze ribs forming the sacrificial lattice basket
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.25, 6), mats.agedBronze);
    rib.position.set(Math.cos(a) * 0.84, 1.48, Math.sin(a) * 0.84);
    g.add(rib);
  }

  return g;
}

/**
 * Builds an Imperial Sacrificial Sky-Lantern Pole (天坛望灯杆) with carved marble base,
 * gilded finial, pulley crossbar, and suspended ceremonial sky-lantern.
 */
export function buildSacrificialLanternPole(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'sacrificial_lantern_pole';

  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.52, 0.55, 8), mats.whiteMarble);
  base1.position.y = 0.275;
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.18, 0.72, 8), mats.marbleRelief);
  base2.position.y = 0.90;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 22.0, 12), mats.lacquerColumn);
  pole.position.y = 12.2;
  pole.castShadow = true;
  const topOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mats.gildedBronze);
  topOrb.position.y = 23.35;
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.24), mats.gildedBronze);
  crossbar.position.y = 20.9;
  const skyLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.54, 1.72, 6), mats.lanternPaper);
  skyLantern.position.set(1.02, 19.35, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.50, 6), mats.gildedBronze);
  cap.position.set(1.02, 20.42, 0);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.62, 6), mats.lacquerColumn);
  tassel.position.set(1.02, 18.22, 0);
  g.add(base1, base2, pole, topOrb, crossbar, skyLantern, cap, tassel);
  return g;
}
