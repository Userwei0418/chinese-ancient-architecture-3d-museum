/**
 * Qinghai Ta'er Monastery / Kumbum Monastery (`青海西宁 · 塔尔寺大金瓦殿与八宝如意塔 · 河湟流派`)
 * Museum-Grade v2 Tibetan-Han Hybrid Architectural Craft & Plateau Botanical Primitives (`taer_craft.js`)
 *
 * v2 Precision Upgrades:
 *   - Authentic Split Xieshan Hip-Gable Roofs (`真歇山顶`): recessed painted gable tympanum (`山花板`),
 *     gilded bargeboards (`搏风板`) & hanging lotus pendants (`悬鱼`), 3D instanced roof tile ribs (`瓦垄`),
 *     gilded eave tile-ends (`滴水瓦当`), curved gilded Chiwen (`鳌鱼正吻`), and 3-piece layered Dougong brackets!
 *   - Watertight Great Golden Roof Hall (`大金瓦殿`): zero gap between roofs & walls, zero clipped windows,
 *     Twin Deer Dharma Wheel & 4 Victory Banners seated solidly on masonry parapet plinths (ZERO floating!),
 *     imperial gilded `大金瓦殿` plaque, wooden prostration boards & richer Great Silver Stupa inside!
 *   - Authentic 8-Type Eight Auspicious Pagodas (`如来八宝如意塔`): 8 distinct Buddhist plinth/throne forms
 *     (including 3-flight staircase on Stupa 5 Descent, octagonal Stupa 6, circular Stupa 7, bell Stupa 8),
 *     turquoise Gawu niches with Buddha silhouettes, crescent moon + golden sun disc + flame finials, Khata scarves!
 *   - Battered-Wall Grand Sutra Hall (`大经堂`): tapered Tibetan walls, overhanging rafter-head cornice (`椽头带`),
 *     gilded `大经堂` plaque, 24 spinning copper Mani prayer wheels & grounded rooftop banners/skylight pavilion!
 *   - Small Golden Roof Hall (`小金瓦殿`), Golden Forecourt Archway, Carved Mani Stone Wall & Granite Tree Planters.
 *   - ZERO SphereGeometry across all architecture and plateau botanicals!
 */

function setShadows(obj, { cast = true, receive = true } = {}) {
  obj.traverse((c) => {
    if (c.isMesh || c.isInstancedMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Authentic Battered Tibetan Trapezoid Wall Prism (`藏式收分梯形厚墙体`)
 * Bottom is wider than top by `batter` meters on all 4 sides, centered at y = height/2.
 */
function createBatteredBoxGeometry(THREE, wBottom, dBottom, height, batter = 0.45) {
  const geo = new THREE.BoxGeometry(wBottom, height, dBottom, 1, 1, 1);
  const pos = geo.attributes.position;
  const sx = Math.max(0.5, (wBottom - batter * 2) / wBottom);
  const sz = Math.max(0.5, (dBottom - batter * 2) / dBottom);
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) {
      pos.setX(i, pos.getX(i) * sx);
      pos.setZ(i, pos.getZ(i) * sz);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared Ornamental 1: Gilded Dharma Wheel & Kneeling Twin Deer (`鎏金双鹿听经法轮`)
 * Oriented cleanly facing +Z (South), resting squarely on y = 0 base plinth.
 */
export function createGildedDharmaWheelAndDeer(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  g.name = 'gilded_dharma_wheel_and_deer';
  const s = scale;

  // Unified carved gilded altar base so wheel & twin deer sit as one solid bronze casting
  const baseBar = new THREE.Mesh(
    new THREE.BoxGeometry(3.25 * s, 0.18 * s, 0.56 * s),
    materials.gildedGoldOrnament
  );
  baseBar.position.y = 0.09 * s;
  g.add(baseBar);

  // Central lotus pedestal under the 8-spoked Dharma Wheel
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42 * s, 0.56 * s, 0.26 * s, 14),
    materials.gildedGoldOrnament
  );
  ped.position.y = 0.28 * s;
  g.add(ped);

  // Outer 8-spoked golden Dharma Wheel (`八辐金法轮`)
  const wheelY = 1.14 * s;
  const wheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.68 * s, 0.085 * s, 10, 26),
    materials.gildedGoldOrnament
  );
  wheelRim.position.y = wheelY;
  g.add(wheelRim);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28 * s, 0.045 * s, 8, 20),
    materials.gildedGoldOrnament
  );
  innerRing.position.y = wheelY;
  g.add(innerRing);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * s, 0.16 * s, 0.16 * s, 12),
    materials.gildedGoldOrnament
  );
  hub.rotation.x = Math.PI * 0.5;
  hub.position.y = wheelY;
  g.add(hub);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032 * s, 0.044 * s, 1.24 * s, 6),
      materials.gildedGoldOrnament
    );
    spoke.position.y = wheelY;
    spoke.rotation.z = a;
    g.add(spoke);

    const knob = new THREE.Mesh(
      new THREE.ConeGeometry(0.068 * s, 0.16 * s, 6),
      materials.gildedGoldOrnament
    );
    knob.position.set(Math.cos(a) * 0.79 * s, wheelY + Math.sin(a) * 0.79 * s, 0);
    knob.rotation.z = a - Math.PI * 0.5;
    g.add(knob);
  }

  // Twin Kneeling Gilded Deer facing inward toward the Dharma Wheel (`双鹿跪卧听经`)
  for (const side of [-1, 1]) {
    const deer = new THREE.Group();
    deer.position.set(side * 1.16 * s, 0.18 * s, 0);

    const dPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(0.80 * s, 0.14 * s, 0.42 * s),
      materials.gildedGoldOrnament
    );
    dPlinth.position.y = 0.07 * s;
    deer.add(dPlinth);

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16 * s, 0.21 * s, 0.64 * s, 8),
      materials.gildedGoldOrnament
    );
    torso.rotation.z = Math.PI * 0.46 * side;
    torso.position.set(0, 0.34 * s, 0);
    deer.add(torso);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * s, 0.12 * s, 0.48 * s, 7),
      materials.gildedGoldOrnament
    );
    neck.position.set(-side * 0.24 * s, 0.62 * s, 0);
    neck.rotation.z = side * 0.22;
    deer.add(neck);

    const head = new THREE.Mesh(
      new THREE.ConeGeometry(0.10 * s, 0.28 * s, 7),
      materials.gildedGoldOrnament
    );
    head.rotation.z = side * Math.PI * 0.54;
    head.position.set(-side * 0.36 * s, 0.84 * s, 0);
    deer.add(head);

    for (const az of [-0.06, 0.06]) {
      const antler = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015 * s, 0.025 * s, 0.36 * s, 5),
        materials.gildedGoldOrnament
      );
      antler.position.set(-side * 0.22 * s, 1.04 * s, az * s);
      antler.rotation.z = -side * 0.34;
      deer.add(antler);
    }

    g.add(deer);
  }

  return g;
}

/**
 * Shared Ornamental 2: Tibetan Rooftop Gilded Victory Banner (`鎏金胜利幢 / 金幢`)
 */
export function createGildedVictoryBanner(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.36 * s, 0.04 * s),
    new THREE.Vector2(0.24 * s, 0.22 * s),
    new THREE.Vector2(0.32 * s, 0.28 * s),
    new THREE.Vector2(0.27 * s, 0.88 * s),
    new THREE.Vector2(0.38 * s, 1.00 * s),
    new THREE.Vector2(0.28 * s, 1.42 * s),
    new THREE.Vector2(0.42 * s, 1.56 * s),
    new THREE.Vector2(0.18 * s, 1.82 * s),
    new THREE.Vector2(0.26 * s, 1.98 * s),
    new THREE.Vector2(0.06 * s, 2.28 * s),
    new THREE.Vector2(0.015 * s, 2.54 * s),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), materials.gildedGoldOrnament);
  g.add(body);
  return g;
}

/**
 * Shared Ornamental 3: Gilded Flaming Treasure Vase Finial (`鎏金宝瓶火焰刹`)
 */
export function createGildedTreasureVase(THREE, materials, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.48 * s, 0.06 * s),
    new THREE.Vector2(0.28 * s, 0.26 * s),
    new THREE.Vector2(0.54 * s, 0.62 * s),
    new THREE.Vector2(0.45 * s, 0.96 * s),
    new THREE.Vector2(0.17 * s, 1.22 * s),
    new THREE.Vector2(0.34 * s, 1.40 * s),
    new THREE.Vector2(0.13 * s, 1.62 * s),
    new THREE.Vector2(0.24 * s, 1.84 * s),
    new THREE.Vector2(0.03 * s, 2.34 * s),
  ];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), materials.gildedGoldOrnament);
  g.add(mesh);
  return g;
}

/**
 * Shared Ornamental 4: Curved Multi-Part Gilded Chiwen Dragon-Carp Ridge Finial (`鎏金鳌鱼正吻`)
 */
function createGildedChiwen(THREE, materials, side = 1, scale = 1.0) {
  const g = new THREE.Group();
  const s = scale;
  // Curved dragon-carp body arching inward toward main ridge
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.14 * s, 0.36 * s, 0),
    new THREE.Vector3(side * 0.22 * s, 0.72 * s, 0),
    new THREE.Vector3(side * 0.06 * s, 1.02 * s, 0),
    new THREE.Vector3(-side * 0.14 * s, 1.16 * s, 0),
  ];
  const body = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.17 * s, 8, false),
    materials.gildedGoldOrnament
  );
  g.add(body);

  // Dorsal spine fin crest
  const fin = new THREE.Mesh(
    new THREE.BoxGeometry(0.18 * s, 0.68 * s, 0.08 * s),
    materials.gildedGoldOrnament
  );
  fin.position.set(side * 0.26 * s, 0.56 * s, 0);
  fin.rotation.z = -side * 0.18;
  g.add(fin);

  // Open jaws clasping the ridge end
  const jaw = new THREE.Mesh(
    new THREE.BoxGeometry(0.36 * s, 0.28 * s, 0.34 * s),
    materials.gildedGoldOrnament
  );
  jaw.position.set(-side * 0.06 * s, 0.14 * s, 0);
  g.add(jaw);

  return g;
}

