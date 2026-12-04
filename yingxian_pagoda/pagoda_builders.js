/**
 * Yingxian Wooden Pagoda (山西应县木塔 · 佛宫寺释迦塔 · 辽清宁二年 1056)
 * Museum-Grade Octagonal Liao-Dynasty Timber Architecture Builders
 *
 * Procedurally constructs the world's tallest & oldest pure-timber pagoda (67.31 m):
 *   1. Swept Concave Octagonal Roofs (`addOctagonalRoofAssembly`) with exact-surface 3D clay tile ribs,
 *      lotus drip-tile end-caps (`瓦当`), upturned diagonal hip-rafters (`翼角老角梁`),
 *      tiered glazed Liao ridge beasts (`仙人走兽`), and animated hanging bronze wind-bells (`风铎`)
 *   2. Monumental 54-Style Liao Dougong (`addOctagonalLiaoDougongAndRafters`) — 8-part face brackets
 *      (`柱头/补间铺作`) + true 45°-rotated monumental Corner Dougong Clusters (`转角铺作`) + double rafters
 *   3. Hidden Mezzanine Seismic Truss Core (`buildMezzanineTrussRing` — 明五暗四剪刀斜撑刚性环)
 *   4. Octagonal Pingzuo Balcony & `寻杖绞角造` Carved Timber Railings (`addOctagonalBalcony`)
 *   5. 11-Meter Golden Seated Sakyamuni Buddha (`buildSakyamuniBuddhaShrine`) with 48-petal lotus throne,
 *      draped kasaya robes, 3-layer flaming mandorla, flanking attendant Bodhisattvas & Five-Vessel Altar
 *   6. 14-Meter Sculpted Cast-Iron Spire (`buildIronPagodaSpire`) with 16-petal iron lotus base,
 *      flaming jewel fins, 8 catenary guy-chains with chain-bells & hip anchor bollards
 *   7. Two-Tier Carved Stone & Brick Sumeru Platform (`buildPagodaPlatformBase`) with Danbi cloud ramp,
 *      drum-stones (`抱鼓石`), lotus balustrades & corner rainwater gargoyles (`螭首`)
 */

const OCT_SIDES = 8;
const OCT_STEP = (Math.PI * 2) / OCT_SIDES;
const OCT_VERTEX_OFFSET = Math.PI / 8; // Vertices at 22.5°, 67.5°... so flat faces face N/S/E/W

function octVertex(radius, idx) {
  const a = idx * OCT_STEP + OCT_VERTEX_OFFSET;
  return [Math.sin(a) * radius, Math.cos(a) * radius];
}

function octFaceCenter(radius, faceIdx) {
  const a = faceIdx * OCT_STEP; // 0 = +Z (South), 2 = +X (East), 4 = -Z (North), 6 = -X (West)
  const apothem = radius * Math.cos(Math.PI / 8);
  return {
    x: Math.sin(a) * apothem,
    z: Math.cos(a) * apothem,
    angle: a,
    apothem,
    sideLen: 2 * radius * Math.sin(Math.PI / 8),
  };
}

/**
 * Exact surface point evaluator for an octagonal concave-swept Chinese roof face
 * (`f` ∈ [0..7], `u` ∈ [0..1] along edge, `v` ∈ [0..1] from eave to apex).
 */
function sampleOctRoofPoint({ outerR, innerR, height, sag, cornerLift, cornerFlare }, f, u, v) {
  const [bx0, bz0] = octVertex(outerR, f);
  const [bx1, bz1] = octVertex(outerR, (f + 1) % OCT_SIDES);
  const [tx0, tz0] = octVertex(innerR, f);
  const [tx1, tz1] = octVertex(innerR, (f + 1) % OCT_SIDES);

  const yCurve = Math.pow(v, 1.40 + sag);
  const flareScale = (1 - v) * (1 - v);
  const cornerFactor = Math.pow(Math.abs(u * 2 - 1), 2.3);
  const lift = flareScale * cornerLift * cornerFactor;

  const bx = bx0 + (bx1 - bx0) * u;
  const bz = bz0 + (bz1 - bz0) * u;
  const tx = tx0 + (tx1 - tx0) * u;
  const tz = tz0 + (tz1 - tz0) * u;

  let x = bx + (tx - bx) * v;
  let z = bz + (tz - bz) * v;
  const y = height * yCurve + lift;

  const rad = Math.hypot(x, z) || 1;
  const extraFlare = flareScale * cornerFlare * (0.28 + 0.72 * cornerFactor);
  x += (x / rad) * extraFlare;
  z += (z / rad) * extraFlare;

  return [x, y, z];
}

/**
 * Generates an octagonal concave-swept Chinese pagoda roof (八角举折飞檐裙顶 / 八角攒尖顶)
 * with upturned flying corners (`翼角起翘`) on all 8 hips.
 */
export function createOctagonalSweptRoofGeometry(THREE, {
  outerR = 16.5,
  innerR = 12.0,
  height = 3.2,
  sag = 0.24,
  cornerLift = 0.95,
  cornerFlare = 0.72,
  segU = 12,
  segV = 8,
  tileWrapU = 2.8,
  tileWrapV = 1.4,
} = {}) {
  const params = { outerR, innerR, height, sag, cornerLift, cornerFlare };
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;

  for (let f = 0; f < OCT_SIDES; f++) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const [x, y, z] = sampleOctRoofPoint(params, f, u, v);
        positions.push(x, y, z);
        uvs.push(u * tileWrapU, v * tileWrapV);
      }
    }

    const rowLen = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = vertOffset + iv * rowLen + iu;
        const b = a + 1;
        const c = a + rowLen;
        const d = c + 1;
        indices.push(a, c, d, a, d, b);
      }
    }
    vertOffset += (segV + 1) * rowLen;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Adds a museum-grade octagonal Liao roof tier:
 *   - Concave swept grey-tile roof shell + matching underside timber eaves soffit
 *   - 8 sculpted curved hip ridges (`垂脊`) + upturned corner dragon-head finials (`套兽`)
 *   - Ascending tiered glazed Liao ridge beasts (`仙人走兽` — 5–6 sculpted figurines per hip)
 *   - Exact-surface 3D clay barrel-tile ribs (`筒瓦垄`) & circular glazed drip-tile caps (`瓦当`)
 *   - Upturned diagonal corner hip-rafters (`翼角老角梁`) projecting beneath every flying corner
 *   - 8 sculpted hanging bronze wind-bells (`风铎`) with gilded Bodhi-leaf wind-catchers
 */