/**
 * Shared Architectural Primitive: Authentic Split-Gable Xieshan (`真歇山顶`) & Concave Skirt Roof (`重檐腰檐`)
 * Features:
 *   - Authentic recessed East/West Xieshan gable screens (`歇山山花板`) with overhanging bargeboards (`搏风板`)
 *     and zero intersection with the lower hipped skirts!
 *   - 3D sculpted instanced copper tile ribs (`鎏金筒瓦垄`) & gilded eave drip-tile medallions (`滴水瓦当`)
 *   - 3-piece layered Tibetan-Han Dougong bracket sets (`坐斗 + 翘昂 + 飞椽`)
 *   - Sweeping upturned hip ridges (`反宇垂脊`), curved Chiwen finials & hanging corner bronze wind bells (`檐角铜铃`)
 */
export function createCurvedChineseHipGableRoof(
  THREE,
  materials,
  {
    width = 16,
    depth = 12,
    height = 3.6,
    overhang = 1.6,
    isSkirt = false,
    innerW = 11,
    innerD = 8,
    tileMat = null,
    ridgeMat = null,
    withDougong = true,
    withBells = true,
    withGable = true,
  } = {}
) {
  const group = new THREE.Group();
  group.name = isSkirt ? 'han_tibetan_skirt_roof' : 'han_tibetan_hip_gable_roof';

  const roofMat = tileMat || materials.gildedCopperTile;
  const rMat = ridgeMat || materials.gildedGoldOrnament;

  const totalW = width + overhang * 2;
  const totalD = depth + overhang * 2;
  const isTrueXieshan = !isSkirt && withGable;
  const topW = isSkirt ? innerW : isTrueXieshan ? Math.max(3.6, width * 0.72) : Math.max(2.4, width * 0.52);
  const topD = isSkirt ? innerD : 0.26;
  const lift = isSkirt ? 0.54 : 0.84;

  // Helper: concave Chinese `举折` elevation curve
  const roofCurveY = (v) => Math.pow(v, 1.48) * height;

  // Build Front/Back or Left/Right concave curved slope mesh
  const buildSlopeMesh = ({ isFrontBack, sign, vMax = 1.0, cornerLift = lift }) => {
    const segU = 20;
    const segV = 10;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iv = 0; iv <= segV; iv++) {
      const v = (iv / segV) * vMax;
      const curveY = roofCurveY(v);

      let halfSpanU;
      let distOut;
      if (isFrontBack) {
        // For true Xieshan, front/back roof stays wide enough up to gable overhang (`出际`)
        const wAtV = isTrueXieshan
          ? (totalW * 0.5) * (1 - Math.min(1, v * 1.15)) + (topW * 0.5 + 0.55) * Math.min(1, v * 1.15)
          : (totalW * 0.5) * (1 - v) + (topW * 0.5) * v;
        halfSpanU = wAtV;
        distOut = (totalD * 0.5) * (1 - v) + (topD * 0.5) * v;
      } else {
        // East/West hipped slope (for true Xieshan, stops cleanly at `vMax = 0.44` below the gable screen!)
        halfSpanU = (totalD * 0.5) * (1 - v) + (topD * 0.5) * v;
        distOut = isTrueXieshan
          ? (totalW * 0.5) * (1 - v / vMax) + (topW * 0.5 - 0.15) * (v / vMax)
          : (totalW * 0.5) * (1 - v) + (topW * 0.5) * v;
      }

      for (let iu = 0; iu <= segU; iu++) {
        const u = (iu / segU) * 2 - 1;
        const edgeFactor = Math.pow(Math.abs(u), 2.8) * Math.max(0, 1 - v * 1.35);
        const y = curveY + edgeFactor * cornerLift;
        const flare = edgeFactor * cornerLift * 0.42;

        const coordU = u * (halfSpanU + flare);
        const coordOut = sign * (distOut + flare * 0.62);

        if (isFrontBack) {
          positions.push(coordU, y, coordOut);
        } else {
          positions.push(coordOut, y, coordU);
        }
        uvs.push((iu / segU) * (isFrontBack ? 2.6 : 1.6), v);
      }
    }

    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * (segU + 1) + iu;
        const b = a + 1;
        const c = (iv + 1) * (segU + 1) + iu;
        const d = c + 1;
        if ((isFrontBack && sign > 0) || (!isFrontBack && sign < 0)) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, roofMat);
    mesh.material.side = THREE.DoubleSide;
    return mesh;
  };

  const gableSplit = 0.44;
  group.add(buildSlopeMesh({ isFrontBack: true, sign: 1, vMax: 1.0 }));
  group.add(buildSlopeMesh({ isFrontBack: true, sign: -1, vMax: 1.0 }));
  group.add(buildSlopeMesh({ isFrontBack: false, sign: 1, vMax: isTrueXieshan ? gableSplit : 1.0 }));
  group.add(buildSlopeMesh({ isFrontBack: false, sign: -1, vMax: isTrueXieshan ? gableSplit : 1.0 }));

  // 3D Sculpted Instanced Copper Tile Ribs (`瓦垄凸筋`) & Eave Drip-Tile Medallions (`滴水瓦当`)
  {
    const ribCountX = Math.max(8, Math.round(totalW / 1.15));
    const ribMats = [];
    const dummy = new THREE.Object3D();
    const slopeLen = Math.hypot((totalD - topD) * 0.5, height) * 0.94;
    const slopePitch = Math.atan2(height, (totalD - topD) * 0.5);

    for (const sz of [-1, 1]) {
      for (let i = 1; i < ribCountX; i++) {
        const u = (i / ribCountX) * 2 - 1;
        const rx = u * (topW * 0.48);
        const midZ = sz * ((totalD * 0.5 + topD * 0.5) * 0.5);
        const midY = roofCurveY(0.5) + 0.08;
        dummy.position.set(rx, midY, midZ);
        dummy.rotation.set(sz * (Math.PI * 0.5 - slopePitch), 0, 0);
        dummy.scale.set(0.055, slopeLen, 0.055);
        dummy.updateMatrix();
        ribMats.push(dummy.matrix.clone());
      }
    }
    const ribInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), rMat, ribMats.length);
    ribMats.forEach((m, idx) => ribInst.setMatrixAt(idx, m));
    ribInst.instanceMatrix.needsUpdate = true;
    ribInst.computeBoundingSphere();
    group.add(ribInst);

    // Gilded circular eave tile-end medallions (`滴水瓦当`) along Front & Back eaves
    const eaveDots = [];
    const dotCount = Math.max(10, Math.round(totalW / 0.85));
    for (const sz of [-1, 1]) {
      for (let i = 0; i <= dotCount; i++) {
        const u = (i / dotCount) * 2 - 1;
        const edge = Math.pow(Math.abs(u), 2.8);
        const ex = u * (totalW * 0.5 + edge * lift * 0.42);
        const ey = edge * lift - 0.04;
        const ez = sz * (totalD * 0.5 + edge * lift * 0.62 + 0.04);
        dummy.position.set(ex, ey, ez);
        dummy.rotation.set(Math.PI * 0.5, 0, 0);
        dummy.scale.set(0.11, 0.08, 0.11);
        dummy.updateMatrix();
        eaveDots.push(dummy.matrix.clone());
      }
    }
    const dotInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), rMat, eaveDots.length);
    eaveDots.forEach((m, idx) => dotInst.setMatrixAt(idx, m));
    dotInst.instanceMatrix.needsUpdate = true;
    dotInst.computeBoundingSphere();
    group.add(dotInst);
  }

  // Main Ridge (`正脊`), Curved Chiwen Finials (`鳌鱼正吻`), and Recessed Painted Xieshan Gable Screens (`山花板`)
  if (!isSkirt) {
    const ridgeSpan = isTrueXieshan ? topW + 1.05 : topW + 0.45;
    const mainRidge = new THREE.Mesh(
      new THREE.BoxGeometry(ridgeSpan, 0.48, 0.38),
      rMat
    );
    mainRidge.position.y = height + 0.18;
    group.add(mainRidge);

    for (const sx of [-1, 1]) {
      const chiwen = createGildedChiwen(THREE, materials, sx, 0.92);
      chiwen.position.set(sx * (ridgeSpan * 0.5 - 0.08), height + 0.36, 0);
      group.add(chiwen);
    }

    if (isTrueXieshan) {
      const splitY = roofCurveY(gableSplit);
      const halfGableZ = (totalD * 0.5) * (1 - gableSplit) + (topD * 0.5) * gableSplit;
      const gableX = topW * 0.5 - 0.18;

      const gShape = new THREE.Shape();
      gShape.moveTo(-halfGableZ, 0);
      gShape.lineTo(halfGableZ, 0);
      gShape.lineTo(0, height - splitY + 0.08);
      gShape.closePath();
      const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.22, bevelEnabled: false });
      gGeo.translate(0, 0, -0.11);

      for (const sx of [-1, 1]) {
        const gable = new THREE.Mesh(gGeo, materials.tibetanPaintBeam);
        gable.rotation.y = Math.PI * 0.5;
        gable.position.set(sx * gableX, splitY, 0);
        group.add(gable);

        // Overhanging gilded bargeboards (`搏风板`) & central hanging lotus pendant (`悬鱼`)
        const bargeX = sx * (gableX + 0.52);
        for (const sz of [-1, 1]) {
          const bPts = [
            new THREE.Vector3(bargeX, splitY - 0.06, sz * (halfGableZ + 0.15)),
            new THREE.Vector3(bargeX, splitY + (height - splitY) * 0.46, sz * halfGableZ * 0.5),
            new THREE.Vector3(bargeX, height + 0.14, 0),
          ];
          const barge = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bPts), 8, 0.10, 6, false),
            rMat
          );
          group.add(barge);
        }
        const xuanyu = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.62, 6),
          rMat
        );
        xuanyu.rotation.x = Math.PI;
        xuanyu.position.set(bargeX, height - 0.36, 0);
        group.add(xuanyu);
      }
    }
  }

  // 4 Sweeping Curved Hip Ridges (`四条反宇垂脊`) + Corner Wind Bells (`檐角铜铃`)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pts = [];
      const vEnd = isTrueXieshan ? gableSplit : 1.0;
      const targetX = isTrueXieshan ? topW * 0.5 - 0.15 : topW * 0.5;
      const targetZ = isTrueXieshan
        ? (totalD * 0.5) * (1 - gableSplit) + (topD * 0.5) * gableSplit
        : topD * 0.5;

      for (let k = 0; k <= 10; k++) {
        const f = k / 10;
        const v = f * vEnd;
        const edge = Math.max(0, 1 - v * 1.35);
        const x = sx * ((totalW * 0.5 + lift * 0.42 * edge) * (1 - f) + targetX * f);
        const z = sz * ((totalD * 0.5 + lift * 0.42 * edge) * (1 - f) + targetZ * f);
        const y = roofCurveY(v) + edge * lift + 0.11;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const ridgeTube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, isSkirt ? 0.095 : 0.135, 6, false),
        rMat
      );
      group.add(ridgeTube);

      if (withBells) {
        const tip = pts[0];
        const chain = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 0.28, 4),
          rMat
        );
        chain.position.set(tip.x, tip.y - 0.18, tip.z);
        group.add(chain);

        const bell = new THREE.Mesh(
          new THREE.ConeGeometry(0.115, 0.28, 8),
          rMat
        );
        bell.position.set(tip.x, tip.y - 0.40, tip.z);
        group.add(bell);
      }
    }
  }

  // 3-Piece Layered Instanced Tibetan-Han Dougong Brackets (`三层彩绘斗栱 + 翘昂 + 飞椽`)
  if (withDougong) {
    const capMats = [];
    const armMats = [];
    const dummy = new THREE.Object3D();
    const nx = Math.max(5, Math.round(width / 1.35));
    const nz = Math.max(4, Math.round(depth / 1.45));

    const pushBracket = (bx, bz, rotY, outX, outZ) => {
      // Lower wooden capital block (`坐斗`)
      dummy.position.set(bx, -0.32, bz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(0.32, 0.24, 0.42);
      dummy.updateMatrix();
      capMats.push(dummy.matrix.clone());

      // Upper cantilevered tiered arm (`翘昂栱枋`) stepping outward under eaves
      dummy.position.set(bx + outX * 0.26, -0.10, bz + outZ * 0.26);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(0.46, 0.24, 0.96);
      dummy.updateMatrix();
      armMats.push(dummy.matrix.clone());
    };

    for (const sz of [-1, 1]) {
      for (let i = 0; i <= nx; i++) {
        const bx = -width * 0.48 + (i / nx) * (width * 0.96);
        pushBracket(bx, sz * (depth * 0.5 + 0.16), 0, 0, sz);
      }
    }
    for (const sx of [-1, 1]) {
      for (let i = 1; i < nz; i++) {
        const bz = -depth * 0.48 + (i / nz) * (depth * 0.96);
        pushBracket(sx * (width * 0.5 + 0.16), bz, Math.PI * 0.5, sx, 0);
      }
    }

    const capInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), materials.crimsonColumn, capMats.length);
    capMats.forEach((m, idx) => capInst.setMatrixAt(idx, m));
    capInst.instanceMatrix.needsUpdate = true;
    capInst.computeBoundingSphere();
    group.add(capInst);

    const armInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), materials.tibetanPaintBeam, armMats.length);
    armMats.forEach((m, idx) => armInst.setMatrixAt(idx, m));
    armInst.instanceMatrix.needsUpdate = true;
    armInst.computeBoundingSphere();
    group.add(armInst);
  }

  return setShadows(group);
}

/**
 * Shared Architectural Primitive: Authentic Tibetan Black-Framed Trapezoid Window (`黑框梯形藏窗`)
 */
export function createTibetanTrapezoidWindow(THREE, materials, { width = 1.25, height = 1.68, withXiangbu = true } = {}) {
  const g = new THREE.Group();

  const frameShape = new THREE.Shape();
  frameShape.moveTo(-width * 0.62, 0);
  frameShape.lineTo(width * 0.62, 0);
  frameShape.lineTo(width * 0.52, height * 1.12);
  frameShape.lineTo(-width * 0.52, height * 1.12);
  frameShape.closePath();
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.14, bevelEnabled: false });
  frameGeo.translate(0, 0, -0.07);
  const frame = new THREE.Mesh(frameGeo, materials.blackWindowTrim);
  g.add(frame);

  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.78, height * 0.86, 0.16),
    materials.windowGlow
  );
  pane.position.set(0, height * 0.48, 0.02);
  g.add(pane);

  const lintel1 = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.28, 0.14, 0.24),
    materials.crimsonColumn
  );
  lintel1.position.set(0, height * 1.14, 0.05);
  g.add(lintel1);

  const lintel2 = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.42, 0.12, 0.30),
    materials.tibetanPaintBeam
  );
  lintel2.position.set(0, height * 1.26, 0.08);
  g.add(lintel2);

  if (withXiangbu) {
    const curtain = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.86, height * 0.38),
      materials.xiangbuCurtain
    );
    curtain.position.set(0, height * 0.92, 0.16);
    curtain.rotation.x = -0.18;
    g.add(curtain);
  }

  return g;
}

/**
 * ============================================================================
 * HERO STRUCTURE 1: EIGHT AUSPICIOUS PAGODAS (`如来八宝如意塔`, 1776, Stage 2)
 * 8 individually authentic Tibetan stupas with distinct thrones, turquoise Gawu niches,
 * Khata white silk scarves, crescent-sun-flame finials & granite plaza railings!
 * ============================================================================
 */
export function createEightAuspiciousPagodas(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'eight_auspicious_pagodas';

  const totalW = 37.6;
  const terrD = 7.2;

  // Unified Blue-Brick & Granite Sacred Stupa Terrace (`如来八塔青石砖砌长台`)
  const terraceLow = new THREE.Mesh(
    new THREE.BoxGeometry(totalW + 1.6, 0.50, terrD + 1.4),
    materials.granitePlinth
  );
  terraceLow.position.y = 0.25;
  group.add(terraceLow);

  const terraceMain = new THREE.Mesh(
    new THREE.BoxGeometry(totalW, 0.72, terrD),
    materials.blueBrickBase
  );
  terraceMain.position.y = 0.84;
  group.add(terraceMain);

  const terraceCap = new THREE.Mesh(
    new THREE.BoxGeometry(totalW + 0.36, 0.16, terrD + 0.36),
    materials.granitePlinth
  );
  terraceCap.position.y = 1.24;
  group.add(terraceCap);

  // Carved granite balustrade railing framing the terrace flanks & front edges
  const railZ = terrD * 0.5 + 0.02;
  for (let i = -9; i <= 9; i++) {
    if (Math.abs(i) <= 1) continue; // open central ceremonial stairs
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.72, 0.20),
      materials.granitePlinth
    );
    post.position.set(i * 2.02, 1.62, railZ);
    group.add(post);
  }
  for (const side of [-1, 1]) {
    const rBar = new THREE.Mesh(
      new THREE.BoxGeometry(15.2, 0.11, 0.14),
      materials.granitePlinth
    );
    rBar.position.set(side * 11.2, 1.88, railZ);
    group.add(rBar);
  }

  // Central front ceremonial granite steps
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(5.6 + s * 0.32, 0.25, 0.44),
      materials.granitePlinth
    );
    step.position.set(0, 1.12 - s * 0.24, terrD * 0.5 + 0.34 + s * 0.40);
    group.add(step);
  }

  // Sculpted LatheGeometry inverted-bowl Tibetan Stupa Vase (`覆钵白塔瓶`)
  const bowlPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.92, 0.08),
    new THREE.Vector2(1.18, 0.46),
    new THREE.Vector2(1.24, 0.96),
    new THREE.Vector2(1.06, 1.48),
    new THREE.Vector2(0.72, 1.90),
    new THREE.Vector2(0.46, 2.10),
  ];
  const bowlGeo = new THREE.LatheGeometry(bowlPts, 24);

  // Sculpted 13-ring sacred conical spire (`十三天相轮`)
  const spirePts = [];
  for (let r = 0; r < 13; r++) {
    const t = r / 12;
    const y0 = t * 1.52;
    const rad = 0.42 * (1 - t * 0.62);
    spirePts.push(new THREE.Vector2(rad * 0.84, y0));
    spirePts.push(new THREE.Vector2(rad, y0 + 0.052));
    spirePts.push(new THREE.Vector2(rad * 0.84, y0 + 0.104));
  }
  const spireGeo = new THREE.LatheGeometry(spirePts, 18);

  const spacing = 4.42;
  for (let i = 0; i < 8; i++) {
    const sx = -spacing * 3.5 + i * spacing;
    const stupa = new THREE.Group();
    stupa.name = `eight_stupa_${i + 1}`;
    stupa.position.set(sx, 1.32, -0.15);

    // 1. Blue-brick square plinth (`青砖基座`)
    const bBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.32, 0.72, 3.32),
      materials.blueBrickBase
    );
    bBase.position.y = 0.36;
    stupa.add(bBase);

    // 2. Individually Authentic Sumeru Lion Throne (`八塔各具仪轨须弥座`)
    const waistH = 0.92;
    if (i === 0) {
      // Stupa 1: Lotus Heap (`莲聚塔`) — 4 circular stepped lotus-petal tiers
      for (let t = 0; t < 4; t++) {
        const r = 1.56 - t * 0.14;
        const cTier = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.96, r, 0.24, 16),
          materials.stupaWhitePlaster
        );
        cTier.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(cTier);
      }
    } else if (i === 1) {
      // Stupa 2: Enlightenment (`菩提塔`) — 4 smooth square Lion-Throne tiers
      for (let t = 0; t < 4; t++) {
        const w = 2.94 - t * 0.28;
        const tierMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, w), materials.stupaWhitePlaster);
        tierMesh.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(tierMesh);
      }
    } else if (i === 2) {
      // Stupa 3: Turning Dharma Wheel (`法轮塔`) — 4 square tiers with miniature south portal niches
      for (let t = 0; t < 4; t++) {
        const w = 2.90 - t * 0.26;
        const tierMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, w), materials.stupaWhitePlaster);
        tierMesh.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(tierMesh);
        const miniNiche = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), materials.gildedGoldOrnament);
        miniNiche.position.set(0, 0.72 + t * 0.23 + 0.12, w * 0.5 + 0.02);
        stupa.add(miniNiche);
      }
    } else if (i === 3) {
      // Stupa 4: Great Miracles (`神变塔`) — Cruciform protruding `亚字形` stepped throne
      for (let t = 0; t < 4; t++) {
        const w = 2.86 - t * 0.24;
        const mainSq = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, w), materials.stupaWhitePlaster);
        mainSq.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(mainSq);
        const projA = new THREE.Mesh(new THREE.BoxGeometry(w * 0.52, 0.23, w + 0.34), materials.stupaWhitePlaster);
        projA.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(projA);
        const projB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, 0.23, w * 0.52), materials.stupaWhitePlaster);
        projB.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(projB);
      }
    } else if (i === 4) {
      // Stupa 5: Descent from Tushita (`天降塔`) — Square throne + iconic 3-flight miniature sky ladder on south face!
      for (let t = 0; t < 4; t++) {
        const w = 2.90 - t * 0.26;
        const tierMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, w), materials.stupaWhitePlaster);
        tierMesh.position.y = 0.72 + t * 0.23 + 0.12;
        stupa.add(tierMesh);
      }
      for (const lx of [-0.32, 0, 0.32]) {
        const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 0.38), materials.granitePlinth);
        ladder.position.set(lx, 1.18, 1.38);
        ladder.rotation.x = 0.30;
        stupa.add(ladder);
      }
    } else if (i === 5) {
      // Stupa 6: Reconciliation (`和合塔`) — Octagonal chamfered Sumeru tiers
      for (let t = 0; t < 3; t++) {
        const r = 1.62 - t * 0.18;
        const oct = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r, 0.32, 8), materials.stupaWhitePlaster);
        oct.position.y = 0.72 + t * 0.31 + 0.16;
        stupa.add(oct);
      }
    } else if (i === 6) {
      // Stupa 7: Complete Victory (`尊胜塔`) — 3 cylindrical stepped circular lotus drums
      for (let t = 0; t < 3; t++) {
        const r = 1.54 - t * 0.16;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.32, 22), materials.stupaWhitePlaster);
        drum.position.y = 0.72 + t * 0.31 + 0.16;
        stupa.add(drum);
      }
    } else {
      // Stupa 8: Parinirvana (`涅槃塔`) — Smooth bell-plinth without multi-tiered steps
      const bellBase = new THREE.Mesh(
        new THREE.CylinderGeometry(1.26, 1.58, waistH, 22),
        materials.stupaWhitePlaster
      );
      bellBase.position.y = 0.72 + waistH * 0.5;
      stupa.add(bellBase);
    }

    // Crimson & gold decorative lotus collar band + white ceremonial Khata scarf drape (`洁白哈达`)
    const lotusBand = new THREE.Mesh(
      new THREE.CylinderGeometry(1.20, 1.26, 0.16, 22),
      materials.tibetanCrimsonWall
    );
    lotusBand.position.y = 1.72;
    stupa.add(lotusBand);

    const khataCollar = new THREE.Mesh(
      new THREE.TorusGeometry(1.21, 0.048, 6, 24),
      materials.khataWhiteSilk
    );
    khataCollar.rotation.x = Math.PI * 0.5;
    khataCollar.position.y = 1.82;
    stupa.add(khataCollar);

    // 3. White Lime-Washed Inverted-Bowl Stupa Body (`雪白覆钵塔瓶`)
    const bowl = new THREE.Mesh(bowlGeo, materials.stupaWhitePlaster);
    bowl.position.y = 1.80;
    stupa.add(bowl);

    // Sculpted Turquoise & Gilded Gawu Doorway Niche (`松石鎏金嘎乌塔门佛龛`) + golden Buddha silhouette
    const nicheOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.055, 8, 20),
      materials.turquoiseTrim
    );
    nicheOuter.position.set(0, 2.82, 1.18);
    stupa.add(nicheOuter);

    const nicheInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.045, 8, 18),
      materials.gildedGoldOrnament
    );
    nicheInner.position.set(0, 2.82, 1.21);
    stupa.add(nicheInner);

    const nicheBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.08, 16),
      materials.tibetanCrimsonWall
    );
    nicheBack.rotation.x = Math.PI * 0.5;
    nicheBack.position.set(0, 2.82, 1.14);
    stupa.add(nicheBack);

    const buddhaSilhouette = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.34, 8),
      materials.gildedGoldOrnament
    );
    buddhaSilhouette.position.set(0, 2.78, 1.21);
    stupa.add(buddhaSilhouette);

    // 4. Square Harmika (`方座塔脖`) + 13-Ring Spire (`十三天相轮`) + Umbrella + Crescent-Sun-Flame Finial (`日月宝刹`)
    const harmika = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.38, 0.86),
      materials.stupaWhitePlaster
    );
    harmika.position.y = 4.02;
    stupa.add(harmika);

    const harmikaTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.14, 0.96),
      materials.gildedGoldOrnament
    );
    harmikaTrim.position.y = 4.24;
    stupa.add(harmikaTrim);

    const spire = new THREE.Mesh(spireGeo, materials.gildedGoldOrnament);
    spire.position.y = 4.30;
    stupa.add(spire);

    const parasol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.50, 0.18, 0.20, 16),
      materials.gildedGoldOrnament
    );
    parasol.position.y = 5.90;
    stupa.add(parasol);

    // Upward-cradling Crescent Moon (`新月`)
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(0.20, 0.040, 8, 18, Math.PI * 1.15),
      materials.gildedGoldOrnament
    );
    moon.position.y = 6.20;
    moon.rotation.z = Math.PI * 0.925;
    stupa.add(moon);

    // Golden Sun Disc (`日轮`) cradled directly inside the crescent moon
    const sunDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14),
      materials.gildedGoldOrnament
    );
    sunDisc.rotation.x = Math.PI * 0.5;
    sunDisc.position.y = 6.26;
    stupa.add(sunDisc);

    // Flame spire apex (`宝焰`)
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.28, 8),
      materials.gildedGoldOrnament
    );
    flame.position.y = 6.50;
    stupa.add(flame);

    // 5. Paired Glowing Brass Butter-Lamp Offering Bowls (`酥油供灯盏`) in front of each stupa
    for (const bx of [-0.66, 0.66]) {
      const lampCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.09, 0.26, 8),
        materials.gildedGoldOrnament
      );
      lampCup.position.set(bx, 0.14, 2.38);
      stupa.add(lampCup);

      const flameGlow = new THREE.Mesh(
        new THREE.ConeGeometry(0.085, 0.20, 6),
        materials.butterLampGlow
      );
      flameGlow.position.set(bx, 0.36, 2.38);
      stupa.add(flameGlow);
    }

    group.add(stupa);
  }

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 2: GREAT GOLDEN ROOF HALL LOWER SANCTUARY (Stage 3, 1560)
 * Watertight dimensions aligned mathematically with Stage 4 3-tier gilded roof!
 * ============================================================================
 */