function addOctagonalRoofAssembly(THREE, parent, mats, {
  outerR,
  innerR,
  height,
  yBase,
  sag = 0.24,
  cornerLift = 0.95,
  cornerFlare = 0.72,
  ribsPerFace = 11,
  beastCount = 5,
  isCrown = false,
  windBellList = null,
} = {}) {
  const params = { outerR, innerR, height, sag, cornerLift, cornerFlare };
  const roofGeo = createOctagonalSweptRoofGeometry(THREE, {
    ...params,
    segU: isCrown ? 14 : 12,
    segV: isCrown ? 10 : 8,
    tileWrapU: Math.max(2.6, outerR * 0.24),
    tileWrapV: isCrown ? 2.6 : 1.5,
  });
  const roofMesh = new THREE.Mesh(roofGeo, mats.greyTile);
  roofMesh.position.y = yBase;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  parent.add(roofMesh);

  const sampleHipPoint = (v, idx) => {
    const [x, y, z] = sampleOctRoofPoint(params, idx, 0, v);
    return new THREE.Vector3(x, yBase + y + 0.14, z);
  };

  // 1. 8 Curved Sculpted Corner Hip Ridges (八条垂脊) + Celadon Ridge Fillet (绿琉璃脊线)
  const hipPts = [];
  for (let s = 0; s <= 10; s++) {
    hipPts.push(sampleHipPoint(s / 10, 0).sub(new THREE.Vector3(0, yBase, 0)));
  }
  const hipCurve = new THREE.CatmullRomCurve3(hipPts);
  const hipGeo = new THREE.TubeGeometry(hipCurve, 12, isCrown ? 0.21 : 0.16, 6, false);
  const hipCapGeo = new THREE.TubeGeometry(hipCurve, 12, isCrown ? 0.095 : 0.075, 5, false);
  const hipInst = new THREE.InstancedMesh(hipGeo, mats.greyRidge, OCT_SIDES);
  const hipCapInst = new THREE.InstancedMesh(hipCapGeo, mats.goldRidge, OCT_SIDES);

  // 2. Upturned Diagonal Corner Hip-Rafters (`翼角老角梁与仔角梁`) supporting each flying corner
  const cornerBeamLen = Math.max(2.2, (outerR - innerR) * 0.72);
  const cornerBeamGeo = new THREE.BoxGeometry(0.24, 0.28, cornerBeamLen);
  const cornerBeamInst = new THREE.InstancedMesh(cornerBeamGeo, mats.liaoTimber, OCT_SIDES);

  // 3. Ascending Tiered Glazed Liao Ridge Beasts (`仙人走兽`) along all 8 hip ridges!
  const bBodyGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.36, 6);
  const bHeadGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const totalBeasts = OCT_SIDES * beastCount;
  const greenBeasts = new THREE.InstancedMesh(bBodyGeo, mats.goldRidge, totalBeasts);
  const amberHeads = new THREE.InstancedMesh(bHeadGeo, mats.glazeAmber, totalBeasts);
  const finialGeo = new THREE.ConeGeometry(0.20, 0.64, 6);
  const finialInst = new THREE.InstancedMesh(finialGeo, mats.goldRidge, OCT_SIDES);

  // Sculpted Bronze Temple Wind-Bell template (flared fluted bell + suspension rod + gilded Bodhi leaf)
  const bellProfile = [
    new THREE.Vector2(0.03, 0.44),
    new THREE.Vector2(0.11, 0.38),
    new THREE.Vector2(0.15, 0.20),
    new THREE.Vector2(0.22, 0.02),
    new THREE.Vector2(0.19, 0.0),
  ];
  const bellGeo = new THREE.LatheGeometry(bellProfile, 10);
  const rodGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.42, 5);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0.18);
  leafShape.bezierCurveTo(0.16, 0.08, 0.14, -0.14, 0, -0.26);
  leafShape.bezierCurveTo(-0.14, -0.14, -0.16, 0.08, 0, 0.18);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.024, bevelEnabled: false });
  leafGeo.center();

  const dummy = new THREE.Object3D();
  let bIdx = 0;

  for (let k = 0; k < OCT_SIDES; k++) {
    const rotY = k * OCT_STEP;
    const vAng = k * OCT_STEP + OCT_VERTEX_OFFSET;

    dummy.position.set(0, yBase, 0);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    hipInst.setMatrixAt(k, dummy.matrix);

    dummy.position.set(0, yBase + 0.12, 0);
    dummy.updateMatrix();
    hipCapInst.setMatrixAt(k, dummy.matrix);

    // Diagonal corner beam underneath the flying corner
    const pCorner = sampleHipPoint(0.16, k);
    dummy.position.set(pCorner.x * 0.94, pCorner.y - 0.54, pCorner.z * 0.94);
    dummy.rotation.set(-0.26, vAng, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cornerBeamInst.setMatrixAt(k, dummy.matrix);

    // Upturned dragon-horn finial (`套兽 / 翘角脊兽`) right at the hip tip
    const tip = sampleHipPoint(0.02, k);
    dummy.position.set(tip.x, tip.y + 0.28, tip.z);
    dummy.rotation.set(0.32, vAng, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    finialInst.setMatrixAt(k, dummy.matrix);

    // Ascending line of sculpted glazed Liao beasts stepping up the curved hip ridge
    for (let b = 0; b < beastCount; b++) {
      const vt = 0.09 + b * 0.068;
      const pb = sampleHipPoint(vt, k);
      const sc = 1.0 - b * 0.08;
      dummy.position.set(pb.x, pb.y + 0.18 * sc, pb.z);
      dummy.rotation.set(0, vAng, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      greenBeasts.setMatrixAt(bIdx, dummy.matrix);

      dummy.position.set(pb.x, pb.y + 0.40 * sc, pb.z);
      dummy.updateMatrix();
      amberHeads.setMatrixAt(bIdx, dummy.matrix);
      bIdx++;
    }

    // Hanging sculpted bronze wind-bell (`风铎`) with gentle sway pivot!
    const bellTip = sampleHipPoint(0.0, k);
    const bellGroup = new THREE.Group();
    bellGroup.position.set(bellTip.x * 0.99, bellTip.y - 0.16, bellTip.z * 0.99);
    bellGroup.rotation.y = vAng;
    const rod = new THREE.Mesh(rodGeo, mats.castIron);
    rod.position.y = -0.18;
    const bell = new THREE.Mesh(bellGeo, mats.gildedBronze);
    bell.position.y = -0.68;
    const leaf = new THREE.Mesh(leafGeo, mats.gildedBronze);
    leaf.position.y = -0.96;
    bellGroup.add(rod, bell, leaf);
    bellGroup.userData.phase = k * 0.85 + yBase * 0.17;
    parent.add(bellGroup);
    if (windBellList) windBellList.push(bellGroup);
  }

  for (const inst of [hipInst, hipCapInst, cornerBeamInst, finialInst, greenBeasts, amberHeads]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // 4. Exact-Surface 3D Clay Tile Ribs (`筒瓦垄`) & Circular Glazed Drip-Tile End-Caps (`瓦当`)
  // Because the roof is 8-fold symmetric, we build exact swept ribs for Face 0 and rotate-instance 8×!
  const ribGeos = [];
  const capPositions = [];
  for (let r = 0; r < ribsPerFace; r++) {
    const u = (r + 0.5) / ribsPerFace;
    const pts = [];
    const segs = isCrown ? 8 : 6;
    for (let s = 0; s <= segs; s++) {
      const v = s / segs;
      const [rx, ry, rz] = sampleOctRoofPoint(params, 0, u, v);
      pts.push(new THREE.Vector3(rx, ry + 0.08, rz));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    ribGeos.push(new THREE.TubeGeometry(curve, segs, 0.062, 5, false));

    // Eave drip-tile cap (`瓦当`) sitting cleanly at v = 0 on Face 0
    const [cx, cy, cz] = sampleOctRoofPoint(params, 0, u, 0);
    capPositions.push([cx, cy, cz]);
  }

  // Merge Face 0's exact swept ribs into 1 BufferGeometry, then instance 8× around the octagon!
  const mergedPos = [];
  const mergedNorm = [];
  const mergedIdx = [];
  let vOff = 0;
  for (const rg of ribGeos) {
    const pAttr = rg.getAttribute('position');
    const nAttr = rg.getAttribute('normal');
    const idx = rg.getIndex();
    for (let i = 0; i < pAttr.count; i++) {
      mergedPos.push(pAttr.getX(i), pAttr.getY(i), pAttr.getZ(i));
      mergedNorm.push(nAttr.getX(i), nAttr.getY(i), nAttr.getZ(i));
    }
    for (let i = 0; i < idx.count; i++) {
      mergedIdx.push(idx.getX(i) + vOff);
    }
    vOff += pAttr.count;
    rg.dispose();
  }
  const faceRibsGeo = new THREE.BufferGeometry();
  faceRibsGeo.setAttribute('position', new THREE.Float32BufferAttribute(mergedPos, 3));
  faceRibsGeo.setAttribute('normal', new THREE.Float32BufferAttribute(mergedNorm, 3));
  faceRibsGeo.setIndex(mergedIdx);

  const faceRibsInst = new THREE.InstancedMesh(faceRibsGeo, mats.greyRidge, OCT_SIDES);
  const wadangGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 8);
  wadangGeo.rotateX(Math.PI * 0.5);
  const wadangInst = new THREE.InstancedMesh(wadangGeo, mats.goldRidge, OCT_SIDES * ribsPerFace);

  let wIdx = 0;
  for (let f = 0; f < OCT_SIDES; f++) {
    const rotY = f * OCT_STEP;
    dummy.position.set(0, yBase, 0);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    faceRibsInst.setMatrixAt(f, dummy.matrix);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    for (let r = 0; r < ribsPerFace; r++) {
      const [lx, ly, lz] = capPositions[r];
      const wx = lx * cos + lz * sin;
      const wz = -lx * sin + lz * cos;
      dummy.position.set(wx, yBase + ly + 0.05, wz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wadangInst.setMatrixAt(wIdx++, dummy.matrix);
    }
  }
  for (const inst of [faceRibsInst, wadangInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }
}

/**
 * Adds Monumental 54-Style Liao Dougong Brackets (`斗拱博物馆`):
 *   - 8-Part Sculpted Face Brackets (`柱头铺作` & `补间铺作`: 坐斗/泥道拱/慢拱/双华拱/双下昂/耍头/令拱)
 *   - Continuous Octagonal Eave Purlin Beam (`撩檐枋`) locking all brackets together
 *   - True 45°-Rotated Monumental Corner Dougong Clusters (`转角铺作` — lotus-like corner blossoms
 *     with diagonal cantilevered `抹角角昂` on all 8 octagonal vertices!)
 *   - Double-Layer Exposed Rafters (`圆檐椽` + `方飞椽`) with corner radial fan rafters (`扇形放射椽`)
 */
function addOctagonalLiaoDougongAndRafters(THREE, parent, mats, {
  radius,
  yBase,
  bracketH = 1.48,
  overhang = 2.7,
  clustersPerFace = 5,
  includeRafters = true,
} = {}) {
  const dummy = new THREE.Object3D();
  const totalClusters = OCT_SIDES * clustersPerFace;

  // 8-Part Authentic Monumental Liao Face Dougong
  const capGeo = new THREE.CylinderGeometry(0.32, 0.24, bracketH * 0.24, 4); // Beveled 栌斗
  capGeo.rotateY(Math.PI * 0.25);
  const nidaoGeo = new THREE.BoxGeometry(1.18, bracketH * 0.20, 0.36);      // 泥道拱
  const manGeo = new THREE.BoxGeometry(1.62, bracketH * 0.18, 0.34);        // 慢拱
  const hua1Geo = new THREE.BoxGeometry(0.36, bracketH * 0.22, 1.05);       // 第一跳华拱
  const hua2Geo = new THREE.BoxGeometry(0.34, bracketH * 0.22, 1.48);       // 第二跳华拱
  const ang1Geo = new THREE.BoxGeometry(0.28, bracketH * 0.20, 1.78);       // 下昂
  const lingGeo = new THREE.BoxGeometry(1.38, bracketH * 0.18, 0.30);       // 外拽令拱
  const tipGeo = new THREE.BoxGeometry(0.38, bracketH * 0.22, 0.44);        // 耍头

  const capInst = new THREE.InstancedMesh(capGeo, mats.liaoTimber, totalClusters);
  const nidaoInst = new THREE.InstancedMesh(nidaoGeo, mats.dougongBlueGreen, totalClusters);
  const manInst = new THREE.InstancedMesh(manGeo, mats.dougongOchre, totalClusters);
  const hua1Inst = new THREE.InstancedMesh(hua1Geo, mats.dougongBlueGreen, totalClusters);
  const hua2Inst = new THREE.InstancedMesh(hua2Geo, mats.liaoTimber, totalClusters);
  const ang1Inst = new THREE.InstancedMesh(ang1Geo, mats.liaoTimber, totalClusters);
  const lingInst = new THREE.InstancedMesh(lingGeo, mats.dougongBlueGreen, totalClusters);
  const tipInst = new THREE.InstancedMesh(tipGeo, mats.dougongOchre, totalClusters);

  // Continuous Octagonal Eave Purlin (`撩檐枋`) running atop the outer bracket tips
  const purlinR = radius + overhang * 0.46;
  const purlinGeo = new THREE.TorusGeometry(purlinR * Math.cos(Math.PI / 8) * 1.04, 0.17, 6, OCT_SIDES);
  const purlin = new THREE.Mesh(purlinGeo, mats.liaoTimber);
  purlin.rotation.x = Math.PI * 0.5;
  purlin.rotation.z = OCT_VERTEX_OFFSET;
  purlin.position.y = yBase + bracketH * 0.90;
  parent.add(purlin);

  let idx = 0;
  for (let f = 0; f < OCT_SIDES; f++) {
    const face = octFaceCenter(radius, f);
    const nx = Math.sin(face.angle);
    const nz = Math.cos(face.angle);
    const tx = Math.cos(face.angle);
    const tz = -Math.sin(face.angle);
    const span = face.sideLen * 0.78;

    for (let c = 0; c < clustersPerFace; c++) {
      const frac = clustersPerFace === 1 ? 0 : (c / (clustersPerFace - 1) - 0.5);
      const bx = face.x + tx * (frac * span);
      const bz = face.z + tz * (frac * span);

      const place = (inst, out, yFrac, rx = 0) => {
        dummy.position.set(bx + nx * out, yBase + bracketH * yFrac, bz + nz * out);
        dummy.rotation.set(rx, face.angle, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      };

      place(capInst, 0.12, 0.14);
      place(nidaoInst, 0.24, 0.34);
      place(manInst, 0.32, 0.52);
      place(hua1Inst, 0.52, 0.46);
      place(hua2Inst, 0.84, 0.64);
      place(ang1Inst, 1.12, 0.76, -0.20);
      place(lingInst, 1.38, 0.82);
      place(tipInst, 1.68, 0.86);
      idx++;
    }
  }

  for (const inst of [capInst, nidaoInst, manInst, hua1Inst, hua2Inst, ang1Inst, lingInst, tipInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // TRUE 45°-ORIENTED MONUMENTAL CORNER DOUGONG CLUSTERS (`八角转角铺作`) at all 8 vertices!
  const cCapGeo = new THREE.CylinderGeometry(0.42, 0.30, bracketH * 0.28, 4);
  cCapGeo.rotateY(Math.PI * 0.25);
  const cCrossGeo = new THREE.BoxGeometry(1.75, bracketH * 0.22, 0.40);
  const cDiagAngGeo = new THREE.BoxGeometry(0.34, bracketH * 0.26, overhang * 0.96);
  const cTipGeo = new THREE.BoxGeometry(0.48, bracketH * 0.24, 0.56);

  const cCapInst = new THREE.InstancedMesh(cCapGeo, mats.liaoTimber, OCT_SIDES);
  const cCross1Inst = new THREE.InstancedMesh(cCrossGeo, mats.dougongBlueGreen, OCT_SIDES);
  const cCross2Inst = new THREE.InstancedMesh(cCrossGeo, mats.dougongOchre, OCT_SIDES);
  const cDiagInst = new THREE.InstancedMesh(cDiagAngGeo, mats.liaoTimber, OCT_SIDES);
  const cTipInst = new THREE.InstancedMesh(cTipGeo, mats.dougongOchre, OCT_SIDES);

  for (let k = 0; k < OCT_SIDES; k++) {
    const vAng = k * OCT_STEP + OCT_VERTEX_OFFSET;
    const [vx, vz] = octVertex(radius, k);
    const nx = Math.sin(vAng);
    const nz = Math.cos(vAng);

    dummy.position.set(vx + nx * 0.14, yBase + bracketH * 0.16, vz + nz * 0.14);
    dummy.rotation.set(0, vAng, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cCapInst.setMatrixAt(k, dummy.matrix);

    dummy.position.set(vx + nx * 0.42, yBase + bracketH * 0.42, vz + nz * 0.42);
    dummy.rotation.set(0, vAng, 0);
    dummy.updateMatrix();
    cCross1Inst.setMatrixAt(k, dummy.matrix);

    dummy.position.set(vx + nx * 0.72, yBase + bracketH * 0.64, vz + nz * 0.72);
    dummy.rotation.set(0, vAng + Math.PI * 0.5, 0);
    dummy.updateMatrix();
    cCross2Inst.setMatrixAt(k, dummy.matrix);

    // Massive diagonal corner cantilever beam (`抹角角昂`) shooting toward the flying roof corner
    dummy.position.set(vx + nx * (overhang * 0.50), yBase + bracketH * 0.78, vz + nz * (overhang * 0.50));
    dummy.rotation.set(-0.22, vAng, 0);
    dummy.updateMatrix();
    cDiagInst.setMatrixAt(k, dummy.matrix);

    dummy.position.set(vx + nx * (overhang * 0.88), yBase + bracketH * 0.90, vz + nz * (overhang * 0.88));
    dummy.rotation.set(0, vAng, 0);
    dummy.updateMatrix();
    cTipInst.setMatrixAt(k, dummy.matrix);
  }
  for (const inst of [cCapInst, cCross1Inst, cCross2Inst, cDiagInst, cTipInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // Exposed Double-Layer Eave Rafters (`圆檐椽` + upturned `方飞椽`)
  if (includeRafters) {
    const raftersPerFace = clustersPerFace * 3 + 4;
    const totalRafters = OCT_SIDES * raftersPerFace;
    const lowerRGeo = new THREE.CylinderGeometry(0.072, 0.072, overhang * 0.88, 6);
    lowerRGeo.rotateX(Math.PI * 0.5);
    const upperRGeo = new THREE.BoxGeometry(0.125, 0.16, overhang * 1.05);
    const lowerInst = new THREE.InstancedMesh(lowerRGeo, mats.rafterWood, totalRafters);
    const upperInst = new THREE.InstancedMesh(upperRGeo, mats.rafterWood, totalRafters);

    let rIdx = 0;
    for (let f = 0; f < OCT_SIDES; f++) {
      const face = octFaceCenter(radius, f);
      const nx = Math.sin(face.angle);
      const nz = Math.cos(face.angle);
      const tx = Math.cos(face.angle);
      const tz = -Math.sin(face.angle);
      const span = face.sideLen * 1.04;

      for (let r = 0; r < raftersPerFace; r++) {
        const frac = r / (raftersPerFace - 1) - 0.5;
        const cornerFan = frac * 0.18; // subtle fan radiation near the octagonal corners (`扇形翼角椽`)
        const bx = face.x + tx * (frac * span);
        const bz = face.z + tz * (frac * span);

        dummy.position.set(bx + nx * (overhang * 0.45), yBase + bracketH * 0.94, bz + nz * (overhang * 0.45));
        dummy.rotation.set(0.06, face.angle + cornerFan, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lowerInst.setMatrixAt(rIdx, dummy.matrix);

        dummy.position.set(bx + nx * (overhang * 0.55), yBase + bracketH * 1.08, bz + nz * (overhang * 0.55));
        dummy.rotation.set(-0.08 - Math.abs(frac) * 0.10, face.angle + cornerFan, 0);
        dummy.updateMatrix();
        upperInst.setMatrixAt(rIdx, dummy.matrix);
        rIdx++;
      }
    }
    for (const inst of [lowerInst, upperInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      parent.add(inst);
    }
  }
}

/**
 * Adds an octagonal Pingzuo Balcony Deck & Authentic Song/Liao `寻杖绞角造` Carved Timber Balustrade
 * (`平坐勾栏`) around stories 2–5, with lotus-bud newel posts (`望柱`), pierced lattice spindles (`格心`),
 * and projecting upturned corner railing tails (`翠尾`).
 */
function addOctagonalBalcony(THREE, parent, mats, {
  radius,
  yDeck,
  balconyOut = 1.52,
} = {}) {
  const balR = radius + balconyOut;

  // Molded octagonal timber deck slab + carved edge fascia
  const deckGeo = new THREE.CylinderGeometry(balR, balR - 0.16, 0.36, OCT_SIDES);
  deckGeo.rotateY(OCT_VERTEX_OFFSET);
  const deck = new THREE.Mesh(deckGeo, mats.liaoTimber);
  deck.position.y = yDeck - 0.18;
  deck.receiveShadow = true;
  parent.add(deck);

  // Supporting Pingzuo Dougong brackets beneath the balcony deck
  addOctagonalLiaoDougongAndRafters(THREE, parent, mats, {
    radius: radius + 0.1,
    yBase: yDeck - 1.18,
    bracketH: 0.98,
    overhang: balconyOut,
    clustersPerFace: 4,
    includeRafters: false,
  });

  // Carved Cinnabar Wooden Balustrade (`寻杖绞角造勾栏`) on all 8 faces
  const railH = 1.08;
  const dummy = new THREE.Object3D();
  const postsPerFace = 5;
  const spindlesPerFace = 16;

  const postGeo = new THREE.BoxGeometry(0.18, railH + 0.24, 0.18);
  const lotusCapGeo = new THREE.CylinderGeometry(0.06, 0.13, 0.22, 8);
  const spindleGeo = new THREE.BoxGeometry(0.065, railH * 0.42, 0.065);
  const diagSpindleGeo = new THREE.BoxGeometry(0.055, 0.42, 0.055);

  const postInst = new THREE.InstancedMesh(postGeo, mats.lacquerColumn, OCT_SIDES * postsPerFace);
  const capInst = new THREE.InstancedMesh(lotusCapGeo, mats.dougongOchre, OCT_SIDES * postsPerFace);
  const spindleInst = new THREE.InstancedMesh(spindleGeo, mats.liaoTimber, OCT_SIDES * spindlesPerFace);
  const diagInst = new THREE.InstancedMesh(diagSpindleGeo, mats.dougongOchre, OCT_SIDES * 8);

  let pIdx = 0;
  let sIdx = 0;
  let dIdx = 0;
  for (let f = 0; f < OCT_SIDES; f++) {
    const face = octFaceCenter(balR - 0.12, f);
    const tx = Math.cos(face.angle);
    const tz = -Math.sin(face.angle);

    // Top projecting handrail (`寻杖` slightly wider at ends for `翠尾`), middle `盆唇`, lower dado (`地栿`)
    for (const [ry, rh, rt, extraLen] of [
      [railH * 0.96, 0.11, 0.22, 0.42],
      [railH * 0.58, 0.09, 0.14, 0.10],
      [railH * 0.14, 0.20, 0.16, 0.08],
    ]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(face.sideLen + extraLen, rh, rt),
        ry > railH * 0.5 ? mats.lacquerColumn : mats.liaoTimber
      );
      bar.position.set(face.x, yDeck + ry, face.z);
      bar.rotation.y = face.angle;
      parent.add(bar);
    }

    // Newel posts + gilded lotus-bud finials (`莲花望柱`)
    for (let k = 0; k < postsPerFace; k++) {
      const frac = k / (postsPerFace - 1) - 0.5;
      const px = face.x + tx * (frac * face.sideLen);
      const pz = face.z + tz * (frac * face.sideLen);
      dummy.position.set(px, yDeck + (railH + 0.24) * 0.5, pz);
      dummy.rotation.set(0, face.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(pIdx, dummy.matrix);

      dummy.position.set(px, yDeck + railH + 0.34, pz);
      dummy.updateMatrix();
      capInst.setMatrixAt(pIdx, dummy.matrix);
      pIdx++;
    }

    // Fine vertical pierced wooden mullions (`寻杖直棂`)
    for (let s = 0; s < spindlesPerFace; s++) {
      const frac = (s + 0.5) / spindlesPerFace - 0.5;
      const sx = face.x + tx * (frac * (face.sideLen - 0.35));
      const sz = face.z + tz * (frac * (face.sideLen - 0.35));
      dummy.position.set(sx, yDeck + railH * 0.77, sz);
      dummy.rotation.set(0, face.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      spindleInst.setMatrixAt(sIdx++, dummy.matrix);
    }

    // Carved lower diamond `斗子蜀柱` lattice crosses in the 4 rail bays
    for (let b = 0; b < 4; b++) {
      const frac = (b + 0.5) / 4 - 0.5;
      const bx = face.x + tx * (frac * (face.sideLen - 0.2));
      const bz = face.z + tz * (frac * (face.sideLen - 0.2));
      for (const sign of [-1, 1]) {
        dummy.position.set(bx, yDeck + railH * 0.36, bz);
        dummy.rotation.set(0, face.angle, sign * 0.68);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        diagInst.setMatrixAt(dIdx++, dummy.matrix);
      }
    }
  }
  for (const inst of [postInst, capInst, spindleInst, diagInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }
}

/**
 * Builds a Hidden Mezzanine Seismic Truss Story (`暗层斜撑刚性环`) —
 * the engineering secret behind Yingxian Pagoda's 970-year earthquake survival ("明五暗四")!
 * Contains 24 outer columns, 8 inner core columns, double ring beams, radial tie-beams (`穿插枋`),
 * and 3D diagonal X-bracing trusses (`剪刀斜撑`)!
 */
function buildMezzanineTrussRing(THREE, mats, {
  outerR,
  innerR,
  yBottom,
  height = 2.6,
} = {}) {
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();

  // Inner octagonal structural core wall
  const coreGeo = new THREE.CylinderGeometry(innerR, innerR, height, OCT_SIDES, 1, true);
  coreGeo.rotateY(OCT_VERTEX_OFFSET);
  const coreWall = new THREE.Mesh(coreGeo, mats.limePlaster);
  coreWall.position.y = yBottom + height * 0.5;
  g.add(coreWall);

  // 24 Outer Mezzanine Columns + 8 Inner Core Columns
  const colGeo = new THREE.CylinderGeometry(0.24, 0.26, height, 8);
  const colInst = new THREE.InstancedMesh(colGeo, mats.darkTimber, OCT_SIDES * 4);

  // Diagonal X-Bracing Timber Struts (`暗层剪刀斜撑`) on every octagonal face
  const face0 = octFaceCenter(outerR - 0.35, 0);
  const bayW = face0.sideLen / 3;
  const diagLen = Math.hypot(bayW, height * 0.88);
  const diagAngle = Math.atan2(height * 0.88, bayW);
  const braceGeo = new THREE.BoxGeometry(diagLen, 0.23, 0.23);
  const braceInst = new THREE.InstancedMesh(braceGeo, mats.darkTimber, OCT_SIDES * 6);

  // Radial Tie-Beams (`径向穿插大枋`) locking outer ring to inner core at all 8 vertices
  const radialLen = Math.max(2.0, outerR - innerR);
  const radGeo = new THREE.BoxGeometry(0.26, 0.32, radialLen);
  const radInst = new THREE.InstancedMesh(radGeo, mats.liaoTimber, OCT_SIDES);

  let cIdx = 0;
  let bIdx = 0;
  for (let f = 0; f < OCT_SIDES; f++) {
    const face = octFaceCenter(outerR - 0.35, f);
    const tx = Math.cos(face.angle);
    const tz = -Math.sin(face.angle);

    for (let k = 0; k < 3; k++) {
      const frac = (k - 1) * (1 / 3);
      dummy.position.set(face.x + tx * (frac * face.sideLen), yBottom + height * 0.5, face.z + tz * (frac * face.sideLen));
      dummy.rotation.set(0, face.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      colInst.setMatrixAt(cIdx++, dummy.matrix);
    }

    const [ix, iz] = octVertex(innerR + 0.15, f);
    dummy.position.set(ix, yBottom + height * 0.5, iz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    colInst.setMatrixAt(cIdx++, dummy.matrix);

    // Radial tie-beam connecting vertex f of inner core to outer ring
    const vAng = f * OCT_STEP + OCT_VERTEX_OFFSET;
    const midR = (outerR + innerR) * 0.5;
    dummy.position.set(Math.sin(vAng) * midR, yBottom + height * 0.72, Math.cos(vAng) * midR);
    dummy.rotation.set(0, vAng, 0);
    dummy.updateMatrix();
    radInst.setMatrixAt(f, dummy.matrix);

    // 3 X-brace pairs across the 3 bays of each face
    for (let b = -1; b <= 1; b++) {
      const bx = face.x + tx * (b * bayW);
      const bz = face.z + tz * (b * bayW);
      for (const sign of [-1, 1]) {
        dummy.position.set(bx, yBottom + height * 0.5, bz);
        dummy.rotation.set(0, face.angle, sign * diagAngle);
        dummy.updateMatrix();
        braceInst.setMatrixAt(bIdx++, dummy.matrix);
      }
    }
  }

  for (const ry of [yBottom + 0.18, yBottom + height - 0.18]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(outerR * 0.94, 0.24, 6, OCT_SIDES), mats.liaoTimber);
    ring.rotation.x = Math.PI * 0.5;
    ring.rotation.z = OCT_VERTEX_OFFSET;
    ring.position.y = ry;
    g.add(ring);
  }

  for (const inst of [colInst, braceInst, radInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    g.add(inst);
  }

  return g;
}

/**
 * Builds the Iconic 11-Meter Golden Seated Sakyamuni Buddha (辽代十一米释迦牟尼大佛):
 *   - Multi-tier Sculpted Octagonal Sumeru Pedestal with 8 corner gilded pillars
 *   - 48 Instanced 3D Upturned & Downturned Golden Lotus Petals (`仰覆莲花宝座`)
 *   - Sculpted Golden Seated Sakyamuni with draped crimson-and-gold kasaya robe (`通肩袈裟`),
 *     Abhaya & Varada mudra hands (`施无畏印 / 与愿印`), serene facial contour, elongated earlobes,
 *     forehead urna jewel (`白毫`), and lapis-blue spiral curls (`螺髻` & `肉髻`)
 *   - Triple-Layer Flaming Mandorla Halo (`三重火焰背光`) with 22 sculpted flame tongues
 *   - Flanking Pair of Standing Attendant Bodhisattvas (`胁侍菩萨`) & Five-Vessel Sacrificial Altar (`五供`)
 */
export function buildSakyamuniBuddhaShrine(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'sakyamuni_golden_buddha_11m';
  const dummy = new THREE.Object3D();

  // 1. Carved Octagonal Sumeru Pedestal (`八角须弥莲花座`, H = 2.8m)
  const pedLower = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.5, 0.65, OCT_SIDES), mats.whiteMarble);
  pedLower.rotation.y = OCT_VERTEX_OFFSET;
  pedLower.position.y = 0.325;
  const pedMolding = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.0, 0.35, OCT_SIDES), mats.marbleRelief);
  pedMolding.rotation.y = OCT_VERTEX_OFFSET;
  pedMolding.position.y = 0.82;
  const pedWaist = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.25, 0.96, OCT_SIDES), mats.liaoTimber);
  pedWaist.rotation.y = OCT_VERTEX_OFFSET;
  pedWaist.position.y = 1.48;
  const pedUpper = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 3.15, 0.42, OCT_SIDES), mats.marbleRelief);
  pedUpper.rotation.y = OCT_VERTEX_OFFSET;
  pedUpper.position.y = 2.15;
  const lotusCore = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 2.95, 0.56, 20), mats.gildedBronze);
  lotusCore.position.y = 2.55;
  g.add(pedLower, pedMolding, pedWaist, pedUpper, lotusCore);

  // 8 Miniature Gilded Corner Pillars bracing the Sumeru pedestal waist
  const miniColGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.96, 8);
  const miniColInst = new THREE.InstancedMesh(miniColGeo, mats.gildedBronze, OCT_SIDES);
  for (let k = 0; k < OCT_SIDES; k++) {
    const [vx, vz] = octVertex(3.32, k);
    dummy.position.set(vx, 1.48, vz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    miniColInst.setMatrixAt(k, dummy.matrix);
  }
  miniColInst.instanceMatrix.needsUpdate = true;
  miniColInst.computeBoundingSphere();
  g.add(miniColInst);

  // 48 Sculpted 3D Golden Lotus Petals (`24 仰莲瓣 + 24 覆莲瓣`) ringing the throne!
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.38, 0.16, 0.42, 0.65, 0, 0.96);
  petalShape.bezierCurveTo(-0.42, 0.65, -0.38, 0.16, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.10, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  petalGeo.center();
  const petalInst = new THREE.InstancedMesh(petalGeo, mats.gildedBronze, 48);
  let pIdx = 0;
  for (let ring = 0; ring < 2; ring++) {
    const isUp = ring === 0;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2 + (isUp ? 0 : Math.PI / 24);
      const r = isUp ? 3.38 : 3.56;
      dummy.position.set(Math.sin(a) * r, isUp ? 2.74 : 2.18, Math.cos(a) * r);
      dummy.rotation.set(isUp ? 0.34 : Math.PI - 0.36, a, 0);
      dummy.scale.set(0.88, 0.85, 0.9);
      dummy.updateMatrix();
      petalInst.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  petalInst.instanceMatrix.needsUpdate = true;
  petalInst.computeBoundingSphere();
  g.add(petalInst);

  // 2. Sculpted 11-Meter Golden Seated Sakyamuni Buddha (`释迦牟尼坐像`)
  // Lotus-crossed legs & flowing robe apron over the throne front
  const lap = new THREE.Mesh(new THREE.SphereGeometry(2.75, 20, 14), mats.buddhaCrimsonRobe);
  lap.scale.set(1.22, 0.50, 0.94);
  lap.position.set(0, 3.36, 0.25);

  const kneeFold = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.48, 10, 22, Math.PI), mats.gildedBronze);
  kneeFold.rotation.set(Math.PI * 0.5, 0, 0);
  kneeFold.position.set(0, 3.25, 0.48);

  const robeApron = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.65, 1.05, 14, 1, true, -Math.PI * 0.32, Math.PI * 0.64), mats.buddhaCrimsonRobe);
  robeApron.position.set(0, 2.72, 0.92);

  // Sculpted golden chest + layered diagonal crimson monastic kasaya drape (`通肩袈裟`)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.88, 3.45, 18), mats.gildedBronze);
  torso.scale.set(1.18, 1.0, 0.78);
  torso.position.set(0, 5.28, 0.05);

  const kasayaSash = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.26, 8, 22), mats.buddhaCrimsonRobe);
  kasayaSash.scale.set(1.06, 1.12, 0.76);
  kasayaSash.position.set(0, 5.45, 0.14);
  kasayaSash.rotation.set(0.22, 0, -0.58);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(1.88, 18, 14), mats.buddhaCrimsonRobe);
  shoulders.scale.set(1.24, 0.56, 0.76);
  shoulders.position.set(0, 6.72, 0.04);

  // Sculpted neck with three auspicious creases (`三道纹`)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.72, 14), mats.gildedBronze);
  neck.position.set(0, 7.34, 0.14);

  // Arms & Mudra Hands: Right raised in Abhaya (`施无畏印`), Left resting on knee in Varada (`与愿印`)
  const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 1.65, 12), mats.buddhaCrimsonRobe);
  rightUpperArm.position.set(1.75, 5.88, 0.28);
  rightUpperArm.rotation.set(-0.22, 0, -0.24);
  const rightForeArm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.32, 12), mats.gildedBronze);
  rightForeArm.position.set(1.62, 5.65, 1.08);
  rightForeArm.rotation.set(0.85, 0, 0.15);
  const rightPalm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.16), mats.gildedBronze);
  rightPalm.position.set(1.48, 6.18, 1.48);

  const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 1.75, 12), mats.buddhaCrimsonRobe);
  leftUpperArm.position.set(-1.72, 5.55, 0.32);
  leftUpperArm.rotation.set(0.28, 0, 0.26);
  const leftForeArm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.38, 12), mats.gildedBronze);
  leftForeArm.position.set(-1.26, 4.32, 1.02);
  leftForeArm.rotation.set(1.12, 0, -0.45);
  const leftPalm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.16), mats.gildedBronze);
  leftPalm.position.set(-0.85, 3.85, 1.56);
  leftPalm.rotation.x = 0.72;

  // Serene Golden Buddha Head, Elongated Earlobes (`垂耳`), Urna Forehead Jewel (`白毫`), & Lapis Hair (`螺髻`)
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.06, 20, 16), mats.gildedBronze);
  head.scale.set(0.92, 1.14, 0.96);
  head.position.set(0, 8.38, 0.18);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), mats.gildedBronze);
  nose.position.set(0, 8.32, 1.16);
  nose.rotation.x = 0.25;

  const urna = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), mats.lanternPaper);
  urna.position.set(0, 8.68, 1.12);

  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.88, 8), mats.gildedBronze);
    ear.position.set(dir * 0.98, 8.15, 0.16);
    ear.rotation.z = dir * 0.12;
    g.add(ear);
  }

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(1.04, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.50), mats.buddhaBlueHair);
  hairCap.scale.set(0.94, 1.08, 0.98);
  hairCap.position.set(0, 8.54, 0.12);

  const ushnisha = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 12), mats.buddhaBlueHair);
  ushnisha.position.set(0, 9.64, 0.10);

  const ushnishaJewel = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mats.gildedBronze);
  ushnishaJewel.position.set(0, 9.52, 0.58);

  // 3. Triple-Layer Sculpted Flaming Mandorla Halo (`三重火焰背光`) rising to 11.4m
  const outerHaloShape = new THREE.Shape();
  outerHaloShape.moveTo(0, 2.2);
  outerHaloShape.bezierCurveTo(3.9, 2.9, 4.1, 8.0, 0, 11.45);
  outerHaloShape.bezierCurveTo(-4.1, 8.0, -3.9, 2.9, 0, 2.2);
  const outerHaloGeo = new THREE.ExtrudeGeometry(outerHaloShape, { depth: 0.22, bevelEnabled: false });
  const outerHalo = new THREE.Mesh(outerHaloGeo, mats.gildedBronze);
  outerHalo.position.set(0, 0, -1.68);

  const innerMandorlaShape = new THREE.Shape();
  innerMandorlaShape.moveTo(0, 2.7);
  innerMandorlaShape.bezierCurveTo(2.9, 3.3, 3.0, 7.6, 0, 10.45);
  innerMandorlaShape.bezierCurveTo(-3.0, 7.6, -2.9, 3.3, 0, 2.7);
  const innerMandorlaGeo = new THREE.ExtrudeGeometry(innerMandorlaShape, { depth: 0.16, bevelEnabled: false });
  const innerMandorla = new THREE.Mesh(innerMandorlaGeo, mats.buddhaCrimsonRobe);
  innerMandorla.position.set(0, 0, -1.46);

  const headHalo = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.14, 8, 28), mats.gildedBronze);
  headHalo.position.set(0, 8.48, -1.16);
  const innerHeadHalo = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.08, 6, 24), mats.gildedBronze);
  innerHeadHalo.position.set(0, 8.48, -1.10);

  // 22 Sculpted Flame Tongues (`火焰纹`) ringing the outer mandorla silhouette!
  const flameGeo = new THREE.ConeGeometry(0.28, 0.92, 5);
  const flameInst = new THREE.InstancedMesh(flameGeo, mats.gildedBronze, 22);
  for (let i = 0; i < 22; i++) {
    const t = i / 21; // -1..+1 around the arch
    const ang = -Math.PI * 0.44 + t * Math.PI * 0.88;
    const fx = Math.sin(ang) * (3.65 - Math.pow(Math.cos(ang), 2) * 0.45);
    const fy = 6.2 + Math.cos(ang) * 5.25;
    dummy.position.set(fx, fy, -1.56);
    dummy.rotation.set(0, 0, -ang * 0.85);
    dummy.scale.set(1, 0.95 + Math.cos(ang) * 0.35, 0.6);
    dummy.updateMatrix();
    flameInst.setMatrixAt(i, dummy.matrix);
  }
  flameInst.instanceMatrix.needsUpdate = true;
  flameInst.computeBoundingSphere();

  g.add(
    lap, kneeFold, robeApron, torso, kasayaSash, shoulders, neck,
    rightUpperArm, rightForeArm, rightPalm, leftUpperArm, leftForeArm, leftPalm,
    head, nose, urna, hairCap, ushnisha, ushnishaJewel,
    outerHalo, innerMandorla, headHalo, innerHeadHalo, flameInst
  );

  // 4. Pair of Standing Attendant Bodhisattvas (`胁侍菩萨`) flanking the 11m Buddha
  for (const dir of [-1, 1]) {
    const bg = new THREE.Group();
    const bPed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 1.35, 8), mats.whiteMarble);
    bPed.position.y = 0.675;
    const bLotus = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 0.42, 12), mats.gildedBronze);
    bLotus.position.y = 1.56;
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 3.15, 12), mats.gildedBronze);
    bBody.position.y = 3.35;
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mats.gildedBronze);
    bHead.position.y = 5.32;
    const bCrown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 8), mats.gildedBronze);
    bCrown.position.y = 5.88;
    const bHalo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 6, 18), mats.gildedBronze);
    bHalo.position.set(0, 5.36, -0.35);
    bg.add(bPed, bLotus, bBody, bHead, bCrown, bHalo);
    bg.position.set(dir * 4.75, 0, 1.25);
    bg.rotation.y = -dir * 0.24;
    g.add(bg);
  }

  // 5. Liao Vermilion Incense Altar (`供桌`) & Five Gilded Sacrificial Vessels (`五供`) in front of Buddha
  const altar = new THREE.Group();
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 1.45), mats.lacquerColumn);
  tableTop.position.y = 1.45;
  const tableApron = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.25, 1.18), mats.liaoTimber);
  tableApron.position.y = 0.72;
  const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 0.62, 12), mats.gildedBronze);
  censer.position.set(0, 1.88, 0);
  altar.add(tableTop, tableApron, censer);
  for (const dir of [-1, 1]) {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.82, 8), mats.gildedBronze);
    candle.position.set(dir * 1.15, 1.98, 0);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.lanternPaper);
    flame.position.set(dir * 1.15, 2.46, 0);
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.76, 10), mats.gildedBronze);
    vase.position.set(dir * 2.15, 1.95, 0);
    altar.add(candle, flame, vase);
  }
  altar.position.set(0, 0, 4.95);
  g.add(altar);

  return g;
}