export function createGreatGoldenHallBase(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'great_golden_hall_base';

  const W = 19.2;
  const D = 15.2;
  const baseH = 1.70;

  // 1. Stepped Granite & Blue-Brick Sacred Sumeru Platform (`大金瓦殿双层须弥高台`)
  const plat1 = new THREE.Mesh(
    new THREE.BoxGeometry(W + 4.8, 0.85, D + 5.6),
    materials.granitePlinth
  );
  plat1.position.set(0, 0.425, 0.6);
  group.add(plat1);

  const plat2 = new THREE.Mesh(
    new THREE.BoxGeometry(W + 2.8, 0.90, D + 3.6),
    materials.blueBrickBase
  );
  plat2.position.set(0, 1.25, 0.6);
  group.add(plat2);

  // Carved granite balustrade railing along front & sides
  const postGeo = new THREE.BoxGeometry(0.24, 0.92, 0.24);
  const railZ = D * 0.5 + 2.15;
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) <= 1) continue;
    const p = new THREE.Mesh(postGeo, materials.granitePlinth);
    p.position.set(i * 1.98, baseH + 0.44, railZ);
    group.add(p);
  }
  for (const side of [-1, 1]) {
    const railBar = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.14, 0.18),
      materials.granitePlinth
    );
    railBar.position.set(side * 6.5, baseH + 0.78, railZ);
    group.add(railBar);
  }

  // Grand south ceremonial granite stairway (`九级青石御道踏步`)
  for (let st = 0; st < 7; st++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.24, 0.44),
      materials.granitePlinth
    );
    step.position.set(0, baseH - 0.12 - st * 0.23, railZ + 0.22 + st * 0.42);
    group.add(step);
  }
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.42, 3.25),
      materials.granitePlinth
    );
    cheek.position.set(side * 3.16, 0.74, railZ + 1.42);
    cheek.rotation.x = 0.44;
    group.add(cheek);
  }

  // Traditional Tibetan Wooden Prostration Boards (`大金瓦殿前磕长头木板`) on terrace veranda
  for (const px of [-4.6, -3.1, 3.1, 4.6]) {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.08, 2.25),
      materials.darkTimber
    );
    board.position.set(px, baseH + 0.04, D * 0.5 + 0.95);
    group.add(board);
  }

  // 2. Signature Peacock-Emerald Glazed Relief Brick Sanctuary Wall (`满壁孔雀绿琉璃雕花砖墙`)
  // Spans y = 1.70 .. 7.90, centered at z = -0.6 (front face z = +5.5, back face z = -6.7)
  const wallH = 6.20;
  const coreWall = new THREE.Mesh(
    new THREE.BoxGeometry(17.6, wallH, 12.2),
    materials.emeraldGlazeWall
  );
  coreWall.position.set(0, baseH + wallH * 0.5, -0.6);
  coreWall.name = 'great_golden_hall_emerald_wall';
  group.add(coreWall);

  // Turquoise & Gold Glazed Lotus Stringcourses framing the emerald relief brick walls
  for (const sy of [baseH + 0.35, baseH + 3.25, baseH + wallH - 0.24]) {
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(17.92, 0.26, 12.52),
      sy > baseH + 4 ? materials.gildedGoldOrnament : materials.turquoiseTrim
    );
    belt.position.set(0, sy, -0.6);
    group.add(belt);
  }

  // Story 2: Tibetan Crimson Gallery (`二层藏式赤红回廊壁`) — watertight against Skirt 1 (y=9.53) & Skirt 2 (y=13.00)!
  // Exact dimensions: upperW = 15.2, upperD = 11.0, centered at z = +0.4, spanning y = 7.90 .. 13.05
  const upperW = 15.2;
  const upperD = 11.0;
  const upperZ = 0.4;
  const upperBotY = 7.90;
  const upperH = 5.15; // reaches y = 13.05 cleanly!
  const upperBody = new THREE.Mesh(
    new THREE.BoxGeometry(upperW, upperH, upperD),
    materials.tibetanCrimsonWall
  );
  upperBody.position.set(0, upperBotY + upperH * 0.5, upperZ);
  group.add(upperBody);

  // Authentic Tibetan Rafter-Head Cornice (`橡木椽头带`) + Bianma Twigs Parapet Frieze (`边玛草女儿墙`)
  const rafterBelt = new THREE.Mesh(
    new THREE.BoxGeometry(upperW + 0.24, 0.44, upperD + 0.24),
    materials.rafterCornice
  );
  rafterBelt.position.set(0, 12.02, upperZ);
  group.add(rafterBelt);

  const bianmaBelt = new THREE.Mesh(
    new THREE.BoxGeometry(upperW + 0.36, 0.78, upperD + 0.36),
    materials.bianmaFrieze
  );
  bianmaBelt.position.set(0, 12.64, upperZ);
  group.add(bianmaBelt);

  // Story 2 Tibetan Trapezoid Windows — positioned at y = 9.95 (0.42m ABOVE Skirt 1 ridge at 9.53 — ZERO clipping!)
  for (let i = -2; i <= 2; i++) {
    const win = createTibetanTrapezoidWindow(THREE, materials, { width: 1.15, height: 1.48, withXiangbu: true });
    win.position.set(i * 2.75, 9.95, upperZ + upperD * 0.5 + 0.06);
    group.add(win);
  }
  for (const sx of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const win = createTibetanTrapezoidWindow(THREE, materials, { width: 1.08, height: 1.44, withXiangbu: true });
      win.rotation.y = sx * Math.PI * 0.5;
      win.position.set(sx * (upperW * 0.5 + 0.06), 9.95, upperZ + j * 2.85);
      group.add(win);
    }
  }

  // 3. Front South-Facing 5-Bay Red-Columned Veranda (`南向五开间朱漆大柱抱厦`) at z = +7.5
  const colXs = [-8.1, -5.0, -1.9, 1.9, 5.0, 8.1];
  const colZ = 7.5;
  for (const cx of colXs) {
    // Two-step carved lotus granite column plinth (`莲瓣青石柱础`)
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.40, 0.50, 0.40, 10),
      materials.granitePlinth
    );
    plinth.position.set(cx, baseH + 0.20, colZ);
    group.add(plinth);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.32, wallH - 0.55, 14),
      materials.crimsonColumn
    );
    col.position.set(cx, baseH + 0.40 + (wallH - 0.55) * 0.5, colZ);
    group.add(col);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.28, 0.42, 10),
      materials.gildedGoldOrnament
    );
    cap.position.set(cx, baseH + wallH - 0.24, colZ);
    group.add(cap);
  }

  // Veranda roof ceiling beam connecting columns back to emerald coreWall
  const verandaBeam = new THREE.Mesh(
    new THREE.BoxGeometry(17.8, 0.66, 0.56),
    materials.tibetanPaintBeam
  );
  verandaBeam.position.set(0, baseH + wallH - 0.06, colZ);
  group.add(verandaBeam);

  // Imperial Gilded Calligraphy Plaque (`大金瓦殿` 鎏金匾额) facing +Z
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.26, 0.14),
    materials.goldenHallPlaque
  );
  plaque.position.set(0, baseH + wallH - 0.36, colZ + 0.34);
  plaque.rotation.x = 0.08;
  group.add(plaque);

  // Hanging embroidered Xiangbu awning drape under the veranda architrave
  const portalCurtain = new THREE.Mesh(
    new THREE.PlaneGeometry(3.55, 1.35),
    materials.xiangbuCurtain
  );
  portalCurtain.position.set(0, baseH + wallH - 1.55, colZ + 0.24);
  portalCurtain.rotation.x = -0.10;
  group.add(portalCurtain);

  // 4. Grand Central Sanctum Portal & Illuminated Glimpse of Tsongkhapa's Great Silver Stupa (`宗喀巴大银塔圣龛`)
  const doorZ = 5.5;
  const sanctumChamber = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 4.5, 2.4),
    materials.darkInterior
  );
  sanctumChamber.position.set(0, baseH + 2.25, doorZ - 1.05);
  group.add(sanctumChamber);

  // Enriched Great Silver Stupa (`宗喀巴大银塔`) with turquoise waist band & gilded 13-ring crown
  const silverStupaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.96, 1.20, 2.55, 14),
    materials.stupaWhitePlaster
  );
  silverStupaBase.position.set(0, baseH + 1.45, doorZ - 1.25);
  group.add(silverStupaBase);

  const silverTurquoiseBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.06, 0.26, 14),
    materials.turquoiseTrim
  );
  silverTurquoiseBand.position.set(0, baseH + 2.15, doorZ - 1.25);
  group.add(silverTurquoiseBand);

  const silverStupaCrown = new THREE.Mesh(
    new THREE.ConeGeometry(0.66, 1.55, 14),
    materials.gildedGoldOrnament
  );
  silverStupaCrown.position.set(0, baseH + 3.45, doorZ - 1.25);
  group.add(silverStupaCrown);

  for (let l = -3; l <= 3; l++) {
    const bLamp = new THREE.Mesh(
      new THREE.ConeGeometry(0.10, 0.24, 6),
      materials.butterLampGlow
    );
    bLamp.position.set(l * 0.36, baseH + 0.84, doorZ - 0.26);
    group.add(bLamp);
  }

  // Half-open carved crimson-and-gold double doors (`朱漆鎏金铜钉殿门`)
  const doorL = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 4.20, 0.16),
    materials.carvedTempleDoor
  );
  doorL.position.set(-1.14, baseH + 2.12, doorZ + 0.26);
  doorL.rotation.y = 0.56;
  group.add(doorL);

  const doorR = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 4.20, 0.16),
    materials.carvedTempleDoor
  );
  doorR.position.set(1.14, baseH + 2.12, doorZ + 0.26);
  doorR.rotation.y = -0.56;
  group.add(doorR);

  // Flanking ground-floor glowing carved lattice windows
  for (const sx of [-1, 1]) {
    const gWin = createTibetanTrapezoidWindow(THREE, materials, { width: 1.58, height: 2.28, withXiangbu: false });
    gWin.position.set(sx * 5.35, baseH + 1.48, doorZ + 0.08);
    group.add(gWin);
  }

  return setShadows(group);
}