/**
 * Builds the Iconic 14-Meter Sculpted Cast-Iron Pagoda Spire (`十四米辽代铁刹`):
 *   - Octagonal cast-iron base + 16 sculpted 3D iron upturned lotus petals (`铁仰莲`)
 *   - High-detail `LatheGeometry` profile: Sumeru -> `覆钵` alms bowl -> 7 crisp `相轮` honorific rings ->
 *     broad scalloped `宝盖` canopy -> flaming `宝珠` jewel & lightning rod
 *   - Openwork gilded flame-scroll fins (`火焰镂空耳`) around the pearl
 *   - 8 Sweeping Catenary Iron Guy-Chains (`八根防风铁链`) with hanging chain wind-bells & hip anchor bollards!
 */
export function buildIronPagodaSpire(THREE, mats, {
  crownCornerR = 12.2,
  crownCornerDrop = 6.2,
} = {}) {
  const g = new THREE.Group();
  g.name = 'iron_pagoda_spire_14m';
  const dummy = new THREE.Object3D();

  // Octagonal cast-iron foundation block gripping the octagonal roof apex
  const octBaseGeo = new THREE.CylinderGeometry(2.15, 2.55, 0.65, OCT_SIDES);
  octBaseGeo.rotateY(OCT_VERTEX_OFFSET);
  const octBase = new THREE.Mesh(octBaseGeo, mats.castIron);
  octBase.position.y = 0.22;
  g.add(octBase);

  // High-detail Sculpted LatheGeometry Cast-Iron Spire Profile (H = 12.6m above crown)
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(2.15, 0.0),
    new THREE.Vector2(1.88, 0.58),
    new THREE.Vector2(2.02, 1.08), // Upright lotus collar (`仰莲座`)
    new THREE.Vector2(1.22, 1.52), // Sculpted waist
    new THREE.Vector2(1.64, 2.22), // Alms bowl dome (`覆钵`)
    new THREE.Vector2(1.52, 2.92),
    new THREE.Vector2(0.82, 3.45), // Neck beneath honorific rings
    // 7 Crisp Stacked Buddhist Honorific Rings (`七重相轮`)
    new THREE.Vector2(1.26, 3.74),
    new THREE.Vector2(0.66, 3.96),
    new THREE.Vector2(1.16, 4.30),
    new THREE.Vector2(0.62, 4.52),
    new THREE.Vector2(1.06, 4.86),
    new THREE.Vector2(0.58, 5.08),
    new THREE.Vector2(0.96, 5.42),
    new THREE.Vector2(0.54, 5.64),
    new THREE.Vector2(0.88, 5.98),
    new THREE.Vector2(0.50, 6.20),
    new THREE.Vector2(0.80, 6.54),
    new THREE.Vector2(0.46, 6.76),
    new THREE.Vector2(0.72, 7.06),
    new THREE.Vector2(0.42, 7.26),
    // Broad Scalloped Sacred Canopy (`铁宝盖`) & Jewel Flame Finial (`火焰宝珠`)
    new THREE.Vector2(1.42, 7.65),
    new THREE.Vector2(1.28, 7.82),
    new THREE.Vector2(0.42, 8.10),
    new THREE.Vector2(0.68, 8.75), // Moon-sun flame orb
    new THREE.Vector2(0.32, 9.55),
    new THREE.Vector2(0.16, 10.95),
    new THREE.Vector2(0.03, 12.6), // Lightning-rod tip (`刹尖`)
  ];
  const spireGeo = new THREE.LatheGeometry(pts, 24);
  const spireMesh = new THREE.Mesh(spireGeo, mats.castIron);
  spireMesh.castShadow = true;
  g.add(spireMesh);

  // 16 Sculpted 3D Iron Upturned Lotus Petals (`铁仰莲`) encircling the spire base!
  const ironPetalGeo = new THREE.ConeGeometry(0.34, 0.88, 5);
  const ironPetalInst = new THREE.InstancedMesh(ironPetalGeo, mats.castIron, 16);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 1.98, 0.96, Math.cos(a) * 1.98);
    dummy.rotation.set(0.38, a, 0);
    dummy.scale.set(1, 1, 0.45);
    dummy.updateMatrix();
    ironPetalInst.setMatrixAt(k, dummy.matrix);
  }
  ironPetalInst.instanceMatrix.needsUpdate = true;
  ironPetalInst.computeBoundingSphere();
  g.add(ironPetalInst);

  // Gilded Sacred Flame Pearl & Openwork Scroll Fins (`火焰镂空耳`) near apex
  const topPearl = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), mats.gildedBronze);
  topPearl.position.y = 8.78;
  g.add(topPearl);
  for (let k = 0; k < 4; k++) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.065, 6, 14, Math.PI * 1.2), mats.gildedBronze);
    fin.position.y = 8.85;
    fin.rotation.y = (k / 4) * Math.PI * 2;
    g.add(fin);
  }

  // 8 Sweeping Catenary Cast-Iron Guy-Chains (`八根防风铁链`) + Canopy Hooks + Hip Anchor Bollards + Mid-Chain Bells!
  const anchorStartY = 7.62;
  const chainPts = [];
  const [vx0, vz0] = octVertex(crownCornerR, 0);
  const [sx0, sz0] = octVertex(1.36, 0);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = sx0 + (vx0 - sx0) * t;
    const z = sz0 + (vz0 - sz0) * t;
    const sagDrop = Math.sin(t * Math.PI) * 1.55;
    const y = anchorStartY + (-crownCornerDrop - anchorStartY) * t - sagDrop;
    chainPts.push(new THREE.Vector3(x, y, z));
  }
  const chainCurve = new THREE.CatmullRomCurve3(chainPts);
  const chainGeo = new THREE.TubeGeometry(chainCurve, 16, 0.062, 6, false);
  const chainInst = new THREE.InstancedMesh(chainGeo, mats.castIron, OCT_SIDES);

  const anchorPostGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.78, 8);
  const anchorInst = new THREE.InstancedMesh(anchorPostGeo, mats.castIron, OCT_SIDES);
  const chainBellGeo = new THREE.ConeGeometry(0.13, 0.28, 6);
  const chainBellInst = new THREE.InstancedMesh(chainBellGeo, mats.gildedBronze, OCT_SIDES * 2);

  const midP1 = chainCurve.getPoint(0.32);
  const midP2 = chainCurve.getPoint(0.66);

  let cbIdx = 0;
  for (let k = 0; k < OCT_SIDES; k++) {
    const rotY = k * OCT_STEP;
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    chainInst.setMatrixAt(k, dummy.matrix);

    // Wrought-iron hip-ridge anchor bollard (`铁拉环柱`)
    const [ax, az] = octVertex(crownCornerR, k);
    dummy.position.set(ax, -crownCornerDrop + 0.22, az);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    anchorInst.setMatrixAt(k, dummy.matrix);

    // Two small gilded wind-bells suspended along each catenary iron chain
    for (const mp of [midP1, midP2]) {
      const wx = mp.x * cos + mp.z * sin;
      const wz = -mp.x * sin + mp.z * cos;
      dummy.position.set(wx, mp.y - 0.16, wz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      chainBellInst.setMatrixAt(cbIdx++, dummy.matrix);
    }
  }
  for (const inst of [chainInst, anchorInst, chainBellInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    g.add(inst);
  }

  return g;
}

/**
 * Builds the Two-Tier Carved Stone & Brick Sumeru Platform Base (`双层石砌须弥台基`, H = 4.4m):
 *   - Lower Square Stone Terrace (38m × 38m) + Southern Moon Terrace (`南月台`) + Sumeru Moldings
 *   - Upper Octagonal Carved Brick & Stone Sumeru Base (R = 17.8m) with recessed `壶门` niches
 *   - Carved Stone Cloud-Lotus Danbi Ramps (`御路丹陛`) & Drum-Stones (`抱鼓石`) on both Southern Stairways
 *   - Sculpted Octagonal Stone Balustrades with Lotus-Bud Newels (`莲花望柱`) & Corner Gargoyles (`螭首`)
 */
export function buildPagodaPlatformBase(THREE, mats) {
  const g = new THREE.Group();
  g.name = 'yingxian_two_tier_platform';
  const dummy = new THREE.Object3D();

  // 1. Lower Square Stone Terrace (H = 2.0m) + Molded Sumeru Foot & Coping + Southern Moon Terrace
  const lowH = 2.0;
  const lowFoot = new THREE.Mesh(new THREE.BoxGeometry(39.0, 0.36, 39.0), mats.stoneBase);
  lowFoot.position.y = 0.18;
  const lowSq = new THREE.Mesh(new THREE.BoxGeometry(38.0, lowH - 0.62, 38.0), mats.whiteMarble);
  lowSq.position.y = 0.36 + (lowH - 0.62) * 0.5;
  lowSq.castShadow = true;
  lowSq.receiveShadow = true;
  const lowCoping = new THREE.Mesh(new THREE.BoxGeometry(38.8, 0.30, 38.8), mats.marbleRelief);
  lowCoping.position.y = lowH - 0.15;
  lowCoping.receiveShadow = true;
  g.add(lowFoot, lowSq, lowCoping);

  // Projecting South Moon Terrace (`南月台`) with molded coping & side stone railings
  const moonDeck = new THREE.Mesh(new THREE.BoxGeometry(16.4, lowH, 9.8), mats.whiteMarble);
  moonDeck.position.set(0, lowH * 0.5, 23.6);
  moonDeck.castShadow = true;
  moonDeck.receiveShadow = true;
  const moonCoping = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.28, 10.2), mats.marbleRelief);
  moonCoping.position.set(0, lowH - 0.14, 23.6);
  g.add(moonDeck, moonCoping);

  for (const dir of [-1, 1]) {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, 9.4), mats.marbleRelief);
    sideRail.position.set(dir * 8.0, lowH + 0.42, 23.6);
    g.add(sideRail);
  }

  // Lower Southern Stepped Stone Stairway + Central Carved Stone Danbi Cloud Ramp + Drum-Stones (`抱鼓石`)
  const lowSteps = 8;
  for (let s = 0; s < lowSteps; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(8.8, lowH / lowSteps, 0.56), mats.whiteMarble);
    step.position.set(0, (s + 0.5) * (lowH / lowSteps), 32.3 - s * 0.5);
    step.receiveShadow = true;
    g.add(step);
  }
  const lowDanbi = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 4.45), mats.danbiRelief);
  lowDanbi.position.set(0, lowH * 0.5 + 0.08, 30.45);
  lowDanbi.rotation.x = 0.44;
  g.add(lowDanbi);

  for (const dir of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.96, 4.75), mats.marbleRelief);
    rail.position.set(dir * 4.65, lowH * 0.5 + 0.36, 30.35);
    rail.rotation.x = 0.44;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.46, 12), mats.marbleRelief);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(dir * 4.65, 0.65, 32.55);
    g.add(rail, drum);
  }

  // 2. Upper Octagonal Carved Stone & Brick Sumeru Base (`上层八角须弥台基`, R = 17.8m, Y = 2.0 -> 4.4m)
  const upH = 2.4;
  const upR = 17.8;
  const upFootGeo = new THREE.CylinderGeometry(upR + 0.48, upR + 0.62, 0.46, OCT_SIDES);
  upFootGeo.rotateY(OCT_VERTEX_OFFSET);
  const upFoot = new THREE.Mesh(upFootGeo, mats.marbleRelief);
  upFoot.position.y = lowH + 0.23;

  const upBodyGeo = new THREE.CylinderGeometry(upR, upR + 0.12, upH - 0.84, OCT_SIDES);
  upBodyGeo.rotateY(OCT_VERTEX_OFFSET);
  const upBody = new THREE.Mesh(upBodyGeo, mats.greyBrick);
  upBody.position.y = lowH + 0.46 + (upH - 0.84) * 0.5;
  upBody.castShadow = true;
  upBody.receiveShadow = true;

  const upCapGeo = new THREE.CylinderGeometry(upR + 0.54, upR + 0.24, 0.40, OCT_SIDES);
  upCapGeo.rotateY(OCT_VERTEX_OFFSET);
  const upCap = new THREE.Mesh(upCapGeo, mats.marbleRelief);
  upCap.position.y = lowH + upH - 0.20;
  upCap.receiveShadow = true;

  g.add(upFoot, upBody, upCap);

  // Carved Stone Corner Rainwater Gargoyles (`八角螭首石排水槽`) projecting from the upper octagonal deck!
  const spoutGeo = new THREE.BoxGeometry(0.36, 0.26, 1.35);
  const spoutInst = new THREE.InstancedMesh(spoutGeo, mats.whiteMarble, OCT_SIDES);
  for (let k = 0; k < OCT_SIDES; k++) {
    const vAng = k * OCT_STEP + OCT_VERTEX_OFFSET;
    const [vx, vz] = octVertex(upR + 0.65, k);
    dummy.position.set(vx, lowH + upH - 0.24, vz);
    dummy.rotation.set(0.08, vAng, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    spoutInst.setMatrixAt(k, dummy.matrix);
  }
  spoutInst.instanceMatrix.needsUpdate = true;
  spoutInst.computeBoundingSphere();
  g.add(spoutInst);

  // Upper Octagonal Carved Stone Balustrades + Sculpted Lotus-Bud Newel Posts (`莲花望柱`)
  const topY = lowH + upH;
  const postPositions = [];
  for (let f = 0; f < OCT_SIDES; f++) {
    const face = octFaceCenter(upR - 0.16, f);
    const tx = Math.cos(face.angle);
    const tz = -Math.sin(face.angle);

    if (f === 0) {
      for (const side of [-1, 1]) {
        const segLen = (face.sideLen - 6.8) * 0.5;
        const cx = side * (3.4 + segLen * 0.5);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.90, 0.24), mats.marbleRelief);
        panel.position.set(face.x + cx, topY + 0.45, face.z);
        const railCap = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.1, 0.14, 0.34), mats.whiteMarble);
        railCap.position.set(face.x + cx, topY + 0.92, face.z);
        g.add(panel, railCap);
        postPositions.push([face.x + side * 3.4, face.z], [face.x + side * (face.sideLen * 0.5), face.z]);
      }
      continue;
    }

    const panel = new THREE.Mesh(new THREE.BoxGeometry(face.sideLen + 0.1, 0.90, 0.24), mats.marbleRelief);
    panel.position.set(face.x, topY + 0.45, face.z);
    panel.rotation.y = face.angle;
    const railCap = new THREE.Mesh(new THREE.BoxGeometry(face.sideLen + 0.16, 0.14, 0.34), mats.whiteMarble);
    railCap.position.set(face.x, topY + 0.92, face.z);
    railCap.rotation.y = face.angle;
    g.add(panel, railCap);

    for (let k = 0; k <= 4; k++) {
      const frac = k / 4 - 0.5;
      postPositions.push([face.x + tx * (frac * face.sideLen), face.z + tz * (frac * face.sideLen)]);
    }
  }

  const postGeo = new THREE.BoxGeometry(0.32, 1.24, 0.32);
  const capGeo = new THREE.CylinderGeometry(0.09, 0.22, 0.38, 8);
  const postInst = new THREE.InstancedMesh(postGeo, mats.whiteMarble, postPositions.length);
  const capInst = new THREE.InstancedMesh(capGeo, mats.marbleRelief, postPositions.length);
  postPositions.forEach(([px, pz], i) => {
    dummy.position.set(px, topY + 0.62, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, topY + 1.40, pz);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);
  });
  for (const inst of [postInst, capInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    g.add(inst);
  }

  // Upper Southern Stepped Stairway + Central Carved Stone Danbi Cloud Ramp + Drum-Stones
  const upSteps = 9;
  const fSouth = octFaceCenter(upR, 0);
  for (let s = 0; s < upSteps; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(6.4, upH / upSteps, 0.56), mats.whiteMarble);
    step.position.set(0, lowH + (s + 0.5) * (upH / upSteps), fSouth.z + 4.4 - s * 0.5);
    step.receiveShadow = true;
    g.add(step);
  }
  const upDanbi = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.24, 4.95), mats.danbiRelief);
  upDanbi.position.set(0, lowH + upH * 0.5 + 0.08, fSouth.z + 2.45);
  upDanbi.rotation.x = 0.48;
  g.add(upDanbi);

  for (const dir of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.98, 5.25), mats.marbleRelief);
    rail.position.set(dir * 3.45, lowH + upH * 0.5 + 0.36, fSouth.z + 2.35);
    rail.rotation.x = 0.48;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.42, 12), mats.marbleRelief);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(dir * 3.45, lowH + 0.58, fSouth.z + 4.65);
    g.add(rail, drum);
  }

  g.userData.totalHeight = topY;
  return g;
}