/**
 * ============================================================================
 * HERO STRUCTURE 3: GREAT GOLDEN ROOF HALL 3-TIER GILDED COPPER ROOF (Stage 4, 1711)
 * 100% Watertight against Stage 3 walls — ZERO gaps, ZERO floating ornaments!
 * ============================================================================
 */
export function createGreatGoldenHallRoof(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'great_golden_hall_roof';

  const coreZ = 0.4;

  // Tier 1: Lower Gilded Copper Skirt Roof (`底层鎏金铜瓦重檐`) at y = 7.88 -> top meets upperBody (15.2x11.0) at y = 9.53!
  const skirt1 = createCurvedChineseHipGableRoof(THREE, materials, {
    width: 18.0,
    depth: 14.6,
    height: 1.65,
    overhang: 1.75,
    isSkirt: true,
    innerW: 15.2,
    innerD: 11.0,
    tileMat: materials.gildedCopperTile,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
  });
  skirt1.position.set(0, 7.88, coreZ);
  group.add(skirt1);

  // Tier 2: Mid-Gallery Gilded Copper Skirt Roof (`二层鎏金重檐`) at y = 13.00 -> top meets topCore (12.6x8.4) at y = 14.55!
  const skirt2 = createCurvedChineseHipGableRoof(THREE, materials, {
    width: 15.6,
    depth: 11.4,
    height: 1.55,
    overhang: 1.65,
    isSkirt: true,
    innerW: 12.6,
    innerD: 8.4,
    tileMat: materials.gildedCopperTile,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
  });
  skirt2.position.set(0, 13.00, coreZ);
  group.add(skirt2);

  // Story 3: Clerestory Polychrome Painted Lantern (`三层明堂彩绘重阁`) spanning y = 13.05 .. 16.55
  const topCore = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 3.50, 8.4),
    materials.tibetanPaintBeam
  );
  topCore.position.set(0, 14.80, coreZ);
  group.add(topCore);

  // Gilded horizontal gallery parapet coping wrapping Story 3 at y = 14.55 where Skirt 2 meets the wall!
  const galleryRim = new THREE.Mesh(
    new THREE.BoxGeometry(13.1, 0.34, 8.9),
    materials.gildedGoldOrnament
  );
  galleryRim.position.set(0, 14.62, coreZ);
  group.add(galleryRim);

  // Tier 3: Crown True Xieshan Gilded Copper Hip-Gable Roof (`顶层三檐鎏金铜瓦真歇山巨顶`) at y = 16.45
  const mainRoof = createCurvedChineseHipGableRoof(THREE, materials, {
    width: 13.0,
    depth: 8.8,
    height: 3.65,
    overhang: 1.85,
    isSkirt: false,
    tileMat: materials.gildedCopperTile,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
    withGable: true,
  });
  mainRoof.position.set(0, 16.45, coreZ);
  group.add(mainRoof);

  // Crown Sacred Gilded Treasure Vases seated SOLIDLY on the y = 20.10 main ridge (`正脊大金宝瓶`)
  const centerVase = createGildedTreasureVase(THREE, materials, 1.08);
  centerVase.position.set(0, 20.30, coreZ);
  group.add(centerVase);

  for (const sx of [-2.45, 2.45]) {
    const subVase = createGildedTreasureVase(THREE, materials, 0.58);
    subVase.position.set(sx, 20.28, coreZ);
    group.add(subVase);
  }

  // Iconic Twin Deer & Dharma Wheel (`双鹿听经金法轮`) seated SOLIDLY on a carved gilded gallery pedestal
  // anchored directly to the Story 3 south parapet at (0, 14.78, coreZ + 4.42) — ZERO floating!
  const wheelPedestal = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.42, 0.72),
    materials.tibetanCrimsonWall
  );
  wheelPedestal.position.set(0, 14.78, coreZ + 4.45);
  group.add(wheelPedestal);

  const wheelAndDeer = createGildedDharmaWheelAndDeer(THREE, materials, 1.05);
  wheelAndDeer.position.set(0, 14.98, coreZ + 4.48);
  group.add(wheelAndDeer);

  // 4 Corner Gilded Victory Banners (`四角鎏金胜利幢`) seated SOLIDLY on masonry corner piers on galleryRim — ZERO floating!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * 6.32;
      const pz = coreZ + sz * 4.22;
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.42, 0.76),
        materials.tibetanCrimsonWall
      );
      pier.position.set(px, 14.78, pz);
      group.add(pier);

      const banner = createGildedVictoryBanner(THREE, materials, 0.72);
      banner.position.set(px, 14.96, pz);
      group.add(banner);
    }
  }

  return setShadows(group);
}

/**
 * Ceremonial Tibetan-Han Forecourt Gateway (`大金瓦殿牌楼院门`) for Stage 3 cloister entrance
 */