/**
 * Helper: Builds a 3D framed historical imperial plaque (`历代名匾`) with gilded sculpted border,
 * miniature protective timber canopy hood, and twin suspension rods.
 */
function buildFramedHistoricPlaque(THREE, mats, { title, isVertical = false }) {
  const pw = isVertical ? 1.62 : 3.55;
  const ph = isVertical ? 3.12 : 1.48;
  const pg = new THREE.Group();

  const frame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.30, ph + 0.30, 0.24), mats.gildedBronze);
  const backing = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.16, ph + 0.16, 0.26), mats.darkTimber);
  backing.position.z = -0.04;
  const faceMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(pw, ph),
    mats.getPlaque(title, { isVertical })
  );
  faceMesh.position.z = 0.13;

  // Miniature sloped protective plaque eaves-hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.52, 0.12, 0.48), mats.liaoTimber);
  hood.position.set(0, ph * 0.5 + 0.22, 0.12);
  hood.rotation.x = 0.24;

  // Twin gilded corner hanger bosses
  for (const dir of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), mats.castIron);
    rod.position.set(dir * (pw * 0.36), ph * 0.5 + 0.36, -0.02);
    pg.add(rod);
  }

  pg.add(frame, backing, faceMesh, hood);
  return pg;
}

/**
 * Helper: Builds one visible octagonal exterior story (`明层`) with:
 *   - Optional Pingzuo balcony & carved `寻杖绞角造` balustrade
 *   - 24 outer columns + 8 inner core columns with lotus-petal stone bases & carved `雀替` spandrels
 *   - Recessed 3D timber door/window frames, straight-mullion Liao lattice doors, lime-plaster bays
 *   - Song/Liao polychrome `阑额` architrave + protruding `普拍枋` cap beam
 *   - Optional interior golden miniature Buddha shrine on upper stories (2F–5F)
 *   - Monumental 54-style Liao face + 45° corner dougong brackets & double-layer rafters
 *   - Swept concave octagonal grey-tile roof with exact ribs, `瓦当`, ridge beasts & animated wind-bells
 */