export function createGreatHallEntranceGate(THREE, materials) {
  const g = new THREE.Group();
  g.name = 'great_hall_entrance_gate';

  // Flanking Tibetan white-and-bianma gate piers
  for (const sx of [-1, 1]) {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 5.2, 1.8),
      materials.tibetanWhiteWall
    );
    pier.position.set(sx * 3.6, 2.6, 0);
    g.add(pier);

    const pBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.36, 0.72, 1.96),
      materials.bianmaFrieze
    );
    pBand.position.set(sx * 3.6, 4.9, 0);
    g.add(pBand);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.25, 4.8, 10),
      materials.crimsonColumn
    );
    col.position.set(sx * 2.25, 2.4, 0);
    g.add(col);
  }

  // Painted Tibetan lintel beam & Xiangbu ceremonial valance
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.78, 0.95),
    materials.tibetanPaintBeam
  );
  lintel.position.set(0, 4.85, 0);
  g.add(lintel);

  const valance = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 1.15),
    materials.xiangbuCurtain
  );
  valance.position.set(0, 3.95, 0.50);
  g.add(valance);

  // Emerald glazed Xieshan gate roof crowning the archway
  const roof = createCurvedChineseHipGableRoof(THREE, materials, {
    width: 9.2,
    depth: 3.2,
    height: 2.15,
    overhang: 1.05,
    isSkirt: false,
    tileMat: materials.greenGlazeRoof,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
    withGable: true,
  });
  roof.position.set(0, 5.25, 0);
  g.add(roof);

  const vase = createGildedTreasureVase(THREE, materials, 0.56);
  vase.position.set(0, 7.55, 0);
  g.add(vase);

  return setShadows(g);
}

/**
 * ============================================================================
 * HERO STRUCTURE 4: GRAND SUTRA HALL & PRAYER WHEEL GALLERY (`大经堂与转经回廊`, Stage 5, 1606)
 * Battered Tibetan trapezoid walls, rafter-head cornice, gilded plaque & 24 spinning Mani wheels!
 * ============================================================================
 */
export function createGrandSutraHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'grand_sutra_hall';
  const prayerWheels = [];

  const W = 23.6;
  const D = 19.6;
  const H = 10.4;

  // Raised granite foundation plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(W + 2.6, 1.18, D + 3.4),
    materials.granitePlinth
  );
  plinth.position.set(0, 0.59, 0.45);
  group.add(plinth);

  // Lower battered Tibetan whitewashed masonry block (`下层收分白墙`)
  const lowWall = new THREE.Mesh(
    createBatteredBoxGeometry(THREE, W, D, 4.2, 0.36),
    materials.tibetanWhiteWall
  );
  lowWall.position.set(0, 1.18 + 2.1, -0.6);
  group.add(lowWall);

  // Upper battered Tibetan crimson monastery wall (`上层收分赤红藏墙`)
  const upWall = new THREE.Mesh(
    createBatteredBoxGeometry(THREE, W - 0.72, D - 0.72, 5.3, 0.32),
    materials.tibetanCrimsonWall
  );
  upWall.position.set(0, 1.18 + 4.2 + 2.65, -0.6);
  group.add(upWall);

  // Authentic Tibetan Rafter-End Cornice (`藏式赤白橡木椽头挑檐带`) directly below Bianma frieze
  const rafterBand = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.88, 0.54, D - 0.88),
    materials.rafterCornice
  );
  rafterBand.position.set(0, 1.18 + 9.25, -0.6);
  group.add(rafterBand);

  // Thick authentic Bianma Twigs Parapet Frieze (`红褐边玛草女儿墙饰带`)
  const bianma = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.62, 1.18, D - 0.62),
    materials.bianmaFrieze
  );
  bianma.position.set(0, 1.18 + H - 0.35, -0.6);
  group.add(bianma);

  // Gilded parapet coping rim
  const cope = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.42, 0.26, D - 0.42),
    materials.gildedGoldOrnament
  );
  cope.position.set(0, 1.18 + H + 0.28, -0.6);
  group.add(cope);

  // 2 Rows of Tibetan Black-Framed Trapezoid Windows along South, East & West facades
  for (let i = -3; i <= 3; i++) {
    const winU = createTibetanTrapezoidWindow(THREE, materials, { width: 1.24, height: 1.62, withXiangbu: true });
    winU.position.set(i * 2.85, 6.55, -0.6 + (D - 1.12) * 0.5 + 0.08);
    group.add(winU);
  }
  for (const sx of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const winU = createTibetanTrapezoidWindow(THREE, materials, { width: 1.18, height: 1.56, withXiangbu: true });
      winU.rotation.y = sx * Math.PI * 0.5;
      winU.position.set(sx * ((W - 1.12) * 0.5 + 0.08), 6.55, -0.6 + j * 3.25);
      group.add(winU);

      const winL = createTibetanTrapezoidWindow(THREE, materials, { width: 1.14, height: 1.48, withXiangbu: false });
      winL.rotation.y = sx * Math.PI * 0.5;
      winL.position.set(sx * ((W - 0.36) * 0.5 + 0.08), 2.38, -0.6 + j * 3.25);
      group.add(winL);
    }
  }

  // Front South Hypostyle Colonnade Veranda (`大经堂八柱前廊`)
  const verZ = D * 0.5 + 0.95;
  for (let i = 0; i < 8; i++) {
    const cx = -9.8 + (i / 7) * 19.6;
    const baseStone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.44, 0.32, 8),
      materials.granitePlinth
    );
    baseStone.position.set(cx, 1.18 + 0.16, verZ);
    group.add(baseStone);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.30, 4.35, 12),
      materials.crimsonColumn
    );
    col.position.set(cx, 1.18 + 2.30, verZ);
    group.add(col);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.34, 0.76),
      materials.tibetanPaintBeam
    );
    cap.position.set(cx, 1.18 + 4.42, verZ);
    group.add(cap);
  }
  const verRoof = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.6, 0.64, 3.6),
    materials.tibetanPaintBeam
  );
  verRoof.position.set(0, 1.18 + 4.86, verZ - 0.95);
  group.add(verRoof);

  // Gilded `大经堂` Calligraphy Plaque centered above the veranda entrance
  const sutraPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.18, 0.14),
    materials.sutraHallPlaque
  );
  sutraPlaque.position.set(0, 1.18 + 4.82, verZ + 0.88);
  group.add(sutraPlaque);

  // Grand central temple doorway + pleated Xiangbu curtain
  const mainDoor = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 3.90, 0.18),
    materials.carvedTempleDoor
  );
  mainDoor.position.set(0, 1.18 + 1.98, D * 0.5 - 0.66);
  group.add(mainDoor);

  const mainCurtain = new THREE.Mesh(
    new THREE.PlaneGeometry(3.85, 1.85),
    materials.xiangbuCurtain
  );
  mainCurtain.position.set(0, 1.18 + 3.45, verZ + 0.25);
  mainCurtain.rotation.x = -0.10;
  group.add(mainCurtain);

  // 24 Animated Spinning Copper Mani Prayer Wheels (`二十四尊转动六字真言铜转经筒`)
  const wheelGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.76, 16);
  const wheelCapGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16);
  const axleGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.08, 6);

  for (const side of [-1, 1]) {
    const railLen = 7.9;
    const rxCenter = side * 6.45;
    const shelfBot = new THREE.Mesh(
      new THREE.BoxGeometry(railLen, 0.18, 0.64),
      materials.crimsonColumn
    );
    shelfBot.position.set(rxCenter, 1.18 + 0.92, D * 0.5 - 0.18);
    group.add(shelfBot);

    const shelfTop = new THREE.Mesh(
      new THREE.BoxGeometry(railLen, 0.18, 0.64),
      materials.tibetanPaintBeam
    );
    shelfTop.position.set(rxCenter, 1.18 + 2.04, D * 0.5 - 0.18);
    group.add(shelfTop);

    // Timber end-posts framing the prayer-wheel rack
    for (const ex of [-railLen * 0.5, railLen * 0.5]) {
      const rPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.26, 0.56), materials.crimsonColumn);
      rPost.position.set(rxCenter + ex, 1.18 + 1.48, D * 0.5 - 0.18);
      group.add(rPost);
    }

    for (let w = 0; w < 12; w++) {
      const wx = rxCenter - railLen * 0.44 + (w / 11) * (railLen * 0.88);
      const wg = new THREE.Group();
      wg.name = 'mani_prayer_wheel';
      wg.position.set(wx, 1.18 + 1.48, D * 0.5 - 0.18);

      const drum = new THREE.Mesh(wheelGeo, materials.prayerWheelCopper);
      wg.add(drum);
      const topC = new THREE.Mesh(wheelCapGeo, materials.gildedGoldOrnament);
      topC.position.y = 0.39;
      wg.add(topC);
      const botC = new THREE.Mesh(wheelCapGeo, materials.gildedGoldOrnament);
      botC.position.y = -0.39;
      wg.add(botC);
      const axle = new THREE.Mesh(axleGeo, materials.agedBronze);
      wg.add(axle);

      group.add(wg);
      prayerWheels.push({ node: wg, speed: 0.78 + hash1(w * 7 + side) * 0.52 });
    }
  }

  // Rooftop Clerestory Golden Xieshan Skylight Pavilion (`大经堂采光金顶天窗`) + Twin Deer Wheel + 4 Victory Banners
  const roofY = 1.18 + H + 0.40;
  const skylightBase = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 1.75, 6.6),
    materials.tibetanCrimsonWall
  );
  skylightBase.position.set(0, roofY + 0.86, -0.6);
  group.add(skylightBase);

  const skylightRoof = createCurvedChineseHipGableRoof(THREE, materials, {
    width: 9.0,
    depth: 6.8,
    height: 2.25,
    overhang: 1.15,
    isSkirt: false,
    tileMat: materials.gildedCopperTile,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
    withGable: true,
  });
  skylightRoof.position.set(0, roofY + 1.72, -0.6);
  group.add(skylightRoof);

  const ridgeVase = createGildedTreasureVase(THREE, materials, 0.74);
  ridgeVase.position.set(0, roofY + 4.14, -0.6);
  group.add(ridgeVase);

  // Monumental Rooftop Twin Deer & Dharma Wheel seated solidly on the south parapet coping!
  const dharmaWheel = createGildedDharmaWheelAndDeer(THREE, materials, 1.32);
  dharmaWheel.position.set(0, roofY - 0.02, -0.6 + (D - 0.8) * 0.5 - 0.25);
  group.add(dharmaWheel);

  // 4 Tall Corner Gilded Victory Banners (`四角鎏金大金幢`) seated solidly on the coping corners!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const vb = createGildedVictoryBanner(THREE, materials, 1.06);
      vb.position.set(sx * ((W - 1.2) * 0.48), roofY - 0.02, -0.6 + sz * ((D - 1.2) * 0.48));
      group.add(vb);
    }
  }

  // Wide ceremonial front granite stairway + flanking bronze incense tripods
  for (let st = 0; st < 5; st++) {
    const sMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 0.24, 0.46),
      materials.granitePlinth
    );
    sMesh.position.set(0, 1.06 - st * 0.23, verZ + 1.15 + st * 0.44);
    group.add(sMesh);
  }
  for (const sx of [-5.2, 5.2]) {
    const tripod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.32, 0.92, 8),
      materials.agedBronze
    );
    tripod.position.set(sx, 1.18 + 0.46, verZ + 1.15);
    group.add(tripod);
  }

  setShadows(group);
  return { group, prayerWheels };
}

/**
 * ============================================================================
 * HERO STRUCTURE 5: SMALL GOLDEN ROOF HALL (`小金瓦殿·护法神殿`, 1692) & MONK QUARTERS (Stage 6)
 * ============================================================================
 */
export function createSmallGoldenHall(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'small_golden_hall';

  const W = 12.6;
  const D = 10.2;
  const baseY = 2.2;

  // Stone hillside retaining terrace (`护法神殿青石高台`)
  const terrace = new THREE.Mesh(
    new THREE.BoxGeometry(W + 3.6, baseY, D + 3.8),
    materials.granitePlinth
  );
  terrace.position.y = baseY * 0.5;
  group.add(terrace);

  // Integrated carved front granite approach stairs descending smoothly from terrace to slope!
  for (let st = 0; st < 9; st++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.26, 0.46),
      materials.granitePlinth
    );
    step.position.set(0, baseY - 0.14 - st * 0.26, D * 0.5 + 1.95 + st * 0.44);
    group.add(step);
  }
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 1.55, 4.3),
      materials.tibetanWhiteWall
    );
    cheek.position.set(sx * 2.38, 1.05, D * 0.5 + 3.75);
    cheek.rotation.x = 0.52;
    group.add(cheek);
  }

  // Lower crimson sanctuary walls + emerald glazed trim belt
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(W - 1.4, 4.7, D - 2.2),
    materials.tibetanCrimsonWall
  );
  body.position.set(0, baseY + 2.35, -0.5);
  group.add(body);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(W - 1.1, 0.55, D - 1.9),
    materials.emeraldGlazeWall
  );
  trim.position.set(0, baseY + 4.45, -0.5);
  group.add(trim);

  // Iconic 4 Octagonal Tibetan Crimson Columns (`正面四根八楞朱漆大柱`)
  for (const cx of [-4.5, -1.68, 1.68, 4.5]) {
    const pBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.44, 0.34, 8),
      materials.granitePlinth
    );
    pBase.position.set(cx, baseY + 0.17, D * 0.5 - 0.08);
    group.add(pBase);

    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 4.45, 8),
      materials.crimsonColumn
    );
    col.position.set(cx, baseY + 2.42, D * 0.5 - 0.08);
    group.add(col);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.28, 0.36, 8),
      materials.gildedGoldOrnament
    );
    cap.position.set(cx, baseY + 4.55, D * 0.5 - 0.08);
    group.add(cap);
  }

  // Gilded `小金瓦殿` Plaque
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.98, 0.14),
    materials.smallHallPlaque
  );
  plaque.position.set(0, baseY + 4.48, D * 0.5 + 0.26);
  group.add(plaque);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 3.40, 0.16),
    materials.carvedTempleDoor
  );
  door.position.set(0, baseY + 1.72, D * 0.5 - 1.56);
  group.add(door);

  for (const sx of [-1, 1]) {
    const win = createTibetanTrapezoidWindow(THREE, materials, { width: 1.12, height: 1.45, withXiangbu: true });
    win.position.set(sx * 3.45, baseY + 1.62, D * 0.5 - 1.54);
    group.add(win);
  }

  // Watertight 2-Tier Emerald Skirt + Gilded True Xieshan Roof (`下绿上金重檐真歇山顶`)
  const skirt = createCurvedChineseHipGableRoof(THREE, materials, {
    width: W + 0.2,
    depth: D + 0.2,
    height: 1.45,
    overhang: 1.35,
    isSkirt: true,
    innerW: W - 2.6,
    innerD: D - 2.6,
    tileMat: materials.greenGlazeRoof,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
  });
  skirt.position.set(0, baseY + 4.72, -0.35);
  group.add(skirt);

  const upperCore = new THREE.Mesh(
    new THREE.BoxGeometry(W - 2.6, 2.85, D - 2.6),
    materials.tibetanWhiteWall
  );
  upperCore.position.set(0, baseY + 6.95, -0.35);
  group.add(upperCore);

  const uFrieze = new THREE.Mesh(
    new THREE.BoxGeometry(W - 2.4, 0.58, D - 2.4),
    materials.bianmaFrieze
  );
  uFrieze.position.set(0, baseY + 8.15, -0.35);
  group.add(uFrieze);

  const topRoof = createCurvedChineseHipGableRoof(THREE, materials, {
    width: W - 2.2,
    depth: D - 2.2,
    height: 2.95,
    overhang: 1.45,
    isSkirt: false,
    tileMat: materials.gildedCopperTile,
    ridgeMat: materials.gildedGoldOrnament,
    withDougong: true,
    withBells: true,
    withGable: true,
  });
  topRoof.position.set(0, baseY + 8.38, -0.35);
  group.add(topRoof);

  const topVase = createGildedTreasureVase(THREE, materials, 0.88);
  topVase.position.set(0, baseY + 11.50, -0.35);
  group.add(topVase);

  // Twin gilded Victory Banners seated solidly on masonry corner piers on the upper wall parapet!
  for (const sx of [-1, 1]) {
    const vb = createGildedVictoryBanner(THREE, materials, 0.62);
    vb.position.set(sx * ((W - 2.8) * 0.48), baseY + 6.20, -0.35 + (D - 2.8) * 0.48);
    group.add(vb);
  }

  return setShadows(group);
}

/**
 * Tiered Hillside White/Ochre-Wall Tibetan Monastic Quarter (`依山藏式白墙红檐碉房僧舍`)
 * Deep subterranean stone retaining skirt guarantees zero floating even on steep Lotus Mountain slopes!
 */
export function createTibetanMonkQuarter(THREE, materials, { width = 10.5, depth = 7.4, height = 6.2, ochre = false } = {}) {
  const group = new THREE.Group();
  group.name = 'tibetan_monk_quarter';

  const found = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.7, 5.2, depth + 0.7),
    materials.granitePlinth
  );
  found.position.y = -2.25;
  group.add(found);

  const wall = new THREE.Mesh(
    createBatteredBoxGeometry(THREE, width, depth, height, 0.24),
    ochre ? materials.tibetanOchreWall : materials.tibetanWhiteWall
  );
  wall.position.y = height * 0.5 + 0.35;
  group.add(wall);

  const rafter = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.32, 0.34, depth - 0.32),
    materials.rafterCornice
  );
  rafter.position.y = height - 0.25;
  group.add(rafter);

  const parapet = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.16, 0.78, depth - 0.16),
    materials.bianmaFrieze
  );
  parapet.position.y = height + 0.26;
  group.add(parapet);

  const cols = Math.max(2, Math.floor(width / 3.2));
  for (let tier = 0; tier < 2; tier++) {
    const wy = 1.45 + tier * 2.45;
    if (wy > height - 1.4) continue;
    for (let c = 0; c < cols; c++) {
      const wx = -width * 0.34 + (cols > 1 ? (c / (cols - 1)) * (width * 0.68) : 0);
      const win = createTibetanTrapezoidWindow(THREE, materials, {
        width: 0.96,
        height: 1.28,
        withXiangbu: tier === 1,
      });
      win.position.set(wx, wy, (depth - 0.28) * 0.5 + 0.05);
      group.add(win);
    }
  }

  return setShadows(group);
}

/**
 * Carved Tibetan Mani Sutra Stone Wall (`彩色六字真言玛尼石经墙`)
 */
export function createManiStoneWall(THREE, materials, length = 8.4) {
  const g = new THREE.Group();
  g.name = 'tibetan_mani_stone_wall';

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.5, 0.42, 1.45),
    materials.granitePlinth
  );
  base.position.y = 0.21;
  g.add(base);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(length, 1.38, 1.05),
    materials.maniStoneWall
  );
  wall.position.y = 1.10;
  g.add(wall);

  const coping = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.25, 0.24, 1.24),
    materials.bianmaFrieze
  );
  coping.position.y = 1.88;
  g.add(coping);

  // Small gilded roof-ridge ornaments atop Mani wall
  for (const sx of [-length * 0.36, 0, length * 0.36]) {
    const fin = createGildedTreasureVase(THREE, materials, 0.28);
    fin.position.set(sx, 2.0, 0);
    g.add(fin);
  }

  return setShadows(g);
}

/**
 * Octagonal Carved Granite Courtyard Tree Planter (`青石八角古柏树池`)
 */
export function createGraniteTreePlanter(THREE, materials, radius = 1.65) {
  const g = new THREE.Group();
  g.name = 'granite_tree_planter';

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.14, 0.56, 8),
    materials.granitePlinth
  );
  rim.position.y = 0.28;
  g.add(rim);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.84, radius * 0.84, 0.58, 8),
    materials.darkTimber
  );
  soil.position.y = 0.29;
  g.add(soil);

  return setShadows(g);
}

/**
 * ============================================================================
 * LIVING SACRED PROPS: BRONZE INCENSE BURNER (`青铜煨桑炉`) & 5-COLOR PRAYER FLAGS (`五彩风马经幡`)
 * ============================================================================
 */
export function createBronzeIncenseBurner(THREE, materials) {
  const group = new THREE.Group();
  group.name = 'bronze_incense_burner';

  const dais = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.48, 0.44, 8),
    materials.granitePlinth
  );
  dais.position.y = 0.22;
  group.add(dais);

  const baseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.36, 0.56, 6),
    materials.agedBronze
  );
  baseRing.position.y = 0.70;
  group.add(baseRing);

  const belly = new THREE.Mesh(
    new THREE.CylinderGeometry(1.46, 1.22, 1.48, 6),
    materials.agedBronze
  );
  belly.position.y = 1.68;
  group.add(belly);

  const embers = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.08, 0.36, 12),
    materials.emberGlow
  );
  embers.position.y = 2.30;
  group.add(embers);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.075, 1.18, 6),
      materials.agedBronze
    );
    post.position.set(Math.cos(a) * 1.20, 2.98, Math.sin(a) * 1.20);
    group.add(post);
  }

  const hood = new THREE.Mesh(
    new THREE.ConeGeometry(1.74, 1.28, 6),
    materials.agedBronze
  );
  hood.position.y = 4.12;
  group.add(hood);

  const finial = createGildedTreasureVase(THREE, materials, 0.44);
  finial.position.y = 4.70;
  group.add(finial);

  const smokePuffs = [];
  const smokeGeo = new THREE.PlaneGeometry(1.88, 1.88);
  for (let i = 0; i < 10; i++) {
    const puff = new THREE.Mesh(smokeGeo, materials.incenseSmoke);
    puff.position.set(0, 4.95 + i * 0.72, 0);
    group.add(puff);
    smokePuffs.push({ mesh: puff, phase: (i / 10) * Math.PI * 2, baseOffset: i / 10 });
  }

  setShadows(group);
  return { group, smokePuffs };
}