function buildVisibleOctagonalStory(THREE, mats, {
  storyNum = 2,
  outerR = 13.6,
  innerR = 7.4,
  yBottom = 18.4,
  storyH = 5.4,
  roofH = 2.7,
  roofOverhang = 2.75,
  nextStoryR = 12.2,
  hasBalcony = true,
  hasOpenSouthPortal = false,
  isCrown = false,
  plaque = null,
  windBellList = null,
} = {}) {
  const g = new THREE.Group();
  g.name = `pagoda_visible_story_${storyNum}`;
  const dummy = new THREE.Object3D();

  // 1. Optional Pingzuo Balcony & Carved Wooden Balustrade (`二至五层平坐勾栏`)
  if (hasBalcony) {
    addOctagonalBalcony(THREE, g, mats, {
      radius: outerR,
      yDeck: yBottom,
      balconyOut: 1.52,
    });
  }

  // 2. Interior Octagonal Timber Floor Slab & Upper-Story Miniature Gilded Buddha Shrine (Stories 2–5)
  if (storyNum >= 2) {
    const floorGeo = new THREE.CylinderGeometry(outerR - 0.3, outerR - 0.3, 0.24, OCT_SIDES);
    floorGeo.rotateY(OCT_VERTEX_OFFSET);
    const floorSlab = new THREE.Mesh(floorGeo, mats.darkTimber);
    floorSlab.position.y = yBottom + 0.12;
    g.add(floorSlab);

    // Subtle Gilded Interior Sanctuary Buddha Statue seated at the center of Stories 2–5
    const miniPed = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 0.95, 8), mats.liaoTimber);
    miniPed.position.y = yBottom + 0.60;
    const miniBody = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.25, 10), mats.gildedBronze);
    miniBody.position.y = yBottom + 2.15;
    const miniHead = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mats.gildedBronze);
    miniHead.position.y = yBottom + 3.45;
    const miniHalo = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.08, 6, 16), mats.gildedBronze);
    miniHalo.position.set(0, yBottom + 3.25, -0.55);
    g.add(miniPed, miniBody, miniHead, miniHalo);
  }

  // 3. 24 Outer Columns + 8 Inner Core Columns + Lotus Plinths + Carved `雀替` Spandrel Brackets
  const colH = storyH;
  const colGeo = new THREE.CylinderGeometry(0.25, 0.30, colH, 12);
  const colBaseGeo = new THREE.CylinderGeometry(0.36, 0.48, 0.28, 12);
  const quetiGeo = new THREE.BoxGeometry(0.82, 0.36, 0.22);
  const colInst = new THREE.InstancedMesh(colGeo, mats.lacquerColumn, OCT_SIDES * 4);
  const colBaseInst = new THREE.InstancedMesh(colBaseGeo, mats.whiteMarble, OCT_SIDES * 3);
  const quetiInst = new THREE.InstancedMesh(quetiGeo, mats.dougongBlueGreen, OCT_SIDES * 6);
  colInst.castShadow = true;

  let cIdx = 0;
  let bIdx = 0;
  let qIdx = 0;
  for (let f = 0; f < OCT_SIDES; f++) {
    const face = octFaceCenter(outerR, f);
    const nx = Math.sin(face.angle);
    const nz = Math.cos(face.angle);
    const tx = Math.cos(face.angle);
    const tz = -Math.sin(face.angle);
    const bayW = face.sideLen / 3;

    // 3 outer columns per face (24 total per story!)
    for (let k = 0; k < 3; k++) {
      const frac = (k - 1) * (1 / 3);
      const cx = face.x + tx * (frac * face.sideLen);
      const cz = face.z + tz * (frac * face.sideLen);
      dummy.position.set(cx, yBottom + colH * 0.5, cz);
      dummy.rotation.set(0, face.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      colInst.setMatrixAt(cIdx++, dummy.matrix);

      dummy.position.set(cx, yBottom + 0.14, cz);
      dummy.updateMatrix();
      colBaseInst.setMatrixAt(bIdx++, dummy.matrix);

      // Pair of carved `雀替` spandrels flanking the top of each outer column
      for (const side of [-1, 1]) {
        dummy.position.set(cx + tx * (side * 0.42), yBottom + colH - 1.12, cz + tz * (side * 0.42));
        dummy.rotation.set(0, face.angle, 0);
        dummy.updateMatrix();
        quetiInst.setMatrixAt(qIdx++, dummy.matrix);
      }
    }

    // 1 inner core column at vertex f (8 inner ring columns forming the double-ring sleeve)
    const [ix, iz] = octVertex(innerR, f);
    dummy.position.set(ix, yBottom + colH * 0.5, iz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    colInst.setMatrixAt(cIdx++, dummy.matrix);

    // Wall infill across the 3 bays of each octagonal face
    const wallH = colH - 0.96;
    const wallY = yBottom + wallH * 0.5;
    const isCardinal = f % 2 === 0;

    // Left & Right side bays: Warm weathered Liao lime-plaster wall + raised wooden sill (`地栿`)
    for (const side of [-1, 1]) {
      const wx = face.x + tx * (side * bayW) - nx * 0.20;
      const wz = face.z + tz * (side * bayW) - nz * 0.20;
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.16, wallH, 0.34), mats.limePlaster);
      sideWall.position.set(wx, wallY, wz);
      sideWall.rotation.y = face.angle;
      sideWall.castShadow = true;
      sideWall.receiveShadow = true;
      g.add(sideWall);

      const sill = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.10, 0.24, 0.42), mats.liaoTimber);
      sill.position.set(wx, yBottom + 0.12, wz);
      sill.rotation.y = face.angle;
      g.add(sill);
    }

    // Center bay: Open southern portal on Story 1 (revealing 11m Sakyamuni Buddha),
    // or recessed 3D-framed straight-mullion Liao lattice doors on cardinal faces
    if (hasOpenSouthPortal && f === 0) {
      // Sculpted carved wooden portal surround + pair of ajar lattice sanctuary doors
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.1, 0.42, 0.52), mats.lacquerColumn);
      lintel.position.set(0, yBottom + wallH - 0.22, face.z - 0.18);
      g.add(lintel);
      for (const dir of [-1, 1]) {
        const ajar = new THREE.Mesh(new THREE.BoxGeometry(bayW * 0.44, wallH * 0.88, 0.16), mats.latticeDoor);
        ajar.position.set(dir * (bayW * 0.52), yBottom + wallH * 0.44, face.z - 0.92);
        ajar.rotation.y = dir * 0.88;
        g.add(ajar);
      }
    } else {
      const cx = face.x - nx * 0.24;
      const cz = face.z - nz * 0.24;
      const centerMat = isCardinal ? mats.latticeDoor : mats.limePlaster;
      const centerPanel = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.12, wallH, 0.28), centerMat);
      centerPanel.position.set(cx, wallY, cz);
      centerPanel.rotation.y = face.angle;
      g.add(centerPanel);

      // 3D Wooden Door Surround Frame (`门框与门槛`) on cardinal lattice doors
      if (isCardinal) {
        const thresh = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.04, 0.26, 0.44), mats.darkTimber);
        thresh.position.set(face.x - nx * 0.14, yBottom + 0.13, face.z - nz * 0.14);
        thresh.rotation.y = face.angle;
        const headBar = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.04, 0.24, 0.42), mats.lacquerColumn);
        headBar.position.set(face.x - nx * 0.14, yBottom + wallH - 0.12, face.z - nz * 0.14);
        headBar.rotation.y = face.angle;
        g.add(thresh, headBar);
      }
    }

    // Song/Liao Polychrome Architrave (`阑额`) + Protruding Cap Beam (`普拍枋`) across top of each face
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(face.sideLen + 0.12, 0.92, 0.44), mats.hexiFrieze);
    frieze.position.set(face.x, yBottom + colH - 0.52, face.z);
    frieze.rotation.y = face.angle;

    const pupaifang = new THREE.Mesh(new THREE.BoxGeometry(face.sideLen + 0.28, 0.24, 0.62), mats.liaoTimber);
    pupaifang.position.set(face.x, yBottom + colH - 0.04, face.z);
    pupaifang.rotation.y = face.angle;
    g.add(frieze, pupaifang);
  }

  for (const inst of [colInst, colBaseInst, quetiInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    g.add(inst);
  }

  // 4. Optional Authentic Historical Imperial Plaque on the South (+Z) Face
  if (plaque && mats.getPlaque) {
    const fSouth = octFaceCenter(outerR, 0);
    const pg = buildFramedHistoricPlaque(THREE, mats, plaque);
    pg.position.set(0, yBottom + colH + (plaque.yOffset ?? 0.35), fSouth.z + 1.15);
    pg.rotation.x = 0.14;
    g.add(pg);
  }

  // 5. Monumental 54-Style Liao Dougong Brackets (Face + 45° Corner Clusters) + Double Rafters
  const dougongH = isCrown ? 1.42 : 1.52;
  const dougongY = yBottom + colH + 0.04;
  addOctagonalLiaoDougongAndRafters(THREE, g, mats, {
    radius: outerR,
    yBase: dougongY,
    bracketH: dougongH,
    overhang: roofOverhang,
    clustersPerFace: Math.max(4, 7 - Math.floor(storyNum * 0.5)),
    includeRafters: true,
  });

  // 6. Swept Concave Octagonal Grey-Tile Roof + Exact Ribs + `瓦当` + Ridge Beasts + Wind-Bells
  const roofY = dougongY + dougongH * 1.05;
  addOctagonalRoofAssembly(THREE, g, mats, {
    outerR: outerR + roofOverhang + 0.38,
    innerR: isCrown ? 0.45 : nextStoryR + 0.1,
    height: roofH,
    yBase: roofY,
    sag: isCrown ? 0.30 : 0.22,
    cornerLift: isCrown ? 1.38 : 0.96,
    cornerFlare: isCrown ? 0.98 : 0.72,
    ribsPerFace: isCrown ? 13 : 11,
    beastCount: isCrown ? 6 : 5,
    isCrown,
    windBellList,
  });

  return { group: g, topOfRoofY: roofY + roofH };
}

/**
 * Master Assembly: YINGXIAN WOODEN PAGODA (山西应县木塔 · 佛宫寺释迦塔 · 67.31m)
 *
 * Exposes 8 chronological construction kinematic groups + `windBells` array (`root.userData`)
 * so the walkthrough reveals every architectural zone while wind-bells sway gently in the breeze!
 */
export function buildYingxianWoodenPagoda(THREE, mats) {
  const root = new THREE.Group();
  root.name = 'yingxian_wooden_pagoda_1056';
  const windBells = [];

  // 1. Two-Tier Carved Stone & Brick Sumeru Platform Base (Y = 0.0 -> 4.4m)
  const platformGroup = buildPagodaPlatformBase(THREE, mats);
  platformGroup.userData.restY = 0;
  root.add(platformGroup);
  const y0 = platformGroup.userData.totalHeight; // 4.4m

  // 2. Story 1: 11-Meter Golden Sakyamuni Buddha + Double-Eave Cloister Veranda (`副阶周匝`) + Main 1st Eave
  const story1Group = new THREE.Group();
  story1Group.name = 'pagoda_story_1_and_buddha';

  const buddha = buildSakyamuniBuddhaShrine(THREE, mats);
  buddha.position.set(0, y0, 0);
  story1Group.add(buddha);

  // Outer Veranda Cloister Skirt (`一层副阶周匝下檐`: 24 veranda columns + carved spandrels + lower roof)
  const verR = 16.3;
  const verH = 5.4;
  const verColGeo = new THREE.CylinderGeometry(0.28, 0.33, verH, 12);
  const verBaseGeo = new THREE.CylinderGeometry(0.42, 0.54, 0.32, 12);
  const verColInst = new THREE.InstancedMesh(verColGeo, mats.lacquerColumn, OCT_SIDES * 3);
  const verBaseInst = new THREE.InstancedMesh(verBaseGeo, mats.whiteMarble, OCT_SIDES * 3);
  verColInst.castShadow = true;
  const dummy = new THREE.Object3D();
  let vIdx = 0;
  for (let f = 0; f < OCT_SIDES; f++) {
    const face = octFaceCenter(verR, f);
    const tx = Math.cos(face.angle);
    const tz = -Math.sin(face.angle);
    for (let k = 0; k < 3; k++) {
      const frac = (k - 1) * (1 / 3);
      const cx = face.x + tx * (frac * face.sideLen);
      const cz = face.z + tz * (frac * face.sideLen);
      dummy.position.set(cx, y0 + verH * 0.5, cz);
      dummy.rotation.set(0, face.angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      verColInst.setMatrixAt(vIdx, dummy.matrix);
      dummy.position.set(cx, y0 + 0.16, cz);
      dummy.updateMatrix();
      verBaseInst.setMatrixAt(vIdx, dummy.matrix);
      vIdx++;
    }
    const vFrieze = new THREE.Mesh(new THREE.BoxGeometry(face.sideLen + 0.14, 0.80, 0.40), mats.hexiFrieze);
    vFrieze.position.set(face.x, y0 + verH - 0.42, face.z);
    vFrieze.rotation.y = face.angle;
    const vCap = new THREE.Mesh(new THREE.BoxGeometry(face.sideLen + 0.26, 0.22, 0.56), mats.liaoTimber);
    vCap.position.set(face.x, y0 + verH - 0.02, face.z);
    vCap.rotation.y = face.angle;
    story1Group.add(vFrieze, vCap);
  }
  verColInst.instanceMatrix.needsUpdate = true;
  verBaseInst.instanceMatrix.needsUpdate = true;
  verColInst.computeBoundingSphere();
  verBaseInst.computeBoundingSphere();
  story1Group.add(verColInst, verBaseInst);

  // Lower veranda dougong (face + 45° corners) + lower veranda skirt roof (`一层下檐`)
  addOctagonalLiaoDougongAndRafters(THREE, story1Group, mats, {
    radius: verR,
    yBase: y0 + verH + 0.04,
    bracketH: 1.15,
    overhang: 2.38,
    clustersPerFace: 5,
    includeRafters: true,
  });
  addOctagonalRoofAssembly(THREE, story1Group, mats, {
    outerR: verR + 2.68,
    innerR: 14.3,
    height: 2.55,
    yBase: y0 + verH + 1.18,
    sag: 0.22,
    cornerLift: 0.88,
    cornerFlare: 0.68,
    ribsPerFace: 11,
    beastCount: 5,
    isCrown: false,
    windBellList: windBells,
  });

  // Main 1st-Story Inner Body & Upper 1st Eave (`一层主身与主檐`)
  const s1Main = buildVisibleOctagonalStory(THREE, mats, {
    storyNum: 1,
    outerR: 14.4,
    innerR: 7.8,
    yBottom: y0,
    storyH: 10.6,
    roofH: 3.1,
    roofOverhang: 3.18,
    nextStoryR: 13.4,
    hasBalcony: false,
    hasOpenSouthPortal: true,
    isCrown: false,
    plaque: null,
    windBellList: windBells,
  });
  story1Group.add(s1Main.group);

  // Hanging ornate hexagonal temple palace lanterns flanking the Southern 1st-story portal
  const lGeo = new THREE.CylinderGeometry(0.38, 0.30, 0.84, 6);
  const capGeo = new THREE.ConeGeometry(0.50, 0.26, 6);
  const tasselGeo = new THREE.CylinderGeometry(0.06, 0.10, 0.42, 6);
  for (const dx of [-3.3, 3.3]) {
    const lz = octFaceCenter(verR, 0).z + 0.72;
    const lamp = new THREE.Mesh(lGeo, mats.lanternPaper);
    lamp.position.set(dx, y0 + verH - 1.38, lz);
    const cap = new THREE.Mesh(capGeo, mats.gildedBronze);
    cap.position.set(dx, y0 + verH - 0.86, lz);
    const foot = new THREE.Mesh(capGeo, mats.gildedBronze);
    foot.rotation.x = Math.PI;
    foot.position.set(dx, y0 + verH - 1.88, lz);
    const tassel = new THREE.Mesh(tasselGeo, mats.lacquerColumn);
    tassel.position.set(dx, y0 + verH - 2.22, lz);
    story1Group.add(lamp, cap, foot, tassel);
  }
  story1Group.userData.restY = 0;
  root.add(story1Group);

  // 3. Hidden Mezzanine 1 (`第一暗层斜撑环`) + Visible Story 2 (`第二明层 · 万古观瞻匾`)
  const yMezz1 = y0 + 11.4;
  const mezz1 = buildMezzanineTrussRing(THREE, mats, {
    outerR: 13.5,
    innerR: 7.4,
    yBottom: yMezz1,
    height: 3.1,
  });
  const yStory2 = yMezz1 + 3.1;
  const s2 = buildVisibleOctagonalStory(THREE, mats, {
    storyNum: 2,
    outerR: 13.4,
    innerR: 7.2,
    yBottom: yStory2,
    storyH: 5.5,
    roofH: 2.8,
    roofOverhang: 2.95,
    nextStoryR: 12.1,
    hasBalcony: true,
    plaque: { title: '万古观瞻', isVertical: false, yOffset: 0.42 },
    windBellList: windBells,
  });
  const story2Group = new THREE.Group();
  story2Group.name = 'pagoda_mezz1_and_story_2';
  story2Group.add(mezz1, s2.group);
  story2Group.userData.restY = 0;
  root.add(story2Group);

  // 4. Hidden Mezzanine 2 (`第二暗层斜撑环`) + Visible Story 3 (`第三明层 · 释迦塔竖匾`)
  const yMezz2 = yStory2 + 6.4;
  const mezz2 = buildMezzanineTrussRing(THREE, mats, {
    outerR: 12.2,
    innerR: 6.7,
    yBottom: yMezz2,
    height: 2.8,
  });
  const yStory3 = yMezz2 + 2.8;
  const s3 = buildVisibleOctagonalStory(THREE, mats, {
    storyNum: 3,
    outerR: 12.1,
    innerR: 6.5,
    yBottom: yStory3,
    storyH: 5.1,
    roofH: 2.65,
    roofOverhang: 2.8,
    nextStoryR: 10.9,
    hasBalcony: true,
    plaque: { title: '释迦塔', isVertical: true, yOffset: -1.1 },
    windBellList: windBells,
  });
  const story3Group = new THREE.Group();
  story3Group.name = 'pagoda_mezz2_and_story_3';
  story3Group.add(mezz2, s3.group);
  story3Group.userData.restY = 0;
  root.add(story3Group);

  // 5. Hidden Mezzanine 3 (`第三暗层斜撑环`) + Visible Story 4 (`第四明层 · 峻极神工匾`)
  const yMezz3 = yStory3 + 6.0;
  const mezz3 = buildMezzanineTrussRing(THREE, mats, {
    outerR: 11.0,
    innerR: 6.0,
    yBottom: yMezz3,
    height: 2.6,
  });
  const yStory4 = yMezz3 + 2.6;
  const s4 = buildVisibleOctagonalStory(THREE, mats, {
    storyNum: 4,
    outerR: 10.9,
    innerR: 5.8,
    yBottom: yStory4,
    storyH: 4.8,
    roofH: 2.55,
    roofOverhang: 2.65,
    nextStoryR: 9.7,
    hasBalcony: true,
    plaque: { title: '峻极神工', isVertical: false, yOffset: 0.45 },
    windBellList: windBells,
  });
  const story4Group = new THREE.Group();
  story4Group.name = 'pagoda_mezz3_and_story_4';
  story4Group.add(mezz3, s4.group);
  story4Group.userData.restY = 0;
  root.add(story4Group);

  // 6. Hidden Mezzanine 4 (`第四暗层斜撑环`) + Visible Story 5 & Crown Roof (`第五明层 · 天下奇观匾与八角攒尖顶`)
  const yMezz4 = yStory4 + 5.7;
  const mezz4 = buildMezzanineTrussRing(THREE, mats, {
    outerR: 9.8,
    innerR: 5.3,
    yBottom: yMezz4,
    height: 2.5,
  });
  const yStory5 = yMezz4 + 2.5;
  const s5 = buildVisibleOctagonalStory(THREE, mats, {
    storyNum: 5,
    outerR: 9.7,
    innerR: 5.0,
    yBottom: yStory5,
    storyH: 4.8,
    roofH: 7.45,
    roofOverhang: 2.78,
    nextStoryR: 0.45,
    hasBalcony: true,
    isCrown: true,
    plaque: { title: '天下奇观', isVertical: false, yOffset: 0.45 },
    windBellList: windBells,
  });
  const story5Group = new THREE.Group();
  story5Group.name = 'pagoda_mezz4_and_story_5';
  story5Group.add(mezz4, s5.group);
  story5Group.userData.restY = 0;
  root.add(story5Group);

  // 7. 14-Meter Cast-Iron Pagoda Spire & 8 Catenary Guy-Chains (`十四米铁刹与八根防风铁链`)
  const spireGroup = buildIronPagodaSpire(THREE, mats, {
    crownCornerR: 9.7 + 2.78 + 0.38 + 0.72,
    crownCornerDrop: 6.18,
  });
  spireGroup.position.y = s5.topOfRoofY - 0.15;
  spireGroup.userData.restY = s5.topOfRoofY - 0.15;
  root.add(spireGroup);

  root.userData = {
    platformGroup,
    story1Group,
    story2Group,
    story3Group,
    story4Group,
    story5Group,
    spireGroup,
    windBells,
    totalHeight: s5.topOfRoofY + 12.5,
  };
  return root;
}