/**
 * Towering Tibetan Prayer-Flag Pole (`达觉经幡柱`) with stone cairn base & gilded crown
 */
export function createPrayerFlagPole(THREE, materials, height = 13.5) {
  const g = new THREE.Group();
  g.name = 'tibetan_prayer_flag_pole';

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.86, 1.05, 8),
    materials.stupaWhitePlaster
  );
  plinth.position.y = 0.52;
  g.add(plinth);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.14, height, 8),
    materials.crimsonColumn
  );
  pole.position.y = height * 0.5 + 0.5;
  g.add(pole);

  for (let i = 0; i < 5; i++) {
    const wrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 + (i % 2) * 0.04, 0.18, 0.85, 8),
      materials.prayerFlagMats[i]
    );
    wrap.position.y = height * 0.56 + i * 0.88;
    g.add(wrap);
  }

  const topCrown = createGildedTreasureVase(THREE, materials, 0.42);
  topCrown.position.y = height + 0.48;
  g.add(topCrown);

  return setShadows(g);
}

/**
 * Catenary String of 5-Color Wind-Horse Prayer Flags (`五彩风马经幡绳`)
 */
export function createPrayerFlagString(THREE, materials, startVec, endVec, flagCount = 22) {
  const group = new THREE.Group();
  group.name = 'prayer_flag_string';
  const animatedFlags = [];

  const ropePts = [];
  const dist = startVec.distanceTo(endVec);
  const sag = Math.min(2.6, dist * 0.10);
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const p = new THREE.Vector3().lerpVectors(startVec, endVec, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    ropePts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(ropePts);
  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 16, 0.022, 4, false),
    materials.darkTimber
  );
  group.add(rope);

  const flagGeo = new THREE.PlaneGeometry(0.56, 0.44);
  flagGeo.translate(0, -0.22, 0);
  const dir = new THREE.Vector3().subVectors(endVec, startVec).normalize();
  const rotY = Math.atan2(dir.x, dir.z) + Math.PI * 0.5;

  for (let i = 1; i <= flagCount; i++) {
    const t = i / (flagCount + 1);
    const pt = curve.getPoint(t);
    const flag = new THREE.Mesh(flagGeo, materials.prayerFlagMats[(i - 1) % 5]);
    flag.position.copy(pt);
    flag.rotation.y = rotY;
    group.add(flag);
    animatedFlags.push({ mesh: flag, phase: i * 0.48, baseRotY: rotY });
  }

  return { group, animatedFlags };
}

/**
 * ============================================================================
 * ZERO-SPHERE PLATEAU BOTANICALS: HIGHLAND CYPRESS (`高原古圆柏`) & QINGHAI SPRUCE (`青海云杉`)
 * ============================================================================
 */
function createCrossedFoliageCardGeometry(THREE, w = 1.8, h = 1.8) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const planes = [
    { rotY: 0, tiltX: 0.16 },
    { rotY: Math.PI / 3, tiltX: -0.16 },
    { rotY: (Math.PI * 2) / 3, tiltX: 0.12 },
  ];

  let vOffset = 0;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const mat = new THREE.Matrix4();
  const euler = new THREE.Euler();
  const v = new THREE.Vector3();

  for (const p of planes) {
    euler.set(p.tiltX, p.rotY, 0);
    mat.makeRotationFromEuler(euler);
    const corners = [
      [-hw, -hh, 0, 0, 0],
      [hw, -hh, 0, 1, 0],
      [hw, hh, 0, 1, 1],
      [-hw, hh, 0, 0, 1],
    ];
    for (const [cx, cy, cz, u, tv] of corners) {
      v.set(cx, cy, cz).applyMatrix4(mat);
      positions.push(v.x, v.y, v.z);
      const n = v.clone().add(new THREE.Vector3(0, h * 0.34, 0)).normalize();
      normals.push(n.x, n.y, n.z);
      uvs.push(u, tv);
    }
    indices.push(vOffset, vOffset + 1, vOffset + 2, vOffset, vOffset + 2, vOffset + 3);
    vOffset += 4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export function createPlateauCypress(THREE, materials, { height = 10.5, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'plateau_cypress_tree';

  const scale = height / 10.5;
  const trunkPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((hash1(seed * 3.1) - 0.5) * 0.55 * scale, height * 0.34, (hash1(seed * 4.7) - 0.5) * 0.55 * scale),
    new THREE.Vector3((hash1(seed * 6.3) - 0.5) * 0.65 * scale, height * 0.68, (hash1(seed * 8.1) - 0.5) * 0.65 * scale),
    new THREE.Vector3((hash1(seed * 9.7) - 0.5) * 0.45 * scale, height * 0.88, (hash1(seed * 11.3) - 0.5) * 0.45 * scale),
  ];
  const trunkCurve = new THREE.CatmullRomCurve3(trunkPts);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 12, 0.24 * scale, 7, false),
    materials.cypressBark
  );
  group.add(trunk);

  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + seed;
    const root = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * scale, 0.16 * scale, 0.85 * scale, 5),
      materials.cypressBark
    );
    root.position.set(Math.cos(a) * 0.28 * scale, 0.25 * scale, Math.sin(a) * 0.28 * scale);
    root.rotation.set(Math.sin(a) * 0.58, 0, -Math.cos(a) * 0.58);
    group.add(root);
  }

  const leafPts = [];
  const limbCount = 11;
  for (let b = 0; b < limbCount; b++) {
    const t = 0.28 + (b / (limbCount - 1)) * 0.64;
    const origin = trunkCurve.getPoint(t);
    const a = b * 2.39996 + seed * 1.9;
    const bLen = (2.25 - (t - 0.28) * 1.65) * scale;
    const tip = new THREE.Vector3(
      origin.x + Math.cos(a) * bLen,
      origin.y + (0.45 + hash1(seed + b * 7) * 0.65) * scale,
      origin.z + Math.sin(a) * bLen
    );
    const limb = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([origin, tip]), 6, 0.075 * scale, 5, false),
      materials.cypressBark
    );
    group.add(limb);

    for (let k = 0; k < 3; k++) {
      const f = 0.48 + k * 0.26;
      leafPts.push({
        x: origin.x + (tip.x - origin.x) * f + (hash1(seed + b * 11 + k) - 0.5) * 0.52 * scale,
        y: origin.y + (tip.y - origin.y) * f + 0.18 * scale,
        z: origin.z + (tip.z - origin.z) * f + (hash1(seed + b * 13 + k) - 0.5) * 0.52 * scale,
        s: (1.05 + (1 - t) * 0.52) * scale,
        sun: t,
      });
    }
  }
  const apex = trunkCurve.getPoint(1);
  for (let top = 0; top < 4; top++) {
    leafPts.push({
      x: apex.x + (hash1(seed * 23 + top) - 0.5) * 0.45 * scale,
      y: apex.y + (0.25 + top * 0.34) * scale,
      z: apex.z + (hash1(seed * 29 + top) - 0.5) * 0.45 * scale,
      s: (0.98 - top * 0.12) * scale,
      sun: 0.95,
    });
  }

  const cardGeo = createCrossedFoliageCardGeometry(THREE, 2.2, 1.95);
  const inst = new THREE.InstancedMesh(cardGeo, materials.cypressFoliageSpray, leafPts.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  leafPts.forEach((pt, idx) => {
    dummy.position.set(pt.x, pt.y, pt.z);
    dummy.rotation.set(
      (hash1(seed + idx * 3.1) - 0.5) * 0.35,
      hash1(seed + idx * 5.7) * Math.PI * 2,
      (hash1(seed + idx * 7.3) - 0.5) * 0.35
    );
    dummy.scale.set(pt.s, pt.s * 0.88, pt.s);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    col.setHSL(0.28 + (hash1(seed + idx * 9.1) - 0.5) * 0.04, 0.34, 0.34 + pt.sun * 0.14);
    inst.setColorAt(idx, col);
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  group.add(inst);

  return setShadows(group);
}

export function createQinghaiSpruce(THREE, materials, { height = 14.5, seed = 1 } = {}) {
  const group = new THREE.Group();
  group.name = 'qinghai_spruce_tree';
  const scale = height / 14.5;

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08 * scale, 0.28 * scale, height * 0.92, 7),
    materials.cypressBark
  );
  trunk.position.y = height * 0.46;
  group.add(trunk);

  const leafPts = [];
  const tiers = 9;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const ty = height * (0.20 + f * 0.72);
    const rad = (2.35 * (1 - f * 0.78) + 0.35) * scale;
    const count = Math.max(3, Math.round(7 - f * 4));
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + t * 0.68 + seed;
      leafPts.push({
        x: Math.cos(a) * rad * 0.78,
        y: ty + (hash1(seed + t * 11 + k) - 0.5) * 0.32 * scale,
        z: Math.sin(a) * rad * 0.78,
        s: (1.25 - f * 0.55) * scale,
        sun: f,
      });
    }
  }
  leafPts.push({ x: 0, y: height * 0.95, z: 0, s: 0.78 * scale, sun: 1.0 });

  const cardGeo = createCrossedFoliageCardGeometry(THREE, 2.15, 1.85);
  const inst = new THREE.InstancedMesh(cardGeo, materials.spruceFoliageSpray, leafPts.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  leafPts.forEach((pt, idx) => {
    dummy.position.set(pt.x, pt.y, pt.z);
    dummy.rotation.set(
      (hash1(seed + idx * 4.3) - 0.5) * 0.32,
      hash1(seed + idx * 6.1) * Math.PI * 2,
      (hash1(seed + idx * 8.9) - 0.5) * 0.32
    );
    dummy.scale.set(pt.s, pt.s * 0.92, pt.s);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    col.setHSL(0.36 + (hash1(seed + idx * 12.1) - 0.5) * 0.04, 0.32, 0.30 + pt.sun * 0.14);
    inst.setColorAt(idx, col);
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  group.add(inst);

  return setShadows(group);
}
